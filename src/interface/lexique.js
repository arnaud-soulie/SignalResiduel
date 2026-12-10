// Les secteurs mémoire de MNÉMÉ, en orbite autour de son iris, et les cases de consultation (1 à 3 secteurs).
// Gère aussi le condensateur de secours, le triage actif (sacrifier un secteur pour en sauver un autre),
// les micro-interférences (lien_masque) et le maintien pour sceller avec avis réglementaire au cycle 6.
import { $, attendre, echapper } from '../utilitaires.js';
import { etat, ambiance } from '../etat.js';
import { enComposition, evaluer, signalerFaibles } from '../moteur/histoire.js';
import { analyserAlerte } from '../moteur/texte.js';
import { reglerTemperature } from './ecrans.js';
import { rafraichirEnquete } from './journal.js';
import { activerRefRapport, corrompre, lettresDuMot, mettreAJourDossierRapport } from './message.js';
import { dessinerAnneau, impulsionMot, placerMots, tracerLiens } from './orbite.js';
import { indice } from './parole.js';
import { ecranLarge, fermerRapport, rapportOuvert, signalerRapport } from './rapport.js';
import { fermerJournal } from './journal.js';
import {
  arreterTensionScelle,
  bip,
  demarrerTensionScelle,
  reglerAmbianceSonore,
  sonInterference,
  sonLien,
  sonMort,
  sonScelle,
  sonSurcharge,
  ton,
} from '../son/son.js';
import { briserMot, etincelles } from '../visuel/effets.js';
import { aUnSouvenir } from '../visuel/souvenir.js';

/** clé du secteur → son bouton dans le nuage */
const puces = new Map();
let quandEnvoye = null;
let minuterieProvenance = 0;
let minuterieInterference = 0;
let minuterieTriage = 0;
let dernierePaire = '';
let triageArme = '';
let alerteCourante = null;
let surMutationEtat = null;

// État du maintien pour sceller (cycle 6)
const DUREE_SCELLE = 1550;
let maintienActif = false;
let maintienDebut = 0;
let maintienRaf = 0;

const VERT = '132,216,200';
const CYAN = '114,186,214';

function annulerInterference() {
  clearTimeout(minuterieInterference);
  minuterieInterference = 0;
}

function annulerArmementTriage() {
  triageArme = '';
  clearTimeout(minuterieTriage);
  minuterieTriage = 0;
}

/**
 * Détermine la paire (source viable >= 2 pts à couper, cible affaiblie à sauver) pour le triage actif.
 * Un seul triage actif par cycle ; un secteur déjà condamné (1 pt) ne peut pas servir de source.
 */
function paireTriage(sel) {
  if (!etat.memoire || !etat.memoire.triageDisponible() || sel.length !== 2) return null;
  const { permanents, vieRelu } = etat.histoire;
  const [a, b] = sel;
  if (!a.alive || !b.alive || !a.in || !b.in) return null;
  if (permanents.has(a.w) || permanents.has(b.w)) return null;
  const aFaible = a.v < vieRelu;
  const bFaible = b.v < vieRelu;
  if (!aFaible && !bFaible) return null;
  // Un secteur déjà à 1 pt ne peut pas être sacrifié gratuitement : la source doit avoir >= 2 pts.
  if (a.v < 2 && b.v < 2) return null;
  if (a.v < 2) return { source: b, cible: a };
  if (b.v < 2) return { source: a, cible: b };
  if (aFaible && !bFaible) return { source: b, cible: a };
  if (bFaible && !aFaible) return { source: a, cible: b };
  // Si les deux sont à 2 pts : le premier posé est sauvé en coupant le second.
  return { source: b, cible: a };
}

/** Lit et assainit l'avis réglementaire en direct du rapport pour les pièces sélectionnées au cycle 6. */
function lireAlerteRapport(story, sel) {
  if (!story || !sel.length) return null;
  const brut = evaluer(story, 'alerte_rapport', [sel[0]?.w || '', sel[1]?.w || '', sel[2]?.w || ''], '');
  return analyserAlerte(brut);
}

