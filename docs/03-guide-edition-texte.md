# Signal Résiduel — guide d'édition du texte

3 décembre 2026

## En bref

**Tout le texte du jeu tient dans un seul fichier, `index.html`, dans un bloc d'une cinquantaine de lignes marqué `// ---------- données`.** Tu peux l'éditer dans n'importe quel éditeur de texte (Bloc-notes, TextEdit, VS Code) sans toucher au reste du code. Ensuite, tu ouvres le fichier dans ton navigateur pour jouer ta version.

- **Le fichier** : `signal-residuel/prototype-v2/index.html`, dans les fichiers du projet (la Bibliothèque). Il est aussi joint à mon message.
- **La règle d'or** : tu ne modifies que ce qui est entre apostrophes droites `'…'`. Dans ton texte, utilise toujours l'apostrophe typographique `’` (comme dans *l’eau*), jamais l'apostrophe droite `'`, sinon le jeu ne démarre plus.
- **Ce qui n'est pas encore éditable facilement** : les textes des 4 fins sont mélangés au code (fonction `finale`). Pour les changer, écris-moi le nouveau texte et je l'intègre.

*Suite proposée* : si tu veux écrire beaucoup, je peux déplacer tout le texte (fins comprises) dans un fichier séparé en texte simple, ou passer à Ink comme prévu dans le document de conception. Tu n'aurais alors plus aucune syntaxe de code à respecter.

## Comment le jeu est construit

**L'histoire est linéaire, mais elle se ramifie par les mots.** Il n'y a pas de choix de réplique : ce sont les mots que le joueur relit, et ceux qu'il laisse mourir, qui changent ce que MNÉMÉ dit, ce que le message devient et la fin.

```mermaid
flowchart LR
  P[Prologue<br/>1re liste du SCRIPT] --> A[Accalmie<br/>sa liste du SCRIPT]
  A --> T[Tampon blindé<br/>tu poses 1 à 3 mots]
  T --> R[MNÉMÉ réagit<br/>réplique f ou AGAIN]
  R --> C[Corrosion<br/>relu : 3 points, sinon −1, à 0 il meurt]
  C --> D{4e accalmie ?}
  D -- non : @loss, puis suite --> A
  D -- oui --> F[Finale : deux tests<br/>Lisible : descendants, venez, 5 clés sur 7<br/>Riche : au moins 3 souvenirs sur 5]
  F --> E1[Les retrouvailles<br/>lisible et riche]
  F --> E2[Le pont<br/>lisible seulement]
  F --> E3[La mémoire<br/>riche seulement]
  F --> E4[Le silence<br/>ni l’un ni l’autre]
