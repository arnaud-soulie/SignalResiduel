# Contrat entre l'histoire et le moteur

Ce fichier décrit ce que le jeu (`src/`) attend de l'histoire (`histoire/signal-residuel.ink`), et inversement. C'est la frontière entre ceux qui écrivent et ceux qui codent : tant que ce contrat est respecté, on peut changer l'un sans toucher à l'autre.

**Toute modification de ce contrat se fait dans la même PR des deux côtés** (histoire, code, simulateur si besoin, et ce fichier).

## Ce que le moteur lit dans l'histoire

| Élément Ink | Rôle | Lu par |
| --- | --- | --- |
| `LIST Cles`, `LIST Souvenirs` | Le lexique : mots-clés (liés au rapport) et souvenirs (en italique) ; un mot peut avoir une image de souvenir, `src/images/souvenirs/<mot sans accent>.jpg`. | `moteur_cles()`, `moteur_souvenirs()` |
| `=== function moteur_cles() ===`, `moteur_souvenirs()` | Renvoient chaque liste sous forme de texte « a, b, c ». | `src/moteur/histoire.js` |
| `VAR vie_initiale`, `VAR vie_relu` | Vie d'un mot à son arrivée, et après une relecture. | `src/moteur/histoire.js` |
| `VAR taille_tampon` | Nombre de mots par relecture (6 au plus). | idem |
| `moteur_permanents()` | Les mots qui ne s'usent jamais (facultatif). | idem |
| `VAR composition` | `true` pendant le tour du rapport : le bouton devient « Sceller » et `phrase_rapport(nom)` s'affiche au-dessus des cases de rappel. | `src/moteur/histoire.js` (`enComposition`) |
| `phrase_rapport(nom)` | Phrase ajoutée au rapport par un mot scellé. | `src/interface/lexique.js` |
| `provenance(nom)` | Légende d'un mot, affichée quand on le touche. | `src/interface/lexique.js` |
| `=== message_terrien ===` | Le texte du rapport (volet « Rapport »), ligne par ligne, en glyphes jusqu'au `# decode`. | `src/moteur/histoire.js` |

## Ce que le moteur écrit dans l'histoire

| Fonction Ink | Appelée quand |
| --- | --- |
| `moteur_vider()` puis `moteur_envoyer(nom)` pour chaque mot | Le joueur vient de relire des mots (avant le choix « tampon »). |
| `moteur_mort(nom)` | Un mot vient de mourir à la corrosion. |
| `moteur_vider_faibles()` puis `moteur_faible(nom)` | Après chaque corrosion et chaque `# relu` : les mots qui n'ont plus qu'un point. |

## Choix réservés

- Un choix dont le texte est exactement **`tampon`** : le joueur compose (pose 1 à `taille_tampon` mots et appuie sur Relire / Sceller).
- Un choix dont le texte est exactement **`corrosion`** : fin du cycle, les mots non relus perdent un point, ceux à zéro meurent.
- Tout autre choix s'affiche comme un bouton sous la parole.

## Dans le texte

- `[mot]` : un mot du lexique, en vert s'il vit, en glyphes roses s'il est mort.
- `[mot/autre]` : affiche « autre » si le mot est mort.

## Tags

**En tête du fichier (tags globaux)** : `titre`, `lieu`, `bandeau`, `horloge_avant`, `horloge_pic`, `horloge_calme`, `horloge_debut` et `horloge_fin` (les heures `HH:MM` aux deux bouts de la piste du temps ; sans elles, pas de piste), `pitch` (plusieurs), `regle` (plusieurs), `bouton`, `bouton_relire`, `bouton_sceller`, `tampon`, `mention`, `mention_fin`, `decor` (sans effet depuis la direction « Aurore » : les décors sont des images). Lus par `lireHabillage` dans `src/moteur/histoire.js`.

**Sur une ligne** (traités par `src/partie/deroule.js`) :

| Tag | Effet |
| --- | --- |
| `plan: fichier.jpg` | Affiche la ligne dans la séquence d’ouverture plein écran avec ce décor (`src/images/<fichier>`). Tant que les lignes portent `plan:`, le jeu reste sur l’ouverture (avec bouton « Passer ») ; la première ligne sans `plan:` ouvre l’iris. |
| `cadre: mot` | Facultatif avec `plan:` : affiche en surimpression centrale nette l’image-souvenir de ce mot (`src/images/souvenirs/<mot>.jpg`) dans un cadre optique. |
| `surtitre: texte` | Facultatif avec `plan:` : affiche un court repère de lieu ou d’heure en haut de l’écran d’ouverture. |
| `narration` | Ligne de narration (police machine, grise). |
| `terre` | Réplique en cyan (ancienne version). |
| `ajoute: a, b` | Ces mots arrivent autour de l'iris. |
| `relu: a, b` | Ces mots remontent à `vie_relu`, comme une relecture. |
| `decode: N` | La ligne N du message terrien devient lisible. |
| `horloge: HH:MM`, `horloge: pic`, `horloge: calme` | L'horloge de l'en-tête. Pendant `pic`, les morts s'enchaînent plus vite. |
| `energie: 0..1` | Énergie du relais : les arcs allumés de l’anneau autour de l’iris ; assombrit le décor et l’iris. |
| `tempete: 0..1.4` | Force de la tempête (traînées, souffle). |
| `consigne: texte` | Remplace la consigne du prochain tour du joueur. |
| `faisceaux` | Deux faisceaux : mots-clés vivants et souvenirs vivants. |
| `faisceau: a, b` | Un faisceau avec ces mots (un tag par faisceau). |
| `fin: Titre`, `resume: texte` | Titre et sous-titre de l'écran de fin. |
| `recap_titre: …`, `recap: …` | Blocs de l'écran de fin ; `@message` y est remplacé par le rapport avec ses trous. |

## Comment vérifier

`npm run simuler` joue l'histoire avec les mêmes règles que le jeu et signale les mots inconnus. `npm test` vérifie que l'histoire compile et que toutes les fins sont atteignables.