function validerEnvoi() {
  if (etat.phase !== 'compose' || !etat.selection.length) return;
  annulerInterference();
  annulerArmementTriage();
  document.body.classList.remove('condamnation');
  etat.phase = 'busy';
  const r = quandEnvoye;
  quandEnvoye = null;
  r(etat.selection.slice());
}

function annulerMaintien(avecAide = false) {
  if (!maintienActif) return;
  const ecoule = performance.now() - maintienDebut;
  maintienActif = false;
  cancelAnimationFrame(maintienRaf);
  maintienRaf = 0;
  arreterTensionScelle();
  const btn = $('#send');
  btn.classList.remove('en-maintien');
  btn.style.removeProperty('--progres');
  document.body.style.removeProperty('--progres-scelle');
  if (avecAide && ecoule < 320 && etat.phase === 'compose') {
    $('#prov').innerHTML = '<b>Signature</b> · Maintiens le bouton enfoncé jusqu’au bout pour sceller le rapport.';
    clearTimeout(minuterieProvenance);
    minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 4500);
  }
}

function demarrerMaintien() {
  if (maintienActif || etat.phase !== 'compose' || !etat.selection.length) return;
  const btn = $('#send');
  maintienActif = true;
  maintienDebut = performance.now();
  const critique = alerteCourante?.niveau === 'CRIT';
  btn.classList.add('en-maintien');
  demarrerTensionScelle(critique);

  const pas = (maintenant) => {
    if (!maintienActif) return;
    const p = Math.min(1, (maintenant - maintienDebut) / DUREE_SCELLE);
    btn.style.setProperty('--progres', p.toFixed(3));
    document.body.style.setProperty('--progres-scelle', p.toFixed(3));
    if (p >= 1) {
      maintienActif = false;
      maintienRaf = 0;
      btn.classList.remove('en-maintien');
      btn.style.removeProperty('--progres');
      document.body.style.removeProperty('--progres-scelle');
      sonScelle(critique);
      validerEnvoi();
      return;
    }
    maintienRaf = requestAnimationFrame(pas);
  };
  maintienRaf = requestAnimationFrame(pas);
}

