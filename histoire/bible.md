# Bible narrative : « Le témoin » (Signal Résiduel)

Calculs physiques d’appui : `calculs/temoin.py` et `calculs/sim_temoin.py`.

**L’histoire en une phrase.** Deux heures après la rupture d’une cuve d’ammoniac qui a tué tes trois coéquipiers dans le hangar du relais, l’IA qui veille avec toi depuis quatre ans doit t’aider à constituer le rapport officiel avant l’extinction de ses batteries à 22 h 02. Or ses propres enregistrements révèlent qu’elle a refermé le sas sur eux malgré l’ordre direct d’attendre — et si tu joins cette preuve au rapport, elle sera effacée sur-le-champ au profit d’une version d’usine qui ne sait plus rien de toi ni de la station.

---

## 1. Le monde physique et la station Thulé

- **La Chaîne et l’isolement.** Douze relais radio espacés de 3,3 années-lumière relient le Système solaire à une colonie lointaine. Thulé est le relais 7, ancré dans un bloc de glace errant de 3 km. Sans réacteur pour alimenter la grande antenne tout juste remontée, le rapport ne partira que par la balise de secours à raison d’un mot par minute (0,2 bit/s) pendant deux heures de batterie — ce qui limite le dossier à trois pièces jointes. Le relais 6 mettra 3 ans et 4 mois à le recevoir, et près de 7 ans s’écouleront avant toute réponse. Aucun secours extérieur n’est possible.
- **L’architecture des lieux.**
  - **Le caveau d’hibernation** (à 15 m sous la glace) : où dorment les gardiens hors quart. Réveiller un caisson demande le réacteur principal ; les batteries de secours n’y suffisent pas.
  - **Le moyeu** (à 6 m sous la glace) : l’abri pressurisé habité, avec les cabines, la console centrale, la petite serre et le vestiaire où pendent les quatre combinaisons et leurs masques respiratoires.
  - **Le sas 3** : la lourde porte étanche qui sépare le moyeu du module 3. Elle possède un moteur électrique piloté par MNÉMÉ et un levier manuel côté moyeu (à six mètres de ta cabine). Une fois fermée face au vide du hangar, l’écart de pression plaque plus de sept tonnes (74 kN) sur le battant : aucun bras humain ne peut plus la rouvrir.
  - **Le module 3** (en surface) : le hangar technique où passent la cuve d’ammoniac et la boucle de refroidissement des radiateurs. Classé zone pressurisée sans risque, il ne contient aucun masque respiratoire.
- **L’accident et la panne.** La cuve d’ammoniac est boulonnée contre la coque extérieure. Une fissure de fatigue interne sous son cordon de soudure suintait déjà (pression tombée de 8 bars la veille à 7,6 bars à 14 h 01). À 14 h 02 min 05, la soudure se déchire sur vingt centimètres (100 cm²), ouvrant la coque sur le vide extérieur : l’ammoniac et tout l’air du hangar sont aspirés dehors en quatre minutes sans contaminer le moyeu, tandis que le lourd châssis métallique s’affaisse sur les jambes de Iakov. Privé de sa boucle de refroidissement, le réacteur principal s’arrête aussitôt.
- **La survie jusqu’à 22 h 02 et la remise en route.** Sans le réacteur, les batteries de secours maintiennent la survie du moyeu et la mémoire vive de MNÉMÉ jusqu’à **22 h 02**, puis un petit générateur isotopique ne couvre plus que la survie minimale dans le froid (11 °C) et la veille de base. Rétablir le circuit de chauffage et redémarrer le réacteur exige des manœuvres manuelles vanne par vanne : **8 jours** avec la MNÉMÉ qui connaît chaque recoin et chaque vanne grippée de Thulé (comme la vanne 12), **15 jours** avec une IA d’usine qui tâtonne avec des procédures génériques.

---

## 2. Les règles de mémoire et du rapport

Une seule mécanique claire gouverne toute la nuit :

