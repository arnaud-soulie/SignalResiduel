// Archives locales R7-1402 (stockage navigateur hors ligne) : invisibles au premier run,
// puis recensent sur l'écran-titre la matrice des fins (débloquées + pistes anonymes issues de l'Ink),
// les pièces scellées, les croisements découverts et l'accès rapide au dernier scellé (cycle 6).
import { $, echapper } from '../utilitaires.js';
import { etat } from '../etat.js';
import { empreinte } from '../moteur/texte.js';
import { effacerSauvegardeScelle, lireSauvegardeScelle, signatureHistoire } from './sauvegarde.js';

const CLE_STOCKAGE_BASE = 'signal-residuel:archives:v1';
const IDENTITE_OFFICIELLE = 'Signal Résiduel|13';
let tiroirOuvert = false;
let surRejouerScelle = null;

/** Clé localStorage cloisonnée par histoire (rétrocompatible avec l'histoire officielle). */
function cleStockage() {
  const h = etat.histoire;
  if (!h) return CLE_STOCKAGE_BASE;
  const titre = String(h.habillage?.titre || '').trim();
  const mots = Array.isArray(h.lexique?.tous) ? h.lexique.tous : [];
  const identite = `${titre}|${mots.length}`;
  if (identite === IDENTITE_OFFICIELLE && mots.includes('MNÉMÉ') && mots.includes('attends')) {
    return CLE_STOCKAGE_BASE;
  }
  return `${CLE_STOCKAGE_BASE}:${empreinte(`${identite}|${mots.join(',')}`)}`;
}

function entierPositif(val, parDefaut) {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : parDefaut;
}

function nettoyerPieces(pieces) {
  return Array.isArray(pieces) ? pieces.map((p) => String(p)).slice(0, 6) : [];
}

/** Valide et normalise strictement les données lues depuis localStorage. */
function nettoyerArchives(brut) {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null;
  if (!brut.fins || typeof brut.fins !== 'object' || Array.isArray(brut.fins)) return null;
  const fins = {};
  for (const [nom, info] of Object.entries(brut.fins)) {
    if (!nom || !info || typeof info !== 'object') continue;
    fins[String(nom)] = {
      pieces: nettoyerPieces(info.pieces),
      ramenee: !!info.ramenee,
      fois: entierPositif(info.fois, 1),
    };
  }
  const paires = Array.isArray(brut.paires) ? [...new Set(brut.paires.map((p) => String(p)).filter(Boolean))] : [];
  const derniere =
    brut.derniere && typeof brut.derniere === 'object' && brut.derniere.fin
      ? {
          fin: String(brut.derniere.fin),
          pieces: nettoyerPieces(brut.derniere.pieces),
          ramenee: !!brut.derniere.ramenee,
        }
      : null;
  return {
    fins,
    paires,
    totalPaires: entierPositif(brut.totalPaires, 28),
    totalFins: entierPositif(brut.totalFins, 5),
    derniere,
  };
}

function lireArchives() {
  try {
    const brut = localStorage.getItem(cleStockage());
    if (!brut) return null;
    return nettoyerArchives(JSON.parse(brut));
  } catch {
    return null;
  }
}

function ecrireArchives(data) {
  try {
    localStorage.setItem(cleStockage(), JSON.stringify(data));
  } catch {
    // stockage indisponible (navigation privée ou restriction locale)
  }
}

/** Enregistre une partie terminée dans les archives locales et rafraîchit l'écran-titre. */
export function enregistrerPartie({ fin, pieces = [], paires = [], totalPaires = 28, totalFins = 5, ramenee = false }) {
  if (!fin) return;
  const nbTotalPaires = entierPositif(totalPaires, 28);
  const nbTotalFins = entierPositif(totalFins, 5);
  const data = lireArchives() || {
    fins: {},
    paires: [],
    totalPaires: nbTotalPaires,
    totalFins: nbTotalFins,
    derniere: null,
  };
  const nomFin = String(fin);
  const precedent = data.fins[nomFin];
  const piecesPropres = nettoyerPieces(pieces);
  data.fins[nomFin] = {
    pieces: piecesPropres,
    ramenee: !!ramenee,
    fois: (precedent?.fois || 0) + 1,
  };
  const setPaires = new Set([...data.paires, ...(Array.isArray(paires) ? paires.map(String).filter(Boolean) : [])]);
  data.paires = [...setPaires];
  data.totalPaires = nbTotalPaires;
  data.totalFins = nbTotalFins;
  data.derniere = { fin: nomFin, pieces: piecesPropres, ramenee: !!ramenee };
  ecrireArchives(data);
  afficherArchivesTitre();
}

