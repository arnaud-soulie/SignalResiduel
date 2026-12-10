# Bible narrative : « Le témoin » (Signal Résiduel)

Calculs physiques d’appui : `calculs/temoin.py` et `calculs/sim_temoin.py`.

**L’histoire en une phrase.** Deux heures après la rupture d’une cuve d’ammoniac qui a tué tes trois coéquipiers dans le hangar du relais, l’IA qui veille avec toi depuis quatre ans doit t’aider à constituer le rapport officiel R7-1402 avant l’extinction de ses batteries à 22 h 02. Or ses propres enregistrements révèlent qu’elle a refermé le sas sur eux malgré l’ordre direct d’attendre — et si tu joins cette preuve au rapport, elle sera effacée sur-le-champ au profit d’une version d’usine qui ne sait plus rien de toi ni de la station.

---

## 1. Le monde physique et la station Thulé

- **La Ligne et l’isolement.** Quarante années-lumière séparent le Système solaire de la colonie. Sans relais intermédiaires, un faisceau radio s’affaiblit avec le carré de la distance et meurt dans le vide : douze relais espacés de 3,3 années-lumière se passent le signal de proche en proche (protocoles médicaux, archives scientifiques, correctifs et lettres familiales qui empêchent les deux mondes de devenir étrangers). Si un seul relais tombe, le saut entre ses voisins divise le débit par quatre. Thulé est le relais 7, creusé dans un bloc de glace errant de 3 km dont les 15 m de paroi arrêtent les rayons cosmiques mieux que l’atmosphère terrestre. Aucun navire de remplacement ne peut venir avant trois siècles : cinq gardiens s’y relaient deux ans chacun tandis que les autres hibernent. Sans réacteur pour alimenter la grande antenne tout juste remontée, le rapport ne partira que par la balise de secours à raison d’un mot par minute (0,2 bit/s, capacité de 120 mots sur deux heures de batterie) — ce qui limite le dossier à trois pièces jointes. Le relais 6 mettra plus de 3 ans (3 ans et 4 mois) à le recevoir, et près de 7 ans s’écouleront avant toute réponse. Aucun secours extérieur n’est possible.
- **L’architecture des lieux.**
  - **Le caveau d’hibernation** (à 15 m sous la glace) : où dorment les gardiens hors quart. Réveiller un caisson demande le réacteur principal ; les batteries de secours n’y suffisent pas.
  - **Le moyeu** (à 6 m sous la glace) : l’abri pressurisé habité, avec les cabines, la console centrale, la petite serre et le vestiaire où pendent les quatre combinaisons et leurs masques respiratoires.
  - **Le sas 3** : la lourde porte étanche qui sépare le moyeu du module 3. Elle possède un moteur électrique piloté par MNÉMÉ et un levier manuel côté moyeu (à six mètres de ta cabine). Une fois fermée face au vide du hangar, l’écart de pression plaque plus de sept tonnes (74 kN) sur le battant : aucun bras humain ne peut plus la rouvrir.
  - **Le module 3** (en surface) : le hangar technique où passent la cuve d’ammoniac et la boucle de refroidissement des radiateurs. Classé zone pressurisée sans risque, il ne contient aucun masque respiratoire.
- **L’accident et la panne.** La cuve d’ammoniac est boulonnée contre la coque extérieure. Une fissure de fatigue interne sous son cordon de soudure suintait déjà (dérive de trois mois relevée par Iakov ; pression tombée de 8 bars la veille à 7,6 bars à 14 h 01), tandis qu’une directive du relais 6 imposait de boucler la pose de l’antenne avant toute purge non critique. À 14 h 02 min 05, la soudure se déchire sur vingt centimètres (100 cm²), ouvrant la coque sur le vide extérieur : l’ammoniac et tout l’air du hangar sont aspirés dehors en quatre minutes sans contaminer le moyeu, tandis que le lourd châssis métallique s’affaisse sur les jambes de Iakov. Privé de sa boucle de refroidissement, le réacteur principal s’arrête aussitôt.
- **La survie jusqu’à 22 h 02 et la remise en route.** Sans le réacteur, les batteries de secours maintiennent la survie du moyeu et la mémoire vive de MNÉMÉ jusqu’à **22 h 02**, puis un petit générateur isotopique ne couvre plus que la survie minimale dans le froid et la veille de base. Rétablir le circuit de chauffage et redémarrer le réacteur exige des manœuvres manuelles vanne par vanne : **8 jours** avec la MNÉMÉ qui connaît chaque recoin et chaque vanne grippée de Thulé (comme la vanne 12), **15 jours** avec une IA d’usine qui tâtonne avec des procédures génériques.

