// Petit serveur local pour travailler sur le jeu sans rien fabriquer.
// Usage : npm run dev   (puis ouvrir l'adresse affichée ; Ctrl+C pour arrêter)
//   http://localhost:8000/src/  → le jeu à partir des sources : il suffit de recharger la page après une modification
//                                 du code, des styles ou de histoire/signal-residuel.ink.
//   http://localhost:8000/jeu/  → la version fabriquée (jeu/index.html).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { RACINE } from './ink-node.js';

const PORT = +process.env.PORT || 8000;
const RACINE_REELLE = fs.realpathSync(RACINE);
const DOSSIERS_AUTORISES = ['src', 'jeu', 'histoire'].map((d) => path.join(RACINE_REELLE, d));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.ink': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
};

function estDansDossierAutorise(cheminReel) {
  return DOSSIERS_AUTORISES.some((dossier) => cheminReel.startsWith(dossier + path.sep));
}

http
  .createServer((req, res) => {
    let chemin;
    try {
      chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      res.writeHead(400);
      return res.end('Requête invalide');
    }
    if (chemin === '/') {
      res.writeHead(302, { Location: '/src/' });
      return res.end();
    }
    if (chemin.endsWith('/')) chemin += 'index.html';
    const cible = path.join(RACINE_REELLE, path.normalize(chemin));
    let fichier;
    try {
      fichier = fs.realpathSync(cible);
    } catch {
      res.writeHead(404);
      return res.end('Introuvable');
    }
    if (!estDansDossierAutorise(fichier) || fs.statSync(fichier).isDirectory()) {
      res.writeHead(404);
      return res.end('Introuvable');
    }
    const type = TYPES[path.extname(fichier).toLowerCase()] || 'application/octet-stream';
    const taille = fs.statSync(fichier).size;
    const plage = req.headers.range;
    if (plage) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(plage);
      if (m && (m[1] || m[2])) {
        let debut;
        let fin;
        if (!m[1]) {
          // Suffix range : les N derniers octets (RFC 9110)
          const suffixe = parseInt(m[2], 10);
          debut = Math.max(0, taille - suffixe);
          fin = taille - 1;
        } else {
          debut = parseInt(m[1], 10);
          fin = m[2] ? Math.min(parseInt(m[2], 10), taille - 1) : taille - 1;
        }
        if (debut <= fin && debut < taille) {
          res.writeHead(206, {
            'Content-Type': type,
            'Content-Range': `bytes ${debut}-${fin}/${taille}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': fin - debut + 1,
            'Cache-Control': 'no-store',
          });
          return fs.createReadStream(fichier, { start: debut, end: fin }).pipe(res);
        }
        res.writeHead(416, { 'Content-Range': `bytes */${taille}` });
        return res.end();
      }
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      'Content-Length': taille,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(fichier).pipe(res);
  })
  .listen(PORT, '127.0.0.1', () => {
    console.log(`Jeu (sources)        : http://localhost:${PORT}/src/`);
    console.log(`Jeu (version fabriquée) : http://localhost:${PORT}/jeu/`);
    console.log('Ctrl+C pour arrêter.');
  });
