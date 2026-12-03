// Écran titre, écran de fin, horloge de la tempête, messages d'erreur.
import { $, echapper } from '../utilitaires.js';
import { ambiance, etat } from '../etat.js';

/** Remplit l'écran titre et l'en-tête avec les textes de l'histoire (tags globaux Ink). */
export function habiller() {
  const h = etat.histoire.habillage;
  document.title = h.titre;
  $('#sT').textContent = h.titre;
  $('#lieu').textContent = h.lieu;
  $('#bandeau').textContent = h.bandeau;
  $('#msg').hidden = !etat.histoire.message.length;
  $('#sP').innerHTML = h.paragraphes.map((t) => `<p>${echapper(t)}</p>`).join('');
  $('#go').textContent = h.bouton;
  $('#sM').textContent = h.mention;
  $('#eM').textContent = h.mentionFin;
}

/** L'horloge de l'en-tête (tag # horloge) : « 05:20 », « pic » ou « calme ». */
export function reglerHorloge(t) {
  const h = etat.histoire.habillage;
  const horloge = $('#clock');
  horloge.innerHTML =
    t === 'pic'
      ? `<b>${echapper(h.horlogePic)}</b>`
      : t === 'calme'
        ? echapper(h.horlogeCalme)
        : `${echapper(h.horlogeAvant)} <b>${echapper(t)}</b>`;
  horloge.classList.toggle('hot', t === 'pic' || /^00:/.test(t) || ambiance.energie < 0.25);
}

/** Affiche une erreur en haut de l'écran ; les numéros de ligne Ink sont mis en évidence. */
export function montrerErreur(titre, liste) {
  $('#errT').textContent = titre;
  $('#errL').innerHTML = liste
    .map((m) => {
      const l = String(m).match(/line (\d+)/);
      const texte = String(m).replace(/^(ERROR|WARNING|RUNTIME ERROR):\s*(line \d+:\s*)?/, '');
      return `<li>${l ? `<b>ligne ${l[1]}</b> ` : ''}${echapper(texte)}</li>`;
    })
    .join('');
  $('#err').hidden = false;
}

export function cacherErreur() {
  $('#err').hidden = true;
}

/**
 * L'écran de fin. fin : titre (# fin), resume : sous-titre (# resume),
 * recap : blocs [{ t: titre, x: texte }] (# recap_titre / # recap) ; @message est remplacé par messageEnClair.
 */
export function afficherFin(fin, resume, recap, messageEnClair) {
  $('#eT').textContent = fin || 'Fin';
  $('#eD').textContent = resume;
  $('#tr').innerHTML = recap
    .map(
      (r) => `<div>${r.t ? `<b>${echapper(r.t)}</b>` : ''}${echapper(r.x.replace(/@message/g, messageEnClair))}</div>`,
    )
    .join('');
  $('#end').hidden = false;
}
