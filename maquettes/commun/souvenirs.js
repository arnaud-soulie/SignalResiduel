// Maquettes : les images de souvenirs, dessinées en code (en attendant de vraies illustrations),
// et trois façons de les abîmer selon la vie du mot (3 = net, 0 = perdu).
// Script classique (pas de module) pour que la page s'ouvre en double-cliquant.
(function () {
  const L = 480;
  const H = 320;
  const cache = {};

  function hasard(graine) {
    let s = graine >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // --- Les scènes, en niveaux de gris (la couleur vient du traitement) ---
  const scenes = {
    sas(c) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a1a1a');
      g.addColorStop(1, '#050505');
      c.fillStyle = g;
      c.fillRect(0, 0, L, H);
      const fx = 250, fy = 150;
      // couloir en perspective
      c.strokeStyle = '#3a3a3a';
      c.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const x0 = t * L, y0 = H;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(fx + (x0 - fx) * 0.18, fy + (y0 - fy) * 0.18); c.stroke();
        c.beginPath(); c.moveTo(x0, 0); c.lineTo(fx + (x0 - fx) * 0.18, fy - fy * 0.18); c.stroke();
      }
      for (let k = 1; k < 6; k++) {
        const s = Math.pow(0.62, k);
        c.strokeStyle = `rgba(120,120,120,${0.5 * s + 0.1})`;
        c.strokeRect(fx - fx * s, fy - fy * s, L * s, H * s);
      }
      // la porte du sas, éclairée de dos
      const lum = c.createRadialGradient(fx, fy, 4, fx, fy, 70);
      lum.addColorStop(0, '#f4f4f4');
      lum.addColorStop(1, 'rgba(200,200,200,0)');
      c.fillStyle = lum;
      c.fillRect(fx - 80, fy - 80, 160, 160);
      c.fillStyle = '#0b0b0b';
      c.beginPath(); c.roundRect(fx - 26, fy - 38, 52, 76, 14); c.fill();
      c.fillStyle = '#d8d8d8';
      c.beginPath(); c.arc(fx, fy - 6, 11, 0, 7); c.fill();
      c.fillStyle = '#0b0b0b';
      c.beginPath(); c.arc(fx, fy - 6, 7, 0, 7); c.fill();
      // une silhouette à deux mètres de la porte
      c.fillStyle = '#000';
      c.beginPath(); c.ellipse(fx + 58, fy + 8, 7, 8, 0, 0, 7); c.fill();
      c.beginPath(); c.roundRect(fx + 48, fy + 16, 20, 42, 6); c.fill();
      // voyant d'alarme
      const al = c.createRadialGradient(70, 60, 2, 70, 60, 60);
      al.addColorStop(0, '#bdbdbd');
      al.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = al;
      c.fillRect(0, 0, 160, 140);
    },
    cuve(c) {
      c.fillStyle = '#121212';
      c.fillRect(0, 0, L, H);
      // tôles de coque
      c.strokeStyle = '#2b2b2b';
      c.lineWidth = 3;
      for (let x = -40; x < L; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, H); c.stroke(); }
      for (let y = 30; y < H; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(L, y + 12); c.stroke(); }
      // le corps de la cuve
      const g = c.createLinearGradient(0, 90, 0, 250);
      g.addColorStop(0, '#2a2a2a');
      g.addColorStop(0.3, '#b9b9b9');
      g.addColorStop(0.55, '#e6e6e6');
      g.addColorStop(1, '#1c1c1c');
      c.fillStyle = g;
      c.beginPath(); c.roundRect(60, 92, 360, 156, 78); c.fill();
      // soudure
      c.strokeStyle = '#3c3c3c';
      c.lineWidth = 5;
      c.beginPath(); c.moveTo(250, 94); c.lineTo(254, 246); c.stroke();
      // la fente
      c.strokeStyle = '#000';
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(252, 130); c.lineTo(262, 150); c.lineTo(249, 168); c.lineTo(266, 192); c.stroke();
      // ammoniac qui fuit
      const r = hasard(7);
      for (let i = 0; i < 140; i++) {
        const a = -0.6 + r() * 1.2, d = r() * 150;
        c.fillStyle = `rgba(255,255,255,${0.12 * (1 - d / 150)})`;
        c.beginPath(); c.arc(262 + Math.cos(a) * d, 165 + Math.sin(a) * d * 0.7, 4 + r() * 12, 0, 7); c.fill();
      }
      // manomètre
      c.fillStyle = '#d0d0d0';
      c.beginPath(); c.arc(118, 70, 26, 0, 7); c.fill();
      c.strokeStyle = '#111'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(118, 70); c.lineTo(102, 58); c.stroke();
    },
    portrait(c, graine) {
      const g = c.createRadialGradient(L * 0.62, H * 0.35, 10, L * 0.62, H * 0.35, 260);
      g.addColorStop(0, '#5a5a5a');
      g.addColorStop(1, '#070707');
      c.fillStyle = g;
      c.fillRect(0, 0, L, H);
      const x = graine ? 250 : 220;
      // épaules et combinaison
      c.fillStyle = '#161616';
      c.beginPath(); c.moveTo(x - 150, H); c.quadraticCurveTo(x - 120, 205, x, 200); c.quadraticCurveTo(x + 120, 205, x + 150, H); c.fill();
      c.strokeStyle = '#4a4a4a'; c.lineWidth = 6;
      c.beginPath(); c.ellipse(x, 214, 70, 18, 0, 0, Math.PI); c.stroke();
      // cou et tête
      c.fillStyle = '#202020';
      c.fillRect(x - 22, 160, 44, 50);
      c.beginPath(); c.ellipse(x, 125, 52, 64, 0, 0, 7); c.fill();
      // lumière rasante sur un côté du visage
      const side = graine ? -1 : 1;
      const rim = c.createLinearGradient(x + side * 55, 0, x, 0);
      rim.addColorStop(0, 'rgba(235,235,235,0.95)');
      rim.addColorStop(0.35, 'rgba(120,120,120,0.25)');
      rim.addColorStop(1, 'rgba(0,0,0,0)');
      c.save();
      c.beginPath(); c.ellipse(x, 125, 52, 64, 0, 0, 7); c.clip();
      c.fillStyle = rim; c.fillRect(x - 60, 55, 120, 140);
      c.restore();
      // cheveux
      c.fillStyle = '#0d0d0d';
      c.beginPath(); c.ellipse(x - side * 6, 84, 56, 30, side * 0.2, Math.PI, 0); c.fill();
    },
  };
  scenes.iakov = (c) => scenes.portrait(c, 0);
  scenes.aube = (c) => scenes.portrait(c, 1);

  // Illustrations générées (commun/images-souvenirs.js, images intégrées en data: pour que le canvas puisse
  // les lire même ouvert en double-clic). Tant qu'une image n'est pas chargée, on dessine la scène en code.
  const illustrations = {};
  for (const [nom, url] of Object.entries(window.IMAGES_SOUVENIRS || {})) {
    const img = new Image();
    img.src = url;
    illustrations[nom] = img;
  }

  function source(nom) {
    if (cache[nom]) return cache[nom];
    const cv = document.createElement('canvas');
    cv.width = L;
    cv.height = H;
    const c = cv.getContext('2d');
    const img = illustrations[nom];
    const prete = img && img.complete && img.naturalWidth > 0;
    if (prete) c.drawImage(img, 0, 0, L, H);
    else (scenes[nom] || scenes.sas)(c);
    const d = c.getImageData(0, 0, L, H).data;
    const lum = new Float32Array(L * H);
    for (let i = 0; i < L * H; i++) lum[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
    lum.rgb = d; // couleurs d'origine, pour les traitements qui les gardent
    if (prete || !img) cache[nom] = lum;
    return lum;
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // Palette en dégradé : la luminosité (0 à 1) devient une couleur, par interpolation entre des paliers.
  function degrade(hexs) {
    const p = hexs.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    const table = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const k = (i / 255) * (p.length - 1);
      const a = Math.min(p.length - 2, Math.floor(k));
      const f = k - a;
      for (let c = 0; c < 3; c++) table[i * 3 + c] = p[a][c] + (p[a + 1][c] - p[a][c]) * f;
    }
    return table;
  }
  const REVEIL = degrade(['#0b0c2a', '#2c1766', '#c22d8f', '#ff7a4d', '#ffc95c', '#fff6dc']);
  const AURORE = degrade(['#050717', '#1d1659', '#7a2a9c', '#1fb5b0', '#7dffc4', '#f4fffb']);

  // --- Les traitements ---
  // usure : 0 (net) à 1 (perdu). t : temps, pour le scintillement.
  const traitements = {
    // Moniteur ambre : niveaux quantifiés, lignes de balayage, déchirures horizontales, lignes perdues.
    console(lum, out, usure, t) {
      const r = hasard(Math.floor(t * 6) + 1);
      const decal = new Int16Array(H);
      const perdue = new Uint8Array(H);
      for (let y = 0; y < H; y++) {
        if (r() < usure * 0.25) decal[y] = Math.round((r() - 0.5) * 60 * usure);
        if (r() < usure * usure * 0.7) perdue[y] = 1;
      }
      for (let y = 0; y < H; y++) {
        const ligne = y % 3 === 0 ? 0.45 : 1;
        for (let x = 0; x < L; x++) {
          const sx = Math.min(L - 1, Math.max(0, x + decal[y]));
          let v = perdue[y] ? r() * 0.15 : lum[y * L + sx];
          v = Math.round(v * 5) / 5;
          v = Math.min(1, v * 1.25) * (1 - usure * 0.4) * ligne;
          const o = (y * L + x) * 4;
          out[o] = 255 * v;
          out[o + 1] = 176 * v;
          out[o + 2] = 70 * v;
          out[o + 3] = 255;
        }
      }
    },
    // Console réveillée : trichromie indigo, magenta, ambre. En s'usant, les trois couches de couleur
    // se décalent (aberration chromatique), des bandes glissent et des lignes tombent en bruit cyan.
    reveil(lum, out, usure, t) {
      const r = hasard(Math.floor(t * 5) + 3);
      const ecart = Math.round(1 + usure * 14);
      const decal = new Int16Array(H);
      const perdue = new Uint8Array(H);
      let bande = 0;
      for (let y = 0; y < H; y++) {
        if (bande <= 0 && r() < usure * 0.05) bande = 4 + Math.floor(r() * 22);
        if (bande > 0) {
          decal[y] = Math.round((r() < 0.5 ? -1 : 1) * usure * 40);
          bande--;
        }
        if (r() < usure * usure * 0.35) perdue[y] = 1;
      }
      const lit = (x, y) => Math.round(lum[y * L + Math.min(L - 1, Math.max(0, x))] * 255);
      for (let y = 0; y < H; y++) {
        const ligne = y % 2 ? 0.82 : 1;
        for (let x = 0; x < L; x++) {
          const o = (y * L + x) * 4;
          if (perdue[y]) {
            const n = r();
            out[o] = 20 * n;
            out[o + 1] = 200 * n;
            out[o + 2] = 220 * n;
            out[o + 3] = 255;
            continue;
          }
          const sx = x + decal[y];
          out[o] = REVEIL[lit(sx - ecart, y) * 3] * ligne;
          out[o + 1] = REVEIL[lit(sx, y) * 3 + 1] * ligne;
          out[o + 2] = REVEIL[lit(sx + ecart, y) * 3 + 2] * ligne;
          out[o + 3] = 255;
        }
      }
    },
    // Aurore : hologramme avec un reflet qui remonte. Frais, le souvenir garde ses vraies couleurs,
    // à peine teintées ; en s'usant, il vire aux couleurs de l'aurore boréale et se dissout en grains
    // transparents (on voit l'iris de MNÉMÉ à travers).
    aurore(lum, out, usure, t) {
      const rgb = lum.rgb;
      const teinte = 0.3 + usure * 0.7;
      const balayage = (t * 60) % (H * 1.6);
      for (let y = 0; y < H; y++) {
        const reflet = Math.max(0, 1 - Math.abs(y - H * 1.3 + balayage) / 26) * 0.35;
        for (let x = 0; x < L; x++) {
          const i = y * L + x;
          let v = Math.min(1, lum[i] * 1.1 + reflet);
          v = v * (1 - usure * 0.45) + usure * 0.12;
          const k = Math.round(v * 255) * 3;
          const bruit = ((x * 73856093) ^ (y * 19349663) ^ Math.floor(t * 3)) & 1023;
          const o = i * 4;
          for (let c = 0; c < 3; c++) {
            const vrai = Math.min(255, rgb[o + c] * 1.08 + reflet * 255);
            out[o + c] = vrai * (1 - teinte) + AURORE[k + c] * teinte;
          }
          out[o + 3] = bruit / 1023 < usure * 0.85 ? 0 : y % 3 === 0 ? 200 : 255;
        }
      }
    },
    // Givre : l'image se surexpose et blanchit ; des plaques de givre l'effacent.
    givre(lum, out, usure) {
      const r = hasard(3);
      const plaques = [];
      for (let i = 0; i < 18; i++) plaques.push([r() * L, r() * H, 14 + r() * 60]);
      const taille = 1 + Math.floor(usure * 5);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < L; x++) {
          const bx = x - (x % taille), by = y - (y % taille);
          let v = lum[by * L + bx];
          v = 0.32 + v * 0.68;
          let gel = 0;
          for (const [px, py, pr] of plaques) {
            const d = Math.hypot(x - px, y - py) / pr;
            if (d < 1) gel = Math.max(gel, 1 - d);
          }
          const blanc = Math.min(1, usure * 0.75 + gel * usure * 1.2);
          v = v + (1 - v) * blanc;
          const o = (y * L + x) * 4;
          out[o] = 236 * v + 12;
          out[o + 1] = 242 * v + 10;
          out[o + 2] = 244 * v + 10;
          out[o + 3] = 255;
        }
      }
    },
    // Tirage photocopié : trame (dithering), l'encre pâlit et des rectangles disparaissent.
    dossier(lum, out, usure) {
      const r = hasard(11);
      const trous = [];
      const n = Math.floor(usure * usure * 22);
      for (let i = 0; i < n; i++) trous.push([r() * L, r() * H, 20 + r() * 110, 6 + r() * 26]);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < L; x++) {
          let v = lum[y * L + x];
          v = v + usure * 0.6 * (1 - v);
          const seuil = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
          let encre = v < seuil ? 1 : 0;
          for (const [tx, ty, tw, th] of trous) if (x > tx && x < tx + tw && y > ty && y < ty + th) encre = 0;
          const o = (y * L + x) * 4;
          out[o] = encre ? 28 : 214;
          out[o + 1] = encre ? 34 : 219;
          out[o + 2] = encre ? 52 : 207;
          out[o + 3] = 255;
        }
      }
    },
  };

  /** Dessine le souvenir `nom` dans le canvas, abîmé selon `vie` (0 à 3), avec le traitement `style`. */
  function dessinerSouvenir(canvas, nom, vie, style, t) {
    canvas.width = L;
    canvas.height = H;
    const c = canvas.getContext('2d');
    const img = c.createImageData(L, H);
    const usure = Math.max(0, Math.min(1, 1 - vie / 3));
    traitements[style](source(nom), img.data, usure, t || 0);
    c.putImageData(img, 0, 0);
  }

  window.Souvenirs = { dessiner: dessinerSouvenir, largeur: L, hauteur: H };
})();
