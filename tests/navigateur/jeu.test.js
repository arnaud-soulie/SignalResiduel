// Essai dans un vrai navigateur : ouverture plein écran, passage à la console, choix incarné et premier cycle, sans erreur.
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
      // Séquence d'ouverture plein écran : vérifier qu'un tableau s'affiche puis avancer jusqu'à l'iris.
      await page.waitForFunction(() => document.body.dataset.ecran === 'ouverture', null, { timeout: 10000 });
      await page.waitForFunction(() => document.querySelector('#ov-texte').textContent.length > 10, null, {
        timeout: 10000,
      });
      // Avancer deux plans puis passer pour rejoindre la console.
      await page.click('#ouverture');
      await page.waitForTimeout(100);
      await page.click('#ouverture');
      await page.waitForTimeout(200);
      await page.click('#passer-ouverture');
      await page.waitForFunction(
        () => document.body.dataset.ecran === 'jeu' && document.querySelector('#speech').textContent.length > 10,
        null,
        { timeout: 15000 },
      );
      // Avancer jusqu'au choix incarné du prologue et cliquer le premier choix.
      for (let i = 0; i < 6; i++) {
        if ((await page.locator('#choices .ch').count()) > 0) break;
        await page.click('#speech');
        await page.waitForTimeout(150);
      }
      assert.ok((await page.locator('#choices .ch').count()) > 0, 'choix incarné du prologue affiché');
      await page.click('#choices .ch >> nth=0');
      await page.waitForTimeout(200);
      // Continuer jusqu'au premier rappel autour de l'iris (en laissant le temps aux lignes # decode).
      for (let i = 0; i < 12; i++) {
        await page.waitForFunction(
          () =>
            !document.querySelector('#cloud').classList.contains('locked') ||
            document.querySelector('#next').classList.contains('on'),
          null,
          { timeout: 10000 },
        );
        if (await page.evaluate(() => !document.querySelector('#cloud').classList.contains('locked'))) break;
        await page.click('#speech');
      }
      assert.ok((await page.locator('#cloud .w').count()) >= 6, 'mots affichés autour de l’iris au cycle 1');
      assert.equal(await page.isVisible('#err'), false, 'message d’erreur affiché');
      assert.deepEqual(erreurs, []);
    } finally {
      await navigateur.close();
    }
  });
}
