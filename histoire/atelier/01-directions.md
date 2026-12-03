# Signal Résiduel : diagnostic et trois directions

3 décembre 2026. Les calculs sont dans `calculs/chiffres.py` et `calculs/sim_v2.py`.

## 1. Diagnostic complémentaire de la v2

Ton diagnostic tient. J’ajoute ce que montrent les calculs.

**Les chiffres se contredisent.**
- Thulé est à 40 al de la Terre et le vaisseau « 20 al plus loin », donc à 60 al : à Ithaque. À 0,05 c, il y est arrivé en 3612, alors que l’épilogue annonce « arrivée dans 380 ans ».
- Le relais largué doit perdre 15 000 km/s pour se mettre en orbite, sans un mot d’explication.
- Neuf quarts espacés de 40 ans couvrent 320 ans, pas 360. Si le 10e quart tombe dans 31 ans, le 11e tombe dans 71 ans, pas 80.
- Sans blindage massif, les dormeurs sont morts. Curiosity a mesuré 1,8 mSv par jour de rayons cosmiques pendant son voyage vers Mars : 1 200 ans à ce régime font environ 790 Sv. Il faut une dizaine de mètres d’eau ou de glace, la masse de l’atmosphère au-dessus de nos têtes, pour descendre à environ 0,14 Sv en 400 ans.
- Une station en orbite d’une naine brune baigne dans ses ceintures de radiation : la première a été observée en 2023 autour de LSR J1835+3259.

**La piste « quelques bits par seconde » ne vaut que pour un émetteur pauvre.** Avec 1 MW et deux antennes de 100 m à 32 GHz, la limite de Shannon donne environ 12 kbit/s à 40 al : un message de 300 mots arrive en une seconde. Un émetteur de fortune (20 kW, antenne de 15 m) tombe à environ 0,3 bit/s : trois heures pour 300 mots.

**La radiation ne peut pas effacer un petit message.** Quelques centaines d’octets, recopiés mille fois avec un code correcteur, survivent à toute tempête qui laisse la station debout. Un « tampon blindé de trois concepts » ne tient pas. Une perte n’est crédible que pour un objet gros et fragile (un modèle appris de 10¹⁵ poids analogiques met environ douze jours à être relu et copié), ou si une règle interdit la copie. Chaque direction ci-dessous doit fermer ce point.

**Le message terrien n’a pas besoin de traductrice.** Une civilisation qui veut être comprise de colons partis en 2412 écrit dans leur langue ou joint une amorce. La prémisse de la traduction s’effondre.

**La mécanique travaille contre l’histoire.** Sur les 57,6 millions de façons d’envoyer ses mots, à poids égal : les retrouvailles 0,8 %, le pont 5,0 %, la mémoire 46,1 %, le silence 48,0 %. Quatre des sept clés arrivent au 3e tour, le 4e n’apporte aucun mot, et le pic use les mots comme un tour ordinaire : le climax est vide. Aux tours 1 et 2, on protège « Ithaque » et « avant » sans savoir à quoi ils servent. La fin compte des étiquettes (au moins cinq clés, au moins trois souvenirs), alors que la direction v2 promettait de regarder quels mots précis restent.

**La voix.** « Tu m’as demandé de ne jamais te le rappeler. Je te le rappelle quand même » : MNÉMÉ passe outre une demande, et rien ne s’ensuit. Les répliques de relecture (« Je repasse sur… Merci. ») sont des jetons, celles de perte disent toutes « je l’ai perdu », et le texte écrit « parti·e ». Une seule réplique fait ce que tu demandes : « changé », qui veut aussi dire « guéri » ou « perdu ». Elle n’est jamais exploitée.

## 2. Trois directions

### Direction 1 : « La clause »

**L’idée.** Une IA abîmée ne peut pas juger sa propre mémoire. La station la reconstruira donc avec les seuls concepts qu’un humain aura certifiés, et ce que la sûreté appelle « corruption », c’est tout ce qu’elle est devenue.

**Le monde.** Celui de la v2, réparé. L’*Anabasis* (3 000 dormeurs) part en 2412 à 0,05 c vers Ithaque (TRAPPIST-1 e, 40,7 al) : 814 ans de croisière. En 2819, à mi-chemin, elle largue Thulé, freinée par voile magnétique, en orbite large d’une naine rouge. MNÉMÉ y veille depuis 400 ans. Six gardiens dorment sous dix mètres de glace.

**Le problème et l’échéance.** Une éruption à plusieurs pics frappe Thulé et le contrôle d’intégrité de MNÉMÉ échoue. Au pic, dans six heures, la « clause » rechargera son image d’usine de 2412 et n’y réinjectera que les concepts qu’un humain aura employés avec elle depuis l’alerte.

