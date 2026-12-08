// Les mots de MNÉMÉ, en orbite autour de son iris, et les cases de rappel où le joueur pose 1 à 3 mots.
// Chaque mot montre sa vie en points (trois au plus) ; un mot qui va mourir vacille en rose.
// Les règles de vie et de mort des mots sont dans moteur/memoire.js ; ici, seulement l'affichage et les gestes.
import { $, attendre, echapper } from '../utilitaires.js';
import { etat, ambiance } from '../etat.js';
import { enComposition, evaluer, signalerFaibles } from '../moteur/histoire.js';
import { corrompre, lettresDuMot, mettreAJourDossierRapport } from './message.js';
import { dessinerAnneau, placerMots, tracerLiens } from './orbite.js';
import { indice } from './parole.js';
import { ecranLarge, fermerRapport, rapportOuvert, signalerRapport } from './rapport.js';
import { bip, sonLien, sonMort, sonSurcharge, ton } from '../son/son.js';
import { briserMot, etincelles } from '../visuel/effets.js';

/** clé du mot → son bouton dans le nuage */
const puces = new Map();
let quandEnvoye = null;
let minuterieProvenance = 0;
let dernierePaire = '';

const VERT = '132,216,200';
const CYAN = '114,186,214';

export function installerLexique() {
  $('#send').onclick = () => {
    if (etat.phase !== 'compose' || !etat.selection.length) return;
    etat.phase = 'busy';
    const r = quandEnvoye;
    quandEnvoye = null;
    r(etat.selection.slice());
  };
  const btnSurcharge = $('#surcharge');
  if (btnSurcharge) {
    btnSurcharge.onclick = () => {
      const story = etat.story;
      if (etat.phase !== 'compose' || !etat.memoire || etat.memoire.surchargesRestantes() <= 0) return;
      if (story && enComposition(story)) return;
      const { permanents, vieRelu } = etat.histoire;
      const eligibles = etat.selection.filter((o) => o.alive && o.in && !permanents.has(o.w) && o.v < vieRelu);
      const cible = eligibles.find((o) => o.v <= 1) || eligibles[0];
      if (!cible || !etat.memoire.surcharger(cible.w)) return;
      const idx = etat.selection.indexOf(cible);
      if (idx >= 0) etat.selection.splice(idx, 1);
      peindreTout();
      montrerRelus([cible]);
      sonSurcharge();
      ambiance.energie = Math.max(0.15, ambiance.energie - 0.1);
      dessinerAnneau(ambiance.energie);
      ambiance.eclat = 0.85;
      if (story) {
        signalerFaibles(story, etat.memoire);
        evaluer(story, 'moteur_surcharge', [cible.w]);
      }
      $('#prov').innerHTML = `<b>Condensateur déchargé</b> · « ${echapper(cible.w)} » stabilisé`;
      clearTimeout(minuterieProvenance);
      minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 6000);
      afficherTampon();
    };
  }
  // Les mots fragiles grésillent brièvement : une seule lettre intérieure passe en glyphe puis revient, sans gêner la lecture.
  setInterval(() => {
    if (!etat.memoire || etat.phase === 'corrode') return;
    etat.memoire.nuage.forEach((o) => {
      const el = puces.get(o.w);
      if (
        !o.alive ||
        o.v >= etat.histoire.vieRelu ||
        !el ||
        el.classList.contains('sel') ||
        el.classList.contains('gone') ||
        el.classList.contains('dying')
      )
        return;
      const chance = o.v <= 1 ? 0.38 : 0.14;
      const idx = o.w.length > 2 ? 1 + Math.floor(Math.random() * (o.w.length - 1)) : -1;
      peindre(o, Math.random() < chance ? idx : -1);
    });
  }, 1300);
}

/** Vide le nuage et prépare les cases du tampon (nouvelle partie). */
export function reinitialiserLexique() {
  const { tampon, habillage } = etat.histoire;
  puces.clear();
  dernierePaire = '';
  $('#prov').innerHTML = '';
  $('#ajout').innerHTML = '';
  $('#cloud').innerHTML = '';
  $('#liens')
    .querySelectorAll('line')
    .forEach((l) => l.remove());
  $('#slots').innerHTML = Array.from({ length: tampon }, (_, i) => `<button class="slot" data-i="${i}"></button>`).join(
    '',
  );
  document.querySelectorAll('.slot').forEach(
    (s) =>
      (s.onclick = () => {
        const o = etat.selection[+s.dataset.i];
        if (o) toucherMot(o);
      }),
  );
  $('#buf .lab').textContent =
    habillage.tampon ||
    `${tampon > 1 ? 'Les mots posés ici sont rappelés' : 'Le mot posé ici est rappelé'} et ravivé${tampon > 1 ? 's' : ''}`;
  afficherTampon();
}