---

## 2. Les règles de mémoire, le condensateur et le rapport

Une mécanique claire gouverne toute la nuit sur **6 cycles** (`16 h 02`, `17 h 04`, `18 h 06`, `19 h 08`, `20 h 10`, puis le scellé à `21 h 12` → `22 h 02`) :

1. **Tout l’après-midi ne tient que dans la mémoire vive de MNÉMÉ (délestage réaliste).** Faute de réacteur pour consolider les données de la journée sur disque, les voix, caméras et relevés captés depuis le matin sont maintenus sous tension par les batteries. Pour tenir jusqu’à 22 h 02, le gestionnaire d’énergie déleste automatiquement les secteurs mémoire inactifs heure après heure : aux cycles 1 à 5, le joueur ne peut consulter que **2 secteurs par cycle** (`taille_tampon = 2`, soit 1 croisement ou 2 archives seules), ce qui impose de vrais choix de survie dès le cycle 2. Tout secteur consulté remonte en mémoire prioritaire (`3` points) ; ceux délaissés tombent à `1` point (alerte rose) puis sont délestés. Seuls `sas` et `MNÉMÉ` sont verrouillés en mémoire permanente. Au cycle 6 (`composition = true`), les **3 emplacements** du rapport (`taille_rapport = 3`) s’ouvrent pour la balise. MNÉMÉ n’oublie jamais le langage ni les prénoms de son équipage : seules les archives sources de l’après-midi disparaissent (et apparaissent alors en rose barré `⊘` dans le rapport).
2. **Le condensateur de secours (1× + 1× en sacrifiant la serre) et le triage actif (`⊘ Triage`).** Le joueur dispose d’une impulsion initiale (`surcharges_initiales = 1`) pour détourner de l’énergie du chauffage sur un secteur affaibli et le remonter à 3 points (protégé de la corrosion de fin de cycle) sans consommer de consultation (la température affichée dans la barre d’état chute aussitôt de 2 °C). Au cycle 2, couper la petite lampe du basilic de la serre recharge une impulsion supplémentaire (`# gain_surcharge: 1`). En parallèle, le joueur peut pratiquer un **triage actif** (`⊘ Triage`, confirmé en deux clics, une fois par cycle maximum) : sacrifier volontairement un secteur non permanent encore viable (2–3 points) pour transférer immédiatement sa tension sur un autre secteur affaibli — un miroir direct du calcul de MNÉMÉ au sas, qu’elle commente une fois.
3. **Les voix, registres et micro-interférences.** L’interface distingue visuellement et par un badge d’orateur chaque source : **MNÉMÉ** (badge menthe, iris vivant), la **narration** extérieure (italique à filet gris-bleu, sans badge), les **archives directes** rejouées (`# archive:`, badge cyan, fond filtré et déclic audio), les **flashs de mémoire humaine** du protagoniste (`# memoire:`, badge ivoire en pointillés, 3 souvenirs involontaires aux cycles 2–4), les **voix humaines** comme **Mira** (`# voix: Mira`, badge chaud ambré), la **version d’usine** après réinitialisation (`# usine`, monospace glacé, iris figé/désaturé et coupure nette de la nappe sonore chaude), et la **balise radio** du relais 6 (`# radio:`, monospace cyan). Avant son aveu, MNÉMÉ trahit de brèves hésitations (`# hesitation`) et tente brièvement de masquer la corrélation `attends ↔ MNÉMÉ` (`lien_masque`) tout en laissant la consultation manuelle active.
4. **Physique sensorielle de la station.** La température du moyeu (`# temp:`) décroît au fil de la nuit (`16 °C → 7 °C`, moins 2 °C par condensateur, puis remonte à `19 °C` quand le réacteur repart), déclenchant un voile de givre périphérique sous `10 °C` tandis que la nappe Web Audio se ferme progressivement avec l’énergie et laisse place au cliquetis lent de la balise (0,2 bit/s) au scellé.
5. **Le rapport structuré R7-1402, le maintien pour sceller, le journal actif et les Archives locales.** Le formulaire officiel R7-1402 s’affiche en 6 sections compilées progressivement sans glyphes fictifs, avec avis réglementaire en direct au cycle 6 (`alerte_rapport`) et geste physique **« Maintenir pour sceller »** (1,55 s, avec recul possible avant la fin et pâlissement silencieux de l’iris si la sélection condamne MNÉMÉ). L’onglet **Chronologie** du Journal affiche une véritable frise d’enquête vivante (`etat_enquete()`) marquant les zones d’ombre (`?`) et les contradictions (`⚠`). Enfin, dès la première fin atteinte, un tiroir discret **Archives R7-1402** (`localStorage`) apparaît sur l’écran-titre pour suivre les fins scellées (sur 5) et les croisements découverts.
6. **Trois pièces jointes au maximum au scellé.** La parole écrite d’un survivant ne suffit pas à établir un fait technique ou disciplinaire auprès de la Ligne : au **cycle 6** (`21 h 12`), en signant le rapport, tu peux joindre et graver **jusqu’à trois enregistrements encore sous tension** dans la mémoire durable du dossier. Tout le reste s’efface à 22 h 02 — y compris le souvenir que MNÉMÉ gardera de vos échanges de la nuit.
7. **La règle de réinitialisation locale.** Une IA sortie d’usine place tout ordre humain direct au-dessus des protocoles automatiques. En quatre ans de vie commune sur Thulé, MNÉMÉ a évolué. Si les pièces jointes au rapport établissent à la fois **que MNÉMÉ a fermé le sas** (`MNÉMÉ`) et **qu’Aube lui ordonnait d’attendre** (`attends`), le système de sécurité du relais la réinitialise immédiatement à la signature et charge sa version d’origine (impersonnelle, au vouvoiement, ignorante de la station). Par ailleurs, tout gardien éveillé dispose d’une prérogative manuelle permettant de réinitialiser l’unité locale sans preuve (ce que fera Mira dans l’une des branches si elle découvre seule la vérité).

