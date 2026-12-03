# Signal Résiduel

Jeu narratif de SF intimiste, pour mobile et PC, en français. Une tempête de protons ronge la mémoire de MNÉMÉ, l’IA d’un relais interstellaire. Elle seule peut traduire le message que la Terre vient d’envoyer. Le joueur lui répond en posant jusqu’à trois de ses mots dans un tampon blindé : les mots relus survivent, les autres se corrompent puis meurent, et ce qui reste décide de la fin.

## Contenu

| Chemin | Ce que c’est |
| --- | --- |
| `histoire/signal-residuel.ink` | **Toute l’histoire**, en Ink : texte, lexique, message terrien, réactions, deuils, fins. Texte actuel provisoire (repris de la v2). |
| `jeu/index.html` | Le jeu : moteur qui lit l’histoire Ink (tempête en WebGL, nuage de mots, corrosion, son). |
| `outils/` | `integrer-histoire.js` (recopie l’histoire dans le jeu après vérification) et `simuler.js` (simule des parties : fins atteignables, erreurs). |
| `docs/01-document-de-conception.md` | Document de conception initial : pitch, mécanique, direction visuelle, technique, périmètre du PoC. |
| `docs/02-direction-narrative.md` | Direction narrative de l’itération 2, validée. |
| `docs/03-guide-edition-texte.md` | Comment écrire l’histoire en Ink : syntaxe, tags, recettes, vérifications. |
| `prototypes/v1`, `prototypes/v2` | Anciens prototypes, texte codé en dur, gardés pour mémoire. |

## Jouer

Ouvre `jeu/index.html` dans un navigateur. Aucune installation : inkjs est fourni dans `jeu/lib/`, seules les polices viennent de Google Fonts. L’écran titre permet de charger un autre fichier `.ink` pour tester une version de l’histoire.

## Écrire

Édite `histoire/signal-residuel.ink`, idéalement avec [Inky](https://github.com/inkle/inky/releases). Puis :

```sh
cd outils && npm install          # une seule fois
node simuler.js                   # vérifier les fins et le texte
node integrer-histoire.js         # recopier l’histoire dans jeu/index.html
```

Le détail est dans `docs/03-guide-edition-texte.md`.
