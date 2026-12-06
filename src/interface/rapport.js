// Le volet du rapport (#msg) : il s'ouvre avec le bouton « Rapport » de la barre du haut, se ferme
// avec la croix ou Échap. Le jeu l'ouvre tout seul quand une ligne se décode, et fait clignoter
// le bouton quand un mot perdu abîme le rapport alors que le volet est fermé.
import { $ } from '../utilitaires.js';
import { fermerJournal } from './journal.js';

export function installerRapport() {
  $('#ouvrir-rapport').onclick = () => (rapportOuvert() ? fermerRapport() : ouvrirRapport());
  $('#fermer-rapport').onclick = (e) => {
    e.stopPropagation();
    fermerRapport();
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermerRapport();
  });
}

export const rapportOuvert = () => document.body.classList.contains('rapport-ouvert');

export function ouvrirRapport() {
  fermerJournal();
  document.body.classList.add('rapport-ouvert');
  $('#ouvrir-rapport').setAttribute('aria-expanded', 'true');
  $('#ouvrir-rapport').classList.remove('signal');
}

export function fermerRapport() {
  document.body.classList.remove('rapport-ouvert');
  $('#ouvrir-rapport').setAttribute('aria-expanded', 'false');
}

/** Le rapport vient de changer sans que le joueur le voie : le bouton clignote. */
export function signalerRapport() {
  const b = $('#ouvrir-rapport');
  b.classList.remove('signal');
  void b.offsetWidth; // relance l'animation
  b.classList.add('signal');
}

/** Vrai sur un écran assez large pour garder le rapport ouvert à côté du jeu centré sans couvrir les mots. */
export const ecranLarge = () => matchMedia('(min-width: 1680px)').matches;