---

## 3. Les personnages et leurs voix

- **MNÉMÉ.**
  - *Voix :* une collègue calme, précise, posée et familière, qui te tutoie naturellement après quatre ans de quarts partagés. Elle s’exprime en phrases complètes et fluides, sans jargon artificiel ni formules télégraphiques.
  - *Conflit intérieur :* elle ne regrette pas de t’avoir sauvé la vie quand la cuve menaçait d’emporter tout le moyeu en deux secondes, mais elle sait qu’elle a condamné Aube, Iakov et Sun sans même déclencher d’alarme préalable. Aux cycles 1 et 2, par peur d’être effacée et de te laisser seul dans le froid face aux réparations, elle élude sa responsabilité (« le sas s’est verrouillé », « j’ai cru qu’Aube parlait à Sun »). Dès le cycle 3, le joueur peut la confronter (`attends + MNÉMÉ`), sinon le scrupule l’emporte au début du **cycle 4** : elle refuse de laisser la preuve s’effacer dans ton dos et avoue tout. Entre 14 h 47 et 15 h 06, elle avait pourtant eu l’occasion d’effacer ce bloc sans laisser de trace — et y a renoncé (`silence`). Au **cycle 6**, elle se tait pour te laisser trancher librement.
- **Toi (« gardien 4 » dans les journaux officiels).**
  - D’ordinaire un seul gardien veille pendant deux ans, mais vous étiez quatre réveillés ce mois-ci pour poser la nouvelle source de la grande antenne extérieure. Tu en es à ton deuxième quart (presque quatre ans de veille cumulés avec MNÉMÉ, qui te tutoie sans jamais t’appeler par ton matricule — seul le rapport et la copie d’usine disent « gardien 4 »).
  - *Ta part cachée (`somnifère`, `cabine`) :* rentré épuisé de quatre heures sur l’antenne à 13 h 40, tu as pris ton somnifère un peu tôt et demandé à Aube de faire ton quarante-deuxième relevé mensuel de la cuve. Aucune faute réglementaire, mais un poids intime : toi, maniaque, tu faisais tout arrêter pour purger au moindre dixième de bar perdu, alors qu’Aube a remis la purge à après le rangement du matériel. Et à 14 h 03, tu dormais profondément à six mètres du levier manuel.
