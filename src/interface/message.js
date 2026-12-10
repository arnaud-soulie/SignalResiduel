// Le rapport officiel (volet #msg, nœud message_terrien de l'Ink) : en-tête méta, sections et lignes
// en attente de compilation puis révélées ligne par ligne (tag # decode: N). Les références [mot] dont
// le secteur mémoire a été délesté passent en rose barré, et #rapport-dossier suit pièces jointes et bande passante.
import { $, attendre, echapper } from '../utilitaires.js';
import { etat } from '../etat.js';
import { evaluer } from '../moteur/histoire.js';
import { selectionnerDepuisRapport } from './lexique.js';
import { ouvrirRapport } from './rapport.js';
import { cliquetis } from '../son/son.js';

const decodes = new Set();

function normaliserEntree(entree) {
  return Array.isArray(entree) ? { type: 'ligne', morceaux: entree } : entree;
}

/** Branche l'interaction sur les références [secteur] vivantes dans le volet Rapport. */
export function installerMessage() {
  const lignes = $('#lines');
  if (!lignes) return;
  const activer = (e) => {
    const ref = e.target.closest('.ref-mot.k');
    if (!ref || !ref.dataset.k) return;
    e.stopPropagation();
    selectionnerDepuisRapport(ref.dataset.k);
  };
  lignes.addEventListener('click', activer);
  lignes.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const ref = e.target.closest('.ref-mot.k');
      if (!ref) return;
      e.preventDefault();
      activer(e);
    }
  });
}

function rendreRefCliquable(ref) {
  if (!ref) return;
  ref.classList.remove('attente');
  ref.classList.add('k');
  ref.setAttribute('role', 'button');
  ref.setAttribute('tabindex', '0');
  ref.title = 'Cliquer pour localiser ou poser ce secteur';
}

function rendreRefEnAttente(ref) {
  if (!ref) return;
  ref.classList.remove('k');
  ref.classList.add('attente');
  ref.removeAttribute('role');
  ref.removeAttribute('tabindex');
  ref.title = 'Secteur mémoire pas encore ouvert';
}

/** Active les références déjà compilées dans le rapport lorsque le secteur entre dans le nuage. */
export function activerRefRapport(cle) {
  if (!cle) return;
  const lignes = $('#lines');
  if (!lignes) return;
  for (const ref of lignes.querySelectorAll('.rapport-ligne.on .ref-mot.attente')) {
    if (ref.dataset.k !== cle) continue;
    rendreRefCliquable(ref);
    ref.querySelectorAll('.c').forEach((c) => {
      c.classList.remove('attente');
      c.classList.add('k');
    });
  }
}

/** Construit le dossier structuré (métadonnées, titres de section et lignes en attente de compilation). */
export function construireMessage() {
  decodes.clear();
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
      const estRef = typeof m !== 'string' && !!m.k;
      const texte = typeof m === 'string' ? m : m.d;
      if (estRef) {
        const ref = document.createElement('span');
        ref.className = 'wd ref-mot';
        ref.dataset.k = m.k;
        for (const ch of texte) {
          const c = document.createElement('span');
          c.className = 'c redact';
          c.dataset.ch = ch;
          c.dataset.k = m.k;
          c.textContent = /\s/.test(ch) ? ch : '▪';
          ref.appendChild(c);
        }
        p.appendChild(ref);
        mot = null;
        return;
      }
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
        c.className = 'c redact';
        c.dataset.ch = ch;
        c.textContent = /[\p{L}\p{N}]/u.test(ch) ? '▪' : '·';
        mot.appendChild(c);
      }
    });
    lignes.appendChild(p);
  });
  mettreAJourDossierRapport([], false);
}

/** Compile la ligne de contenu i (0 = la première .rapport-ligne) : les caractères apparaissent en clair. */
export async function decoder(i) {
  const lignes = $('#lines');
  const p = lignes.querySelectorAll('.rapport-ligne')[i];
  if (!p) return;
  decodes.add(i);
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
  cs.forEach((c) => {
    const delai = 140 + Math.random() * 1150;
    setTimeout(
      () => {
        c.textContent = '░';
      },
      Math.max(40, delai - 90),
    );
    setTimeout(() => {
      c.classList.remove('redact');
      c.textContent = c.dataset.ch;
      const k = c.dataset.k;
      if (!k) return;
      const ref = c.closest('.ref-mot');
      const o = etat.memoire?.mot(k);
      if (o && !o.alive) {
        c.classList.add('dead');
        if (ref) {
          ref.classList.add('dead');
          ref.title = 'Secteur mémoire délesté — preuve source hors ligne';
        }
      } else if (o && o.in) {
        c.classList.add('k');
        rendreRefCliquable(ref);
      } else {
        c.classList.add('attente');
        rendreRefEnAttente(ref);
      }
    }, delai);
  });
  await attendre(1450);
}

