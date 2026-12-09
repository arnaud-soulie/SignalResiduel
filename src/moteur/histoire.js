// Chargement d'une histoire Ink : compilation, lexique, réglages, habillage.
// Module « pur » : il reçoit la bibliothèque inkjs en paramètre et ne touche pas à la page.
// Ce que le moteur attend du fichier Ink (fonctions moteur_*, variables, tags) est décrit dans docs/contrat-ink.md.
import { creerLexique, decouperListe, lireTags, segmenter } from './texte.js';

/**
 * Compile un texte Ink (ou accepte un JSON déjà compilé par Inky).
 * Renvoie { json, erreurs, avertissements } ; json est null si l'histoire ne compile pas.
 */
export function compiler(ink, source) {
  source = String(source).replace(/^\uFEFF/, '');
  if (/^\s*\{/.test(source)) {
    new ink.Story(source); // lève une erreur si le JSON n'est pas une histoire valable
    return { json: source, erreurs: [], avertissements: [] };
  }
  const erreurs = [];
  const avertissements = [];
  const options = new ink.CompilerOptions(null, [], false, (m, type) =>
    (type === 2 ? erreurs : avertissements).push(m),
  );
  let story = null;
  try {
    story = new ink.Compiler(source, options).Compile();
  } catch (e) {
    if (!erreurs.length) erreurs.push(String((e && e.message) || e));
  }
  return { json: erreurs.length || !story ? null : story.ToJson(), erreurs, avertissements };
}

/** Appelle une fonction Ink ; renvoie la valeur par défaut si elle n'existe pas ou échoue. */
export function evaluer(story, fonction, args = [], parDefaut = undefined) {
  try {
    return story.EvaluateFunction(fonction, args);
  } catch {
    return parDefaut;
  }
}

/** Vrai pendant le tour où le joueur compose le rapport (VAR composition = true dans l'Ink). */
export function enComposition(story) {
  try {
    return !!story.variablesState.$('composition');
  } catch {
    return false;
  }
}

/** Signale à Ink les mots qui mourront à la prochaine corrosion (fonctions moteur_vider_faibles / moteur_faible). */
export function signalerFaibles(story, memoire) {
  try {
    story.EvaluateFunction('moteur_vider_faibles');
    memoire.faibles().forEach((w) => story.EvaluateFunction('moteur_faible', [w]));
  } catch {
    // ancienne histoire sans ces fonctions : rien à faire
  }
}

/**
 * Compile et lit une histoire. Lève { ink: [erreurs] } si elle ne compile pas.
 * surErreur(message, type) reçoit les erreurs Ink pendant la lecture du message terrien.
 */
export function chargerHistoire(ink, source, nom, surErreur) {
  const { json, erreurs, avertissements } = compiler(ink, source);
  if (avertissements.length) console.warn(avertissements.join('\n'));
  if (erreurs.length || !json) throw { ink: erreurs };

  const s = new ink.Story(json);
  if (surErreur) s.onError = surErreur;
  const cles = decouperListe(s.EvaluateFunction('moteur_cles'));
  const souvenirs = decouperListe(s.EvaluateFunction('moteur_souvenirs'));
  const lexique = creerLexique(cles, souvenirs);

  const variables = s.variablesState;
  const nombre = (k, parDefaut) => {
    const x = +variables.$(k);
    return isFinite(x) && x > 0 ? x : parDefaut;
  };
  const vieInitiale = nombre('vie_initiale', 2);
  const vieRelu = nombre('vie_relu', 3);
  const tampon = Math.min(6, nombre('taille_tampon', 3));
  const tamponRapport = Math.min(6, nombre('taille_rapport', tampon));
  let surcharges = 0;
  try {
    const x = +variables.$('surcharges_initiales');
    if (Number.isFinite(x) && x >= 0) surcharges = Math.floor(x);
  } catch {
    surcharges = 0;
  }

  const permanents = new Set();
  try {
    decouperListe(s.EvaluateFunction('moteur_permanents')).forEach((w) => permanents.add(w));
  } catch {
    // pas de mots permanents dans cette histoire
  }

  // Le message de la Terre (nœud message_terrien) : entrées structurées ('meta', 'section' ou 'ligne').
  // Pour 'ligne', morceaux est une liste de textes simples ou { k: clé du lexique, d: mot tel qu'écrit }.
  const message = [];
  try {
    s.ChoosePathString('message_terrien');
    while (s.canContinue) {
      const t = s.Continue().trim();
      if (!t) continue;
      if (t.startsWith(':: ')) message.push({ type: 'meta', texte: t.slice(3).trim() });
      else if (t.startsWith('## ')) message.push({ type: 'section', texte: t.slice(3).trim() });
      else message.push({ type: 'ligne', morceaux: morceauxDuMessage(t, lexique) });
    }
  } catch (e) {
    console.warn('message_terrien', e);
  }

  return {
    json,
    nom,
    lexique,
    vieInitiale,
    vieRelu,
    tampon,
    tamponRapport,
    surcharges,
    permanents,
    message,
    habillage: lireHabillage(s.globalTags || []),
  };
}

function morceauxDuMessage(ligne, lexique) {
  return segmenter(ligne).map((m) => {
    if (m.mot === undefined) return m.texte;
    const k = lexique.cle(m.mot);
    return k ? { k, d: m.mot } : m.mot;
  });
}

/**
 * Les textes de l'interface, tirés des tags globaux en tête du fichier Ink
 * (titre, lieu, bandeau, horloge_* (dont horloge_debut et horloge_fin, les bornes de la piste du temps), pitch, regle, bouton, mention, mention_fin, decor, tampon, bouton_relire, bouton_sceller).
 */
export function lireHabillage(tagsGlobaux) {
  const H = {};
  for (const [k, v] of lireTags(tagsGlobaux)) (H[k] = H[k] || []).push(v);
  const un = (k, parDefaut) => (H[k] ? H[k][0] : parDefaut);
  return {
    decor: (un('decor', 'naine') || '').toLowerCase(),
    titre: un('titre', 'Signal Résiduel'),
    lieu: un('lieu', ''),
    bandeau: un('bandeau', ''),
    paragraphes: (H.pitch || []).concat(H.regle || []),
    bouton: un('bouton', 'Commencer'),
    mention: un('mention', ''),
    mentionFin: un('mention_fin', ''),
    tampon: un('tampon', ''),
    tamponSceller: un('tampon_sceller', ''),
    relire: un('bouton_relire', 'Relire'),
    sceller: un('bouton_sceller', 'Sceller'),
    orateurDefaut: un('orateur_defaut', 'MNÉMÉ'),
    deleste: un('deleste', 'Secteur mémoire délesté'),
    delestes: un('delestes', 'Secteurs mémoire délestés'),
    horlogeAvant: un('horloge_avant', 'Pic de la tempête dans'),
    horlogePic: un('horloge_pic', 'Pic de la tempête'),
    horlogeCalme: un('horloge_calme', 'Tempête passée'),
    horlogeDebut: un('horloge_debut', ''),
    horlogeFin: un('horloge_fin', ''),
    pistesFins: (H.piste_fin || [])
      .map((ligne) => {
        const i = ligne.indexOf('::');
        if (i < 0) return { titre: ligne.trim(), indice: '' };
        return { titre: ligne.slice(0, i).trim(), indice: ligne.slice(i + 2).trim() };
      })
      .filter((p) => p.titre),
  };
}
