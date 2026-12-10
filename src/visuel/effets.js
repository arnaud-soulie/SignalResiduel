// La couche d'effets (canvas 2D #fx, au-dessus du jeu) : poussières froides, éclats des mots morts, faisceaux radio.
// La boucle d'animation transmet aussi l'ambiance à la page (variables CSS --energie, --soi, --eclat ;
// classe « parle » sur body) : le décor et l'iris de MNÉMÉ s'en servent.
import { $ } from '../utilitaires.js';
import { ambiance } from '../etat.js';
import { installerSouvenir } from './souvenir.js';

let cx, largeur, hauteur, dpr;
const eclats = [];
const poussiere = [];
const faisceaux = [];
// Valeurs lissées (elles suivent ambiance.soi et ambiance.energie en douceur).
let soiLisse = 1;
let energieLisse = 1;
let froidLisse = 0;

function redimensionner() {
  const fx = $('#fx');
  dpr = Math.min(2, devicePixelRatio || 1);
  largeur = innerWidth;
  hauteur = innerHeight;
  fx.width = largeur * dpr;
  fx.height = hauteur * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/** Lance la boucle d'animation et le souvenir de l'iris. */
export function installerVisuel() {
  cx = $('#fx').getContext('2d');
  new ResizeObserver(redimensionner).observe(document.body);
  redimensionner();
  installerSouvenir();
  requestAnimationFrame(image);
}

/** Nouvelle partie : MNÉMÉ redevient entière tout de suite. */
export function reinitialiserVisuel() {
  soiLisse = 1;
  energieLisse = 1;
  froidLisse = 0;
  ambiance.souvenir = null;
  faisceaux.length = 0;
  eclats.length = 0;
  poussiere.length = 0;
}

/** Centre et rayon de l'iris de MNÉMÉ. */
export function centreDuCoeur() {
  const r = $('#iris').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, R: r.width / 2 };
}

/** Écrit une variable CSS sur body, seulement si elle a assez changé (pour ne pas recalculer la page à chaque image). */
const variables = {};
function variable(nom, valeur) {
  if (Math.abs((variables[nom] ?? -1) - valeur) < 0.01) return;
  variables[nom] = valeur;
  document.body.style.setProperty(nom, valeur.toFixed(2));
}

/** Une particule froide en (x, y). couleur : 'r,g,b'. */
export function etincelle(x, y, couleur) {
  const a = Math.random() * 6.283;
  const v = 0.45 + Math.random() * 1.65;
  poussiere.push({
    x,
    y,
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v,
    r: 0.9 + Math.random() * 1.1,
    l: 0.9,
    d: 0.018 + Math.random() * 0.016,
    col: couleur,
  });
}

/** n particules au centre d'un élément de la page. */
export function etincelles(element, n, couleur) {
  const r = element.getBoundingClientRect();
  for (let i = 0; i < n; i++) etincelle(r.left + r.width / 2, r.top + r.height / 2, couleur);
}

/**
 * Un mot qui meurt se brise : ses lettres s'envolent depuis rect (la puce du mot).
 * cibles : les lettres du message terrien vers lesquelles elles tombent (mot-clé), ou [] (souvenir : elles montent et s'effacent).
 */
export function briserMot(mot, rect, cibles) {
  const n = mot.length;
  [...mot].forEach((ch, i) => {
    const x = rect.left + 12 + (rect.width - 24) * (n > 1 ? i / (n - 1) : 0.5);
    const y = rect.top + rect.height / 2;
    const t = cibles[i % Math.max(1, cibles.length)];
    const tr = t ? t.getBoundingClientRect() : null;
    eclats.push({
      ch,
      x,
      y,
      vx: (Math.random() - 0.5) * 1.7,
      vy: -0.9 - Math.random() * 1.6,
      tx: tr ? tr.left + tr.width / 2 : null,
      ty: tr ? tr.top + tr.height / 2 : null,
      l: 1,
      r: 0,
      vr: (Math.random() - 0.5) * 0.14,
      age: 0,
      dur: 74 + Math.random() * 26,
    });
  });
}

/** Un faisceau radio sobre par liste de mots, répartis en éventail vers le haut de l'écran. */
export function lancerFaisceaux(listes) {
  const c = centreDuCoeur();
  const n = listes.length;
  const couleurs = ['132,216,200', '114,186,214', '230,143,168', '237,244,250'];
  listes.forEach((words, i) =>
    faisceaux.push({
      x: c.x,
      y: c.y,
      tx: n < 2 ? c.x : innerWidth * (0.86 - (0.72 * i) / (n - 1)),
      ty: -20,
      t: 0,
      words,
      col: couleurs[i % couleurs.length],
    }),
  );
}

