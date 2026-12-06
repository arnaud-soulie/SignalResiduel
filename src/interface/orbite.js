// L'iris de MNÉMÉ et l'orbite des mots : taille de l'iris selon la place, position des mots sur une
// ellipse autour de lui, fils de lumière vers les mots posés, anneau d'énergie (dix arcs).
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
  mots.forEach((m, i) => (m.querySelector('.flotte').style.animationDelay = `${-i * 0.8}s`));
  if (etroit.matches) return tracerLiens();
  const zone = $('#memoire');
  const l = zone.clientWidth;
  const h = zone.clientHeight;
  const d = Math.max(160, Math.min(h * 0.56, l * 0.34, 400));
  $('#iris').style.width = `${d}px`;
  // La légende d'un mot (#prov) occupe le bas de la zone : les mots restent au-dessus.
  const rx = Math.min(l * 0.44, d * 1.1);
  const ry = Math.max(d * 0.55, Math.min(h / 2 - 50, d * 0.74));
  mots.forEach((m, i) => {
    const angle = -Math.PI / 2 + ((i + 0.5) / mots.length) * Math.PI * 2;
    m.style.left = `${l / 2 + Math.cos(angle) * rx}px`;
    m.style.top = `${h / 2 + Math.sin(angle) * ry}px`;
  });
  // Les mots glissent vers leur place (transition CSS) : les fils suivent à la fin du mouvement.
  tracerLiens();
  setTimeout(tracerLiens, 850);
}

/** Un fil de lumière relie à l'iris chaque mot posé dans les cases de rappel. */
export function tracerLiens() {
  const svg = $('#liens');
  svg.querySelectorAll('line').forEach((l) => l.remove());
  if (etroit.matches) return;
  const zone = $('#memoire').getBoundingClientRect();
  for (const m of document.querySelectorAll('#cloud .w.sel')) {
    const r = m.getBoundingClientRect();
    const fil = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    fil.setAttribute('x1', r.left + r.width / 2 - zone.left);
    fil.setAttribute('y1', r.top + r.height / 2 - zone.top);
    fil.setAttribute('x2', zone.width / 2);
    fil.setAttribute('y2', zone.height / 2);
    svg.append(fil);
  }
}

let arcsAllumes = -1;
/** L'anneau autour de l'iris : dix arcs, allumés selon l'énergie du relais (0 à 1). */
export function dessinerAnneau(energie) {
  const n = Math.max(0, Math.min(10, Math.round(energie * 10)));
  if (n === arcsAllumes) return;
  arcsAllumes = n;
  const point = (a) => `${50 + Math.cos(a) * 48} ${50 + Math.sin(a) * 48}`;
  let arcs = '';
  for (let i = 0; i < 10; i++) {
    const a0 = -Math.PI / 2 + (i / 10) * Math.PI * 2 + 0.06;
    const a1 = -Math.PI / 2 + ((i + 1) / 10) * Math.PI * 2 - 0.06;
    arcs += `<path class="${i < n ? 'on' : 'off'}" d="M ${point(a0)} A 48 48 0 0 1 ${point(a1)}"/>`;
  }
  $('#anneau').innerHTML = arcs;
}
