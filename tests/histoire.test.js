// Vérifie l'histoire elle-même : elle compile, ses fins sont atteignables, aucun mot inconnu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compilerFichier } from '../outils/ink-node.js';
import { aleatoireFixe, preparer, simulerParties } from '../outils/simulation.js';

test('l’histoire compile sans erreur', () => {
  const { erreurs } = compilerFichier();
  assert.deepEqual(erreurs, []);
});

test('le lexique et les réglages sont lus', () => {
  const h = preparer();
  assert.ok(h.lexique.cles.length > 0, 'mots-clés');
  assert.ok(h.lexique.souvenirs.length > 0, 'souvenirs');
  assert.ok(h.tampon >= 1 && h.tampon <= 6);
  assert.ok(h.toutesLesFins.length > 0, 'au moins une # fin');
});

test('400 parties simulées : toutes les fins sont atteintes, aucun problème de texte', () => {
  const { fins, jamais, histoire } = simulerParties(undefined, 400, aleatoireFixe(7));
  assert.deepEqual(jamais, [], 'fins jamais atteintes');
  assert.ok(!fins['(pas de # fin)'], 'une partie s’est terminée sans # fin');
  assert.deepEqual([...histoire.problemes], []);
});