export function installerLexique(surMutation = null) {
  surMutationEtat = surMutation;
  const btnSend = $('#send');
  btnSend.addEventListener('click', () => {
    const comp = !!(etat.story && enComposition(etat.story));
    if (comp) return;
    validerEnvoi();
  });
  btnSend.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    if (!(etat.story && enComposition(etat.story))) return;
    demarrerMaintien();
  });
  btnSend.addEventListener('pointerup', () => annulerMaintien(true));
  btnSend.addEventListener('pointerleave', () => annulerMaintien(false));
  btnSend.addEventListener('pointercancel', () => annulerMaintien(false));
  btnSend.addEventListener('blur', () => annulerMaintien(false));
  btnSend.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && etat.story && enComposition(etat.story)) {
      e.preventDefault();
      demarrerMaintien();
    }
  });
  btnSend.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') annulerMaintien(true);
  });

  const btnSurcharge = $('#surcharge');
  if (btnSurcharge) {
    btnSurcharge.onclick = () => {
      const story = etat.story;
      if (etat.phase !== 'compose' || !etat.memoire || etat.memoire.surchargesRestantes() <= 0) return;
      if (story && enComposition(story)) return;
      const { permanents, vieRelu } = etat.histoire;
      const eligibles = etat.selection.filter((o) => o.alive && o.in && !permanents.has(o.w) && o.v < vieRelu);
      const cible = eligibles.find((o) => o.v <= 1) || eligibles[0];
      if (!cible || !etat.memoire.surcharger(cible.w)) return;
      const idx = etat.selection.indexOf(cible);
      if (idx >= 0) etat.selection.splice(idx, 1);
      if (aUnSouvenir(cible.w)) ambiance.souvenir = cible;
      annulerArmementTriage();
      peindreTout();
      montrerRelus([cible]);
      sonSurcharge();
      etat.decalageEnergie -= 0.06;
      ambiance.energie = Math.max(0.12, Math.min(1, etat.energieBase + etat.decalageEnergie));
      dessinerAnneau(ambiance.energie);
      reglerAmbianceSonore(ambiance.energie);
      ambiance.eclat = 0.85;
      reglerTemperature(undefined, -2);
      if (story) {
        signalerFaibles(story, etat.memoire);
        evaluer(story, 'moteur_surcharge', [cible.w]);
      }
      if (surMutationEtat) surMutationEtat(false);
      $('#prov').innerHTML = `<b>Condensateur déchargé</b> · « ${echapper(cible.w)} » stabilisé (−2 °C)`;
      clearTimeout(minuterieProvenance);
      minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 6000);
      afficherTampon();
    };
  }

  const btnTriage = $('#triage');
  if (btnTriage) {
    btnTriage.onclick = async () => {
      const story = etat.story;
      if (etat.phase !== 'compose' || !etat.memoire || (story && enComposition(story))) return;
      const paire = paireTriage(etat.selection);
      if (!paire) return;
      const cle = `${paire.source.w}|${paire.cible.w}`;
      if (triageArme !== cle) {
        triageArme = cle;
        clearTimeout(minuterieTriage);
        minuterieTriage = setTimeout(() => {
          triageArme = '';
          afficherTampon();
        }, 5500);
        bip(420, 0.04);
        $('#prov').innerHTML =
          `<b class="prov-crit">Triage actif</b> · Cliquer à nouveau pour couper « ${echapper(paire.source.w)} » et stabiliser « ${echapper(paire.cible.w)} »`;
        clearTimeout(minuterieProvenance);
        minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 5500);
        afficherTampon();
        return;
      }
      annulerArmementTriage();
      const res = etat.memoire.transferer(paire.source.w, paire.cible.w);
      if (!res) return;
      etat.phase = 'busy';
      etat.selection = [];
      afficherTampon();
      await tuerMot(res.source, true);
      peindreTout();
      montrerRelus([res.cible]);
      sonSurcharge();
      if (story) {
        evaluer(story, 'moteur_triage', [res.source.w, res.cible.w]);
        signalerFaibles(story, etat.memoire);
      }
      if (surMutationEtat) surMutationEtat(false);
      rafraichirEnquete();
      $('#prov').innerHTML =
        `<b>Triage effectué</b> · « ${echapper(res.source.w)} » délesté → « ${echapper(res.cible.w)} » maintenu sous tension`;
      clearTimeout(minuterieProvenance);
      minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 6500);
      etat.phase = 'compose';
      afficherTampon();
    };
  }

  // Les secteurs fragiles grésillent brièvement : une seule lettre intérieure passe en trame puis revient, sans gêner la lecture.
  setInterval(() => {
    if (!etat.memoire || etat.phase === 'corrode') return;
    etat.memoire.nuage.forEach((o) => {
      const el = puces.get(o.w);
      if (
        !o.alive ||
        o.v >= etat.histoire.vieRelu ||
        !el ||
        el.classList.contains('sel') ||
        el.classList.contains('gone') ||
        el.classList.contains('dying')
      )
        return;
      const chance = o.v <= 1 ? 0.38 : 0.14;
      const idx = o.w.length > 2 ? 1 + Math.floor(Math.random() * (o.w.length - 1)) : -1;
      peindre(o, Math.random() < chance ? idx : -1);
    });
  }, 1300);
}

/** Capacité du tampon selon la phase : taille_tampon en enquête, taille_rapport au scellé. */
function capaciteTampon(composition) {
  const h = etat.histoire;
  if (!h) return 3;
  return composition ? h.tamponRapport || h.tampon : h.tampon;
}

/** Construit (ou adapte) les cases du tampon et son libellé selon le nombre de cases actives. */
function assurerCases(composition) {
  const n = capaciteTampon(composition);
  const { habillage } = etat.histoire;
  const conteneur = $('#slots');
  if (conteneur.querySelectorAll('.slot').length !== n) {
    conteneur.innerHTML = Array.from({ length: n }, (_, i) => `<button class="slot" data-i="${i}"></button>`).join('');
    conteneur.querySelectorAll('.slot').forEach(
      (s) =>
        (s.onclick = () => {
          const o = etat.selection[+s.dataset.i];
          if (o) toucherMot(o);
        }),
    );
  }
  const lib = composition ? habillage.tamponSceller || habillage.tampon : habillage.tampon;
  $('#buf .lab').textContent =
    lib ||
    `${n > 1 ? 'Les secteurs posés ici sont consultés' : 'Le secteur posé ici est consulté'} et maintenu${n > 1 ? 's' : ''}`;
}

