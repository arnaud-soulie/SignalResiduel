// La couche d'effets (canvas 2D #fx, au-dessus du jeu) : MNÉMÉ en nuage de lumière, étincelles,
// éclats des mots morts, faisceaux. Contient aussi la boucle d'animation, qui dessine le fond à chaque image.
import { $ } from '../utilitaires.js';
import { ambiance } from '../etat.js';
import { dessinerFond, initialiserFond, redimensionnerFond } from './fond.js';

let cx, largeur, hauteur, dpr, gdpr;
const particules = [];
const eclats = [];
const poussiere = [];
const faisceaux = [];
// Valeurs lissées (elles suivent ambiance.soi et ambiance.energie en douceur).
let soiLisse = 1;
let energieLisse = 1;

function redimensionner() {
  const fx = $('#fx');
  dpr = Math.min(2, devicePixelRatio || 1);
  gdpr = Math.min(1.5, devicePixelRatio || 1);
  largeur = innerWidth;
  hauteur = innerHeight;
  fx.width = largeur * dpr;
  fx.height = hauteur * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  redimensionnerFond(largeur, hauteur, gdpr);
}

/** Lance le fond et la boucle d'animation. */
export function installerVisuel() {
  initialiserFond();
  cx = $('#fx').getContext('2d');
  new ResizeObserver(redimensionner).observe(document.body);
  redimensionner();
  for (let i = 0; i < 520; i++)
    particules.push({
      a: Math.random() * 6.283,
      r: Math.pow(Math.random(), 0.55),
      s: (0.2 + Math.random() * 0.6) * (Math.random() < 0.5 ? -1 : 1),
      z: Math.random(),
      k: Math.random(),
      e: Math.random() * 6.283,
    });
  requestAnimationFrame(image);
}

/** Nouvelle partie : MNÉMÉ redevient entière tout de suite. */
export function reinitialiserVisuel() {
  soiLisse = 1;
}

/** Centre et rayon du nuage de MNÉMÉ, au-dessus de sa parole. */
export function centreDuCoeur() {
  const r = $('#core').getBoundingClientRect();
  return {
    x: r.left + r.width / 2,
    y: r.top + Math.max(64, r.height * 0.34),
    R: Math.min(r.width * 0.4, Math.max(56, r.height * 0.32), 170),
  };
}

/** Une étincelle en (x, y). couleur : 'r,g,b'. */
export function etincelle(x, y, couleur) {
  const a = Math.random() * 6.283;
  const v = 0.6 + Math.random() * 2.2;
  poussiere.push({
    x,
    y,
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v,
    l: 1,
    d: 0.02 + Math.random() * 0.02,
    col: couleur,
  });
}

/** n étincelles au centre d'un élément de la page. */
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
    const x = rect.left + 14 + (rect.width - 28) * (n > 1 ? i / (n - 1) : 0.5);
    const y = rect.top + rect.height / 2;
    const t = cibles[i % Math.max(1, cibles.length)];
    const tr = t ? t.getBoundingClientRect() : null;
    eclats.push({
      ch,
      x,
      y,
      vx: (Math.random() - 0.5) * 2,
      vy: -1 - Math.random() * 2,
      tx: tr ? tr.left + tr.width / 2 : null,
      ty: tr ? tr.top + tr.height / 2 : null,
      l: 1,
      r: 0,
      vr: (Math.random() - 0.5) * 0.2,
      age: 0,
      dur: 70 + Math.random() * 30,
    });
  });
}

/** Un faisceau par liste de mots, répartis en éventail vers le haut de l'écran. */
export function lancerFaisceaux(listes) {
  const c = centreDuCoeur();
  const n = listes.length;
  const couleurs = ['255,207,138', '159,231,245', '240,170,150', '200,190,255'];
  listes.forEach((words, i) =>
    faisceaux.push({
      x: c.x,
      y: c.y,
      tx: innerWidth * (n < 2 ? 0.5 : 0.92 - (0.84 * i) / (n - 1)),
      ty: -20,
      t: 0,
      words,
      col: couleurs[i % couleurs.length],
    }),
  );
}

