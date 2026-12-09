// L'iris de MNÉMÉ et l'orbite des mots : taille de l'iris selon la place, position des mots sur une
// ellipse autour de lui, fils optiques vers les mots posés, anneau d'énergie (dix arcs + graduations).
// Sur téléphone (≤ 760 px), les mots se rangent en lignes sous l'iris : seul l'anneau est dessiné ici.
import { $ } from '../utilitaires.js';

const etroit = matchMedia('(max-width: 760px)');

/** Recalcule les positions quand la place change. */
export function installerOrbite() {
  new ResizeObserver(placerMots).observe($('#memoire'));
  etroit.addEventListener('change', placerMots);
  dessinerAnneau(1);
}

/** Taille l'iris et place chaque mot vivant sur l'ellipse, en partant du haut. */
export function placerMots() {
  const mots = [...document.querySelectorAll('#cloud .w:not(.gone)')];
  mots.forEach((m, i) => (m.querySelector('.flotte').style.animationDelay = `${-i * 0.9}s`));
  if (etroit.matches) return tracerLiens();
  const zone = $('#memoire');
  const l = zone.clientWidth;
  const h = zone.clientHeight;
  const d = Math.max(160, Math.min(h * 0.54, l * 0.32, 370));
  $('#iris').style.width = `${d}px`;
  // La légende d'un mot (#prov) occupe le bas de la zone : l'ellipse est légèrement remontée pour la dégager.
  const cy = h / 2 - 6;
  const rx = Math.min(l * 0.43, d * 1.16);
  const ry = Math.max(d * 0.56, Math.min(cy - 38, d * 0.75));
  mots.forEach((m, i) => {
    const angle = -Math.PI / 2 + ((i + 0.5) / mots.length) * Math.PI * 2;
    m.style.left = `${l / 2 + Math.cos(angle) * rx}px`;
    m.style.top = `${cy + Math.sin(angle) * ry}px`;
  });
  // Les mots glissent vers leur place (transition CSS) : les fils suivent à la fin du mouvement.
  tracerLiens();
  setTimeout(tracerLiens, 800);
}

let dernierePaire = null;

function relierPuces(svg, zone, rA, rB) {
  const ax = rA.left + rA.width / 2 - zone.left;
  const ay = rA.top + rA.height / 2 - zone.top;
  const bx = rB.left + rB.width / 2 - zone.left;
  const by = rB.top + rB.height / 2 - zone.top;
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy);
  if (dist <= 12) return;
  const ux = dx / dist;
  const uy = dy / dist;
  const decA = 1 / Math.hypot(ux / (rA.width / 2 + 4), uy / (rA.height / 2 + 4));
  const decB = 1 / Math.hypot(ux / (rB.width / 2 + 4), uy / (rB.height / 2 + 4));
  if (dist <= decA + decB) return;
  const fil = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  fil.setAttribute('class', 'synergie');
  fil.setAttribute('x1', ax + ux * decA);
  fil.setAttribute('y1', ay + uy * decA);
  fil.setAttribute('x2', bx - ux * decB);
  fil.setAttribute('y2', by - uy * decB);
  svg.append(fil);
}

/**
 * Un fil fin relie le bord de l'anneau au bord de chaque puce posée dans les cases de rappel.
 * Si paireLiee contient 2 mots présents dans #cloud, trace en plus une ligne de synergie entre eux.
 */
export function tracerLiens(paireLiee = undefined) {
  if (paireLiee !== undefined) dernierePaire = paireLiee;
  const svg = $('#liens');
  svg.querySelectorAll('line').forEach((l) => l.remove());
  if (etroit.matches) return;
  const zone = $('#memoire').getBoundingClientRect();
  const iris = $('#iris').getBoundingClientRect();
  const cx = iris.left + iris.width / 2 - zone.left;
  const cy = iris.top + iris.height / 2 - zone.top;
  const rIris = (iris.width / 2) * 1.09;
  for (const m of document.querySelectorAll('#cloud .w.sel')) {
    const r = m.getBoundingClientRect();
    const mx = r.left + r.width / 2 - zone.left;
    const my = r.top + r.height / 2 - zone.top;
    const dx = mx - cx;
    const dy = my - cy;
    const dist = Math.hypot(dx, dy);
    if (dist <= rIris + 8) continue;
    const ux = dx / dist;
    const uy = dy / dist;
    // Arrêt propre au bord de la puce (approximation elliptique du bouton)
    const rxMot = r.width / 2 + 4;
    const ryMot = r.height / 2 + 4;
    const decalMot = 1 / Math.hypot(ux / rxMot, uy / ryMot);
    if (dist <= rIris + decalMot) continue;
    const fil = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    fil.setAttribute('x1', cx + ux * rIris);
    fil.setAttribute('y1', cy + uy * rIris);
    fil.setAttribute('x2', mx - ux * decalMot);
    fil.setAttribute('y2', my - uy * decalMot);
    svg.append(fil);
  }
  if (Array.isArray(dernierePaire) && dernierePaire.length === 2) {
    const cleA = typeof dernierePaire[0] === 'string' ? dernierePaire[0] : dernierePaire[0]?.w;
    const cleB = typeof dernierePaire[1] === 'string' ? dernierePaire[1] : dernierePaire[1]?.w;
    const pucesCloud = [...document.querySelectorAll('#cloud .w:not(.gone)')];
    const puceA = pucesCloud.find((el) => el.dataset.w === cleA);
    const puceB = pucesCloud.find((el) => el.dataset.w === cleB);
    if (puceA && puceB) relierPuces(svg, zone, puceA.getBoundingClientRect(), puceB.getBoundingClientRect());
  }
}

