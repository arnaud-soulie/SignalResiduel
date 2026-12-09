// Archives locales R7-1402 (stockage navigateur hors ligne) : invisibles au premier run,
// puis recensent sur l'écran-titre la matrice des fins (débloquées + pistes anonymes issues de l'Ink),
// les pièces scellées, les croisements découverts et l'accès rapide au dernier scellé (cycle 6).
import { $, echapper } from '../utilitaires.js';
import { etat } from '../etat.js';
import { effacerSauvegardeScelle, lireSauvegardeScelle, signatureHistoire } from './sauvegarde.js';

const CLE_STOCKAGE = 'signal-residuel:archives:v1';
let tiroirOuvert = false;
let surRejouerScelle = null;

function lireArchives() {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    if (!brut) return null;
    const data = JSON.parse(brut);
    if (!data || typeof data !== 'object' || !data.fins) return null;
    return data;
  } catch {
    return null;
  }
}

function ecrireArchives(data) {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(data));
  } catch {
    // stockage indisponible (navigation privée ou restriction locale)
  }
}

/** Enregistre une partie terminée dans les archives locales et rafraîchit l'écran-titre. */
export function enregistrerPartie({ fin, pieces = [], paires = [], totalPaires = 28, totalFins = 5, ramenee = false }) {
  if (!fin) return;
  const data = lireArchives() || { fins: {}, paires: [], totalPaires, totalFins, derniere: null };
  const precedent = data.fins[fin];
  data.fins[fin] = {
    pieces: pieces.slice(0, 6),
    ramenee: !!ramenee,
    fois: (precedent?.fois || 0) + 1,
  };
  const setPaires = new Set([...(data.paires || []), ...paires]);
  data.paires = [...setPaires];
  if (totalPaires > 0) data.totalPaires = totalPaires;
  if (totalFins > 0) data.totalFins = totalFins;
  data.derniere = { fin, pieces: pieces.slice(0, 6), ramenee: !!ramenee };
  ecrireArchives(data);
  afficherArchivesTitre();
}

function rendreLigneFin(nom, info, indice = '') {
  if (info) {
    const pills = (info.pieces || []).length
      ? info.pieces.map((p) => `<span class="arch-piece">${echapper(p)}</span>`).join('')
      : '<span class="arch-vide">aucune pièce</span>';
    return (
      `<li class="arch-fin">` +
      `<div class="arch-fin-tete"><b>${echapper(nom)}</b>${
        info.fois > 1 ? `<span class="arch-fois">×${info.fois}</span>` : ''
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
  const totalFins = Math.max(pistes.length, data.totalFins || 5);
  const totalPaires = data.totalPaires || 28;
  const nbPaires = (data.paires || []).length;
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
        localStorage.removeItem(CLE_STOCKAGE);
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
