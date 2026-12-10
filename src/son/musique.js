// Lecteur musical de Signal Résiduel : deux thèmes (veille avec MNÉMÉ et épilogue),
// boucle en fondu croisé sans couture, volume adapté à l'énergie et compatibilité totale en file://.
// Fonctionne via <audio> standard (aucun fetch ni filtre CORS) pour rester jouable en double-cliquant jeu/index.html.

const PISTES = {
  veille: 'audio/veille.mp3',
  epilogue: 'audio/epilogue.mp3',
};

const FONDU_BOUCLE_S = 5.5;
const PAUSE_EPILOGUE_MS = 4500;
const VOLUME_VEILLE_MIN = 0.11;
const VOLUME_VEILLE_MAX = 0.22;
const VOLUME_EPILOGUE = 0.28;

let volumeReglable = null;
let initialise = false;
let themeActif = null;
let muet = false;
let energie = 1;
let enPauseVisibilite = false;
let repriseEnAttente = false;
let lectureAudible = false;
let surEtatLecture = null;
let voixVeille = [];
let indexVeille = 0;
let voixEpilogue = null;
let timerTick = 0;
let timerRepriseEpilogue = 0;

const borner = (x, min, max) => Math.max(min, Math.min(max, x));

/** Sur iOS Safari, audio.volume est en lecture seule : on le détecte pour éviter deux pistes superposées à plein volume. */
function detecterVolumeReglable() {
  if (volumeReglable !== null) return volumeReglable;
  if (typeof Audio === 'undefined') {
    volumeReglable = false;
    return false;
  }
  try {
    const essai = new Audio();
    essai.volume = 0.5;
    volumeReglable = Math.abs(essai.volume - 0.5) < 0.05;
  } catch {
    volumeReglable = false;
  }
  return volumeReglable;
}

function volumeCibleTheme(theme) {
  if (theme === 'epilogue') return VOLUME_EPILOGUE;
  return VOLUME_VEILLE_MIN + (VOLUME_VEILLE_MAX - VOLUME_VEILLE_MIN) * energie;
}

function creerVoix(theme) {
  const el = new Audio(PISTES[theme]);
  el.preload = 'auto';
  el.muted = muet;
  const v = {
    el,
    theme,
    gain: 0,
    depart: 0,
    cible: 0,
    t0: 0,
    duree: 0,
    enLecture: false,
    croise: false,
    arreterALaFin: false,
    indisponible: false,
  };
  el.addEventListener('error', () => {
    v.indisponible = true;
    v.enLecture = false;
    majEtatAudible();
  });
  el.addEventListener('ended', () => {
    const etaitArrete = v.arreterALaFin;
    v.enLecture = false;
    v.gain = 0;
    v.cible = 0;
    v.arreterALaFin = false;
    if (theme === 'epilogue' && themeActif === 'epilogue' && !enPauseVisibilite) {
      clearTimeout(timerRepriseEpilogue);
      timerRepriseEpilogue = setTimeout(() => {
        timerRepriseEpilogue = 0;
        if (themeActif !== 'epilogue' || enPauseVisibilite) return;
        v.el.currentTime = 0;
        fixerFondu(v, 0, 1, 3500);
        lancerLecture(v);
      }, PAUSE_EPILOGUE_MS);
    } else if (theme === 'veille' && themeActif === 'veille' && !enPauseVisibilite && !v.croise && !etaitArrete) {
      // Filet de sécurité si le fondu croisé n'a pas eu lieu (durée non encore connue).
      v.el.currentTime = 0;
      v.croise = false;
      fixerFondu(v, 0, 1, 2000);
      lancerLecture(v);
    }
    majEtatAudible();
  });
  return v;
}

function toutesLesVoix() {
  return voixEpilogue ? [...voixVeille, voixEpilogue] : [];
}

function assurerInitialisation() {
  if (initialise || typeof Audio === 'undefined') return initialise;
  detecterVolumeReglable();
  voixVeille = [creerVoix('veille'), creerVoix('veille')];
  voixEpilogue = creerVoix('epilogue');
  initialise = true;

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        enPauseVisibilite = true;
        clearTimeout(timerRepriseEpilogue);
        timerRepriseEpilogue = 0;
        for (const v of toutesLesVoix()) {
          if (!v.el.paused) v.el.pause();
        }
      } else if (enPauseVisibilite) {
        enPauseVisibilite = false;
        reprendreThemeActif();
      }
    });
  }

  if (typeof window !== 'undefined') {
    const debloquer = () => {
      if (!repriseEnAttente || !themeActif || enPauseVisibilite) return;
      repriseEnAttente = false;
      reprendreThemeActif();
    };
    window.addEventListener('pointerdown', debloquer, { passive: true });
    window.addEventListener('keydown', debloquer, { passive: true });
  }
  return true;
}

