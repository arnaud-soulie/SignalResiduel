// Lecture du texte Ink : mots entre crochets, tags, listes de mots.
// Module « pur » : il ne touche pas à la page. Le jeu, le simulateur et les tests l'utilisent.

/** Met un texte sous une forme comparable (accents unifiés, espaces retirés aux bouts). */
export const normaliser = (s) => String(s).normalize('NFC').trim();

/** « a, b , c » → ['a', 'b', 'c'] (normalisés, sans vides). */
export const decouperListe = (x) =>
  String(x || '')
    .split(',')
    .map(normaliser)
    .filter(Boolean);

/**
 * Tags Ink → paires [clé en minuscules, valeur].
 * « ajoute: Lise, berceuse » → ['ajoute', 'Lise, berceuse'] ; « narration » → ['narration', ''].
 */
export function lireTags(tags) {
  return tags.map((t) => {
    t = normaliser(t);
    const i = t.indexOf(':');
    return i < 0 ? [t.toLowerCase(), ''] : [t.slice(0, i).trim().toLowerCase(), t.slice(i + 1).trim()];
  });
}

const MOT_ENTRE_CROCHETS = /\[([^\]/]+)(?:\/([^\]]*))?\]|[^[]+|\[/g;

/**
 * Découpe une ligne en morceaux : texte simple, ou mot du lexique écrit [mot] ou [mot/remplaçant].
 * « Il y a [Lise/quelqu'un] ici » → [{texte:'Il y a '}, {texte:'Lise', mot:'Lise', remplacant:"quelqu'un"}, {texte:' ici'}]
 */
export function segmenter(ligne) {
  const morceaux = [];
  String(ligne).replace(MOT_ENTRE_CROCHETS, (m, mot, remplacant) => {
    morceaux.push(mot === undefined ? { texte: m } : { texte: mot, mot, remplacant });
    return m;
  });
  return morceaux;
}

/**
 * Le lexique de l'histoire : mots-clés (K) et souvenirs (I).
 * cle(mot) retrouve l'orthographe officielle d'un mot, sans tenir compte des majuscules ; null s'il est inconnu.
 */
export function creerLexique(cles, souvenirs) {
  const tous = cles.concat(souvenirs);
  return {
    cles,
    souvenirs,
    tous,
    cle(mot) {
      const m = normaliser(mot).toLowerCase();
      return tous.find((k) => k.toLowerCase() === m) ?? null;
    },
  };
}
