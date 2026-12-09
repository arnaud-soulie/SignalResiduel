// Le journal d'enquête (#journal) : affiche la frise active d'enquête (zones d'ombre, contradictions,
// faits établis via etat_enquete() dans l'Ink, ou extraction automatique d'horaires en repli) et les notes de partie.
import { $, echapper } from '../utilitaires.js';
import { etat } from '../etat.js';
import { evaluer } from '../moteur/histoire.js';
import { extraireHoraires, segmenter } from '../moteur/texte.js';
import { fermerRapport } from './rapport.js';

const chrono = [];
const notes = [];
let pistes = [];
let dernierCycle = '';
let ongletActif = 'chrono';
let filtreNotes = 'tous';
let surCliquerSource = null;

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
  const filtres = $('#journal-filtres');
  if (panChrono) panChrono.hidden = nom !== 'chrono';
  if (filtres) filtres.hidden = nom !== 'notes';
  if (panNotes) {
    panNotes.hidden = nom !== 'notes';
    if (nom === 'notes') panNotes.scrollTop = panNotes.scrollHeight;
  }
}

function lirePistesInk() {
  if (!etat.story) return [];
  const brut = String(evaluer(etat.story, 'etat_enquete', [], '') || '').trim();
  if (!brut) return [];
  return brut
    .split(/\r?\n|;;/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const parts = l.split('::');
      if (parts.length < 3) return null;
      const sourcesBrut = parts.length >= 4 ? parts[3].trim() : '';
      return {
        label: parts[0].trim(),
        statut: parts[1].trim().toLowerCase(),
        texte: parts[2].trim(),
        sources: sourcesBrut
          ? sourcesBrut
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      };
    })
    .filter(Boolean);
}

function rendreSourcesChrono(sources) {
  if (!sources || !sources.length) return '';
  const puces = sources
    .map((nom) => {
      const k = etat.histoire?.lexique?.cle(nom) || nom;
      const o = etat.memoire?.mot(k);
      if (!o) return '';
      if (!o.alive) {
        return `<span class="chrono-src morte" title="Secteur délesté">${echapper(o.w)}</span>`;
      }
      if (o.in) {
        return `<button type="button" class="chrono-src vive" data-k="${echapper(o.w)}" title="Localiser ou poser ce secteur">${echapper(o.w)}</button>`;
      }
      return `<span class="chrono-src attente">${echapper(o.w)}</span>`;
    })
    .filter(Boolean)
    .join('');
  return puces ? `<span class="chrono-sources">${puces}</span>` : '';
}

function rendreChrono() {
  const conteneur = $('#journal-chrono');
  const badge = $('#ouvrir-journal .compteur');
  if (pistes.length) {
    if (conteneur) {
      conteneur.innerHTML = `<ul class="chrono-liste">${pistes
        .map((p) => {
          const icone = p.statut === 'anomalie' ? '⚠ ' : p.statut === 'inconnu' ? '? ' : '';
          return (
            `<li class="chrono-item st-${echapper(p.statut)}">` +
            `<span class="chrono-heure">${echapper(p.label)}</span>` +
            `<span class="chrono-corps">` +
            `<span class="chrono-texte">${icone ? `<span class="chrono-marque">${icone}</span>` : ''}${echapper(p.texte)}</span>` +
            rendreSourcesChrono(p.sources) +
            `</span>` +
            `</li>`
          );
        })
        .join('')}</ul>`;
    }
    if (badge) {
      const anomalies = pistes.filter((p) => p.statut === 'anomalie').length;
      const resolus = pistes.filter((p) => p.statut === 'fait' || p.statut === 'resolu').length;
      badge.classList.toggle('alerte', anomalies > 0);
      badge.textContent = anomalies > 0 ? `⚠ ${anomalies}` : String(resolus);
      badge.hidden = anomalies === 0 && resolus === 0;
    }
    return;
  }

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
  if (badge) {
    badge.classList.remove('alerte');
    badge.textContent = String(chrono.length);
    badge.hidden = chrono.length === 0;
  }
}

/** Relit la frise d'enquête structurée (etat_enquete() dans l'Ink) et met à jour l'onglet Chronologie. */
export function rafraichirEnquete() {
  pistes = lirePistesInk();
  rendreChrono();
}