/** Vide le nuage et prépare les cases du tampon (nouvelle partie). */
export function reinitialiserLexique() {
  puces.clear();
  dernierePaire = '';
  alerteCourante = null;
  annulerInterference();
  annulerArmementTriage();
  annulerMaintien(false);
  document.body.classList.remove('condamnation', 'hesite');
  $('#prov').innerHTML = '';
  $('#ajout').innerHTML = '';
  $('#cloud').innerHTML = '';
  $('#liens')
    .querySelectorAll('line')
    .forEach((l) => l.remove());
  assurerCases(false);
  afficherTampon();
}

/** Dessine un secteur selon sa tension : toujours lisible d'un coup d'œil, avec un grésillement de trame ponctuel si fragile. */
export function peindre(o, extra = -1) {
  const puce = puces.get(o.w);
  if (!puce) return;
  const el = puce.querySelector('.nom');
  const { vieRelu } = etat.histoire;
  const v = o.v;
  const perm = etat.histoire.permanents.has(o.w);
  const abimee = !perm && v < vieRelu && extra > 0 && extra < o.w.length ? extra : -1;
  el.innerHTML = [...o.w]
    .map((c, i) => (i === abimee ? `<span class="sig">${v <= 1 ? '▒' : '░'}</span>` : echapper(c)))
    .join('');
  puce.dataset.v = perm || v >= vieRelu ? 3 : v <= 1 ? 1 : 2;
  const allumes = perm ? 3 : Math.min(3, v);
  puce.querySelectorAll('.points i').forEach((p, i) => p.classList.toggle('on', i < allumes));
  puce.setAttribute(
    'aria-label',
    perm ? `${o.w}, secteur permanent` : `${o.w}, tension ${v} sur ${Math.max(3, vieRelu)}`,
  );
}

/** Repeint tous les secteurs du nuage (après une corrosion). */
export function peindreTout() {
  etat.memoire.nuage.forEach((o) => peindre(o));
}

/** Reconstruit les puces du nuage à partir de etat.memoire.nuage (reprise de sauvegarde, sans animation d'entrée). */
export function restaurerNuage() {
  puces.clear();
  $('#cloud').innerHTML = '';
  if (!etat.memoire) return;
  for (const o of etat.memoire.nuage) {
    if (!o.alive) continue;
    const b = document.createElement('button');
    b.className = 'w' + (o.t === 'I' ? ' i' : '');
    b.dataset.w = o.w;
    b.innerHTML =
      '<span class="flotte"><span class="nom"></span><span class="points"><i></i><i></i><i></i></span></span>';
    if (etat.histoire.permanents.has(o.w)) b.classList.add('perm');
    b.onclick = () => toucherMot(o);
    b.onmouseenter = () => montrerProvenance(o);
    b.onfocus = () => montrerProvenance(o);
    puces.set(o.w, b);
    peindre(o);
    activerRefRapport(o.w);
    $('#cloud').appendChild(b);
  }
  placerMots();
}

/** Localise et (en phase de consultation) sélectionne un secteur vivant depuis le Rapport ou le Journal. */
export function selectionnerDepuisRapport(cle) {
  if (!etat.memoire || !cle) return false;
  const k = etat.histoire?.lexique?.cle(cle) || cle;
  const o = etat.memoire.mot(k);
  if (!o || !o.alive || !o.in) return false;
  impulsionMot(o.w);
  toucherMot(o);
  if (matchMedia('(max-width: 760px)').matches && etat.phase === 'compose') {
    fermerRapport();
    fermerJournal();
  }
  return true;
}

