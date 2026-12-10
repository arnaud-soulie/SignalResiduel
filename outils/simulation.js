// Joue l'histoire sans l'afficher, avec les mêmes règles que le jeu (src/moteur/memoire.js).
// Utilisé par simuler.js (en ligne de commande) et par les tests.
import { creerMemoire } from '../src/moteur/memoire.js';
import { enComposition, signalerFaibles } from '../src/moteur/histoire.js';
import { creerLexique, decouperListe, lireTags, segmenter } from '../src/moteur/texte.js';
import { compilerFichier, ink } from './ink-node.js';

/**
 * Prépare une histoire pour la simulation. Lève une erreur si elle ne compile pas.
 * Renvoie un objet avec partie(strategie, options) et les informations de l'histoire.
 */
export function preparer(fichier) {
  const { source, json, erreurs, avertissements } = compilerFichier(fichier);
  if (erreurs.length) {
    const e = new Error('L’histoire ne compile pas :\n  ' + erreurs.join('\n  '));
    e.erreurs = erreurs;
    throw e;
  }
  const nouvelle = () => new ink.Story(json);
  const s0 = nouvelle();
  const lexique = creerLexique(
    decouperListe(s0.EvaluateFunction('moteur_cles')),
    decouperListe(s0.EvaluateFunction('moteur_souvenirs')),
  );
  const vieInitiale = +s0.variablesState.$('vie_initiale') || 2;
  const vieRelu = +s0.variablesState.$('vie_relu') || 3;
  const tampon = Math.min(6, +s0.variablesState.$('taille_tampon') || 3);
  const tamponRapport = Math.min(6, +s0.variablesState.$('taille_rapport') || tampon);
  const rawSurcharges = +s0.variablesState.$('surcharges_initiales');
  const surcharges = Number.isFinite(rawSurcharges) && rawSurcharges >= 0 ? Math.floor(rawSurcharges) : 0;
  let permanents = new Set();
  try {
    permanents = new Set(decouperListe(s0.EvaluateFunction('moteur_permanents')));
  } catch {
    // pas de mots permanents
  }
  // Toutes les fins écrites dans le fichier (hors commentaires).
  const toutesLesFins = source
    .split('\n')
    .filter((l) => !/^\s*\/\//.test(l))
    .flatMap((l) => [...l.matchAll(/#\s*fin:\s*([^#]+)/g)].map((m) => m[1].trim()));

  const problemes = new Set();
  const lignesVues = new Set();

  /**
   * Une partie. strategie : 'hasard', 'cles', 'souvenirs', 'prefere' (avec options.prefere) ou 'plan' (avec options.plan).
   * actions : optionnel, tableau par tour ({ surcharger: 'mot' | ['a','b'], triage: ['source', 'cible'] }) pour tester condensateur et triage.
   * aleatoire : fonction qui renvoie un nombre entre 0 et 1 (Math.random par défaut).
   */
  function partie(strategie, { plan = [], prefere = [], actions = [], aleatoire = Math.random } = {}) {
    const s = nouvelle();
    s.onError = (m, t) => {
      if (t === 2) problemes.add('Erreur Ink : ' + m);
    };
    const memoire = creerMemoire({ lexique, permanents, vieInitiale, vieRelu, surcharges });
    const cle = (w) => lexique.cle(w);
    let fin = '(pas de # fin)';
    let relus = [];
    let tour = 0;
    const transcription = [];
    while (true) {
      while (s.canContinue) {
        const texte = s.Continue().trim();
        const tags = lireTags(s.currentTags);
        if (texte) {
          lignesVues.add(texte);
          const morceaux = segmenter(texte);
          for (const m of morceaux)
            if (m.mot !== undefined && !cle(m.mot))
              problemes.add(`Mot entre crochets absent du lexique : [${m.mot}] dans « ${texte.slice(0, 60)}… »`);
          const affiche = morceaux
            .map((m) => {
              if (m.mot === undefined) return m.texte;
              const o = cle(m.mot) && memoire.mot(cle(m.mot));
              if (!o || o.alive) return m.mot;
              return m.remplacant !== undefined ? m.remplacant : `${m.mot} ⊘`;
            })
            .join('');
          const a = (k) => tags.some((t) => t[0] === k);
          const val = (k) => tags.find((t) => t[0] === k)?.[1] || '';
          const prefixe = a('plan')
            ? '   [PLAN] '
            : a('narration')
              ? '   § '
              : a('archive')
                ? `   [ARCHIVE · ${val('archive') || 'enregistrement'}] `
                : a('memoire')
                  ? `   [SOUVENIR · ${val('memoire') || 'ce matin'}] `
                  : a('voix')
                    ? `   [${val('voix') || 'Voix'}] `
                    : a('usine')
                      ? `   [${val('usine') || 'UNITÉ MNÉMÉ · USINE'}] `
                      : a('radio') || a('terre')
                        ? `   [RADIO · ${val('radio') || 'balise'}] `
                        : '   [MNÉMÉ] ';
          transcription.push(prefixe + affiche);
        }
        for (const [k, v] of tags) {
          if (k === 'ajoute')
            for (const w of decouperListe(v)) {
              const kk = cle(w);
              if (!kk) problemes.add('# ajoute : mot absent du lexique : ' + w);
              else memoire.ajouter(kk);
            }
          if (k === 'relu') {
            for (const w of decouperListe(v)) {
              const kk = cle(w);
              if (!kk) problemes.add('# relu : mot absent du lexique : ' + w);
              else memoire.relire(kk);
            }
            signalerFaibles(s, memoire);
            transcription.push('   [relu] ' + v);
          }
          if (k === 'gain_surcharge') {
            memoire.ajouterSurcharge(+v || 1);
            transcription.push('   [condensateur +' + (+v || 1) + ']');
          }
          if (k === 'fin') fin = v;
          if (k === 'recap_titre') transcription.push('   [récap] ' + v);
          if (k === 'recap') transcription.push('           ' + v);
          if (k === 'faisceau') transcription.push('   [faisceau] ' + v);
        }
      }
      const choix = s.currentChoices;
      if (!choix.length) break;
      const t = choix.find((c) => c.text === 'tampon');
      const c = choix.find((c) => c.text === 'corrosion');
      if (t) {
        const comp = enComposition(s);
        const cap = comp ? tamponRapport : tampon;
        const actionTour = !comp ? actions[tour] : null;
        if (actionTour) {
          const surcharges = Array.isArray(actionTour.surcharger)
            ? actionTour.surcharger
            : actionTour.surcharger
              ? [actionTour.surcharger]
              : [];
          for (const motBrut of surcharges) {
            const k = cle(motBrut);
            if (k && memoire.surcharger(k)) {
              try {
                s.EvaluateFunction('moteur_surcharge', [k]);
              } catch {
                // histoire sans moteur_surcharge
              }
              signalerFaibles(s, memoire);
              transcription.push('   [condensateur] ' + k);
            }
          }
          if (Array.isArray(actionTour.triage) && actionTour.triage.length === 2) {
            const src = cle(actionTour.triage[0]);
            const dst = cle(actionTour.triage[1]);
            const res = src && dst ? memoire.transferer(src, dst) : null;
            if (res) {
              try {
                s.EvaluateFunction('moteur_triage', [res.source.w, res.cible.w]);
              } catch {
                // histoire sans moteur_triage
              }
              signalerFaibles(s, memoire);
              transcription.push(`   [triage] ${res.source.w} → ${res.cible.w}`);
            }
          }
        }
        const vivants = memoire.nuage.map((o) => o.w).sort(() => aleatoire() - 0.5);
        const n = 1 + Math.floor(aleatoire() * cap);
        const ordre =
          strategie === 'prefere'
            ? vivants.sort((a, b) => prefere.indexOf(b) - prefere.indexOf(a))
            : strategie === 'cles'
              ? vivants.sort((a, b) => lexique.cles.includes(b) - lexique.cles.includes(a))
              : strategie === 'souvenirs'
                ? vivants.sort((a, b) => lexique.souvenirs.includes(b) - lexique.souvenirs.includes(a))
                : vivants;
        relus = ordre.slice(0, strategie === 'hasard' ? n : cap);
        if (strategie === 'plan') {
          relus = (plan[tour] || []).map((w) => cle(w) || w);
          relus
            .filter((w) => !memoire.estDansNuage(w))
            .forEach((w) =>
              problemes.add(`Plan, accalmie ${tour + 1} : « ${w} » n’est pas dans le nuage (absent ou mort)`),
            );
          relus = relus.filter((w) => memoire.estDansNuage(w)).slice(0, cap);
        }
        tour++;
        transcription.push('\n>> Le joueur relit : ' + relus.join(' · '));
        s.EvaluateFunction('moteur_vider');
        relus.forEach((w) => s.EvaluateFunction('moteur_envoyer', [w]));
        s.ChooseChoiceIndex(t.index);
      } else if (c) {
        const morts = memoire.corroder(relus);
        relus = [];
        morts.forEach((o) => {
          memoire.tuer(o);
          s.EvaluateFunction('moteur_mort', [o.w]);
        });
        signalerFaibles(s, memoire);
        if (morts.length) transcription.push('   § Secteurs délestés : ' + morts.map((o) => o.w).join(', '));
        transcription.push('');
        s.ChooseChoiceIndex(c.index);
      } else {
        const k = Math.floor(aleatoire() * choix.length);
        transcription.push('>> Choix : ' + choix[k].text);
        s.ChooseChoiceIndex(choix[k].index);
      }
    }
    return { fin, survivants: memoire.nuage.map((o) => o.w), transcription };
  }

  return {
    partie,
    lexique,
    vieInitiale,
    vieRelu,
    tampon,
    tamponRapport,
    surcharges,
    toutesLesFins,
    problemes,
    lignesVues,
    avertissements,
  };
}

/**
 * N parties en alternant les stratégies (hasard, hasard, mots-clés d'abord, souvenirs d'abord).
 * Renvoie { fins: {titre: nombre}, exemples: {titre: survivants}, jamais: [fins jamais atteintes], histoire }.
 */
export function simulerParties(fichier, n, aleatoire = Math.random) {
  const histoire = preparer(fichier);
  const strategies = ['hasard', 'hasard', 'cles', 'souvenirs'];
  const fins = {};
  const exemples = {};
  for (let i = 0; i < n; i++) {
    const r = histoire.partie(strategies[i % strategies.length], { aleatoire });
    fins[r.fin] = (fins[r.fin] || 0) + 1;
    if (!exemples[r.fin]) exemples[r.fin] = r.survivants.join(', ');
  }
  const jamais = histoire.toutesLesFins.filter((f) => !fins[f]);
  return { fins, exemples, jamais, histoire };
}

/** Générateur de nombres pseudo-aléatoires reproductible (mulberry32), pour des tests stables. */
export function aleatoireFixe(graine = 1) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