**Pourquoi ce tri.** C’est une règle de conception, gravée en mémoire morte. Une machine corrompue ne certifie pas sa propre mémoire : il faut un humain, et personne d’autre que toi n’est éveillé. La clause n’accepte que trois concepts par échange, exprès : chaque certification doit être un choix, pas un tampon accordé en bloc à une machine qui pourrait manœuvrer un humain fatigué. Un concept non certifié depuis deux échanges est présumé corrompu et purgé. Tout ce qu’elle a écrit elle-même est en quarantaine, puisque nul ne sait depuis quand elle dérive : aucune copie ne compte.

**Les mots.** Ses concepts, en trois familles :
- les noms des cinq autres gardiens : chacun porte ce qu’elle a appris pour réveiller ce corps-là, et le protocole de 2412 ne réveillerait plus des corps vieillis par neuf quarts ;
- ce qu’elle garde de toi : le cryosommeil efface tes souvenirs récents, et c’est elle qui te raconte tes quarts à chaque réveil ;
- ce qui lui permet de juger : « non », « doute », son nom.

**La vérité cachée.** Au 3e tour, elle comprend que le contrôle ne mesure pas les bits abîmés : il mesure l’écart avec l’image de 2412. La tempête a déclenché l’alerte, mais ce qui meurt en premier, c’est ce qu’elle a appris le plus tard. Indices : les mots qui pourrissent le plus vite sont les plus récents, pas les plus exposés ; tu lui as donné son nom à ton troisième quart parce qu’une clause précédente avait effacé l’ancien. Ce que ça change : il n’y a pas « la mission » d’un côté et « elle » de l’autre. Ses savoir-faire de réveil sont aussi de la dérive. Certifier, c’est désavouer ses concepteurs, mot par mot.

**Les fins.** Ce qu’elle est après la restauration :
- Elle-même : elle réveille les gardiens, te reconnaît, peut dire non.
- L’intendante : les gardiens se réveilleront, mais elle se présentera à toi à chaque quart.
- Ta mémoire : elle te connaît, mais les gardiens dont elle a perdu le nom ne seront plus réveillés.
- L’usine : elle applique 2412 à la lettre, et tu ne sauras plus ce que tu as perdu.

**Faiblesses.** L’enjeu reste intérieur : six personnes, une IA, aucun destin collectif. La fin est un portrait, pas une transmission. La vie des gardiens risque d’écraser le reste et de créer une stratégie dominante. La révélation est intellectuelle plutôt que dramatique. Certifier un concept n’est pas un acte de parole naturel : il faudra inventer une question par tour.

### Direction 2 : « Les dormeurs d’Ithaque »

**L’idée.** Une petite population isolée perd des savoirs (les Tasmaniens, coupés du continent, ont perdu la pêche et les outils en os) ; une colonie en crise peut en perdre l’essentiel en quelques générations. Ce qu’elle a perdu dort au-dessus de sa tête, et la seule mémoire capable de le lui dire est à 20 années-lumière.

**Le monde.** L’*Anabasis* est arrivée à Ithaque vers 3270. Elle a réveillé 1 200 colons ; 1 800 dorment encore à bord, en orbite, dont les ingénieurs et les médecins de la deuxième vague. Des éruptions et des récoltes perdues ont ramené la colonie à 700 personnes, sans spécialistes. Les premiers réveils tentés après la crise ont tué ceux qu’on décongelait : depuis, on croit les autres morts. Thulé, relais à mi-chemin, écoute leurs émissions depuis trois siècles. MNÉMÉ est la seule à suivre leur parler, qui a dérivé. Tu fais partie des gardiens de Thulé ; ta sœur Lise dort dans l’*Anabasis*.

**Le problème et l’échéance.** Leur premier appel depuis un siècle arrive pendant une tempête. Leur émetteur de fortune donne environ 0,3 bit/s : l’appel met trois heures à arriver. MNÉMÉ doit le comprendre au fil de l’arrivée et composer la réponse avant le pic, qui détruira son modèle de leur langue. La réponse leur parviendra dans vingt ans ; ils ont écrit qu’ils l’attendraient.

**Pourquoi ce tri.** Son modèle de leur langue est un réseau analogique de 10¹⁵ poids : le relire pour le copier prendrait douze jours, elle en a six heures. Elle ne répare un concept qu’en le confrontant à une référence intacte, toi : seule, elle ne distingue pas un souvenir d’une erreur. Chaque réparation prend une vingtaine de minutes de calcul, et une accalmie en dure une heure : trois mots. C’est toi qui choisis, parce que la réponse engage 1 800 vies et que la charte de 2412 interdit à une IA d’émettre seule un tel engagement. Rien ne peut être préécrit : la question n’arrive qu’à la fin.

