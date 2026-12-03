// L'état partagé du jeu. Un seul endroit, pour que chaque module sache où lire et écrire.

/** La partie en cours. */
export const etat = {
  /** L'histoire chargée (voir chargerHistoire dans moteur/histoire.js), ou null. */
  histoire: null,
  /** L'histoire Ink en cours de lecture (objet inkjs Story). */
  story: null,
  /** La mémoire de MNÉMÉ (voir moteur/memoire.js). */
  memoire: null,
  /** 'compose' quand le joueur choisit ses mots, 'busy' sinon. */
  phase: undefined,
  /** Les mots posés dans le tampon (objets de la mémoire). */
  selection: [],
  /** Consigne à afficher au prochain tour (tag # consigne). */
  consigne: '',
  /** Vrai pendant le pic de la tempête (tag # horloge: pic) : les mots meurent plus vite à l'écran. */
  picMaintenant: false,
};

/** Ce que le décor et le son ont besoin de savoir. Écrit par le déroulé, lu par visuel/ et son/. */
export const ambiance = {
  /** 'naine' (naine brune) ou 'glace' (bloc de glace), tag global # decor. */
  decor: 'naine',
  /** Force de la tempête (tag # tempete). */
  tempete: 0.1,
  /** Éclair de la tempête, 1 puis décroît tout seul. */
  eclat: 0,
  /** Énergie du relais, de 0 à 1 (tag # energie). */
  energie: 1,
  /** Ce qui reste de MNÉMÉ (de 1 à 0,25) : baisse quand un souvenir meurt. */
  soi: 1,
  /** 1 pendant que MNÉMÉ parle. */
  parle: 0,
};
