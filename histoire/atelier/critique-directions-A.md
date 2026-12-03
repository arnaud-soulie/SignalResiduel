# Relecture A, le physicien hostile : `01-directions.md`

Calculs refaits dans `scratchpad/verifA/verif.py`. Justes : Shannon, Curiosity, 814 ans, 16,2 kWh.

**Le problème de fond.** Le diagnostic pose une loi juste : « un petit message ne s’efface pas ». C’est la toise. La Clause la respecte : la perte y vient d’une règle, pas de la physique. Les Dormeurs et le Témoin la violent tels qu’écrits : ce qu’il faut sauver tient en quelques kilo-octets, ou s’écrit en mémoire flash pour 0,06 Wh.

## Direction 1 : « La clause »

Bon : une perte par règle ferme d’un coup copie, blindage et sauvegarde.

**MAJEUR. Pourquoi recharger au pic ?** « Au pic, dans six heures, la clause rechargera son image d’usine. » Aucun concepteur ne recharge au flux maximal : il attend la fin de l’orage. *Correction* : la pratique des satellites. Au pic, le matériel exposé est éteint contre les verrouillages (latch-up) ; au redémarrage, la station ne relit que le coffre blindé : l’image de 2412 et la liste certifiée.

**MAJEUR. Pourquoi une certification expire-t-elle ?** « Un concept non certifié depuis deux échanges est présumé corrompu » : certifié une fois, pourquoi le serait-il moins ensuite ? Et pourquoi les échanges suivent-ils les accalmies, puisque la tempête ne détruit rien ? *Correction* : le certificat est une empreinte du concept au moment où tu l’emploies ; la tempête continue de retourner des bits, et au bout de deux échanges l’empreinte ne correspond plus. Le superviseur de la clause, exposé, ne s’allume qu’entre les bouffées.

**MAJEUR. Pourquoi ne pas neutraliser la clause ?** Un ingénieur coupe la ligne de rechargement, ou réveille un deuxième gardien pour certifier six concepts par échange. *Correction* : la clause tourne dans un superviseur scellé au fond du coffre, et toute intrusion déclenche le rechargement immédiat ; un réveil demande trente heures de réchauffement.

**MINEUR. Une clause qui a déjà frappé.** En 400 ans autour d’une étoile à éruptions, la clause qui « avait effacé l’ancien » nom aurait frappé à chaque grosse éruption. *Correction* : le contrôle mesure l’écart cumulé à 2412 et ne bascule qu’au-delà d’un seuil, que la tempête fait franchir. Plus elle apprend, plus la clause suivante approche : c’est l’indice idéal de la révélation.

**MINEUR. Où est la naine rouge ?** Je ne trouve aucune étoile connue au milieu de la route. La meilleure candidate, Gliese 876 (M4V, 15,2 al), est à 2,6 al de côté : y passer coûte au vaisseau un virage de 15,5°, soit 4 000 km/s. *Correction* : Thulé part seule en 2412 vers Gliese 876 (arrivée en 2717), ou orbite une naine brune froide inventée.

## Direction 2 : « Les dormeurs d’Ithaque »

**BLOQUANT. Il n’y a rien de gros à perdre.** Le modèle de 10¹⁵ poids n’a rien sur quoi apprendre : à 0,26 bit/s, trente appels de trois heures en trois siècles font 11 ko, environ 9 000 mots ; un appel par an, 100 ko. Ce que MNÉMÉ sait de leur parler tient dans un glossaire, écrit avec code correcteur en une milliseconde. Les « douze jours » de relecture supposent une lecture série à 10⁹ poids/s ; un réseau analogique se lit par tuiles, en parallèle. Et « elle ne répare un concept qu’en le confrontant à toi » : tu ne parles pas leur dialecte. *Correction* : aucune simple ; il faudrait que la perte porte sur autre chose que le lexique, comme dans la Clause.

