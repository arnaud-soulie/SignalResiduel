// Point d'entrée du jeu : charge l'histoire, branche les boutons, lance le décor et le son.
import { $ } from './utilitaires.js';
import { ambiance, etat } from './etat.js';
import { chargerHistoire } from './moteur/histoire.js';
import { afficherArchivesTitre, installerArchives } from './interface/archives.js';
import { cacherErreur, changerEcran, habiller, montrerErreur } from './interface/ecrans.js';
import { installerJournal } from './interface/journal.js';
import { installerLexique } from './interface/lexique.js';
import { installerOrbite } from './interface/orbite.js';
import { installerOuverture } from './interface/ouverture.js';
import { installerParole } from './interface/parole.js';
import { installerRapport } from './interface/rapport.js';
import { jouer, reinitialiser } from './partie/deroule.js';
import { demarrerSon, installerSon } from './son/son.js';
import { installerVisuel } from './visuel/effets.js';

/** Servie par un serveur (npm run dev), la page lit directement ce fichier ; sinon, la copie intégrée à la page. */
const FICHIER_HISTOIRE = '../histoire/signal-residuel.ink';

function erreurDePartie(e) {
  montrerErreur('Erreur pendant la partie', [(e && e.message) || e]);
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
  utiliserHistoire(await f.text(), f.name);
  e.target.value = '';
};
$('#errX').onclick = cacherErreur;
$('#go').onclick = () => {
  if (!etat.histoire) return;
  $('#start').hidden = true;
  demarrerSon();
  jouer().catch(erreurDePartie);
};
$('#again').onclick = () => {
  $('#end').hidden = true;
  jouer().catch(erreurDePartie);
};
$('#back').onclick = () => {
  $('#end').hidden = true;
  $('#start').hidden = false;
  afficherArchivesTitre();
  changerEcran('titre');
};

installerArchives();
installerOuverture();
installerParole();
installerLexique();
installerOrbite();
installerRapport();
installerJournal();
installerSon();
installerVisuel();
demarrer();
