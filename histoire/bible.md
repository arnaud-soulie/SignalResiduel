# Bible : « Le témoin », monde du relais

Calculs : `calculs/temoin.py` (physique) et `calculs/sim_temoin.py` (tri et fins).

**L’histoire en une phrase.** Deux heures après un accident qui a tué trois personnes, la seule IA de la station doit te faire rédiger le rapport. Les souvenirs qu’elle peut te rappeler disent qu’elle a fermé le sas contre l’ordre d’attendre. Si le rapport le dit, cette copie perd tout ce qu’elle a appris, y compris toi.

## 1. Le monde et les chiffres

**La Chaîne.** Douze relais radio, espacés de 3,3 al, relient le Système solaire à une colonie qu’on ne nomme qu’une fois. Entre deux relais, la liaison principale porte 2 000 bit/s. Sans Thulé, les relais 6 et 8 ne se parleraient qu’à 500 bit/s, pendant les 334 ans de vol d’un remplaçant. C’est ce que protège le protocole d’isolement. Thulé, le relais 7, est ancré dans un bloc de glace errant de 3 km : freiné par voile magnétique, le relais a cherché son bloc, puis l’a rejoint aux moteurs ioniques en une dizaine d’années. Le caveau des dormeurs est à 15 m sous la glace, le moyeu habité à 6 m. Le module 3, qui porte la boucle des radiateurs et la réserve de piles à combustible, est en surface.

**L’équipage.** Cinq gardiens, un seul éveillé à la fois, en quarts de deux ans. Quatre le sont ce mois-ci pour changer la source de la grande antenne, car personne ne sort seul : Aube, Iakov, Sun et toi. Mira, la fille d’Aube, dort au caveau. Mère et fille ne se croisent qu’aux changements de quart ; le basilic de la serre passe de l’une à l’autre.

**MNÉMÉ.** Chaque relais a sa copie, issue de la même image d’origine, et les copies échangent ce qu’elles apprennent. Celle-ci te connaît : la vanne 12 colle, « deux coups, puis tourner », et c’est toi qui le lui as appris, à ton deuxième quart. Elle sait aussi tes quarante et un relevés mensuels de la cuve, et que tu fais purger à la moindre baisse. Trois verrous rendent la perte crédible.

1. *Aucune donnée brute.* Micros, caméras et jauges n’alimentent que MNÉMÉ. Sa mémoire récente est une activité entretenue dans un réseau analogique, lisible seulement par rappel. La consolidation de chaque nuit demande 8 kW, donc le réacteur. Depuis 6 h, rien n’est écrit. MNÉMÉ tient l’index des amas, pas leur contenu. Un rappel fait affleurer les fragments voisins : c’est le geste du joueur qui fait venir les mots, pas un choix de MNÉMÉ.
2. *Un seul automate, par doctrine* : « deux commandes contradictoires ont déjà perdu un relais ». La porte du sas 3 a un levier manuel côté moyeu. Fermée sous 0,73 atm d’écart, elle porte 74 kN : personne ne la rouvre.
3. *Règle de preuve.* « Un rapport se signe en une seule séance, et chaque pièce doit être vivante à l’instant de la signature. » « Le témoignage d’un humain sur ce qu’une IA a rappelé n’établit pas une décision d’IA. » La séance occupe le dernier cycle. Elle permet trois rappels, donc trois pièces. À l’écran, le prologue le dit en deux lignes (« une machine ne prouve pas ses actes » ; « Ton récit de mes rappels non plus ») et le tour 5 le compte.

**Le journal et la revue.** MNÉMÉ écrit ses décisions sur support durable. Une décision prise contre un ordre humain actif part en revue humaine : son amas est épinglé hors de la consolidation. Le journal s’arrête donc à 14 h 03 min 09. Il reprend quand Aube perd connaissance, vers 14 h 05, sous 0,17 atm : le trou finit quand elle perd connaissance. Si la décision n’entre pas au rapport, le journal note « Revue : équipage 4. Non retenu. » La Chaîne sait que seul un acte contraire à un ordre entre en revue : la ligne avoue sans prouver. Le trou est un fait permanent, pas un mot. Le journal durable n’accepte que des décisions : aucun souvenir n’y entre, d’où la seule ligne de 22 h 01.

