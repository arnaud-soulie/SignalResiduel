// La parole de MNÉMÉ : texte tapé lettre à lettre, « toucher pour continuer », choix ordinaires.
// Dans le texte Ink : [mot] = mot du lexique (en vert s'il vit, en glyphes s'il est mort) ;
// [mot/autre] = « autre » si le mot est mort.
import { $, attendre } from '../utilitaires.js';
import { ambiance, etat } from '../etat.js';
import { segmenter } from '../moteur/texte.js';
import { motAbime, motEnGlyphes } from './glyphes.js';
import { bip } from '../son/son.js';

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

/** Découpe un texte normal de MNÉMÉ pour abîmer en rose tout mot du lexique déjà éteint. */
function abimerMotsMorts(texte) {
  const morts = etat.histoire.lexique.tous.filter((k) => {
    const o = etat.memoire.mot(k);
    return o && !o.alive;
  });
  if (!morts.length) return [{ t: texte }];
  const echap = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const motif = morts
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(echap)
    .join('|');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${motif})(?![\\p{L}\\p{N}])`, 'giu');
  const out = [];
  let debut = 0;
  for (const m of texte.matchAll(re)) {
    if (m.index > debut) out.push({ t: texte.slice(debut, m.index) });
    out.push({ t: m[0], c: 'lost', g: 2 });
    debut = m.index + m[0].length;
  }
  if (debut < texte.length) out.push({ t: texte.slice(debut) });
  return out;
}

/** Morceaux d'une ligne, avec le style de chaque mot du lexique selon qu'il vit ou non. */
function morceaux(ligne, mode) {
  const { lexique } = etat.histoire;
  const veroler = !mode && !etat.calme;
  return segmenter(ligne).flatMap(({ texte, mot, remplacant }) => {
    if (mot === undefined) return veroler ? abimerMotsMorts(texte) : [{ t: texte }];
    const k = lexique.cle(mot);
    const o = k && etat.memoire.mot(k);
    if (!o) return [{ t: mot }];
    if (o.alive) return [{ t: mot, c: 'kw' }];
    if (remplacant !== undefined) return [{ t: remplacant, c: 'lost' }];
    return [{ t: mot, c: 'lost', g: 1 }];
  });
}

/** Affiche une ligne lettre à lettre. mode : '' (MNÉMÉ), 'narr' (narration) ou 'reply' (la Terre). */
export async function taper(ligne, mode) {
  const sp = $('#speech');
  sp.className = mode || '';
  const segs = morceaux(ligne, mode);
  sp.innerHTML = '';
  const els = segs.map((s) => {
    const e = document.createElement('span');
    if (s.c) e.className = s.c;
    sp.appendChild(e);
    return e;
  });
  enTrainDeTaper = true;
  ambiance.parle = mode ? 0 : 1;
  let n = 0;
  dehors: for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (s.g) {
      els[i].innerHTML = s.g === 2 ? motAbime(s.t) : motEnGlyphes(s.t);
      continue;
    }
    for (let j = 1; j <= s.t.length; j++) {
      if (sauter) break dehors;
      els[i].textContent = s.t.slice(0, j);
      if (++n % 3 === 0) bip(mode ? 440 : 560 + Math.random() * 90, 0.012);
      await attendre(mode ? 14 : 21);
    }
  }
  segs.forEach((s, i) => {
    if (s.g) els[i].innerHTML = s.g === 2 ? motAbime(s.t) : motEnGlyphes(s.t);
    else els[i].textContent = s.t;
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