/** Un secteur arrive dans le nuage (tag # ajoute). */
export function ajouterMot(w) {
  const k = etat.histoire.lexique.cle(w);
  if (!k) {
    console.warn('# ajoute : mot absent du lexique :', w);
    return;
  }
  const o = etat.memoire.ajouter(k);
  if (!o) return;
  const b = document.createElement('button');
  b.className = 'w new' + (o.t === 'I' ? ' i' : '');
  b.dataset.w = o.w;
  b.innerHTML =
    '<span class="flotte"><span class="nom"></span><span class="points"><i></i><i></i><i></i></span></span>';
  if (etat.histoire.permanents.has(o.w)) b.classList.add('perm');
  b.onclick = () => toucherMot(o);
  b.onmouseenter = () => montrerProvenance(o);
  b.onfocus = () => montrerProvenance(o);
  puces.set(o.w, b);
  peindre(o);
  activerRefRapport(o.w);
  $('#cloud').appendChild(b);
  placerMots();
  setTimeout(() => b.classList.remove('new'), 1200);
  ton(660 + Math.random() * 200, 0.6, 0.03);
  setTimeout(() => etincelles(b, 16, VERT), 820);
}

/** Des secteurs viennent d'être consultés (tag # relu) : ils remontent en priorité. */
export function montrerRelus(mots) {
  mots.forEach((o) => {
    const el = puces.get(o.w);
    if (!el) return;
    peindre(o);
    etincelles(el, 14, CYAN);
  });
}

/** Étincelles sur les secteurs que le joueur vient d'envoyer. */
export function montrerEnvoi(mots) {
  mots.forEach((o) => etincelles(puces.get(o.w), 20, CYAN));
}

/** État d'alimentation lisible d'un secteur mémoire (permanent, prioritaire, en veille, imminent). */
function etatTension(o) {
  if (etat.histoire.permanents.has(o.w)) return { texte: 'Verrouillé · permanent', cls: 'perm' };
  if (o.v >= etat.histoire.vieRelu) return { texte: 'Sous tension · prioritaire', cls: 'fort' };
  if (o.v <= 1) return { texte: 'Délestage imminent', cls: 'crit' };
  return { texte: 'En veille · 1 cycle avant alerte', cls: 'moyen' };
}

/** Légende d'un secteur mémoire (état d'alimentation + fonction Ink provenance), affichée au survol ou au toucher. */
function montrerProvenance(o) {
  if (!o.alive) return;
  const t = String(evaluer(etat.story, 'provenance', [o.w], '') || '');
  const st = etatTension(o);
  $('#prov').innerHTML =
    `<b>${echapper(o.w)}</b> <span class="prov-etat ${st.cls}">${echapper(st.texte)}</span>` +
    (t ? ` · ${echapper(t)}` : '');
  clearTimeout(minuterieProvenance);
  minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 6500);
}

/** Toucher un secteur : montre sa provenance et son image dans l'iris ; pendant la consultation, le pose dans le tampon ou l'en retire. */
function toucherMot(o) {
  if (!o.alive) return;
  montrerProvenance(o);
  if (etat.phase !== 'compose') {
    if (aUnSouvenir(o.w)) ambiance.souvenir = o;
    return;
  }
  const composition = !!(etat.story && enComposition(etat.story));
  const sel = etat.selection;
  const i = sel.indexOf(o);
  if (i >= 0) {
    sel.splice(i, 1);
    const reste = [...sel].reverse().find((x) => aUnSouvenir(x.w));
    if (reste) ambiance.souvenir = reste;
    else if (ambiance.souvenir === o) ambiance.souvenir = null;
  } else if (sel.length < capaciteTampon(composition)) {
    sel.push(o);
    if (aUnSouvenir(o.w)) ambiance.souvenir = o;
  } else return;
  annulerArmementTriage();
  annulerMaintien(false);
  bip(i >= 0 ? 330 : 700, 0.05);
  afficherTampon();
}

