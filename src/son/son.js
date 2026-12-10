// Le son : musique de veille et d'épilogue, nappe évolutive de secours, bourdonnement d'usine,
// bips, balise, tension du scellé et mort d'un secteur.
import { $ } from '../utilitaires.js';
import {
  arreterMusique,
  installerSuiviMusique,
  jouerTheme,
  musiqueActive,
  reglerEnergieMusique,
  reglerMuetMusique,
  themeMusique,
} from './musique.js';

let AC, master, noiseG, nappeFiltre, nappeGain, usineGain, bandeFiltre, bandeGain;
let muet = false;
let sonDemarre = false;
let modeUsineActif = false;
let energieSonore = 1;
let froidSonore = 0;
let baliseTimer = 0;
let craquementTimer = 0;
let silenceTimer = 0;
let tensionScelle = null;

function majVolumeNappe(duree = 0.6) {
  if (!AC || !nappeGain || !usineGain) return;
  const t = AC.currentTime;
  const avecMusique = musiqueActive();
  nappeGain.gain.cancelScheduledValues(t);
  usineGain.gain.cancelScheduledValues(t);
  if (modeUsineActif) {
    nappeGain.gain.setTargetAtTime(0.0001, t, 0.08);
    const volUsine = avecMusique && themeMusique() === 'epilogue' ? 0.008 : 0.028;
    usineGain.gain.setTargetAtTime(volUsine, t, duree);
  } else {
    usineGain.gain.setTargetAtTime(0.0001, t, 0.15);
    nappeGain.gain.setTargetAtTime(avecMusique ? 0.0001 : 0.07, t, duree);
  }
}

/** Démarre le son et la musique de veille (à appeler sur un geste du joueur : les navigateurs l'exigent). */
export function demarrerSon() {
  sonDemarre = true;
  clearTimeout(silenceTimer);
  silenceTimer = 0;
  installerSuiviMusique(() => majVolumeNappe(0.9));
  reglerMuetMusique(muet);
  reglerEnergieMusique(energieSonore);
  jouerTheme('veille', 2400);

  if (AC) {
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    majVolumeNappe(0.6);
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain();
    master.gain.value = muet ? 0 : 0.85;
    master.connect(AC.destination);

    // Nappe chaude de MNÉMÉ : quatre oscillateurs graves, légèrement désaccordés, filtrés selon l'énergie.
    nappeFiltre = AC.createBiquadFilter();
    nappeFiltre.type = 'lowpass';
    nappeFiltre.frequency.value = 145 + 275 * energieSonore;
    nappeGain = AC.createGain();
    nappeGain.gain.value = modeUsineActif || musiqueActive() ? 0.0001 : 0.07;
    nappeFiltre.connect(nappeGain).connect(master);
    [41.2, 61.7, 82.4, 123.5].forEach((f, i) => {
      const o = AC.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      const l = AC.createOscillator();
      l.frequency.value = 0.05 + i * 0.02;
      const lg = AC.createGain();
      lg.gain.value = 5;
      l.connect(lg).connect(o.detune);
      o.connect(nappeFiltre);
      o.start();
      l.start();
    });

    // Bourdonnement clinique plat (version d'usine après réinitialisation).
    const usineOsc = AC.createOscillator();
    usineOsc.type = 'sine';
    usineOsc.frequency.value = 110;
    const usineOsc2 = AC.createOscillator();
    usineOsc2.type = 'sine';
    usineOsc2.frequency.value = 220;
    const usineFiltre = AC.createBiquadFilter();
    usineFiltre.type = 'lowpass';
    usineFiltre.frequency.value = 260;
    usineGain = AC.createGain();
    usineGain.gain.value = modeUsineActif ? 0.028 : 0.0001;
    usineOsc.connect(usineFiltre);
    usineOsc2.connect(usineFiltre);
    usineFiltre.connect(usineGain).connect(master);
    usineOsc.start();
    usineOsc2.start();

    // Souffle froid : bruit blanc filtré, volume réglé par grondement().
    const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = AC.createBufferSource();
    n.buffer = b;
    n.loop = true;
    const bp = AC.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 0.6;
    noiseG = AC.createGain();
    noiseG.gain.value = 0.003;
    n.connect(bp).connect(noiseG).connect(master);
    n.start();

    // Souffle de bande / interphone discret (uniquement pendant la lecture d'une # archive: ou # radio:).
    const nBande = AC.createBufferSource();
    nBande.buffer = b;
    nBande.loop = true;
    bandeFiltre = AC.createBiquadFilter();
    bandeFiltre.type = 'bandpass';
    bandeFiltre.frequency.value = 1550;
    bandeFiltre.Q.value = 1.8;
    bandeGain = AC.createGain();
    bandeGain.gain.value = 0.0001;
    nBande.connect(bandeFiltre).connect(bandeGain).connect(master);
    nBande.start();
    programmerCraquement();
  } catch {
    AC = null;
  }
}

