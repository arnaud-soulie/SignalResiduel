// Vérifie l'histoire elle-même : compilation, fins atteignables, médias d'ouverture, cohérence narrative.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerHistoire } from '../src/moteur/histoire.js';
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
  assert.equal(h.tampon, 2, '2 cases en enquête aux cycles 1 à 5');
  assert.equal(h.tamponRapport, 3, '3 pièces jointes au scellé du cycle 6');
  assert.ok(h.toutesLesFins.length > 0, 'au moins une # fin');
  const { source } = compilerFichier();
  const hComplet = chargerHistoire(ink, source, 'signal-residuel');
  assert.equal(
    hComplet.habillage.pistesFins.length,
    h.toutesLesFins.length,
    'une # piste_fin par fin pour la matrice des archives',
  );
  for (const p of hComplet.habillage.pistesFins) {
    assert.ok(h.toutesLesFins.includes(p.titre), `# piste_fin inconnue : ${p.titre}`);
    assert.ok(p.indice.length > 10, `indice trop court pour ${p.titre}`);
  }
});

const normaliserImage = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

test('les tableaux # plan, # cadre et # souvenir référencés dans l’Ink existent', () => {
  const { source } = compilerFichier();
  const lignes = source.split('\n').filter((l) => !/^\s*\/\//.test(l));
  const plans = lignes.flatMap((l) => [...l.matchAll(/#\s*plan:\s*([^\s#]+)/g)].map((m) => m[1].trim()));
  const cadres = lignes.flatMap((l) => [...l.matchAll(/#\s*cadre:\s*([^\s#]+)/g)].map((m) => m[1].trim()));
  const souvenirs = lignes.flatMap((l) => [...l.matchAll(/#\s*souvenir:\s*([^\s#]+)/g)].map((m) => m[1].trim()));
  assert.ok(plans.length >= 4, 'au moins quatre # plan pour la séquence d’ouverture');
  assert.ok(souvenirs.length > 0, 'des repères # souvenir pour synchroniser l’iris');
  for (const f of plans) {
    assert.ok(fs.existsSync(path.join(RACINE, 'src', 'images', f)), `image # plan absente : src/images/${f}`);
  }
  for (const c of cadres) {
    const f = `${normaliserImage(c)}.jpg`;
    assert.ok(
      fs.existsSync(path.join(RACINE, 'src', 'images', 'souvenirs', f)),
      `image # cadre absente : src/images/souvenirs/${f}`,
    );
  }
  for (const s of souvenirs) {
    if (/^(aucun|vide|off|non|-)$/i.test(s)) continue;
    const f = `${normaliserImage(s)}.jpg`;
    assert.ok(
      fs.existsSync(path.join(RACINE, 'src', 'images', 'souvenirs', f)),
      `image # souvenir absente : src/images/souvenirs/${f}`,
    );
  }
});

test('tous les mots du lexique (13 mots) ont une image de souvenir', () => {
  const h = preparer();
  assert.equal(h.lexique.tous.length, 13);
  for (const mot of h.lexique.tous) {
    const f = `${normaliserImage(mot)}.jpg`;
    assert.ok(
      fs.existsSync(path.join(RACINE, 'src', 'images', 'souvenirs', f)),
      `image souvenir absente pour « ${mot} » : src/images/souvenirs/${f}`,
    );
  }
});

test('cohérence du rapport structuré message_terrien (2 méta, 6 sections, 8 lignes décodées)', () => {
  const { source } = compilerFichier();
  const h = chargerHistoire(ink, source, 'signal-residuel');
  const metas = h.message.filter((e) => e.type === 'meta');
  const sections = h.message.filter((e) => e.type === 'section');
  const lignes = h.message.filter((e) => e.type === 'ligne');
  assert.equal(metas.length, 2);
  assert.equal(sections.length, 6);
  assert.equal(lignes.length, 8);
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

test('suivre la piste Iakov + cuve sur 6 cycles déclenche Iakov + cuve et révèle le relais 6', () => {
  const h = preparer();
  const r = h.partie('plan', {
    plan: [
      ['Iakov', 'Aube'],
      ['Iakov', 'cuve'],
      ['attends', 'cuve'],
      ['MNÉMÉ', 'cabine'],
      ['attends', 'cuve'],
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

test('sceller MNÉMÉ + attends + silence mène à la fin « Le témoin intègre »', () => {
  const h = preparer();
  const r = h.partie('plan', {
    plan: [
      ['Iakov', 'Aube'],
      ['Iakov', 'cuve'],
      ['attends', 'MNÉMÉ'],
      ['MNÉMÉ', 'cabine'],
      ['MNÉMÉ', 'silence'],
      ['MNÉMÉ', 'attends', 'silence'],
    ],
    aleatoire: aleatoireFixe(5),
  });
  const texte = r.transcription.join('\n');
  assert.equal(r.fin, 'Le témoin intègre');
  assert.match(texte, /Amendement Thulé/i);
  assert.match(texte, /\[ARCHIVE ·/, 'les extraits d’archives directs doivent apparaître');
  assert.match(texte, /\[Mira\]/, 'les répliques directes de Mira doivent être balisées');
  assert.match(texte, /\[UNITÉ MNÉMÉ · USINE\]/, 'la version d’usine doit être balisée');
  assert.match(texte, /\[RADIO ·/, 'la réponse du relais 6 doit utiliser le registre radio');
  assert.deepEqual([...h.problemes], []);
});

test('a_un_lien distingue les paires inédites des combinaisons sans lien', () => {
  const { json } = compilerFichier();
  const s = new ink.Story(json);
  assert.equal(Number(s.EvaluateFunction('a_un_lien', ['Iakov', 'carnet'])), 1);
  assert.equal(Number(s.EvaluateFunction('a_un_lien', ['sas', 'Mira'])), 0);
  assert.equal(Number(s.EvaluateFunction('lien_masque', ['attends', 'MNÉMÉ'])), 1);
  assert.equal(Number(s.EvaluateFunction('lien_masque', ['Iakov', 'cuve'])), 0);
});

test('alerte_rapport, etat_enquete et moteur_triage répondent de façon cohérente', () => {
  const { json } = compilerFichier();
  const s = new ink.Story(json);
  assert.match(String(s.EvaluateFunction('alerte_rapport', ['MNÉMÉ', 'attends', ''])), /^CRIT::.*réinitialisation/i);
  assert.match(String(s.EvaluateFunction('alerte_rapport', ['attends', '', ''])), /^WARN::.*aucun opérateur/i);
  assert.match(String(s.EvaluateFunction('alerte_rapport', ['cuve', 'carnet', ''])), /^INFO::.*avarie matérielle/i);
  // Au prologue (cycle 0), etat_enquete ne spoile ni 14 h 03 min 09 ni les puces cuve/Iakov avant cycle 1
  const enquetePrologue = String(s.EvaluateFunction('etat_enquete'));
  assert.match(enquetePrologue, /Avant 14 h::inconnu::/);
  assert.doesNotMatch(enquetePrologue, /14 h 03 min 09/);
  // Dès le cycle 1, le détail de 14 h 02 min 05 et l'inconnue du sas apparaissent
  s.variablesState.$('cycle', 1);
  const enqueteC1 = String(s.EvaluateFunction('etat_enquete'));
  assert.match(enqueteC1, /14 h 02 min 05::fait::.*::cuve,Iakov/);
  assert.match(enqueteC1, /14 h 03::inconnu::.*::sas/);
  s.EvaluateFunction('moteur_triage', ['Sun', 'cuve']);
  assert.ok(s.variablesState.$('triage_fait'));
  assert.ok(s.variablesState.$('triage_humain'));
  assert.equal(String(s.variablesState.$('triage_source')), 'Sun');
  assert.equal(String(s.variablesState.$('triage_cible')), 'cuve');
  assert.equal(Number(s.EvaluateFunction('moteur_nb_paires')), 28, '28 familles canoniques de croisements');
});

test('toutes les combinaisons de 3 pièces tiennent sous les 120 mots de la balise (20 + pièces)', () => {
  const { source, json } = compilerFichier();
  const h = chargerHistoire(ink, source, 'signal-residuel');
  const s = new ink.Story(json);
  const longueurs = h.lexique.tous
    .map(
      (m) =>
        String(s.EvaluateFunction('phrase_rapport', [m]))
          .trim()
          .split(/\s+/)
          .filter(Boolean).length,
    )
    .sort((a, b) => b - a);
  const max3 = 20 + longueurs[0] + longueurs[1] + longueurs[2];
  assert.ok(max3 <= 120, `3 pièces max (${max3} mots) dépassent la capacité balise de 120 mots`);
});

test('Le dernier mot + cabine + quarante/silence : aucune résurrection de MNÉMÉ ni contradiction après réinitialisation', () => {
  const h = preparer();
  const rQ = h.partie('plan', {
    plan: [
      ['quarante', 'Aube'],
      ['quarante', 'cuve'],
      ['attends', 'quarante'],
      ['cabine', 'quarante'],
      ['attends', 'cabine'],
      ['attends', 'cabine', 'quarante'],
    ],
    aleatoire: aleatoireFixe(11),
  });
  assert.equal(rQ.fin, 'Le dernier mot');
  const finQ = rQ.transcription.slice(rQ.transcription.findIndex((l) => l.includes('Version d’origine chargée')));
  assert.ok(
    !finQ.some((l) => l.startsWith('   [MNÉMÉ]')),
    'l’ancienne MNÉMÉ ne doit plus répondre après sa réinitialisation d’usine',
  );

  const rS = h.partie('plan', {
    plan: [
      ['Aube', 'Iakov'],
      ['cuve', 'carnet'],
      ['attends', 'cuve'],
      ['cabine', 'somnifère'],
      ['cabine', 'silence'],
      ['attends', 'cabine', 'silence'],
    ],
    aleatoire: aleatoireFixe(13),
  });
  assert.equal(rS.fin, 'Le dernier mot');
  const texteS = rS.transcription.join('\n');
  assert.doesNotMatch(
    texteS,
    /mais quoi \?/,
    'Mira ne doit pas demander « mais quoi ? » après avoir déjà réinitialisé MNÉMÉ',
  );
  assert.match(texteS, /refusé d’effacer sa propre trace/);
});

test('triage sur attends au cycle 3 : l’aveu du cycle 4 s’adapte sans rejouer la bande détruite', () => {
  const h = preparer();
  const r = h.partie('plan', {
    plan: [
      ['Aube', 'Iakov'],
      ['cuve', 'carnet'],
      ['MNÉMÉ', 'sas'],
      ['cabine', 'somnifère'],
      ['MNÉMÉ', 'silence'],
      ['MNÉMÉ', 'Mira', 'silence'],
    ],
    actions: [null, null, { triage: ['attends', 'Mira'] }],
    aleatoire: aleatoireFixe(17),
  });
  const texte = r.transcription.join('\n');
  assert.match(texte, /\[triage\] attends → Mira/);
  assert.match(texte, /n’existe plus dans ma mémoire vive/);
  assert.doesNotMatch(texte, /ARCHIVE · 14 h 03 min 07 · Interphone module 3/);
  assert.deepEqual([...h.problemes], []);
});

test('P_SOMN à la première consultation joue l’archive somnifère ET le lien, et démasquer au cycle 3 crédite P_AVEU', () => {
  const h = preparer();
  const r = h.partie('plan', {
    plan: [
      ['Aube', 'Iakov'],
      ['Aube', 'cuve'],
      ['attends', 'MNÉMÉ'],
      ['somnifère', 'Aube'],
      ['MNÉMÉ', 'silence'],
      ['MNÉMÉ', 'attends', 'silence'],
    ],
    aleatoire: aleatoireFixe(19),
  });
  const texte = r.transcription.join('\n');
  assert.match(texte, /Micro cabine 4/, 'la fiche solo de somnifère est jouée');
  assert.match(texte, /tu confies ta tablette de relevé/, 'le croisement P_SOMN n’est plus avalé');
  assert.deepEqual([...h.problemes], []);

  // Vérifier directement que aveu_demasque crédite P_AVEU dans moteur_paires_dites()
  const { json } = compilerFichier();
  const s = new ink.Story(json);
  s.variablesState.$('aveu_demasque', true);
  assert.match(String(s.EvaluateFunction('moteur_paires_dites')), /\bP_AVEU\b/);

  // Vérifier les mises à jour de etat_enquete() après P_SUN_SOMN (heure_somnifere), P_QC (motif) et carnet
  s.variablesState.$('heure_somnifere', true);
  s.variablesState.$('motif', true);
  assert.match(String(s.EvaluateFunction('etat_enquete')), /13 h 40::fait::.*somnifère/);
  assert.match(String(s.EvaluateFunction('etat_enquete')), /14 h 03 min 09::resolu::.*MNÉMÉ,cabine/);
});

test('surcharges_initiales vaut 1 et moteur_surcharge met à jour l’état Ink', () => {
  const h = preparer();
  assert.equal(h.surcharges, 1);
  const { json } = compilerFichier();
  const s = new ink.Story(json);
  assert.equal(Number(s.variablesState.$('surcharges_initiales')), 1);
  s.EvaluateFunction('moteur_surcharge', ['Iakov']);
  assert.ok(s.variablesState.$('surcharge_utilisee'));
  assert.equal(String(s.variablesState.$('mot_surcharge')), 'Iakov');
});

test('400 parties simulées : toutes les fins sont atteintes, aucun problème de texte', () => {
  const { fins, jamais, histoire } = simulerParties(undefined, 400, aleatoireFixe(7));
  assert.deepEqual(jamais, [], 'fins jamais atteintes');
  assert.ok(!fins['(pas de # fin)'], 'une partie s’est terminée sans # fin');
  assert.deepEqual([...histoire.problemes], []);
});
