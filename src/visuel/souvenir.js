// Le souvenir rappelé, dans l'iris de MNÉMÉ (canvas #souvenir) : une image par mot, abîmée selon la vie du mot.
// Frais, le souvenir garde ses vraies couleurs, à peine teintées d'aurore ; en s'usant, il vire aux couleurs
// de l'aurore boréale et se dissout en grains transparents, à travers lesquels on voit l'iris.
// Lit ambiance.souvenir (le mot rappelé : { w, v, alive }) et ambiance.vieMax ; ne connaît pas l'histoire.
// Les images viennent de src/images/souvenirs/ (une par mot, nommée comme lui, sans accent ni majuscule),
// embarquées dans images-souvenirs.js : depuis un fichier ouvert en double-clic, le navigateur interdit
// de lire les pixels d'une image chargée à côté.
import { $ } from '../utilitaires.js';
import { ambiance } from '../etat.js';
import { IMAGES_SOUVENIRS } from './images-souvenirs.js';

const L = 480;
const H = 320;
const calme = matchMedia('(prefers-reduced-motion: reduce)');

/** « Somnifère » → « somnifere » : la clé d'une image. */
const cle = (mot) => String(mot).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const images = {};
for (const [nom, donnees] of Object.entries(IMAGES_SOUVENIRS)) {
  const img = new Image();
  img.src = donnees;
  images[cle(nom)] = img;
}
const pixels = {};

/** Vrai si ce mot a une image de souvenir. */
export const aUnSouvenir = (mot) => cle(mot) in images;

/** Les pixels d'une image (couleurs et luminosité), lus une fois puis gardés ; null si elle n'est pas prête. */
function lire(mot) {
  const k = cle(mot);
  if (pixels[k]) return pixels[k];
  const img = images[k];
  if (!img || !img.complete || !img.naturalWidth) return null;
  const cv = document.createElement('canvas');
  cv.width = L;
  cv.height = H;
  const c = cv.getContext('2d');
  c.drawImage(img, 0, 0, L, H);
  const rgb = c.getImageData(0, 0, L, H).data;
  const lum = new Float32Array(L * H);
  for (let i = 0; i < L * H; i++) lum[i] = (0.299 * rgb[i * 4] + 0.587 * rgb[i * 4 + 1] + 0.114 * rgb[i * 4 + 2]) / 255;
  return (pixels[k] = { rgb, lum });
}

/** La palette de l'aurore : la luminosité (0 à 255) devient une couleur. */
const AURORE = (() => {
  const paliers = ['#050717', '#1d1659', '#7a2a9c', '#1fb5b0', '#7dffc4', '#f4fffb'].map((h) =>
    [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  );
  const table = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const k = (i / 255) * (paliers.length - 1);
    const a = Math.min(paliers.length - 2, Math.floor(k));
    for (let c = 0; c < 3; c++) table[i * 3 + c] = paliers[a][c] + (paliers[a + 1][c] - paliers[a][c]) * (k - a);
  }
  return table;
})();

/** Dessine l'image dans out (RGBA), abîmée selon usure (0 net, 1 perdu) ; t en secondes (reflet, grains). */
function traiter({ rgb, lum }, out, usure, t) {
  const balayage = (t * 60) % (H * 1.6);
  const teinte = 0.3 + usure * 0.7;
  const temps = Math.floor(t * 3);
  for (let y = 0; y < H; y++) {
    const reflet = Math.max(0, 1 - Math.abs(y - H * 1.3 + balayage) / 26) * 0.35;
    const ligne = y % 3 === 0 ? 200 : 255;
    for (let x = 0; x < L; x++) {
      const i = y * L + x;
      const o = i * 4;
      let v = Math.min(1, lum[i] * 1.1 + reflet);
      v = v * (1 - usure * 0.45) + usure * 0.12;
      const k = Math.round(v * 255) * 3;
      for (let c = 0; c < 3; c++) {
        const vrai = Math.min(255, rgb[o + c] * 1.08 + reflet * 255);
        out[o + c] = vrai * (1 - teinte) + AURORE[k + c] * teinte;
      }
      const grain = ((x * 73856093) ^ (y * 19349663) ^ temps) & 1023;
      out[o + 3] = grain / 1023 < usure * 0.85 ? 0 : ligne;
    }
  }
}

let cx = null;
let sortie = null;
let dernier = 0;

/** Lance le dessin du souvenir (une dizaine d'images par seconde suffit). */
export function installerSouvenir() {
  const canvas = $('#souvenir');
  canvas.width = L;
  canvas.height = H;
  cx = canvas.getContext('2d');
  sortie = cx.createImageData(L, H);
  requestAnimationFrame(boucle);
}

function boucle(ms) {
  requestAnimationFrame(boucle);
  if (ms - dernier < 90) return;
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