function image() {
  ambiance.eclat *= 0.985;
  soiLisse += (ambiance.soi - soiLisse) * 0.02;
  energieLisse += (ambiance.energie - energieLisse) * 0.01;
  froidLisse += ((ambiance.froid || 0) - froidLisse) * 0.025;
  variable('--energie', energieLisse);
  variable('--soi', soiLisse);
  variable('--eclat', ambiance.eclat);
  variable('--froid', froidLisse);
  document.body.classList.toggle('parle', ambiance.parle > 0);

  cx.clearRect(0, 0, largeur, hauteur);
  if (document.body.dataset.ecran !== 'jeu') {
    faisceaux.length = 0;
    eclats.length = 0;
    requestAnimationFrame(image);
    return;
  }
  cx.globalCompositeOperation = 'lighter';

  // Poussières de givre / étincelles
  for (let i = poussiere.length - 1; i >= 0; i--) {
    const d = poussiere[i];
    d.x += d.vx;
    d.y += d.vy;
    d.vx *= 0.965;
    d.vy *= 0.965;
    d.l -= d.d;
    if (d.l <= 0) {
      poussiere.splice(i, 1);
      continue;
    }
    cx.fillStyle = `rgba(${d.col},${d.l * 0.85})`;
    cx.beginPath();
    cx.arc(d.x, d.y, d.r, 0, 6.283);
    cx.fill();
  }

  // Éclats des mots morts
  cx.globalCompositeOperation = 'source-over';
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  for (let i = eclats.length - 1; i >= 0; i--) {
    const s = eclats[i];
    s.age++;
    const p = Math.min(1, s.age / s.dur);
    if (s.tx !== null) {
      const e = p < 0.25 ? 0 : Math.pow((p - 0.25) / 0.75, 2);
      s.x += s.vx * (1 - e);
      s.y += s.vy * (1 - e);
      s.vy += 0.035 * (1 - e);
      s.x += (s.tx - s.x) * e * 0.35;
      s.y += (s.ty - s.y) * e * 0.35;
    } else {
      s.vy -= 0.024;
      s.vx += (Math.random() - 0.5) * 0.2;
      s.x += s.vx;
      s.y += s.vy;
    }
    s.r += s.vr;
    const al = s.tx !== null ? 1 - Math.max(0, p - 0.85) / 0.15 : 1 - p;
    if (Math.random() < 0.42)
      poussiere.push({
        x: s.x,
        y: s.y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 0.9,
        l: 0.6 * al,
        d: 0.028,
        col: s.tx !== null ? '230,143,168' : '132,216,200',
      });
    cx.save();
    cx.translate(s.x, s.y);
    cx.rotate(s.r);
    cx.globalAlpha = Math.max(0, al);
    cx.fillStyle = s.tx !== null ? '#e68fa8' : '#b7e6dc';
    cx.font = 'italic 300 18px "IBM Plex Sans",sans-serif';
    cx.fillText(s.ch, 0, 0);
    cx.restore();
    if (p >= 1) eclats.splice(i, 1);
  }

  // Faisceaux radio
  cx.globalAlpha = 1;
  cx.font = '300 16px "IBM Plex Sans",sans-serif';
  for (let i = faisceaux.length - 1; i >= 0; i--) {
    const b = faisceaux[i];
    b.t += 1 / 240;
    const g = Math.min(1, b.t * 2.2);
    const fade = b.t > 0.85 ? 1 - (b.t - 0.85) / 0.15 : 1;
    const ex = b.x + (b.tx - b.x) * g;
    const ey = b.y + (b.ty - b.y) * g;
    cx.globalCompositeOperation = 'lighter';
    const lg = cx.createLinearGradient(b.x, b.y, ex, ey);
    lg.addColorStop(0, `rgba(${b.col},${0.42 * fade})`);
    lg.addColorStop(1, `rgba(${b.col},0)`);
    cx.strokeStyle = lg;
    cx.lineWidth = 1.4;
    cx.beginPath();
    cx.moveTo(b.x, b.y);
    cx.lineTo(ex, ey);
    cx.stroke();
    cx.lineWidth = 6;
    cx.globalAlpha = 0.1;
    cx.stroke();
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = 'source-over';
    b.words.forEach((w, j) => {
      const u = b.t * 1.15 - j * 0.08;
      if (u <= 0 || u >= 1) return;
      const x = b.x + (b.tx - b.x) * u;
      const y = b.y + (b.ty - b.y) * u;
      cx.globalAlpha = Math.sin(u * Math.PI) * fade;
      cx.fillStyle = `rgb(${b.col})`;
      cx.fillText(w, x, y);
    });
    cx.globalAlpha = 1;
    if (b.t >= 1) faisceaux.splice(i, 1);
  }
  requestAnimationFrame(image);
}
