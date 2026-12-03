// Lit et compile l'histoire sous Node (pour le simulateur, la fabrication du jeu et les tests).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ink from 'inkjs/full';
import { compiler } from '../src/moteur/histoire.js';

export { ink };
export const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FICHIER_INK = path.join(RACINE, 'histoire', 'signal-residuel.ink');

/** Lit un fichier .ink et le compile. Renvoie { source, json, erreurs, avertissements }. */
export function compilerFichier(fichier = FICHIER_INK) {
  const source = fs.readFileSync(fichier, 'utf8').replace(/^\uFEFF/, '');
  return { source, ...compiler(ink, source) };
}
