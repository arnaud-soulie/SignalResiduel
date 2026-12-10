// Fabrique jeu/index.html, la version jouable en double-cliquant : un seul fichier, sans serveur.
// Il rassemble src/index.html, les styles de src/styles/, le code de src/ (en un seul script)
// et une copie de histoire/signal-residuel.ink. Il recopie aussi la bibliothèque Ink dans jeu/lib/,
// les décors (images de src/images/, hors sous-dossiers) dans jeu/images/ et les musiques
// (src/audio/) dans jeu/audio/. Les souvenirs, eux, sont déjà dans le code (src/visuel/images-souvenirs.js).
//
// Usage (depuis la racine du dépôt) :
//   npm run construire                → écrit jeu/index.html
//   npm run construire -- --verifier  → n'écrit rien ; échoue si jeu/index.html n'est pas à jour
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import { FICHIER_INK, RACINE, compilerFichier } from './ink-node.js';

const SRC = path.join(RACINE, 'src');
const PAGE = path.join(RACINE, 'jeu', 'index.html');
const LIB_SOURCE = path.join(RACINE, 'node_modules', 'inkjs', 'dist', 'ink-full.js');
const LIB_JEU = path.join(RACINE, 'jeu', 'lib', 'ink-full.js');
const IMAGES_SOURCE = path.join(SRC, 'images');
const IMAGES_JEU = path.join(RACINE, 'jeu', 'images');
const AUDIO_SOURCE = path.join(SRC, 'audio');
const AUDIO_JEU = path.join(RACINE, 'jeu', 'audio');

/** Les décors à recopier : [nom du fichier, chemin source]. */
export function decors() {
  return fs
    .readdirSync(IMAGES_SOURCE, { withFileTypes: true })
    .filter((f) => f.isFile() && /\.(jpe?g|png|webp)$/i.test(f.name))
    .map((f) => [f.name, path.join(IMAGES_SOURCE, f.name)]);
}

/** Les pistes audio à recopier : [nom du fichier, chemin source]. */
export function pistesAudio() {
  if (!fs.existsSync(AUDIO_SOURCE)) return [];
  return fs
    .readdirSync(AUDIO_SOURCE, { withFileTypes: true })
    .filter((f) => f.isFile() && /\.(mp3|ogg|wav|m4a)$/i.test(f.name))
    .map((f) => [f.name, path.join(AUDIO_SOURCE, f.name)]);
}

/** Vrai si jeu/images/ contient exactement les décors de src/images/. */
export function decorsAJour() {
  const attendus = decors();
  const presents = fs.existsSync(IMAGES_JEU) ? fs.readdirSync(IMAGES_JEU).sort() : [];
  if (
    presents.join('|') !==
    attendus
      .map(([n]) => n)
      .sort()
      .join('|')
  )
    return false;
  return attendus.every(
    ([n, f]) => Buffer.compare(fs.readFileSync(f), fs.readFileSync(path.join(IMAGES_JEU, n))) === 0,
  );
}

/** Vrai si jeu/audio/ contient exactement les pistes de src/audio/. */
export function audioAJour() {
  const attendus = pistesAudio();
  const presents = fs.existsSync(AUDIO_JEU) ? fs.readdirSync(AUDIO_JEU).sort() : [];
  if (
    presents.join('|') !==
    attendus
      .map(([n]) => n)
      .sort()
      .join('|')
  )
    return false;
  return attendus.every(([n, f]) => Buffer.compare(fs.readFileSync(f), fs.readFileSync(path.join(AUDIO_JEU, n))) === 0);
}

function recopierDecors() {
  fs.rmSync(IMAGES_JEU, { recursive: true, force: true });
  fs.mkdirSync(IMAGES_JEU, { recursive: true });
  for (const [n, f] of decors()) fs.copyFileSync(f, path.join(IMAGES_JEU, n));
}

function recopierAudio() {
  fs.rmSync(AUDIO_JEU, { recursive: true, force: true });
  const pistes = pistesAudio();
  if (!pistes.length) return;
  fs.mkdirSync(AUDIO_JEU, { recursive: true });
  for (const [n, f] of pistes) fs.copyFileSync(f, path.join(AUDIO_JEU, n));
}

