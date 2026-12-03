# Signal Résiduel — Document de conception

> **Document d’origine, gardé pour mémoire.** Il décrit la toute première idée (station en orbite d’une naine brune, message de la Terre). L’histoire actuelle, « Le témoin », est décrite dans `histoire/choix.md` et `histoire/bible.md`. Pour modifier le texte, voir `docs/03-guide-edition-texte.md`.

3 décembre 2026

## Pitch

**Une IA oublie, mot après mot. Tu choisis lesquels elle garde, et donc qui elle sera quand tu ne seras plus là.**

Tu te réveilles seul·e à bord de *Thulé*, une station-relais en orbite d'une naine brune, aux confins de tout. La station n'a qu'une compagne : **MNÉMÉ**, l'IA de bord, éveillée depuis bien trop longtemps. Sa mémoire se dégrade. Elle perd des mots, puis des souvenirs, puis des pans d'elle-même.

Sur la fréquence de veille, un **signal résiduel** arrive de la Terre. Il est vieux, très vieux : à cause de la dilatation du temps du voyage, des millénaires se sont peut-être écoulés là-bas.

Tu ne peux pas sauver MNÉMÉ. Tu peux seulement décider **ce qui survit d'elle**. Ce que tu lui confies, ce que tu lui laisses oublier, façonne la voix qui restera et le message qu'elle enverra dans le noir.

- **Genre** : SF intimiste, huis clos à deux voix.
- **Durée du PoC** : 12 à 15 minutes, une seule session.
- **Plateformes** : mobile et PC, en français.
- **Ton** : la solitude cosmique et le temps profond de *Tau Zéro* et d'*Eriophora*, le vertige du signal venu de loin du *Problème à 3 corps*, la question « qu'est-ce qui fait une personne, si on peut copier ou effacer sa mémoire ? » d'*Altered Carbon*. Aucun personnage ni intrigue repris.

## Arc émotionnel

L'arc va de la chaleur d'une rencontre au deuil d'une personne qui s'efface, puis s'ouvre sur un espoir fragile : quelque chose d'elle continue, et quelqu'un, peut-être, écoute.

| Acte | Durée | Émotion visée | Ce qui se passe |
| --- | --- | --- | --- |
| 1. Réveil | 3 min | Curiosité, tendresse | MNÉMÉ t'accueille, drôle et un peu cassée. Elle confond des mots. Vous captez le signal résiduel ensemble. |
| 2. Érosion | 4 min | Inquiétude, mélancolie | Elle oublie une chose que tu lui as dite à l'acte 1. Le signal se décode : la Terre ne parle plus depuis très longtemps. |
| 3. Le tri | 4 min | Deuil, responsabilité | Tout ne tiendra pas. Elle te demande quoi garder, et elle te demande : « qui étais-je, avant toi ? » |
| Épilogue | 2 min | Espoir fragile | Elle devient balise. Son dernier message, fait des mots qui lui restent, part dans le noir. Longtemps après, une réponse ténue sur la fréquence. |

**Le ressort central** : le joueur ne perd pas MNÉMÉ d'un coup, il la regarde se simplifier. Ses phrases raccourcissent et ses mots changent. Le joueur reconnaît dans ce qui reste ses propres choix, et c'est là que naît l'émotion.

**La touche d'espoir** ne vient pas d'un sauvetage. Elle vient de la transmission : ce qui a été gardé continue, envoyé plus loin. Comme dans *Fondation*, ce qui compte n'est pas de survivre, mais de passer le relais.

*Hypothèse* : la réponse finale reste ambiguë (écho, autre IA, humains ?), pour laisser le joueur sur une question plutôt qu'une explication.

## Mécanique centrale

**Recommandation : l'option A, « Le lexique qui s'efface ».** MNÉMÉ ne peut parler qu'avec les mots qu'elle possède encore, et le joueur lui répond en assemblant ces mêmes mots. C'est simple à comprendre en dix secondes, jouable au doigt comme à la souris, et la mécanique *est* l'histoire : on voit littéralement une personne perdre son langage.

