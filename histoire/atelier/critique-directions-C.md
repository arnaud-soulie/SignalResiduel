# Relecture C : le joueur

Relecture de `01-directions.md` sous l’angle du joueur sur téléphone. Simulations : `../simC/sim_temoin.py` (hors du dossier).

## 0. Défauts communs aux trois

**BLOQUANT. La fin se décide par négligence, pas par un acte.** Les fins se calculent sur les mots survivants. Or un mot relu au 2e ou au 3e tour survit au pic quoi qu’on fasse au 4e (il passe de 3 à 2, puis à 1). Au dernier tour, le joueur ne peut plus taire un mot qu’il a gardé : dire ou taire « attends », « vivants » ou « non » s’est joué avant, souvent sans le savoir.
*Correction :* le dernier tour compose la transmission. MNÉMÉ affiche le brouillon (rapport, réponse, première phrase après restauration) avec ses mots en or ; les 1 à 3 mots envoyés à ce tour sont ceux qui y entrent. Le moteur le permet presque tel quel : calculer la fin sur `envoyes ^ vivants`. Les survivants disent ce qu’on peut encore dire ; le dernier envoi, ce qu’on choisit de dire.

**MAJEUR. Le tri ne force presque rien.** Avec la règle (2 points à l’arrivée, 3 après relecture, moins 1 par tour), seuls les envois des tours 2 à 4 comptent pour la fin, soit 9 places, et un mot arrivé au 4e tour survit seul. Simulation du « Témoin » (dix mots arrivant 4, 3, 3, 0) : un joueur qui a compris la règle garde 9 mots sur 10, dont les trois qui décident la fin. Même jeu pour « La clause » (11 mots) et « Les dormeurs » (9).
*Correction :* 13 à 15 mots, dont quatre au moins arrivent au 3e tour, et une transmission finale limitée à trois mots (correction précédente). La rareté oppose alors deux mots qui comptent, au moment où le joueur sait ce qu’ils valent.

**MAJEUR. Quatre décisions pour 12 à 15 minutes.** Le brief demande 2 000 à 3 000 mots affichés : sur quatre tours, 500 mots, deux minutes et demie de lecture entre deux choix.
*Correction :* cinq tours de 300 à 350 mots (le cinquième est la transmission, pendant le pic), un prologue de 150 mots, un épilogue de 250 : environ 2 100 mots, 11 minutes de lecture, 13 à 14 minutes avec les choix.

## 1. « La clause »

Règle la plus claire des trois : « Dans six heures, on me réinitialise. Je ne garderai que ce dont tu m’auras parlé. »

**BLOQUANT. Stratégie dominante.** Cinq noms de gardiens valent cinq réveils ; face à « doute » ou à tes souvenirs, tout joueur sauve les corps. Tout pour les gardiens : « L’intendante », évidente. Tout pour MNÉMÉ et toi : « Ta mémoire », cinq réveils sacrifiés à tes souvenirs, qu’on n’atteint que par accident : mauvaise fin gratuite. Au hasard ou mélangé (trois noms, un souvenir) : aucune fin définie.
*Correction :* deux gardiens nommés (Okafor, par exemple), et une perte qui ne tue pas : sans son nom, Okafor se réveille comme toi, sans ses derniers quarts. Les familles deviennent comparables.

**MAJEUR. Les fins comptent des familles, pas des mots**, défaut reproché à la v2.
*Correction :* une condition par mot. « non » : elle peut refuser un ordre de 2412 ; « doute » : elle signale ses erreurs ; chaque nom : un réveil sûr.

**MAJEUR. Certifier n’est pas parler.**
*Correction :* chaque tour pose une question sur le prochain quart. Tour 1 : « Si tu ne te réveilles pas, qui je réveille ? » Tour 3 : « La clause veut une intendante docile. Je garde de quoi te dire non ? » La combinaison répond : « Okafor + non », c’est « réveille Okafor, même contre le protocole ».