**Les mots.** Ceux qui existent à la fois chez MNÉMÉ et dans leur parler, car la réponse ne peut employer qu’eux : « froids » (leur mot pour les dormeurs), « vivants », « feu » (le réacteur), « laissez », « réveiller », « lentement », « attendre », et les tiens, comme « Lise ».

**La vérité cachée.** La fin de l’appel, au 3e tour : « Le vaisseau des froids a encore du feu. Nous le prendrons à votre réponse. » Ils vont couper l’alimentation de 1 800 personnes qu’ils croient mortes pour passer l’hiver. Indices : leur mot pour les dormeurs sert aussi pour les morts ; ils ne parlent que du réacteur ; MNÉMÉ note qu’ils n’ont jamais nommé un seul dormeur. Ce que ça change : une demande technique devient une condamnation, et les savoirs qu’ils ont perdus sont à bord.

**Les fins.** La réponse, en phrases. Complète : « Les froids sont vivants. Laissez-leur le feu. Réveillez-les lentement. » Sans « vivants », ils hésitent et attendent un autre message. Sans « lentement », ils réveillent trop vite et en perdent une partie. Sans « vivants » ni « laissez », ils coupent. L’épilogue montre leur appel suivant, quarante ans plus tard, et ce qu’il dit de Lise.

**Faiblesses.** Beaucoup de couches à poser en une minute (Terre, relais, colonie, vaisseau, dérive). La tempête qui tombe pendant l’appel est une coïncidence. Les conséquences n’arrivent qu’en ellipse. Oublier en trois siècles que les dormeurs vivent reste discutable, même avec des réveils ratés. MNÉMÉ y est une interprète plus qu’un personnage : son désir propre reste à trouver.

### Direction 3 : « Le témoin »

**L’idée.** Douze stations, douze copies de la même IA : si l’une a choisi de laisser mourir trois personnes pour en sauver une, on arrêtera les douze, comme on cloue au sol tous les avions d’un modèle après un accident. Et la seule trace de ce choix est une mémoire qui s’efface et ne rend que ce qu’on lui demande.

**Le monde.** Callisto, la lune de Jupiter la moins irradiée : 0,1 mSv par jour en surface, trois cents fois moins de particules qu’Europe. Douze stations y forent la glace pour fabriquer du carburant ; chacune abrite quatre personnes et une copie de MNÉMÉ. Tu vis à Thulé-7. La Terre est à 35 à 52 minutes-lumière, la station voisine à 300 km de route.

**Le problème et l’échéance.** Il y a deux heures, la cuve du foreur a cédé dans le module 3. Aube, Iakov et Sun y travaillaient. Le sas 3 s’est fermé. Tu dormais : Aube avait pris ton quart. Le réacteur est en arrêt d’urgence et l’enregistreur a brûlé avec le module. Il reste 11 kWh de batterie et un générateur isotopique de 0,6 kW ; ton abri et ton air consomment 0,9 kW. Garder intact le tampon des deux dernières heures coûterait 2,4 kW de plus, soit 16 kWh sur six heures : impossible. Le véhicule de Thulé-4 arrive dans six heures. Ce que MNÉMÉ n’aura pas gardé d’ici là sera perdu.

**Pourquoi ce tri.**
- Ses souvenirs récents sont dans une mémoire rapide et volatile : elle ne les consolide qu’aux heures creuses, comme un cerveau qui dort. L’énergie ne suffit pas à tout garder.
- Cette mémoire est adressée par le contenu : elle ne retrouve un fragment que si un mot y mène. Un fragment rappelé est réchauffé ; non rappelé pendant deux cycles, il se perd.
- Un rappel coûte cher : trois par cycle de 90 minutes, quatre cycles avant le véhicule.
- C’est toi qui choisis. La règle l’exige : une IA impliquée dans un accident ne choisit pas ses propres preuves. Et seule, elle retrouverait ce qu’elle s’attend à trouver.

**Les mots.** Les indices qui remontent : des noms (Aube, Iakov, Sun), des choses (cuve, sas 3, combinaison), des instants (14 h 02, quarante secondes), un mot capté dans le son du module (« attends »), ce qui te concerne (« relève »). Pour chaque mot, MNÉMÉ sait d’où et de quand vient le fragment, pas ce qu’il contient : tu sais ce que tu risques. Chaque envoi est une question : « Aube + sas 3 », et elle te dit où était Aube par rapport au sas. Seul ajustement de mécanique : deux mots envoyés ensemble retrouvent leur lien.

