// Le journal d'enquête (#journal) : reconstitue la chronologie à partir des repères horaires
// détectés dans les répliques et consigne les notes de partie (cycles, choix, rappels, lignes).
import { $, echapper } from '../utilitaires.js';
import { etat } from '../etat.js';
import { extraireHoraires, segmenter } from '../moteur/texte.js';
import { fermerRapport } from './rapport.js';

const chrono = [];
const notes = [];
let dernierCycle = '';
let ongletActif = 'chrono';

function horaireExtinction() {
  const fin = etat.histoire?.habillage?.horlogeFin || '';
  const m = /^(\d{1,2}):(\d{2})$/.exec(fin.trim());
  return m ? `${m[1].padStart(2, '0')} h ${m[2]}` : '22 h 02';
}

function nettoyerTexte(texte) {
  const lexique = etat.histoire?.lexique;
  return segmenter(texte)
    .map(({ texte: t, mot, remplacant }) => {
      if (mot === undefined) return t;
      const k = lexique ? lexique.cle(mot) : null;
      const o = k && etat.memoire ? etat.memoire.mot(k) : null;
      if (!o || o.alive) return mot;
      return remplacant !== undefined ? remplacant : `${mot} [délesté]`;
    })
    .join('');
}

function afficherOnglet(nom) {
  ongletActif = nom;
  document.querySelectorAll('#journal .onglet').forEach((b) => {
    const actif = b.dataset.onglet === nom;
    b.classList.toggle('actif', actif);
    b.setAttribute('aria-selected', String(actif));
  });
  const panChrono = $('#journal-chrono');
  const panNotes = $('#journal-notes');
  if (panChrono) panChrono.hidden = nom !== 'chrono';
  if (panNotes) {
    panNotes.hidden = nom !== 'notes';
    if (nom === 'notes') panNotes.scrollTop = panNotes.scrollHeight;
  }
}

function rendreChrono() {
  const conteneur = $('#journal-chrono');
  if (conteneur) {
    conteneur.innerHTML = chrono.length
      ? `<ul class="chrono-liste">${chrono
          .map(
            (c) =>
              `<li class="chrono-item"><span class="chrono-heure">${echapper(c.label)}</span><span class="chrono-texte">${echapper(c.texte)}</span></li>`,
          )
          .join('')}</ul>`
      : '<p class="journal-vide">Aucun repère horaire</p>';
  }
  const badge = $('#ouvrir-journal .compteur');
  if (badge) {
    badge.textContent = String(chrono.length);
    badge.hidden = chrono.length === 0;
  }
}

function rendreNotes() {
  const conteneur = $('#journal-notes');
  if (!conteneur) return;
  if (!notes.length) {
    conteneur.innerHTML = '<p class="journal-vide">Aucune note</p>';
    return;
  }
  conteneur.innerHTML = notes
    .map((n) => {
      if (n.type === 'cycle') return `<div class="note-cycle">${echapper(n.texte)}</div>`;
      if (n.type === 'choix') return `<div class="note-item note-choix">▸ ${echapper(n.texte)}</div>`;
      if (n.type === 'rappel') return `<div class="note-item note-rappel">◈ ${echapper(n.texte)}</div>`;
      const etiq =
        n.mode === 'narr'
          ? ''
          : `<span class="note-orateur note-orateur-${echapper(n.mode || 'mneme')}">${echapper(
              n.mode === 'archive'
                ? `Archive · ${n.orateur || 'enregistrement'}`
                : n.mode === 'usine'
                  ? n.orateur || 'Version d’usine'
                  : n.mode === 'reply'
                    ? `Radio · ${n.orateur || 'balise'}`
                    : n.orateur || 'MNÉMÉ',
            )}</span>`;
      return `<div class="note-item${n.mode ? ' note-' + echapper(n.mode) : ''}">${etiq}${echapper(n.texte)}</div>`;
    })
    .join('');
  conteneur.scrollTop = conteneur.scrollHeight;
}

/** Branche les boutons, onglets et raccourcis du volet Journal. */
export function installerJournal() {
  const ouvrir = $('#ouvrir-journal');
  if (ouvrir) ouvrir.onclick = () => (journalOuvert() ? fermerJournal() : ouvrirJournal());
  const fermer = $('#fermer-journal');
  if (fermer) {
    fermer.onclick = (e) => {
      e.stopPropagation();
      fermerJournal();
    };
  }
  document.querySelectorAll('#journal .onglet').forEach((b) => {
    b.onclick = () => afficherOnglet(b.dataset.onglet);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermerJournal();
  });
}

/** Remet à zéro la chronologie et les notes pour une nouvelle partie. */
export function reinitialiserJournal() {
  chrono.length = 0;
  notes.length = 0;
  dernierCycle = '';
  fermerJournal();
  afficherOnglet(ongletActif);
  rendreChrono();
  rendreNotes();
}

export const journalOuvert = () => document.body.classList.contains('journal-ouvert');

export function ouvrirJournal() {
  fermerRapport();
  document.body.classList.add('journal-ouvert');
  $('#ouvrir-journal')?.setAttribute('aria-expanded', 'true');
}

export function fermerJournal() {
  document.body.classList.remove('journal-ouvert');
  $('#ouvrir-journal')?.setAttribute('aria-expanded', 'false');
}

/** Ajoute un repère de cycle dans les notes. */
export function noterCycle(heure) {
  if (!heure) return;
  const h = etat.histoire?.habillage;
  const label = heure === 'pic' ? h?.horlogePic || 'Pic' : heure === 'calme' ? h?.horlogeCalme || 'Calme' : heure;
  if (!label || label === dernierCycle) return;
  dernierCycle = label;
  notes.push({ type: 'cycle', texte: label });
  rendreNotes();
}

/** Ajoute un choix du joueur dans les notes. */
export function noterChoix(texte) {
  const propre = String(texte || '').trim();
  if (!propre) return;
  notes.push({ type: 'choix', texte: propre });
  rendreNotes();
}

/** Ajoute les mots rappelés par le joueur dans les notes. */
export function noterRappel(mots) {
  if (!mots || !mots.length) return;
  const resume = mots.map((o) => (typeof o === 'string' ? o : o.w)).join(' · ');
  if (!resume) return;
  notes.push({ type: 'rappel', texte: resume });
  rendreNotes();
}

/** Enregistre une ligne de dialogue/narration dans les notes et extrait les repères horaires vers la chronologie. */
export function noterLigne(texte, mode = '', orateur = '') {
  const brut = String(texte || '').trim();
  if (!brut) return;
  const propre = nettoyerTexte(brut);
  if (!propre) return;
  notes.push({ type: 'ligne', texte: propre, mode, orateur });
  rendreNotes();

  const fin = horaireExtinction();
  const phrases = propre.split(/(?<=[.!?…])\s+/).filter(Boolean);
  let ajoute = false;
  for (const phrase of phrases) {
    const horaires = extraireHoraires(phrase);
    if (!horaires.length) continue;
    for (const { label, ordre } of horaires) {
      if (label === fin && chrono.some((c) => c.label === label)) continue;
      if (chrono.some((c) => c.label === label && c.texte === phrase)) continue;
      chrono.push({ label, ordre, texte: phrase });
      ajoute = true;
    }
  }
  if (ajoute) {
    chrono.sort((a, b) => a.ordre - b.ordre);
    rendreChrono();
  }
}
