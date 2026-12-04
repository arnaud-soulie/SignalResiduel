import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerMemoire } from '../src/moteur/memoire.js';
import { creerLexique } from '../src/moteur/texte.js';

const nouvelle = () =>
  creerMemoire({
    lexique: creerLexique(['sas', 'cuve', 'MNÉMÉ'], ['Lise']),
    permanents: new Set(['MNÉMÉ']),
    vieInitiale: 2,
    vieRelu: 3,
  });

test('les mots commencent avec leur vie initiale, les permanents avec la vie de relecture', () => {
  const m = nouvelle();
  assert.equal(m.mot('sas').v, 2);
  assert.equal(m.mot('MNÉMÉ').v, 3);
  assert.equal(m.mot('Lise').t, 'I');
});

test('ajouter : une seule fois, et jamais un mot mort', () => {
  const m = nouvelle();
  assert.ok(m.ajouter('sas'));
  assert.equal(m.ajouter('sas'), null);
  m.tuer(m.mot('cuve'));
  assert.equal(m.ajouter('cuve'), null);
  assert.deepEqual(
    m.nuage.map((o) => o.w),
    ['sas'],
  );
});

test('un mot non relu meurt au bout de deux corrosions ; un mot relu est réparé', () => {
  const m = nouvelle();
  ['sas', 'cuve', 'MNÉMÉ'].forEach((k) => m.ajouter(k));
  assert.deepEqual(m.corroder(['cuve']), []);
  assert.equal(m.mot('sas').v, 1);
  assert.equal(m.mot('cuve').v, 3);
  assert.deepEqual(m.faibles(), ['sas']);
  const mourants = m.corroder([]);
  assert.deepEqual(
    mourants.map((o) => o.w),
    ['sas'],
  );
  mourants.forEach((o) => m.tuer(o));
  assert.equal(m.mot('sas').alive, false);
  assert.equal(m.estDansNuage('sas'), false);
  assert.equal(m.mot('MNÉMÉ').v, 3, 'un mot permanent ne s’use pas');
});

test('relire un mot pas encore arrivé : il arrive réparé', () => {
  const m = nouvelle();
  m.relire('Lise');
  m.ajouter('Lise');
  assert.equal(m.mot('Lise').v, 3);
});