/** Indices des lignes déjà compilées (pour la sauvegarde). */
export function exporterMessage() {
  return [...decodes].sort((a, b) => a - b);
}

/** Restaure instantanément les lignes compilées du rapport (après chargement d'une sauvegarde). */
export function importerMessage(indices = []) {
  construireMessage();
  if (!Array.isArray(indices)) return;
  const lignes = $('#lines').querySelectorAll('.rapport-ligne');
  for (const i of indices) {
    const p = lignes[i];
    if (!p) continue;
    decodes.add(i);
    p.classList.add('on');
    let prev = p.previousElementSibling;
    while (prev) {
      if (prev.classList.contains('rapport-section')) {
        prev.classList.add('active');
        break;
      }
      prev = prev.previousElementSibling;
    }
    p.querySelectorAll('.c').forEach((c) => {
      c.classList.remove('redact');
      c.textContent = c.dataset.ch;
      const k = c.dataset.k;
      if (!k) return;
      const ref = c.closest('.ref-mot');
      const o = etat.memoire?.mot(k);
      if (o && !o.alive) {
        c.classList.add('dead');
        if (ref) {
          ref.classList.add('dead');
          ref.title = 'Secteur mémoire délesté — preuve source hors ligne';
        }
      } else if (o && o.in) {
        c.classList.add('k');
        rendreRefCliquable(ref);
      } else {
        c.classList.add('attente');
        rendreRefEnAttente(ref);
      }
    });
  }
}

/** Met à jour le dossier technique sous #lines (statut, pièces jointes, avis réglementaire et bande passante). */
export function mettreAJourDossierRapport(motsSelectionnes = [], scelle = false, alerte = null) {
  const dossier = $('#rapport-dossier');
  if (!dossier) return;
  const tampon = etat.histoire?.tamponRapport || etat.histoire?.tampon || 3;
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
  // L'en-tête structuré compressé de la balise occupe 20 mots ; le reste porte jusqu'à 3 pièces jointes (max 117 / 120).
  const totalMots = 20 + motsPieces;
  const pct = Math.min(100, Math.round((totalMots / capacite) * 100));

  const niveauBrut = String(alerte?.niveau || 'info').toLowerCase();
  const niveauCls = ['crit', 'warn', 'info'].includes(niveauBrut) ? niveauBrut : 'info';
  const blocAlerte =
    alerte && alerte.texte
      ? `<div class="dossier-alerte dossier-alerte-${niveauCls}">${echapper(alerte.texte)}</div>`
      : '';

  dossier.innerHTML =
    `<div class="dossier-statut${scelle ? ' scelle' : ''}">${echapper(statut)}</div>` +
    blocAlerte +
    `<div class="dossier-titre">PIÈCES JOINTES (${pieces.length} / ${tampon})</div>` +
    (pieces.length
      ? `<ul class="dossier-pieces">${pieces
          .map((p) => `<li><span class="dossier-mot">${echapper(p.mot)}</span>${echapper(p.phrase)}</li>`)
          .join('')}</ul>`
      : '<p class="dossier-vide">Aucune pièce sélectionnée</p>') +
    `<div class="dossier-jauge${totalMots > capacite ? ' surcharge' : ''}">` +
    `<div class="dossier-jauge-info"><span>Balise 0,2 bit/s (en-tête codé + pièces)</span><span>${totalMots} / ${capacite} mots</span></div>` +
    `<div class="dossier-barre"><i style="width:${pct}%"></i></div>` +
    `</div>`;
}

/** Les lettres du rapport qui appartiennent au secteur mémoire k. */
export function lettresDuMot(k) {
  return [...$('#lines').querySelectorAll('.c')].filter((c) => c.dataset.k === k);
}

/** Marque comme délestée (rose barré, lisible) une référence de secteur mémoire dans le rapport. */
export function corrompre(lettres) {
  const refs = new Set();
  lettres.forEach((c) => {
    c.classList.remove('k', 'attente');
    c.classList.add('dead', 'flash');
    if (c.closest('.rapport-ligne')?.classList.contains('on')) c.textContent = c.dataset.ch;
    const ref = c.closest('.ref-mot');
    if (ref) refs.add(ref);
  });
  refs.forEach((ref) => {
    ref.classList.remove('k', 'attente');
    ref.classList.add('dead', 'flash');
    ref.removeAttribute('role');
    ref.removeAttribute('tabindex');
    ref.title = 'Secteur mémoire délesté — preuve source hors ligne';
  });
}

/** Le rapport en clair, avec [délesté] à côté des secteurs perdus (pour @message sur l'écran de fin). */
export function messageAvecTrous() {
  return etat.histoire.message
    .map(normaliserEntree)
    .filter((e) => e.type === 'ligne')
    .map((e) =>
      e.morceaux
        .map((m) => (typeof m === 'string' ? m : etat.memoire.mot(m.k).alive ? m.d : `${m.d} [délesté]`))
        .join(''),
    )
    .join(' ');
}