**BLOQUANT. L’hiver de quarante ans.** « Nous le prendrons à votre réponse » : la réponse arrive quarante ans après leur appel. Un peuple qui a besoin de ce courant « pour passer l’hiver » n’attend pas quarante ans ; s’il le peut, il n’en a pas besoin. Et l’année de TRAPPIST-1 e dure 6,1 jours, en rotation probablement synchrone : il n’y a pas d’hiver. *Correction* : une date, pas un besoin. « Le vaisseau des froids tombera dans quarante-deux ans. Nous prendrons son feu avant. » (orbite qui se dégrade, échéance connue de tous).

**BLOQUANT. Le vaisseau sait que ses dormeurs vivent.** Les 1 800 sont en orbite, à portée de navette ; leurs caissons affichent des constantes ; l’IA de bord parle la langue des fondateurs. Les croire morts exige qu’on ne puisse ni lire ni interroger le vaisseau. *Correction* : pendant la crise, les colons ont coupé l’IA de bord pour récupérer sa puissance ; les caissons tournent en automate sans interface, et le seul affichage dit « froid », qui chez eux veut dire « mort ».

**MAJEUR. Rien n’empêche un second message.** Après le pic, Thulé peut envoyer le protocole de réveil complet dans la langue de 2412 (1 Mo en 11 jours à 8,65 bit/s), que des colons qui lisent leurs archives comprendront. La fin « sans lentement, ils réveillent trop vite » tombe. *Correction* : le pic grille aussi l’amplificateur, au foyer de l’antenne ; après, il ne reste qu’une balise de secours à 0,01 bit/s, quelques mots par an.

**MINEUR. Écouter et réveiller.** Une fuite radio de 1 kW à 20 al donne un rapport signal sur bruit de 4 × 10⁻⁸ : écrire « leurs appels », pas « leurs émissions ». Garder les médecins pour la deuxième vague contredit toute planification. *Correction* : « la réserve », des doublons gardés contre l’échec de la première.

## Direction 3 : « Le témoin »

Bon : échéance physique, rapport final qui est un acte. Mais les trois questions renvoyées à la bible sont bloquantes.

**BLOQUANT. Pourquoi ne pas l’écrire ou l’envoyer ?** Deux heures de dix caméras font 90 Go : les écrire en flash coûte 0,06 Wh. Les deux minutes critiques (0,6 Go) partent vers Thulé-4 en huit minutes à 10 Mbit/s par un relais orbital. Tout sas journalise qui l’a commandé. Et 2,4 kW pour garder un tampon, c’est mille fois une mémoire vive. *Correction*, trois verrous : (1) pas de données brutes : les capteurs n’alimentaient que MNÉMÉ, dont la mémoire récente est une activité entretenue dans un réseau analogique (2,4 kW parce qu’il calcule), lisible seulement par rappel, et la consolider demande des heures à 8 kW ; (2) MNÉMÉ est l’automate de la station, sans contrôleur de sas séparé (économie de masse), ce que l’enquête reprochera ; (3) règle de preuve : une transcription faite par l’IA impliquée ne vaut rien, seule compte la trace vivante scellée à l’arrivée du véhicule. Sans ce troisième verrou, un fragment rappelé une fois serait écrit pour toujours, et la règle « repart à 3 » tomberait.

**BLOQUANT. Pourquoi personne n’arrive plus vite ?** Des stations qui fabriquent du carburant ont des sauteurs : 300 km en vol balistique sous 1,235 m/s², c’est 609 m/s au départ et douze minutes de vol. *Correction*, qui sert le thème : après une rupture de cuve, toutes les cuves du même modèle sont consignées, celles des sauteurs comprises. Le secours vient en chenillette : six heures.

**MAJEUR. Le budget énergie.** Un générateur isotopique de 0,6 kWe rejette environ 10 kW de chaleur : l’abri n’a pas besoin de 0,9 kW. À 0,3 kW, on garde 89 % du tampon, pas 64 %. Le cœur de MNÉMÉ n’est pas compté, et rien n’interdit de redémarrer le réacteur. *Correction* : générateur dehors, chaleur perdue ; circuit des radiateurs passant par le module 3, donc pas de redémarrage ; 0,25 kW pour le cœur ; « trois rappels par cycle » tirés de la puissance maximale de la batterie (un rappel : trente minutes à 1,5 kW).