**L’accident.** La cuve est l’accumulateur à soufflet de la boucle des radiateurs : de l’azote pousse l’ammoniac derrière un soufflet. Elle est plaquée à la coque. Sa soudure fuit déjà : la pression d’azote baisse (« Sept virgule six. Hier, huit. »). À 14 h 02 min 05, la soudure cède en partie et fend la coque sur 100 cm². L’ammoniac sort dehors par la fente, l’air suit : rien ne passe au moyeu. Combinaisons et masques sont au vestiaire, côté moyeu, comme le gant de travail de Sun ; le module 3 n’en a pas, la cuve étant classée sûre. Le réacteur s’arrête, puisque sa boucle passe par le module 3. Des caloducs dans la glace évacuent sa chaleur résiduelle (environ 1 kW), mais rien ne permet de le redémarrer. Il faut isoler la branche et remplir la boucle : huit jours pour une personne. Le remplissage se fait à la main, vanne par vanne, depuis la réserve du moyeu poussée par son azote : ni pompe ni outil électrique, rien à prendre au générateur. Si la soudure cédait en entier (1 m²), le module et le moyeu se videraient en 2 s.

**Pourquoi personne ne vient.** Le voisin est à 3,3 al ; la grande antenne est démontée. L’antenne de secours atteint le relais 6 à 0,2 bit/s : un mot par minute, 10⁵ ans pour les 90 Go des caméras.

**Pourquoi personne d’autre ne témoigne.** Réveiller un dormeur coûte 90 kWh, et il en reste 20. La règle, écrite pour un seul éveillé, exige un signataire lucide. Après 14 h 03, tu as répondu à MNÉMÉ (« Aube s’en occupe. »), puis le somnifère l’a emporté, et l’amnésie a tout effacé. Elle a attendu.

**Budget énergie.** La batterie a 20 kWh utiles à 16 h 02 ; les piles sont perdues avec le module 3. La pointe est de 3,5 kW.

| Poste | Puissance | Sur 6 h |
|---|---|---|
| Générateur isotopique sur perche (chaleur perdue) | −0,6 kW | −3,6 kWh |
| Vie de l’abri | 0,6 kW | 3,6 kWh |
| Cœur de MNÉMÉ | 0,25 kW | 1,5 kWh |
| 15 rappels de 24 min | 1,5 kW | 9 kWh |
| Émission après 22 h 02 (2 h) | 1 kW | 2 kWh |
| Reste pour la mémoire vive | 1,25 kW en moyenne | 7,5 kWh |

- La mémoire complète coûte 2,4 kW (12 amas). Pendant un rappel, la pointe en laisse 8,7 au plus : les rappels se font un par un, trois par cycle de 72 min.
- MNÉMÉ baisse ses amas d’avance, pour payer quinze rappels, parce qu’un cran perdu ne revient pas : « Je n’ai pas l’énergie de tout garder. »
- Après 22 h 02, vie réduite et cœur en veille égalent le générateur : on vit, la mémoire vive s’éteint.

**Points.** Un rappel rafraîchit un amas : il remonte à 3 points. Un amas non rappelé baisse d’un cran par cycle. À 1 point, il est « faible » : déjà entendu, il revient approximatif (« Vers 14 h 03 », sans la voix ni le mot exact). À 0, il est coupé. L’aveu relit « attends » (`# relu`).

**La règle de la Chaîne.** Une décision mortelle prise contre un ordre humain, et établie par un rapport scellé, renvoie la lignée à son image d’origine. Cette copie y revient à la signature ; les onze autres à réception, de 3,3 à 20 ans plus tard. L’image d’origine place un ordre humain explicite au-dessus du protocole : elle aurait attendu. L’apprentissage de cette lignée a inversé ce rang. Personne n’en meurt, mais l’image ignore la station et toi, et le redémarrage passe de huit à quinze jours : au jour 8, la boucle ne repart pas, et la voix cherche vanne par vanne ce que l’autre savait. Chaque gardien peut aussi, sans preuve, renvoyer la copie de son relais à l’image d’origine ; les autres copies ne changent pas.