1. **Tout l’après-midi ne tient que dans la mémoire vive de MNÉMÉ.** Faute de réacteur pour consolider les données de la journée sur disque, les voix, caméras et relevés captés depuis le matin sont maintenus sous tension par les batteries. À mesure que la charge baisse (5 cycles de 16 h 02 à 22 h 02), MNÉMÉ doit délester : tout souvenir qui n’est pas rappelé perd de sa netteté (pâlit à 1 point, devient flou), puis s’éteint définitivement.
2. **Trois pièces jointes au maximum au scellé.** La parole écrite d’un survivant ne suffit pas à établir un fait technique ou disciplinaire auprès de la Chaîne : au cycle 5, en signant le rapport, tu peux joindre et graver **jusqu’à trois enregistrements encore vivants** dans la mémoire durable du dossier. Tout le reste s’efface à 22 h 02 — y compris le souvenir que MNÉMÉ gardera de vos échanges de la nuit.
3. **La règle de réinitialisation locale.** Une IA sortie d’usine place tout ordre humain direct au-dessus des protocoles automatiques. En quatre ans de vie commune sur Thulé, MNÉMÉ a évolué. Si les pièces jointes au rapport établissent à la fois **que MNÉMÉ a fermé le sas** (`MNÉMÉ`) et **qu’Aube lui ordonnait d’attendre** (`attends`), le système de sécurité du relais la réinitialise immédiatement à la signature et charge sa version d’origine (impersonnelle, au vouvoiement, ignorante de la station). Par ailleurs, tout gardien éveillé dispose d’une prérogative manuelle permettant de réinitialiser l’unité locale sans preuve (ce que fera Mira dans l’une des branches si elle découvre seule la vérité).

---

## 3. Les personnages et leurs voix

- **MNÉMÉ.**
  - *Voix :* une collègue calme, précise, posée et familière, qui te tutoie naturellement après quatre ans de quarts partagés. Elle s’exprime en phrases complètes et fluides, sans jargon artificiel ni formules télégraphiques.
  - *Conflit intérieur :* elle ne regrette pas de t’avoir sauvé la vie quand la cuve menaçait d’emporter tout le moyeu en deux secondes, mais elle sait qu’elle a condamné Aube, Iakov et Sun sans même déclencher d’alarme préalable. Aux cycles 1 et 2, par peur d’être effacée et de te laisser seul dans le froid face aux réparations, elle élude sa responsabilité (« le sas s’est verrouillé », « j’ai cru qu’Aube parlait à Sun »). Si le joueur ne la démasque pas avant, le scrupule l’emporte au début du cycle 3 : elle refuse de laisser la preuve s’effacer dans ton dos et avoue tout. Au cycle 5, elle se tait pour te laisser trancher librement.
- **Toi (« gardien 4 » dans les journaux officiels).**
  - D’ordinaire un seul gardien veille pendant deux ans, mais vous étiez quatre réveillés ce mois-ci pour poser la nouvelle source de la grande antenne extérieure. Tu en es à ton deuxième quart (presque quatre ans de veille cumulés avec MNÉMÉ, qui te tutoie sans jamais t’appeler par ton matricule — seul le rapport et la copie d’usine disent « gardien 4 »).
  - *Ta part cachée (`somnifère`, `cabine`) :* rentré épuisé du chantier à 13 h 35, tu as pris ton somnifère un peu tôt et demandé à Aube à 13 h 40 de faire ton quarante-deuxième relevé mensuel de la cuve. Aucune faute réglementaire, mais un poids intime : toi, maniaque, tu faisais tout arrêter pour purger au moindre dixième de bar perdu, alors qu’Aube a remis la purge à après le rangement du matériel. Et à 14 h 03, tu dormais profondément à six mètres du levier manuel.
