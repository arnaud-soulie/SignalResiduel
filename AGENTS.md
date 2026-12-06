# Consignes pour les agents (et les développeurs)

Signal Résiduel est un jeu narratif web, en français, pour mobile et PC. L'histoire est écrite en Ink ; le jeu est une page HTML sans framework. Tout le dépôt (code, commentaires, docs, messages de commit) est en français.

## Règles d'or

1. **Le jeu doit rester jouable en double-cliquant `jeu/index.html`**, sans serveur ni installation, sur PC et sur téléphone. Le dossier `jeu/` se partage en entier (la page, `lib/` et `images/`).
2. **Ne jamais modifier `jeu/index.html` à la main.** Il est fabriqué par `npm run construire` à partir de `src/` et de `histoire/`. Après toute modification de `src/` ou de `histoire/signal-residuel.ink`, relancer `npm run construire` et enregistrer le résultat dans le même commit.
3. **Le texte appartient à l'histoire, pas au code.** Toute phrase que le joueur lit vient de `histoire/signal-residuel.ink` (sauf quelques libellés techniques par défaut). Ne pas écrire de texte narratif dans `src/`.
4. **Avant de proposer une PR : `npm run verifier`** (lint, mise en forme, tests). La vérification automatique sur GitHub fait la même chose.
5. La personne qui porte le projet ne code pas : la documentation qui lui est destinée (`README.md`, `docs/03-guide-edition-texte.md`) reste sans jargon.

## Commandes

```sh
npm install                 # une fois
npm run dev                 # serveur local : http://localhost:8000/src/ (recharger la page après une modification)
npm run construire          # fabrique jeu/index.html
npm run verifier            # lint + mise en forme + tests (à lancer avant une PR)
npm test                    # tests seuls
npm run test:navigateur     # essai dans un vrai navigateur (Playwright, facultatif)
npm run simuler             # 2 000 parties simulées : répartition des fins, problèmes de texte
npm run format              # remet le code en forme (Prettier)
```

## Carte du dépôt et zones de travail

Le code est découpé pour que plusieurs agents travaillent en même temps sans se marcher dessus. Chaque zone a une frontière claire ; on peut en modifier une sans ouvrir les autres.