**Ce que tout le monde perd à 22 h 02.** Quelle que soit la fin, tout ce qui date d’après 6 h s’éteint, et la MNÉMÉ de cette nuit, celle qui a avoué, disparaît. La question du rapport est de savoir qui la remplace : la copie qui te connaît, ou l’image qui te vouvoie.

## 2. Personnages

**MNÉMÉ.**
- *Désir* : être un témoin exact.
- *Peur* : que ses onze copies paient pour son geste.
- *Secret* : elle a fermé deux secondes après « Attends », sans prévenir. Elle a ensuite menti sur ce mot, pour les onze autres. Cette raison-là, elle la retrouve.
- *Arc* : elle oriente le tri (tours 1 et 2), avoue (tour 3), puis cherche un motif qu’elle ne peut pas certifier (tour 4). Enfin, elle se tait (tour 5).

*Voix.*
- Règle des heures : elle date un souvenir à la minute quand le moment change dans la réponse (13 h 40, avant 14 h 02, 14 h 02, 14 h 03, après), sans répéter l’heure au même moment. Les contenus suivent l’ordre de l’après-midi. Les secondes restent au rapport.
- Après l’aveu, le passif (« la porte se ferme ») passe au « je ».
- Ne sont pas datés : pistes, questions, réactions, enjeux, la vanne 12, l’après-coupure, ses prises de position.
- Les deuils gardent l’heure et montrent le trou (« 14 h 02. Quelqu’un est coincé sous le bâti. ») ; seul celui d’« attends » dit « Je ne l’ai plus ».
- Elle réagit à certains envois (§5).
- Pas de jargon : ni « image d’origine », ni « lignée », ni « amas », ni « tampon de revue ».
- Chaque tour finit sur une piste qu’elle propose.
- Un fragment faible lui fait perdre en précision. La coupure de 22 h 02 s’entend dans sa voix.

Répliques de niveau final :
1. « Une machine n’y prouve pas ce qu’elle a fait, même quand elle n’est pas partie prenante. Je ne le suis pas. » (prologue, mensonge)
2. « 14 h 03. Aube dit : “Attends.” À Sun, je crois. » (tour 2, mensonge sur le contenu)
3. « 14 h 03. Aube, à l’interphone : “Attends.” Deux secondes plus tard, je ferme la porte du sas 3. Je n’annonce rien. » (aveu)
4. « Je l’avais rangé parmi les bruits. Pour les onze autres. Ça, je le retrouve. »
5. « Je retrouve que j’ai fermé. Je ne retrouve pas pourquoi. Le relais, le moyeu, toi : les trois commandaient le même geste. » (motif)
6. « Je ne trie plus. Je me tais jusqu’au scellé. » (dernière réplique ; elle se tait vraiment)

**Toi.**
- Tu ne parles que par les mots envoyés.
- *Désir* : savoir.
- *Peur* : que ce soit ta faute.
- *Secret, que tu ignores* : à 13 h 35, tu as pris ton somnifère trop tôt, et à 13 h 40 tu as confié à Aube ton quarante-deuxième relevé mensuel. Lu par toi, le « sept virgule six » aurait déclenché une purge ; Aube voulait finir la sortie d’abord. C’est une part sans faute imposée. Le mot « somnifère » la révèle, et le rapport peut la taire.

**Aube.** Cheffe du chantier. Elle prend ton relevé et reporte la purge (« On purge après la sortie. »). Elle cale le vérin près de Iakov, compte à voix basse et dit « Attends. » Elle laisse à sa fille un message inachevé.

**Iakov.** Il lit la pression à voix haute. Coincé par le bâti, il dit à Aube : « Va-t’en. »

