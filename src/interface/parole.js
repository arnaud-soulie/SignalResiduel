// La parole et les registres vocaux : MNÉMÉ, narration, archives rejouées, souvenirs humains, voix humaines, version d'usine et balise radio.
// Dans le texte Ink : [mot] = référence à un secteur mémoire (en menthe s'il vit, en rose barré s'il a été délesté) ;
// [mot/autre] = « autre » en rose si le secteur est délesté.
import { $, attendre } from '../utilitaires.js';
import { ambiance, etat } from '../etat.js';
import { segmenter } from '../moteur/texte.js';
import { bip, passerEnModeUsine, sonArchive, sonUsine } from '../son/son.js';

let enTrainDeTaper = false;
let sauter = false;
let quandTouche = null;

/**
 * Toucher la parole (ou le rapport ouvert, qui la cache sur téléphone), ou appuyer sur Espace ou Entrée :
 * finit la ligne en cours, ou passe à la suivante.
 */
export function installerParole() {
  const avancer = () => {
    if (enTrainDeTaper) sauter = true;
    else if (quandTouche) {
      const r = quandTouche;
      quandTouche = null;
      $('#next').classList.remove('on');
      r();
    }
  };
  $('#core').addEventListener('click', (e) => {
    if (!e.target.closest('#choices')) avancer();
  });
  $('#msg').addEventListener('click', (e) => {
    if (!e.target.closest('button')) avancer();
  });
  addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, input, label')) {
      if (document.body.dataset.ecran !== 'jeu' || !(enTrainDeTaper || quandTouche)) return;
      e.preventDefault();
      avancer();
    }
  });
}

/** Morceaux d'une ligne, avec le style de chaque référence [mot] selon que le secteur est encore sous tension ou délesté. */
function morceaux(ligne) {
  const { lexique } = etat.histoire;
  return segmenter(ligne).flatMap(({ texte, mot, remplacant }) => {
    if (mot === undefined) return [{ t: texte }];
    const k = lexique.cle(mot);
    const o = k && etat.memoire.mot(k);
    if (!o) return [{ t: mot }];
    if (o.alive) return [{ t: mot, c: 'kw' }];
    if (remplacant !== undefined) return [{ t: remplacant, c: 'lost' }];
    return [{ t: mot, c: 'lost-bloc', titre: 'Secteur mémoire délesté' }];
  });
}

/** Met à jour le badge d'orateur (#speaker) selon le mode et la source. */
function afficherOrateur(mode, orateur) {
  const el = $('#speaker');
  if (!el) return;
  if (mode === 'narr') {
    el.className = '';
    el.textContent = '';
    return;
  }
  if (mode === 'archive') {
    el.className = 'archive';
    el.textContent = orateur ? `Archive · ${orateur}` : 'Archive';
    return;
  }
  if (mode === 'memoire') {
    el.className = 'memoire';
    el.textContent = orateur ? `Souvenir · ${orateur}` : 'Souvenir · Ce matin';
    return;
  }
  if (mode === 'voix') {
    el.className = 'voix';
    el.textContent = orateur || 'Voix';
    return;
  }
  if (mode === 'usine') {
    el.className = 'usine';
    el.textContent = orateur || 'Unité MNÉMÉ · Version d’usine';
    return;
  }
  if (mode === 'reply') {
    el.className = 'reply';
    el.textContent = orateur ? `Balise radio · ${orateur}` : 'Balise radio';
    return;
  }
  el.className = 'mneme';
  el.textContent = orateur || etat.histoire?.habillage?.orateurDefaut || 'MNÉMÉ';
}

/**
 * Affiche une ligne lettre à lettre.
 * mode : '' (MNÉMÉ), 'narr' (narration), 'archive', 'memoire' (flash humain), 'voix' (humain), 'usine', 'reply' (radio).
 */
export async function taper(ligne, mode = '', orateur = '', hesitation = false) {
  const sp = $('#speech');
  sp.className = mode || '';
  afficherOrateur(mode, orateur);
  if (mode === 'usine') {
    document.body.classList.add('mode-usine');
    passerEnModeUsine(true);
  }
  const segs = morceaux(ligne);
  sp.innerHTML = '';
  const els = segs.map((s) => {
    const e = document.createElement('span');
    if (s.c) e.className = s.c;
    if (s.titre) e.title = s.titre;
    sp.appendChild(e);
    return e;
  });
  enTrainDeTaper = true;
  if (hesitation && !sauter) {
    document.body.classList.add('hesite');
    await attendre(460);
    document.body.classList.remove('hesite');
  }
  ambiance.parle = mode === '' ? 1 : 0;
  if (mode === 'archive') sonArchive();
  else if (mode === 'usine') sonUsine();
  const delai =
    mode === 'narr'
      ? 13
      : mode === 'usine' || mode === 'reply'
        ? 14
        : mode === 'archive' || mode === 'memoire'
          ? 17
          : 20;
  const freq = () =>
    mode === 'narr' || mode === 'memoire'
      ? 420
      : mode === 'archive'
        ? 680 + Math.random() * 50
        : mode === 'usine'
          ? 380
          : mode === 'voix'
            ? 500 + Math.random() * 45
            : mode === 'reply'
              ? 760
              : 560 + Math.random() * 80;
  let n = 0;
  dehors: for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    for (let j = 1; j <= s.t.length; j++) {
      if (sauter) break dehors;
      els[i].textContent = s.t.slice(0, j);
      if (++n % 3 === 0) bip(freq(), mode === 'narr' || mode === 'memoire' ? 0.008 : 0.012);
      await attendre(hesitation && n < 18 ? delai + 12 : delai);
    }
  }
  segs.forEach((s, i) => {
    els[i].textContent = s.t;
  });
  enTrainDeTaper = false;
  sauter = false;
  ambiance.parle = 0;
}

/** Attend que le joueur touche l'écran. */
export const attendreToucher = () =>
  new Promise((r) => {
    const nx = $('#next');
    nx.className = 'on';
    nx.textContent = 'toucher pour continuer';
    quandTouche = r;
  });

/** Affiche une consigne en vert sous la parole (ou l'efface si texte est vide). */
export function indice(texte) {
  const nx = $('#next');
  if (texte) {
    nx.className = 'hint';
    nx.textContent = texte;
  } else nx.className = '';
}

/** Choix Ink ordinaires (tout choix autre que « tampon » et « corrosion ») : des boutons sous la parole. Renvoie l'index Ink choisi. */
export function choisir(choix) {
  return new Promise((r) => {
    const box = $('#choices');
    box.innerHTML = '';
    choix.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'ch';
      b.textContent = c.text;
      b.onclick = () => {
        bip(700, 0.05);
        box.innerHTML = '';
        r(c.index);
      };
      box.appendChild(b);
    });
  });
}