function voixActiveCourante() {
  if (themeActif === 'veille') return voixVeille[indexVeille] || null;
  if (themeActif === 'epilogue') return voixEpilogue;
  return null;
}

function reprendreThemeActif() {
  const v = voixActiveCourante();
  if (!v || v.indisponible) return;
  if (v.el.paused) {
    v.arreterALaFin = false;
    if (v.cible < 1) fixerFondu(v, v.gain, 1, 1200);
    lancerLecture(v);
  }
}

function appliquerVolume(v) {
  v.el.muted = muet;
  if (volumeReglable) {
    v.el.volume = borner(v.gain * volumeCibleTheme(v.theme), 0, 1);
  }
}

function fixerFondu(v, depart, cible, dureeMs) {
  if (!volumeReglable || dureeMs <= 0) {
    v.gain = cible;
    v.depart = cible;
    v.cible = cible;
    v.duree = 0;
    v.t0 = performance.now();
    appliquerVolume(v);
    return;
  }
  v.gain = depart;
  v.depart = depart;
  v.cible = cible;
  v.duree = dureeMs;
  v.t0 = performance.now();
  appliquerVolume(v);
  assurerTick();
}

function arreterVoixNet(v) {
  v.el.pause();
  try {
    v.el.currentTime = 0;
  } catch {
    // média pas encore prêt
  }
  v.enLecture = false;
  v.croise = false;
  v.arreterALaFin = false;
  v.gain = 0;
  v.depart = 0;
  v.cible = 0;
  v.duree = 0;
}

function majEtatAudible() {
  const act = voixActiveCourante();
  const audible = Boolean(
    (act && !act.indisponible && !repriseEnAttente) ||
    toutesLesVoix().some((v) => v.enLecture && !v.el.paused && !v.arreterALaFin),
  );
  if (audible !== lectureAudible) {
    lectureAudible = audible;
    if (surEtatLecture) surEtatLecture(lectureAudible);
  }
}

function lancerLecture(v) {
  if (!v || v.indisponible) return;
  appliquerVolume(v);
  let promesse;
  try {
    promesse = v.el.play();
  } catch {
    repriseEnAttente = true;
    majEtatAudible();
    return;
  }
  if (promesse && typeof promesse.then === 'function') {
    promesse
      .then(() => {
        if (v.arreterALaFin || themeActif !== v.theme) {
          if (v.arreterALaFin && v.gain <= 0.001) arreterVoixNet(v);
          return;
        }
        v.enLecture = true;
        repriseEnAttente = false;
        assurerTick();
        majEtatAudible();
      })
      .catch((err) => {
        v.enLecture = false;
        if (err && err.name === 'NotAllowedError') repriseEnAttente = true;
        else if (err && err.name === 'NotSupportedError') v.indisponible = true;
        majEtatAudible();
      });
  } else {
    v.enLecture = true;
    assurerTick();
    majEtatAudible();
  }
}

function estActive(v) {
  return v.enLecture || !v.el.paused || v.duree > 0;
}

function assurerTick() {
  if (timerTick) return;
  timerTick = setInterval(tick, 50);
}

