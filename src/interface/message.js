// Le rapport (volet #msg, nœud message_terrien de l'Ink) : en-tête méta, sections et lignes
// écrites en glyphes puis décodées ligne par ligne (tag # decode: N). Les mots-clés morts
// y restent corrompus en rose, et #rapport-dossier affiche les pièces jointes et la bande passante.
import { $, attendre, echapper } from '../utilitaires.js';
import { etat } from '../etat.js';
import { evaluer } from '../moteur/histoire.js';
import { glyphe } from './glyphes.js';
import { ouvrirRapport } from './rapport.js';
import { cliquetis } from '../son/son.js';

function normaliserEntree(entree) {
  return Array.isArray(entree) ? { type: 'ligne', morceaux: entree } : entree;
}

/** Construit le message structuré (métadonnées, titres de section et lignes en glyphes). */
export function construireMessage() {
  const lignes = $('#lines');
  lignes.innerHTML = '';
  etat.histoire.message.forEach((brut) => {
    const entree = normaliserEntree(brut);
    if (entree.type === 'meta') {
      const div = document.createElement('div');
      div.className = 'rapport-meta';
      div.textContent = entree.texte;
      lignes.appendChild(div);
      return;
    }
    if (entree.type === 'section') {
      const h3 = document.createElement('h3');
      h3.className = 'rapport-section';
      h3.textContent = entree.texte;
      lignes.appendChild(h3);
      return;
    }
    const p = document.createElement('p');
    p.className = 'rapport-ligne';
    let mot = null;
    entree.morceaux.forEach((m) => {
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
  mettreAJourDossierRapport([], false);
}

/** Décode la ligne de contenu i (0 = la première .rapport-ligne) : les lettres apparaissent une à une. */
export async function decoder(i) {
  const lignes = $('#lines');
  const p = lignes.querySelectorAll('.rapport-ligne')[i];
  if (!p) return;
  p.classList.add('on');
  let prev = p.previousElementSibling;
  while (prev) {
    if (prev.classList.contains('rapport-section')) {
      prev.classList.add('active');
      break;
    }
    prev = prev.previousElementSibling;
  }
  ouvrirRapport();
  const M = $('#msg .rapport-corps') || $('#msg');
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

/** Met à jour le dossier technique sous #lines (statut, pièces jointes et bande passante balise). */
export function mettreAJourDossierRapport(motsSelectionnes = [], scelle = false) {
  const dossier = $('#rapport-dossier');
  if (!dossier) return;
  const tampon = etat.histoire?.tampon || 3;
  const heureFin = etat.histoire?.habillage?.horlogeFin || '22:02';
  const statut = scelle ? 'STATUT : SCELLÉ · ÉMISSION BALISE' : `STATUT : EN INSTRUCTION · EXTINCTION ${heureFin}`;

  const pieces = motsSelectionnes
    .map((o) => {
      const mot = typeof o === 'string' ? o : o.w;
      const phrase = String(evaluer(etat.story, 'phrase_rapport', [mot], '') || '').trim();
      return phrase ? { mot, phrase } : null;
    })
    .filter(Boolean);

  const motsPieces = pieces.reduce((acc, p) => acc + p.phrase.split(/\s+/).filter(Boolean).length, 0);
  const capacite = 120;
  const totalMots = 35 + motsPieces;
  const pct = Math.min(100, Math.round((totalMots / capacite) * 100));

  dossier.innerHTML =
    `<div class="dossier-statut${scelle ? ' scelle' : ''}">${echapper(statut)}</div>` +
    `<div class="dossier-titre">PIÈCES JOINTES (${pieces.length} / ${tampon})</div>` +
    (pieces.length
      ? `<ul class="dossier-pieces">${pieces
          .map((p) => `<li><span class="dossier-mot">${echapper(p.mot)}</span>${echapper(p.phrase)}</li>`)
          .join('')}</ul>`
      : '<p class="dossier-vide">Aucune pièce sélectionnée</p>') +
    `<div class="dossier-jauge${totalMots > capacite ? ' surcharge' : ''}">` +
    `<div class="dossier-jauge-info"><span>Balise 0,2 bit/s</span><span>${totalMots} / ${capacite} mots</span></div>` +
    `<div class="dossier-barre"><i style="width:${pct}%"></i></div>` +
    `</div>`;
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
    .map(normaliserEntree)
    .filter((e) => e.type === 'ligne')
    .map((e) => e.morceaux.map((m) => (typeof m === 'string' ? m : etat.memoire.mot(m.k).alive ? m.d : '▒▒▒')).join(''))
    .join(' ');
}