const timersCitation = new Map();
let timerVacille = 0;

/** Fait pulser un secteur en orbite et trace un bref filet vers l'iris quand MNÉMÉ (ou le rapport) le cite. */
export function impulsionMot(cle) {
  const puce = [...document.querySelectorAll('#cloud .w:not(.gone)')].find((el) => el.dataset.w === cle);
  if (!puce) return;
  puce.classList.remove('cite');
  void puce.offsetWidth;
  puce.classList.add('cite');
  clearTimeout(timersCitation.get(cle));
  timersCitation.set(
    cle,
    setTimeout(() => {
      puce.classList.remove('cite');
      timersCitation.delete(cle);
    }, 1050),
  );
  if (etroit.matches) return;
  const svg = $('#liens');
  if (!svg) return;
  const zone = $('#memoire').getBoundingClientRect();
  const iris = $('#iris').getBoundingClientRect();
  const r = puce.getBoundingClientRect();
  const cx = iris.left + iris.width / 2 - zone.left;
  const cy = iris.top + iris.height / 2 - zone.top;
  const rIris = (iris.width / 2) * 1.09;
  const mx = r.left + r.width / 2 - zone.left;
  const my = r.top + r.height / 2 - zone.top;
  const dx = mx - cx;
  const dy = my - cy;
  const dist = Math.hypot(dx, dy);
  if (dist <= rIris + 8) return;
  const ux = dx / dist;
  const uy = dy / dist;
  const decalMot = 1 / Math.hypot(ux / (r.width / 2 + 4), uy / (r.height / 2 + 4));
  if (dist <= rIris + decalMot) return;
  const fil = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  fil.setAttribute('class', 'citation');
  fil.setAttribute('x1', cx + ux * rIris);
  fil.setAttribute('y1', cy + uy * rIris);
  fil.setAttribute('x2', mx - ux * decalMot);
  fil.setAttribute('y2', my - uy * decalMot);
  svg.append(fil);
  setTimeout(() => fil.remove(), 1100);
}

/** Bref frémissement optique de l'iris lorsque MNÉMÉ tente d'évoquer un secteur déjà délesté. */
export function vacillerIris() {
  const iris = $('#iris');
  if (!iris) return;
  iris.classList.remove('vacille-cit');
  void iris.offsetWidth;
  iris.classList.add('vacille-cit');
  clearTimeout(timerVacille);
  timerVacille = setTimeout(() => iris.classList.remove('vacille-cit'), 680);
}

let arcsAllumes = -1;
/** L'anneau autour de l'iris : cadran fin + dix arcs d'énergie (allumés selon l'énergie du relais, 0 à 1). */
export function dessinerAnneau(energie) {
  const n = Math.max(0, Math.min(10, Math.round(energie * 10)));
  if (n === arcsAllumes) return;
  arcsAllumes = n;
  const pt = (a, rad) => `${(50 + Math.cos(a) * rad).toFixed(2)} ${(50 + Math.sin(a) * rad).toFixed(2)}`;
  let svg = '<circle class="piste-ext" cx="50" cy="50" r="49.4"/>';
  for (let i = 0; i < 20; i++) {
    const a = -Math.PI / 2 + (i / 20) * Math.PI * 2;
    const r0 = i % 2 === 0 ? 48.2 : 48.8;
    svg += `<line class="grad" x1="${(50 + Math.cos(a) * r0).toFixed(2)}" y1="${(50 + Math.sin(a) * r0).toFixed(2)}" x2="${(50 + Math.cos(a) * 49.4).toFixed(2)}" y2="${(50 + Math.sin(a) * 49.4).toFixed(2)}"/>`;
  }
  const classeActif = n <= 2 ? 'crit' : 'on';
  for (let i = 0; i < 10; i++) {
    const a0 = -Math.PI / 2 + (i / 10) * Math.PI * 2 + 0.055;
    const a1 = -Math.PI / 2 + ((i + 1) / 10) * Math.PI * 2 - 0.055;
    svg += `<path class="${i < n ? classeActif : 'off'}" d="M ${pt(a0, 46.8)} A 46.8 46.8 0 0 1 ${pt(a1, 46.8)}"/>`;
  }
  $('#anneau').innerHTML = svg;
}