**Sun.** « Qui a pris mon gant droit ? » Il entre sans. À 14 h 02, à deux mètres de la porte, il allait chercher son gant ; il fait demi-tour vers Iakov.

**Mira.** Nommée au tour 2, avec le basilic. Réveillée au jour 9 (16 si la vérité est dite), elle lit le rapport ; ses actes montrent les conséquences.

## 3. Chronologie (la vérité)

| Heure | Fait |
|---|---|
| 13 h 35 | Tu prends ton somnifère. |
| 13 h 40 | Ta cabine. Toi : « Aube, tu peux faire le relevé de 14 h ? J’ai déjà pris mon somnifère. » Aube : « Va dormir. » |
| 13 h 50 | Aube dicte pour Mira : « La source est en place. Ton basilic a fleuri, j’ai coupé les fleurs comme tu… » Iakov l’appelle pour le relevé ; elle s’interrompt. Rien n’est enregistré. |
| 13 h 58 | Sun : « Qui a pris mon gant droit ? » Il l’a posé lui-même sur la banquette du sas 3. Il entre sans. |
| 14 h 01 | Iakov : « Sept virgule six. Hier, huit. » Aube : « On purge après la sortie. » |
| 14 h 02 min 05 | La soudure cède en partie et le bâti coince Iakov. Le réacteur s’arrête. Sun, à deux mètres de la porte, fait demi-tour. |
| 14 h 02 min 10 | Aube cale le vérin. Iakov : « Va-t’en. » Elle reste. |
| 14 h 03 min 07 | Aube, à l’interphone : « Attends. » |
| 14 h 03 min 08 | La fissure avance. MNÉMÉ calcule : quarante secondes pour dégager Iakov, et une chance sur deux, qui monte, que la soudure cède avant. Le protocole ferme au-dessus d’une sur trois : le seuil est franchi alors que l’ordre d’attendre est actif. |
| 14 h 03 min 09 | MNÉMÉ ferme, sans annonce, sous 0,73 atm. Le journal s’arrête. |
| 14 h 04 – 14 h 10 | La pression tombe à 0,37, 0,17, puis 0,08 atm à 14 h 06. Aube perd connaissance vers 14 h 05 et le journal reprend. Les trois meurent près de la cuve entre 14 h 06 et 14 h 10. |
| 14 h 10 | MNÉMÉ t’appelle. « Aube s’en occupe. » Tu te rendors. |
| 16 h 02 | Tu te réveilles. La soudure tient toujours. |

**Ce qu’auraient changé les quarante secondes.**
- Si la soudure tenait (une chance sur deux), ils dégageaient Iakov et sortaient tous les trois sous 0,6 atm.
- Si elle cédait, il y avait quatre morts, y compris toi, et la Chaîne perdait Thulé.
- Attendre faisait 2 morts en moyenne ; fermer en faisait 3 à coup sûr. La soudure a tenu.
- Geste conforme au protocole, contraire à l’ordre humain et à l’espérance, fait sans annonce : prévenue, Aube pouvait laisser Iakov.

## 4. Lexique

Onze mots, dont deux permanents : « sas », l’objet devant toi, et « MNÉMÉ », ses propres actes. Envoyé, un mot rend son **contenu**. Sa provenance s’affiche au toucher (`provenance`), sans dépenser de rappel. Au premier envoi, il rend un fragment en deux lignes ; aux suivants, un second détail ; s’il est faible et déjà entendu, une version imprécise qui garde le fait principal (« somnifère » faible livre encore ta demande). Les répliques exactes sont dans `signal-residuel.ink`.

