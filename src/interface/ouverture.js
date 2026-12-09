// Séquence d'ouverture plein écran (tags # plan:, # cadre:, # surtitre: dans l'Ink).
// Enchaîne des tableaux fixes animés (fondu enchaîné, léger mouvement lent et repère sonore Web Audio)
// avant d'ouvrir l'iris de MNÉMÉ. Tout le texte vient de l'histoire ; « Passer » rejoint la console aussitôt.
import { $, attendre } from '../utilitaires.js';
import { changerEcran } from './ecrans.js';
import { lireVitesse } from './sauvegarde.js';
import { bip, sonEveil, sonPlan } from '../son/son.js';
import { IMAGES_SOUVENIRS } from '../visuel/images-souvenirs.js';

let ouverte = false;
let passee = false;
let enTrainDeTaper = false;
let sauter = false;
let quandSuite = null;
let coucheActive = 0;
let imageCourante = '';
let rangPlan = 0;

/** « Somnifère » → « somnifere » : retrouve l'image-souvenir intégrée pour # cadre. */
const cleSouvenir = (mot) =>
  String(mot || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const souvenirs = {};
for (const [nom, donnees] of Object.entries(IMAGES_SOUVENIRS)) souvenirs[cleSouvenir(nom)] = donnees;

/** Avance : termine la frappe en cours, ou passe au plan suivant. */
function avancer() {
  if (enTrainDeTaper) sauter = true;
  else if (quandSuite) {
    const r = quandSuite;
    quandSuite = null;
    $('#ov-suite').classList.remove('on');
    r();
  }
}

/** Passe toute la séquence d'ouverture pour rejoindre directement la console. */
function passer() {
  passee = true;
  sauter = true;
  if (quandSuite) {
    const r = quandSuite;
    quandSuite = null;
    $('#ov-suite').classList.remove('on');
    r();
  }
}

/** Branche les interactions souris, tactile et clavier de l'ouverture. */
export function installerOuverture() {
  $('#ouverture').addEventListener('click', (e) => {
    if (e.target.closest('#passer-ouverture')) return;
    avancer();
  });
  $('#passer-ouverture').addEventListener('click', (e) => {
    e.stopPropagation();
    bip(440, 0.03);
    passer();
  });
  addEventListener('keydown', (e) => {
    if (document.body.dataset.ecran !== 'ouverture') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      passer();
    } else if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !e.target.closest('button')) {
      e.preventDefault();
      avancer();
    }
  });
}

/** Remet l'ouverture à zéro avant une nouvelle partie. */
export function reinitialiserOuverture() {
  ouverte = false;
  passee = false;
  enTrainDeTaper = false;
  sauter = false;
  quandSuite = null;
  coucheActive = 0;
  imageCourante = '';
  rangPlan = 0;
  const ov = $('#ouverture');
  if (!ov) return;
  ov.hidden = true;
  ov.classList.remove('visible', 'avec-cadre');
  $('#plan-a').className = 'plan';
  $('#plan-b').className = 'plan';
  $('#cadre-optique').hidden = true;
  $('#cadre-optique').classList.remove('actif');
  $('#ov-surtitre').textContent = '';
  $('#ov-texte').textContent = '';
  $('#ov-suite').classList.remove('on');
}

export const ouverturePassee = () => passee;

/** Met à jour le décor plein écran avec fondu enchaîné si l'image change. */
function poserPlan(nomImage) {
  const propre = String(nomImage || '').trim();
  if (!/^[a-zA-Z0-9._-]+$/.test(propre)) return;
  if (propre === imageCourante) return;
  imageCourante = propre;
  coucheActive = 1 - coucheActive;
  const entrant = coucheActive ? $('#plan-b') : $('#plan-a');
  const sortant = coucheActive ? $('#plan-a') : $('#plan-b');
  entrant.className = 'plan';
  entrant.src = `images/${propre}`;
  void entrant.offsetWidth; // relance la dérive lente sur le nouveau plan
  entrant.classList.add('actif', rangPlan % 2 ? 'derive-b' : 'derive-a');
  sortant.classList.remove('actif');
  sonPlan(rangPlan++);
}

/** Affiche ou masque le cadre optique central (image-souvenir à sa définition native). */
function poserCadre(mot) {
  const ov = $('#ouverture');
  const fig = $('#cadre-optique');
  const img = $('#cadre-img');
  const donnees = mot ? souvenirs[cleSouvenir(mot)] : null;
  if (donnees) {
    img.src = donnees;
    fig.hidden = false;
    ov.classList.add('avec-cadre');
    requestAnimationFrame(() => fig.classList.add('actif'));
  } else {
    ov.classList.remove('avec-cadre');
    fig.classList.remove('actif');
    fig.hidden = true;
  }
}

/** Affiche un tableau d'ouverture puis attend le geste du joueur (ou « Passer »). */
export async function afficherPlan({ image, cadre = '', surtitre = '', texte = '' }) {
  if (passee) return;
  const ov = $('#ouverture');
  if (!ouverte) {
    ouverte = true;
    ov.hidden = false;
    changerEcran('ouverture');
    requestAnimationFrame(() => ov.classList.add('visible'));
  }
  poserPlan(image);
  poserCadre(cadre);
  $('#ov-surtitre').textContent = surtitre || '';
  const el = $('#ov-texte');
  el.textContent = '';
  $('#ov-suite').classList.remove('on');

  if (texte) {
    const vitesse = lireVitesse();
    if (vitesse === 'instant') {
      el.textContent = texte;
    } else {
      const pas = vitesse === 'rapide' ? 6 : 15;
      enTrainDeTaper = true;
      sauter = false;
      for (let i = 1; i <= texte.length; i++) {
        if (sauter || passee) break;
        el.textContent = texte.slice(0, i);
        if (i % 4 === 0) bip(410, 0.008);
        await attendre(pas);
      }
      el.textContent = texte;
      enTrainDeTaper = false;
      sauter = false;
    }
  }
  if (passee) return;

  await new Promise((r) => {
    $('#ov-suite').classList.add('on');
    quandSuite = r;
  });
}

/** Ferme la séquence d'ouverture et ouvre l'écran de jeu (avec l'ouverture de l'iris). */
export function quitterOuverture() {
  if (ouverte) {
    ouverte = false;
    const ov = $('#ouverture');
    ov.classList.remove('visible');
    ov.hidden = true;
    sonEveil();
  }
  if (document.body.dataset.ecran !== 'jeu') changerEcran('jeu');
}
