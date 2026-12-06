// Le souvenir rappelé, dans l'iris de MNÉMÉ (canvas #souvenir) : une image par mot, recadrée en 1:1
// sans déformation, puis usée en douceur selon la vie du mot (grain argentique fin, vignettage givré
// et désaturation froide progressive, sans scanlines dures).
// Lit ambiance.souvenir (le mot rappelé : { w, v, alive }) et ambiance.vieMax ; ne connaît pas l'histoire.
import { $ } from '../utilitaires.js';
import { ambiance } from '../etat.js';
import { IMAGES_SOUVENIRS } from './images-souvenirs.js';

const TAILLE = 320;
const calme = matchMedia('(prefers-reduced-motion: reduce)');

/** « Somnifère » → « somnifere » : la clé d'une image. */
const cle = (mot) =>
  String(mot)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const images = {};
for (const [nom, donnees] of Object.entries(IMAGES_SOUVENIRS)) {
  const img = new Image();
  img.src = donnees;
  images[cle(nom)] = img;
}
const pixels = {};

/** Distance normalisée au centre (0 au centre, 1 au bord du disque) : calculée une fois pour le vignettage givré. */
const RAYON = (() => {
  const table = new Float32Array(TAILLE * TAILLE);
  const demi = TAILLE / 2;
  for (let y = 0; y < TAILLE; y++) {
    const dy = (y + 0.5 - demi) / demi;
    for (let x = 0; x < TAILLE; x++) {
      const dx = (x + 0.5 - demi) / demi;
      table[y * TAILLE + x] = Math.min(1.25, Math.hypot(dx, dy));
    }
  }
  return table;
})();

/** Vrai si ce mot a une image de souvenir. */
export const aUnSouvenir = (mot) => cle(mot) in images;

/** Les pixels carrés (recadrage centré 1:1) d'une image, lus une fois puis gardés ; null si pas prête. */
function lire(mot) {
  const k = cle(mot);
  if (pixels[k]) return pixels[k];
  const img = images[k];
  if (!img || !img.complete || !img.naturalWidth) return null;
  const cv = document.createElement('canvas');
  cv.width = TAILLE;
  cv.height = TAILLE;
  const c = cv.getContext('2d');
  const cote = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - cote) / 2;
  const sy = (img.naturalHeight - cote) / 2;
  c.drawImage(img, sx, sy, cote, cote, 0, 0, TAILLE, TAILLE);
  const rgb = c.getImageData(0, 0, TAILLE, TAILLE).data;
  const lum = new Float32Array(TAILLE * TAILLE);
  for (let i = 0; i < TAILLE * TAILLE; i++)
    lum[i] = (0.299 * rgb[i * 4] + 0.587 * rgb[i * 4 + 1] + 0.114 * rgb[i * 4 + 2]) / 255;
  return (pixels[k] = { rgb, lum });
}

/**
 * Dessine l'image dans out (RGBA), avec une usure photographique froide selon usure (0 frais, 1 perdu) :
 * léger vignettage optique, désaturation vers le bleu ardoise/givre, grain argentique subtil et voile qui gagne le bord.
 */
function traiter({ rgb, lum }, out, usure, t) {
  const desat = 0.08 + usure * 0.72;
  const ampGrain = 6 + usure * 22;
  const voile = usure * 0.32;
  const temps = Math.floor(t * 4);
  const onde = 0.5 + 0.5 * Math.sin(t * 0.9);
  for (let y = 0; y < TAILLE; y++) {
    for (let x = 0; x < TAILLE; x++) {
      const i = y * TAILLE + x;
      const o = i * 4;
      const dist = RAYON[i];
      // Vignettage optique sobre, qui se resserre doucement quand le souvenir s'use
      const vig = Math.max(0.18, 1 - Math.pow(dist, 2.2) * (0.34 + usure * 0.34));
      // Grain argentique fin (hash rapide déterministe par image)
      const h = (((x * 374761393) ^ (y * 668265263) ^ (temps * 1274126177)) >>> 0) & 255;
      const grain = (h / 255 - 0.5) * ampGrain;
      // Teinte froide de repli (ardoise polaire → givre pâle)
      const l = lum[i] * (1 - usure * 0.25) + usure * 0.08;
      const frR = (18 + l * 168) * (1 - voile) + 172 * voile;
      const frG = (28 + l * 188) * (1 - voile) + 198 * voile;
      const frB = (42 + l * 204) * (1 - voile) + 216 * voile;

      const r = (rgb[o] * (1 - desat) + frR * desat) * vig + grain;
      const g = (rgb[o + 1] * (1 - desat) + frG * desat) * vig + grain;
      const b = (rgb[o + 2] * (1 - desat) + frB * desat) * vig + grain;

      out[o] = r < 0 ? 0 : r > 255 ? 255 : r;
      out[o + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      out[o + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
      // Légère transparence sur le bord quand le souvenir s'efface, laissant deviner l'optique derrière
      const bord = Math.max(0, dist - (0.86 - usure * 0.36));
      const alpha = 255 * Math.max(0.22, 1 - usure * 0.32 - bord * (0.45 + usure * 0.9) - usure * 0.06 * onde);
      out[o + 3] = alpha < 0 ? 0 : alpha > 255 ? 255 : alpha;
    }
  }
}

let cx = null;
let sortie = null;
let dernier = 0;

/** Lance le dessin du souvenir (une dizaine d'images par seconde suffit). */
export function installerSouvenir() {
  const canvas = $('#souvenir');
  canvas.width = TAILLE;
  canvas.height = TAILLE;
  cx = canvas.getContext('2d');
  sortie = cx.createImageData(TAILLE, TAILLE);
  requestAnimationFrame(boucle);
}

function boucle(ms) {
  requestAnimationFrame(boucle);
  if (ms - dernier < 110) return;
  dernier = ms;
  const canvas = cx.canvas;
  const mot = ambiance.souvenir;
  const p = mot && lire(mot.w);
  canvas.classList.toggle('on', !!p);
  if (!p) return;
  const vie = mot.alive ? Math.min(mot.v, ambiance.vieMax) : 0;
  traiter(p, sortie.data, 1 - vie / ambiance.vieMax, calme.matches ? 0 : ms / 1000);
  cx.putImageData(sortie, 0, 0);
}