```

Les embranchements viennent de quatre endroits : la réplique propre à chaque mot envoyé, les formulations de rechange `{mot|autre}` quand un mot est mort, les répliques de deuil `@loss` au début de l'accalmie suivante, et les deux tests de la finale. Un mot commence avec 2 points, le pic de la tempête tue à la fin de la 4e accalmie tout ce qui est à 0.

## Les blocs à éditer

**Le bloc `données` contient cinq parties, dans cet ordre.** Les numéros de ligne correspondent à la version publiée aujourd'hui.

| Bloc | Ligne | Ce qu'il contient | Ce que tu peux y faire |
| --- | --- | --- | --- |
| `LEX` | 110 | Les 13 mots du lexique. Pour chacun : son type (`'K'` = clé du message, `'I'` = souvenir intime), sa réplique quand tu l'envoies pour la première fois (`f`), et sa réplique de deuil quand il meurt (`l`). | Réécrire les répliques, ajouter ou retirer un mot. |
| `AGAIN` | 124 | Trois répliques courtes, quand tu renvoies un mot déjà relu. `{w}` est remplacé par le mot. | En réécrire ou en ajouter. |
| `MSG` | 125 | Le message terrien, en 4 lignes. Les morceaux entre `{k:'…'}` sont les mots-clés : ils deviennent illisibles si le mot meurt. | Changer le message, déplacer les clés. |
| `SCRIPT` | 129 | Le déroulé : 5 listes de lignes (prologue, puis accalmies 1 à 4). C'est ici que se trouve l'essentiel de l'histoire. | Réécrire, ajouter, retirer des lignes, changer le moment où un mot apparaît. |
| `END` | 151 | Le titre et le résumé des 4 fins, affichés sur l'écran final. | Réécrire titres et résumés. |

Voici un mot du lexique, pour repérer la forme :

```
'pluie':{t:'I',f:'La {pluie}. De l’eau qui tombe du ciel sans que personne l’ait décidé.',l:'Tu m’avais décrit un phénomène. De l’eau, je crois.'},
```

## La syntaxe des lignes

**Dans `SCRIPT`, chaque ligne est un texte entre apostrophes droites, suivi d'une virgule. Son premier caractère dit qui parle, ou ce qui se passe.** Une ligne sans préfixe est dite par MNÉMÉ.

| Écriture | Effet à l'écran | Exemple |
| --- | --- | --- |
| texte sans préfixe | MNÉMÉ parle (grande police serif) | `'Gardien. Pardon de te réveiller.'` |
| `§` au début | Narration (petite police de console) | `'§Tu retournes au cryosommeil.'` |
| `~` au début | Réponse reçue de la Terre (cyan, italique) | `'~Venez. Nous vous attendons.'` |
| `{mot}` | Le mot s'affiche en or. S'il est mort, il s'affiche en glyphes illisibles. | `'Tu m’as décrit la {pluie}.'` |
| `{mot\|autre}` | Si le mot est mort, MNÉMÉ dit l'autre formulation à la place. | `'{Lise\|La petite}. La {berceuse\|chanson}.'` |
| `+mot1,mot2` | Ajoute ces mots au lexique à l'écran (ligne invisible) | `'+pluie,mer'` |
| `!unlock N` | Décode la ligne N du message terrien (de 0 à 3) | `'!unlock 1'` |
| `!clock 05:20` | Change l'horloge « Pic de la tempête dans … » | `'!clock 03:50'` |
| `!storm 0.45` | Intensité de la tempête à l'écran, de 0 à 1 | `'!storm .7'` |
| `@loss` | MNÉMÉ pleure les mots morts depuis la dernière fois (leur réplique `l`, deux au plus) | `'@loss'` |

**Trois pièges à éviter** :

1. Une apostrophe droite `'` dans ton texte coupe la ligne en deux et bloque le jeu. Écris `’`.
2. Un nom entre accolades doit être écrit exactement comme dans `LEX`, majuscules et accents compris (`{MNÉMÉ}`, pas `{Mnémé}`).
3. Chaque ligne se termine par une virgule, sauf la dernière d'une liste, avant `]`.

## Recettes

**Réécrire une réplique** : cherche une phrase du jeu dans le fichier (Ctrl+F ou Cmd+F), remplace-la, garde les apostrophes droites autour.

**Ajouter une ligne à une accalmie** : dans `SCRIPT`, repère la liste de l'accalmie (la 2e liste est l'accalmie 1, et ainsi de suite). Insère ta ligne entre deux lignes existantes, avec sa virgule. Le joueur la verra dans cet ordre.

**Changer le moment où un mot apparaît** : déplace sa ligne `'+mot'` dans une autre accalmie. Pense à déplacer aussi la phrase qui l'introduit.

**Ajouter un mot** :

1. Dans `LEX`, copie la ligne d'un mot du même type et change le mot, sa réplique `f` et sa réplique `l`.
2. Dans `SCRIPT`, ajoute `'+tonmot'` au moment où il doit apparaître, juste après une phrase qui le cite entre accolades.
3. Si c'est une clé du message (`t:'K'`), place-la aussi dans `MSG` sous la forme `{k:'tonmot'}`.
4. Préviens-moi : les compteurs de l'écran final (« 7 clés », « 5 souvenirs ») sont écrits en dur et doivent suivre.

**Changer une fin** : le titre et le résumé se changent dans `END`. Les répliques de l'épilogue (journal du vaisseau, réponse de la Terre, derniers mots de MNÉMÉ) sont dans la fonction `finale`, au milieu du code. Envoie-moi le texte voulu, fin par fin, et je l'intègre.

**Rendre le jeu moins cryptique** : les leviers les plus simples sont ici. Ajoute une ligne de narration `§` après chaque `!unlock` pour dire en clair ce que la ligne vient d'apprendre. Réécris aussi les répliques `f` des clés pour qu'elles expliquent pourquoi le mot compte pour le vaisseau.

## Tester et publier

1. **Garde une copie** du fichier d'origine avant de commencer.
2. **Teste** : double-clique sur `index.html`, il s'ouvre dans ton navigateur et le jeu tourne sans Internet (seules les polices viennent d'Internet). Après chaque modification, enregistre puis recharge la page.
3. **Si l'écran reste noir ou que « Se réveiller » ne fait rien**, c'est presque toujours une apostrophe droite ou une virgule oubliée. Appuie sur F12, onglet Console : la ligne fautive y est indiquée.
4. **Publier** : dépose ton fichier modifié dans le projet, ou colle-moi tes changements. Je vérifie que tout fonctionne, puis je mets à jour le lien du prototype.