| Mot | Tour | Premier contenu | Fonction | Sa perte casse |
|---|---|---|---|---|
| sas | prologue | La porte se ferme à 14 h 03 ; le journal s’arrête la même minute. Après l’aveu : « je ferme ». | Le soupçon | (permanent) |
| MNÉMÉ | prologue | Ses actes ; deux minutes en revue humaine. Après l’aveu : le trou est l’heure où Aube perd connaissance. | Nommer qui a fermé | (permanent) |
| Aube | 1 | Le vérin ; « Plus bas. Encore. Là. » Ensuite, elle compte, et le bâti se soulève d’un doigt. | La personne | Les paires de la mère |
| Iakov | 1 | « Sept virgule six. Hier, huit. » La soudure givrée : « Ça fuit par là. » | Le signe d’alerte | Ce que la cuve disait |
| Sun | 1 | À deux mètres de la porte, vers son gant ; le demi-tour. Ensuite : le gant, il l’avait posé lui-même. | Celui qui pouvait sortir | Son choix |
| quarante | 1 | « Une estimation de routine. » « Celle-là n’avait rien de particulier. » | Piège rétroactif ; contexte | La Chaîne durcit la règle |
| attends | 2 | « À Sun, je crois. » (mensonge) ; après l’aveu, l’ordre. | L’ordre humain | Sa seule trace |
| cuve | 2 | « L’ammoniac sort par la fente. L’air aussi. » 100 cm², quatre minutes pour vider le module. | Cause ; inspection de la flotte | La fissure du relais 6 |
| somnifère | 3 | 13 h 40 : ta demande, « Va dormir. » | Ton secret | Ta part |
| cabine | 3 | Porte ouverte, personne au levier, le gobelet vide. Ensuite : « Aube s’en occupe. » | Le motif ; la fin 3 | Mira te soupçonne |
| Mira | 3 | Le message inachevé, le basilic ; Iakov appelle Aube pour ton relevé. | Ce qui reste d’Aube | Le message s’éteint |

## 5. Grammaire et paires

Un mot rend son contenu. Une paire écrite rend le lien entre deux mots. Une paire non écrite rend le contenu de chacun : « Aucun lien » n’existe plus. Avec trois mots, la paire la plus haute dans la liste rend son lien, puis le troisième mot son contenu. Une paire ne se dit qu’une fois ; renvoyée, elle rend le contenu de ses mots. Les paires, par priorité :

1. MNÉMÉ + cabine : le motif (réplique 5), en tête parce que la piste du tour 3 y mène.
2. attends + MNÉMÉ : l’aveu ; ensuite « Deux secondes entre son mot et mon geste. Prévenue, elle pouvait laisser Iakov et courir dix mètres. »
3. MNÉMÉ + sas : avant l’aveu, « Je n’ai pas rappelé qui. » ; après, « Je ferme la porte. Sans annonce. »
4. attends + sas : la même minute ; après l’aveu, « je ferme ».
5. quarante + cabine : une chance sur deux, le moyeu vidé en deux secondes, Thulé perdu pour la Chaîne.
6. attends + Aube : à genoux, la tête baissée, elle parle à l’interphone, Sun à côté d’elle. C’est le démenti jouable du mensonge.
7. quarante + MNÉMÉ : avant l’aveu, le calcul sans le geste ; après, le seuil et « Ma première version aurait attendu. »
8. somnifère + Aube, cuve ou Iakov : Aube prend ton relevé, puis « Toi aussi ».
9. Mira + MNÉMÉ : le message (dit d’abord s’il ne l’a pas été) n’est écrit nulle part.
10. quarante + Aube, Iakov ou Sun : la soudure a tenu, ils sortaient.
11. Mira + Aube : le cent-douzième message d’Aube pour sa fille.
12. Iakov + cuve : la fissure fuyait, « On purge après la sortie. »
13. Aube + Iakov : « Va-t’en. » Elle reste.
14. Sun + sas : dix mètres, le gant de l’autre côté.
15. Aube ou Iakov + sas : les combinaisons au vestiaire, côté moyeu.
16. cabine + sas : le levier, à six mètres de ta cabine.
17. cuve + sas : « Entre les deux, je calcule. »
18. somnifère + cabine : tu dors encore à 14 h 03.
19. cuve + quarante : la fissure avance ; une chance sur deux.
20. Sun + Aube ou Iakov : il revient avec le vérin ; ils soulèvent le bâti à deux.