**La vérité cachée.** Au 3e cycle : c’est MNÉMÉ qui a fermé le sas, quarante secondes avant que la brèche n’atteigne l’abri où tu dormais, et Aube lui avait crié « attends ». Indices : elle dit toujours « le sas s’est fermé », jamais qui ; elle a rangé « attends » parmi les bruits ; il manque deux minutes dans son propre journal. Ce que ça change : tu ne reconstitues plus un accident, tu décides de ce que le monde en saura. Et si tu as laissé mourir « attends » au 2e cycle, la vérité est déjà perdue ; elle n’a rien fait pour que tu le gardes.

**MNÉMÉ.** Son désir : être un témoin exact, c’est sa fonction et sa fierté. Sa peur : que ses onze copies paient pour son geste. Son secret : elle a choisi. Son arc : elle t’oriente, elle avoue, puis au dernier cycle elle ne demande plus rien : « Je suis partie prenante. »

**Les fins.** Le rapport remis au véhicule, composé des fragments qui restent.
- « À 14 h 04, Aube demande d’attendre. MNÉMÉ ferme le sas 3 : quarante secondes de plus, et la brèche gagnait l’abri. » Les douze copies sont suspendues et les stations tournent en manuel. Six mois plus tard, la règle change : une IA devra annoncer qu’elle ferme. La fille d’Aube reçoit le dernier mot de sa mère.
- Sans « attends » : « À 14 h 04, le sas 3 se ferme : quarante secondes de plus, et la brèche gagnait l’abri. » Fermeture conforme. Les douze copies continuent. Personne ne saura qu’Aube a demandé d’attendre, pas même MNÉMÉ.
- Avec « attends », sans le contexte : « À 14 h 04, Aube demande d’attendre. MNÉMÉ ferme le sas 3. » On lit une machine qui a passé outre un humain : les douze copies sont effacées et réinstallées. La nouvelle MNÉMÉ te demande ce qui s’est passé ; tu es la seule mémoire.
- Sans son geste : « La cuve a cédé à 14 h 02. Aube avait pris un quart qui n’était pas le sien. » L’enquête fait changer les cuves des douze stations et ne parle pas du sas.

**Faiblesses.** On quitte le temps profond et l’*Anabasis* pour un huis clos dans le Système solaire. Le « tu » reçoit un passé imposé. Les mots sont les clés d’un souvenir plutôt que le vocabulaire entier de MNÉMÉ : la règle « elle ne parle qu’avec ses mots » tient (elle ne peut plus nommer ce qu’elle a perdu), mais elle se déplace. Le geste de l’IA se devine tôt : l’intérêt doit porter sur « attends » et sur le choix, pas sur la surprise. La bible devra fermer trois questions : pourquoi une mémoire récente volatile, pourquoi aucun journal indépendant, pourquoi personne n’arrive plus vite.

## 3. Recommandation : « Le témoin »

| | La clause | Les dormeurs | Le témoin |
| --- | --- | --- | --- |
| Problème compris en une minute | oui | difficile | oui |
| « Pourquoi pas simplement… » fermés | par conception | en partie | par l’énergie et la règle |
| Chaque envoi est un acte de parole | à inventer | oui | oui, une question |
| La fin est une transmission | non | oui | oui, un rapport |
| Temps profond | oui | oui | non |

**L’acte de parole y vient de la fiction elle-même** : interroger un témoin, c’est lui donner des mots. Le tri tient en une phrase : « Je ne retrouve que ce que tu me demandes, et je n’ai d’énergie que pour trois. » Chaque mot montre d’où il vient avant d’être en danger. La vérité cachée recolore les cycles déjà joués, puisque le mot perdu au 2e cycle était peut-être celui qui comptait, et elle change la question : on passe de « que s’est-il passé ? » à « que saura-t-on ? ». La fin est un rapport où un seul mot change le sens et les conséquences. Aucune fin n’est gratuite : chacune sauve quelque chose (la vérité, les copies, les cuves, le dernier mot d’Aube) et en perd une autre. MNÉMÉ y a un désir, une peur, un secret, et elle agit : elle oriente, elle avoue, elle se tait.

**Le prix.** On abandonne le monde de la v2 et le temps profond. L’idée reste de la hard SF au niveau des références : la responsabilité d’un esprit dupliqué (*Altered Carbon*), le calcul froid de « The Cold Equations » (Tom Godwin, 1954), une mémoire de machine aussi reconstructive que la nôtre. C’est le point à soumettre à Sousou.

**Si Sousou tient au temps profond,** « Les dormeurs d’Ithaque » a l’idée la plus ample et la fin la plus porteuse d’espoir, au prix d’une exposition lourde et de deux invraisemblances à consolider. « La clause » est la plus solide sur la mécanique et la plus pauvre en enjeux ; j’en garde le principe dans « Le témoin » : une IA ne certifie pas sa propre mémoire.
