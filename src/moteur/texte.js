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

const NOMBRES_FR = {
  zéro: 0,
  zero: 0,
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  onze: 11,
  douze: 12,
  treize: 13,
  quatorze: 14,
  quinze: 15,
  seize: 16,
  'dix-sept': 17,
  'dix-huit': 18,
  'dix-neuf': 19,
  vingt: 20,
  trente: 30,
  quarante: 40,
  cinquante: 50,
};

function secondesEnLettres(texte) {
  const propre = normaliser(texte).toLowerCase().replace(/\s+/g, ' ');
  if (propre in NOMBRES_FR) return NOMBRES_FR[propre];
  const parties = propre.replace(/\s+et\s+/g, '-').split('-');
  if (parties.length === 2 && parties[0] in NOMBRES_FR && parties[1] in NOMBRES_FR) {
    const val = NOMBRES_FR[parties[0]] + NOMBRES_FR[parties[1]];
    return val < 60 ? val : null;
  }
  return null;
}

const RE_HORAIRE =
  /(?<![\p{L}\p{N}])(\d{1,2})\s*h\s*(\d{2})(?:\s*(?:min\s*(\d{1,2})(?:\s*s(?:ec(?:ondes?)?)?)?|et\s+([a-zà-ÿ-]+(?:\s+et\s+[a-zà-ÿ-]+)?)\s+secondes?))?(?![\p{L}\p{N}])/giu;

/**
 * Détecte les repères horaires français dans une chaîne (ex. « 13 h 40 », « 14 h 02 min 05 », « 14 h 02 et cinq secondes »).
 * Renvoie [{ label, ordre }] avec ordre en secondes depuis minuit, dédupliqué par label.
 */
export function extraireHoraires(texte) {
  const vus = new Set();
  const resultats = [];
  for (const m of String(texte || '').matchAll(RE_HORAIRE)) {
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h > 23 || min > 59) continue;
    let sec = 0;
    let avecSec = false;
    if (m[3] !== undefined) {
      const s = Number(m[3]);
      if (s <= 59) {
        sec = s;
        avecSec = true;
      }
    } else if (m[4] !== undefined) {
      const s = secondesEnLettres(m[4]);
      if (s !== null && s <= 59) {
        sec = s;
        avecSec = true;
      }
    }
    const hh = String(h).padStart(2, '0');
    const mm = String(min).padStart(2, '0');
    const ss = String(sec).padStart(2, '0');
    const label = avecSec ? `${hh} h ${mm} min ${ss}` : `${hh} h ${mm}`;
    if (vus.has(label)) continue;
    vus.add(label);
    resultats.push({ label, ordre: h * 3600 + min * 60 + sec });
  }
  return resultats;
}

const NIVEAUX_ALERTE = new Set(['CRIT', 'WARN', 'INFO']);

/**
 * Analyse la réponse de alerte_rapport() (« CRIT::… », « WARN::… » ou « INFO::… »).
 * Restreint strictement le niveau à une liste blanche pour éviter toute injection d'attribut HTML.
 */
export function analyserAlerte(brut) {
  const propre = String(brut || '').trim();
  if (!propre) return null;
  const i = propre.indexOf('::');
  if (i < 0) return { niveau: 'INFO', texte: propre };
  const brutNiveau = propre.slice(0, i).trim().toUpperCase();
  const niveau = NIVEAUX_ALERTE.has(brutNiveau) ? brutNiveau : 'INFO';
  const texte = propre.slice(i + 2).trim();
  return texte ? { niveau, texte } : null;
}

/** Empreinte courte déterministe (double FNV-1a 32 bits en hexadécimal) pour identifier un texte ou un JSON Ink. */
export function empreinte(texte) {
  const s = String(texte || '');
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ((c + i) & 0xffff), 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}