/** Met à jour les cases de consultation, le bouton (Consulter ou Maintenir pour sceller), le triage, le condensateur et les liens/avis. */
export function afficherTampon() {
  const sel = etat.selection;
  const story = etat.story;
  const lib = etat.histoire.habillage;
  const composition = !!(story && enComposition(story));
  assurerCases(composition);
  document.querySelectorAll('.slot').forEach((s, i) => (s.textContent = sel[i] ? sel[i].w : ''));

  annulerInterference();
  let paireLiee = null;
  let paireMasquee = null;

  if (etat.phase === 'compose' && composition) {
    alerteCourante = lireAlerteRapport(story, sel);
    const phrases = sel
      .map((o) => {
        const t = String(evaluer(story, 'phrase_rapport', [o.w], '') || '');
        return t ? `<p>${echapper(t)}</p>` : '';
      })
      .join('');
    const niveauCls = ['crit', 'warn', 'info'].includes(alerteCourante?.niveau?.toLowerCase())
      ? alerteCourante.niveau.toLowerCase()
      : 'info';
    const bandeauAlerte = alerteCourante
      ? `<p class="alerte-regle alerte-${niveauCls}">${echapper(alerteCourante.texte)}</p>`
      : '';
    $('#ajout').innerHTML = bandeauAlerte + phrases;
    mettreAJourDossierRapport(sel, false, alerteCourante);
    document.body.classList.toggle('condamnation', alerteCourante?.niveau === 'CRIT');
    dernierePaire = '';
  } else if (!composition) {
    alerteCourante = null;
    document.body.classList.remove('condamnation');
    if (etat.phase === 'compose' && story && sel.length >= 2) {
      for (let i = 0; i < sel.length && !paireLiee; i++) {
        for (let j = i + 1; j < sel.length; j++) {
          if (evaluer(story, 'lien_masque', [sel[i].w, sel[j].w], 0)) {
            paireMasquee = [sel[i], sel[j]];
            paireLiee = paireMasquee;
            break;
          }
          if (evaluer(story, 'a_un_lien', [sel[i].w, sel[j].w], 0)) {
            paireLiee = [sel[i], sel[j]];
            break;
          }
        }
      }
    }
    if (paireLiee) {
      const [a, b] = paireLiee;
      $('#ajout').innerHTML = `<p class="synergie">Lien détecté · ${echapper(a.w)} ↔ ${echapper(b.w)}</p>`;
      const clePaire = [a.w, b.w].sort().join('|');
      if (clePaire !== dernierePaire) {
        dernierePaire = clePaire;
        sonLien();
      }
      if (paireMasquee) {
        minuterieInterference = setTimeout(() => {
          if (etat.phase !== 'compose') return;
          sonInterference();
          document.body.classList.add('hesite');
          setTimeout(() => document.body.classList.remove('hesite'), 450);
          tracerLiens(null);
          $('#ajout').innerHTML =
            '<p class="interference">Aucune corrélation directe · <span>vérification manuelle disponible</span></p>';
        }, 480);
      }
    } else {
      $('#ajout').innerHTML = '';
      dernierePaire = '';
    }
  }

  if (etat.memoire) etat.memoire.nuage.forEach((o) => puces.get(o.w)?.classList.toggle('sel', sel.includes(o)));
  tracerLiens(paireLiee);

  const btnSend = $('#send');
  btnSend.disabled = !(etat.phase === 'compose' && sel.length);
  btnSend.classList.toggle('scelle-maintien', composition);
  btnSend.classList.toggle('crit', composition && alerteCourante?.niveau === 'CRIT');
  btnSend.textContent = composition ? `Maintenir · ${lib.sceller || 'Sceller'}` : lib.relire || 'Consulter';

  const btnTriage = $('#triage');
  if (btnTriage) {
    const { permanents, vieRelu } = etat.histoire;
    const nonPerm = etat.memoire ? etat.memoire.nuage.filter((o) => o.alive && !permanents.has(o.w)) : [];
    const dispo = etat.memoire ? etat.memoire.triageDisponible() : false;
    const visible = !composition && nonPerm.length >= 2 && nonPerm.some((o) => o.v < vieRelu);
    btnTriage.hidden = !visible;
    if (visible) {
      const paire = etat.phase === 'compose' && dispo ? paireTriage(sel) : null;
      const cle = paire ? `${paire.source.w}|${paire.cible.w}` : '';
      const arme = !!paire && triageArme === cle;
      btnTriage.disabled = !paire;
      btnTriage.classList.toggle('arme', arme);
      btnTriage.textContent = !dispo
        ? '⊘ Triage (fait)'
        : arme
          ? `Couper ${paire.source.w} → ${paire.cible.w}`
          : '⊘ Triage';
      btnTriage.title = !dispo
        ? 'Un seul triage actif est possible par cycle'
        : paire
          ? `Délester « ${paire.source.w} » pour maintenir « ${paire.cible.w} » sous tension`
          : 'Pose 1 secteur viable (2–3 pts) à couper et 1 secteur affaibli à stabiliser (1 fois par cycle)';
    }
  }

  const btnSurcharge = $('#surcharge');
  if (btnSurcharge) {
    const restant = etat.memoire ? etat.memoire.surchargesRestantes() : 0;
    const visible = !composition && !!etat.memoire && restant > 0;
    btnSurcharge.hidden = !visible;
    if (visible) {
      const { permanents, vieRelu } = etat.histoire;
      const eligible = sel.some((o) => o.alive && !permanents.has(o.w) && o.v < vieRelu);
      btnSurcharge.disabled = !(etat.phase === 'compose' && eligible);
      btnSurcharge.textContent = `⚡ Condensateur (${restant})`;
    }
  }
}