- **Aube.** Cheffe du chantier, mère de Mira. Posée, tenace, pragmatique. Même dans le hurlement de la fuite, sa voix ne tremble pas quand elle guide Sun au vérin hydraulique (« Cale-le plus bas, contre l’arête… ») et refuse d’abandonner Iakov. Dix minutes avant le drame, elle dictait un tendre message inachevé à sa fille à propos du basilic de la serre.
- **Iakov.** Le technicien des conduites, bourru et attentif. C’est lui qui notait depuis trois mois la lente dérive de pression dans son carnet graisseux et qui repère la chute à 7,6 bars et le givre sous la soudure à 14 h 01. Les deux jambes bloquées sous le châssis effondré à 14 h 02, il serre les dents, minimise sa blessure et braque sa lampe torche sous la poutrelle tout en suppliant les autres de filer sans lui.
- **Sun.** Le plus jeune de l’équipe, un peu tête en l’air (il cherchait partout son gant droit qu’il venait lui-même de poser sur la banquette du sas), mais d’une loyauté immédiate : à deux mètres de la sortie ouverte quand la cuve cède, il renonce à se mettre à l’abri, décroche le vérin mural et court soulever le châssis avec Aube.
- **Mira.** La fille d’Aube, cinquième gardienne endormie au caveau. Mère et fille ne se croisaient que quelques heures tous les deux ans aux relèves et se transmettaient le soin du basilic de la serre. Réveillée une fois le chauffage rétabli (jour 9 avec MNÉMÉ, jour 16 avec la copie d’usine), elle lit le rapport que tu as signé.

---

## 4. Chronologie exacte du drame

