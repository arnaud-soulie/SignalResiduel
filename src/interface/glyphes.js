// Les glyphes « terriens » : chaque lettre a un dessin inventé, toujours le même (généré à partir de la lettre).
// Servent au message de la Terre pas encore décodé et aux mots corrompus.

const cache = {};

/** Le glyphe d'une lettre (HTML : un petit SVG), ou null pour un caractère qui n'est pas une lettre. */
export function glyphe(ch) {
  const b = ch.normalize('NFD')[0].toLowerCase();
  if (!/[a-z]/.test(b)) return null;
  const accent = ch !== b && ch.toLowerCase() !== b;
  const cle = b + (accent ? '+' : '');
  if (cache[cle]) return cache[cle];
  // Générateur pseudo-aléatoire initialisé par la lettre : même lettre, même dessin.
  let s = b.charCodeAt(0) * 9301 + 49297 + (accent ? 77 : 0);
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const P = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) P.push([1 + x * 2, 1.2 + y * 2.55]);
  let d = '';
  let cur = Math.floor(R() * 12);
  const n = 2 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) {
    const a = P[cur];
    let suivant;
    do {
      suivant = Math.floor(R() * 12);
    } while (suivant === cur);
    const c = P[suivant];
    d +=
      R() < 0.35
        ? `M${a[0]} ${a[1]}Q${(a[0] + c[0]) / 2 + (R() - 0.5) * 3} ${(a[1] + c[1]) / 2} ${c[0]} ${c[1]}`
        : `M${a[0]} ${a[1]}L${c[0]} ${c[1]}`;
    cur = R() < 0.6 ? suivant : Math.floor(R() * 12);
  }
  if (R() < 0.4 || accent) {
    const p = P[Math.floor(R() * 12)];
    d += `M${p[0]} ${p[1] - 0.6}v.1`;
  }
  return (cache[cle] = `<span class="gc"><svg viewBox="0 0 6 10"><path d="${d}"/></svg></span>`);
}

/** Un mot entier en glyphes (HTML). */
export const motEnGlyphes = (w) => [...w].map((c) => glyphe(c) || c).join('');

/** Un mot partiellement corrompu en glyphes (HTML) : garde assez de lettres pour rester devinable. */
export function motAbime(w, fraction = 0.5) {
  const chars = [...w];
  const k = Math.max(1, Math.floor(chars.length * fraction));
  let s = chars.length * 31 + 7;
  const abimees = new Set();
  while (abimees.size < k && abimees.size < chars.length) {
    s = (s * 9301 + 49297) % 233280;
    abimees.add(s % chars.length);
  }
  return chars.map((c, i) => (abimees.has(i) ? glyphe(c) || c : c)).join('');
}
