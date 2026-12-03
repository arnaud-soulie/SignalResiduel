// Compile histoire/signal-residuel.ink et renvoie { story, erreurs, avertissements }.
const path = require('path');
const fs = require('fs');
const ink = require('inkjs/full');

const RACINE = path.join(__dirname, '..');
const FICHIER_INK = path.join(RACINE, 'histoire', 'signal-residuel.ink');

function compiler(fichier = FICHIER_INK) {
  const source = fs.readFileSync(fichier, 'utf8').replace(/^﻿/, '');
  const erreurs = [], avertissements = [];
  const options = new ink.CompilerOptions(null, [], false, (m, t) => (t === 2 ? erreurs : avertissements).push(m));
  let story = null;
  try { story = new ink.Compiler(source, options).Compile(); } catch (e) { if (!erreurs.length) erreurs.push(String(e.message || e)); }
  return { source, story: erreurs.length ? null : story, erreurs, avertissements };
}

module.exports = { ink, RACINE, FICHIER_INK, compiler };
