// Le déroulé d'une partie : lit l'histoire Ink ligne à ligne et réagit à ses tags et à ses choix.
// C'est le chef d'orchestre : il appelle l'interface, le visuel et le son, mais ne dessine rien lui-même.
//
// Tags reconnus (détail dans docs/contrat-ink.md) :
//   narration, archive: source, memoire: repère, voix: Nom, usine, radio: source, terre, hesitation,
//   temp: N, souvenir: mot|aucun, ajoute: a, b, relu: a, b, gain_surcharge: N, decode: N, horloge: 05:20|pic|calme,
//   tempete: 0.5, energie: 0.4, consigne: texte, faisceaux, faisceau_rapport, faisceau: a, b, fin: Titre, resume: texte,
//   recap_titre: … et recap: … (blocs de l'écran final ; @message = le rapport avec ses mentions [délesté])
// Choix réservés : « tampon » (le joueur consulte des secteurs) et « corrosion » (les secteurs inactifs se délèstent).
import { $, attendre } from '../utilitaires.js';
import { ambiance, etat } from '../etat.js';
import { creerMemoire } from '../moteur/memoire.js';
import { enComposition, evaluer, signalerFaibles } from '../moteur/histoire.js';
import { decouperListe, lireTags, normaliser } from '../moteur/texte.js';
import { enregistrerPartie } from '../interface/archives.js';
import { afficherFin, changerEcran, montrerErreur, reglerHorloge, reglerTemperature } from '../interface/ecrans.js';
import {
  exporterJournal,
  importerJournal,
  noterChoix,
  noterCycle,
  noterLigne,
  noterRappel,
  rafraichirEnquete,
  reinitialiserJournal,
} from '../interface/journal.js';
import {
  afficherTampon,
  ajouterMot,
  attendreRelecture,
  estomperNuage,
  montrerEnvoi,
  montrerRelus,
  peindreTout,
  reinitialiserLexique,
  restaurerNuage,
  tuerMot,
} from '../interface/lexique.js';
import {
  construireMessage,
  decoder,
  exporterMessage,
  importerMessage,
  messageAvecTrous,
  mettreAJourDossierRapport,
} from '../interface/message.js';
import { dessinerAnneau } from '../interface/orbite.js';
import { afficherPlan, ouverturePassee, quitterOuverture, reinitialiserOuverture } from '../interface/ouverture.js';
import { fermerRapport } from '../interface/rapport.js';
import { afficherLigneInstantanee, attendreToucher, choisir, taper } from '../interface/parole.js';
import {
  effacerSauvegardeEnCours,
  lireVitesse,
  sauvegarderEnCours,
  sauvegarderScelle,
  signatureHistoire,
} from '../interface/sauvegarde.js';
import {
  arreterBalise,
  demarrerBalise,
  grondement,
  lancerEpilogueSonore,
  passerEnModeUsine,
  reglerAmbianceSonore,
  silenceCoupure,
  ton,
} from '../son/son.js';
import { lancerFaisceaux, reinitialiserVisuel } from '../visuel/effets.js';
import { aUnSouvenir } from '../visuel/souvenir.js';

/** Une nouvelle story Ink, dont les erreurs s'affichent à l'écran. */
export function nouvelleStory() {
  const s = new globalThis.inkjs.Story(etat.histoire.json);
  s.onError = (m, type) => {
    if (type === 2) montrerErreur('Erreur pendant la partie', [m]);
    else console.warn(m);
  };
  return s;
}

/** Remet tout à zéro pour une nouvelle partie (ou après le chargement d'une histoire). */
export function reinitialiser() {
  const h = etat.histoire;
  etat.memoire = creerMemoire({
    lexique: h.lexique,
    permanents: h.permanents,
    vieInitiale: h.vieInitiale,
    vieRelu: h.vieRelu,
    surcharges: h.surcharges,
  });
  etat.selection = [];
  etat.picMaintenant = false;
  etat.calme = false;
  etat.consigne = '';
  etat.horlogeActuelle = '';
  etat.derniereLigne = null;
  ambiance.energie = 1;
  ambiance.froid = 0;
  ambiance.tempete = ambiance.decor === 'glace' ? 0 : 0.1;
  ambiance.soi = 1;
  ambiance.vieMax = h.vieRelu;
  passerEnModeUsine(false);
  arreterBalise();
  reglerAmbianceSonore(1);
  reglerTemperature(null);
  reinitialiserVisuel();
  reinitialiserOuverture();
  dessinerAnneau(1);
  fermerRapport();
  reinitialiserJournal();
  document.body.classList.remove('mode-usine', 'condamnation', 'hesite');
  $('#you').textContent = '';
  const spk = $('#speaker');
  if (spk) {
    spk.textContent = '';
    spk.className = '';
  }
  $('#speech').textContent = '';
  $('#choices').innerHTML = '';
  reinitialiserLexique();
  construireMessage();
  reglerHorloge('');
}