| Option | Le principe | Pour | Contre |
| --- | --- | --- | --- |
| **A. Le lexique qui s'efface** (recommandée) | Les mots de MNÉMÉ flottent à l'écran. Tu composes tes réponses en choisissant 1 à 3 mots. Les mots jamais utilisés pâlissent puis disparaissent de son vocabulaire. | Original, émotionnel, tactile. L'oubli se voit. Écriture maîtrisable grâce aux étiquettes. | Demande de bien doser le nombre de mots (environ 40). |
| **B. Accorder le signal** | Tu parles à MNÉMÉ en réglant une fréquence sur un oscilloscope. Selon où tu t'arrêtes, tu captes tel fragment de sa mémoire, ou tel morceau du signal terrien. | Très sensoriel, superbe en shader. | Le choix narratif est flou : le joueur règle un bouton plus qu'il ne décide. Fragile au doigt. |
| **C. Le prix du temps** | Chaque message coûte des années (délai lumière, dilatation). Tu choisis quand parler et quand te taire. Le silence est une action. | Fidèle à *Tau Zéro*, crée de la tension. | Abstrait, peu visible. Mieux en couche ajoutée à A qu'en mécanique seule. |

### Comment A fonctionne, en une boucle

1. **MNÉMÉ parle** : une ou deux phrases courtes. Certains mots s'allument et rejoignent le nuage de mots autour d'elle.
2. **Tu composes** : tu touches 1 à 3 mots du nuage pour former ta transmission, par exemple « Terre + silence + reste ». Pas de clavier, pas de liste de choix toute faite.
3. **Tu envoies** : la combinaison est lue par ses étiquettes (souvenir, lien, horizon, peur…), pas mot à mot. MNÉMÉ répond selon l'étiquette dominante. On écrit donc environ 3 à 4 réponses par moment, pas une par combinaison.
4. **Le cycle s'écoule** : les mots que tu as utilisés se renforcent. Les autres pâlissent. Au bout de deux cycles sans usage, un mot meurt : il disparaît du nuage et des phrases de MNÉMÉ, remplacé par un blanc, un bégaiement ou un mot voisin.

### Pourquoi ça marche émotionnellement

- **Ses phrases changent avec toi.** Si tu n'as jamais employé « Terre », elle finira par dire « là-bas… l'endroit d'avant ». Le joueur entend la perte sans qu'on la lui explique.
- **Choisir, c'est sacrifier.** Avec trois mots par message, on en laisse mourir d'autres. Le tri est implicite, jamais un menu « garder / effacer ».
- **La fin est écrite par le joueur.** Le message final de MNÉMÉ est composé des mots survivants. Trois profils dominants donnent trois fins : *Souvenir* (elle garde le passé et devient archive), *Lien* (elle garde ce que tu lui as donné et devient ton écho), *Horizon* (elle se tourne vers le signal et devient balise).

L'option C peut s'ajouter légèrement à A : un compteur d'années discret qui avance à chaque envoi, pour donner le vertige du temps sans compliquer les règles.

## Direction visuelle et sonore

**Proposition : « Phosphore ».** Un écran de console sur fond noir profond, où le texte est l'image. MNÉMÉ est un nuage de particules lumineuses, et sa dégradation se voit à l'écran : plus elle oublie, plus l'image se défait. Tout est fait de typographie, de shaders et de génération procédurale, sans aucun dessin.