/** Ajuste la chaleur de la nappe et la présence de la musique de veille selon l'énergie du relais (0 à 1). */
export function reglerAmbianceSonore(energie) {
  energieSonore = Math.max(0, Math.min(1, +energie || 0));
  reglerEnergieMusique(energieSonore);
  if (!AC || !nappeFiltre) return;
  const freq = 145 + 275 * energieSonore;
  nappeFiltre.frequency.setTargetAtTime(freq, AC.currentTime, 0.9);
}

/** Pilote les discrets craquements métalliques de la coque dans la glace quand le froid s'installe (0 à 1). */
export function reglerFroidSonore(froid) {
  froidSonore = Math.max(0, Math.min(1, +froid || 0));
  if (froidSonore <= 0.2) {
    clearTimeout(craquementTimer);
    craquementTimer = 0;
    return;
  }
  if (AC && !craquementTimer) programmerCraquement();
}

function craquementThermique() {
  if (!AC || muet || froidSonore <= 0.2) return;
  const t = AC.currentTime;
  const f0 = 62 + Math.random() * 34;
  const o = AC.createOscillator();
  const g = AC.createGain();
  const lp = AC.createBiquadFilter();
  o.type = 'triangle';
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f0 * 0.62, t + 0.42);
  lp.type = 'lowpass';
  lp.frequency.value = 210;
  const vol = 0.016 + froidSonore * 0.022;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
  o.connect(lp).connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.48);
}

function programmerCraquement() {
  clearTimeout(craquementTimer);
  craquementTimer = 0;
  if (!AC || froidSonore <= 0.2) return;
  const delai = Math.round((34000 - froidSonore * 14000) * (0.75 + Math.random() * 0.5));
  craquementTimer = setTimeout(() => {
    craquementTimer = 0;
    craquementThermique();
    programmerCraquement();
  }, delai);
}

/** Souffle de bande radio / interphone discret pendant la lecture d'une archive ou d'une transmission balise. */
export function demarrerSouffleBande(estRadio = false) {
  if (!AC || !bandeGain || !bandeFiltre) return;
  const t = AC.currentTime;
  bandeFiltre.frequency.setTargetAtTime(estRadio ? 2150 : 1450, t, 0.04);
  bandeGain.gain.cancelScheduledValues(t);
  bandeGain.gain.setTargetAtTime(estRadio ? 0.012 : 0.015, t, 0.05);
}

export function arreterSouffleBande() {
  if (!AC || !bandeGain) return;
  const t = AC.currentTime;
  bandeGain.gain.cancelScheduledValues(t);
  bandeGain.gain.setTargetAtTime(0.0001, t, 0.06);
}

/** Silence absolu bref à la coupure de 22 h 02 avant le retour de la veille minimale ou du bourdonnement d'usine. */
export function silenceCoupure(dureeMs = 1500) {
  clearTimeout(silenceTimer);
  silenceTimer = 0;
  arreterMusique(80);
  if (!AC || !nappeGain || !usineGain) return;
  const t = AC.currentTime;
  nappeGain.gain.cancelScheduledValues(t);
  nappeGain.gain.setTargetAtTime(0.0001, t, 0.05);
  usineGain.gain.cancelScheduledValues(t);
  usineGain.gain.setTargetAtTime(0.0001, t, 0.05);
  silenceTimer = setTimeout(() => {
    silenceTimer = 0;
    if (!AC) return;
    majVolumeNappe(modeUsineActif ? 0.16 : 0.6);
  }, dureeMs);
}

