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

test('surcharger : remonte un mot affaibli du nuage et décrémente les surcharges', () => {
  const m = creerMemoire({
    lexique: creerLexique(['sas', 'cuve', 'MNÉMÉ'], ['Lise']),
    permanents: new Set(['MNÉMÉ']),
    vieInitiale: 2,
    vieRelu: 3,
    surcharges: 1,
  });
  assert.equal(m.surchargesRestantes(), 1);
  m.ajouter('sas');
  m.ajouter('MNÉMÉ');
  // Un mot pas encore dans le nuage ou permanent ne peut pas être surchargé
  assert.equal(m.surcharger('cuve'), null);
  assert.equal(m.surcharger('MNÉMÉ'), null);
  assert.equal(m.surchargesRestantes(), 1);

  // sas est à 2 (< vieRelu=3) et dans le nuage : éligible
  const res = m.surcharger('sas');
  assert.ok(res);
  assert.equal(res.v, 3);
  assert.equal(m.surchargesRestantes(), 0);

  // Plus de surcharges disponibles
  m.ajouter('cuve');
  assert.equal(m.surcharger('cuve'), null);

  // ajouterSurcharge recharge le condensateur (ex. circuit de la serre coupé)
  assert.equal(m.ajouterSurcharge(0), 0);
  assert.equal(m.ajouterSurcharge(-2), 0);
  assert.equal(m.ajouterSurcharge(1), 1);
  assert.equal(m.surchargesRestantes(), 1);
  const res2 = m.surcharger('cuve');
  assert.ok(res2);
  assert.equal(res2.v, 3);
  assert.equal(m.surchargesRestantes(), 0);
});

test('transferer (triage actif) : déleste un secteur non permanent pour stabiliser un secteur affaibli', () => {
  const m = creerMemoire({
    lexique: creerLexique(['sas', 'cuve', 'carnet', 'MNÉMÉ'], ['Lise']),
    permanents: new Set(['MNÉMÉ']),
    vieInitiale: 2,
    vieRelu: 3,
  });
  ['sas', 'cuve', 'MNÉMÉ', 'Lise'].forEach((k) => m.ajouter(k));
  // Permanent interdit en source ou en cible, et même mot interdit
  assert.equal(m.transferer('MNÉMÉ', 'cuve'), null);
  assert.equal(m.transferer('Lise', 'MNÉMÉ'), null);
  assert.equal(m.transferer('Lise', 'Lise'), null);
  // Secteur absent du nuage refusé
  assert.equal(m.transferer('carnet', 'cuve'), null);
  // Transfert valide : Lise sacrifiée pour stabiliser cuve (v=2 -> 3)
  const res = m.transferer('Lise', 'cuve');
  assert.ok(res);
  assert.equal(res.source.w, 'Lise');
  assert.equal(res.cible.w, 'cuve');
  assert.equal(m.mot('Lise').alive, false);
  assert.equal(m.estDansNuage('Lise'), false);
  assert.equal(m.mot('cuve').v, 3);
  // cuve est déjà à vieRelu=3 : impossible de transférer encore vers cuve
  assert.equal(m.transferer('sas', 'cuve'), null);
});

test('exporter / importer : restaure exactement les vies, les morts, l’ordre du nuage et les surcharges', () => {
  const m1 = creerMemoire({
    lexique: creerLexique(['sas', 'cuve', 'MNÉMÉ'], ['Lise']),
    permanents: new Set(['MNÉMÉ']),
    vieInitiale: 2,
    vieRelu: 3,
    surcharges: 2,
  });
  ['sas', 'cuve', 'MNÉMÉ', 'Lise'].forEach((k) => m1.ajouter(k));
  m1.corroder(['MNÉMÉ']);
  m1.surcharger('cuve');
  m1.tuer(m1.mot('Lise'));
  const snap = m1.exporter();

  const m2 = creerMemoire({
    lexique: creerLexique(['sas', 'cuve', 'MNÉMÉ'], ['Lise']),
    permanents: new Set(['MNÉMÉ']),
    vieInitiale: 2,
    vieRelu: 3,
    surcharges: 0,
  });
  assert.equal(m2.importer(snap), true);
  assert.equal(m2.mot('sas').v, 1);
  assert.equal(m2.mot('cuve').v, 3);
  assert.equal(m2.mot('Lise').alive, false);
  assert.equal(m2.surchargesRestantes(), 1);
  assert.deepEqual(
    m2.nuage.map((o) => o.w),
    ['sas', 'cuve', 'MNÉMÉ'],
  );
});