function image(ms) {
  const t = ms / 1000;
  ambiance.eclat *= 0.985;
  soiLisse += (ambiance.soi - soiLisse) * 0.02;
  energieLisse += (ambiance.energie - energieLisse) * 0.01;
  dessinerFond({
    t,
    tempete: ambiance.tempete,
    eclat: ambiance.eclat,
    energie: energieLisse,
    glace: ambiance.decor === 'glace',
    largeur,
    hauteur,
    densite: gdpr,
  });

  cx.clearRect(0, 0, largeur, hauteur);
  const C = centreDuCoeur();
  const jit = Math.min(ambiance.tempete, 1.2);
  const parle = ambiance.parle;
  cx.globalCompositeOperation = 'lighter';

  // Halo de MNÉMÉ
  const hg = cx.createRadialGradient(C.x, C.y, 0, C.x, C.y, C.R * 1.3);
  hg.addColorStop(0, `rgba(255,200,130,${(0.22 * soiLisse + (parle ? 0.08 : 0)) * (0.4 + 0.6 * energieLisse)})`);
  hg.addColorStop(1, 'rgba(255,200,130,0)');
  cx.fillStyle = hg;
  cx.fillRect(C.x - C.R * 1.4, C.y - C.R * 1.4, C.R * 2.8, C.R * 2.8);

  // MNÉMÉ : un nuage de particules ; moins il reste de souvenirs, moins il y en a.
  const N = Math.round(particules.length * soiLisse);
  const amp = 1 + (parle ? 0.08 * Math.sin(t * 16) : 0);
  for (let i = 0; i < N; i++) {
    const p = particules[i];
    p.a += p.s * 0.003 * (1 + jit * 0.6);
    const tw = Math.sin(t * 1.1 + p.k * 9) * 0.08;
    const rr = C.R * p.r * amp * (1 + tw);
    let x = C.x + Math.cos(p.a) * rr;
    let y = C.y + Math.sin(p.a) * rr * 0.58 + Math.sin(t * 0.8 + p.e) * 5 * p.r;
    if (p.k < jit * 0.18) {
      x += (Math.random() - 0.5) * 14 * jit;
      y += (Math.random() - 0.5) * 4 * jit;
    }
    const al =
      Math.min(1, (0.3 + 0.85 * (1 - p.r)) * (0.6 + 0.4 * Math.sin(t * 2.3 + p.e))) * (0.35 + 0.65 * energieLisse);
    cx.fillStyle =
      p.k < jit * 0.08 ? `rgba(194,85,63,${al})` : `rgba(255,${(200 + p.z * 40) | 0},${(140 + p.z * 80) | 0},${al})`;
    const s = 0.9 + p.z * 1.8;
    cx.fillRect(x, y, s, s);
  }

  // Étincelles
  for (let i = poussiere.length - 1; i >= 0; i--) {
    const d = poussiere[i];
    d.x += d.vx;
    d.y += d.vy;
    d.vx *= 0.97;
    d.vy *= 0.97;
    d.l -= d.d;
    if (d.l <= 0) {
      poussiere.splice(i, 1);
      continue;
    }
    cx.fillStyle = `rgba(${d.col},${d.l})`;
    cx.fillRect(d.x, d.y, 1.6, 1.6);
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
      s.vy += 0.04 * (1 - e);
      s.x += (s.tx - s.x) * e * 0.35;
      s.y += (s.ty - s.y) * e * 0.35;
    } else {
      s.vy -= 0.03;
      s.vx += (Math.random() - 0.5) * 0.25;
      s.x += s.vx;
      s.y += s.vy;
    }
    s.r += s.vr;
    const al = s.tx !== null ? 1 - Math.max(0, p - 0.85) / 0.15 : 1 - p;
    if (Math.random() < 0.5)
      poussiere.push({
        x: s.x,
        y: s.y,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        l: 0.7 * al,
        d: 0.03,
        col: s.tx !== null ? '194,85,63' : '255,207,138',
      });
    cx.save();
    cx.translate(s.x, s.y);
    cx.rotate(s.r);
    cx.globalAlpha = Math.max(0, al);
    cx.fillStyle = s.tx !== null ? '#e0745c' : '#ffd9a0';
    cx.font = '500 20px "Cormorant Garamond",serif';
    cx.fillText(s.ch, 0, 0);
    cx.restore();
    if (p >= 1) eclats.splice(i, 1);
  }

  // Faisceaux
  cx.globalAlpha = 1;
  cx.font = '500 18px "Cormorant Garamond",serif';
  for (let i = faisceaux.length - 1; i >= 0; i--) {
    const b = faisceaux[i];
    b.t += 1 / 240;
    const g = Math.min(1, b.t * 2.2);
    const fade = b.t > 0.85 ? 1 - (b.t - 0.85) / 0.15 : 1;
    const ex = b.x + (b.tx - b.x) * g;
    const ey = b.y + (b.ty - b.y) * g;
    cx.globalCompositeOperation = 'lighter';
    const lg = cx.createLinearGradient(b.x, b.y, ex, ey);
    lg.addColorStop(0, `rgba(${b.col},${0.55 * fade})`);
    lg.addColorStop(1, `rgba(${b.col},0)`);
    cx.strokeStyle = lg;
    cx.lineWidth = 2;
    cx.beginPath();
    cx.moveTo(b.x, b.y);
    cx.lineTo(ex, ey);
    cx.stroke();
    cx.lineWidth = 10;
    cx.globalAlpha = 0.15;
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
