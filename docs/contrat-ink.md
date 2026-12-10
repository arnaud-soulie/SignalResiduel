# Contrat entre l'histoire et le moteur

Ce fichier décrit ce que le jeu (`src/`) attend de l'histoire (`histoire/signal-residuel.ink`), et inversement. C'est la frontière entre ceux qui écrivent et ceux qui codent : tant que ce contrat est respecté, on peut changer l'un sans toucher à l'autre.

**Toute modification de ce contrat se fait dans la même PR des deux côtés** (histoire, code, simulateur si besoin, et ce fichier).

## Ce que le moteur lit dans l'histoire

| Élément Ink | Rôle | Lu par |
| --- | --- | --- |
| `LIST Cles`, `LIST Souvenirs` | Le lexique : mots-clés (liés au rapport) et souvenirs (en italique) ; un mot peut avoir une image de souvenir, `src/images/souvenirs/<mot sans accent>.jpg`. | `moteur_cles()`, `moteur_souvenirs()` |
| `=== function moteur_cles() ===`, `moteur_souvenirs()` | Renvoient chaque liste sous forme de texte « a, b, c ». | `src/moteur/histoire.js` |
| `VAR vie_initiale`, `VAR vie_relu` | Vie d'un mot à son arrivée, et après une relecture. | `src/moteur/histoire.js` |
| `VAR taille_tampon` | Nombre de secteurs par consultation aux cycles d'enquête (6 au plus). | idem |
| `VAR taille_rapport` | Facultatif : nombre de pièces jointes au tour du scellé (`composition = true`), défaut `taille_tampon`. | idem |
| `VAR surcharges_initiales` | Nombre d'impulsions du condensateur de secours disponibles dans la partie (facultatif, défaut `0`). Permet de remonter un mot affaibli à `vie_relu` (protégé de la corrosion de fin du cycle courant) sans consommer de rappel. | idem |
| `moteur_permanents()` | Les mots qui ne s'usent jamais (facultatif). | idem |
| `VAR composition` | `true` pendant le tour du rapport : le bouton devient « Maintenir · `<bouton_sceller>` » (maintien 1,55 s) et `phrase_rapport(nom)` s'affiche au-dessus des cases de rappel (et en prévisualisation dans le volet Rapport). | `src/moteur/histoire.js` (`enComposition`) |
| `phrase_rapport(nom)` | Phrase ajoutée au rapport par un mot scellé. | `src/interface/lexique.js`, `src/interface/message.js` |
| `provenance(nom)` | Légende d'un mot, affichée quand on le touche. | `src/interface/lexique.js` |
| `a_un_lien(a, b)` | Facultatif : renvoie une valeur vraie (`1` / `true`) si les deux mots forment une paire écrite non encore révélée dans `reponse`. Permet l'indicateur de synergie sur le pupitre et l'orbite. | `src/interface/lexique.js`, `src/interface/orbite.js` |
| `lien_masque(a, b)` | Facultatif : renvoie `1` si les deux secteurs forment une piste que MNÉMÉ tente de dissimuler à l’interface avant son aveu (le fil de synergie s’allume puis s’efface tout en laissant la consultation manuelle active). | `src/interface/lexique.js` |
| `alerte_rapport(a, b, c)` | Facultatif : renvoie l’avis réglementaire en direct du formulaire pour jusqu’à 3 pièces sélectionnées au cycle 6, au format `CRIT::…`, `WARN::…` ou `INFO::…`. | `src/interface/lexique.js`, `src/interface/message.js` |
| `etat_enquete()` | Facultatif : renvoie la frise d’enquête structurée (entrées `heure::statut::texte` ou `heure::statut::texte::source1,source2` séparées par `;;`, où `statut` vaut `fait`, `resolu`, `inconnu` ou `anomalie` et les sources facultatives s’affichent en micro-puces cliquables) pour l’onglet Chronologie du Journal. | `src/interface/journal.js` |
| `moteur_paires_dites()`, `moteur_nb_paires()` | Facultatif : liste des familles de croisements découvertes (normalisées sur les 28 familles canoniques) et nombre total de familles de croisements (pour les Archives locales R7-1402). | `src/interface/archives.js`, `src/partie/deroule.js` |
| `=== message_terrien ===` | Le texte structuré du rapport officiel (volet « Rapport »), ligne par ligne. Les lignes commençant par `:: ` sont des métadonnées d'en-tête ; celles commençant par `\#\# ` (échappées en Ink pour ne pas être lues comme tags `#`) sont des titres de section ; les autres apparaissent en attente de compilation jusqu'au `# decode: N` (où `N` numérote les lignes de contenu à partir de 1). Les `[mot]` dans les lignes de contenu passent en rose barré (`délesté`) si leur secteur mémoire s'éteint. | `src/moteur/histoire.js`, `src/interface/message.js` |