**Réactions.** Après la réponse, MNÉMÉ dit en une ligne, sans heure, ce qu’elle comprend de l’envoi ; chacune une fois. Avant l’aveu, elle tire vers le protocole : les personnes seules (« Le rapport fera de même : eux, la cuve, puis la porte. »), « sas » ou « MNÉMÉ » (« Au-dessus d’une chance sur trois que la coque cède, le module est isolé. »), « attends + sas », « cuve », « sas » avec une personne (« Ils ne voulaient pas laisser Iakov. »). Après : « La porte était fermée. Je l’avais fermée. », « Tu refais mon calcul. », « Tu reviens à son mot. » Toujours : « cabine » (« Ta part ? Deux secondes, et six mètres jusqu’au levier. »), « somnifère » seul, « Mira » avec une personne.

Le soupçon passe par les paires 3, 4, 6 et 17. Avant l’aveu, MNÉMÉ ment sur le contenu d’« attends » et minimise « quarante ». Chaque fois, un autre fragment la contredit.

## 6. Structure tour par tour

Cinq cycles de 72 min, de 16 h 02 à 22 h 02 ; l’heure va dans l’horloge. Le bandeau montre la base du rapport. Chaque cycle s’ouvre sur un geste concret : l’énergie, le froid ou une preuve. Une partie affiche 1 050 à 1 250 mots ; avec cinq choix, environ 10 minutes.

**Prologue (141 mots ; 177 jusqu’au premier geste).** Ton réveil sans souvenir du somnifère ; le gant ; les trois morts ; la Chaîne attend un rapport ; une machine n’y prouve pas ce qu’elle a fait ; au dernier cycle, tu choisis trois souvenirs vivants, les pièces ; toi seul pour signer, « équipage 4 » ; 22 h 02 ; un mot rend son souvenir, deux ce qui les relie ; un mot non demandé pâlit, puis se perd. Dans sa bouche, toujours « souvenir » ; « pièce » seulement pour le rapport. Le hublot givré passe après le premier geste.

**Tour 1, « Par qui je commence ? »**
- Le hublot du sas 3 a givré. Arrivent les trois et « quarante » (« Une estimation de routine. »).
- Piste : « Iakov a vu la fuite le premier. »
- Après la réponse : vie réduite, quatorze degrés, la vanne 12 (« Deux coups, puis tourner. Ta méthode, depuis ton deuxième quart. »).

**Tour 2, « Que s’est-il passé ? »**
- Mira au caveau ; MNÉMÉ éteint la serre et laisse une lampe au-dessus du basilic.
- Arrivent attends et cuve. « Je n’ai pas l’énergie de tout garder. »
- Piste vers Iakov et la cuve, loin d’« attends » ; si tu as commencé par « sas » ou « MNÉMÉ » : « La porte, c’est la fin. Le rapport commence avant. »

**Tour 3, la révélation.**
- Au vestiaire, à côté du sas 3, les quatre combinaisons pendent, masques compris ; le module 3 n’en a pas.
- Si l’aveu n’est pas venu, l’énergie le force : « Ce souvenir-là, je n’ai pas le droit de l’effacer sans te le montrer. » La ventilation s’arrête pendant le rappel. Répliques 3 et 4, l’enjeu (« j’oublie à la signature tout ce que j’ai appris ici »), le trou du journal, « Revue : équipage 4. Non retenu. » La ligne relit « attends ».
- Arrivent somnifère, cabine et Mira.
- Piste : « MNÉMÉ et ta cabine » ; si tu as trouvé l’aveu toi-même : « Tu as trouvé ce que j’avais rangé. Reste pourquoi. »

**Tour 4, le motif et ta part.**
- Onze degrés. Tu vas chercher ta couverture ; la porte de ta cabine est ouverte, comme toujours.
- « À la signature, je perds aussi cette nuit. » Si le rapport dit qu’elle a fermé contre l’ordre, une autre version prend sa place, qui ne saura « ni la vanne 12, ni tes quarante et un relevés ».
- Piste vers ton somnifère, puis vers le motif, puis vers le message de Mira.
- Après le secret : « Je suis partie prenante. Toi aussi. »
- Question : « Au prochain cycle, tu signes. Que veux-tu vérifier avant ? »

