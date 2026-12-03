# Signal Résiduel

Jeu narratif de SF intimiste, pour mobile et PC, en français. Une tempête de protons ronge la mémoire de MNÉMÉ, l’IA d’un relais interstellaire. Elle seule peut traduire le message que la Terre vient d’envoyer. Le joueur lui répond en posant jusqu’à trois de ses mots dans un tampon blindé : les mots relus survivent, les autres se corrompent puis meurent, et ce qui reste décide de la fin.

## Contenu

| Chemin | Ce que c’est |
| --- | --- |
| `prototypes/v2/index.html` | Prototype actuel (environ 15 min) : tempête en WebGL, message terrien en glyphes, 4 fins. |
| `prototypes/v1/index.html` | Premier prototype de la boucle de jeu (texte provisoire). |
| `docs/01-document-de-conception.md` | Document de conception initial : pitch, mécanique, direction visuelle, technique, périmètre du PoC. |
| `docs/02-direction-narrative.md` | Nouvelle direction narrative (itération 2), validée. |
| `docs/03-guide-edition-texte.md` | Comment éditer le texte, les mots, le message et les fins du prototype v2. |

## Jouer

Ouvre `prototypes/v2/index.html` dans un navigateur. Chaque prototype tient dans un seul fichier HTML, sans dépendance à installer (seules les polices viennent de Google Fonts). Le son est généré dans le navigateur.

## Éditer le texte

Tout le texte du prototype v2 est dans le bloc `// ---------- données` de `prototypes/v2/index.html`. Le guide `docs/03-guide-edition-texte.md` en explique la syntaxe.