/** Dessine un mot selon sa vie : toujours lisible d'un coup d'œil, avec un grésillement de trame ponctuel si fragile. */
export function peindre(o, extra = -1) {
  const puce = puces.get(o.w);
  if (!puce) return;
  const el = puce.querySelector('.nom');
  const { vieRelu } = etat.histoire;
  const v = o.v;
  const perm = etat.histoire.permanents.has(o.w);
  const abimee = !perm && v < vieRelu && extra > 0 && extra < o.w.length ? extra : -1;
  el.innerHTML = [...o.w]
    .map((c, i) => (i === abimee ? `<span class="sig">${v <= 1 ? '▒' : '░'}</span>` : echapper(c)))
    .join('');
  puce.dataset.v = perm || v >= vieRelu ? 3 : v <= 1 ? 1 : 2;
  const allumes = perm ? 3 : Math.min(3, v);
  puce.querySelectorAll('.points i').forEach((p, i) => p.classList.toggle('on', i < allumes));
  puce.setAttribute(
    'aria-label',
    perm ? `${o.w}, secteur permanent` : `${o.w}, tension ${v} sur ${Math.max(3, vieRelu)}`,
  );
}

/** Repeint tous les mots du nuage (après une corrosion). */
export function peindreTout() {
  etat.memoire.nuage.forEach((o) => peindre(o));
}

/** Un mot arrive dans le nuage (tag # ajoute). */
export function ajouterMot(w) {
  const k = etat.histoire.lexique.cle(w);
  if (!k) {
    console.warn('# ajoute : mot absent du lexique :', w);
    return;
  }
  const o = etat.memoire.ajouter(k);
  if (!o) return;
  const b = document.createElement('button');
  b.className = 'w new' + (o.t === 'I' ? ' i' : '');
  b.dataset.w = o.w;
  b.innerHTML =
    '<span class="flotte"><span class="nom"></span><span class="points"><i></i><i></i><i></i></span></span>';
  if (etat.histoire.permanents.has(o.w)) b.classList.add('perm');
  b.onclick = () => toucherMot(o);
  b.onmouseenter = () => montrerProvenance(o);
  b.onfocus = () => montrerProvenance(o);
  puces.set(o.w, b);
  peindre(o);
  $('#cloud').appendChild(b);
  placerMots();
  setTimeout(() => b.classList.remove('new'), 1200);
  ton(660 + Math.random() * 200, 0.6, 0.03);
  setTimeout(() => etincelles(b, 16, VERT), 820);
}

/** Des mots viennent d'être relus (tag # relu) : ils se réparent à l'écran. */
export function montrerRelus(mots) {
  mots.forEach((o) => {
    const el = puces.get(o.w);
    if (!el) return;
    peindre(o);
    etincelles(el, 14, CYAN);
  });
}

/** Étincelles sur les mots que le joueur vient d'envoyer. */
export function montrerEnvoi(mots) {
  mots.forEach((o) => etincelles(puces.get(o.w), 20, CYAN));
}

/** État d'alimentation lisible d'un secteur mémoire (permanent, prioritaire, en veille, imminent). */
function etatTension(o) {
  if (etat.histoire.permanents.has(o.w)) return { texte: 'Verrouillé · permanent', cls: 'perm' };
  if (o.v >= etat.histoire.vieRelu) return { texte: 'Sous tension · prioritaire', cls: 'fort' };
  if (o.v <= 1) return { texte: 'Délestage imminent', cls: 'crit' };
  return { texte: 'En veille · 1 cycle avant alerte', cls: 'moyen' };
}

/** Légende d'un secteur mémoire (état d'alimentation + fonction Ink provenance), affichée au survol ou au toucher. */
function montrerProvenance(o) {
  if (!o.alive) return;
  const t = String(evaluer(etat.story, 'provenance', [o.w], '') || '');
  const st = etatTension(o);
  $('#prov').innerHTML =
    `<b>${echapper(o.w)}</b> <span class="prov-etat ${st.cls}">${echapper(st.texte)}</span>` +
    (t ? ` · ${echapper(t)}` : '');
  clearTimeout(minuterieProvenance);
  minuterieProvenance = setTimeout(() => ($('#prov').innerHTML = ''), 6500);
}

/** Toucher un mot : montre sa provenance ; pendant la composition, le pose dans le tampon ou l'en retire. */
function toucherMot(o) {
  if (!o.alive) return;
  montrerProvenance(o);
  if (etat.phase !== 'compose') return;
  const sel = etat.selection;
  const i = sel.indexOf(o);
  if (i >= 0) sel.splice(i, 1);
  else if (sel.length < etat.histoire.tampon) sel.push(o);
  else return;
  bip(i >= 0 ? 330 : 700, 0.05);
  afficherTampon();
}

