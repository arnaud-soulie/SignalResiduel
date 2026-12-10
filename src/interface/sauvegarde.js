// Persistance locale légère (hors ligne) : vitesse de lecture, sauvegarde automatique en cours
// et marque-page du dernier scellé (cycle 6) pour rejouer d'autres fins sans tout recommencer.
import { empreinte } from '../moteur/texte.js';

const CLE_VITESSE = 'signal-residuel:vitesse:v1';
const CLE_EN_COURS = 'signal-residuel:reprise:v1';
const CLE_SCELLE = 'signal-residuel:scelle:v1';

const VITESSES = ['normal', 'rapide', 'instant'];

function lireJson(cle) {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? JSON.parse(brut) : null;
  } catch {
    return null;
  }
}

function ecrireJson(cle, valeur) {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // stockage indisponible (navigation privée ou restriction locale)
  }
}

/** Vitesse de frappe choisie : 'normal', 'rapide' ou 'instant'. */
export function lireVitesse() {
  try {
    const v = localStorage.getItem(CLE_VITESSE);
    if (VITESSES.includes(v)) return v;
  } catch {
    // stockage indisponible
  }
  return 'normal';
}

/** Enregistre la vitesse de frappe et la renvoie. */
export function reglerVitesse(v) {
  const propre = VITESSES.includes(v) ? v : 'normal';
  try {
    localStorage.setItem(CLE_VITESSE, propre);
  } catch {
    // stockage indisponible
  }
  return propre;
}

/** Passe à la vitesse suivante (normal → rapide → instant → normal) et la renvoie. */
export function alternerVitesse() {
  const i = VITESSES.indexOf(lireVitesse());
  return reglerVitesse(VITESSES[(i + 1) % VITESSES.length]);
}

/** Empreinte complète de l'histoire chargée (titre, lexique et JSON compilé) pour éviter de charger une sauvegarde incompatible. */
export function signatureHistoire(histoire) {
  if (!histoire) return '';
  const mots = histoire.lexique?.tous?.join(',') || '';
  const titre = histoire.habillage?.titre || '';
  const hashJson = empreinte(histoire.json || '');
  return `${titre}|${histoire.lexique?.tous?.length || 0}|${mots}|${hashJson}`;
}

export function sauvegarderEnCours(snap) {
  ecrireJson(CLE_EN_COURS, snap);
}

export function lireSauvegardeEnCours(sig) {
  const snap = lireJson(CLE_EN_COURS);
  if (!snap || !snap.storyJson || (sig && snap.sig !== sig)) return null;
  return snap;
}

export function effacerSauvegardeEnCours() {
  ecrireJson(CLE_EN_COURS, null);
}

export function sauvegarderScelle(snap) {
  ecrireJson(CLE_SCELLE, snap);
}

export function lireSauvegardeScelle(sig) {
  const snap = lireJson(CLE_SCELLE);
  if (!snap || !snap.storyJson || (sig && snap.sig !== sig)) return null;
  return snap;
}

export function effacerSauvegardeScelle() {
  ecrireJson(CLE_SCELLE, null);
}