const AVERTISSEMENT =
  '<!-- Fichier fabriqué par « npm run construire » à partir de src/ et de histoire/. Ne pas le modifier à la main. -->';

/** Renvoie le contenu de jeu/index.html tel qu'il doit être. Lève une erreur si l'histoire ne compile pas. */
export async function fabriquerPage() {
  const { source, erreurs } = compilerFichier(FICHIER_INK);
  if (erreurs.length) throw new Error('L’histoire ne compile pas :\n  ' + erreurs.join('\n  '));
  if (/<\/script/i.test(source)) throw new Error('Le texte de l’histoire ne doit pas contenir « </script ».');

  let page = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');

  // Les feuilles de style, dans l'ordre, en un seul <style>.
  const liens = [...page.matchAll(/<link rel="stylesheet" href="(styles\/[^"]+)">\n/g)];
  if (!liens.length) throw new Error('src/index.html : aucune feuille de style trouvée');
  const css = liens.map((m) => fs.readFileSync(path.join(SRC, m[1]), 'utf8').trim()).join('\n');
  if (/<\/style/i.test(css)) throw new Error('Les styles ne doivent pas contenir « </style ».');
  page = remplacerUneFois(page, liens[0][0], `<style>\n${css}\n</style>\n`);
  for (const m of liens.slice(1)) page = remplacerUneFois(page, m[0], '');

  // Le code : src/main.js et tout ce qu'il importe, en un seul script.
  const resultat = await esbuild.build({
    entryPoints: [path.join(SRC, 'main.js')],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2020',
    charset: 'utf8',
    legalComments: 'none',
    logLevel: 'silent',
  });
  const js = resultat.outputFiles[0].text.trim();
  if (/<\/script/i.test(js)) throw new Error('Le code ne doit pas contenir « </script ».');
  page = remplacerUneFois(page, '<script type="module" src="main.js"></script>', `<script>\n${js}\n</script>`);

  // L'histoire, recopiée telle quelle.
  page = remplacerUneFois(
    page,
    '<script type="text/x-ink" id="histoire"></script>',
    `<script type="text/x-ink" id="histoire">\n${source.replace(/\s+$/, '')}\n</script>`,
  );
  page = page.replace(/<!-- L'histoire est recopiée ici[^\n]*-->\n/, '');

  // La bibliothèque Ink est à côté de la page.
  page = remplacerUneFois(page, 'src="../jeu/lib/ink-full.js"', 'src="lib/ink-full.js"');
  page = page.replace('<!DOCTYPE html>\n', `<!DOCTYPE html>\n${AVERTISSEMENT}\n`);
  return page;
}

function remplacerUneFois(texte, cherche, remplace) {
  const i = texte.indexOf(cherche);
  if (i < 0 || texte.indexOf(cherche, i + 1) >= 0)
    throw new Error(`src/index.html doit contenir exactement une fois : ${cherche}`);
  return texte.slice(0, i) + remplace + texte.slice(i + cherche.length);
}

const lire = (f) => (fs.existsSync(f) ? fs.readFileSync(f) : null);

async function principal() {
  const verifier = process.argv.includes('--verifier');
  let page;
  try {
    page = await fabriquerPage();
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  const libAJour = Buffer.compare(lire(LIB_SOURCE) ?? Buffer.alloc(0), lire(LIB_JEU) ?? Buffer.alloc(1)) === 0;
  if (verifier) {
    const pageAJour = lire(PAGE)?.toString('utf8') === page;
    if (pageAJour && libAJour && decorsAJour() && audioAJour()) console.log('OK : jeu/index.html est à jour.');
    else {
      console.error('jeu/index.html n’est pas à jour : lancer « npm run construire » et enregistrer le résultat.');
      process.exit(1);
    }
    return;
  }
  fs.writeFileSync(PAGE, page);
  if (!libAJour) fs.copyFileSync(LIB_SOURCE, LIB_JEU);
  if (!decorsAJour()) recopierDecors();
  if (!audioAJour()) recopierAudio();
  console.log(`OK : jeu/index.html fabriqué (${Math.round(page.length / 1024)} Ko).`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) principal();