| Zone | Fichiers | Contenu | Touche à la page ? |
| --- | --- | --- | --- |
| **Histoire** | `histoire/signal-residuel.ink` | Tout le texte, les mots, les fins. | non |
| **Moteur (règles)** | `src/moteur/` | `texte.js` (crochets, tags, lexique), `memoire.js` (vie et mort des mots), `histoire.js` (compilation Ink, réglages, habillage). Pur : aucun accès à la page, testé sous Node, partagé avec le simulateur. | non |
| **Déroulé** | `src/partie/deroule.js` | Le chef d'orchestre : lit l'Ink ligne à ligne, applique les tags et les choix, appelle les autres zones. | via les autres zones |
| **Interface** | `src/interface/` | `parole.js` (texte tapé, toucher pour continuer, choix), `lexique.js` (mots en orbite, cases de rappel, mort d'un mot), `orbite.js` (taille de l'iris, place des mots, fils, anneau d'énergie), `message.js` (le rapport en glyphes, décodé ligne à ligne), `rapport.js` (le volet du rapport), `ecrans.js` (titre, fin, horloge, erreurs), `glyphes.js`. | oui |
| **Visuel** | `src/visuel/` | `effets.js` (étincelles, éclats, faisceaux, boucle d'animation qui transmet l'ambiance à la page), `souvenir.js` (le souvenir dans l'iris, abîmé selon la vie du mot), `images-souvenirs.js` (fabriqué, voir Images). | canvas, variables CSS |
| **Images** | `src/images/` | Les décors (`titre.jpg`, `noyau.jpg`, `fin.jpg`, `iris.jpg`), recopiés dans `jeu/images/` par `npm run construire`. `souvenirs/` : un souvenir par mot (nommé comme le mot, sans accent), en 480 × 320, embarqué par `node outils/images-en-js.js src/images/souvenirs src/visuel/images-souvenirs.js IMAGES_SOUVENIRS --module`. | — |
| **Son** | `src/son/son.js` | Nappe, bips, tempête, mort d'un mot (Web Audio, synthétisé). | bouton son |
| **Styles** | `src/styles/` | `base.css` (couleurs, police, animations), `jeu.css` (écran de jeu, téléphone), `ecrans.css` (titre, fin, erreurs). | — |
| **Structure de page** | `src/index.html` | Le squelette HTML. Les identifiants (`#speech`, `#cloud`…) sont utilisés par l'interface et les styles : les renommer partout à la fois. | — |
| **Démarrage** | `src/main.js`, `src/etat.js`, `src/utilitaires.js` | Chargement de l'histoire, boutons, état partagé. | — |
| **Outils** | `outils/` | `construire.js`, `serveur.js`, `simuler.js` + `simulation.js` (simulateur), `ink-node.js` ; pour les images : `generer-image.js` (FastSD CPU en local), `reduire-images.ps1`, `images-en-js.js`. | — |
| **Tests** | `tests/` | Tests Node (`node:test`) ; `tests/navigateur/` avec Playwright. | — |
| **Docs** | `docs/`, `README.md` | `docs/contrat-ink.md` : la frontière histoire / moteur. `docs/03-guide-edition-texte.md` : guide d'écriture sans jargon. | — |
| Archives | `prototypes/`, `docs/01-*`, `docs/02-*`, `histoire/atelier/` | Pour mémoire ; ne pas modifier. | — |

### Qui dépend de quoi

```
main.js ─► partie/deroule.js ─► interface/*  ─► visuel/effets.js, son/son.js
                │                    │
                └──────────► moteur/* ◄──────── outils/simulation.js (simulateur)
etat.js : état partagé (partie en cours, ambiance lue par le visuel et le son)
```

- `src/moteur/` n'importe rien d'autre que `src/moteur/`. Il ne touche ni à `document` ni à `window` (le lint et les tests le rattrapent sinon).
- `src/visuel/` et `src/son/` ne connaissent pas l'histoire : ils lisent seulement `ambiance` dans `etat.js` et exposent des fonctions (`etincelles`, `ton`…).
- Les règles du jeu (vie des mots, corrosion) n'existent qu'à un endroit : `src/moteur/memoire.js`. Le simulateur les réutilise : si on les change, `npm run simuler` et les tests le montrent aussitôt.

## Travailler en parallèle sans conflits

- **Une PR = une zone**, autant que possible. Si une tâche traverse plusieurs zones (par exemple un nouveau tag), la découper : d'abord le contrat (`docs/contrat-ink.md`) et le moteur, puis l'histoire.
- **Fichiers partagés, à toucher avec soin et en petits changements** : `src/etat.js`, `src/index.html`, `src/partie/deroule.js`, `docs/contrat-ink.md`, `package.json`.
- **Conflit sur `jeu/index.html`** : ne jamais le résoudre à la main. Prendre l'une ou l'autre version, puis `npm run construire` et commiter le résultat.
- **Nouveau tag ou nouvelle fonction Ink** : l'ajouter dans `docs/contrat-ink.md`, dans `src/partie/deroule.js` (ou `src/moteur/histoire.js` pour un tag global), dans `outils/simulation.js` s'il change les règles, et un test.
- **Nouveau module** : un fichier par responsabilité, commentaire d'en-tête qui dit ce qu'il fait, exports nommés, pas d'export par défaut.

## Conventions de code

- JavaScript moderne (modules ES), sans framework ni dépendance à l'exécution autre qu'inkjs (fourni dans `jeu/lib/`).
- Noms et commentaires en français. Fonctions courtes, une responsabilité par fichier.
- Mise en forme : Prettier (`npm run format`). Lint : ESLint (`npm run lint`).
- Pas de texte narratif dans le code ; pas de valeur réglable de l'histoire dans le code (la mettre en `VAR` dans l'Ink et l'ajouter au contrat).
- Le rendu doit rester identique sur téléphone (≤ 600 px de large, tactile) et sur PC. Vérifier les deux pour tout changement d'interface ou de style (`npm run test:navigateur`, ou `npm run dev` et l'émulation mobile du navigateur).
- Messages de commit en français, à l'impératif ou descriptifs, une idée par commit.

## Vérifier un changement

| Changement | Vérification minimale |
| --- | --- |
| Histoire | `npm run simuler`, `npm test`, puis `npm run construire` |
| Moteur | `npm test` (ajouter un test dans `tests/`) |
| Interface, visuel, son, styles | `npm run dev` sur PC et en émulation mobile ; `npm run test:navigateur` |
| Outils | `npm run verifier` |