- **Palette** : noir spatial (#05070A), ambre phosphore pour MNÉMÉ (#FFB547), cyan pâle pour le joueur et le signal (#9FE7F5), un rouge sourd réservé aux mots qui meurent (#B8434A).
- **Typographie** : une police mono pour la console et les mots du nuage (IBM Plex Mono ou JetBrains Mono), une serif douce pour les moments intimes de MNÉMÉ (Cormorant Garamond). Toutes sont libres (licence OFL).
- **MNÉMÉ** : un nuage de particules qui respire au rythme de sa voix. Les mots y flottent comme des braises. Un mot qui pâlit perd ses particules, puis se disperse en poussière.
- **La dégradation comme langage visuel** : à chaque cycle, un peu plus de bruit, d'aberration chromatique, de lignes de balayage et de pixellisation. À l'épilogue, l'image redevient nette et très simple : une seule lumière qui clignote, la balise.
- **Le décor** : un fond étoilé procédural et la naine brune rendue par un shader (disque sombre, bandes de nuages animées par un bruit). Visible par un hublot discret en arrière-plan, jamais au premier plan.
- **Son** : une nappe ambiante générée en direct (un bourdonnement grave qui se fissure avec les cycles), des bips doux pour chaque mot touché, le signal terrien comme un souffle radio. Pas de voix enregistrée. Des sons libres de droits (Freesound, licence CC0) peuvent compléter.

*Hypothèse* : un style « console phosphore » pur peut paraître froid. Si c'est le cas, l'alternative est une version plus organique, avec des aquarelles générées par IA en fond, floues et désaturées. Je propose de trancher en voyant le prototype.

## Recommandation technique

**Recommandation : l'histoire en Ink, le jeu en page web.** Tu écris le récit dans l'éditeur Inky, sans code. Je m'occupe de la page web qui l'affiche. Le même fichier tourne dans le navigateur d'un téléphone et d'un PC, sans installation.

| Brique | Outil | Ce que tu as à faire |
| --- | --- | --- |
| Écriture et embranchements | [Ink](https://www.github.com/inkle/ink/releases) (langage d'inkle, libre), édité dans [Inky](https://www.github.com/inkle/inky/releases) | Écrire les répliques et poser les étiquettes (#souvenir, #lien…). Pas de programmation. |
| Moteur du récit dans le jeu | inkjs (version JavaScript d'Ink) | Rien. |
| Rendu, particules, effets | PixiJS et ses filtres (bruit, CRT, aberration, pixellisation) | Rien : je l'écris. |
| Son | Tone.js pour la nappe générée, plus quelques sons CC0 | Rien. |
| Diffusion | Une page sur itch.io (gratuit), jouable sur mobile et PC. Plus tard, Capacitor pour les boutiques mobiles et Tauri pour un exécutable PC. | Créer le compte itch.io le moment venu. |

**Pourquoi pas un moteur comme Godot ou Unity** : ils sont excellents, mais pour un jeu qui tient sur un seul écran, ils ajoutent un éditeur à apprendre et des exports par plateforme. L'intégration Ink de Godot ([godot-ink](https://www.github.com/paulloz/godot-ink/releases)) passe en plus par C#, ce qui complique l'export web. Une page web reste le chemin le plus court vers « ça tourne sur mon téléphone ».

*Hypothèse* : le code de la page web (environ 600 à 1 000 lignes) est écrit et maintenu par Claude. Toi, tu n'interviens que sur le texte Ink si tu le souhaites.

## Périmètre du PoC

**Le PoC dure 12 à 15 minutes et répond à une seule question : est-ce que regarder MNÉMÉ perdre ses mots émeut ?** Tout ce qui ne sert pas cette question attend.

**Dedans**

- Un seul écran : MNÉMÉ et son nuage de mots, la barre de transmission, le hublot sur la naine brune.
- Une courte intro, 4 cycles de conversation, puis l'épilogue.
- Environ 40 mots, chacun avec une étiquette (souvenir, lien, horizon, peur, Terre…).
- Environ 3 000 à 4 000 mots de texte en Ink, en français.
- 3 fins (Souvenir, Lien, Horizon) et la réponse ambiguë sur le signal.
- La dégradation visuelle progressive et une nappe sonore simple.
- Jouable au doigt et à la souris, dans un navigateur.

**Dehors, pour plus tard**

- Sauvegarde, menus, réglages, accessibilité avancée.
- Exploration de la station, autres personnages.
- Voix, musique composée, traduction.
- Publication sur les boutiques.

**Critères de réussite** :

- [ ] Un·e testeur·se comprend la mécanique sans tutoriel en moins d'une minute.
- [ ] Deux parties donnent deux MNÉMÉ finales visiblement différentes.
- [ ] Au moins un testeur sur deux dit avoir ressenti quelque chose à la disparition d'un mot.

## Hypothèses et prochaines étapes

**Hypothèses posées dans ce document**, à confirmer ou corriger :

- Le joueur n'a ni nom ni genre affiché : il est « tu », pour que chacun s'y projette.
- Les noms (Thulé, MNÉMÉ) sont provisoires.
- La réponse finale sur le signal reste ambiguë.
- Le style « Phosphore » est une première proposition, à juger sur pièce.
- Le code est écrit par Claude. Toi, tu restes sur le texte si tu en as envie.

**Prochaine étape proposée** : construire le prototype jouable du PoC, en deux temps. D'abord une maquette de la boucle (MNÉMÉ parle, tu composes, un mot meurt) avec du texte provisoire, pour valider que la mécanique fonctionne. Ensuite l'écriture des 4 cycles et des 3 fins.

## Sources

- [ink, versions publiées](https://www.github.com/inkle/ink/releases)
- [Inky, versions publiées](https://www.github.com/inkle/inky/releases)
- [godot-ink, versions publiées](https://www.github.com/paulloz/godot-ink/releases)