/** Met à jour les cases de rappel, le bouton (Rappeler ou Sceller), le condensateur et les liens ou phrases du rapport. */
export function afficherTampon() {
  const sel = etat.selection;
  const story = etat.story;
  const lib = etat.histoire.habillage;
  const composition = !!(story && enComposition(story));
  document.querySelectorAll('.slot').forEach((s, i) => (s.textContent = sel[i] ? sel[i].w : ''));

  let paireLiee = null;
  if (etat.phase === 'compose' && composition) {
    $('#ajout').innerHTML = sel
      .map((o) => {
        const t = String(evaluer(story, 'phrase_rapport', [o.w], '') || '');
        return t ? `<p>${echapper(t)}</p>` : '';
      })
      .join('');
    mettreAJourDossierRapport(sel, false);
    dernierePaire = '';
  } else if (!composition) {
    if (etat.phase === 'compose' && story && sel.length >= 2) {
      for (let i = 0; i < sel.length && !paireLiee; i++) {
        for (let j = i + 1; j < sel.length; j++) {
          if (evaluer(story, 'a_un_lien', [sel[i].w, sel[j].w], 0)) {
            paireLiee = [sel[i], sel[j]];
            break;
          }
        }
      }
    }
    if (paireLiee) {
      const [a, b] = paireLiee;
      $('#ajout').innerHTML = `<p class="synergie">Lien détecté · ${echapper(a.w)} ↔ ${echapper(b.w)}</p>`;
      const clePaire = [a.w, b.w].sort().join('|');
      if (clePaire !== dernierePaire) {
        dernierePaire = clePaire;
        sonLien();
      }
    } else {
      $('#ajout').innerHTML = '';
      dernierePaire = '';
    }
  }

  if (etat.memoire) etat.memoire.nuage.forEach((o) => puces.get(o.w)?.classList.toggle('sel', sel.includes(o)));
  tracerLiens(paireLiee);
  $('#send').disabled = !(etat.phase === 'compose' && sel.length);
  $('#send').textContent = composition ? lib.sceller || 'Sceller' : lib.relire || 'Relire';

  const btnSurcharge = $('#surcharge');
  if (btnSurcharge) {
    const restant = etat.memoire ? etat.memoire.surchargesRestantes() : 0;
    const visible = !composition && !!etat.memoire && restant > 0;
    btnSurcharge.hidden = !visible;
    if (visible) {
      const { permanents, vieRelu } = etat.histoire;
      const eligible = sel.some((o) => o.alive && !permanents.has(o.w) && o.v < vieRelu);
      btnSurcharge.disabled = !(etat.phase === 'compose' && eligible);
      btnSurcharge.textContent = `⚡ Condensateur (${restant})`;
    }
  }
}

/** Le joueur compose : attend qu'il pose ses mots et appuie sur Relire (ou Sceller). Renvoie les mots choisis. */
export async function attendreRelecture() {
  const { tampon, permanents } = etat.histoire;
  etat.phase = 'compose';
  $('#cloud').classList.remove('locked');
  if (!ecranLarge()) fermerRapport();
  const risque = etat.memoire.nuage.some((o) => o.alive && o.v <= 1 && !permanents.has(o.w));
  $('#ajout').innerHTML = '';
  indice(
    etat.consigne
      ? etat.consigne
      : risque
        ? 'les secteurs en rose seront délestés à la fin du cycle s’ils ne sont pas consultés'
        : `pose 1 à ${tampon} secteur${tampon > 1 ? 's' : ''}, puis consulte`,
  );
  afficherTampon();
  const choisis = await new Promise((r) => (quandEnvoye = r));
  $('#cloud').classList.add('locked');
  indice('');
  etat.consigne = '';
  etat.selection = [];
  afficherTampon();
  if (!enComposition(etat.story)) $('#ajout').innerHTML = '';
  return choisis;
}

/** Un secteur mémoire est délesté sous les yeux du joueur : il grésille en trame rose, se brise ; le rapport marque la preuve perdue. */
export async function tuerMot(o) {
  etat.memoire.tuer(o);
  const el = puces.get(o.w);
  el.classList.add('dying');
  el.querySelector('.nom').innerHTML = `<span class="sig">${'▒'.repeat(o.w.length)}</span>`;
  sonMort(o.t === 'I');
  await attendre(650);
  // Tout mot cité entre crochets dans le rapport s'y corrompt à sa mort ; sinon ses éclats s'effacent.
  const cibles = lettresDuMot(o.w);
  briserMot(o.w, el.querySelector('.nom').getBoundingClientRect(), rapportOuvert() ? cibles : []);
  if (cibles.length && !rapportOuvert()) signalerRapport();
  el.classList.add('gone');
  setTimeout(() => {
    el.remove();
    puces.delete(o.w);
    placerMots();
  }, 600);
  if (o.t === 'I')
    ambiance.soi = Math.max(0.25, ambiance.soi - 0.75 / Math.max(1, etat.histoire.lexique.souvenirs.length));
  if (cibles.length) setTimeout(() => corrompre(cibles), 1300);
  await attendre(900);
}

/** Pendant les faisceaux, le nuage s'efface presque. */
export async function estomperNuage(ms) {
  const c = $('#cloud');
  c.style.transition = 'opacity 2s';
  c.style.opacity = '.15';
  await attendre(ms);
  c.style.opacity = '';
}