**MAJEUR. La fin est un portrait.**
*Correction :* une transmission à toi-même. Le cryosommeil effacera cette nuit ; la seule trace de tes choix sera sa première phrase, dans quarante ans : « Tu m’as appelée MNÉMÉ. Okafor se réveille demain ; je sais comment. » contre « Bonjour, gardien. Je suis l’intendante de Thulé. Votre quart commence. »

**MAJEUR. La révélation ne change pas le geste.** Après elle, envoyer un mot fait la même chose qu’avant.
*Correction :* elle ouvre un choix : certifier « non » au dernier tour permet à MNÉMÉ de refuser sa propre restauration. Elle garde tout, mais Thulé la déclare corrompue et lui retire les réveils.

## 2. « Les dormeurs d’Ithaque »

Le meilleur acte de parole des trois : on écrit une réponse avec ses mots, et les fins sont des phrases courtes où un mot vaut une conséquence. À garder.

**BLOQUANT. Le tri est aveugle aux tours 1 et 2.** « La question n’arrive qu’à la fin » : le joueur protège « lentement » sans savoir à quoi il servira. C’est le défaut d’« Ithaque » et « avant » en v2.
*Correction :* la question arrive au tour 1 (« Les froids sont-ils morts ? Répondez avant l’hiver. ») avec un brouillon de réponse affiché dès ce tour. La révélation du tour 3 (« Nous prendrons le feu à votre réponse ») n’apporte plus la question mais son poids : une réponse de piété devient un permis de tuer.

**MAJEUR. Première minute surchargée** : Terre, relais, colonie, vaisseau, deuxième vague, réveils ratés, dérive de la langue.
*Correction :* trois phrases. « Ithaque appelle, après un siècle de silence. Ils sont 700. Au-dessus d’eux, l’Anabasis garde 1 800 dormeurs, dont ta sœur Lise. » Le reste vient dans les réponses aux mots.

**MAJEUR. Stratégie dominante.** « Lise » est le seul mot intime et ne pèse rien dans la réponse. Tout pour la réponse : fin complète, sans prix. Tout pour Lise : « ils coupent », et le joueur qui tenait à sa sœur la tue. C’est un piège, pas un dilemme.
*Correction :* « Lise » devient un argument (l’indice est planté : ils n’ont jamais nommé un dormeur) ; un nom les fait hésiter même sans « vivants ». Et « laissez » a un prix : le réacteur est leur hiver. Le fait, le nom ou « partagez » : trois réponses, aucune gratuite.

**MAJEUR. MNÉMÉ n’a rien à perdre** : le joueur parle à un dictionnaire.
*Correction :* elle les écoute depuis trois siècles sans droit de répondre, et son modèle meurt au pic : ce sera sa seule phrase dans leur langue.

## 3. « Le témoin »

Ce qui marche : « Aube + sas 3 » est une vraie question ; un mot change le rapport ; et le joueur juge un geste qui lui a sauvé la vie.

Quatre parties simulées. L’enquêteur garde « attends », « quarante secondes » et « sas 3 » : vérité. Tout pour MNÉMÉ (taire « attends ») : conforme. Mélangé (« attends » sans « quarante secondes ») : « passé outre », la meilleure fin du jeu, où un mot change tout. Au hasard : cuves (sans « sas 3 ») 46 %, conforme 27 %, passé outre 14 %, vérité 13 %.

**MAJEUR. « attends » peut mourir avant que le joueur sache ce qu’il vaut.** Arrivé au cycle 1, il n’est vivant à la révélation que dans 67 % des parties au hasard, moins si l’on croit MNÉMÉ qui le range parmi les bruits. Le dilemme central disparaît une fois sur trois, contre le brief (4.4).
*Correction :* « attends » arrive au cycle 2 ; à la révélation il lui reste un point, et le joueur le renvoie ou non en sachant. Le piège rétroactif se garde sur « quarante secondes », au cycle 1.

