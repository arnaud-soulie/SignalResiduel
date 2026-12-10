// jeu/index.html doit correspondre aux sources (sinon : npm run construire).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE } from '../outils/ink-node.js';
import { audioAJour, decorsAJour, fabriquerPage } from '../outils/construire.js';

test('jeu/index.html est à jour (sinon : npm run construire)', async () => {
  const attendu = await fabriquerPage();
  const actuel = fs.readFileSync(path.join(RACINE, 'jeu', 'index.html'), 'utf8');
  assert.ok(actuel === attendu, 'jeu/index.html n’est pas à jour : lancer « npm run construire »');
});

test('la page fabriquée est autonome : pas d’import de module, histoire intégrée', async () => {
  const page = await fabriquerPage();
  assert.doesNotMatch(page, /type="module"/);
  assert.doesNotMatch(page, /<link rel="stylesheet" href="styles\//);
  assert.match(page, /<script type="text\/x-ink" id="histoire">\n[\s\S]*LIST\s+Cles/);
  assert.match(page, /src="lib\/ink-full\.js"/);
  assert.match(page, /integrity="sha384-[A-Za-z0-9+/=]+" crossorigin="anonymous"/, 'fallback CDN protégé par SRI');
});

test('les décors de src/images/ sont recopiés dans jeu/images/ (sinon : npm run construire)', () => {
  assert.ok(decorsAJour(), 'jeu/images/ n’est pas à jour : lancer « npm run construire »');
});

test('les pistes de src/audio/ sont recopiées dans jeu/audio/ (sinon : npm run construire)', () => {
  assert.ok(audioAJour(), 'jeu/audio/ n’est pas à jour : lancer « npm run construire »');
  assert.ok(fs.existsSync(path.join(RACINE, 'jeu', 'audio', 'veille.mp3')), 'jeu/audio/veille.mp3 absent');
  assert.ok(fs.existsSync(path.join(RACINE, 'jeu', 'audio', 'epilogue.mp3')), 'jeu/audio/epilogue.mp3 absent');
});
