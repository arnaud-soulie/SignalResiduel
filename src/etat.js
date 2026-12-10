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
  /** Vrai après la coupure (tag # horloge: calme) : la mémoire vive est éteinte. */
  calme: false,
  /** Température de base du moyeu en °C (tag # temp), ou null si non renseignée. */
  tempBase: null,
  /** Perte cumulée en °C causée par les décharges du condensateur de secours. */
  decalageTemp: 0,
  /** Énergie de base du relais (tag # energie), avant pertes cumulées du condensateur. */
  energieBase: 1,
  /** Perte cumulée d'énergie causée par les décharges du condensateur (remise à 0 au retour du réacteur). */
  decalageEnergie: 0,
  /** Clés des secteurs consultés au cycle courant (pour la corrosion et la reprise). */
  derniersRelus: [],
  /** Clés des pièces jointes scellées au cycle 6 (pour le faisceau et les archives). */
  piecesScellees: [],
  /** Dernière valeur transmise à # horloge (pour les instantanés de sauvegarde). */
  horlogeActuelle: '',
  /** Dernière ligne affichée à l'écran ({ texte, mode, orateur }, pour restaurer le pupitre). */
  derniereLigne: null,
};

/** Ce que le décor et le son ont besoin de savoir. Écrit par le déroulé, lu par visuel/ et son/. */
export const ambiance = {
  /** Tag global # decor (réglage de l'ancienne version ; les décors sont maintenant des images). */
  decor: 'naine',
  /** Force de la tempête (tag # tempete) : un grondement, sans effet visuel aujourd'hui. */
  tempete: 0.1,
  /** Éclair (une tempête, une mort) : 1 puis décroît tout seul ; le décor s'éclaire un instant. */
  eclat: 0,
  /** Énergie du relais, de 0 à 1 (tag # energie). */
  energie: 1,
  /** Intensité du froid dans l'abri, de 0 (chaud) à 1 (glacial, sous 6 °C) : pilote le givre discret. */
  froid: 0,
  /** Ce qui reste de MNÉMÉ (de 1 à 0,25) : baisse quand un souvenir meurt. */
  soi: 1,
  /** 1 pendant que MNÉMÉ parle. */
  parle: 0,
  /** Le mot dont le souvenir est dans l'iris ({ w, v, alive }, objet de la mémoire), ou null. */
  souvenir: null,
  /** La vie d'un mot tout juste rappelé (vie_relu) : le souvenir est net à cette vie-là. */
  vieMax: 3,
};