function tick() {
  const maintenant = performance.now();
  let encoreActif = false;

  for (const v of toutesLesVoix()) {
    if (v.duree > 0) {
      const p = borner((maintenant - v.t0) / v.duree, 0, 1);
      v.gain = v.depart + (v.cible - v.depart) * p;
      if (p >= 1) v.duree = 0;
    }
    appliquerVolume(v);
    if (v.arreterALaFin && v.gain <= 0.002) {
      arreterVoixNet(v);
    }
    if (estActive(v)) encoreActif = true;
  }

  // Fondu croisé sans couture sur la boucle de veille (A ↔ B).
  if (themeActif === 'veille' && volumeReglable && !enPauseVisibilite) {
    const act = voixVeille[indexVeille];
    if (
      act &&
      act.enLecture &&
      !act.croise &&
      !act.arreterALaFin &&
      Number.isFinite(act.el.duration) &&
      act.el.duration > FONDU_BOUCLE_S + 4
    ) {
      const restant = act.el.duration - act.el.currentTime;
      if (restant <= FONDU_BOUCLE_S) {
        act.croise = true;
        const dureeCroise = Math.max(800, Math.round((restant - 0.35) * 1000));
        act.arreterALaFin = true;
        fixerFondu(act, act.gain, 0, dureeCroise);

        indexVeille = 1 - indexVeille;
        const suiv = voixVeille[indexVeille];
        arreterVoixNet(suiv);
        suiv.el.loop = false;
        fixerFondu(suiv, 0, 1, dureeCroise);
        lancerLecture(suiv);
        encoreActif = true;
      }
    }
  }

  majEtatAudible();

  if (!encoreActif) {
    clearInterval(timerTick);
    timerTick = 0;
  }
}

/** Enregistre un rappel déclenché quand une piste musicale commence ou cesse réellement de jouer. */
export function installerSuiviMusique(rappel) {
  surEtatLecture = rappel;
}

/** Lance un thème ('veille' ou 'epilogue') avec fondu d'entrée ; coupe doucement l'autre thème s'il jouait. */
export function jouerTheme(theme, fonduMs = 2400) {
  if (theme !== 'veille' && theme !== 'epilogue') return;
  if (!assurerInitialisation()) return;
  clearTimeout(timerRepriseEpilogue);
  timerRepriseEpilogue = 0;

  if (theme === themeActif) {
    const act = voixActiveCourante();
    if (act && !act.indisponible) {
      act.arreterALaFin = false;
      if (act.enLecture && !act.el.paused) {
        fixerFondu(act, act.gain, 1, Math.min(fonduMs, 1000));
        return;
      }
      fixerFondu(act, 0, 1, fonduMs);
      lancerLecture(act);
    }
    return;
  }

  // Fondu de sortie sur les voix de l'autre thème.
  const fonduSortie = Math.min(1200, Math.max(400, Math.round(fonduMs * 0.6)));
  for (const v of toutesLesVoix()) {
    if (v.theme !== theme && (v.enLecture || !v.el.paused)) {
      if (volumeReglable) {
        v.arreterALaFin = true;
        fixerFondu(v, v.gain, 0, fonduSortie);
      } else {
        arreterVoixNet(v);
      }
    }
  }

  themeActif = theme;

  if (theme === 'veille') {
    const v = voixVeille[indexVeille];
    const autre = voixVeille[1 - indexVeille];
    arreterVoixNet(autre);
    arreterVoixNet(v);
    v.el.loop = !volumeReglable;
    fixerFondu(v, 0, 1, fonduMs);
    lancerLecture(v);
  } else {
    arreterVoixNet(voixEpilogue);
    voixEpilogue.el.loop = false;
    fixerFondu(voixEpilogue, 0, 1, fonduMs);
    lancerLecture(voixEpilogue);
  }
  majEtatAudible();
}

/** Arrête la musique en fondu (ou net si fonduMs <= 0). Optionnel : ne couper que si ce thème joue. */
export function arreterMusique(fonduMs = 800, seulementTheme = null) {
  if (!initialise) return;
  if (seulementTheme && themeActif !== seulementTheme) return;
  clearTimeout(timerRepriseEpilogue);
  timerRepriseEpilogue = 0;
  themeActif = null;
  repriseEnAttente = false;

  for (const v of toutesLesVoix()) {
    if (v.enLecture || !v.el.paused || v.gain > 0) {
      if (volumeReglable && fonduMs > 0) {
        v.arreterALaFin = true;
        fixerFondu(v, v.gain, 0, fonduMs);
      } else {
        arreterVoixNet(v);
      }
    }
  }
  majEtatAudible();
}

/** Adapte la présence de la musique de veille à l'énergie restante (0 à 1). */
export function reglerEnergieMusique(valeur) {
  energie = borner(+valeur || 0, 0, 1);
  if (!initialise) return;
  for (const v of voixVeille) appliquerVolume(v);
}

/** Active ou coupe le mode muet sur toutes les pistes musicales. */
export function reglerMuetMusique(estMuet) {
  muet = !!estMuet;
  if (!initialise) return;
  for (const v of toutesLesVoix()) appliquerVolume(v);
}

export const musiqueActive = () => lectureAudible;
export const themeMusique = () => themeActif;
