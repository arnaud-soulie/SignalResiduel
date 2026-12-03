# Signal Résiduel — guide d'édition du texte (version Ink)

3 décembre 2026

## En bref

**Tout le texte du jeu vit dans un seul fichier Ink : `histoire/signal-residuel.ink`.** Les répliques, l'ordre des scènes, les mots du lexique, le message de la Terre, les réactions aux mots envoyés, les deuils et les quatre fins y sont. Le moteur (`jeu/index.html`) ne contient plus aucune phrase de l'histoire : il affiche ce qu'Ink raconte et gère le nuage de mots.

- **Écrire** : ouvre `histoire/signal-residuel.ink` dans [Inky](https://github.com/inkle/inky/releases), l'éditeur gratuit d'inkle. Il colore la syntaxe, signale les erreurs ligne par ligne et permet de lire l'histoire à droite au fil de la frappe (dans Inky, les deux choix techniques « tampon » et « corrosion » apparaissent : clique-les pour avancer ; aucun mot n'y est relu ni ne meurt, seul le jeu simule la tempête).
- **Jouer ta version dans le vrai jeu** : ouvre `jeu/index.html` dans un navigateur, clique « Charger une autre histoire » sur l'écran titre et choisis ton `.ink` (ou le `.json` exporté par Inky). Si le fichier contient une erreur, le jeu affiche le numéro de ligne et le message.
- **Rendre ta version permanente** : `node outils/integrer-histoire.js` vérifie le fichier et le recopie dans `jeu/index.html`. Si tu préfères ne pas lancer de commande, pousse le `.ink` et demande-moi de l'intégrer.

Le texte actuel est **provisoire** : c'est celui du prototype v2, transposé tel quel. La réécriture de l'histoire se fait dans ce même fichier.

## Comment l'histoire est construite

**L'histoire est linéaire, mais elle se ramifie par les mots.** Le joueur ne choisit pas de répliques : il choisit les mots que MNÉMÉ relit. Ce choix change ce qu'elle répond, ce qu'elle pleure, ce que devient le message et la fin.

```mermaid
flowchart LR
  P[prologue] --> A[accalmie_N<br/>texte, # decode, # ajoute]
  A --> R["-> relire -><br/>le joueur pose 1 à 3 mots<br/>Ink reçoit envoyes"]
  R --> RE[reponse<br/>combinaisons, puis<br/>réplique de chaque mot]
  RE --> C["-> corroder -><br/>le jeu tue les mots non relus<br/>Ink reçoit morts_recents"]
  C --> D{dernière accalmie ?}
  D -- non --> DE["accalmie suivante :<br/>-> deuils -> d'abord"] --> A
  D -- oui --> F[finale<br/>lisible et riche ?]
  F --> E1[fin_retrouvailles]
  F --> E2[fin_pont]
  F --> E3[fin_memoire]
  F --> E4[fin_silence]
```

**Règles de la corrosion** (réglables en haut du fichier) : un mot apparaît avec `vie_initiale` points (2). Relu, il remonte à `vie_relu` (3). Non relu à la fin d'une accalmie, il perd 1 point ; à 0, il meurt et ne revient plus. Le tampon compte `taille_tampon` cases (3).

## Le fichier, partie par partie

| Partie | Ce qu'elle contient |
| --- | --- |
| 1. Le lexique | `LIST Cles` (mots du message, utiles au vaisseau) et `LIST Souvenirs` (mots intimes, ce que la Terre demande). Les réglages de vie et de tampon. |
| 2. Le message terrien | Le nœud `message_terrien` : 4 lignes affichées en glyphes extraterrestres jusqu'à ce que `# decode: N` les décode. Les mots entre crochets sont les mots-clés ; s'ils meurent, ils redeviennent illisibles dans le bandeau. |
| 3. Le déroulé | `prologue`, `accalmie_1` à `accalmie_4`, `finale`, puis une section par fin. |
| 4. Les tests des fins | Les fonctions `lisible()` (le vaisseau comprend-il ?) et `riche()` (la Terre reçoit-elle des souvenirs ?), et l'aide `souvenirs_recus()`. |
| 5. Les réactions | Le nœud `reponse` (ce que dit MNÉMÉ après chaque relecture), puis un nœud `mot_X` par mot avec deux répliques : `PREMIERE` (première fois qu'on le relit) et `DEUIL` (quand il meurt). |
| Mécanique | `relire`, `corroder`, `deuils` et les fonctions `moteur_*`. À ne pas modifier, sauf pour changer les règles du jeu. |

## La syntaxe dont tu as besoin

**Une ligne de texte simple est une réplique de MNÉMÉ.** Tout le reste se fait avec des tags (`#`) en fin de ligne et des crochets autour des mots du lexique.

| Écriture | Effet à l'écran | Exemple |
| --- | --- | --- |
| texte simple | MNÉMÉ parle (grande police serif) | `Gardien. Pardon de te réveiller.` |
| `# narration` | Narration (police de console) | `Tu retournes au cryosommeil. # narration` |
| `# terre` | Réponse reçue de la Terre (cyan, italique) | `Venez. Nous vous attendons. # terre` |
| `[mot]` | Le mot s'affiche en or s'il vit, en glyphes illisibles s'il est mort | `Tu m’as décrit la [pluie].` |
| `[mot/autre]` | Si le mot est mort, MNÉMÉ dit l'autre formulation | `[Lise/La petite]. La [berceuse/chanson].` |
| `# ajoute: a, b` | Ces mots apparaissent dans le nuage après la ligne | `… une [berceuse]. # ajoute: Lise, berceuse` |
| `# decode: N` | Décode la ligne N du message terrien (1 à 4) | `Je décode la première ligne. # decode: 1` |
| `# horloge: 05:20` | L'horloge du pic (`pic` et `calme` sont des valeurs spéciales) | `# horloge: pic` |
| `# tempete: 0.45` | Intensité de la tempête, de 0 à 1 (1.4 au pic) | `# tempete: 0.7` |
| `# relu: a, b` | Ces mots vivants remontent à `vie_relu` points, comme s'ils venaient d'être relus, et sortent de `faibles` (un rappel fait devant le joueur) | `Attends. Tu m’as dit « attends ». # relu: attends` |
| `# faisceau: a, b` | Un faisceau de transmission qui emporte ces mots ; un tag par faisceau, autant qu'on veut | `Je transmets. # faisceau: {noms(vivants ^ LIST_ALL(Cles))}` |
| `# fin: Titre` et `# resume: …` | Titre et résumé de l'écran final | voir les nœuds `fin_*` |

**L'habillage** (titre, en-tête, étiquette du bandeau, libellés de l'horloge, pitch et règle de l'écran titre, bouton, mentions) se règle par des tags globaux tout en haut du fichier, partie « 0. L'habillage » : `# titre:`, `# lieu:`, `# bandeau:`, `# horloge_avant:`, `# horloge_pic:`, `# horloge_calme:`, `# pitch:` et `# regle:` (répétables, un paragraphe chacun), `# bouton:`, `# mention:`, `# mention_fin:`.

**Décor et énergie** : le tag global `# decor: naine` (naine brune et tempête, par défaut) ou `# decor: glace` (bloc de glace errant en espace profond, sans étoile proche, avec les feux du relais) choisit le fond. Sur une ligne, `# energie: 0.4` (de 0 à 1) baisse progressivement la lumière du décor et de MNÉMÉ ; sous 0.25, l'horloge passe en rouge. `# consigne: …` remplace la consigne affichée sous le nuage pour la prochaine relecture.

**Mots permanents** : `VAR permanents = (MNÉMÉ)` liste les mots que la corrosion ne touche jamais (bordure double dans le nuage).

**Provenance d'un mot** : la fonction `provenance(nom)` renvoie une courte légende (« Micro du module 3, vers 14 h 03 ») affichée près du nuage quand le joueur touche un mot, à n'importe quel moment, sans l'envoyer. Une chaîne vide n'affiche rien.

**Mots faibles** : la liste `faibles` contient les mots tombés à 1 point ; le jeu la met à jour après chaque corrosion. Exemple : `{ faibles ? Lise: [Lise]… je ne suis plus sûre de son âge. }`.

**Tour de composition** : pendant un tour où `composition` vaut `true` (`~ composition = true` dans l'accalmie), chaque mot posé dans le tampon fait apparaître sous le bandeau la phrase renvoyée par la fonction `phrase_rapport(nom)`. Les phrases restent affichées après l'envoi tant que `composition` est vrai, et le bouton d'envoi affiche le libellé du tag global `# bouton_sceller:` (« Sceller ») au lieu de `# bouton_relire:` (« Relire »).

**L'écran final** affiche le titre (`# fin:`), le résumé (`# resume:`) puis des blocs de récapitulatif : chaque `# recap_titre: …` suivi d'un `# recap: …` fait un bloc, autant qu'on veut. Dans `# recap:`, `@message` est remplacé par le texte du bandeau avec ses mots morts en ▒▒▒. Les tags acceptent des expressions Ink entre accolades (`# recap_titre: Clés gardées {LIST_COUNT(vivants ^ LIST_ALL(Cles))}`) ; voir le nœud `recapitulatif`.

**Pour la logique, la syntaxe d'Ink suffit** :

```ink
{ vivants ? Lise: Elle s'appelait [Lise]. | Il y avait une petite. }   // le mot vit-il ?
{ morts ? (Lise, berceuse): Je n'ai plus rien d'elle. }                 // les deux sont morts
{ envoyes ? venez: Tu as choisi « venez ». }                            // relu à l'instant
{ LIST_COUNT(vivants ^ LIST_ALL(Souvenirs)) >= 3: … }                   // compter
```

Les listes à connaître : `vivants` (mots en vie), `morts` (tous les morts), `morts_recents` (morts depuis la dernière accalmie), `envoyes` (mots de la dernière relecture), `deja_dits` (mots dont la réplique `PREMIERE` a déjà été dite).

**Trois pièges** :

1. Dans une ligne de texte, `{`, `}`, `|`, `#` et `//` ont un sens pour Ink. Pour écrire une alternative de mot, utilise `[mot/autre]`, pas `{mot|autre}`.
2. Un mot entre crochets doit exister dans `LIST Cles` ou `LIST Souvenirs`. Les majuscules ne comptent pas (`[Venez]` = `venez`), les accents si.
3. Dans `{ … }`, les noms de listes et de mots s'écrivent sans crochets : `{ vivants ? Lise: … }`.

## Recettes

**Réécrire une réplique** : cherche la phrase dans Inky (Ctrl+F ou Cmd+F) et remplace-la. Pas de guillemets ni de virgules à respecter.

**Répondre à une combinaison de mots** : dans le nœud `reponse`, avant la ligne `-> reactions(envoyes) ->`, ajoute par exemple :

```ink
{ envoyes ? (Lise, berceuse):
    Tu me fais relire [Lise] et sa [berceuse] ensemble. Je crois que tu t'en souviens, un peu.
    ~ deja_dits += (Lise, berceuse)
    -> fin_reponse
}
```

`-> fin_reponse` saute les réactions mot par mot ; sans lui, elles suivent ta réplique. La ligne `deja_dits += …` évite que les répliques `PREMIERE` de ces mots reviennent plus tard.

**Ajouter un mot** : ajoute-le à `LIST Cles` ou `LIST Souvenirs`, écris son nœud `mot_X(moment)` sur le modèle des autres (une réplique `PREMIERE`, une `DEUIL`), ajoute une ligne dans `fiche`, puis fais-le apparaître avec `# ajoute: X` sur une ligne du déroulé. Pour un mot-clé, place-le entre crochets dans `message_terrien`.

**Ajouter une accalmie** : copie un nœud `accalmie_N`, renomme-le, garde les trois appels `-> deuils ->`, `-> relire ->` et `-> corroder ->`, et fais pointer l'accalmie précédente vers lui.

**Changer une fin** : réécris le nœud `fin_*`. Pour changer ce qui y mène, modifie `lisible()`, `riche()` ou l'aiguillage au bas de `finale`. Tu peux créer d'autres fins : un nœud qui se termine par `# fin: …`, `# resume: …` et `-> END`.

**Ajouter un vrai choix de réplique** : un choix Ink ordinaire (`* [Lui mentir]` / `* [Lui dire la vérité]`) s'affiche en boutons sous la parole de MNÉMÉ. Seuls les choix nommés exactement « tampon » et « corrosion » sont réservés au moteur.

## Vérifier son texte

`node outils/simuler.js` joue 2 000 parties au hasard avec les règles du jeu, puis affiche la répartition des fins, les fins jamais atteintes et les erreurs repérées (mot entre crochets absent du lexique, `# ajoute` d'un mot inconnu, erreur Ink). Deux variantes :

- `node outils/simuler.js --lire` : une partie au hasard, en transcription complète, pour relire le texte d'une traite.
- `node outils/simuler.js --plan "MNÉMÉ|descendants,Lise,berceuse|Ithaque,avant,pluie|venez,changé,oublier"` : une partie avec ces relectures, accalmie par accalmie (ce plan mène aux Retrouvailles).

Ajouter `--fichier chemin/vers/autre.ink` simule un autre fichier que `histoire/signal-residuel.ink`.

Avant la première utilisation : `cd outils && npm install` (Node.js requis).

## Où sont les choses

| Chemin | Rôle |
| --- | --- |
| `histoire/signal-residuel.ink` | L'histoire. Le seul fichier à éditer pour le texte. |
| `jeu/index.html` | Le moteur : tempête WebGL, nuage de mots, corrosion, son. Contient une copie de l'histoire pour fonctionner sans serveur. |
| `jeu/lib/ink-full.js` | inkjs 2.4.0 (licence MIT), qui compile et joue l'Ink dans le navigateur. |
| `outils/integrer-histoire.js` | Vérifie l'histoire et la recopie dans `jeu/index.html`. |
| `outils/simuler.js` | Simule des parties pour vérifier les fins et le texte. |
| `prototypes/v1`, `prototypes/v2` | Les anciens prototypes, texte codé en dur, gardés pour mémoire. |

Si `jeu/index.html` est servi par un serveur web local depuis la racine du dépôt (par exemple `npx serve .`), il lit directement `histoire/signal-residuel.ink` : il suffit de recharger la page après chaque modification.
