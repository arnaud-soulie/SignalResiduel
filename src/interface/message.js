// Le rapport (volet #msg, nœud message_terrien de l'Ink) : écrit en glyphes, décodé ligne par ligne
// (tag # decode: N) ; le volet s'ouvre pour qu'on le voie. Les mots-clés morts y restent corrompus, en rose.
import { $, attendre } from '../utilitaires.js';
import { etat } from '../etat.js';
import { glyphe } from './glyphes.js';
import { ouvrirRapport } from './rapport.js';
import { cliquetis } from '../son/son.js';

/** Construit le message, entièrement en glyphes. */
export function construireMessage() {
  const lignes = $('#lines');
  lignes.innerHTML = '';
  etat.histoire.message.forEach((morceaux) => {
    const p = document.createElement('p');
    let mot = null;
    morceaux.forEach((m) => {
      const texte = typeof m === 'string' ? m : m.d;
      for (const ch of texte) {
        if (ch === ' ') {
          p.appendChild(document.createTextNode(' '));
          mot = null;
          continue;
        }
        if (!mot) {
          mot = document.createElement('span');
          mot.className = 'wd';
          p.appendChild(mot);
        }
        const c = document.createElement('span');
        c.className = 'c';
        c.dataset.ch = ch;
        if (m.k) c.dataset.k = m.k;
        c.innerHTML = glyphe(ch) || ch;
        mot.appendChild(c);
      }
    });
    lignes.appendChild(p);
  });
}

/** Décode la ligne i (0 = la première) : les lettres apparaissent une à une. */
export async function decoder(i) {
  const lignes = $('#lines');
  const p = lignes.children[i];
  if (!p) return;
  p.classList.add('on');
  ouvrirRapport();
  const M = $('#msg');
  M.scrollTop = Math.max(0, p.offsetTop - M.offsetTop - 24);
  const cs = [...p.querySelectorAll('.c')];
  cliquetis();
  cs.forEach((c) =>
    setTimeout(
      () => {
        const k = c.dataset.k;
        if (k && !etat.memoire.mot(k).alive) {
          c.classList.add('dead');
          return;
        }
        c.textContent = c.dataset.ch;
        if (k) c.classList.add('k');
      },
      200 + Math.random() * 1400,
    ),
  );
  await attendre(1700);
}

/** Les lettres du message qui appartiennent au mot-clé k. */
export function lettresDuMot(k) {
  return [...$('#lines').querySelectorAll('.c')].filter((c) => c.dataset.k === k);
}

/** Les lettres d'un mot mort se corrompent dans le message, avec un éclair. */
export function corrompre(lettres) {
  lettres.forEach((c) => {
    c.classList.remove('k');
    c.classList.add('dead', 'flash');
    c.innerHTML = glyphe(c.dataset.ch) || c.dataset.ch;
  });
}

/** Le message en clair, avec ▒▒▒ à la place des mots morts (pour @message sur l'écran de fin). */
export function messageAvecTrous() {
  return etat.histoire.message
    .map((morceaux) =>
      morceaux.map((m) => (typeof m === 'string' ? m : etat.memoire.mot(m.k).alive ? m.d : '▒▒▒')).join(''),
    )
    .join(' ');
}
