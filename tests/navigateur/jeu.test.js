// Essai dans un vrai navigateur : ouverture plein écran, passage à la console, choix incarné,
// cycle 1, volets Rapport et Journal, détection de synergie et décharge du condensateur, sans erreur.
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
  test(
    `jeu/index.html parcourt ouverture, volets, synergie et condensateur (${nom})`,
    { skip: !chromium && 'Playwright n’est pas installé' },
    async () => {
      const navigateur = await chromium.launch();
      try {
        const page = await navigateur.newPage(options);
        const erreurs = [];
        page.on('pageerror', (e) => erreurs.push(e.message));
        await page.goto(pathToFileURL(path.join(RACINE, 'jeu', 'index.html')).href);
        await page.waitForFunction(() => !document.querySelector('#go').disabled, null, { timeout: 15000 });
        assert.match(await page.textContent('#src'), /version intégrée · \d+ mots/);
        await page.click('#go');

        // Séquence d'ouverture plein écran : vérifier l'enchaînement des tableaux puis passer pour rejoindre la console.
        await page.waitForFunction(() => document.body.dataset.ecran === 'ouverture', null, { timeout: 10000 });
        await page.waitForFunction(() => document.querySelector('#ov-texte').textContent.length > 10, null, {
          timeout: 10000,
        });
        await page.click('#ouverture');
        await page.waitForTimeout(100);
        await page.click('#ouverture');
        await page.waitForFunction(
          () => document.querySelector('#ouverture .plan.actif')?.getAttribute('src') === 'images/titre.jpg',
          null,
          { timeout: 10000 },
        );
        await page.click('#ouverture');
        await page.waitForTimeout(100);
        await page.click('#ouverture');
        await page.waitForFunction(
          () => document.querySelector('#ouverture .plan.actif')?.getAttribute('src') === 'images/intro-cabine.jpg',
          null,
          { timeout: 10000 },
        );
        await page.click('#passer-ouverture');
        await page.waitForFunction(
          () => document.body.dataset.ecran === 'jeu' && document.querySelector('#speech').textContent.length > 10,
          null,
          { timeout: 15000 },
        );

        // Avancer jusqu'au choix incarné du prologue et cliquer le premier choix.
        for (let i = 0; i < 8; i++) {
          if ((await page.locator('#choices .ch').count()) > 0) break;
          await page.click('#speech');
          await page.waitForTimeout(150);
        }
        assert.ok((await page.locator('#choices .ch').count()) > 0, 'choix incarné du prologue affiché');
        assert.equal((await page.textContent('#speaker')).trim(), 'MNÉMÉ', 'badge orateur MNÉMÉ visible');
        await page.click('#choices .ch >> nth=0');
        await page.waitForTimeout(200);

        // Continuer jusqu'au premier rappel autour de l'iris (cycle 1).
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

        // Température du moyeu, vitesse de frappe et 2 cases actives en enquête.
        assert.equal(await page.isVisible('#temp'), true, 'température du moyeu affichée');
        assert.match(await page.textContent('#temp'), /\d+\s*°C/);
        assert.equal(await page.isVisible('#vitesse'), true, 'bouton de vitesse visible');
        assert.equal(await page.getAttribute('#vitesse', 'data-vitesse'), 'normal');
        await page.click('#vitesse');
        assert.equal(await page.getAttribute('#vitesse', 'data-vitesse'), 'rapide');
        await page.click('#vitesse');
        assert.equal(await page.getAttribute('#vitesse', 'data-vitesse'), 'instant');
        await page.click('#vitesse');
        assert.equal(await page.getAttribute('#vitesse', 'data-vitesse'), 'normal');
        assert.equal(await page.locator('#slots .slot').count(), 2, '2 cases actives aux cycles d’enquête');

        // Volet Rapport : métadonnées, sections, dossier R7-1402, aucun glyphe fictif et clic sur [Aube].
        await page.click('#ouvrir-rapport');
        await page.waitForFunction(() => document.body.classList.contains('rapport-ouvert'), null, { timeout: 5000 });
        assert.ok((await page.locator('#lines .rapport-meta').count()) >= 2, 'métadonnées .rapport-meta présentes');
        assert.ok((await page.locator('#lines .rapport-section').count()) >= 6, 'sections .rapport-section présentes');
        assert.equal(await page.locator('#lines .gc').count(), 0, 'aucun glyphe fictif dans le rapport');
        assert.equal(await page.isVisible('#rapport-dossier'), true, '#rapport-dossier visible');
        assert.match(await page.textContent('#rapport-dossier'), /PIÈCES JOINTES/);
        // Cliquer sur une référence vivante du Rapport ([Aube]) la pose dans une case ; recliquer en orbite la retire.
        await page.click('#lines .ref-mot.k[data-k="Aube"]');
        assert.equal((await page.textContent('#slots .slot >> nth=0')).trim(), 'Aube', 'clic Rapport pose Aube');
        await page.click('#cloud .w[data-w="Aube"]');
        if (await page.evaluate(() => document.body.classList.contains('rapport-ouvert'))) {
          await page.click('#fermer-rapport');
          await page.waitForFunction(() => !document.body.classList.contains('rapport-ouvert'), null, {
            timeout: 5000,
          });
        }

        // Volet Journal : chronologie d'enquête structurée (micro-puces sources), onglet Notes et filtre Archives.
        await page.click('#ouvrir-journal');
        await page.waitForFunction(() => document.body.classList.contains('journal-ouvert'), null, { timeout: 5000 });
        assert.equal(await page.isVisible('#journal-chrono'), true, 'onglet Chronologie visible par défaut');
        assert.ok(
          (await page.locator('#journal-chrono .chrono-item.st-inconnu').count()) >= 1,
          'zone d’ombre affichée',
        );
        assert.ok((await page.locator('#journal-chrono .chrono-item.st-fait').count()) >= 1, 'fait établi affiché');
        assert.ok((await page.locator('#journal-chrono .chrono-src.vive').count()) >= 1, 'micro-puce source vivante');
        await page.click('#journal .onglet[data-onglet="notes"]');
        assert.equal(await page.isVisible('#journal-notes'), true, 'onglet Notes affiché après clic');
        assert.equal(await page.isVisible('#journal-filtres'), true, 'barre de filtres Notes visible');
        assert.equal(await page.isVisible('#journal-chrono'), false, 'onglet Chronologie masqué');
        assert.ok((await page.locator('#journal-notes .note-item').count()) >= 1, 'notes de partie enregistrées');
        await page.click('#journal-filtres .filtre-note[data-filtre="archives"]');
        assert.match(await page.textContent('#journal-notes'), /Aucune archive consultée/i);
        await page.click('#journal-filtres .filtre-note[data-filtre="tous"]');
        await page.click('#fermer-journal');
        await page.waitForFunction(() => !document.body.classList.contains('journal-ouvert'), null, { timeout: 5000 });

        // Pose de 2 mots liés (Iakov + Aube) → aperçu dans l'iris, état d'alimentation, indicateur .synergie et bouton Triage actif.
        await page.click('#cloud .w[data-w="Iakov"]');
        assert.equal(await page.isVisible('#prov .prov-etat'), true, 'état d’alimentation affiché dans #prov');
        await page.waitForFunction(() => document.querySelector('#souvenir')?.classList.contains('on'), null, {
          timeout: 5000,
        });
        await page.click('#cloud .w[data-w="Aube"]');
        assert.equal(await page.isVisible('#ajout .synergie'), true, 'indicateur .synergie visible');
        assert.match(await page.textContent('#ajout .synergie'), /Iakov.*Aube|Aube.*Iakov/);
        assert.equal(await page.isVisible('#triage'), true, 'bouton Triage visible');
        assert.equal(await page.isDisabled('#triage'), false, 'bouton Triage actif sur 2 secteurs éligibles');

        // Armement du Triage au 1er clic (sans confirmer pour garder Aube vivant).
        await page.click('#triage');
        assert.match(await page.textContent('#triage'), /Couper/i);

        // Bouton Condensateur (#surcharge) sur un mot à 2 points (Iakov) → décharge, chute de température (-2 °C) et libère la case.
        const tempAvant = parseInt(await page.textContent('#temp'), 10);
        assert.equal(await page.isVisible('#surcharge'), true, 'bouton Condensateur visible');
        assert.equal(await page.isDisabled('#surcharge'), false, 'bouton Condensateur actif sur mot à 2 points');
        await page.click('#surcharge');
        assert.equal(await page.isVisible('#surcharge'), false, 'bouton Condensateur masqué après décharge unique');
        assert.equal(await page.getAttribute('#cloud .w[data-w="Iakov"]', 'data-v'), '3', 'Iakov stabilisé à 3 points');
        assert.equal(parseInt(await page.textContent('#temp'), 10), tempAvant - 2, 'température baissée de 2 °C');
        assert.equal(await page.textContent('#slots .slot >> nth=0'), 'Aube', 'case libérée après décharge');
        assert.equal(await page.textContent('#slots .slot >> nth=1'), '', 'deuxième case vide');
        assert.match(await page.textContent('#prov'), /Condensateur déchargé/);

        // Consulter Aube → vérifie le registre # archive: (badge Archive · 14 h 02...).
        await page.click('#send');
        await page.waitForFunction(() => document.querySelector('#speaker')?.classList.contains('archive'), null, {
          timeout: 10000,
        });
        assert.match(await page.textContent('#speaker'), /Archive/i);

        assert.equal(await page.isVisible('#err'), false, 'message d’erreur affiché');
        assert.deepEqual(erreurs, []);
      } finally {
        await navigateur.close();
      }
    },
  );
}
