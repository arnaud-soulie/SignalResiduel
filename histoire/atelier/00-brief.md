# Signal Résiduel : brief de réécriture de l'histoire

Ce brief est écrit par l'éditeur du projet (moi). Tu es l'auteur. Lis-le en entier avant d'écrire.

## 1. Le projet

- Jeu narratif court (12 à 15 minutes, une seule session), mobile et PC, en français. Prototype jouable existant en HTML/WebGL ; un autre développeur est en train de porter le moteur sur **Ink** (inkle). Ton livrable final sera un script **en Ink**, prêt à brancher.
- La personne qui commande le jeu (Sousou) : lecteur de hard SF. Références qu'il aime : *Le problème à 3 corps* (Liu Cixin), *Tau Zéro* (Poul Anderson), *Eriophora* / *The Freeze-Frame Revolution* (Peter Watts), *Fondation* (Asimov), *Neuromancien* (Gibson), *Altered Carbon* (Morgan). Il aime : réalisme, idées fortes, enjeux concrets, temps profond, IA crédibles. Ton voulu : **mélancolie avec une touche d'espoir**. Il ne veut pas de « mélancolique cheap sans sens réel ».
- Son retour sur la v1 : « le texte n'a que peu de sens, on fait du mélancolique cheap sans sens réel », « les mots à la fin ont peu d'intérêt », « tu as un concept technique, mais peu de sens et de finition ».
- Son retour sur la v2 : « c'est mieux, même si par moment ça reste assez cryptique ».
- Sa demande aujourd'hui : « imagine une histoire qui a un sens et un intérêt. Certaines répliques manquent de consistance, d'intérêt ou de réalisme. Sois critique vis-à-vis de ton propre texte. »

