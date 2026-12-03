// Joue l'histoire des milliers de fois avec des choix au hasard, avec les mêmes règles que le jeu,
// pour vérifier que chaque fin est atteignable et repérer les problèmes de texte.
// Usage :
//   node outils/simuler.js            → 2000 parties : répartition des fins + vérifications
//   node outils/simuler.js 500        → 500 parties
//   node outils/simuler.js --lire     → une partie au hasard, en entier (transcription)
//   node outils/simuler.js --lire Lise,berceuse  → une partie qui relit ces mots en priorité
//   node outils/simuler.js --fichier autre.ink   → simule un autre fichier .ink
//   node outils/simuler.js --plan "MNÉMÉ|descendants,Lise,berceuse|Ithaque,avant,pluie|venez,changé,oublier"
//                                     → une partie avec exactement ces relectures, accalmie par accalmie
const { ink, compiler } = require('./commun');

const args = process.argv.slice(2);
const iPlan = args.indexOf('--plan');
const plan = iPlan >= 0 ? (args[iPlan + 1] || '').split('|').map(x => x.split(',').map(w => w.trim()).filter(Boolean)) : null;
const lire = args.includes('--lire') || !!plan;
const valeurs = new Set(['--plan', '--fichier'].map(o => args[args.indexOf(o) + 1]).filter((v, i) => args.includes(['--plan', '--fichier'][i])));
const prefere = (plan ? '' : args.find(a => !a.startsWith('--') && isNaN(+a) && !valeurs.has(a)) || '').split(',').filter(Boolean);
const N = lire ? 1 : (+args.find(a => /^\d+$/.test(a)) || 2000);

const iFichier = args.indexOf('--fichier');
const fichier = iFichier >= 0 ? require('path').resolve(args[iFichier + 1]) : undefined;
const { story: compilee, erreurs, avertissements } = compiler(fichier);
if (erreurs.length) { console.error('L’histoire ne compile pas :\n  ' + erreurs.join('\n  ')); process.exit(1); }
const json = compilee.ToJson();
const nouvelle = () => new ink.Story(json);

const s0 = nouvelle();
const decoupe = x => String(x || '').split(',').map(t => t.normalize('NFC').trim()).filter(Boolean);
const CLES = decoupe(s0.EvaluateFunction('moteur_cles'));
const SOUVENIRS = decoupe(s0.EvaluateFunction('moteur_souvenirs'));
const LEXIQUE = CLES.concat(SOUVENIRS);
const VIE0 = +s0.variablesState.$('vie_initiale') || 2;
const VIE1 = +s0.variablesState.$('vie_relu') || 3;
const TAMPON = +s0.variablesState.$('taille_tampon') || 3;
let PERM = new Set();
try { PERM = new Set(decoupe(s0.EvaluateFunction('moteur_permanents'))); } catch (e) {}
const cle = w => LEXIQUE.find(k => k.toLowerCase() === w.normalize('NFC').trim().toLowerCase());

const problemes = new Set();
const fins = {};
const lignesVues = new Set();

