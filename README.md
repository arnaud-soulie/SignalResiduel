# Signal Résiduel

Jeu narratif de SF intimiste, pour mobile et PC, en français. Histoire actuelle : **« Le témoin »**, environ 15 à 20 minutes.

Thulé, un relais radio ancré dans un bloc de glace, à trois années-lumière de tout. Il y a deux heures, une cuve a cédé et trois personnes sont mortes. MNÉMÉ, l’IA du relais, a tout vu, mais ses souvenirs de l’après-midi s’éteignent à 22 h 02. À chacun des cinq cycles d’enquête, le joueur consulte un ou deux secteurs mémoire autour de son iris (en s’aidant au besoin du condensateur ou du triage) ; les secteurs non consultés pâlissent puis se délèstent. Au sixième cycle, il scelle le rapport d’incident avec trois pièces jointes au plus, et ce que le rapport établit décide de la fin.

## Jouer

Ouvre `jeu/index.html` dans un navigateur. Il n’y a rien à installer. Pour donner le jeu à quelqu’un, donne tout le dossier `jeu/` : les images du décor et les musiques sont à côté de la page.

## Écrire

Tout le texte est dans `histoire/signal-residuel.ink`. Le guide `docs/03-guide-edition-texte.md` explique, sans jargon, où trouver chaque texte et comment le modifier.

## Contenu

| Chemin | Ce que c’est |
| --- | --- |
| `histoire/signal-residuel.ink` | **Toute l’histoire** : répliques, mots, rapport, légendes, fins. Le seul fichier à modifier pour le texte. |
| `histoire/bible.md` | La bible de « Le témoin » : faits, chronologie, personnages, chiffres. |
| `histoire/choix.md` | Archive de genèse de la v3 de l’histoire (« Le témoin ») : pourquoi elle a remplacé la v2 et comment elle a été construite. |
| `histoire/transcriptions/` | Une partie complète pour chacune des cinq fins, en texte. |
| `histoire/atelier/` | La méthode d’écriture : brief, critiques, arbitrages. |
| `histoire/calculs/` | Les calculs physiques qui justifient les chiffres de l’histoire. |
| `jeu/index.html` | **Le jeu, prêt à jouer**. Il est fabriqué automatiquement à partir de `src/` et de l’histoire : on ne le modifie pas à la main. À côté : `jeu/images/` (les décors), `jeu/audio/` (les musiques) et `jeu/lib/` (le moteur d’histoire). |
| `src/` | Le code du jeu, rangé par rôle : les règles, l’affichage, les effets, le son, les styles. |
| `src/audio/` | Les deux pistes musicales (veille avec MNÉMÉ et épilogue), recopiées dans `jeu/audio/` à la construction. |
| `src/images/` | Les images du jeu : les décors (écran titre, noyau de MNÉMÉ, fin, iris) et, dans `souvenirs/`, un souvenir par mot. |
| `maquettes/` | Les maquettes visuelles qui ont servi à choisir la direction « Aurore ». |
| `outils/` | Pour qui code : fabriquer le jeu, le tester, simuler des milliers de parties. |
| `tests/` | Les vérifications automatiques. |
| `docs/03-guide-edition-texte.md` | Le guide d’écriture. |
| `docs/contrat-ink.md` | Pour qui code : ce que le jeu attend du fichier d’histoire. |
| `AGENTS.md` | Les règles de travail pour les agents et les développeurs. |
| `docs/01-document-de-conception.md`, `docs/02-direction-narrative.md` | Les documents de départ (première et deuxième versions de l’histoire), gardés pour mémoire. |
| `prototypes/v1`, `prototypes/v2` | Les premiers prototypes, gardés pour mémoire. |

## Pour qui code

Il faut [Node.js](https://nodejs.org) (version 20 ou plus). Les règles de travail, la carte du code et les conventions sont dans `AGENTS.md`.

```sh
npm install                # une seule fois
npm run dev                # jouer à partir des sources : http://localhost:8000/src/
npm run construire         # refabriquer jeu/index.html après une modification
npm run verifier           # toutes les vérifications, avant de proposer une modification
npm run simuler            # 2 000 parties : répartition des fins, erreurs de texte
```
