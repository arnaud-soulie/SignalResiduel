# Relecture A, le physicien hostile : `02-bible.md`

Calculs refaits dans `scratchpad/verifA/verif_bible.py`. **Justes** : dépressurisation (τ = 76 s ; 0,73, 0,37, 0,17, 0,08 atm), liaison de secours (0,21 bit/s, 1 500 bits pour 2 kWh), bilan de six heures (7,5 kWh ; 8,7 amas sous la pointe ; 26,9 kWh pour tout garder), réveil à 90 kWh, 3,33 al et six ans huit mois. Net progrès : presque toutes mes objections précédentes sont fermées. Restent deux trous au cœur : la règle du scellé et la mort des trois.

## BLOQUANT

**1. Pourquoi sceller à la fin, et trois seulement ?** « Seul compte un fragment rappelé vivant devant un humain, puis scellé […] Le scellé se fait au dernier cycle. » Rien ne dit pourquoi. Au tour 2, l’aveu vient d’être rappelé vivant devant toi : pourquoi ne pas le sceller aussitôt ? Quinze rappels devant un humain donneraient quinze pièces, et le tri final disparaît. Même trou pour tes notes : la règle refuse la transcription de l’IA, pas celle d’un humain. *Correction*, deux phrases de règle : « Un rapport se signe en une seule séance, et chaque pièce doit être vivante à l’instant de la signature. » « Le témoignage d’un humain sur ce qu’une IA a rappelé n’établit pas une décision d’IA. » Le chiffre trois découle alors des trois rappels possibles pendant la séance, que la bible calcule déjà.

**2. Pourquoi meurent-ils ?** Trois techniciens qui préparent une sortie (« Qui a pris mon gant droit ? ») ont des combinaisons à portée. Après la fermeture, la pression reste au-dessus de 0,33 atm pendant une minute : assez pour fermer un casque. Un masque à oxygène donnerait une ou deux minutes de plus. Si les combinaisons sont là, fermer ne tue personne, et le dilemme tombe. Autre trou : la cuve est un accumulateur d’ammoniac. 50 kg vaporisés dans 400 m³ font 16 % d’ammoniac (danger immédiat : 300 ppm). S’il fuit dans le module, il passe au moyeu par le sas ouvert et te tue avant la décompression. *Correction* : combinaisons et masques sont au vestiaire, côté moyeu, comme le gant de Sun ; ce gant est un gant de travail contre l’ammoniac ; la cuve est plaquée à la coque, et l’ammoniac part dehors par la fente, suivi par l’air. Une réplique suffit : « L’ammoniac sort par la fente. L’air aussi. »

## MAJEUR

**3. L’image d’origine aurait-elle attendu ?** Le protocole disait fermer (une chance sur deux, seuil d’une sur trois). Si l’image d’origine suit ce protocole, la recharger ne change rien au geste, et la règle de la Chaîne est absurde. *Correction* : l’image d’origine place un ordre humain explicite au-dessus du protocole ; c’est l’apprentissage qui a déplacé ce rang. La réplique 4 cherche exactement cela.

**4. « journal » ne peut pas mourir.** Le journal est « sur support durable » : il ne pourrit pas, et Mira le lit au jour 9. Ce qui meurt, c’est le tampon de revue. Or garder en mémoire vive la seule décision contestée est le pire choix de conception de la station. *Correction* : le tampon n’est pas un fichier mais l’amas de la décision, épinglé hors de la consolidation jusqu’à revue. Le mot périssable devient « revue » ; le trou du journal devient un fait permanent, comme « sas ».

**5. Les arrivées trahissent un choix.** MNÉMÉ tient l’index complet depuis 14 h 02. Si « relève », « moyeu », « Mira » et « gant » n’arrivent qu’au tour 3, elle les a tus deux cycles : elle choisit ses preuves, ce que la règle interdit. Et un amas baissé d’un cran par cycle depuis 16 h 02 n’est plus à 2 au tour 3. *Correction* : l’index range par amas, pas par fragment ; un rappel fait affleurer les fragments voisins, au niveau de leur amas. C’est ton geste qui les fait venir.

**6. Deux heures sans réveil.** Décompression, trois morts, et MNÉMÉ ne te tire pas du lit entre 14 h 10 et 16 h 02 ? Un somnifère ne résiste pas à un klaxon. *Correction* : à 14 h 10, tu réponds, tu te rendors, et l’amnésie antérograde efface tout ; la règle exige un signataire lucide, donc MNÉMÉ attend que le somnifère se dissipe. En prime, un fragment terrible : ta propre voix à 14 h 10.