function partie(strategie) {
  const s = nouvelle();
  s.onError = (m, t) => { if (t === 2) problemes.add('Erreur Ink : ' + m); };
  const nuage = new Map(); const morts = new Set(); const releves = new Set();
  let fin = '(pas de # fin)', relus = [], tour = 0;
  const transcription = [];
  while (true) {
    while (s.canContinue) {
      const texte = s.Continue().trim();
      const tags = s.currentTags.map(t => t.trim());
      if (texte) {
        lignesVues.add(texte);
        for (const m of texte.matchAll(/\[([^\]\/]+)(?:\/[^\]]*)?\]/g)) if (!cle(m[1])) problemes.add(`Mot entre crochets absent du lexique : [${m[1]}] dans « ${texte.slice(0, 60)}… »`);
        const affiche = texte.replace(/\[([^\]\/]+)(?:\/([^\]]*))?\]/g, (m, w, alt) => { const k = cle(w); return k && morts.has(k) ? (alt !== undefined ? alt : '▒'.repeat(w.length)) : w; });
        transcription.push((tags.includes('narration') ? '   § ' : tags.includes('terre') ? '   ~ ' : '') + affiche);
      }
      for (const t of tags) {
        const [k, v = ''] = t.split(/:(.*)/).map(x => x.trim());
        if (k === 'ajoute') for (const w of v.split(',').map(x => x.trim()).filter(Boolean)) {
          const kk = cle(w); if (!kk) { problemes.add('# ajoute : mot absent du lexique : ' + w); continue; }
          if (!morts.has(kk) && !nuage.has(kk)) nuage.set(kk, PERM.has(kk) || releves.has(kk) ? VIE1 : VIE0);
        }
        if (k === 'relu') {
          for (const w of v.split(',').map(x => x.trim()).filter(Boolean)) {
            const kk = cle(w); if (!kk) { problemes.add('# relu : mot absent du lexique : ' + w); continue; }
            if (morts.has(kk)) continue;
            if (nuage.has(kk)) nuage.set(kk, Math.max(nuage.get(kk), VIE1)); else releves.add(kk);
          }
          try { s.EvaluateFunction('moteur_vider_faibles'); for (const [w, x] of nuage) if (x === 1 && !PERM.has(w)) s.EvaluateFunction('moteur_faible', [w]); } catch (e) {}
          transcription.push('   [relu] ' + v);
        }
        if (k === 'fin') fin = v;
        if (k === 'recap_titre') transcription.push('   [récap] ' + v);
        if (k === 'recap') transcription.push('           ' + v);
        if (k === 'faisceau') transcription.push('   [faisceau] ' + v);
      }
    }
    const choix = s.currentChoices;
    if (!choix.length) break;
    const t = choix.find(c => c.text === 'tampon'), c = choix.find(c => c.text === 'corrosion');
    if (t) {
      const vivants = [...nuage.keys()].sort(() => Math.random() - 0.5);
      const n = 1 + Math.floor(Math.random() * TAMPON);
      const ordre = strategie === 'prefere' ? vivants.sort((a, b) => prefere.indexOf(b) - prefere.indexOf(a))
        : strategie === 'cles' ? vivants.sort((a, b) => CLES.includes(b) - CLES.includes(a))
        : strategie === 'souvenirs' ? vivants.sort((a, b) => SOUVENIRS.includes(b) - SOUVENIRS.includes(a))
        : vivants;
      relus = ordre.slice(0, strategie === 'hasard' ? n : TAMPON);
      if (strategie === 'plan') {
        relus = (plan[tour] || []).map(w => cle(w) || w);
        relus.filter(w => !nuage.has(w)).forEach(w => problemes.add(`Plan, accalmie ${tour + 1} : « ${w} » n’est pas dans le nuage (absent ou mort)`));
        relus = relus.filter(w => nuage.has(w)).slice(0, TAMPON);
      }
      tour++;
      transcription.push('\n>> Le joueur relit : ' + relus.join(' · '));
      s.EvaluateFunction('moteur_vider');
      relus.forEach(w => s.EvaluateFunction('moteur_envoyer', [w]));
      s.ChooseChoiceIndex(t.index);
    } else if (c) {
      const mortsDuTour = [];
      for (const [w, v] of [...nuage]) {
        const nv = relus.includes(w) || PERM.has(w) ? VIE1 : v - 1;
        if (nv <= 0) { nuage.delete(w); morts.add(w); mortsDuTour.push(w); s.EvaluateFunction('moteur_mort', [w]); } else nuage.set(w, nv);
      }
      try { s.EvaluateFunction('moteur_vider_faibles'); for (const [w, v] of nuage) if (v === 1 && !PERM.has(w)) s.EvaluateFunction('moteur_faible', [w]); } catch (e) {}
      if (mortsDuTour.length) transcription.push('   § Corrompus : ' + mortsDuTour.join(', '));
      transcription.push('');
      s.ChooseChoiceIndex(c.index);
    } else {
      const k = Math.floor(Math.random() * choix.length);
      transcription.push('>> Choix : ' + choix[k].text);
      s.ChooseChoiceIndex(choix[k].index);
    }
  }
  return { fin, survivants: [...nuage.keys()], transcription };
}

const strategies = ['hasard', 'hasard', 'cles', 'souvenirs'];
let exemple = {};
for (let i = 0; i < N; i++) {
  const strat = plan ? 'plan' : lire ? (prefere.length ? 'prefere' : 'hasard') : strategies[i % strategies.length];
  const r = partie(strat);
  if (lire) { console.log(r.transcription.join('\n')); console.log('\n== ' + r.fin + ' · survivants : ' + r.survivants.join(', ')); }
  fins[r.fin] = (fins[r.fin] || 0) + 1;
  if (!exemple[r.fin]) exemple[r.fin] = r.survivants.join(', ');
}
if (!lire) {
  console.log(`${N} parties simulées (lexique : ${CLES.length} mots-clés, ${SOUVENIRS.length} souvenirs ; vie ${VIE0}, relu ${VIE1}, tampon ${TAMPON})\n`);
  for (const [f, n] of Object.entries(fins).sort((a, b) => b[1] - a[1])) console.log(`  ${(100 * n / N).toFixed(1).padStart(5)} %  ${f}    ex. survivants : ${exemple[f]}`);
  const toutes = compiler(fichier).source.split("\n").filter(l => !/^\s*\/\//.test(l)).flatMap(l => [...l.matchAll(/#\s*fin:\s*([^#]+)/g)].map(m => m[1].trim()));
  const jamais = toutes.filter(f => !fins[f]);
  if (jamais.length) console.log('\n  Jamais atteintes au hasard : ' + jamais.join(', ') + ' (essayez --plan pour vérifier qu’elles restent possibles)');
  console.log(`\n${lignesVues.size} lignes différentes affichées.`);
}
avertissements.forEach(a => console.warn('Avertissement : ' + a));
if (problemes.size) { console.log('\nÀ vérifier :'); problemes.forEach(p => console.log('  - ' + p)); }