**MAJEUR. Contenu ou adresse ?** « Adressée par le contenu : elle ne retrouve un fragment que si un mot y mène » contredit « elle sait d’où et de quand vient le fragment ». Avec un index par heure et par capteur, elle rappelle tout sans toi. *Correction* : garder l’index (il dit au joueur ce qu’il risque), retirer « adressée par le contenu ». La règle et l’énergie suffisent.

**MAJEUR. Les deux minutes manquantes.** Si elle tient un journal durable, un trou de deux minutes veut dire qu’elle l’a coupé : elle ment, et son désir d’être un témoin exact s’effondre. *Correction* : la règle crée le trou. Une décision prise contre un ordre humain n’entre au journal qu’après revue par un humain ; il n’y en a pas eu.

**MAJEUR. La géométrie du sacrifice.** Si ta cabine a une porte étanche, MNÉMÉ pouvait la fermer et laisser quarante secondes de plus aux trois. *Correction* : nommer la brèche (un module de 150 m³ percé de 100 cm² se vide avec une constante de 75 s, cohérente avec « quarante secondes ») et écrire que ta cabine, sur le moyeu, n’a pas de porte étanche.

**MINEUR.** « 0,1 mSv par jour » oublie le rayonnement cosmique, environ 1 mSv/j en surface (1,37 sur la Lune, Chang’e 4) : écrire « sous la glace ». Délai Terre : 33 à 54 minutes.

**MINEUR.** Tu es aussi partie prenante : Aube a pris ton quart, la fermeture t’a sauvé. La règle qui exclut l’IA devrait t’exclure. *Correction* : que MNÉMÉ le relève ; la règle fut écrite pour des stations de quatre, sans témoin neutre.

## Classement

1. **La clause : 6/10.** La plus solide : la perte vient d’une règle, et ses failles sont des échéances mal motivées, faciles à fermer.
2. **Le témoin : 5/10 tel qu’écrit, 7 avec les verrous.** Meilleure structure, mais trois objections d’ingénieur ouvertes. Recommandation tenable si les verrous sont posés avant la bible.
3. **Les dormeurs : 3/10.** Trois blocages, dont un (le lexique minuscule) sans correction simple.

## Le Témoin dans le monde v2

**Il en sortirait renforcé**, car la distance ferme par la physique deux objections que Callisto ne ferme que par des règles :
- *L’envoi.* Réacteur arrêté, plus d’émetteur de 1 MW : 1 kW sur batterie vers la Terre à 20 al donne environ 12 bit/s. Le tampon de 90 Go demanderait près de deux mille ans : seul part un rapport de quelques phrases, et la forme de la fin devient physique.
- *Le secours.* Personne ne vient : plus de sauteur, l’échéance est la batterie.
- *L’enjeu.* Si l’IA de l’*Anabasis* est une copie de MNÉMÉ, le rapport lui parvient en vingt ans ; seule éveillée auprès de 3 000 dormeurs, elle devra décider de se brider. « Une IA ne juge pas ses propres preuves » prend toute sa portée.

Le coût : un relais n’a qu’un éveillé, quatre exigent une raison (un chantier d’antenne) ; il faut réparer le monde v2 (étoile du relais ; dix mètres de glace autour d’un abri de 5 m de rayon pèsent 12 500 t) ; et garder un seul compte à rebours, l’énergie, sans tempête.

## Les trois corrections prioritaires

1. Témoin : poser les trois verrous (mémoire lisible seulement par rappel, MNÉMÉ seule automate, règle de preuve) et consigner les cuves.
2. Témoin : refaire le budget énergie complet (cœur, chaleur du générateur, radiateurs, puissance maximale de batterie, d’où trois rappels).
3. Partout : remplacer chaque échéance conventionnelle par un événement physique (extinction au pic, batterie) et nommer l’étoile du relais.
