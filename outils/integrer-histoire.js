// Vérifie que l'histoire compile, puis la recopie dans jeu/index.html
// (pour que la page fonctionne seule, sans serveur, et pour l'artefact publié).
// Usage : node outils/integrer-histoire.js
const fs = require('fs');
const path = require('path');
const { RACINE, FICHIER_INK, compiler } = require('./commun');

const PAGE = path.join(RACINE, 'jeu', 'index.html');
const { source, erreurs, avertissements } = compiler();
avertissements.forEach(a => console.warn('  ' + a));
if (erreurs.length) {
  console.error('L’histoire ne compile pas :');
  erreurs.forEach(e => console.error('  ' + e));
  process.exit(1);
}
if (/<\/script/i.test(source)) { console.error('Le texte ne doit pas contenir « </script ».'); process.exit(1); }

const page = fs.readFileSync(PAGE, 'utf8');
const re = /(\/\/ HISTOIRE:DEBUT[^\n]*\n)[\s\S]*?(\n\/\/ HISTOIRE:FIN)/;
if (!re.test(page)) { console.error('Marqueurs HISTOIRE:DEBUT / HISTOIRE:FIN introuvables dans jeu/index.html'); process.exit(1); }
fs.writeFileSync(PAGE, page.replace(re, (m, a, b) => a + source.replace(/\s+$/, '') + b));
console.log('OK : ' + path.relative(RACINE, FICHIER_INK) + ' intégrée dans jeu/index.html');