Matériel de référence dans `ref/` : `prototype-v2.html` (le texte est dans le bloc `// ---------- données`, lignes 109 à 156, et les fins dans la fonction `finale`, lignes 233 à 252), `01-document-de-conception.md`, `02-direction-narrative.md` (la direction v2), `03-guide-edition-texte.md` (comment le moteur v2 lit le texte), `prototype-v1.html` (texte v1, pour voir ce qu'il ne faut pas refaire).

## 2. La mécanique (le cœur, à garder)

- MNÉMÉ, l'IA, ne parle qu'avec les mots qu'elle possède encore. Les mots importants de l'histoire apparaissent dans un « nuage » à l'écran.
- À chaque tour (une « accalmie »), le joueur répond en posant **1 à 3 mots** de ce nuage. Pas de clavier, pas de liste de répliques toutes faites.
- Un mot envoyé est « relu » et sauvé (il repart à 3 points). Un mot non envoyé perd 1 point par tour ; il commence à 2 ; à 0, il meurt à la fin du tour. Donc un mot apparu au tour N et jamais employé meurt à la fin du tour N+1.
- Un mot mort disparaît du nuage, devient illisible partout où il servait (dans le message à traduire, dans les phrases de MNÉMÉ), et MNÉMÉ doit le contourner (« la petite » au lieu de « Lise »).
- 4 accalmies, puis le pic de la tempête, puis un épilogue. 13 mots en v2 (7 « clés » du message, 6 « intimes »). Avec 3 cases par tour et 4 tours, on ne peut pas tout sauver : **le tri est forcé**.
- La fin dépend de quels mots précis ont survécu.

Tu peux proposer des ajustements de mécanique (nombre de mots, nombre de tours, réponses qui dépendent de la combinaison de mots, un mot qui change de sens selon ce qu'on lui associe…) si l'histoire en a besoin. Justifie chacun. Reste simple : un joueur doit comprendre la règle en moins d'une minute, sans tutoriel.

## 3. Pourquoi la v2 ne marche pas (mon diagnostic)

Lis le texte de la v2 toi-même et complète ce diagnostic. Voici ce que je vois.

### 3.1 Ce n'est pas une conversation
Le joueur envoie « Lise + pluie + venez » et MNÉMÉ répond par trois répliques préécrites, une par mot, sans rapport avec la combinaison ni avec une intention. Le joueur ne *dit* jamais rien. Les mots sont des jetons de sauvegarde, pas des paroles. C'est la cause principale du sentiment de vide. **Le nouveau script doit faire de chaque envoi un acte de parole** : une situation, une question ou une demande précise de MNÉMÉ à laquelle les mots choisis répondent, et une réaction de MNÉMÉ à ce que le joueur a voulu dire (y compris quand elle comprend de travers, faute de mots).

### 3.2 Des trous de logique qu'un lecteur de hard SF verra tout de suite
- Si MNÉMÉ sait traduire, pourquoi ne traduit-elle pas le message entier en quelques millisecondes, avant le pic ? Pourquoi ne pas l'envoyer au vaisseau tout de suite ? (Piste réaliste possible : à 40 années-lumière, le débit est de quelques bits par seconde, le message arrive au fil des heures. À vérifier, à chiffrer.)
- Pourquoi ne pas sauvegarder le lexique quelque part ? Pourquoi seulement 3 mots protégés ?
- Pourquoi est-ce au joueur de choisir, et pas à MNÉMÉ ? « Parle-moi, ça me répare » n'est pas une règle, c'est une formule.
- « Ici la Terre… Nous sommes arrivés à Ithaque avant vous » : si les descendants sont à Ithaque, pourquoi le message vient-il de la Terre ? Contradiction géographique.
- Un vaisseau de colons qui « dévie vers une autre étoile, 600 ans plus loin » parce qu'un message est troué : invraisemblable (coût énergétique d'un changement de cap à 5 % de c, protocole de décision d'un vaisseau dont personne n'est éveillé).
- « La Terre a oublié ce qu'était un humain » et on lui renvoie « Lise, la pluie, la berceuse, ton rire » : une civilisation capable d'émettre à 40 années-lumière a des archives. Ce que la Terre aurait « perdu » n'est ni défini ni crédible.
- Les chiffres (2412, 5 % de c, 1 200 ans, 40 al, 20 al, 400 ans d'éveil, rotation de 6 gardiens réveillés 3 mois tous les 40 ans, « 9e quart », « elle te connaît depuis 360 ans ») n'ont jamais été vérifiés ensemble.

### 3.3 Des personnages sans consistance
- MNÉMÉ change de voix d'une réplique à l'autre : tantôt pince-sans-rire, tantôt sentimentale, tantôt machine à exposition. Elle n'a ni désir propre, ni peur précise, ni secret, ni défaut, ni arc autre que « perdre des mots ». On ne sait pas ce qu'elle *veut*.
- Le gardien (le joueur, « tu ») n'a ni désir, ni enjeu personnel, ni décision réelle au-delà du tri.
- Lise est un accessoire (sœur morte + berceuse). Aucune spécificité.

### 3.4 Des répliques « mélancolie cheap » (exemples à ne plus jamais écrire)
- « La mer. Tu disais qu'on ne la voit jamais en entier. Comme moi, maintenant. » (métaphore plaquée, apitoiement)
- « La pluie. De l'eau qui tombe du ciel sans que personne l'ait décidé. Je n'arrive toujours pas à y croire. » (cliché de l'IA émerveillée par la pluie)
- « oublier. Je le connais de l'intérieur, maintenant. » / « souvenir. C'est mon métier. C'était mon métier. » (pathos facile par jeu de mots)
- « La berceuse. Trois notes qui montent, une qui retombe. Tu la chantais faux. Je la garde fausse. » (joli mais gratuit : ne sert à rien dans l'histoire)
- « Je ne sais pas qui tu es. Mais je connais un air. » (fin attendue)
- Règle générale : une réplique qui pourrait se trouver dans n'importe quelle histoire d'IA mélancolique est à jeter. Une réplique doit contenir une information, un acte (demander, refuser, mentir, avouer, proposer, se tromper) ou un détail que seule *cette* histoire peut contenir.

### 3.5 Des moments cryptiques
Le joueur ne comprend pas toujours ce qui est en jeu ni pourquoi un mot compte avant de risquer de le perdre. Les annonces « Je décode la deuxième ligne » arrivent sans qu'on sache ce que la ligne change concrètement.

### 3.6 Une fin creuse
Le jeu se termine par des listes de mots (« Nous avons reçu Lise, la pluie, la mer »). Une liste de noms n'est pas un message. La fin doit être **une transmission qui a un sens** : une ou des phrases lisibles, composées de ce qui a survécu, dont le sens change selon ce qui manque, avec une conséquence concrète, montrée dans l'épilogue.

## 4. Ce que je veux

1. **Une histoire qui tient debout.** Un problème concret, avec une échéance, compris dans la première minute. Des chiffres plausibles et cohérents entre eux (délais lumière, débit, radiations, cryosommeil, vitesse et décélération du vaisseau). Le lecteur de Watts ou de Liu ne doit trouver aucune incohérence évidente.
2. **Une idée forte.** Une idée de SF qui fait réfléchir, au niveau des références (la forêt sombre, la dilatation du temps de *Tau Zéro*, l'IA volontairement bridée d'*Eriophora*, la mémoire stockée et copiée d'*Altered Carbon*, la construction de Dixie Flatline dans *Neuromancien*, la préservation du savoir dans *Fondation*). Pas de pastiche : une idée à toi, servie par la mécanique.
3. **Une raison réelle au tri.** Pourquoi c'est le joueur qui choisit, pourquoi seulement trois mots, pourquoi les mots meurent. La fiction doit justifier la règle, et la règle doit produire le sens.
4. **Des mots qui portent.** Chaque mot du lexique a une fonction concrète dans l'histoire (ce qu'il permet, ce que sa perte casse), que le joueur comprend avant de risquer de le perdre. Aucun mot décoratif.
5. **Des personnages consistants.** MNÉMÉ : une voix stable et reconnaissable, un désir, une peur, un secret, une évolution. Le gardien : une histoire et un enjeu personnel, tout en restant « tu » (pas de genre imposé : écris des phrases qui n'accordent pas, jamais de « parti·e »). Les personnages absents (s'il y en a) doivent être spécifiques, pas des accessoires.
6. **Une vérité cachée**, révélée vers le 3e tour, qui recolore ce qui précède, préparée par des indices plantés dès le début. Pas un retournement gratuit : il doit changer le sens du tri.
7. **Une fin qui porte.** Le ou les messages finaux, composés des mots survivants, doivent être des phrases lisibles et importantes. Leur sens doit varier selon les mots perdus, avec des conséquences concrètes et crédibles. Plusieurs fins (3 ou 4), chacune avec sa part de mélancolie et sa touche d'espoir, aucune « mauvaise » fin gratuite.
8. **La clarté.** Pas cryptique : à chaque tour le joueur sait ce que MNÉMÉ lui demande et ce qu'il risque. Le mystère vient de l'histoire, jamais d'une formulation obscure.
9. **La retenue.** Style sobre, précis, concret. Montre, ne commente pas. Les émotions naissent des faits et des actes, pas d'adjectifs ni de métaphores appuyées. Pense à la précision de Ted Chiang et à la sécheresse de Peter Watts plutôt qu'à un poème en prose. Phrases courtes à l'écran (une réplique tient en une ou deux lignes de téléphone ; 30 mots au grand maximum).
10. **La durée.** 12 à 15 minutes de jeu. Environ 2 000 à 3 000 mots affichés dans une partie, 4 000 à 6 000 mots au total en comptant les variantes.

Tu n'es pas obligé de garder les éléments de la v2 (Thulé, l'Anabasis, Ithaque, le message de la Terre, Lise, la berceuse, la tempête de protons…). Garde ce qui sert, jette le reste. **Seuls sont fixes** : MNÉMÉ (une IA dont la mémoire se dégrade), une station isolée, un joueur seul avec elle, la mécanique des mots, le ton, la durée. Si ta direction s'éloigne fortement de la v2, c'est permis, mais je la présenterai à Sousou avant que tu écrives le script complet.

## 5. Le processus

Tu travailles en plusieurs passes, et tu es exigeant avec toi-même :

1. **Diagnostic et directions** (cette passe-ci) : ton propre diagnostic de la v2 en complément du mien, puis **trois directions d'histoire vraiment différentes**, chacune avec : l'idée forte en une phrase, le problème concret et l'échéance, la justification du tri, ce que sont les mots, la vérité cachée, les fins, et ses faiblesses honnêtes. Puis ta recommandation.
2. **Bible** de la direction recommandée : monde (avec les chiffres vérifiés par calcul : montre tes calculs), personnages (désir, peur, secret, voix avec 5 répliques exemples), enjeu, vérité cachée et ses indices, lexique (chaque mot : fonction, ce que sa perte casse, quand il apparaît), structure tour par tour, fins.
3. Plus tard : script complet, relectures critiques par d'autres, itérations.

Pour cette passe, livre **deux fichiers** dans le dossier de travail :
- `01-directions.md` : diagnostic complémentaire, trois directions, recommandation argumentée.
- `02-bible.md` : la bible complète de la direction recommandée.

Avant de livrer, relis-toi comme le ferait un lecteur hostile de hard SF puis comme un joueur pressé sur téléphone, et corrige. Liste en fin de `02-bible.md` les points dont tu n'es pas sûr.

Tout en français. Écris l'apostrophe typographique ’ dans le texte de jeu.