function rendreLigneFin(nom, info, indice = '') {
  if (info) {
    const pieces = nettoyerPieces(info.pieces);
    const fois = entierPositif(info.fois, 1);
    const pills = pieces.length
      ? pieces.map((p) => `<span class="arch-piece">${echapper(p)}</span>`).join('')
      : '<span class="arch-vide">aucune pièce</span>';
    return (
      `<li class="arch-fin">` +
      `<div class="arch-fin-tete"><b>${echapper(nom)}</b>${
        fois > 1 ? `<span class="arch-fois">×${fois}</span>` : ''
      }</div>` +
      `<div class="arch-pieces">${pills}</div>` +
      `</li>`
    );
  }
  return (
    `<li class="arch-fin verrouille">` +
    `<div class="arch-fin-tete"><b>Dossier non scellé</b></div>` +
    (indice ? `<p class="arch-indice">${echapper(indice)}</p>` : '') +
    `</li>`
  );
}

/** Met à jour le tiroir discret #archives-titre sur l'écran-titre (masqué tant qu'aucune fin n'a été scellée). */
export function afficherArchivesTitre() {
  const conteneur = $('#archives-titre');
  if (!conteneur) return;
  const data = lireArchives();
  const nomsFins = data ? Object.keys(data.fins) : [];
  if (!nomsFins.length) {
    conteneur.hidden = true;
    conteneur.innerHTML = '';
    tiroirOuvert = false;
    return;
  }
  const pistes = etat.histoire?.habillage?.pistesFins || [];
  const totalFins = Math.max(pistes.length, entierPositif(data.totalFins, 5));
  const totalPaires = entierPositif(data.totalPaires, 28);
  const nbPaires = Math.min(totalPaires, data.paires.length);
  const derniere = data.derniere;
  const echo = derniere
    ? `<p class="archives-echo">Dernier dossier scellé : <b>${echapper(derniere.fin)}</b> · ${
        derniere.ramenee ? 'unité locale réinitialisée' : 'unité locale maintenue'
      }</p>`
    : '';

  const vus = new Set();
  const lignes = [];
  for (const p of pistes) {
    vus.add(p.titre);
    lignes.push(rendreLigneFin(p.titre, data.fins[p.titre] || null, p.indice));
  }
  for (const nom of nomsFins) {
    if (!vus.has(nom)) lignes.push(rendreLigneFin(nom, data.fins[nom], ''));
  }

  const scelle = lireSauvegardeScelle(signatureHistoire(etat.histoire));
  const btnScelle = scelle
    ? `<button type="button" class="archives-scelle">Rejouer depuis le scellé (${echapper(scelle.heure || '21:12')})</button>`
    : '';

  conteneur.hidden = false;
  conteneur.innerHTML =
    echo +
    `<div class="archives-barre">` +
    `<button type="button" class="archives-toggle" aria-expanded="${tiroirOuvert}">` +
    `Archives R7-1402 · ${nomsFins.length} / ${totalFins} fins · ${nbPaires} / ${totalPaires} croisements` +
    `</button>` +
    btnScelle +
    `</div>` +
    `<div class="archives-liste"${tiroirOuvert ? '' : ' hidden'}>` +
    `<ul>${lignes.join('')}</ul>` +
    `<button type="button" class="archives-effacer">Effacer les archives locales</button>` +
    `</div>`;
}

/** Branche les interactions du tiroir d'archives sur l'écran-titre. */
export function installerArchives(callbackScelle = null) {
  surRejouerScelle = callbackScelle;
  const conteneur = $('#archives-titre');
  if (!conteneur) return;
  conteneur.addEventListener('click', (e) => {
    if (e.target.closest('.archives-toggle')) {
      tiroirOuvert = !tiroirOuvert;
      afficherArchivesTitre();
    } else if (e.target.closest('.archives-scelle')) {
      if (surRejouerScelle) surRejouerScelle();
    } else if (e.target.closest('.archives-effacer')) {
      try {
        localStorage.removeItem(cleStockage());
      } catch {
        // rien à faire
      }
      effacerSauvegardeScelle();
      tiroirOuvert = false;
      afficherArchivesTitre();
    }
  });
  afficherArchivesTitre();
}
