# Signal Résiduel

Jeu narratif de SF intimiste, pour mobile et PC, en français. Histoire actuelle : **« Le témoin »**, environ 10 minutes.

Thulé, un relais radio ancré dans un bloc de glace, à trois années-lumière de tout. Il y a deux heures, une cuve a cédé et trois personnes sont mortes. MNÉMÉ, l’IA du relais, a tout vu, mais ses souvenirs de l’après-midi s’éteignent à 22 h 02. À chaque cycle, le joueur lui donne un à trois mots pour qu’elle les rappelle ; les mots qu’il ne demande pas pâlissent puis s’éteignent. Au dernier cycle, il scelle le rapport d’accident avec trois mots au plus, et ce que le rapport dira décide de la fin.

## Jouer

Ouvre `jeu/index.html` dans un navigateur. Il n’y a rien à installer.

## Écrire

Tout le texte est dans `histoire/signal-residuel.ink`. Le guide `docs/03-guide-edition-texte.md` explique, sans jargon, où trouver chaque texte et comment le modifier.

## Contenu

| Chemin | Ce que c’est |
| --- | --- |
| `histoire/signal-residuel.ink` | **Toute l’histoire** : répliques, mots, rapport, légendes, fins. Le seul fichier à modifier pour le texte. |
| `histoire/bible.md` | La bible de « Le témoin » : faits, chronologie, personnages, chiffres. |
| `histoire/choix.md` | Les choix de l’histoire, et pourquoi elle a remplacé la précédente. |
| `histoire/transcriptions/` | Une partie complète pour chacune des quatre fins, en texte. |
| `histoire/atelier/` | La méthode d’écriture : brief, critiques, arbitrages. |
| `histoire/calculs/` | Les calculs physiques qui justifient les chiffres de l’histoire. |
| `jeu/index.html` | Le jeu : il lit l’histoire, affiche le décor, le nuage de mots, le rapport et le son. |
| `outils/` | Pour qui code : `simuler.js` joue des milliers de parties pour vérifier les fins, `integrer-histoire.js` recopie l’histoire dans le jeu. |
| `docs/03-guide-edition-texte.md` | Le guide d’écriture. |
| `docs/01-document-de-conception.md`, `docs/02-direction-narrative.md` | Les documents de départ (première et deuxième versions de l’histoire), gardés pour mémoire. |
| `prototypes/v1`, `prototypes/v2` | Les premiers prototypes, gardés pour mémoire. |

## Pour qui code

```sh
cd outils && npm install          # une seule fois
node simuler.js                   # 2 000 parties : répartition des fins, erreurs
node integrer-histoire.js         # recopier l’histoire dans jeu/index.html
```
