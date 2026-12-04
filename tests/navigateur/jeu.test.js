// Essai dans un vrai navigateur : la page s'ouvre, l'histoire se charge, une partie démarre, sans erreur.
// Nécessite Playwright (npm install --no-save playwright && npx playwright install chromium).
// S'il n'est pas installé, l'essai est sauté. Lancer : npm run test:navigateur
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE } from '../../outils/ink-node.js';

let chromium = null;
try {
  ({ chromium } = await import('playwright'));
} catch {
  // Playwright absent
}

const ECRANS = {
  PC: { viewport: { width: 1280, height: 800 } },
  téléphone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};

for (const [nom, options] of Object.entries(ECRANS)) {
  test(`jeu/index.html démarre (${nom})`, { skip: !chromium && 'Playwright n’est pas installé' }, async () => {
    const navigateur = await chromium.launch();
    try {
      const page = await navigateur.newPage(options);
      const erreurs = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      await page.goto(pathToFileURL(path.join(RACINE, 'jeu', 'index.html')).href);
      await page.waitForFunction(() => !document.querySelector('#go').disabled, null, { timeout: 15000 });
      assert.match(await page.textContent('#src'), /version intégrée · \d+ mots/);
      await page.click('#go');
      await page.waitForFunction(() => document.querySelector('#speech').textContent.length > 10, null, {
        timeout: 15000,
      });
      // Avancer quelques répliques
      for (let i = 0; i < 6; i++) {
        await page.click('#speech');
        await page.waitForTimeout(150);
      }
      assert.equal(await page.isVisible('#err'), false, 'message d’erreur affiché');
      assert.deepEqual(erreurs, []);
    } finally {
      await navigateur.close();
    }
  });
}