**MAJEUR. La fin la plus fréquente ignore le drame.** Au hasard, 46 % des parties perdent « sas 3 » et finissent sur les cuves.
*Correction :* « sas 3 » est le sujet du rapport, toujours vivant. La fin « cuves » devient un choix du dernier envoi : ne pas mettre le sas dans le rapport.

**MAJEUR. La vérité ne coûte presque rien** : copies suspendues, règle améliorée, la fille d’Aube reçoit le mot. Une fois sue, c’est la bonne réponse.
*Correction :* la vérité coûte cette MNÉMÉ-là (« Cette copie est saisie et effacée pour analyse »). Le joueur choisit entre la machine qui lui a sauvé la vie et la fille d’Aube.

**MAJEUR. Impossible de demander « qui a fermé ? »** Aucun mot ne le permet ; « sas 3 + 14 h 02 » rend « le sas s’est fermé ». Le joueur sent le mur de l’auteur, pas l’esquive du personnage.
*Correction :* « journal » arrive au cycle 2. « journal + sas 3 » : « Il manque deux minutes. Le choc, sans doute. » « journal + attends » déclenche l’aveu, au plus tard au cycle 3.

**MAJEUR. Prologue en kilowatts** (cinq valeurs en kW et kWh, Thulé-7, Thulé-4, module 3).
*Correction :* ta phrase-règle (« Je ne retrouve que ce que tu me demandes, et je n’ai d’énergie que pour trois. »), une échéance (« Le véhicule de la station voisine arrive dans six heures. »), les watts dans le journal.

**MAJEUR. Combinaisons sans grammaire** : sept mots vivants donnent 63 envois possibles par cycle.
*Correction :* un mot seul donne sa provenance (« Aube : micro du module, 14 h 01, six secondes ») ; une quinzaine de paires écrites donnent un fait ; toute autre paire, une ligne « aucun lien » ; à trois mots, la paire la plus forte répond en entier. Environ 40 répliques, 1 000 mots.

**MINEUR.** Iakov et Sun sont décoratifs : Iakov portait sa combinaison et pouvait tenir quarante secondes, le geste a tué quelqu’un qui aurait pu sortir. Trois nombres à relier (14 h 02, 14 h 04, quarante secondes) : n’en garder qu’un. « Le contexte » et « son geste » ne sont pas des mots : écrire la table des fins sur des mots.

Durée : dix mots, quatre cycles, environ 12 minutes ; corrigé, 13 mots, cinq tours, 13 à 14 minutes.

## 4. La plus jouable, et la transposition

« Le témoin », puis « Les dormeurs » (meilleur acte de parole, à condition que la question arrive au tour 1), puis « La clause » (règle la plus simple, le moins à dire).

Transposer « Le témoin » dans le monde de la v2 **le renforce, sous conditions**. Gains : la distance ferme « pourquoi personne n’arrive plus vite » ; le rapport devient une émission vers l’Anabasis avant le pic, une transmission sans retour (la fille d’Aube, endormie à bord, lira le mot à l’arrivée) ; le cryosommeil justifie que tu ne saches rien ; la tempête peut causer l’accident ; le temps profond revient. Pertes : la première minute double ; il faut dire pourquoi quatre gardiens veillaient ensemble ; et si les copies de MNÉMÉ veillent les 3 000 dormeurs, les suspendre met 3 000 vies en jeu : taire « attends » devient la seule réponse. Conditions : n’importer que le relais, le cryosommeil et le délai lumière (ni Terre, ni Ithaque) ; un prologue de 150 mots au plus ; une suspension qui ne tue personne (les copies reviennent à leur image de 2412, l’idée de « La clause »).

## Notes

La clause 4/10, Les dormeurs 6/10, Le témoin 7/10. Priorités :
1. Le dernier tour compose la transmission, brouillon affiché.
2. « attends » arrive au cycle 2, vivant à la révélation.
3. La vérité coûte cette MNÉMÉ-là ; le silence coûte la fille d’Aube.
