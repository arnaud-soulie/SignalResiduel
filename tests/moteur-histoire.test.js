// Vérifie le chargement d'histoire dans src/moteur/histoire.js : surcharges_initiales et message_terrien structuré.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargerHistoire } from '../src/moteur/histoire.js';
import { signatureHistoire } from '../src/interface/sauvegarde.js';
import { ink } from '../outils/ink-node.js';

const BASE_INK = `
LIST Cles = sas, cuve
LIST Souvenirs = Lise
VAR vie_initiale = 2
VAR vie_relu = 3
VAR taille_tampon = 3
`;

const FONCTIONS_INK = `
=== debut ===
-> END
=== function moteur_cles() ===
~ return "sas, cuve"
=== function moteur_souvenirs() ===
~ return "Lise"
`;

test('chargerHistoire lit surcharges_initiales (défaut 0) et structure message_terrien', () => {
  const sansSurcharge =
    BASE_INK +
    FONCTIONS_INK +
    `
=== message_terrien ===
:: DOSSIER 42
\\#\\# Faits
Le [sas] est fermé.
-> END
`;
  const h0 = chargerHistoire(ink, sansSurcharge, 'test-0');
  assert.equal(h0.surcharges, 0);
  assert.equal(h0.tampon, 3);
  assert.equal(h0.tamponRapport, 3);
  assert.deepEqual(h0.message, [
    { type: 'meta', texte: 'DOSSIER 42' },
    { type: 'section', texte: 'Faits' },
    { type: 'ligne', morceaux: ['Le ', { k: 'sas', d: 'sas' }, ' est fermé.'] },
  ]);

  const avecSurcharge =
    `# orateur_defaut: IA-7\n# deleste: Bloc purgé\n# delestes: Blocs purgés\n# tampon_sceller: Jusqu’à 3 pièces\n# piste_fin: Fin A :: Piste discrète A\n` +
    BASE_INK +
    `VAR taille_rapport = 4\nVAR surcharges_initiales = 2\n` +
    FONCTIONS_INK +
    `
=== message_terrien ===
Ligne simple.
-> END
`;
  const h2 = chargerHistoire(ink, avecSurcharge, 'test-2');
  assert.equal(h2.surcharges, 2);
  assert.equal(h2.tampon, 3);
  assert.equal(h2.tamponRapport, 4);
  assert.equal(h2.habillage.tamponSceller, 'Jusqu’à 3 pièces');
  assert.deepEqual(h2.habillage.pistesFins, [{ titre: 'Fin A', indice: 'Piste discrète A' }]);
  assert.equal(h2.habillage.orateurDefaut, 'IA-7');
  assert.equal(h2.habillage.deleste, 'Bloc purgé');
  assert.equal(h2.habillage.delestes, 'Blocs purgés');
  assert.deepEqual(h2.message, [{ type: 'ligne', morceaux: ['Ligne simple.'] }]);
});

test('signatureHistoire varie dès que le contenu Ink change (même titre et même lexique)', () => {
  const mk = (ligne) =>
    BASE_INK +
    `=== debut ===\n${ligne}\n-> END\n=== function moteur_cles() ===\n~ return "sas, cuve"\n=== function moteur_souvenirs() ===\n~ return "Lise"\n=== message_terrien ===\nTest.\n-> END\n`;
  const hA = chargerHistoire(ink, mk('Version A.'), 'a');
  const hB = chargerHistoire(ink, mk('Version B.'), 'b');
  assert.notEqual(signatureHistoire(hA), signatureHistoire(hB));
});