/** Joue une partie (depuis le début, ou depuis un instantané sauvegardé). */
export async function jouer(reprise = null, surFin = null) {
  reinitialiser();
  let story = (etat.story = nouvelleStory());
  const lexique = etat.histoire.lexique;
  let fin = '';
  let resume = '';
  let derniersRelus = [];
  let piecesScellees = [];
  const recap = [];

  if (reprise && reprise.storyJson) {
    try {
      story.state.LoadJson(reprise.storyJson);
      etat.memoire.importer(reprise.memoire);
      restaurerNuage();
      importerMessage(reprise.decodes);
      importerJournal(reprise.journal);
      const ui = reprise.ui || {};
      etat.horlogeActuelle = ui.horloge || '';
      etat.picMaintenant = !!ui.picMaintenant;
      etat.calme = !!ui.calme;
      etat.consigne = ui.consigne || '';
      ambiance.energie = Number.isFinite(+ui.energie) ? +ui.energie : 0.6;
      ambiance.soi = Number.isFinite(+ui.soi) ? +ui.soi : 1;
      dessinerAnneau(ambiance.energie);
      reglerAmbianceSonore(ambiance.energie);
      reglerHorloge(etat.horlogeActuelle);
      if (ui.tempBase !== null && ui.tempBase !== undefined) {
        reglerTemperature(ui.tempBase, 0);
        if (ui.decalageTemp) reglerTemperature(undefined, ui.decalageTemp);
      }
      if (ui.souvenir) {
        const o = etat.memoire.mot(ui.souvenir);
        if (o && o.alive) ambiance.souvenir = o;
      }
      if (ui.derniereLigne) {
        etat.derniereLigne = ui.derniereLigne;
        afficherLigneInstantanee(ui.derniereLigne.texte, ui.derniereLigne.mode, ui.derniereLigne.orateur);
      }
      signalerFaibles(story, etat.memoire);
      rafraichirEnquete();
      changerEcran('jeu');
    } catch (e) {
      console.warn('Reprise impossible, nouvelle partie lancée :', e);
      reinitialiser();
      story = etat.story = nouvelleStory();
    }
  }

  while (true) {
    while (story.canContinue) {
      const texte = normaliser(story.Continue());
      const T = lireTags(story.currentTags);
      const a = (k) => T.some((t) => t[0] === k);
      const valeur = (k) => T.find((t) => t[0] === k)?.[1] || '';

      // Tags qui agissent avant la ligne
      for (const [k, v] of T) {
        if (k === 'horloge') {
          etat.horlogeActuelle = v;
          reglerHorloge(v);
          noterCycle(v);
          etat.picMaintenant = v === 'pic';
          if (v === 'pic') demarrerBalise();
          if (v === 'calme') {
            etat.calme = true;
            ambiance.souvenir = null;
            silenceCoupure(1500);
          }
        } else if (k === 'temp') {
          reglerTemperature(+v);
        } else if (k === 'tempete') {
          ambiance.tempete = +v || 0;
          ambiance.eclat = 1;
          grondement(ambiance.tempete);
        } else if (k === 'energie') {
          ambiance.energie = Math.max(0, Math.min(1, +v));
          dessinerAnneau(ambiance.energie);
          reglerAmbianceSonore(ambiance.energie);
          if (ambiance.energie >= 0.7) {
            arreterBalise();
            if (etat.calme) lancerEpilogueSonore();
          }
        } else if (k === 'consigne') etat.consigne = v;
        else if (k === 'fin') fin = v;
        else if (k === 'resume') resume = v;
        else if (k === 'recap_titre') recap.push({ t: v, x: '' });
        else if (k === 'recap') {
          if (!recap.length || recap[recap.length - 1].x) recap.push({ t: '', x: v });
          else recap[recap.length - 1].x = v;
        }
      }

      if (a('usine')) ambiance.souvenir = null;
      if (a('souvenir')) poserSouvenir(valeur('souvenir'));

      const plan = valeur('plan');
      if (plan) {
        if (!ouverturePassee()) {
          await afficherPlan({ image: plan, cadre: valeur('cadre'), surtitre: valeur('surtitre'), texte });
        }
        continue;
      }

      quitterOuverture();

      if (texte) {
        let mode = '';
        let orateur = '';
        if (a('narration')) mode = 'narr';
        else if (a('archive')) {
          mode = 'archive';
          orateur = valeur('archive');
        } else if (a('memoire')) {
          mode = 'memoire';
          orateur = valeur('memoire');
        } else if (a('voix')) {
          mode = 'voix';
          orateur = valeur('voix');
        } else if (a('usine')) {
          mode = 'usine';
          orateur = valeur('usine');
        } else if (a('radio') || a('terre')) {
          mode = 'reply';
          orateur = valeur('radio') || valeur('terre');
        } else {
          orateur = etat.histoire.habillage.orateurDefaut || 'MNÉMÉ';
        }
        await taper(texte, mode, orateur, a('hesitation'));
        etat.derniereLigne = { texte, mode, orateur };
        noterLigne(texte, mode, orateur);
      }

      // Tags qui agissent après la ligne
      for (const [k, v] of T) {
        if (k === 'decode') await decoder((+v || 1) - 1);
        else if (k === 'ajoute') {
          decouperListe(v).forEach(ajouterMot);
          await attendre(300);
        } else if (k === 'relu') relire(decouperListe(v));
        else if (k === 'gain_surcharge') {
          etat.memoire.ajouterSurcharge(+v || 1);
          afficherTampon();
          ton(520, 0.45, 0.03);
        } else if (k === 'faisceaux') {
          const vivants = etat.memoire.nuage.filter((o) => o.alive);
          await faisceaux([
            vivants.filter((o) => o.t === 'K').map((o) => o.w),
            vivants.filter((o) => o.t === 'I').map((o) => o.w),
          ]);
        } else if (k === 'faisceau_rapport') {
          ambiance.souvenir = null;
          await faisceaux([piecesScellees.length ? piecesScellees : ['R7-1402']]);
        }
      }
      rafraichirEnquete();
      const listes = T.filter((t) => t[0] === 'faisceau').map((t) => decouperListe(t[1]));
      if (listes.length) await faisceaux(listes);

      // Pause, sauf juste avant une action du joueur (consultation ou choix de dialogue)
      const avantCorrosion = story.currentChoices.some((c) => c.text === 'corrosion');
      if (texte && (story.canContinue || !story.currentChoices.length || avantCorrosion)) await attendreToucher();
    }

    const choix = story.currentChoices;
    if (!choix.length) break;
    quitterOuverture();
    const choixTampon = choix.find((c) => c.text === 'tampon');
    const choixCorrosion = choix.find((c) => c.text === 'corrosion');

    if (choixTampon) {
      // Sauvegarde automatique déterministe au début de chaque consultation (et marque-page du scellé au cycle 6).
      const comp = enComposition(story);
      let cycleCourant = 0;
      try {
        cycleCourant = Number(story.variablesState.$('cycle')) || 0;
      } catch {
        cycleCourant = 0;
      }
      const instantane = {
        sig: signatureHistoire(etat.histoire),
        heure: etat.horlogeActuelle || etat.histoire.habillage.horlogeDebut || '',
        cycle: cycleCourant,
        composition: comp,
        storyJson: story.state.ToJson(),
        memoire: etat.memoire.exporter(),
        journal: exporterJournal(),
        decodes: exporterMessage(),
        ui: {
          horloge: etat.horlogeActuelle,
          tempBase: etat.tempBase,
          decalageTemp: etat.decalageTemp,
          energie: ambiance.energie,
          soi: ambiance.soi,
          consigne: etat.consigne,
          picMaintenant: etat.picMaintenant,
          calme: etat.calme,
          souvenir: ambiance.souvenir?.w || null,
          derniereLigne: etat.derniereLigne,
        },
      };
      sauvegarderEnCours(instantane);
      if (comp) sauvegarderScelle(instantane);

      // Le joueur consulte des secteurs ; Ink les reçoit par moteur_vider puis moteur_envoyer(mot).
      $('#you').textContent = '';
      const relus = await attendreRelecture();
      const etaitComposition = enComposition(story);
      derniersRelus = relus;
      noterRappel(relus);
      if (etaitComposition) {
        piecesScellees = relus.map((o) => o.w);
        mettreAJourDossierRapport(relus, true);
      }
      $('#you').textContent = '▸ ' + relus.map((o) => o.w).join(' · ');
      ton(220, 1.4, 0.05);
      montrerEnvoi(relus);
      relus.forEach((o) => etat.memoire.relire(o.w));
      peindreTout();
      // Le secteur le plus spécifique (hors permanents si possible) devient l'image de l'iris.
      const perm = etat.histoire.permanents;
      const choisiSouvenir =
        relus.find((o) => !perm.has(o.w) && aUnSouvenir(o.w)) || relus.find((o) => aUnSouvenir(o.w));
      if (choisiSouvenir) ambiance.souvenir = choisiSouvenir;
      story.EvaluateFunction('moteur_vider');
      relus.forEach((o) => story.EvaluateFunction('moteur_envoyer', [o.w]));
      await attendre(500);
      story.ChooseChoiceIndex(choixTampon.index);
    } else if (choixCorrosion) {
      // Fin du cycle : les secteurs non consultés se délèstent ; Ink apprend les pertes par moteur_mort(mot).
      const morts = await corroder(derniersRelus, etat.picMaintenant);
      derniersRelus = [];
      $('#you').textContent = '';
      morts.forEach((o) => story.EvaluateFunction('moteur_mort', [o.w]));
      signalerFaibles(story, etat.memoire);
      rafraichirEnquete();
      if (morts.length) {
        const h = etat.histoire.habillage;
        const prefixe = morts.length > 1 ? h.delestes : h.deleste;
        const msgMorts = `${prefixe} : ${morts.map((o) => '« ' + o.w + ' »').join(', ')}.`;
        await taper(msgMorts, 'narr');
        noterLigne(msgMorts, 'narr');
        await attendreToucher();
      }
      story.ChooseChoiceIndex(choixCorrosion.index);
    } else {
      $('#you').textContent = '';
      const idx = await choisir(choix);
      const choisi = choix.find((c) => c.index === idx);
      if (choisi) {
        noterChoix(choisi.text);
        $('#you').textContent = '▸ ' + choisi.text;
      }
      story.ChooseChoiceIndex(idx);
    }
  }

  arreterBalise();
  ambiance.tempete = 0.1;
  if (fin) {
    let ramenee = false;
    try {
      ramenee = Boolean(story.variablesState.$('ramenee'));
    } catch {
      ramenee = false;
    }
    const paires = decouperListe(evaluer(story, 'moteur_paires_dites', [], ''));
    const totalPaires = Number(evaluer(story, 'moteur_nb_paires', [], 28)) || 28;
    enregistrerPartie({ fin, pieces: piecesScellees, paires, totalPaires, totalFins: 5, ramenee });
    effacerSauvegardeEnCours();
  }
  if (surFin) surFin();
  lancerEpilogueSonore();
  afficherFin(fin, resume, recap, messageAvecTrous());

  /** Tag # souvenir : affiche nettement une image dans l'iris, ou la retire (« aucun »). */
  function poserSouvenir(nom) {
    const propre = String(nom || '').trim();
    if (!propre || /^(aucun|vide|off|non|-)$/i.test(propre)) {
      ambiance.souvenir = null;
      return;
    }
    const k = lexique.cle(propre) || propre;
    if (!aUnSouvenir(k)) {
      console.warn('# souvenir : aucune image pour :', propre);
      return;
    }
    ambiance.souvenir = { w: k, v: etat.histoire.vieRelu, alive: true };
  }

  /** Tag # relu : ces secteurs vivants remontent à vie_relu, comme consultés, et sortent de « faibles ». */
  function relire(mots) {
    const relus = [];
    for (const w of mots) {
      const k = lexique.cle(w);
      if (!k) {
        console.warn('# relu : mot absent du lexique :', w);
        continue;
      }
      const o = etat.memoire.relire(k);
      if (o) relus.push(o);
    }
    montrerRelus(relus);
    signalerFaibles(story, etat.memoire);
    ton(520, 0.5, 0.03);
  }
}

/** La corrosion, à l'écran : les secteurs perdus se délèstent d'abord un par un, puis les survivants perdent en tension. */
async function corroder(relus, pic) {
  const phaseAvant = etat.phase;
  etat.phase = 'corrode';
  const mourants = etat.memoire.corroder(relus.map((o) => o.w));
  if (mourants.length) {
    ambiance.eclat = 1;
    await attendre(500);
    for (const o of mourants) {
      await tuerMot(o);
      await attendre(pic ? 250 : 500);
    }
  }
  peindreTout();
  etat.phase = phaseAvant;
  return mourants;
}

/** Les faisceaux : un par liste de mots. */
async function faisceaux(listes) {
  lancerFaisceaux(listes);
  ton(330, 3.2, 0.05);
  ton(495, 3.2, 0.04);
  ton(660, 3.2, 0.03);
  const vitesse = lireVitesse();
  const duree = vitesse === 'instant' ? 350 : vitesse === 'rapide' ? 1200 : 2500;
  await estomperNuage(duree);
}
