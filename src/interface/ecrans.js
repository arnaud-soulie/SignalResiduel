// Écran titre, écran de fin, horloge de la barre du haut, messages d'erreur.
// L'écran affiché (titre, jeu, fin) est écrit sur body (data-ecran) : le décor et les styles en dépendent.
import { $, echapper } from '../utilitaires.js';
import { ambiance, etat } from '../etat.js';
import { reglerFroidSonore } from '../son/son.js';

/** Remplit l'écran titre et l'en-tête avec les textes de l'histoire (tags globaux Ink). */
export function habiller() {
  const h = etat.histoire.habillage;
  document.title = h.titre;
  // Le dernier mot du titre passe à la ligne, en couleurs d'aurore.
  const mots = h.titre.trim().split(/\s+/);
  const fin = mots.length > 1 ? mots.pop() : '';
  $('#sT').innerHTML = echapper(mots.join(' ')) + (fin ? ` <span>${echapper(fin)}</span>` : '');
  $('#sLieu').textContent = h.lieu;
  $('#lieu').textContent = h.lieu;
  $('#bandeau').textContent = h.bandeau;
  $('#msg').hidden = !etat.histoire.message.length;
  $('#sP').innerHTML = h.paragraphes.map((t) => `<p>${echapper(t)}</p>`).join('');
  $('#go').textContent = h.bouton;
  $('#sM').textContent = h.mention;
  $('#eM').textContent = h.mentionFin;
}

/** Change d'écran : 'titre', 'jeu' ou 'fin'. En arrivant dans le jeu, l'iris s'ouvre. */
export function changerEcran(ecran) {
  const b = document.body;
  if (ecran === 'jeu' && b.dataset.ecran !== 'jeu') {
    b.classList.add('ouverture');
    requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('ouverture')));
  }
  b.dataset.ecran = ecran;
}

/** « 16:02 » → 962 (minutes depuis minuit), ou null. */
function minutes(texte) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(texte || '').trim());
  return m ? +m[1] * 60 + +m[2] : null;
}

/**
 * L'horloge de la barre du haut (tag # horloge) : « 16:02 », « pic » ou « calme » ; '' = l'heure de départ.
 * Avec # horloge_debut et # horloge_fin, l'heure avance sur une piste jusqu'à la coupure.
 */
export function reglerHorloge(t) {
  const h = etat.histoire.habillage;
  const debut = minutes(h.horlogeDebut);
  const fin = minutes(h.horlogeFin);
  const piste = debut !== null && fin !== null && fin > debut;
  const horloge = $('#clock');
  let texte = t || h.horlogeDebut;
  let avance = 0;
  if (t === 'pic') {
    texte = piste ? h.horlogeFin : h.horlogePic;
    avance = 1;
  } else if (t === 'calme') {
    texte = h.horlogeCalme;
    avance = 1;
  } else if (piste && minutes(texte) !== null) avance = (minutes(texte) - debut) / (fin - debut);
  $('#heure').textContent = texte || '';
  $('#heure-fin').textContent = h.horlogeFin;
  $('#piste i').style.width = `${Math.max(0, Math.min(1, avance)) * 100}%`;
  horloge.classList.toggle('sans-piste', !piste);
  horloge.classList.toggle('texte', minutes(texte) === null);
  horloge.classList.toggle('hot', t === 'pic' || ambiance.energie < 0.25);
  horloge.setAttribute(
    'aria-label',
    t === 'pic' ? h.horlogePic : t === 'calme' ? h.horlogeCalme : `${h.horlogeAvant} ${texte}`,
  );
}

/**
 * Température du moyeu dans la barre d'état (#temp, tag # temp: N et décharges du condensateur).
 * base = nombre en °C (ou null pour masquer), decalageDelta = variation (ex. -2 au condensateur).
 */
export function reglerTemperature(base = undefined, decalageDelta = 0, silencieux = false) {
  const el = $('#temp');
  if (!el) return;
  if (base === null) {
    etat.tempBase = null;
    etat.decalageTemp = 0;
    ambiance.froid = 0;
    reglerFroidSonore(0);
    el.hidden = true;
    el.textContent = '';
    el.className = '';
    return;
  }
  if (base !== undefined && Number.isFinite(+base)) {
    etat.tempBase = +base;
    // Quand le réacteur repart (température remontée >= 17 °C), on efface la perte due aux condensateurs.
    if (etat.tempBase >= 17) etat.decalageTemp = 0;
  }
  if (decalageDelta) etat.decalageTemp += decalageDelta;
  if (etat.tempBase === null) {
    el.hidden = true;
    ambiance.froid = 0;
    reglerFroidSonore(0);
    return;
  }
  const t = Math.max(-5, Math.round(etat.tempBase + etat.decalageTemp));
  el.hidden = false;
  el.textContent = `${t} °C`;
  el.setAttribute('aria-label', `Température du moyeu : ${t} degrés`);
  el.classList.toggle('froid', t <= 10 && t > 6);
  el.classList.toggle('glacial', t <= 6);
  if (decalageDelta < 0 && !silencieux) {
    el.classList.remove('chute');
    void el.offsetWidth;
    el.classList.add('chute');
  }
  ambiance.froid = Math.max(0, Math.min(1, (11 - t) / 8));
  reglerFroidSonore(ambiance.froid);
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
  changerEcran('fin');
}
