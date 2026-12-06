// Range des images dans un fichier .js (en data: URL), pour qu'une page ouverte en double-clic (file://)
// puisse les dessiner dans un canvas et en lire les pixels : avec un simple .jpg à côté, le navigateur
// interdit cette lecture (canvas « contaminé »).
//
// Usage :
//   node outils/images-en-js.js <dossier d'images> <fichier .js> [NOM_DE_VARIABLE] [--module]
// Exemples :
//   node outils/images-en-js.js maquettes/commun/images-sf maquettes/commun/images-souvenirs.js IMAGES_SOUVENIRS
//     → window.IMAGES_SOUVENIRS = { sas: 'data:image/jpeg;base64,…', … };
//   node outils/images-en-js.js src/images/souvenirs src/visuel/images-souvenirs.js IMAGES_SOUVENIRS --module
//     → export const IMAGES_SOUVENIRS = { … };   (module importé par le jeu)
// La clé est le nom du fichier sans extension.
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const enModule = process.argv.includes('--module');
const [dossier, sortie, variable = 'IMAGES'] = process.argv.slice(2).filter((a) => a !== '--module');

if (!dossier || !sortie) {
  console.error('Usage : node outils/images-en-js.js <dossier> <fichier.js> [NOM_DE_VARIABLE]');
  process.exit(1);
}

const lignes = [];
for (const fichier of fs.readdirSync(dossier).sort()) {
  const type = TYPES[path.extname(fichier).toLowerCase()];
  if (!type) continue;
  const nom = path.basename(fichier, path.extname(fichier));
  const base64 = fs.readFileSync(path.join(dossier, fichier)).toString('base64');
  lignes.push(`  ${JSON.stringify(nom)}: 'data:${type};base64,${base64}',`);
  console.log(`${nom} (${Math.round((base64.length * 3) / 4 / 1024)} Ko)`);
}

const entete = `// Fichier fabriqué par outils/images-en-js.js à partir de ${dossier.replace(/\\/g, '/')} : ne pas modifier à la main.\n`;
const debut = enModule ? `export const ${variable}` : `window.${variable}`;
fs.writeFileSync(sortie, `${entete}${debut} = {\n${lignes.join('\n')}\n};\n`);
console.log(`${lignes.length} image(s) → ${sortie}`);