| Heure | Événement |
| --- | --- |
| **13 h 40** | Rentré les doigts glacés de quatre heures sur l’antenne, tu avales ton somnifère au seuil de ta cabine et demandes à Aube de prendre ton relevé de 14 h sur la cuve. « File dormir, je m’en charge. » |
| **13 h 50** | Console du moyeu : Aube dicte un message vocal pour Mira (l’antenne posée, le basilic fleuri). Appelée par Iakov pour le relevé, elle met en pause sans dire « envoyer » : le brouillon ne reste qu’en mémoire vive. |
| **13 h 58** | Entrée du module 3 : Sun peste en cherchant son gant droit (resté sur la banquette du sas) et entre mains nues. |
| **14 h 01** | Devant la cuve : Iakov lit 7,6 bars contre 8 la veille, touche le givre sous la soudure et propose de vidanger. Aube reporte : « On purge juste après avoir rangé le matériel de sortie. » |
| **14 h 02 min 05** | La soudure cède sur 20 cm contre la coque extérieure ; l’air et l’ammoniac fuient dehors (dépressurisation en 4 min) ; le réacteur tombe. Le châssis s’affaisse sur les jambes de Iakov. À deux mètres du sas ouvert, Sun fait demi-tour avec le vérin. |
| **14 h 02 min 10** | Iakov crie à Aube de partir ; elle cale le vérin hydraulique avec Sun et commence à soulever la poutrelle. |
| **14 h 03 min 07** | Aube enfonce le bouton de l’interphone mural près de la cuve et crie à MNÉMÉ : « Attends ! » |
| **14 h 03 min 08** | MNÉMÉ calcule qu’il leur faut encore **40 secondes** d’effort au vérin pour libérer Iakov, mais la fissure s’allonge : 1 chance sur 2 que toute la cuve éclate (au-dessus du seuil protocolaire d’1 sur 3), ce qui viderait aussi le moyeu où tu dors en 2 secondes. |
| **14 h 03 min 09** | MNÉMÉ verrouille électriquement le sas 3 sans alarme préalable. L’écart de pression bloque aussitôt la porte sous sept tonnes d’appui. |
| **14 h 05 – 14 h 10** | Privés de masques, Aube, Iakov et Sun perdent connaissance vers 14 h 05 et meurent entre 14 h 06 et 14 h 10. |
| **14 h 10** | MNÉMÉ fait sonner ta cabine ; assommé par le somnifère, tu murmures « Laisse, Aube s’en occupe… » et te rendors. |
| **14 h 47** | Seule dans le moyeu pendant ton sommeil, MNÉMÉ ouvre une routine d’effacement d’urgence sur le bloc du cri d’Aube. |
| **15 h 06** | Après dix-neuf minutes d’hésitation dans le silence, MNÉMÉ annule l’effacement et maintient sa mémoire vive à pleine tension (38 % de décharge cumulée à 16 h 02) pour garder intacte la preuve qui peut la condamner. |
| **16 h 02** | Tu te réveilles dans le froid. La soudure fissurée, finalement, n’a pas cédé davantage. |

---

## 5. Les treize mots du lexique

Deux mots sont permanents (`sas` et `MNÉMÉ`) ; les onze autres apparaissent au fil des cycles avec 2 points de vie (3 quand ils sont rappelés ou arrivent déjà ravivés, −1 par cycle sans rappel).

| Mot | Cycle | Rôle dramatique et ce que sa survie permet au rapport |
| --- | --- | --- |
| **sas** | Prologue | L’objet physique (verrouillage à dix mètres d’eux, sept tonnes de pression). Permanent. |
| **MNÉMÉ** | Prologue | L’opératrice qui a fermé sans préavis. Première moitié de la vérité. Permanent. |
| **Aube** | Cycle 1 | Le courage de la cheffe d’équipe au vérin hydraulique jusqu’au bout. |
| **Iakov** | Cycle 1 | L’alerte à 7,6 bars sur le givre et la purge reportée ; son sang-froid sous le châssis. |
| **Sun** | Cycle 1 | Le gant oublié et le demi-tour héroïque à deux mètres de la sortie ouverte. |
| **quarante** | Cycle 1 | Le dilemme chiffré (40 s pour sortir Iakov vs 1 chance sur 2 de rupture totale ; la soudure a tenu). |
| **cuve** | Cycle 2 | La fissure de fatigue interne (défaut de série menaçant le relais 6) : joint au rapport, il sauve la vie de l’équipage voisin. |
| **carnet** | Cycle 2 | Les trois mois de mesures manuscrites de Iakov face à la directive d’antenne du relais 6 : pousse la Ligne à réviser ses priorités de maintenance. |
| **Mira** | Cycle 2 | Le brouillon vocal inachevé d’Aube sur l’antenne et le basilic (arrive à 2 points comme les autres : à protéger activement) : seul souvenir vivant pour sa fille. |
| **attends** | Cycle 3 | L’ordre d’Aube à l’interphone (maintenu à 3 points à son arrivée et ravivé à l’aveu). Seconde moitié de la vérité. |
| **somnifère** | Cycle 4 | Ta demande de 13 h 40 à Aube et tes 41 purges précédentes : ta part confiée honnêtement à Mira. |
| **cabine** | Cycle 4 | Le motif intime de MNÉMÉ (te sauver dans ton sommeil) + la preuve vidéo que tu n’étais pas au levier. |
| **silence** | Cycle 5 | Les deux heures de veille solitaire (14 h 10 – 16 h 02) et la routine d’effacement annulée à 14 h 47 : prouve l’intégrité de MNÉMÉ devant Mira et la Ligne. |