/** Le joueur compose : attend qu'il pose ses secteurs et consulte (ou maintienne pour sceller). Renvoie les secteurs choisis. */
export async function attendreRelecture() {
  const { permanents } = etat.histoire;
  const cap = capaciteTampon(!!(etat.story && enComposition(etat.story)));
  etat.phase = 'compose';
  $('#cloud').classList.remove('locked');
  if (!ecranLarge()) fermerRapport();
  const risque = etat.memoire.nuage.some((o) => o.alive && o.v <= 1 && !permanents.has(o.w));
  $('#ajout').innerHTML = '';
  indice(
    etat.consigne
      ? etat.consigne
      : risque
        ? 'les secteurs en rose seront délestés à la fin du cycle s’ils ne sont pas consultés'
        : `pose 1 à ${cap} secteur${cap > 1 ? 's' : ''}, puis consulte`,
  );
  afficherTampon();
  const choisis = await new Promise((r) => (quandEnvoye = r));
  $('#cloud').classList.add('locked');
  indice('');
  etat.consigne = '';
  etat.selection = [];
  afficherTampon();
  if (!enComposition(etat.story)) $('#ajout').innerHTML = '';
  return choisis;
}

/** Un secteur mémoire est délesté sous les yeux du joueur : il grésille en trame rose, se brise ; le rapport marque la preuve perdue. */
export async function tuerMot(o, dejaTue = false) {
  if (!dejaTue) etat.memoire.tuer(o);
  const el = puces.get(o.w);
  if (!el) return;
  el.classList.add('dying');
  el.querySelector('.nom').innerHTML = `<span class="sig">${'▒'.repeat(o.w.length)}</span>`;
  sonMort(o.t === 'I');
  await attendre(650);
  // Tout secteur cité entre crochets dans le rapport s'y marque délesté ; sinon ses éclats s'effacent.
  const cibles = lettresDuMot(o.w);
  briserMot(o.w, el.querySelector('.nom').getBoundingClientRect(), rapportOuvert() ? cibles : []);
  if (cibles.length && !rapportOuvert()) signalerRapport();
  el.classList.add('gone');
  setTimeout(() => {
    el.remove();
    puces.delete(o.w);
    placerMots();
  }, 600);
  if (o.t === 'I')
    ambiance.soi = Math.max(0.25, ambiance.soi - 0.75 / Math.max(1, etat.histoire.lexique.souvenirs.length));
  if (cibles.length) setTimeout(() => corrompre(cibles), 1300);
  await attendre(900);
  if (ambiance.souvenir?.w === o.w) ambiance.souvenir = null;
}

/** Pendant les faisceaux, le nuage s'efface presque. */
export async function estomperNuage(ms) {
  const c = $('#cloud');
  c.style.transition = 'opacity 2s';
  c.style.opacity = '.15';
  await attendre(ms);
  c.style.opacity = '';
}
