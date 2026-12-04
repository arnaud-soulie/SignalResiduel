import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerLexique, decouperListe, lireTags, normaliser, segmenter } from '../src/moteur/texte.js';

test('normaliser unifie les accents et retire les espaces', () => {
  assert.equal(normaliser('  été '), 'été');
});

test('decouperListe', () => {
  assert.deepEqual(decouperListe(' Lise, berceuse ,, '), ['Lise', 'berceuse']);
  assert.deepEqual(decouperListe(undefined), []);
});

test('lireTags : clé en minuscules, valeur après le premier deux-points', () => {
  assert.deepEqual(lireTags(['Narration', 'ajoute: Lise, berceuse', 'recap: a: b']), [
    ['narration', ''],
    ['ajoute', 'Lise, berceuse'],
    ['recap', 'a: b'],
  ]);
});

test('segmenter : mots entre crochets, avec ou sans remplaçant', () => {
  assert.deepEqual(segmenter("Il y a [Lise/quelqu'un] et [cuve]. [ouvert"), [
    { texte: 'Il y a ' },
    { texte: 'Lise', mot: 'Lise', remplacant: "quelqu'un" },
    { texte: ' et ' },
    { texte: 'cuve', mot: 'cuve', remplacant: undefined },
    { texte: '. ' },
    { texte: '[' },
    { texte: 'ouvert' },
  ]);
  assert.deepEqual(segmenter('[MNÉMÉ/]'), [{ texte: 'MNÉMÉ', mot: 'MNÉMÉ', remplacant: '' }]);
});

test('lexique : retrouve un mot sans tenir compte des majuscules', () => {
  const l = creerLexique(['MNÉMÉ', 'cuve'], ['Lise']);
  assert.equal(l.cle('mnémé'), 'MNÉMÉ');
  assert.equal(l.cle(' LISE '), 'Lise');
  assert.equal(l.cle('inconnu'), null);
  assert.deepEqual(l.tous, ['MNÉMÉ', 'cuve', 'Lise']);
});