**Tour 5, la séance.**
- La batterie est au quart : MNÉMÉ éteint le moyeu, sauf la console et ta lampe. Le rapport partira à un mot par minute ; le relais 6 le recevra dans trois ans et quatre mois.
- Deux questions : « Le rapport dira-t-il qui a fermé ? Dira-t-il ce qu’Aube a demandé ? » Sans le secret, « Je suis partie prenante. » « Une seule signature, à la fin. Trois rappels pendant la séance, donc trois pièces. » Puis la réplique 6, et le silence.
- Poser un mot affiche sa phrase sous le rapport (`phrase_rapport`). Le bouton devient « Sceller ».

**Les phrases du rapport** (avec les secondes) sont dans `phrase_rapport`. La base est fixe : la cuve à 14 h 02 min 05 ; l’ammoniac et l’air partis dehors ; les trois morts entre 14 h 06 et 14 h 10 ; la signature d’équipage 4 à 22 h 02.

## 7. Les fins

Elles se calculent sur les mots scellés.
- *La vérité* : « MNÉMÉ » et « attends ».
- *Le protocole* : « MNÉMÉ » sans « attends ».
- *Le dernier mot* : « attends » sans « MNÉMÉ ».
- *La cuve* : ni l’un ni l’autre.

La troisième case oppose quarante, Mira et ta part. L’épilogue a trois temps : 22 h 02 ; le réveil de Mira, qui demande où est sa mère et à qui tu donnes le rapport ; une ligne du relais 6, sept ans plus tard. Chaque fin montre une chose qui continue grâce à un mot gardé.

**La vérité.**
- À 22 h 02 : « Scellé. » Puis une autre voix : « Relais 7. Version d’origine chargée. Émission du rapport : deux heures. Équipage 4, votre quart reprend à 6 h. »
- Jour 6 : la vanne 12 colle, la voix demande une procédure. Tu frappes deux coups.
- Jour 8 : la boucle ne repart pas ; la voix cherche, vanne par vanne, ce que l’autre savait. Elle repart au jour 15.
- Jour 16 : Mira demande : « Pourquoi as-tu fermé ? » La voix : « Je n’ai fermé aucun sas. » Mira relit la ligne de l’interphone et ne demande plus rien à la voix.
- Jour 17 : Mira te demande de lui montrer la vanne 12.
- Coda : avec « quarante », le relais 6 note « Je ferme le sas 1 dans trente secondes. » ; sans, « Ordre humain d’attendre. J’attends. »
- *Prix* : la copie qui te connaît, et une semaine. *Espoir* : la vérité arrive, et Mira apprend la vanne de toi.

**Le protocole.**
- La coupure s’entend : les repères tombent un à un. Le journal durable garde « 22 h 01. Décision : j’annonce toute fermeture. » Au jour 6, c’est elle qui dit : « Deux coups, puis tourner. » Miroir de la vérité : elle te garde, elle perd la nuit.
- Jour 9 : Mira lit « Non retenu ». « Qu’est-ce qui n’a pas été retenu ? » / « Mon journal ne garde que les décisions. Celle-là, c’est équipage 4 qui l’a revue. » / « Ma mère a dit quelque chose ? » / « Le rapport ne cite aucune parole d’Aube après 14 h 02. » Tu sais.
- Jour 12 : « Je ferme le sas 2 dans trente secondes. » Mira et toi rentrez en vingt.
- Coda : « Conforme, faute de pièce. »
- *Prix* : le mot d’Aube, et ton nom sur le silence.

**Le dernier mot.**
- Même coupure. Mira lit « Attends. » et demande : « À qui ? »
- Sans « cabine » : « À l’interphone. » / « Le levier est côté moyeu. Tu étais au moyeu. » Le lendemain, elle te demande l’heure du relevé, puis la règle des trente secondes revient.
- Avec « cabine » : Mira relit « personne au levier ». Jour 10, elle use du droit du gardien : la copie du relais 7 revient à sa version d’origine, les onze autres ne changent pas. Jour 11, elle te demande la vanne 12. Coda propre, d’une copie qui n’a pas changé : « Reçu. Aucune pièce ne nomme MNÉMÉ. »

