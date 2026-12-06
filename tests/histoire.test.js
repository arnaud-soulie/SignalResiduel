// Vérifie l'histoire elle-même : compilation, fins atteignables, médias d'ouverture, cohérence narrative.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { compilerFichier, ink, RACINE } from '../outils/ink-node.js';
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

test('les tableaux # plan et # cadre référencés dans l’Ink existent', () => {
  const { source } = compilerFichier();
  const lignes = source.split('\n').filter((l) => !/^\s*\/\//.test(l));
  const plans = lignes.flatMap((l) => [...l.matchAll(/#\s*plan:\s*([^\s#]+)/g)].map((m) => m[1].trim()));
  const cadres = lignes.flatMap((l) => [...l.matchAll(/#\s*cadre:\s*([^\s#]+)/g)].map((m) => m[1].trim()));
  assert.ok(plans.length > 0, 'au moins un # plan pour la séquence d’ouverture');
  for (const f of plans) {
    assert.ok(fs.existsSync(path.join(RACINE, 'src', 'images', f)), `image # plan absente : src/images/${f}`);
  }
  const normaliser = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  for (const c of cadres) {
    const f = `${normaliser(c)}.jpg`;
    assert.ok(
      fs.existsSync(path.join(RACINE, 'src', 'images', 'souvenirs', f)),
      `image # cadre absente : src/images/souvenirs/${f}`,
    );
  }
});

test('cohérence des pièces du rapport (attends sans MNÉMÉ, cabine sans somnifère)', () => {
  const { json } = compilerFichier();
  const s = new ink.Story(json);
  const pAttends = String(s.EvaluateFunction('phrase_rapport', ['attends']));
  const pCabine = String(s.EvaluateFunction('phrase_rapport', ['cabine']));
  assert.doesNotMatch(
    pAttends,
    /MNÉMÉ/i,
    'phrase(attends) ne doit pas nommer MNÉMÉ pour la cohérence de fin_dernier_mot',
  );
  assert.doesNotMatch(pCabine, /somnifère/i, 'phrase(cabine) ne doit pas affirmer un somnifère à partir d’une caméra');
});

test('suivre la piste Iakov + cuve + 3e mot déclenche Iakov + cuve et révèle le relais 6', () => {
  const h = preparer();
  const r = h.partie('plan', {
    plan: [
      ['Iakov', 'Aube', 'quarante'],
      ['Iakov', 'cuve', 'quarante'],
      ['MNÉMÉ', 'cabine', 'somnifère'],
      ['Mira', 'attends', 'cuve'],
      ['MNÉMÉ', 'attends', 'cuve'],
    ],
    aleatoire: aleatoireFixe(3),
  });
  const texte = r.transcription.join('\n');
  assert.equal(r.fin, 'La vérité');
  assert.match(texte, /relais 6/i, 'le défaut de série menaçant le relais 6 doit apparaître dès Iakov + cuve');
  assert.match(texte, /levier du sas/i, 'l’alibi caméra du couloir doit apparaître avec MNÉMÉ + cabine');
  assert.deepEqual([...h.problemes], []);
});

test('400 parties simulées : toutes les fins sont atteintes, aucun problème de texte', () => {
  const { fins, jamais, histoire } = simulerParties(undefined, 400, aleatoireFixe(7));
  assert.deepEqual(jamais, [], 'fins jamais atteintes');
  assert.ok(!fins['(pas de # fin)'], 'une partie s’est terminée sans # fin');
  assert.deepEqual([...histoire.problemes], []);
});