function filtrerNotes() {
  if (filtreNotes !== 'archives') return notes;
  const out = [];
  let entete = null;
  for (const n of notes) {
    if (n.type === 'cycle') {
      entete = n;
      continue;
    }
    if (n.type === 'ligne' && (n.mode === 'archive' || n.mode === 'reply')) {
      if (entete) {
        out.push(entete);
        entete = null;
      }
      out.push(n);
    }
  }
  return out;
}

function rendreNotes() {
  const conteneur = $('#journal-notes');
  if (!conteneur) return;
  const visibles = filtrerNotes();
  if (!visibles.length) {
    conteneur.innerHTML =
      filtreNotes === 'archives'
        ? '<p class="journal-vide">Aucune archive consultée pour l’instant</p>'
        : '<p class="journal-vide">Aucune note</p>';
    return;
  }
  conteneur.innerHTML = visibles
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
                : n.mode === 'memoire'
                  ? `Souvenir · ${n.orateur || 'ce matin'}`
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

/** Branche les boutons, onglets, filtres et raccourcis du volet Journal. */
export function installerJournal(surSource = null) {
  surCliquerSource = surSource;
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
  document.querySelectorAll('#journal-filtres .filtre-note').forEach((b) => {
    b.onclick = () => {
      filtreNotes = b.dataset.filtre === 'archives' ? 'archives' : 'tous';
      document.querySelectorAll('#journal-filtres .filtre-note').forEach((x) => {
        const actif = x === b;
        x.classList.toggle('actif', actif);
        x.setAttribute('aria-pressed', String(actif));
      });
      rendreNotes();
    };
  });
  const panChrono = $('#journal-chrono');
  if (panChrono) {
    panChrono.addEventListener('click', (e) => {
      const btn = e.target.closest('.chrono-src.vive');
      if (!btn || !btn.dataset.k || !surCliquerSource) return;
      e.stopPropagation();
      surCliquerSource(btn.dataset.k);
    });
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermerJournal();
  });
}

/** Remet à zéro la chronologie et les notes pour une nouvelle partie. */
export function reinitialiserJournal() {
  chrono.length = 0;
  notes.length = 0;
  pistes = [];
  dernierCycle = '';
  filtreNotes = 'tous';
  document.querySelectorAll('#journal-filtres .filtre-note').forEach((b) => {
    const actif = b.dataset.filtre === 'tous';
    b.classList.toggle('actif', actif);
    b.setAttribute('aria-pressed', String(actif));
  });
  fermerJournal();
  afficherOnglet(ongletActif);
  rendreChrono();
  rendreNotes();
}

/** Exporte les notes et la chronologie pour la sauvegarde automatique. */
export function exporterJournal() {
  return {
    chrono: chrono.slice(),
    notes: notes.slice(-180),
    dernierCycle,
  };
}

/** Restaure les notes et la chronologie depuis une sauvegarde. */
export function importerJournal(snap) {
  reinitialiserJournal();
  if (!snap) return;
  if (Array.isArray(snap.chrono)) chrono.push(...snap.chrono);
  if (Array.isArray(snap.notes)) notes.push(...snap.notes);
  if (typeof snap.dernierCycle === 'string') dernierCycle = snap.dernierCycle;
  pistes = lirePistesInk();
  rendreChrono();
  rendreNotes();
}

export const journalOuvert = () => document.body.classList.contains('journal-ouvert');

export function ouvrirJournal() {
  fermerRapport();
  rafraichirEnquete();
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

/** Ajoute les secteurs consultés par le joueur dans les notes. */
export function noterRappel(mots) {
  if (!mots || !mots.length) return;
  const resume = mots.map((o) => (typeof o === 'string' ? o : o.w)).join(' · ');
  if (!resume) return;
  notes.push({ type: 'rappel', texte: resume });
  rendreNotes();
}

/** Enregistre une ligne de dialogue/narration dans les notes et met à jour la chronologie d'enquête. */
export function noterLigne(texte, mode = '', orateur = '') {
  const brut = String(texte || '').trim();
  if (!brut) return;
  const propre = nettoyerTexte(brut);
  if (!propre) return;
  notes.push({ type: 'ligne', texte: propre, mode, orateur });
  rendreNotes();

  pistes = lirePistesInk();
  if (pistes.length) {
    rendreChrono();
    return;
  }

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