## Ce que le moteur écrit dans l'histoire

| Fonction Ink | Appelée quand |
| --- | --- |
| `moteur_vider()` puis `moteur_envoyer(nom)` pour chaque mot | Le joueur vient de relire des mots (avant le choix « tampon »). |
| `moteur_mort(nom)` | Un mot vient de mourir à la corrosion. |
| `moteur_vider_faibles()` puis `moteur_faible(nom)` | Après chaque corrosion, chaque `# relu` et chaque surcharge : les mots qui n'ont plus qu'un point. |
| `moteur_surcharge(nom)` | Facultatif : appelé quand le joueur utilise le condensateur de secours sur un mot affaibli. |
| `moteur_triage(source, cible)` | Facultatif : appelé quand le joueur déleste volontairement un secteur viable (`source`, vie ≥ 2, 1 fois par cycle maximum) pour transférer sa tension vers `cible` (protégé de la corrosion de fin du cycle courant). |

## Choix réservés

- Un choix dont le texte est exactement **`tampon`** : le joueur compose (pose 1 à `taille_tampon` mots et appuie sur Relire / Sceller).
- Un choix dont le texte est exactement **`corrosion`** : fin du cycle, les mots non relus perdent un point, ceux à zéro meurent.
- Tout autre choix s'affiche comme un bouton sous la parole.

## Dans le texte

- `[mot]` : référence à un secteur mémoire du lexique — en menthe s’il est encore sous tension, en rose barré (`délesté`) s’il a été purgé de la mémoire vive. Les occurrences ordinaires du mot hors crochets ne sont jamais altérées dans la parole de MNÉMÉ.
- `[mot/autre]` : affiche « autre » en rose si le secteur mémoire correspondant a été délesté.

## Tags

**En tête du fichier (tags globaux)** : `titre`, `lieu`, `bandeau`, `horloge_avant`, `horloge_pic`, `horloge_calme`, `horloge_debut` et `horloge_fin` (les heures `HH:MM` aux deux bouts de la piste du temps ; sans elles, pas de piste), `pitch` (plusieurs), `regle` (plusieurs), `bouton`, `bouton_relire`, `bouton_sceller`, `tampon`, `tampon_sceller` (libellé affiché au-dessus des cases au tour du scellé), `piste_fin` (plusieurs, au format `Titre :: indice`, pour afficher la matrice des fins dans Archives R7-1402), `orateur_defaut` (nom affiché sur les répliques par défaut, `MNÉMÉ` sinon), `deleste` / `delestes` (préfixe affiché lorsqu’un ou plusieurs secteurs mémoire s’effacent en fin de cycle), `mention`, `mention_fin`, `decor` (sans effet depuis la direction « Aurore » : les décors sont des images). Lus par `lireHabillage` dans `src/moteur/histoire.js`.

**Sur une ligne** (traités par `src/partie/deroule.js`) :

