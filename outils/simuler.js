// Joue l'histoire des milliers de fois avec des choix au hasard, avec les mêmes règles que le jeu,
// pour vérifier que chaque fin est atteignable et repérer les problèmes de texte.
// Usage (depuis la racine du dépôt) :
//   npm run simuler                      → 2000 parties : répartition des fins + vérifications
//   npm run simuler -- 500               → 500 parties
//   npm run simuler -- --lire            → une partie au hasard, en entier (transcription)
//   npm run simuler -- --lire Lise,berceuse   → une partie qui relit ces mots en priorité
//   npm run simuler -- --fichier autre.ink    → simule un autre fichier .ink
//   npm run simuler -- --plan "sas,MNÉMÉ|Iakov,cuve|attends,MNÉMÉ|somnifère|MNÉMÉ,attends"
//                                        → une partie avec exactement ces relectures, accalmie par accalmie
// (« node outils/simuler.js … » marche aussi.)
import path from 'node:path';
import { preparer } from './simulation.js';

const args = process.argv.slice(2);
const iPlan = args.indexOf('--plan');
const plan =
  iPlan >= 0
    ? (args[iPlan + 1] || '').split('|').map((x) =>
        x
          .split(',')
          .map((w) => w.trim())
          .filter(Boolean),
      )
    : null;
const lire = args.includes('--lire') || !!plan;
const iFichier = args.indexOf('--fichier');
const valeurs = new Set([iPlan, iFichier].filter((i) => i >= 0).map((i) => args[i + 1]));
const prefere = (plan ? '' : args.find((a) => !a.startsWith('--') && isNaN(+a) && !valeurs.has(a)) || '')
  .split(',')
  .filter(Boolean);
const N = lire ? 1 : +args.find((a) => /^\d+$/.test(a)) || 2000;
const fichier = iFichier >= 0 ? path.resolve(args[iFichier + 1]) : undefined;

let histoire;
try {
  histoire = preparer(fichier);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

const strategies = ['hasard', 'hasard', 'cles', 'souvenirs'];
const fins = {};
const exemple = {};
for (let i = 0; i < N; i++) {
  const strat = plan ? 'plan' : lire ? (prefere.length ? 'prefere' : 'hasard') : strategies[i % strategies.length];
  const r = histoire.partie(strat, { plan: plan || [], prefere });
  if (lire) {
    console.log(r.transcription.join('\n'));
    console.log('\n== ' + r.fin + ' · survivants : ' + r.survivants.join(', '));
  }
  fins[r.fin] = (fins[r.fin] || 0) + 1;
  if (!exemple[r.fin]) exemple[r.fin] = r.survivants.join(', ');
}
if (!lire) {
  const { lexique, vieInitiale, vieRelu, tampon, tamponRapport } = histoire;
  const infoRapport = tamponRapport && tamponRapport !== tampon ? `, rapport ${tamponRapport}` : '';
  console.log(
    `${N} parties simulées (lexique : ${lexique.cles.length} mots-clés, ${lexique.souvenirs.length} souvenirs ; vie ${vieInitiale}, relu ${vieRelu}, tampon ${tampon}${infoRapport})\n`,
  );
  for (const [f, n] of Object.entries(fins).sort((a, b) => b[1] - a[1]))
    console.log(`  ${((100 * n) / N).toFixed(1).padStart(5)} %  ${f}    ex. survivants : ${exemple[f]}`);
  const jamais = histoire.toutesLesFins.filter((f) => !fins[f]);
  if (jamais.length)
    console.log(
      '\n  Jamais atteintes au hasard : ' +
        jamais.join(', ') +
        ' (essayez --plan pour vérifier qu’elles restent possibles)',
    );
  console.log(`\n${histoire.lignesVues.size} lignes différentes affichées.`);
}
histoire.avertissements.forEach((a) => console.warn('Avertissement : ' + a));
if (histoire.problemes.size) {
  console.log('\nÀ vérifier :');
  histoire.problemes.forEach((p) => console.log('  - ' + p));
}