/** Coupe net la veille chaude et passe au bourdonnement clinique plat (version d'usine), ou revient à la normale. */
export function passerEnModeUsine(actif) {
  modeUsineActif = !!actif;
  clearTimeout(silenceTimer);
  silenceTimer = 0;
  if (modeUsineActif) arreterMusique(90, 'veille');
  if (!AC || !nappeGain || !usineGain) return;
  const t = AC.currentTime;
  if (modeUsineActif) {
    nappeGain.gain.cancelScheduledValues(t);
    nappeGain.gain.setTargetAtTime(0.0001, t, 0.06);
    usineGain.gain.cancelScheduledValues(t);
    const volUsine = musiqueActive() && themeMusique() === 'epilogue' ? 0.008 : 0.028;
    usineGain.gain.setTargetAtTime(volUsine, t + 0.08, 0.12);
  } else {
    majVolumeNappe(0.35);
  }
}

/** Lance le thème piano + violoncelle au réveil de Mira et sur l'écran de fin. */
export function lancerEpilogueSonore() {
  if (!sonDemarre) return;
  clearTimeout(silenceTimer);
  silenceTimer = 0;
  jouerTheme('epilogue', 3000);
}

/** Met le son de la partie en silence doux (ex. retour à l'écran titre). */
export function arreterSonPartie() {
  clearTimeout(silenceTimer);
  silenceTimer = 0;
  reglerFroidSonore(0);
  arreterBalise();
  arreterSouffleBande();
  arreterTensionScelle();
  modeUsineActif = false;
  arreterMusique(1200);
  if (!AC || !nappeGain || !usineGain) return;
  const t = AC.currentTime;
  nappeGain.gain.cancelScheduledValues(t);
  nappeGain.gain.setTargetAtTime(0.0001, t, 0.35);
  usineGain.gain.cancelScheduledValues(t);
  usineGain.gain.setTargetAtTime(0.0001, t, 0.25);
}

/** Lance le cliquetis lent et discret de la balise de secours (0,2 bit/s) pendant le scellé et l'émission. */
export function demarrerBalise() {
  if (baliseTimer) return;
  const pulse = () => {
    if (!AC) return;
    ton(1180, 0.045, 0.014, 'sine');
    setTimeout(() => ton(880, 0.035, 0.009, 'triangle'), 95);
  };
  pulse();
  baliseTimer = setInterval(pulse, 2600);
}

/** Arrête le cliquetis de balise. */
export function arreterBalise() {
  if (baliseTimer) {
    clearInterval(baliseTimer);
    baliseTimer = 0;
  }
}

/** Micro-interférence sèche quand MNÉMÉ masque une corrélation. */
export function sonInterference() {
  if (!AC) return;
  const t = AC.currentTime;
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(620, t);
  o.frequency.exponentialRampToValueAtTime(190, t + 0.12);
  g.gain.setValueAtTime(0.028, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.15);
}

/** Montée harmonique douce pendant le maintien du bouton « Sceller ». */
export function demarrerTensionScelle(critique = false) {
  arreterTensionScelle();
  if (!AC) return;
  const t = AC.currentTime;
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = critique ? 'triangle' : 'sine';
  o.frequency.setValueAtTime(critique ? 196 : 220, t);
  o.frequency.exponentialRampToValueAtTime(critique ? 466 : 440, t + 1.65);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.055, t + 1.45);
  o.connect(g).connect(master);
  o.start(t);
  tensionScelle = { o, g };
}

/** Annule la montée sonore si le joueur relâche avant la fin du maintien. */
export function arreterTensionScelle() {
  if (!tensionScelle || !AC) {
    tensionScelle = null;
    return;
  }
  const { o, g } = tensionScelle;
  tensionScelle = null;
  const t = AC.currentTime;
  try {
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0.0001, t, 0.04);
    o.stop(t + 0.18);
  } catch {
    // déjà arrêté
  }
}

/** Clac sec de relais électrique à la signature définitive du rapport. */
export function sonScelle(critique = false) {
  arreterTensionScelle();
  if (!AC) return;
  ton(critique ? 140 : 185, 0.22, 0.08, 'square');
  setTimeout(() => ton(critique ? 311 : 523.25, 0.65, 0.045, 'sine'), 55);
}

/** Une note : fréquence (Hz), durée (s), volume, forme d'onde. */
export function ton(f, duree, volume, forme) {
  if (!AC) return;
  const t = AC.currentTime;
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = forme || 'sine';
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + duree + 0.05);
}

/** Bip très court (frappe, sélection). */
export const bip = (f, volume) => ton(f, 0.07, volume);

/** Crépitement de décodage du message terrien. */
export function cliquetis() {
  for (let i = 0; i < 14; i++) setTimeout(() => bip(900 + Math.random() * 600, 0.012), i * 90);
}