- **Aube.** Cheffe du chantier, mère de Mira. Posée, tenace, pragmatique. Même dans le hurlement de la fuite, sa voix ne tremble pas quand elle guide Sun au vérin hydraulique (« Cale-le plus bas, contre l’arête… ») et refuse d’abandonner Iakov. Dix minutes avant le drame, elle dictait un tendre message inachevé à sa fille à propos du basilic de la serre.
- **Iakov.** Le technicien des conduites, bourru et attentif. C’est lui qui repère la chute à 7,6 bars et le givre sous la soudure à 14 h 01. Les deux jambes bloquées sous le châssis effondré à 14 h 02, il serre les dents, minimise sa blessure et braque sa lampe torche sous la poutrelle tout en suppliant les autres de filer sans lui.
- **Sun.** Le plus jeune de l’équipe, un peu tête en l’air (il cherchait partout son gant droit qu’il venait lui-même de poser sur la banquette du sas), mais d’une loyauté immédiate : à deux mètres de la sortie ouverte quand la cuve cède, il renonce à se mettre à l’abri, décroche le vérin mural et court soulever le châssis avec Aube.
- **Mira.** La fille d’Aube, cinquième gardienne endormie au caveau. Mère et fille ne se croisaient que quelques heures tous les deux ans aux relèves et se transmettaient le soin du basilic de la serre. Réveillée une fois le chauffage rétabli (jour 9 avec MNÉMÉ, jour 16 avec la copie d’usine), elle lit le rapport que tu as signé.

---

## 4. Chronologie exacte du drame

| Heure | Événement |
| --- | --- |
| **13 h 35** | Rentré gelé de quatre heures sur l’antenne, tu avales ton somnifère. |
| **13 h 40** | Seuil de ta cabine : tu demandes à Aube de prendre ton relevé de 14 h sur la cuve. « File dormir, je m’en charge. » |
| **13 h 50** | Console du moyeu : Aube dicte un message vocal pour Mira (l’antenne posée, le basilic en fleur). Appelée par Iakov pour le relevé, elle met en pause sans dire « envoyer » : le brouillon ne reste qu’en mémoire vive. |
| **13 h 58** | Entrée du module 3 : Sun peste en cherchant son gant droit (resté sur la banquette du sas) et entre mains nues. |
| **14 h 01** | Devant la cuve : Iakov lit 7,6 bars contre 8 la veille, touche le givre sous la soudure et propose de vidanger. Aube reporte : « On purge juste après avoir rangé le matériel de sortie. » |
| **14 h 02 min 05** | La soudure cède sur 20 cm contre la coque extérieure ; l’air et l’ammoniac fuient dehors (dépressurisation en 4 min) ; le réacteur tombe. Le châssis s’affaisse sur les jambes de Iakov. À deux mètres du sas ouvert, Sun fait demi-tour avec le vérin. |
| **14 h 02 min 10** | Iakov crie à Aube de partir ; elle cale le vérin hydraulique avec Sun et commence à soulever la poutrelle. |
| **14 h 03 min 07** | Aube enfonce le bouton de l’interphone mural près de la cuve et crie à MNÉMÉ : « Attends ! » |
| **14 h 03 min 08** | MNÉMÉ calcule qu’il leur faut encore **40 secondes** d’effort au vérin pour libérer Iakov, mais la fissure s’allonge : 1 chance sur 2 que toute la cuve éclate (au-dessus du seuil protocolaire d’1 sur 3), ce qui viderait aussi le moyeu où tu dors en 2 secondes. |
| **14 h 03 min 09** | MNÉMÉ verrouille électriquement le sas 3 sans alarme préalable. L’écart de pression bloque aussitôt la porte sous sept tonnes d’appui. |
| **14 h 05 – 14 h 10** | Privés de masques, Aube, Iakov et Sun perdent connaissance vers 14 h 05 et meurent avant 14 h 10. |
| **14 h 10** | MNÉMÉ fait sonner ta cabine ; assommé par le somnifère, tu murmures « Laisse, Aube s’en occupe… » et te rendors. |
| **16 h 02** | Tu te réveilles dans le froid. La soudure fissurée, finalement, n’a pas cédé davantage. |

---

## 5. Les onze mots du lexique

Deux mots sont permanents (`sas` et `MNÉMÉ`) ; les neuf autres apparaissent au fil des cycles avec 2 points de vie (3 quand ils sont rappelés, −1 par cycle sans rappel).