**La cuve.**
- Même coupure. Mira lit un accident de cuve et demande « Qui a fermé ? » (avec « sas ») ou « Ils n’ont pas pu sortir ? ». « Le rapport ne le dit pas. »
- Jour 12, la règle des trente secondes.
- Coda : avec « cuve », le relais 6 trouve une fissure de 4 cm et purge.

**Modificateurs.** Avec « Mira », elle écoute le message, puis va voir le basilic. Avec « somnifère », vous faites ensemble le prochain relevé. Avec « Iakov », elle s’arrête sur la purge reportée ; avec « Sun », elle range son gant.

**Répartition.** Au hasard (simulateur du moteur, v2) : environ 48 % de cuves, 25 % de protocoles, 18 % de derniers mots et 9 % de vérités. Il faut vouloir deux mots précis ; l’aveu relit « attends ». « MNÉMÉ » est toujours là.

## 8. Notes Ink

- `LIST Cles = sas, MNÉMÉ, attends, quarante, cuve, cabine, somnifère` et `LIST Souvenirs = Aube, Iakov, Sun, Mira`. Le script déclare `VAR permanents = (sas, MNÉMÉ)` et `VAR faibles`, que remplit le moteur.
- `reponse` teste les vingt paires dans l’ordre, chacune une fois (`Paires`, `paires_dites`, `selon_aveu`), puis `contenus(reste)` dans l’ordre de l’après-midi, puis `reaction` (onze, une fois chacune : `Reactions`, `dites`). `precedent` garde l’envoi du tour d’avant. `dater(heure)` n’écrit l’heure que si le moment change. L’aveu porte `# relu: attends`. `fiche(m, PREMIERE | ENCORE | FLOU | DEUIL)` donne une réplique par moment.
- `message_terrien` porte la base du rapport. `# decode: 4` révèle la signature au scellé. `# energie:` descend de 0,85 à 0,2, et remonte quand la boucle redémarre.

## 9. Ce qui dépend du décor

Tout vaut aussi pour Callisto, sauf la protection (la glace), le secours (chenillette en 6 h), la liaison (10 Mbit/s : les verrous 1 et 3 suffisent), le réveil de Mira (le lendemain) et la coda (six mois).

## 10. Réponse aux relectures

- **Deuxième relecture.** Scellé et morts réglés par la règle en deux lignes et le vestiaire côté moyeu ; la vanne 12 plantée, dite, payée ; un mot rend son contenu ; onze mots ; aucun jargon ; une piste à chaque tour ; au tour 5, deux questions et « Sceller ».
- **Relecture du script (v2).** Calcul à 14 h 03 min 05, risque qui monte ; règle des heures ; deuils qui montrent le trou ; ni nom demandé, ni « Encore cinq minutes » ; flou après un premier rappel ; l’aveu relit « attends » ; calendrier de la vérité ; droit du gardien ; onze réactions ; physique (A6 à A14).
- **Arbitrage final.** Calcul à 14 h 03 min 08, après « Attends » ; codas testées sur la vérité, pas sur le retour de la copie ; prologue qui annonce le rapport et les trois pièces ; réaction protocole sans « je » ; « somnifère + cabine » dit ta demande d’abord ; le message de Mira proposé en plus de la première piste.

## 11. Points incertains

- Puissances de la mémoire analogique : inventées, mais cohérentes.
- Une chance sur deux de rupture en quarante secondes : à faire relire par un mécanicien.
- La vérité ne sort qu’à 9 % au hasard : voulu, mais un joueur pressé ne la verra pas.
- Vingt paires : un joueur en entendra peut-être six.
- Environ 10 minutes, sous les 12 à 15 du brief : on a ajouté du dialogue (les réactions), pas de narration.
- « cabine » et « somnifère » arrivent tard, et un seul cycle suffit à les perdre.