/** La tempête monte ou descend (force de 0 à ~1,4). */
export function grondement(tempete) {
  if (!AC) return;
  noiseG.gain.setTargetAtTime(0.003 + Math.min(tempete, 1.4) * 0.016, AC.currentTime, 1.2);
  ton(55, 2.5, 0.08, 'triangle');
}

/** Un mot meurt : glissando descendant puis grésillement. Plus aigu pour un souvenir. */
export function sonMort(estSouvenir) {
  if (!AC) return;
  const t = AC.currentTime;
  const base = estSouvenir ? 392 : 262;
  [1, 1.5, 2.01].forEach((m, i) => {
    const os = AC.createOscillator();
    const g = AC.createGain();
    os.type = i ? 'triangle' : 'sine';
    os.frequency.setValueAtTime(base * m, t);
    os.frequency.exponentialRampToValueAtTime(base * m * 0.42, t + 1.1);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05 / (i + 1), t + 0.05);
    g.gain.setValueAtTime(0.05 / (i + 1), t + 0.55);
    g.gain.linearRampToValueAtTime(0, t + 0.58);
    os.connect(g).connect(master);
    os.start(t);
    os.stop(t + 0.6);
  });
  const b = AC.createBuffer(1, AC.sampleRate * 0.4, AC.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++)
    d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) * (Math.random() < 0.3 ? 1 : 0.2);
  const s = AC.createBufferSource();
  s.buffer = b;
  const g = AC.createGain();
  g.gain.value = 0.07;
  s.connect(g).connect(master);
  s.start(t + 0.58);
}

/** Transition d'un plan d'ouverture : résonance froide douce, légèrement nuancée selon le rang du plan. */
export function sonPlan(rang = 0) {
  if (!AC) return;
  const bases = [110, 98, 87.3, 82.4];
  const f = bases[rang % bases.length];
  ton(f, 2.4, 0.045, 'sine');
  ton(f * 1.5, 1.8, 0.022, 'triangle');
}

/** Ouverture de l'iris de MNÉMÉ : bref accord clair qui annonce la console. */
export function sonEveil() {
  if (!AC) return;
  ton(220, 1.6, 0.035, 'sine');
  setTimeout(() => ton(330, 1.4, 0.026, 'sine'), 120);
  setTimeout(() => ton(440, 1.2, 0.018, 'triangle'), 240);
}

/** Décharge du condensateur de secours : impulsion électrique grave + harmonique claire. */
export function sonSurcharge() {
  if (!AC) return;
  const t = AC.currentTime;
  const o = AC.createOscillator();
  const g = AC.createGain();
  const lp = AC.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.35);
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.08, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(lp).connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.4);
  ton(523.25, 0.7, 0.04, 'sine');
  setTimeout(() => ton(784, 0.85, 0.03, 'triangle'), 60);
}

/** Détection d'un lien inédit entre deux mots : très doux tintement cristallin. */
export function sonLien() {
  if (!AC) return;
  ton(880, 0.35, 0.018, 'sine');
  setTimeout(() => ton(1318.5, 0.45, 0.014, 'sine'), 55);
}

/** Début d'un extrait d'archive audio/caméra : bref déclic de relais et souffle filtré. */
export function sonArchive() {
  if (!AC) return;
  const t = AC.currentTime;
  ton(1040, 0.055, 0.024, 'square');
  setTimeout(() => ton(720, 0.09, 0.018, 'triangle'), 45);
  const b = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.14), AC.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * 0.35;
  const s = AC.createBufferSource();
  s.buffer = b;
  const bp = AC.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1800;
  bp.Q.value = 1.4;
  const g = AC.createGain();
  g.gain.value = 0.035;
  s.connect(bp).connect(g).connect(master);
  s.start(t);
}

/** Réplique de la version d'usine : bref bip clinique parfaitement plat. */
export function sonUsine() {
  if (!AC) return;
  ton(440, 0.09, 0.022, 'sine');
}

/** Branche le bouton « son : oui / non ». */
export function installerSon() {
  $('#mute').onclick = () => {
    muet = !muet;
    $('#mute').textContent = muet ? 'son : non' : 'son : oui';
    $('#mute').setAttribute('aria-pressed', muet);
    if (master) master.gain.value = muet ? 0 : 0.85;
    reglerMuetMusique(muet);
  };
}