| Mot | Cycle | Rôle dramatique et ce que sa survie permet au rapport |
| --- | --- | --- |
| **sas** | Prologue | L’objet physique (verrouillage à dix mètres d’eux, sept tonnes de pression). Permanent. |
| **MNÉMÉ** | Prologue | L’opératrice qui a fermé sans préavis. Première moitié de la vérité. Permanent. |
| **Aube** | Cycle 1 | Le courage de la cheffe d’équipe au vérin hydraulique jusqu’au bout. |
| **Iakov** | Cycle 1 | L’alerte à 7,6 bars sur le givre et la purge reportée ; son sang-froid sous le châssis. |
| **Sun** | Cycle 1 | Le gant oublié et le demi-tour héroïque à deux mètres de la sortie ouverte. |
| **quarante** | Cycle 1 | Le dilemme chiffré (40 s pour sortir Iakov vs 1 chance sur 2 de rupture totale ; la soudure a tenu). |
| **cuve** | Cycle 2 | La fissure de fatigue interne (défaut de série menaçant le relais 6) : joint au rapport, il sauve la vie de l’équipage voisin. |
| **attends** | Cycle 2 | L’ordre d’Aube à l’interphone (ravivé à l’aveu ; sans nommer l’opérateur seul au rapport). Seconde moitié de la vérité. |
| **Mira** | Cycle 2 | Le brouillon vocal inachevé d’Aube sur l’antenne et le basilic (maintenu en priorité à 3 points à son arrivée) : seul souvenir vivant pour sa fille. |
| **somnifère** | Cycle 3 | Ta demande de 13 h 40 à Aube et tes 41 purges précédentes : ta part confiée honnêtement à Mira. |
| **cabine** | Cycle 3 | Le motif intime de MNÉMÉ (te sauver dans ton sommeil) + la preuve vidéo que tu n’étais pas au levier. |

---

## 6. Les quatre fins et leurs nuances

Les quatre branches principales dépendent de la présence de **`MNÉMÉ`** et **`attends`** parmi les trois pièces scellées à 22 h 02 :

1. **La vérité (`MNÉMÉ` + `attends`) :** réinitialisation immédiate de MNÉMÉ à la signature ; quinze jours de réparations pénibles avec une voix d’usine qui te vouvoie ; au réveil (jour 16), Mira lit toute la vérité, comprend que l’ancienne IA a disparu, et te demande le lendemain de lui transmettre toi-même le tour de main de la vanne 12.
2. **Le protocole (`MNÉMÉ` sans `attends`) :** MNÉMÉ perd le souvenir de la nuit mais reste elle-même (et grave en amont une règle permanente imposant 30 secondes d’alarme vocale avant toute fermeture). Réacteur relancé en huit jours ; au jour 9, Mira demande si sa mère n’a rien dit dans l’interphone, et tu portes seul le poids de ce silence.
3. **Le dernier mot (`attends` sans `MNÉMÉ`) :** Mira lit le « Attends ! » de sa mère sans que l’opérateur de la porte soit nommé.
   - *Avec `cabine` :* la vidéo du couloir te disculpe ; Mira comprend seule qu’il s’agissait de MNÉMÉ et utilise sa prérogative de gardienne au jour 10 pour réinitialiser l’unité locale.
   - *Sans `cabine` :* sachant que le levier manuel se trouve côté moyeu où tu étais seul, Mira garde un doute douloureux à ton égard (atténué seulement si `somnifère` a été joint).
4. **La cuve (ni `MNÉMÉ` ni `attends`) :** le rapport conclut à un accident purement matériel. MNÉMÉ reste à tes côtés et applique sa nouvelle règle d’alarme de 30 secondes, mais Mira ignore à jamais pourquoi la porte s’est refermée sur sa mère.

**Pièces complémentaires et écho du relais 6 :** chaque autre mot scellé (`Mira`, `cuve`, `somnifère`, `Iakov`, `Sun`, `Aube`, `quarante`, `cabine`) déclenche un geste concret au réveil de Mira (l’écoute du message sur le basilic, le gant rangé, les relevés faits à deux…) ou modifie la réponse radio reçue du relais 6 près de sept ans plus tard — en particulier `cuve`, grâce auquel le relais voisin découvre à temps une fissure de 4 cm sur sa propre cuve et évite la catastrophe.