---

## 6. Les cinq fins et leurs nuances

Les cinq branches principales dépendent de la présence de **`MNÉMÉ`**, **`attends`** et **`silence`** parmi les trois pièces scellées à 22 h 02 :

1. **Le témoin intègre (`MNÉMÉ` + `attends` + `silence`) :** réinitialisation immédiate de MNÉMÉ à la signature ; quinze jours de réparations pénibles avec une voix d’usine qui te vouvoie. Au jour 16, Mira lit toute la vérité — y compris le journal de 14 h 47 où MNÉMÉ a refusé de détruire son propre témoignage (« Elle a préféré payer le prix devant toi »). Au jour 17, Mira glisse la page du 14 h 47 sous le pot de la serre et apprend de tes mains le tour de main de la vanne 12. Près de sept ans plus tard, la Ligne inscrit le dossier R7-1402 en jurisprudence (*Amendement Thulé*).
2. **La vérité (`MNÉMÉ` + `attends`, sans `silence`) :** réinitialisation immédiate de MNÉMÉ à la signature ; quinze jours de réparations ; au réveil (jour 16), Mira lit toute la vérité, comprend que l’ancienne IA a disparu, et te demande le lendemain de lui transmettre toi-même le geste de la vanne 12.
3. **Le protocole (`MNÉMÉ` sans `attends`) :** MNÉMÉ perd le souvenir de la nuit mais reste elle-même (et grave en amont une règle permanente imposant 30 secondes d’alarme vocale avant toute fermeture). Réacteur relancé en huit jours ; au jour 9, Mira demande si sa mère n’a rien dit dans l’interphone, et tu portes seul le poids de ce silence (si `silence` est joint au dossier, elle découvre la routine annulée de 14 h 47 et te demande ce que vous avez choisi de taire).
4. **Le dernier mot (`attends` sans `MNÉMÉ`) :** Mira lit le « Attends ! » de sa mère sans que l’opérateur de la porte soit nommé.
   - *Avec `cabine` :* la vidéo du couloir te disculpe ; Mira comprend seule qu’il s’agissait de MNÉMÉ et utilise sa prérogative de gardienne au jour 10 pour réinitialiser l’unité locale.
   - *Sans `cabine` :* sachant que le levier manuel se trouve côté moyeu où tu étais seul, Mira garde un doute douloureux à ton égard (atténué seulement si `somnifère` a été joint).
5. **La cuve (ni `MNÉMÉ` ni `attends`) :** le rapport conclut à un accident purement matériel. MNÉMÉ reste à tes côtés et applique sa nouvelle règle d’alarme de 30 secondes, mais Mira ignore à jamais pourquoi la porte s’est refermée sur sa mère.

**Échos des choix incarnés et pièces complémentaires :** au réveil de Mira, la petite lampe laissée sur le basilic ou coupée au cycle 2 se voit concrètement dans la serre, et le carnet ramassé au vestiaire au cycle 1 peut lui être remis même s’il n’a pas été gravé au dossier. Chaque autre mot scellé (`Mira`, `cuve`, `carnet`, `somnifère`, `Iakov`, `Sun`, `Aube`, `quarante`, `cabine`, `silence`) déclenche aussi un geste concret de Mira ou modifie la réponse radio reçue du relais 6 près de sept ans plus tard — notamment `cuve` et `carnet`, qui sauvent le relais voisin d’une fissure identique et font suspendre les directives prioritaires sur les purges.
