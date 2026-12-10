// Point d'entrée du jeu : charge l'histoire, branche les boutons, lance le décor et le son.
import { $ } from './utilitaires.js';
import { ambiance, etat } from './etat.js';
import { chargerHistoire } from './moteur/histoire.js';
import { afficherArchivesTitre, installerArchives } from './interface/archives.js';
import { cacherErreur, changerEcran, habiller, montrerErreur } from './interface/ecrans.js';
import { installerJournal } from './interface/journal.js';
import { installerLexique, selectionnerDepuisRapport } from './interface/lexique.js';
import { installerMessage } from './interface/message.js';
import { installerOrbite } from './interface/orbite.js';
import { installerOuverture } from './interface/ouverture.js';
import { installerParole } from './interface/parole.js';
import { installerRapport } from './interface/rapport.js';
import {
  alternerVitesse,
  lireSauvegardeEnCours,
  lireSauvegardeScelle,
  lireVitesse,
  signatureHistoire,
} from './interface/sauvegarde.js';
import { jouer, reinitialiser, sauvegarderPartieEnCours } from './partie/deroule.js';
import { arreterSonPartie, demarrerSon, installerSon } from './son/son.js';
import { installerVisuel } from './visuel/effets.js';

/** Servie par un serveur (npm run dev), la page lit directement ce fichier ; sinon, la copie intégrée à la page. */
const FICHIER_HISTOIRE = '../histoire/signal-residuel.ink';
const TAILLE_MAX_FICHIER = 5 * 1024 * 1024;
let partieEnCours = false;

const LIBELLES_VITESSE = {
  normal: 'normal',
  rapide: 'rapide',
  instant: 'inst.',
};

function erreurDePartie(e) {
  montrerErreur('Erreur pendant la partie', [(e && e.message) || e]);
}

function majBoutonVitesse() {
  const btn = $('#vitesse');
  if (!btn) return;
  const v = lireVitesse();
  const val = LIBELLES_VITESSE[v] || 'normal';
  btn.innerHTML = `<span class="vit-lib">texte : </span><span class="vit-val">${val}</span>`;
  btn.dataset.vitesse = v;
  btn.setAttribute('aria-label', `Vitesse du texte : ${v === 'instant' ? 'instantanée' : v}`);
}

function rafraichirReprise() {
  const sig = signatureHistoire(etat.histoire);
  const enCours = lireSauvegardeEnCours(sig);
  const scelle = lireSauvegardeScelle(sig);
  const btnReprendre = $('#reprendre');
  if (btnReprendre) {
    btnReprendre.hidden = !enCours;
    if (enCours) {
      const repere = enCours.heure ? ` · ${enCours.heure}` : enCours.cycle ? ` · Cycle ${enCours.cycle}` : '';
      btnReprendre.textContent = `Reprendre${repere}`;
    }
  }
  const btnScelleFin = $('#rejouer-scelle-fin');
  if (btnScelleFin) {
    btnScelleFin.hidden = !scelle;
  }
  afficherArchivesTitre();
}

function lancerPartie(reprise = null) {
  if (!etat.histoire || partieEnCours) return;
  partieEnCours = true;
  $('#start').hidden = true;
  $('#end').hidden = true;
  demarrerSon();
  jouer(reprise, rafraichirReprise)
    .catch(erreurDePartie)
    .finally(() => {
      partieEnCours = false;
    });
}

function rejouerDepuisScelle() {
  const snap = lireSauvegardeScelle(signatureHistoire(etat.histoire));
  if (snap) lancerPartie(snap);
}

/** Charge une histoire (texte Ink ou JSON d'Inky). Renvoie false si elle ne compile pas. */
function utiliserHistoire(source, nom) {
  try {
    etat.histoire = chargerHistoire(globalThis.inkjs, source, nom, (m, type) => {
      if (type === 2) montrerErreur('Erreur pendant la partie', [m]);
      else console.warn(m);
    });
    ambiance.decor = etat.histoire.habillage.decor;
    habiller();
    const h = etat.histoire;
    $('#src').textContent = 'Histoire : ' + nom + ' · ' + h.lexique.tous.length + ' mots';
    $('#go').disabled = false;
    cacherErreur();
    reinitialiser();
    rafraichirReprise();
    return true;
  } catch (e) {
    $('#go').disabled = true;
    $('#src').textContent = 'Histoire : ' + nom + ' · ne compile pas';
    montrerErreur('L’histoire ne compile pas : ' + nom, e && e.ink ? e.ink : [String((e && e.message) || e)]);
    return false;
  }
}

async function demarrer() {
  if (typeof globalThis.inkjs === 'undefined') {
    montrerErreur('Moteur Ink introuvable', ['La bibliothèque inkjs n’a pas pu être chargée (connexion ?).']);
    return;
  }
  let source = null;
  let nom = '';
  if (/^https?:/.test(location.protocol)) {
    try {
      const r = await fetch(FICHIER_HISTOIRE, { cache: 'no-store' });
      if (r.ok) {
        const t = await r.text();
        if (/LIST\s+Cles/.test(t)) {
          source = t;
          nom = 'histoire/signal-residuel.ink';
        }
      }
    } catch {
      // pas de serveur : on prend la copie intégrée
    }
  }
  if (!source) {
    source = $('#histoire').textContent;
    nom = 'version intégrée';
  }
  utiliserHistoire(source, nom);
}

$('#file').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  if (f.size > TAILLE_MAX_FICHIER) {
    montrerErreur('Fichier trop volumineux', [
      `Le fichier « ${f.name} » dépasse la limite de ${Math.round(TAILLE_MAX_FICHIER / 1024 / 1024)} Mo.`,
    ]);
    e.target.value = '';
    return;
  }
  utiliserHistoire(await f.text(), f.name);
  e.target.value = '';
};
$('#errX').onclick = cacherErreur;
$('#go').onclick = () => lancerPartie(null);
$('#reprendre').onclick = () => {
  const snap = lireSauvegardeEnCours(signatureHistoire(etat.histoire));
  lancerPartie(snap || null);
};
$('#again').onclick = () => lancerPartie(null);
$('#rejouer-scelle-fin').onclick = rejouerDepuisScelle;
$('#back').onclick = () => {
  arreterSonPartie();
  $('#end').hidden = true;
  $('#start').hidden = false;
  rafraichirReprise();
  changerEcran('titre');
};
$('#vitesse').onclick = () => {
  alternerVitesse();
  majBoutonVitesse();
};

majBoutonVitesse();
installerArchives(rejouerDepuisScelle);
installerOuverture();
installerParole();
installerLexique(sauvegarderPartieEnCours);
installerMessage();
installerOrbite();
installerRapport();
installerJournal(selectionnerDepuisRapport);
installerSon();
installerVisuel();
demarrer();
