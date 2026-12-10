import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyserAlerte,
  creerLexique,
  decouperListe,
  empreinte,
  extraireHoraires,
  lireTags,
  normaliser,
  segmenter,
} from '../src/moteur/texte.js';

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

test('extraireHoraires : repères horaires français, secondes en chiffres ou lettres, déduplication', () => {
  assert.deepEqual(
    extraireHoraires('À 13 h 40 puis 14 h 02 min 05, et à 14 h 02 et cinq secondes (relevé de 13 h 40).'),
    [
      { label: '13 h 40', ordre: 13 * 3600 + 40 * 60 },
      { label: '14 h 02 min 05', ordre: 14 * 3600 + 2 * 60 + 5 },
    ],
  );
  assert.deepEqual(extraireHoraires('14 h 02 et sept secondes, puis 14 h 03, 14 h 47, 16 h 02, 22 h 02.'), [
    { label: '14 h 02 min 07', ordre: 14 * 3600 + 2 * 60 + 7 },
    { label: '14 h 03', ordre: 14 * 3600 + 3 * 60 },
    { label: '14 h 47', ordre: 14 * 3600 + 47 * 60 },
    { label: '16 h 02', ordre: 16 * 3600 + 2 * 60 },
    { label: '22 h 02', ordre: 22 * 3600 + 2 * 60 },
  ]);
});

test('analyserAlerte : restreint strictement le niveau à CRIT/WARN/INFO (anti-XSS)', () => {
  assert.deepEqual(analyserAlerte('CRIT::ordre transgressé'), { niveau: 'CRIT', texte: 'ordre transgressé' });
  assert.deepEqual(analyserAlerte('warn::attention'), { niveau: 'WARN', texte: 'attention' });
  assert.deepEqual(analyserAlerte('Message simple'), { niveau: 'INFO', texte: 'Message simple' });
  assert.deepEqual(analyserAlerte('x"><img src=x onerror=alert(1)>::piège'), {
    niveau: 'INFO',
    texte: 'piège',
  });
  assert.equal(analyserAlerte(''), null);
  assert.equal(analyserAlerte('CRIT::   '), null);
});

test('empreinte : déterministe et sensible aux modifications du contenu', () => {
  assert.equal(empreinte('abc'), empreinte('abc'));
  assert.notEqual(empreinte('abc'), empreinte('abd'));
  assert.match(empreinte('signal-residuel'), /^[0-9a-f]{16}$/);
});