| Tag | Effet |
| --- | --- |
| `plan: fichier.jpg` | Affiche la ligne dans la séquence d’ouverture plein écran avec ce décor (`src/images/<fichier>`). Tant que les lignes portent `plan:`, le jeu reste sur l’ouverture (avec bouton « Passer ») ; la première ligne sans `plan:` ouvre l’iris. |
| `cadre: mot` | Facultatif avec `plan:` : affiche en surimpression centrale nette l’image-souvenir de ce mot (`src/images/souvenirs/<mot>.jpg`) dans un cadre optique. |
| `surtitre: texte` | Facultatif avec `plan:` : affiche un court repère de lieu ou d’heure en haut de l’écran d’ouverture. |
| `narration` | Ligne de narration extérieure / geste physique du joueur (sans badge d’orateur, italique discret à filet latéral). |
| `archive: source` | Extrait direct d’un enregistrement (micro, caméra, interphone, journal) rejoué par la console : badge cyan `● ARCHIVE · <source>`, filet cyan, léger clic de bande. |
| `voix: Nom` | Parole directe d’un personnage humain (ex. `voix: Mira`) : badge chaud au nom du personnage. |
| `memoire` (ou `memoire: repère`) | Flash de mémoire humaine involontaire du protagoniste (badge ivoire `Souvenir · …`, italique chaleureux). |
| `usine` (ou `usine: libellé`) | Réplique de la version d’usine froide et impersonnelle : badge monospace froid, iris figé, coupure de la nappe sonore chaude. |
| `radio: source` (ou `terre`) | Transmission radio / balise (ex. réponse retour du relais 6) : badge et style monospace cyan. |
| `hesitation` | Marque une brève hésitation optique et sonore (chute de lueur de l’iris + micro-pause) avant la réplique. |
| `temp: N` | Température du moyeu en °C (affichée dans la barre d’état ; pilote le givre discret sous 10 °C). |
| `souvenir: mot` (ou `aucun`) | Affiche nettement l’image de ce secteur dans l’iris (ex. flash `# memoire:` ou réveil d’un personnage), ou vide l’iris (`aucun`). L’iris se vide aussi automatiquement sur `horloge: calme` et `usine`. |
| `ajoute: a, b` | Ces secteurs mémoire arrivent autour de l’iris. |
| `relu: a, b` | Ces secteurs remontent à `vie_relu`, comme après une consultation. |
| `gain_surcharge: N` | Ajoute `N` impulsion(s) au condensateur de secours (ex. énergie récupérée sur un autre circuit). |
| `decode: N` | La N-ième ligne de contenu de `message_terrien` se compile et devient lisible dans le volet Rapport. |
| `horloge: HH:MM`, `horloge: pic`, `horloge: calme` | L’horloge de l’en-tête. Pendant `pic`, le délestage s’accélère. |
| `energie: 0..1` | Énergie du relais : les arcs allumés de l’anneau autour de l’iris ; assombrit le décor et l’iris. |
| `tempete: 0..1.4` | Force de la tempête (grondement sonore et bref éclair ; sans traînées visuelles dans la version actuelle). |
| `consigne: texte` | Remplace la consigne du prochain tour du joueur. |
| `faisceaux` | Deux faisceaux : mots-clés vivants et souvenirs vivants. |
| `faisceau_rapport` | Émet un faisceau radio centré portant les pièces jointes scellées au cycle 6, pendant que le nuage s’efface. |
| `faisceau: a, b` | Un faisceau avec ces mots (un tag par faisceau). |
| `fin: Titre`, `resume: texte` | Titre et sous-titre de l’écran de fin. |
| `recap_titre: …`, `recap: …` | Blocs de l’écran de fin ; `@message` y est remplacé par le rapport avec ses mentions `[délesté]`. |

## Comment vérifier

`npm run simuler` joue l'histoire avec les mêmes règles que le jeu et signale les mots inconnus. `npm test` vérifie que l'histoire compile et que toutes les fins sont atteignables.