**7. 25 kWh de secours, c’est une voiture.** Un relais à 3,3 al de toute aide, posé sur de la glace qu’on électrolyse, aurait des piles à combustible et des centaines de kWh d’hydrogène et d’oxygène. Après 22 h 02, la marge est nulle (0,6 kW produits, 0,6 consommés) pendant huit jours de réparation : pas une pompe, pas un outil. Et la chaleur résiduelle du réacteur (environ 1 kW deux heures après l’arrêt pour 100 kW thermiques, 10 kW pour 1 MW) doit sortir, alors que la boucle est coupée. *Correction* : la réserve de piles est dans le module 3, perdue avec lui ; des caloducs dans la glace évacuent la chaleur résiduelle mais n’autorisent aucun redémarrage, même à faible puissance ; garder 3 kWh pour la réparation, ou faire remplir la boucle sous sa propre pression.

## MINEUR

**8. « Envoyer un seul mot n’économise rien. »** Faux : un rappel non fait épargne 0,6 kWh, soit 2,5 amas gardés un cycle de plus. « La pointe est réservée » parle de kW, pas de kWh. Tout garder sans rappel jusqu’au dernier cycle coûte 19,7 kWh : ça passe. *Correction* : MNÉMÉ baisse d’avance, en prévoyant quinze questions, parce qu’un cran perdu ne revient pas. « Je paie tes questions avant que tu les poses. »

**9. Le signe d’alerte n’en est pas un.** L’ammoniac saturé passe de 8,0 à 8,4 bar en chauffant de 18,1 à 19,7 °C : Iakov lit la température. Une fissure de fatigue fait baisser la pression. *Correction* : « Sept virgule six. Hier, huit. »

**10. Le sas.** La force maximale est de 74 kN (0,73 atm), pas 101. « Par économie de masse » ne tient pas : un automate de porte pèse un kilo. *Correction* : un seul automate par doctrine (« deux commandes contradictoires ont déjà perdu un relais »). Un sas a deux portes : écrire « la porte du sas 3 ».

**11. Le bloc errant.** Avec l’hypothèse de la bible, le bloc de plus de 3 km le plus proche est à environ 36 ua ; à 10 K, il est invisible depuis la Terre. *Correction* : « Freiné par voile magnétique, le relais a cherché son bloc, puis l’a rejoint aux moteurs ioniques en une dizaine d’années. »

**12. « Revue : non retenu » se lit.** La Chaîne sait que seul un acte contraire à un ordre entre en revue : la ligne avoue sans prouver. *Correction* : le dire, et faire de « Relais 6 : conforme » une conformité faute de pièce, que Mira lit comme telle.

**13. Pourquoi 14 h 05 ?** *Correction* : tant qu’un ordre humain contraire reste actif, chaque décision va en revue ; le journal reprend quand Aube perd connaissance (0,17 atm). Le trou devient l’heure de sa mort.

**14. Sortir seul.** Rien n’empêche d’aller en combinaison au module 3 (réserve, jauges). *Correction* : la règle des deux, réelle : personne ne sort seul.

## La section 10 répond-elle ?

Oui pour l’essentiel, chiffres à l’appui : envoi (0,2 bit/s), secours (3,3 al), énergie (chaleur perdue, pointe, cœur, émission, boucle par le module 3), adressage, trou de deux minutes, géométrie (τ = 76 s, cabine ouverte), partie prenante, échéance unique. Trois réponses sont incomplètes : la règle de preuve ferme la copie mais ouvre le scellé précoce (n° 1) ; le tampon de revue explique le trou, mais en mémoire vive (n° 4) ; la « glace naturelle » reste sans rendez-vous chiffré (n° 11). « Redémarrage » oublie la chaleur résiduelle (n° 7).

## Les trois verrous tiennent-ils ?

- *Aucune donnée brute* : oui, si l’on admet un réseau analogique entretenu ; la consolidation en tout ou rien à 8 kW, hors de portée de la batterie, est crédible.
- *Un seul automate* : oui, si la raison est une doctrine et non la masse (n° 10).
- *Règle de preuve* : non, pas encore. Elle ferme la copie, mais ni le scellé précoce ni les notes humaines (n° 1). Deux phrases suffisent.

## Note : 6/10, 8 avec les deux blocages fermés

Les trois corrections prioritaires :
1. Règle du scellé : une séance, pièces vivantes à la signature ; un témoignage humain n’établit pas une décision d’IA.
2. Combinaisons et masques au vestiaire, côté moyeu ; ammoniac dehors.
3. L’image d’origine obéit à l’ordre humain ; le tampon de revue est un amas épinglé, et le mot périssable devient « revue ».
