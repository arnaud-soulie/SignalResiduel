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
};

http
  .createServer((req, res) => {
    let chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (chemin === '/') {
      res.writeHead(302, { Location: '/src/' });
      return res.end();
    }
    if (chemin.endsWith('/')) chemin += 'index.html';
    const fichier = path.join(RACINE, path.normalize(chemin));
    if (!fichier.startsWith(RACINE + path.sep) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) {
      res.writeHead(404);
      return res.end('Introuvable');
    }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(fichier)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(fichier).pipe(res);
  })
  .listen(PORT, '127.0.0.1', () => {
    console.log(`Jeu (sources)        : http://localhost:${PORT}/src/`);
    console.log(`Jeu (version fabriquée) : http://localhost:${PORT}/jeu/`);
    console.log('Ctrl+C pour arrêter.');
  });
