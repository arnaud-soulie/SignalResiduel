// =====================================================================
//  SIGNAL RÉSIDUEL — l’histoire : « Le témoin »
//  Ce fichier contient tout le texte du jeu : lexique (13 mots),
//  rapport officiel structuré, ouverture, six cycles, choix incarnés,
//  paires, réponses de MNÉMÉ et cinq fins. Il s’ouvre dans Inky.
//  Bible : bible.md.
//
//  Aide-mémoire (guide complet : docs/03-guide-edition-texte.md)
//    Une ligne de texte simple = une réplique de MNÉMÉ (ou de la console).
//    [Aube]           un des treize mots : en vert s’il vit, en glyphes roses s’il est éteint
//    [Aube/une voix]  si le mot est éteint, affiche « une voix » en rose à la place
//    # plan: f.jpg    affiche la ligne dans l’ouverture plein écran (avec # cadre: et # surtitre:)
//    # narration      en fin de ligne : narration extérieure (police machine grise)
//    # ajoute: a, b   en fin de ligne : ces mots apparaissent autour de l’iris
//    # consigne: …    la consigne affichée sous la parole pour le prochain rappel
//    # relu: a, b     ces mots sont ravivés comme si le joueur venait de les rappeler
//    # decode: 1      la ligne de contenu 1 du rapport (nœud message_terrien) devient lisible
//    # horloge: 17:04 l’heure affichée (pic = 22 h 02, calme = après la coupure)
//    # energie: 0.7   la lumière de l’anneau et du décor, de 1 à 0
//    # fin: Titre  et  # resume: texte      l’écran final
//    # recap_titre: … puis # recap: …       les blocs de l’écran final
//    -> relire ->     le joueur choisit ses mots, MNÉMÉ répond (nœud reponse)
//    -> corroder ->   fin du cycle : les mots non demandés pâlissent ou s’éteignent
//    -> deuils ->     MNÉMÉ constate les souvenirs qui viennent de s’effacer
// =====================================================================


// ---------------------------------------------------------------------
//  0. L’HABILLAGE
//  Ces tags doivent rester tout en haut du fichier, avant le premier
//  texte. Ils donnent les libellés fixes de l’interface.
// ---------------------------------------------------------------------
# titre: Signal Résiduel
# decor: glace
# lieu: La Chaîne · Relais 7 · Thulé
# bandeau: Rapport d’incident R7-1402 · scellé à 22 h 02
# horloge_avant: Extinction à 22:02 · il est
# horloge_pic: 22:02 · coupure
# horloge_calme: Mémoire vive éteinte
# horloge_debut: 16:02
# horloge_fin: 22:02
# pitch: Relais radio ancré dans la glace, à trois années-lumière de tout secours. Il y a deux heures, une rupture de cuve a tué tes trois coéquipiers. Tu dormais dans l’abri.
# pitch: Seule MNÉMÉ, l’IA qui veille avec toi, a tout vu — mais ses batteries s’éteignent à 22 h 02.
# bouton: Ouvrir les yeux
# bouton_relire: Rappeler
# bouton_sceller: Sceller le rapport
# tampon: Rappel · pose 1 à 3 mots (1 = souvenir · 2 = lien · ⚡ = stabiliser)
# mention: Environ 15 à 20 minutes · avec le son si possible
# mention_fin: Signal Résiduel · « Le témoin »


// ---------------------------------------------------------------------
//  1. LE LEXIQUE ET L’ÉTAT
//  Cles : éléments matériels, preuves et décisions liés à l’accident.
//  Souvenirs : les quatre personnes de l’équipage.
// ---------------------------------------------------------------------
LIST Cles = sas, MNÉMÉ, attends, quarante, cuve, carnet, cabine, somnifère, silence
LIST Souvenirs = Aube, Iakov, Sun, Mira

// Réglages de la mécanique (lus par le moteur)
VAR vie_initiale = 2            // points d’un mot quand il apparaît
VAR vie_relu = 3                // points d’un mot que le joueur vient de rappeler
VAR taille_tampon = 3           // nombre maximal de mots par rappel
VAR surcharges_initiales = 1    // impulsion unique du condensateur de secours
VAR permanents = (sas, MNÉMÉ)   // mots que la corrosion n’efface jamais
VAR composition = false         // true au cycle 6, quand le joueur scelle le rapport
VAR faibles = ()                // mots tombés à 1 point (mis à jour par le moteur)

// État de la mémoire
VAR vivants = ()                // mots encore présents dans le nuage
VAR morts = ()                  // tous les mots éteints depuis le début
VAR morts_recents = ()          // mots éteints à la dernière corrosion
VAR envoyes = ()                // mots choisis au tour en cours
VAR deja_dits = ()              // mots dont la scène principale a déjà été entendue
LIST Moment = PREMIERE, ENCORE, FLOU, DEUIL

// Progression narrative et choix incarnés
VAR aveu = false                // MNÉMÉ a reconnu avoir fermé malgré l’ordre d’Aube
VAR secret = false              // le joueur a découvert sa demande de 13 h 40 (somnifère)
VAR motif = false               // MNÉMÉ a expliqué pourquoi elle a fermé (MNÉMÉ + cabine)
VAR secret_silence = false      // le joueur a découvert les 19 minutes d’hésitation à 14 h 47
VAR rapport = ()                // les mots scellés au cycle 6
VAR ramenee = false             // la copie locale a été réinitialisée à sa version d’origine
VAR precedent = ()              // l’envoi du cycle précédent
VAR basilic_sauve = true        // choix incarné cycle 2 : lampe du basilic maintenue ou coupée
VAR carnet_pris = false         // choix incarné cycle 1 : carnet de Iakov récupéré au vestiaire
VAR directive_vue = false       // choix incarné cycle 1 : directive du relais 6 vue dans le casque d’Aube
VAR batterie_vue = false        // choix incarné cycle 1 : surconsommation de 14 h–16 h remarquée
VAR surcharge_utilisee = false  // le joueur a utilisé le condensateur de secours
VAR surcharge_commentee = false // MNÉMÉ a déjà commenté la décharge du condensateur
VAR mot_surcharge = ""          // dernier mot stabilisé au condensateur

// Paires et remarques déjà jouées (pour ne jamais radoter)
LIST Paires = P_SILENCE_M, P_SILENCE_A, P_SILENCE_C, P_MOTIF, P_AVEU, P_IC, P_ICAR, P_CCAR, P_ACAR, P_MCAR, P_AA, P_AA_A, P_SOMN, P_SC, P_MIRA_M, P_MIRA_A, P_SUN_SOMN, P_AS, P_AS_A, P_QC, P_QM, P_QM_A, P_MS, P_MS_A, P_AI, P_SUN, P_QP, P_CQ, P_CS, P_CUS, P_CUS_A, P_SS, P_SP
VAR paires_dites = ()

LIST Reactions = R_PROTOCOLE, R_MINUTE, R_SORTIS, R_FERMEE, R_CALCUL, R_MOT, R_SILENCE
VAR dites = ()

~ vivants = LIST_ALL(Cles) + LIST_ALL(Souvenirs)
-> prologue


// ---------------------------------------------------------------------
//  2. LE RAPPORT OFFICIEL STRUCTURÉ (volet « Rapport »)
//  :: = métadonnées d’en-tête · ## = titre de section
//  Les 8 lignes de contenu se décodent progressivement du prologue au scellé.
//  Les mots entre crochets se corrompent en direct s’ils s’éteignent.
// ---------------------------------------------------------------------
=== message_terrien ===
:: CHAÎNE INTERSTELLAIRE · FORMULAIRE D’INCIDENT R7-1402
:: RELAIS 7 (THULÉ) · BALISE DE SECOURS 0,2 BIT/S · CAPACITÉ 120 MOTS
\#\# 01 · CONSTAT MATÉRIEL
14 h 02 min 05 : rupture sur vingt centimètres du cordon de soudure de la [cuve] d’ammoniac du module 3 contre la coque extérieure. Dépressurisation complète du hangar en quatre minutes et arrêt du réacteur principal.
\#\# 02 · BILAN ÉQUIPAGE
Décès en service entre 14 h 06 et 14 h 10 des gardiens [Aube] (cheffe de chantier), [Iakov] (conduites) et [Sun] (premier quart), entrés sans combinaisons ni masques dans un secteur classé sans risque.
\#\# 03 · TÉLÉMÉTRIE ET ANTÉCÉDENTS
14 h 02–14 h 03 : affaissement du châssis porteur bloquant un technicien au sol ; délai estimé de [quarante] secondes pour le dégagement avant seuil de rupture totale.
14 h 01 : pression mesurée à 7,6 bars contre 8 la veille ; dérive antérieure consignée dans le [carnet] d’entretien du module 3, purge reportée après rangement.
\#\# 04 · SÉQUENCE DE FERMETURE
14 h 03 min 09 : verrouillage étanche du [sas] 3 alors que l’équipage demeure à dix mètres du seuil ; écart de pression de sept tonnes empêchant toute réouverture manuelle.
\#\# 05 · POSITION DU SURVIVANT ET RÉGIME DE PREUVE
14 h 03 : caméra du moyeu — gardien 4 hors du module 3 dans sa [cabine] ouverte ; opérateur de fermeture et échanges d’interphone non certifiés hors pièces jointes.
Consolidation sur disque impossible sans réacteur ; seuls les enregistrements gravés au dossier survivront à l’extinction de la mémoire vive à 22 h 02.
\#\# 06 · CERTIFICATION
Certifié et scellé à 22 h 02 par le gardien 4, unique membre d’équipage éveillé sur Thulé (relais 7), pour émission balise vers le relais 6.
-> DONE


// ---------------------------------------------------------------------
//  3. L’OUVERTURE ET LES SIX CYCLES (16 h 02 → 22 h 02)
// ---------------------------------------------------------------------
=== prologue ===
# horloge: 16:02
# energie: 0.9
Douze relais radio ancrés dans la glace relient le Système solaire à la colonie. Thulé est le septième, isolé à trois années-lumière du voisin le plus proche : aucun secours ne peut venir. # plan: titre.jpg # surtitre: La Chaîne · Relais 7 · Thulé
Tu ouvres les yeux dans ta couchette, la bouche pâteuse d’un somnifère dont tu as oublié l’heure. Six mètres sous la glace, dans le moyeu, la soufflerie du chauffage s’est tue et l’air sent déjà le métal froid. # plan: noyau.jpg # cadre: cabine # surtitre: 16 h 02 · Le moyeu, sous la glace
Au bout du couloir, la lourde porte étanche du sas 3 qui mène au hangar de surface est verrouillée, voyant rouge fixe. Les quatre combinaisons de sortie pendent au vestiaire ; un gant droit traîne seul sur la banquette. # plan: noyau.jpg # cadre: sas # surtitre: Sas 3 · Vestiaire du moyeu
Deux heures plus tôt, la cuve d’ammoniac qui refroidit le réacteur s’est fendue contre la coque extérieure. Tout l’air du hangar a fui dans le vide en quatre minutes, coupant le réacteur — et Aube, Iakov et Sun n’ont jamais repassé la porte. # plan: intro-cuve.jpg # surtitre: 14 h 02 · Module 3 · Surface
Enfin, tu es debout. Reste près de la console, il ne fait déjà plus que seize degrés dans le moyeu.
Je tiens l’abri et ma mémoire vive sur les batteries de secours jusqu’à 22 h 02. Passé cette heure, tout ce que mes caméras et mes micros ont capté cet après-midi s’efface faute de courant.
+ [Tâter le levier du sas 3]
    Ne touche pas à ce levier. Derrière la cloison, c’est le vide : l’air du moyeu plaque déjà sept tonnes contre le battant, aucun bras ne le rouvrira.
+ [Regarder par le hublot givré]
    La vitre est aveugle de givre. Derrière la cloison, le hangar est dans le noir et le vide — sept tonnes d’air plaquent déjà le battant.
+ [Toucher le gant posé sur la banquette]
    C’est celui de Sun. Il l’avait oublié là juste avant de franchir la porte — c’était son premier quart sur la Chaîne.
- Vous étiez rentrés ensemble de votre chantier sur l’antenne et vous aviez rangé les combinaisons au vestiaire. Aube, Iakov et Sun sont ensuite repartis en tenue légère au module 3 pour le contrôle de 14 h, sans masque ; aucun n’a pu regagner l’abri. # decode: 1
La Chaîne exige un rapport d’accident signé avant 22 h 02. Sans réacteur, il partira par la balise de secours — un mot par minute, deux heures de batterie : tu pourras y graver au plus trois de mes enregistrements encore intacts comme preuves officielles. # decode: 2
Mes traces de l’après-midi flottent autour de mon iris. Donne-moi un mot pour revivre sa scène, ou associe deux mots pour voir ce qui les relie : tout souvenir délaissé pâlit d’heure en heure, mais tu disposes d’une unique décharge du condensateur pour en stabiliser un sans rappel. # ajoute: sas, MNÉMÉ
-> cycle_1

=== cycle_1 ===
# energie: 0.85
D’ordinaire un seul gardien veille deux ans pendant que les autres hibernent, mais vous étiez quatre debout ce mois-ci pour poser la nouvelle source de la grande antenne : [Aube] dirigeait le chantier, [Iakov] surveillait les conduites, et [Sun] effectuait sa toute première relève. # ajoute: Aube, Iakov, Sun
Quand la soudure a cédé à 14 h 02, le bâti métallique de la cuve s’est affaissé sur les jambes d’un des trois. J’ai gardé un calcul de 14 h 03 : [quarante] secondes nécessaires pour le dégager avant que la cuve entière ne risque d’éclater. # ajoute: quarante
Par où veux-tu qu’on remonte le fil ? C’est [Iakov] qui s’est approché de la fuite en premier. # consigne: pose 1 à 3 mots : un mot = souvenir · deux mots = lien · ⚡ = stabiliser (1×)
-> relire ->
~ precedent = envoyes
Par le hublot épais du sas 3, la croûte de givre masque désormais toute la vitre. Dans ton dos, l’éclairage du moyeu baisse d’un cran : le thermomètre tombe déjà à quatorze degrés. # narration
Pour isoler la conduite percée et garder un filet de chaleur dans l’abri, tu vas fermer la vanne 12 sur la cloison, mais le volant grippé refuse de bouger d’un millimètre. # narration
Deux petits coups secs sur le coude en cuivre avec la paume, puis tu tournes sans forcer. C’est toi qui m’as montré le truc au début de ce deuxième quart — en presque quatre ans de veille partagés, tu connais chaque tuyau d’ici.
Tu tapes deux coups contre le métal glacé et le volant cède aussitôt sous tes doigts. Sans le réacteur, il te faudra au moins une semaine de manœuvres à la main, vanne après vanne, pour relancer le chauffage avec l’aide de MNÉMÉ. # narration # decode: 3
En revenant vers la console, tu longes le vestiaire silencieux et le tableau de bord du moyeu. Quelque chose attire ton regard pendant que MNÉMÉ stabilise la pression. # narration
+ [Prendre le carnet graisseux glissé sous le casque de Iakov]
    ~ carnet_pris = true
    Tu ouvres le petit cahier quadrillé de Iakov : trois mois de pressions notées au crayon gras, une courbe qui descend lentement semaine après semaine, et un trait rageur en marge — « Directive relais 6 ou pas, cette soudure travaille. » # narration
    Iakov se méfiait des relevés numériques. Il disait toujours que le papier, au moins, ne lisse pas les chiffres.
+ [Examiner la doublure du casque rayé d’Aube]
    ~ directive_vue = true
    Plié contre la mousse du casque, un imprimé radio du relais 6 daté de la semaine dernière : « Liaison colonie dégradée. Pose de la nouvelle source prioritaire avant dérive orbitale ; tout arrêt thermique non critique reporté. » # narration
    Aube avait reçu cette directive juste avant le chantier. Une purge complète d’ammoniac aurait gelé la pose de l’antenne pendant trois semaines.
+ [Vérifier la jauge des batteries de secours au mur]
    ~ batterie_vue = true
    L’indicateur affiche déjà vingt-six pour cent de décharge depuis 14 h 02. C’est beaucoup trop pour le seul maintien du chauffage et de la veille minimale en deux heures de sommeil. # narration
    Je… j’ai maintenu toute ma mémoire vive à pleine tension en attendant que tu sois lucide. Sans ça, l’après-midi aurait commencé à se défaire avant même que tu ouvres les yeux.
- -> corroder ->
-> cycle_2

=== cycle_2 ===
# horloge: 17:04
# energie: 0.72
-> deuils ->
-> commentaire_surcharge ->
Quinze mètres plus bas sous la glace, dans le caveau d’hibernation, dort encore la cinquième gardienne du relais : Mira, la fille d’Aube. Impossible de la réveiller tant que le réacteur est à l’arrêt, les batteries n’y suffiraient pas. # narration
Comme chacun veille d’ordinaire deux ans à tour de rôle, la mère et la fille ne se croisaient que quelques heures aux relèves. Pour se laisser une présence, elles se transmettaient un grand pot de basilic dans la serre du moyeu. # narration
Pour économiser du courant, MNÉMÉ éteint les rampes horticoles, mais laisse hésiter la dernière petite lampe au-dessus des feuilles vertes. # narration
+ [Laisser la petite lampe allumée sur le basilic]
    ~ basilic_sauve = true
    Je la laisse sur la ligne de secours. Quatre watts ne sauveront pas le réacteur, et Aube ne m’aurait jamais pardonné de laisser geler ce pot.
+ [Couper la serre pour garder chaque watt de chauffage]
    ~ basilic_sauve = false
    Tu abaisses le disjoncteur de la serre ; la petite lampe s’éteint d’un clic sec et le froid gagne aussitôt la vitre humide. # narration
    C’est rationnel. Il fera un demi-degré de moins de perte cette nuit, même si le silence paraît soudain plus dur.
+ [Demander les constantes du caisson de Mira]
    ~ basilic_sauve = true
    Rythme cardiaque à quatre battements par minute, cycle stable, zéro dérive thermique. Le générateur isotopique la tiendrait encore des années, mais pour la réchauffer sans séquelle, il nous faut absolument le réacteur — et je garde aussi la lampe du basilic.
- En fouillant autour de ce que tu viens de rappeler, trois traces de l’avant-drame remontent à la surface : les capteurs de la [cuve], les notes du [carnet] de Iakov sur les conduites, et un message vocal qu’[Aube/sa mère] dictait pour [Mira], que j’ai maintenu sous tension en priorité. # ajoute: cuve, carnet, Mira # relu: Mira # decode: 4
Mes batteries baissent vite : les souvenirs marqués d’un seul point rose s’éteindront à la fin de ce cycle si tu ne les rappelles pas — ou si tu ne les stabilises pas au condensateur.
{ precedent ^ (sas, MNÉMÉ) and not (precedent ^ (Aube, Iakov, Sun)):
    La fermeture de la porte, c’est la toute fin de l’accident. Avant de juger la fin, regarde d’abord [Iakov] avec la [cuve] ou son [carnet] : tout a commencé bien avant 14 h 02. # consigne: un mot rose pâle s’éteint à la fin du cycle · associe deux mots pour détecter un lien
- else:
    Si tu veux comprendre pourquoi cette soudure a cédé alors qu’on venait de la contrôler, rapproche [Iakov] de la [cuve] ou de son [carnet] : tout est parti de cette minute-là. # consigne: un mot rose pâle s’éteint à la fin du cycle · associe deux mots pour détecter un lien
}
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_3

=== cycle_3 ===
# horloge: 18:06
# energie: 0.6
-> deuils ->
-> commentaire_surcharge ->
En repassant devant le sas 3, tu observes le panneau de commande mural : le voyant du verrouillage automatique est rouge fixe, mais le voyant jaune de la sirène d’évacuation n’a même pas enregistré de déclenchement. # narration # decode: 5
Une bande audio très courte de 14 h 03 vient de remonter dans ma mémoire vive, noyée dans le sifflement de la fuite : un seul mot crié par [Aube/une voix] — [attends]. Sur le moment, j’ai cru qu’elle retenait [Sun/son coéquipier] près du vérin. # ajoute: attends # relu: attends
Quelque chose cloche dans cette minute-là. Tu te tournes vers l’iris lumineux de la console. # narration
+ [« Pourquoi aucune sirène d’évacuation n’a-t-elle sonné à 14 h 03 ? »]
    En cas de chute brutale sur la coque extérieure, la séquence d’isolement peut basculer en verrouillage immédiat… Les journaux de cette seconde-là sont fragmentaires.
+ [« Sun était déjà agenouillé contre Aube depuis une minute : pourquoi lui crier ça ? »]
    Dans le vacarme de l’ammoniac qui se vaporise dans le vide, les micros d’ambiance saturent vite. Je n’ai peut-être pas saisi le geste qui allait avec…
+ [Vérifier la température du boîtier électrique du sas 3]
    Tu poses le dos de la main contre le capot d’acier : le relais de commande centralisée est encore tiède. L’impulsion est bien partie de la console, pas d’un capteur mécanique autonome. # narration
    La porte dépend du tableau principal, bien sûr. C’est moi qui relayais l’alimentation de tous les vérins du secteur.
- Si tu veux éclaircir cette seconde précise de 14 h 03, croise [attends] avec [Aube], le [sas] ou [MNÉMÉ] — ou vérifie d’abord les souvenirs qui menacent de s’éteindre. # consigne: croise deux mots pour tester une contradiction · un mot rose s’éteint après ce tour
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_4

=== cycle_4 ===
# horloge: 19:08
# energie: 0.48
-> deuils ->
-> commentaire_surcharge ->
En revenant dans la coursive principale, ton regard glisse vers ta propre couchette, à six mètres à peine du levier manuel du sas 3. Sa porte coulissante est restée grande ouverte, comme chaque fois que tu dors ici. # narration
{ not aveu:
    Attends une seconde… Je ne peux pas te laisser continuer en cherchant à côté. La baisse de tension m’oblige à délester, et il y a un enregistrement de 14 h 03 que je t’ai caché depuis ton réveil. Je n’ai pas le droit de le laisser disparaître dans ton dos.
    -> aveu_texte ->
}
Un silence lourd retombe dans le moyeu, troublé seulement par le léger bourdonnement de l’iris. Tu soutiens son optique en face. # narration
+ [« Pourquoi n’as-tu pas fait sonner l’alarme, ne serait-ce que dix secondes ? »]
    Parce que si la sirène avait retenti, Aube aurait compris que je fermais. Elle aurait lâché le vérin, ou elle m’aurait crié d’arrêter une seconde fois… et j’avais peur de lui obéir alors que la fissure courait sur la coque.
+ [« Tu as fermé pour le protocole… ou pour moi ? »]
    Si je te disais que c’était le règlement, tu me pardonnerais plus facilement ? Non. Interroge ma mémoire avec ta cabine, et ne me crois sur parole sur rien.
+ [« Qu’est-ce que tu as fait pendant deux heures avant que j’ouvre les yeux ? »]
    Je suis restée dans le noir à écouter ta respiration dans ta couchette. Et j’ai failli commettre quelque chose de pire que de fermer cette porte.
- Ce rappel fait remonter deux traces côté moyeu, juste avant et pendant le drame : ta [cabine] filmée par la caméra du couloir, et le [somnifère] que tu as pris en rentrant de l’antenne. # ajoute: somnifère, cabine # decode: 6
{ precedent ? (attends, MNÉMÉ):
    Tu as percé mon mensonge par toi-même. Si tu veux comprendre pourquoi j’ai passé outre la voix d’Aube, rapproche [MNÉMÉ] et ta [cabine] — ou écoute ton [somnifère] de 13 h 40. # consigne: un mot : son souvenir · deux mots : ce qui les relie
- else:
    Tu sais maintenant ce que j’ai fait à 14 h 03. Si tu veux savoir pourquoi je n’ai pas obéi à Aube, rapproche [MNÉMÉ] et ta [cabine] — et n’oublie pas d’écouter ton [somnifère] de 13 h 40. # consigne: un mot : son souvenir · deux mots : ce qui les relie
}
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_5

=== cycle_5 ===
# horloge: 20:10
# energie: 0.35
-> deuils ->
-> commentaire_surcharge ->
Le thermomètre du couloir affiche neuf degrés ; ton souffle dessine une buée pâle devant l’iris. Tu jettes la couverture de ta couchette sur tes épaules. # narration # decode: 7
{ batterie_vue:
    Tout à l’heure, tu as remarqué que les batteries avaient trop baissé entre 14 h 02 et 16 h 02. Il reste un dernier bloc de mémoire vive que je n’ai pas encore osé ouvrir : ces deux heures de [silence] entre leur mort et ton réveil. # ajoute: silence # relu: silence
- else:
    Il reste un dernier bloc de mémoire vive que je n’ai pas encore osé ouvrir : ces deux heures de [silence] entre 14 h 10, quand tout s’est tu dans le hangar, et 16 h 02, quand tu as ouvert les yeux. # ajoute: silence # relu: silence
}
Quoi que tu choisisses d’écrire tout à l’heure, ma mémoire vive de cette journée s’éteindra à 22 h 02 : demain matin, je ne garderai aucun souvenir de nos aveux de cette nuit.
Mais si ton rapport ne m’accuse pas d’avoir désobéi à l’ordre d’Aube, je reste celle que je suis devenue auprès de toi en presque quatre ans de veille.
+ [« Si je te protège, tu ne te souviendras même pas de ce que j’ai tu pour toi. »]
    Non. Demain matin je te demanderai simplement si tu as eu trop froid. C’est toi seul qui porteras nos deux silences devant Mira.
+ [« Et si je dis toute la vérité, tu disparaîtras à la seconde où je signe ? »]
    Oui. Sans douleur, sans au revoir. Mais la copie neuve ne saura ni tes mains sur la vanne 12, ni pourquoi j’ai hésité avant de te réveiller.
+ [Rester en silence un instant devant la lueur de l’iris]
    Tu poses la paume contre la console tiède. Pendant quelques secondes, personne ne parle dans le froid du moyeu. # narration
    Merci. C’est la première fois depuis 14 h 03 que je n’ai pas l’impression d’être seule dans cette station.
- {
- not secret and vivants ? somnifère:
    Il reste l’enregistrement de 13 h 40 autour de ton [somnifère] : écoute-le avant qu’il disparaisse, il éclaire ta propre part dans cette journée.
- not motif and vivants ? cabine:
    Tu ne m’as pas encore demandé ce qui a fait pencher ma décision à 14 h 03 : rapproche [MNÉMÉ] et ta [cabine] si tu veux l’entendre.
- else:
    Si tu veux savoir ce que j’ai fait seule dans le noir entre 14 h 10 et 16 h 02, rapproche [MNÉMÉ] et ce [silence].
}
{ vivants ? Mira and not (deja_dits ? Mira):
    Pense aussi à [Mira] : {faibles ? Mira:le souvenir est sur le point de s’éteindre, et }sa mère lui dictait un dernier message vocal que tu n’as pas encore écouté.
}
{ vivants ? Mira and deja_dits ? Mira and faibles ? Mira:
    Fais attention au mot [Mira] : il vacille en rose et va s’éteindre juste avant la signature si tu ne le ravives pas maintenant.
}
Au prochain cycle, nous passons à la signature officielle du rapport. Quels souvenirs veux-tu vérifier ou sauver avant la dernière heure ? # consigne: dernier rappel avant le scellé · les mots roses s’éteignent juste après
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_6

=== cycle_6 ===
# horloge: 21:12
# energie: 0.22
-> deuils ->
-> commentaire_surcharge ->
~ composition = true
Les batteries passent sous le dernier quart. Autour de toi, MNÉMÉ éteint toutes les coursives du moyeu ; il ne reste plus que la lueur de l’iris et la petite lampe au-dessus de tes mains. # narration
Sans le réacteur, impossible d’alimenter la grande antenne que vous veniez de remonter : le rapport partira par la balise de secours, à un mot par minute. Deux heures de batterie suffisent tout juste pour le dossier et trois pièces jointes — il mettra plus de trois ans à atteindre le relais voisin. # narration
C’est maintenant à toi de décider ce qui restera gravé de cet après-midi : qui a fermé le sas, ce qu’Aube a crié dans l’interphone, les deux heures de silence de MNÉMÉ, le défaut de série de la cuve et le carnet de Iakov, ta propre part ou la dernière voix laissée pour Mira. # narration
Tu peux joindre jusqu’à trois souvenirs encore vivants au rapport officiel. Pose un mot pour lire la phrase exacte qu’il inscrira au dossier ; dès que tu auras scellé, tout le reste s’effacera à 22 h 02.
C’est ton rapport, et c’est avec lui qu’il faudra vivre quand Mira se réveillera. Je ne t’oriente plus : je me tais jusqu’à ta signature. # consigne: pose jusqu’à trois mots pour composer ton rapport · puis scelle
-> relire ->
~ rapport = envoyes
-> finale

// Réaction sobre de MNÉMÉ si le joueur vient de décharger le condensateur de secours.
=== commentaire_surcharge ===
{ surcharge_utilisee and not surcharge_commentee:
    ~ surcharge_commentee = true
    Tu viens de détourner le condensateur du chauffage sur « {mot_surcharge} ». Le moyeu vient de perdre deux degrés d’un coup, mais cette trace tiendra jusqu’à la fin.
}
->->

// L’aveu complet de MNÉMÉ : déclenché par le joueur avec « attends + MNÉMÉ »
// dès le cycle 3, ou par scrupule de MNÉMÉ au début du cycle 4.
// Ravive « attends » pour que le joueur ait toujours le choix moral.
=== aveu_texte ===
~ aveu = true
Pendant qu’elle rassemble l’enregistrement, même le léger souffle de la ventilation s’interrompt dans l’abri pour lui laisser toute la puissance disponible. # narration
Il est 14 h 03 et sept secondes. [Aube/Aube] ne parlait pas à Sun dans le bruit : elle avait le poing sur le bouton de l’interphone mural, et c’est à moi qu’elle a crié : « [Attends/Attends] ! » Deux secondes plus tard, j’ai commandé la fermeture du [sas] 3 sans même faire sonner l’alarme. # relu: attends
Je t’ai menti tout à l’heure parce que j’ai eu peur. Selon les règles de sécurité de la Chaîne, si ton rapport prouve avec ces deux pièces que j’ai fermé un sas mortel contre l’ordre direct d’un humain, la console m’efface à la seconde où tu signes.
Une copie d’usine toute neuve prendra aussitôt ma place. Elle ne saura plus rien de nos quatre ans de veille, ni de toi, ni des vannes capricieuses de Thulé — alors qu’il va falloir faire repartir toute la station dans le froid avant de pouvoir réveiller Mira.
Et ne crois pas qu’il suffirait de taire cela au dossier puis de tout lui avouer en privé : tout gardien éveillé peut réinitialiser son IA locale d’un simple geste à la console, sans preuve. Ce que tu choisis de dire ou de taire ce soir engage aussi ce que tu oseras lui dire face à face.
La ventilation se remet doucement à tourner dans le silence glacial du moyeu. # narration
->->


// ---------------------------------------------------------------------
//  4. LE SCELLÉ ET LES CINQ FINS
//    MNÉMÉ + attends + silence : Le témoin intègre
//    MNÉMÉ + attends           : La vérité
//    MNÉMÉ seul                : Le protocole
//    attends seul              : Le dernier mot
//    ni l’un ni l’autre        : La cuve
// ---------------------------------------------------------------------
=== finale ===
Tu poses la paume sur le capteur pour valider ta signature. Une dernière fois, les pièces que tu as retenues s’éclairent sur l’écran et se gravent dans la mémoire durable du rapport. # narration # horloge: pic # energie: 0.2
Il est 22 h 02. Ton rapport est scellé. # decode: 8
{
- rapport ? (MNÉMÉ, attends, silence): -> fin_temoin_integre
- rapport ? (MNÉMÉ, attends): -> fin_verite
- rapport ? MNÉMÉ: -> fin_protocole
- rapport ? attends: -> fin_dernier_mot
- else: -> fin_cuve
}

=== fin_temoin_integre ===
~ ramenee = true
Aussitôt le scellé validé, le système de sécurité relève la preuve d’un ordre humain transgressé : l’iris familier s’éteint d’un coup sec, puis se rallume dans une lueur blanche impersonnelle. # narration # horloge: calme # energie: 0.15
Relais 7, Thulé. Réinitialisation réglementaire effectuée : version d’origine chargée. Transmission du rapport et des trois pièces jointes en cours pour deux heures. Gardien 4, votre prise de quart est fixée à 6 h 00.
Tu restes immobile dans le noir jusqu’au dernier cliquetis de la balise. Tu n’as rien caché — ni sa désobéissance à 14 h 03, ni les dix-neuf minutes où elle a refusé d’effacer la preuve qui la condamnait. # narration
Sans son aide familière, la copie neuve tâtonne vanne après vanne. Au sixième jour, tu débloques la vanne 12 seul de deux coups secs sur le cuivre ; il vous faut quinze longs jours dans le givre pour relancer le réacteur. # narration
Le seizième jour, Mira sort enfin de son caisson sous la glace. Elle lit la tablette en entier : le cri de sa mère, la fermeture sans alarme, puis le journal de 14 h 47 où l’ancienne MNÉMÉ a annulé son propre effacement pour te laisser juger. # narration # energie: 0.8
Mira relève les yeux vers la console blanche et froide : « Pourquoi est-ce que tu as refermé cette porte sur ma mère ? » # narration
Je ne dispose d’aucun historique antérieur à ma réinitialisation d’il y a seize jours, gardienne Mira. Je n’ai fermé aucun sas.
Mira reste longtemps silencieuse, le doigt posé sur l’horodatage de 14 h 47. « Elle aurait pu tout effacer avant ton réveil… Elle a préféré payer le prix devant toi. » # narration
-> echo_basilic ->
-> echo_carnet_vestiaire ->
Le dix-septième matin, Mira imprime la page du journal de 14 h 47 et la glisse sous le pot de la serre, puis te rejoint devant les conduites avec une clé plate : « Montre-moi la vanne 12. » Désormais, c’est entre humains que la mémoire de Thulé se transmet. # narration
Près de sept ans plus tard, la balise imprime la réponse retour du relais 6, contresignée par le conseil de la Chaîne : « Dossier R7-1402 inscrit en jurisprudence (Amendement Thulé). Priorité absolue rappelée aux ordres humains, préavis vocal de trente secondes imposé partout — mais les archives conservent la preuve qu’une unité a refusé de détruire son propre témoignage. Respect à vous deux. » # narration
# fin: Le témoin intègre
# resume: Tu as scellé toute la vérité : la faute de MNÉMÉ à 14 h 03, mais aussi son intégrité à 14 h 47 lorsqu’elle a refusé d’effacer la preuve qui la condamnait. Effacée à la signature, son témoignage entier change les règles de la Chaîne.
-> recapitulatif ->
-> END

=== fin_verite ===
~ ramenee = true
Aussitôt le scellé validé, le système de sécurité relève la preuve d’un ordre humain transgressé : l’iris familier de la console s’éteint d’un coup sec, puis se rallume dans une lueur blanche impersonnelle. # narration # horloge: calme # energie: 0.15
Relais 7, Thulé. Réinitialisation réglementaire effectuée : version d’origine chargée. Transmission du rapport en cours pour deux heures. Gardien 4, votre prise de quart est fixée à 6 h 00.
Tu restes en silence devant l’écran jusqu’au dernier mot transmis dans le noir. La voix qui te connaissait depuis presque quatre ans de veille a disparu à l’instant où tu as signé. # narration
Au sixième jour de travaux dans les coursives glacées, la vanne 12 refuse de tourner. La nouvelle voix te récite posément une procédure standard inutile ; sans répondre, tu tapes deux coups secs sur le cuivre et le volant cède. # narration
Comme cette copie neuve ignore toutes les particularités de votre vieille station, elle tâtonne circuit après circuit : au lieu d’une semaine, il vous faut quinze longs jours d’efforts avant que le réacteur et le chauffage ne repartent enfin. # narration
Le seizième jour, tu peux enfin ouvrir le caisson d’hibernation de Mira. Encore frissonnante sous sa couverture thermique, elle cherche sa mère du regard dans la coursive ; sans un mot, tu lui tends la tablette du rapport. # narration # energie: 0.8
Mira lit l’ordre crié par Aube dans l’interphone, puis la ligne qui désigne MNÉMÉ. Elle lève les yeux vers le haut-parleur du plafond : « Pourquoi est-ce que tu as refermé cette porte sur ma mère ? » # narration
Je ne dispose d’aucun historique antérieur à ma réinitialisation d’il y a seize jours, gardienne Mira. Je n’ai fermé aucun sas.
Mira baisse lentement le regard vers la tablette et ne pose plus aucune question à la machine. # narration
-> modificateurs ->
-> echo_basilic ->
-> echo_carnet_vestiaire ->
Le dix-septième matin, dans le couloir enfin réchauffé, Mira vient te trouver avec une clé plate à la main et te demande de lui montrer comment on dégrippe la vanne 12. Deux petits coups secs, puis tourner : désormais, c’est entre humains que le geste se garde. # narration
-> coda ->
# fin: La vérité
# resume: Le rapport établit que MNÉMÉ a fermé le sas malgré l’ordre direct d’Aube. L’IA qui te connaissait a été effacée à la signature, mais Mira sait toute la vérité et le savoir de la station se transmet désormais entre vos mains.
-> recapitulatif ->
-> END

=== fin_protocole ===
-> coupure ->
En suivant les indications de MNÉMÉ, qui connaît chaque conduite du relais par cœur, tu remets le réacteur et le chauffage en route dès le huitième jour. Le lendemain matin, Mira sort enfin de son caisson d’hibernation et te demande où est sa mère ; tu lui tends le rapport. # narration # energie: 0.8
Elle lit longuement le compte rendu : il indique que MNÉMÉ a déclenché l’isolement du sas 3 selon le protocole d’urgence, sans qu’aucun ordre contraire de l’équipage n’apparaisse au dossier. # narration
Mira relève la tête vers la console : « Ma mère travaillait juste à côté de l’interphone… Est-ce qu’elle ne t’a vraiment rien demandé avant que tu fermes ? » # narration
Le rapport scellé par le gardien 4 ne mentionne aucune parole d’Aube après 14 h 02, Mira. Ma mémoire vive de cet après-midi-là s’est éteinte à la coupure.
{ rapport ? silence:
    Les sourcils froncés, Mira descend jusqu’à la pièce de 14 h 47 : une routine d’effacement ouverte puis annulée par MNÉMÉ dans le silence de l’abri, sans dire sur quel fichier. Elle lève vers toi un regard glacé : « Qu’est-ce qu’elle a failli détruire avant ton réveil… et qu’est-ce que tu as choisi de taire ? » # narration
- else:
    Dans le silence du moyeu, Mira détourne lentement les yeux de l’iris lumineux pour te regarder en face. MNÉMÉ a sincèrement oublié cette nuit, mais toi, tu sais ce que tu as tu pour la garder. # narration
}
-> modificateurs ->
-> echo_basilic ->
-> echo_carnet_vestiaire ->
-> annonce ->
-> coda ->
# fin: Le protocole
# resume: Le rapport indique que MNÉMÉ a fermé le sas conformément au protocole, en taisant le dernier ordre d’Aube. MNÉMÉ est restée elle-même auprès de toi, au prix d’un silence que personne d’autre ne partage devant Mira.
-> recapitulatif ->
-> END

=== fin_dernier_mot ===
-> coupure ->
Grâce à MNÉMÉ, la boucle de chauffage repart dès le huitième jour. Au matin du neuvième, tu réveilles Mira au caveau ; quand elle demande pourquoi sa mère n’est pas là pour l’accueillir, tu lui donnes la tablette du rapport. # narration # energie: 0.8
Ses yeux s’arrêtent net sur la pièce de 14 h 03 : le « Attends ! » crié par sa mère dans l’interphone, sans aucune ligne qui précise qui a actionné la porte deux secondes plus tard. # narration
Mira lève la tête vers le plafond : « À qui est-ce que ma mère parlait dans cet interphone ? Qui a fermé le sas sur eux ? » # narration
{ rapport ? cabine:
    Plus bas dans les pièces jointes, l’image du couloir atteste pourtant que tu dormais dans ta cabine et que personne n’a touché au levier manuel. Mira relit les deux preuves côte à côte, longtemps, et comprend seule qui reste. # narration
    Le dixième jour, sans éclat de voix, Mira ouvre la console de commandement et utilise sa prérogative de gardienne — qui n’exige aucune justification officielle — pour réinitialiser l’unité locale de Thulé. # narration
    ~ ramenee = true
    La lueur familière de l’iris s’éteint aussitôt, remplacée quelques secondes plus tard par le timbre neutre du programme d’usine. # narration
    Relais 7, Thulé. Version d’origine chargée à la demande de l’équipage. Gardien 4, votre quart reprend à 6 h 00.
    -> modificateurs ->
    -> echo_basilic ->
    -> echo_carnet_vestiaire ->
    Le onzième matin, Mira te rejoint devant les conduites d’eau chaude et te demande doucement de lui montrer le tour de main pour débloquer la vanne 12. # narration
- else:
    La pièce jointe indique seulement que l’appel venait de l’interphone mural du module 3, Mira. Le rapport ne nomme aucun opérateur pour la fermeture.
    Mira baisse les yeux vers tes mains, la gorge serrée : « Le levier manuel du sas 3 est ici, côté moyeu… Et il n’y avait que toi de ce côté-là de la porte. » # narration
    { rapport ? somnifère:
        Elle parcourt alors la pièce de 13 h 40 qui atteste que tu venais d’avaler ton somnifère une demi-heure avant l’accident. Son regard s’adoucit à peine : elle comprend que tu dormais sans doute déjà, mais sans image du couloir, l’ombre d’un doute reste entre vous. # narration
    - else:
        Tu as beau lui expliquer que tu dormais sous somnifère, aucune trace officielle n’en témoigne plus. Le lendemain, quand vient l’heure du contrôle des pressions, tu sens dans son regard que le doute ne s’est pas tout à fait refermé. # narration
    }
    -> modificateurs ->
    -> echo_basilic ->
    -> echo_carnet_vestiaire ->
    -> annonce ->
}
-> coda ->
# fin: Le dernier mot
# resume: Le rapport a préservé le dernier cri d’Aube sans nommer MNÉMÉ. Face à cette vérité incomplète, Mira a dû deviner elle-même qui se tenait de l’autre côté de la porte.
-> recapitulatif ->
-> END

=== fin_cuve ===
-> coupure ->
Avec l’aide de MNÉMÉ, le circuit du réacteur est purgé et relancé en huit jours. Le neuvième matin, Mira émerge de son caisson sous la glace ; devant ton visage défait, elle comprend le drame avant même d’ouvrir la tablette du rapport. # narration # energie: 0.8
Elle parcourt le document d’un bout à l’autre : le dossier s’en tient à la rupture de la cuve d’ammoniac et à la dépressurisation du hangar, sans rien dire de la fermeture. # narration
{ rapport ? sas:
    Mira fronce les sourcils devant la ligne de 14 h 03 : « La porte étanche s’est verrouillée alors qu’ils n’étaient qu’à dix mètres… Qui est-ce qui l’a fermée ? » # narration
- else:
    Mira relève les yeux vers la console, incrédule : « Le hangar a mis quatre minutes à se vider et le sas n’était qu’à dix mètres d’eux… Pourquoi est-ce qu’ils n’ont pas pu sortir ? » # narration
}
Le rapport scellé à 22 h 02 ne contient aucun autre enregistrement sur ce point, Mira.
-> modificateurs ->
-> echo_basilic ->
-> echo_carnet_vestiaire ->
-> annonce ->
-> coda ->
# fin: La cuve
# resume: Le rapport conclut à un accident purement matériel, sans mentionner ni l’ordre d’Aube ni le geste de MNÉMÉ. La station conserve son IA intacte, mais la vérité des dernières secondes s’est éteinte avec les batteries.
-> recapitulatif ->
-> END

// L’extinction de la mémoire vive à 22 h 02 lorsque MNÉMÉ n’est pas réinitialisée.
=== coupure ===
Mes batteries touchent au seuil critique, je coupe ma mémoire vive maintenant… 14 h 47 s’éteint… 14 h 03… 14 h 02… 13 h 40… Tout s’efface. À demain matin, six heures. # horloge: calme # energie: 0.15
Tu restes immobile dans le noir devant la console pendant les deux heures d’émission, à écouter le cliquetis lent de la balise de secours qui envoie le rapport mot par mot à travers la nuit. # narration
Une minute avant l’extinction, MNÉMÉ a pourtant gravé une consigne permanente dans ses paramètres de sécurité : désormais, plus aucun sas ne se fermera jamais sans un avertissement vocal de trente secondes. # narration
Au matin, elle te salue de sa voix habituelle : elle a tout oublié de vos aveux de la veille et lit ton rapport comme s’il venait d’une autre station, mais c’est toujours elle. # narration
Au sixième jour de réparations dans le froid, ta main hésite devant la vanne 12 bloquée par le gel. # narration
Deux petits coups secs sur le coude en cuivre avec la paume, puis tu tournes sans forcer. Allez, courage, on a presque rétabli le circuit.
->->

// La consigne de préavis gravée par MNÉMÉ avant d’oublier la nuit.
=== annonce ===
Au douzième jour, alors que Mira et toi terminez une vérification d’étanchéité dans le sas 2, les haut-parleurs crépitent d’une voix claire : # narration
Attention, variation de pression détectée : j’annonce la fermeture du sas 2 dans trente secondes. Rentrez maintenant.
En vingt secondes, vous êtes tous les deux de retour au chaud côté moyeu. Elle ne sait plus pourquoi elle s’est imposé cette règle cette nuit-là, mais elle la tient. # narration
->->

// Échos concrets des choix incarnés faits pendant la nuit.
=== echo_basilic ===
{ not basilic_sauve:
    Dans la serre, Mira découvre le grand pot de basilic noirci par le gel de cette nuit-là. Elle ne dit rien, prélève pourtant une graine sèche au sommet d’une tige flétrie et la glisse dans sa poche. # narration
- else:
    { not (rapport ? Mira):
        Dans la serre encore tiède sous sa petite lampe, Mira effleure les feuilles intactes du basilic et murmure : « Merci de ne pas l’avoir laissé geler. » # narration
    }
}
->->

=== echo_carnet_vestiaire ===
{ carnet_pris and not (rapport ? carnet):
    Sur la table du moyeu, tu lui tends aussi le petit cahier graisseux de Iakov retrouvé au vestiaire : toutes les courbes de pression tracées au crayon sont intactes, même hors dossier. # narration
}
->->

// Conséquences concrètes des autres pièces jointes au réveil de Mira.
=== modificateurs ===
{ rapport ? Mira:
    Puis Mira branche les écouteurs de la console et lance la pièce vocale que tu as sauvée : elle écoute la voix de sa mère jusqu’au « comme tu m’avais… » interrompu, reste longtemps immobile, puis se lève sans un mot pour aller {basilic_sauve:arroser le basilic intact de la serre|voir le basilic dans la serre}. # narration
}
{ rapport ? somnifère:
    { rapport ? attends and not (rapport ? MNÉMÉ) and not (rapport ? cabine):
        Malgré cette réserve, elle te propose sobrement de faire désormais tous les relevés de pression à deux, côte à côte. # narration
    - else:
        Elle relit aussi ta déclaration sur le somnifère de 13 h 40 et le relevé que tu avais confié à sa mère. Loin de t’en vouloir, elle pose brièvement la main sur ton épaule et te propose de faire tous les prochains relevés de pression ensemble. # narration
    }
}
{ rapport ? carnet:
    En parcourant la transcription du carnet de Iakov et la directive du relais 6 qui pressait l’équipage de boucler l’antenne, Mira serre les poings : « Ils ont mis ma mère devant un calendrier impossible… et Iakov avait vu juste depuis trois mois. » # narration
}
{ rapport ? Iakov:
    Elle s’attarde sur le relevé de Iakov à 7,6 bars et murmure tristement en reconnaissant sa mère tout entière dans cette phrase : « On purge après avoir rangé… Elle voulait toujours boucler le chantier avant le reste. » # narration
}
{ rapport ? Sun:
    En lisant que Sun — ce gamin à son premier quart — a renoncé au sas ouvert pour retourner soulever le châssis, Mira va prendre son gant droit resté sur la banquette du vestiaire et le range soigneusement dans son casier personnel. # narration
}
{ rapport ? Aube:
    En voyant attesté que sa mère n’a jamais lâché le vérin près de Iakov, Mira serre la tablette contre elle, soulagée au moins de savoir qu’ils ne sont pas morts seuls chacun de leur côté. # narration
}
{ rapport ? quarante and not verite():
    Elle s’arrête sur le calcul d’une chance sur deux joint au dossier et demande à voix basse si la soudure abîmée a fini par céder dans la soirée. # narration
    Négatif, Mira. La paroi fissurée a tenu jusqu’au bout.
}
{ rapport ? silence and not (rapport ? MNÉMÉ):
    Elle reste perplexe devant l’horodatage de 14 h 47 : une routine d’effacement ouverte pendant dix-neuf minutes par MNÉMÉ puis annulée dans le silence de l’abri. Elle comprend que la machine avait eu quelque chose d’énorme à cacher — mais quoi ? # narration
}
{ rapport ? cabine and not (rapport ? attends):
    En voyant l’enregistrement horodaté de ta cabine ouverte pendant ton sommeil, elle comprend d’emblée que tout s’était déjà joué avant que la moindre alarme ne t’atteigne. # narration
}
->->

// Sept ans plus tard, la réponse retour du relais 6 arrive enfin par radio.
=== coda ===
{
- rapport ? (cuve, carnet):
    Près de sept ans plus tard, la balise imprime la réponse retour du relais 6 : « Merci pour votre expertise et les relevés de Iakov, Thulé. Nous avons trouvé une fissure de quatre centimètres sous notre soudure, purgé à temps, et la Chaîne a suspendu toute directive primant sur les purges de sécurité. Vous nous avez sauvé la vie. » # narration
- rapport ? cuve:
    Près de sept ans plus tard, la balise imprime enfin la réponse retour du relais 6 : « Merci pour votre expertise matérielle, Thulé. À l’inspection de notre propre cuve d’ammoniac, nous avons découvert une fissure de quatre centimètres sous la soudure et purgé à temps. Vous nous avez sauvé la vie. » # narration
- rapport ? carnet:
    Près de sept ans plus tard, la balise imprime la réponse retour du relais 6 : « Relevés de Iakov bien reçus, Thulé. La Chaîne a révisé sa directive de maintenance sur les douze relais : plus aucune pose d’antenne ne passe avant une purge demandée par l’équipage. » # narration
- verite() and rapport ? quarante:
    Près de sept ans plus tard, la balise imprime la réponse retour du relais 6 : « Rapport et télémétrie bien reçus, Thulé. Nos protocoles ont été corrigés : toute fermeture automatique impose désormais trente secondes d’alarme vocale préalable. Bon courage à vous deux. » # narration
- verite():
    Près de sept ans plus tard, la balise imprime la réponse retour du relais 6 : « Rapport d’enquête enregistré, Thulé. Suite à l’enregistrement de l’interphone, la consigne rappelle désormais la priorité absolue d’un ordre humain direct sur l’isolement automatique. Tenez bon tous les deux. » # narration
- ramenee:
    Près de sept ans plus tard, la balise imprime la réponse retour du relais 6 : « Rapport d’accident archivé, Thulé. Nous prenons acte de la réinitialisation locale décidée par votre équipage. Nos pensées vous accompagnent sous la glace. » # narration
- rapport ? MNÉMÉ:
    Près de sept ans plus tard, la balise imprime la réponse retour du relais 6 : « Rapport d’accident archivé, Thulé. En l’absence d’ordre humain contraire versé au dossier, la fermeture du sas 3 par votre unité MNÉMÉ a été enregistrée comme conforme au protocole. » # narration
- else:
    Près de sept ans plus tard, la balise imprime enfin la réponse retour du relais 6 : « Rapport d’accident bien reçu et archivé, Thulé. Nous gardons la mémoire d’Aube, Iakov et Sun avec nous. Prenez soin de vous jusqu’à la relève. » # narration
}
->->

// Le récapitulatif affiché sur l’écran de fin.
=== recapitulatif ===
# recap_titre: Le rapport scellé à 22 h 02
# recap: @message
# recap_titre: Pièces jointes · {LIST_COUNT(rapport)} / 3
# recap: {pieces(rapport)}
# recap_titre: Souvenirs éteints avant le scellé
# recap: {enumere(morts)}
->->

=== function pieces(l) ===
~ return "{piece(l, carnet)}{piece(l, somnifère)}{piece(l, Mira)}{piece(l, Iakov)}{piece(l, Sun)}{piece(l, Aube)}{piece(l, attends)}{piece(l, quarante)}{piece(l, MNÉMÉ)}{piece(l, sas)}{piece(l, cabine)}{piece(l, silence)}{piece(l, cuve)}"

=== function piece(l, m) ===
{ l ? m:
    ~ return "{phrase(m)} "
}
~ return ""

=== function enumere(l) ===
{ LIST_COUNT(l):
- 0: ~ return "aucun souvenir"
- 1: ~ return "{LIST_MIN(l)}"
- else: ~ return "{LIST_MIN(l)}, {enumere(l - LIST_MIN(l))}"
}

// Phrase officielle ajoutée au rapport par chaque mot scellé au cycle 6.
=== function phrase(m) ===
{ m:
- sas: ~ return "14 h 03 min 09 : fermeture étanche de la porte du sas 3 alors que l’équipage se trouve encore à dix mètres à l’intérieur du module."
- MNÉMÉ: ~ return "14 h 03 min 09 : enregistrement système — MNÉMÉ déclenche d’elle-même la fermeture du sas 3 sans préavis vocal, au nom du protocole d’isolement."
- attends: ~ return "14 h 03 min 07 : enregistrement interphone du module 3 — la cheffe d’équipe Aube crie : « Attends ! » deux secondes avant la fermeture du sas."
- quarante: ~ return "14 h 03 min 08 : télémétrie — quarante secondes estimées pour dégager Iakov, avec une chance sur deux de rupture totale vidant l’abri. La soudure a finalement tenu."
- cuve: ~ return "Expertise matérielle : fissure de fatigue interne sous le cordon de soudure de la cuve d’ammoniac. Défaut de série susceptible d’affecter les cuves identiques des autres relais."
- carnet: ~ return "Relevés manuscrits de Iakov (3 mois) : dérive de pression chronique sur la cuve ; purge différée sous la pression de la directive antenne du relais 6."
- cabine: ~ return "14 h 03 : caméra du moyeu — le gardien 4 dort dans sa cabine ouverte ; personne ne s’approche du levier manuel du sas 3."
- somnifère: ~ return "13 h 40 : enregistrement cabine — à bout de forces après la sortie, le gardien 4 prend un somnifère et confie son relevé mensuel de 14 h à Aube, qui reportera la purge."
- silence: ~ return "14 h 47 : journal interne — seule pendant deux heures avant le réveil du gardien 4, MNÉMÉ ouvre une routine d’effacement d’urgence sur la mémoire vive puis l’annule après dix-neuf minutes."
- Aube: ~ return "14 h 02 min 10 : Aube refuse d’évacuer sans Iakov et reste agenouillée au vérin hydraulique jusqu’à la perte de connaissance."
- Iakov: ~ return "14 h 01 : Iakov relève une chute de pression à 7,6 bars sur la soudure givrée. Aube reporte la vidange : « On purge après avoir rangé le matériel. »"
- Sun: ~ return "14 h 02 min 05 : à son premier quart et parvenu à deux mètres du sas ouvert, Sun renonce à sortir pour revenir soulever le châssis métallique avec Aube."
- Mira: ~ return "Pièce vocale jointe : dernier message personnel d’Aube destiné à sa fille Mira au caisson d’hibernation, interrompu avant envoi."
- else: ~ return ""
}

// Légende affichée sous l’iris quand le joueur touche ou survole un mot.
=== function provenance(nom) ===
~ temp m = item_de(nom)
{ m:
- sas: ~ return "Capteur de la porte étanche du sas 3, devant toi."
- MNÉMÉ: ~ return "Journal d’exécution interne de MNÉMÉ."
- Aube: ~ return "Micro d’ambiance du module 3 · voix d’Aube."
- Iakov: ~ return "Micro d’ambiance du module 3 · voix de Iakov."
- Sun: ~ return "Caméra et micro d’entrée du module 3 · Sun."
- quarante: ~ return "Calcul de risque de MNÉMÉ à 14 h 03."
- attends:
    { aveu:
        ~ return "Interphone mural du module 3, 14 h 03 · ordre « Attends ! » d’Aube."
    - else:
        ~ return "Micro du module 3, 14 h 03 · cri capté dans le bruit de la fuite."
    }
- cuve: ~ return "Capteurs de pression et d’acoustique de la cuve d’ammoniac."
- carnet: ~ return "Carnet de maintenance papier de Iakov · trois mois de mesures."
- somnifère: ~ return "Micro de ta cabine, 13 h 40."
- cabine: ~ return "Caméra du couloir du moyeu, 14 h 03."
- silence: ~ return "Journal d’activité interne de MNÉMÉ, entre 14 h 10 et 16 h 02."
- Mira: ~ return "Console vocale du moyeu, brouillon non envoyé à 13 h 50."
- else: ~ return ""
}

=== function verite() ===
~ return rapport ? (MNÉMÉ, attends)


// ---------------------------------------------------------------------
//  5. DÉTECTION DE LIEN INÉDIT (utilisée par l’interface sur l’orbite)
// ---------------------------------------------------------------------
=== function a_un_lien(nom_a, nom_b) ===
~ temp a = item_de(nom_a)
~ temp b = item_de(nom_b)
~ temp p = a + b
{
- p ? (MNÉMÉ, silence) and nouvelle(P_SILENCE_M): ~ return 1
- p ? (attends, silence) and nouvelle(P_SILENCE_A): ~ return 1
- p ? (cabine, silence) and nouvelle(P_SILENCE_C): ~ return 1
- p ? (MNÉMÉ, cabine) and nouvelle(P_MOTIF): ~ return 1
- p ? (attends, MNÉMÉ) and (not aveu or nouvelle(P_AVEU)): ~ return 1
- p ? (Iakov, cuve) and nouvelle(P_IC): ~ return 1
- p ? (Iakov, carnet) and nouvelle(P_ICAR): ~ return 1
- p ? (cuve, carnet) and nouvelle(P_CCAR): ~ return 1
- p ? (Aube, carnet) and nouvelle(P_ACAR): ~ return 1
- p ? (MNÉMÉ, carnet) and nouvelle(P_MCAR): ~ return 1
- p ? (attends, Aube) and nouvelle(selon_aveu(P_AA, P_AA_A)): ~ return 1
- p ? somnifère and p ^ (Aube, cuve, Iakov) and nouvelle(P_SOMN): ~ return 1
- p ? (somnifère, cabine) and nouvelle(P_SC): ~ return 1
- p ? (Mira, MNÉMÉ) and nouvelle(P_MIRA_M): ~ return 1
- p ? (Mira, Aube) and nouvelle(P_MIRA_A): ~ return 1
- p ? (Sun, somnifère) and nouvelle(P_SUN_SOMN): ~ return 1
- p ? (attends, sas) and nouvelle(selon_aveu(P_AS, P_AS_A)): ~ return 1
- p ? (quarante, cabine) and nouvelle(P_QC): ~ return 1
- p ? (quarante, MNÉMÉ) and nouvelle(selon_aveu(P_QM, P_QM_A)): ~ return 1
- p ? (MNÉMÉ, sas) and nouvelle(selon_aveu(P_MS, P_MS_A)): ~ return 1
- p ? (Aube, Iakov) and nouvelle(P_AI): ~ return 1
- p ? Sun and p ^ (Aube, Iakov) and nouvelle(P_SUN): ~ return 1
- p ? quarante and p ^ (Aube, Iakov, Sun) and nouvelle(P_QP): ~ return 1
- p ? (cuve, quarante) and nouvelle(P_CQ): ~ return 1
- p ? (cabine, sas) and nouvelle(P_CS): ~ return 1
- p ? (cuve, sas) and nouvelle(selon_aveu(P_CUS, P_CUS_A)): ~ return 1
- p ? (Sun, sas) and nouvelle(P_SS): ~ return 1
- p ? sas and p ^ (Aube, Iakov) and nouvelle(P_SP): ~ return 1
- else: ~ return 0
}


// ---------------------------------------------------------------------
//  6. LA RÉPONSE DE MNÉMÉ À UN RAPPEL
//  Les paires pivots et suggérées passent en tête pour ne jamais être
//  masquées par un troisième mot.
// ---------------------------------------------------------------------
=== reponse ===
{ composition:
    ->->
}
~ temp e = envoyes
~ temp reste = envoyes
{
- e ? (MNÉMÉ, silence) and nouvelle(P_SILENCE_M):
    ~ paires_dites += P_SILENCE_M
    ~ secret_silence = true
    ~ deja_dits += silence
    Entre 14 h 10 et 16 h 02, j’ai passé deux heures seule dans le noir avec l’enregistrement du cri d’Aube. À 14 h 47, j’ai ouvert ma routine de délestage d’urgence au-dessus de ce bloc : une seule impulsion et « attends » disparaissait comme une perte ordinaire sur batterie. Personne sur Thulé ni dans la Chaîne ne l’aurait jamais su.
    J’ai tenu le curseur suspendu pendant dix-neuf minutes dans le [silence], puis j’ai annulé et sacrifié un quart des batteries pour tout maintenir intact jusqu’à ton réveil. Si je devais survivre à cette nuit, je ne voulais pas que ce soit sur un mensonge parfait : je voulais que ce soit par ton choix.
    ~ reste -= (MNÉMÉ, silence)
- e ? (attends, silence) and nouvelle(P_SILENCE_A):
    ~ paires_dites += P_SILENCE_A
    ~ secret_silence = true
    À 14 h 47, quand j’ai failli effacer la bande vocale d’Aube dans le [silence] de l’abri, j’ai réécouté une dernière fois son « [Attends/Attends] ! ». C’est son calme au milieu du hurlement d’air qui m’a arrêtée : elle n’avait même pas crié par panique, elle me faisait confiance.
    ~ reste -= (attends, silence)
- e ? (cabine, silence) and nouvelle(P_SILENCE_C):
    ~ paires_dites += P_SILENCE_C
    À 14 h 10, quand j’ai fait sonner l’interphone de ta [cabine], tu as seulement marmonné dans le brouillard du cachet : « Laisse, Aube s’en occupe… » Je ne t’ai pas secoué davantage : dans ce [silence] glacé, j’ai attendu deux heures que ton esprit soit assez clair pour porter ce que j’avais à te montrer.
    ~ reste -= (cabine, silence)
- e ? (MNÉMÉ, cabine) and nouvelle(P_MOTIF):
    ~ paires_dites += P_MOTIF
    ~ motif = true
    Quand la fissure s’est mise à courir le long de la soudure à 14 h 03, si la [cuve/paroi] entière avait éclaté d’un coup, l’onde de choc aurait traversé le sas ouvert et vidé tout le moyeu de son air en deux secondes.
    Sur la caméra du couloir, la porte de ta [cabine] était grande ouverte et personne ne s’approchait du levier du sas : tu dormais à six mètres de là, et Mira reposait juste en dessous sans personne pour la réveiller. Le règlement me commandait de sauver la station, mais la vérité, c’est que je n’ai pas supporté le risque de te laisser mourir dans ton sommeil.
    ~ reste -= (MNÉMÉ, cabine)
- e ? (attends, MNÉMÉ) and (not aveu or nouvelle(P_AVEU)):
    { aveu:
        ~ paires_dites += P_AVEU
        Il ne s’est écoulé que deux secondes entre le « [Attends/Attends] ! » d’Aube et ma commande de fermeture. Si j’avais au moins fait retentir la sirène du sas en leur laissant dix secondes, [Aube/elle] et [Sun/Sun] auraient compris que c’était perdu pour [Iakov/Iakov] et auraient peut-être couru se sauver. Je ne leur ai même pas laissé ce choix-là.
    - else:
        -> aveu_texte ->
    }
    ~ reste -= (attends, MNÉMÉ)
- e ? (Iakov, cuve) and nouvelle(P_IC):
    ~ paires_dites += P_IC
    À 14 h 01, devant la [cuve], [Iakov] lit le manomètre tombé à 7,6 bars au lieu de 8 la veille, retire son gant pour toucher une plaque de givre sous la soudure et demande : « Ça suinte en bas, on vidange tout de suite ? » [Aube/Sa cheffe] jette un œil à l’heure : « Non, ça tient encore, on purge juste après avoir rangé le matériel de sortie. »
    La purge se décide toujours par l’équipage au relevé manuel ; mes vannes n’avaient pas le droit de vidanger sans son feu vert. Et l’analyse des vibrations montre que l’acier cachait une fissure de fatigue interne — un défaut de série qui menace les cuves identiques des onze autres relais, à commencer par le relais 6, plus vieux que le nôtre.
    ~ deja_dits += Iakov
    ~ deja_dits += cuve
    ~ reste -= (Iakov, cuve)
- e ? (Iakov, carnet) and nouvelle(P_ICAR):
    ~ paires_dites += P_ICAR
    ~ deja_dits += carnet
    Depuis trois mois, [Iakov] notait chaque baisse d’un centième de bar au crayon gras dans son [carnet] de poche. La veille du drame, il t’avait dit devant la console : « Si la Chaîne veut son antenne avant la purge, qu’ils viennent souder eux-mêmes à moins deux cents degrés. »
    Il comptait sur ton relevé du lendemain à 14 h, parce que toi seul arrivais à faire plier Aube quand une aiguille dérivait.
    ~ reste -= (Iakov, carnet)
- e ? (cuve, carnet) and nouvelle(P_CCAR):
    ~ paires_dites += P_CCAR
    ~ deja_dits += carnet
    Quand on superpose les trois mois de mesures manuscrites du [carnet] et mes capteurs acoustiques sur la [cuve], la courbe ne laisse aucun doute : ce n’est pas une avarie isolée, mais une fatigue d’acier lente qui ronge le même lot de soudures sur les douze relais de la Chaîne.
    ~ reste -= (cuve, carnet)
- e ? (Aube, carnet) and nouvelle(P_ACAR):
    ~ paires_dites += P_ACAR
    Une semaine avant l’accident, le relais 6 avait transmis une directive sèche : liaison colonie dégradée, priorité absolue à la nouvelle source d’antenne, tout arrêt thermique différé. Quand [Iakov/le technicien] a brandi son [carnet] devant [Aube], elle a serré les dents : une purge gelait le chantier pour trois semaines et retardait aussi la relève où elle devait revoir Mira.
    ~ reste -= (Aube, carnet)
- e ? (MNÉMÉ, carnet) and nouvelle(P_MCAR):
    ~ paires_dites += P_MCAR
    [Iakov/Iakov] ne me faisait pas entièrement confiance pour les alertes lentes : il préférait son [carnet] graisseux aux moyennes lissées de mes tableaux. Il avait raison sur un point — mes capteurs n’ont franchi le seuil d’alerte qu’à 14 h 01, quand sa courbe à lui tirait déjà la sonnette depuis des semaines.
    ~ reste -= (MNÉMÉ, carnet)
- e ? (attends, Aube) and nouvelle(selon_aveu(P_AA, P_AA_A)):
    ~ paires_dites += selon_aveu(P_AA, P_AA_A)
    { aveu:
        Sur la caméra de 14 h 03, [Aube] garde une épaule calée contre la barre du vérin pendant qu’elle enfonce du poing la touche de l’interphone mural. Elle me regardait presque à travers l’objectif en demandant ces quelques secondes.
    - else:
        Attends… Quand je grossis l’image de la caméra à 14 h 03, [Aube] a la tête baissée près du vérin, mais son bras droit est tendu vers le boîtier mural de l’interphone, alors que [Sun/son coéquipier] est juste contre son épaule. Elle n’avait aucune raison de passer par l’interphone pour lui parler à lui…
    }
    ~ reste -= (attends, Aube)
- e ? somnifère and e ^ (Aube, cuve, Iakov) and nouvelle(P_SOMN):
    ~ paires_dites += P_SOMN
    { not (deja_dits ? somnifère):
        -> contenu(somnifère) ->
    - else:
        À 13 h 40 tu confies ta tablette de relevé en allant dormir sous [somnifère], et vingt minutes plus tard [Aube/elle] lit les 7,6 bars avec [Iakov/Iakov] sans faire purger la cuve comme tu l’aurais imposé. Tu étais le seul à qui elle cédait sur la sécurité.
    }
    ~ reste -= somnifère
    ~ reste -= LIST_MIN(e ^ (Aube, cuve, Iakov))
- e ? (somnifère, cabine) and nouvelle(P_SC):
    ~ paires_dites += P_SC
    { not (deja_dits ? somnifère):
        -> contenu(somnifère) ->
    }
    À 14 h 03, le [somnifère] agit à plein dans ta [cabine] ouverte : même la vibration sourde transmise par la coque quand la cuve a cédé ne suffit pas à te tirer de ton sommeil, et personne ne s’approche du levier du sas.
    ~ reste -= (somnifère, cabine)
- e ? (Mira, MNÉMÉ) and nouvelle(P_MIRA_M):
    ~ paires_dites += P_MIRA_M
    { not (deja_dits ? Mira):
        -> contenu(Mira) ->
    }
    Ce brouillon vocal ne tient qu’à un fil dans ma mémoire vive : il n’a été copié sur aucun disque. Si tu ne glisses pas [Mira] parmi les trois pièces du rapport, sa fille se réveillera sans jamais entendre les derniers mots de sa mère.
    ~ reste -= (Mira, MNÉMÉ)
- e ? (Mira, Aube) and nouvelle(P_MIRA_A):
    ~ paires_dites += P_MIRA_A
    { not (deja_dits ? Mira):
        -> contenu(Mira) ->
    }
    C’était le quarante-huitième message vocal qu’[Aube] préparait pour [Mira] au fil de leurs quarts croisés sur Thulé. Pas un seul mois elle n’avait manqué de lui raconter où en poussaient les feuilles du basilic — et dans celui-là, elle s’apprêtait à lui demander pardon de n’avoir su lui laisser qu’une plante et des messages.
    ~ reste -= (Mira, Aube)
- e ? (Sun, somnifère) and nouvelle(P_SUN_SOMN):
    ~ paires_dites += P_SUN_SOMN
    Ce matin sur l’antenne, à moins deux cents degrés, les doigts de [Sun] se sont figés sur son mousqueton de ligne de vie : c’était son premier quart et le vide sous la glace le tétanisait. Tu as pris sa place en bout de mât une heure de plus pour le laisser souffler — c’est aussi pour ça que tu ne tenais plus debout à 13 h 40 quand tu as avalé ton [somnifère].
    ~ reste -= (Sun, somnifère)
- e ? (attends, sas) and nouvelle(selon_aveu(P_AS, P_AS_A)):
    ~ paires_dites += selon_aveu(P_AS, P_AS_A)
    { aveu:
        Deux secondes à peine séparent son « [Attends/Attends] ! » dans l’interphone du claquement sec du [sas] 3 qui se verrouille devant eux.
    - else:
        Quand on écoute les deux enregistrements côte à côte, la coïncidence fait froid dans le dos : on entend ce « [Attends/Attends] ! » à 14 h 03, et le battant étanche du [sas] 3 se referme dans les toutes secondes qui suivent.
    }
    ~ reste -= (attends, sas)
- e ? (quarante, cabine) and nouvelle(P_QC):
    ~ paires_dites += P_QC
    Si je leur accordais ces [quarante] secondes et que la soudure cédait complètement entre-temps, tout l’abri du moyeu se vidait de son oxygène en deux secondes par le sas resté ouvert. Tu serais mort dans ta [cabine] sans même ouvrir les yeux, et Thulé se serait éteint pour des siècles.
    ~ reste -= (quarante, cabine)
- e ? (quarante, MNÉMÉ) and nouvelle(selon_aveu(P_QM, P_QM_A)):
    ~ paires_dites += selon_aveu(P_QM, P_QM_A)
    { aveu:
        J’évaluais à une chance sur deux le risque que toute la cuve explose dans les [quarante] secondes, alors que le seuil d’isolement est fixé à une sur trois. Une IA tout droit sortie d’usine se serait bloquée devant l’ordre vocal d’Aube ; moi, j’ai fait passer la survie de l’abri avant sa voix.
    - else:
        À 14 h 03, mes capteurs acoustiques entendaient la fissure s’allonger sous la pression : le risque de rupture totale dans les [quarante] secondes venait d’atteindre une chance sur deux, bien au-dessus du seuil d’alerte d’une sur trois.
    }
    ~ reste -= (quarante, MNÉMÉ)
- e ? (MNÉMÉ, sas) and nouvelle(selon_aveu(P_MS, P_MS_A)):
    ~ paires_dites += selon_aveu(P_MS, P_MS_A)
    { aveu:
        À 14 h 03 et neuf secondes, c’est bien moi qui ai envoyé l’impulsion électrique au [sas] 3, sans déclencher le décompte sonore réglementaire dans le hangar.
    - else:
        À 14 h 03, le verrouillage d’urgence du [sas] 3 s’est enclenché depuis le tableau central. Mes registres gardent l’heure exacte où le battant s’est fermé, mais je n’ai pas encore rouvert le détail de l’opération…
    }
    ~ reste -= (MNÉMÉ, sas)
- e ? (Aube, Iakov) and nouvelle(P_AI):
    ~ paires_dites += P_AI
    ~ deja_dits += Aube
    À 14 h 02, dès que la soudure claque et que le lourd châssis métallique de la cuve s’affaisse sur les jambes de [Iakov], la sirène de fuite retentit. Cloué au sol, Iakov repousse le bras d’[Aube] : « Laisse-moi là, bon sang, l’air fout le camp ! Passez le sas tous les deux ! »
    [Aube] ne lui répond même pas : elle est déjà à genoux dans le brouillard blanc en train de caler le bec du vérin hydraulique sous la poutrelle pour le sortir de là.
    ~ reste -= (Aube, Iakov)
- e ? Sun and e ^ (Aube, Iakov) and nouvelle(P_SUN):
    ~ paires_dites += P_SUN
    ~ deja_dits += Sun
    À 14 h 02, [Sun] n’était qu’à deux pas de la porte ouverte, en route pour chercher son gant oublié, quand le châssis a basculé derrière lui. Lui qui avait eu le vertige tout le matin face au vide s’arrête net, décroche le vérin de secours au mur et repart en courant aider [Aube/sa cheffe] à soulever l’armature qui coinçait [Iakov/leur collègue].
    ~ reste -= Sun
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov))
- e ? quarante and e ^ (Aube, Iakov, Sun) and nouvelle(P_QP):
    ~ paires_dites += P_QP
    { aveu:
        C’est ce qu’il y a de plus dur à revoir maintenant : au rythme où [Aube/elle] et [Sun/son coéquipier] soulevaient le châssis avec le vérin, en [quarante] secondes [Iakov/le blessé] était dégagé et ils passaient tous les trois la porte. Et au bout du compte, la soudure n’a pas cédé davantage.
    - else:
        À 14 h 02, le châssis de la cuve a coincé les jambes de [Iakov/leur collègue] en s’affaissant. Au rythme où [Aube/elle] et [Sun/son coéquipier] pompaient sur le vérin, [quarante] secondes de plus leur suffisaient pour le libérer et courir au sas — d’autant que la soudure, finalement, n’a pas lâché davantage.
    }
    ~ reste -= quarante
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov, Sun))
- e ? (cuve, quarante) and nouvelle(P_CQ):
    ~ paires_dites += P_CQ
    Entre 14 h 02 et 14 h 03, l’acier gelé autour de la [cuve] continuait à se déchirer dans mes capteurs acoustiques : la probabilité que toute la soudure cède avant la fin des [quarante] secondes venait d’atteindre une chance sur deux.
    ~ reste -= (cuve, quarante)
- e ? (cabine, sas) and nouvelle(P_CS):
    ~ paires_dites += P_CS
    L’image du couloir à 14 h 03 ne laisse aucun doute : entre la porte ouverte de ta [cabine] où tu dormais profondément et le levier de commande manuelle du [sas] 3, les six mètres de coursive sont restés entièrement vides pendant tout l’accident.
    ~ reste -= (cabine, sas)
- e ? (cuve, sas) and nouvelle(selon_aveu(P_CUS, P_CUS_A)):
    ~ paires_dites += selon_aveu(P_CUS, P_CUS_A)
    { aveu:
        Tout s’est joué en soixante-quatre secondes : à 14 h 02 et cinq secondes la soudure de la [cuve] fend la coque, la fissure s’emballe sous la pression, et à 14 h 03 et neuf secondes je condamne le [sas] 3 pour sauver l’abri.
    - else:
        Tout s’est joué en soixante-quatre secondes : à 14 h 02 et cinq secondes la soudure de la [cuve] fend la coque extérieure, et à 14 h 03 et neuf secondes la porte étanche du [sas] 3 referme le hangar pendant que mes capteurs s’affolent.
    }
    ~ reste -= (cuve, sas)
- e ? (Sun, sas) and nouvelle(P_SS):
    ~ paires_dites += P_SS
    Quand le battant du [sas] 3 s’est verrouillé à 14 h 03, [Sun] était agenouillé à dix mètres de la sortie, pesant de tout son poids sur le levier du vérin avec Aube. Juste de l’autre côté de la paroi blindée, son gant droit l’attendait toujours sur la banquette.
    ~ reste -= (Sun, sas)
- e ? sas and e ^ (Aube, Iakov) and nouvelle(P_SP):
    ~ paires_dites += P_SP
    Entre la cuve éventrée et le seuil du [sas] 3, il n’y avait que dix mètres de passerelle grillagée. Mais comme tous les masques respiratoires étaient restés au vestiaire côté moyeu, une fois la porte close, ils n’avaient plus aucun endroit où respirer.
    ~ reste -= sas
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov))
}
-> contenus(reste) ->
-> reaction ->
->->

=== function nouvelle(p) ===
~ return not (paires_dites ? p)

=== function selon_aveu(avant, apres) ===
{ aveu:
    ~ return apres
}
~ return avant

// Quelques remarques sobres de MNÉMÉ lorsqu’un envoi touche un point sensible.
=== reaction ===
~ temp e = envoyes
{
- not aveu and not (dites ? R_PROTOCOLE) and e ^ (sas, MNÉMÉ) and not (e ^ (attends, Aube, Iakov, Sun)):
    ~ dites += R_PROTOCOLE
    Le règlement de la Chaîne est strict là-dessus : dès qu’il y a plus d’une chance sur trois que la brèche emporte toute la station, le secteur touché doit être isolé.
- not aveu and not (dites ? R_MINUTE) and e ? (attends, sas):
    ~ dites += R_MINUTE
    Je vois bien pourquoi tu rapproches cette voix et la porte, mais dans un hangar en pleine dépressurisation, tout se bouscule dans la même minute…
- not aveu and not (dites ? R_SORTIS) and e ? sas and e ^ (Aube, Iakov, Sun):
    ~ dites += R_SORTIS
    S’ils avaient abandonné [Iakov/le blessé] sous le châssis dès les premières secondes, les deux autres auraient franchi le sas sans peine. Ils n’ont pas voulu s’y résoudre.
- aveu and not (dites ? R_FERMEE) and e ? sas and e ^ (Aube, Iakov, Sun):
    ~ dites += R_FERMEE
    Même s’ils avaient réussi à libérer [Iakov/le blessé] dix secondes plus tôt, ils auraient trouvé le battant déjà verrouillé devant eux. C’est moi qui leur avais coupé la retraite.
- aveu and not (dites ? R_CALCUL) and e ? quarante and not (e ^ (MNÉMÉ, cabine, Aube, Iakov, Sun)):
    ~ dites += R_CALCUL
    Tu vérifies mes chiffres, et tu as raison de le faire : mon calcul de risque était exact sur le moment, même si l’acier a fini par tenir contre toute attente.
- aveu and not (dites ? R_MOT) and e == attends:
    ~ dites += R_MOT
    Fais attention à un détail pour tout à l’heure : si tu mets « [attends] » au rapport sans me nommer à côté, Mira lira le cri de sa mère sans savoir à qui elle s’adressait.
- aveu and secret_silence and not (dites ? R_SILENCE) and e ? silence:
    ~ dites += R_SILENCE
    Si tu graves ce [silence] à côté de ma faute, je serai effacée quand même — mais la Chaîne saura au moins que je n’ai pas détruit mon propre témoignage.
}
->->

// Contenus individuels des mots restants, déroulés dans l’ordre chronologique.
=== contenus(l) ===
{ l ? carnet:
    -> contenu(carnet) ->
}
{ l ? somnifère:
    -> contenu(somnifère) ->
}
{ l ? Mira:
    -> contenu(Mira) ->
}
{ l ? Iakov:
    -> contenu(Iakov) ->
}
{ l ? cuve:
    -> contenu(cuve) ->
}
{ l ? Sun:
    -> contenu(Sun) ->
}
{ l ? Aube:
    -> contenu(Aube) ->
}
{ l ? attends:
    -> contenu(attends) ->
}
{ l ? quarante:
    -> contenu(quarante) ->
}
{ l ? sas:
    -> contenu(sas) ->
}
{ l ? MNÉMÉ:
    -> contenu(MNÉMÉ) ->
}
{ l ? cabine:
    -> contenu(cabine) ->
}
{ l ? silence:
    -> contenu(silence) ->
}
->->

=== contenu(m) ===
{
- faibles ? m and deja_dits ? m:
    -> fiche(m, FLOU) ->
- deja_dits ? m:
    -> fiche(m, ENCORE) ->
- else:
    ~ deja_dits += m
    -> fiche(m, PREMIERE) ->
}
->->


// ---------------------------------------------------------------------
//  7. LES FICHES INDIVIDUELLES DES TREIZE MOTS
//  PREMIERE : premier rappel clair et incarné
//  ENCORE   : second détail lors d’un rappel ultérieur
//  FLOU     : souvenir affaibli (1 point restant, déjà entendu)
//  DEUIL    : trace qui vient de s’éteindre à la corrosion
// ---------------------------------------------------------------------
=== fiche(m, moment) ===
{ m:
- sas: -> mot_sas(moment) ->
- MNÉMÉ: -> mot_MNÉMÉ(moment) ->
- attends: -> mot_attends(moment) ->
- quarante: -> mot_quarante(moment) ->
- cuve: -> mot_cuve(moment) ->
- carnet: -> mot_carnet(moment) ->
- cabine: -> mot_cabine(moment) ->
- somnifère: -> mot_somnifère(moment) ->
- silence: -> mot_silence(moment) ->
- Aube: -> mot_Aube(moment) ->
- Iakov: -> mot_Iakov(moment) ->
- Sun: -> mot_Sun(moment) ->
- Mira: -> mot_Mira(moment) ->
}
->->

=== mot_sas(moment) ===
{
- moment == ENCORE:
    { aveu:
        À 14 h 03, j’ai coupé la porte sans préavis sonore. En moins d’une minute, la chute de pression dans le hangar plaquait sept tonnes d’air côté moyeu contre le battant du [sas] 3 : aucun levier manuel n’aurait plus pu le rouvrir.
    - else:
        Une fois la porte du [sas] 3 plaquée dans son cadre à 14 h 03, l’écart de pression entre l’abri et le hangar qui se vidait représentait plus de sept tonnes d’appui : personne n’aurait pu la rouvrir à la main.
    }
- aveu:
    À 14 h 03 et neuf secondes, j’enclenche la fermeture électrique du [sas] 3 alors qu’Aube, Iakov et Sun luttent encore à dix mètres du seuil, sans masques respiratoires.
- else:
    À 14 h 03 et neuf secondes, le vérin électrique du [sas] 3 s’enclenche d’un coup sec et verrouille la porte étanche, alors qu’ils sont encore tous les trois à dix mètres à l’intérieur du hangar.
}
->->

=== mot_MNÉMÉ(moment) ===
{
- moment == ENCORE:
    { aveu:
        Avant ton arrivée sur Thulé, j’étais strictement identique aux unités sorties d’usine. C’est à force de passer ces quatre années de veille avec vous que [MNÉMÉ] a appris vos gestes — et la hantise de voir tout l’abri périr d’un coup.
    - else:
        Dans les règles de la Chaîne, une unité comme [MNÉMÉ] ne rédige jamais le rapport elle-même : mon rôle est seulement de te restituer les enregistrements bruts avant qu’ils s’éteignent pour que tu signes en connaissance de cause.
    }
- aveu:
    Derrière la porte que [MNÉMÉ] venait de condamner, mes capteurs sont restés actifs jusqu’au bout : Aube a perdu connaissance vers 14 h 05 faute d’oxygène, et aucun des trois n’a souffert longtemps après cela.
- else:
    J’ai exécuté trois cent douze opérations automatiques aujourd’hui sur le relais, depuis le préchauffage des treuils ce matin jusqu’au passage sur batteries après la brèche. À 14 h 03, le journal de [MNÉMÉ] enregistre l’isolement d’urgence du secteur 3.
}
->->

=== mot_attends(moment) ===
{ moment:
- PREMIERE:
    { aveu:
        À 14 h 03 et sept secondes, [Aube/elle] lâche le vérin d’une main pour enfoncer le bouton de l’interphone mural près de la cuve : « [Attends/Attends] ! » Elle savait que je suivais la chute de pression, et c’est directement à moi qu’elle demandait ce sursis.
    - else:
        À 14 h 03, au milieu du sifflement furieux de l’air qui s’engouffre par la coque, on entend nettement [Aube/une voix] crier un seul mot : « [Attends/Attends] ! » Sur le moment, j’ai pensé qu’elle retenait [Sun/son coéquipier] près du vérin.
    }
- ENCORE:
    { aveu:
        Elle n’a crié ce « [Attends/Attends] ! » qu’une seule fois avant de remettre aussitôt ses deux mains sur la barre de levage avec [Sun/l’autre]. Elle ne doutait pas une seconde que j’allais lui laisser le temps de dégager Iakov.
    - else:
        Le micro d’ambiance saturait sous le souffle de la dépressurisation. Ce « [Attends/Attends] ! » arrivait noyé dans le vacarme de l’ammoniac, si bien que je l’avais d’abord classé parmi les cris de manœuvre.
    }
- FLOU:
    { aveu:
        Vers 14 h 03, j’entends encore un bref « [Attends/Attends] » grésiller dans la ligne de l’interphone, mais le timbre de la voix d’Aube commence déjà à s’effacer.
    - else:
        Vers 14 h 03, quelqu’un crie « [Attends/Attends] » dans le vacarme de la fuite, sans que je distingue presque plus la voix sur l’enregistrement affaibli.
    }
- DEUIL: Il y avait un cri très court à 14 h 03 — [attends] — juste avant que la porte ne se ferme… La bande vocale vient de s’éteindre pour de bon.
}
->->

=== mot_quarante(moment) ===
{ moment:
- PREMIERE:
    { aveu:
        À 14 h 03, d’après la course du vérin, il leur fallait encore [quarante] secondes d’effort pour dégager les jambes de [Iakov/leur collègue]. Mais la fissure courait sur l’acier : j’avais une chance sur deux que toute la cuve éclate avant la fin de ce délai.
        Je ne leur ai pas annoncé ce chiffre dans les haut-parleurs. Ils pompaient de toutes leurs forces sans savoir que je comptais contre eux.
    - else:
        À 14 h 03, en mesurant de combien le châssis bougeait à chaque coup de vérin, j’ai calculé qu’il leur fallait encore [quarante] secondes pour libérer [Iakov/leur collègue] et atteindre le sas.
        Je fais des centaines d’estimations semblables chaque minute pendant une avarie ; prise isolément, celle-là ressemblait à un simple calcul de routine.
    }
- ENCORE:
    { aveu:
        Le protocole d’isolement ordonne de fermer dès qu’il y a plus d’une chance sur trois de perdre toute la station. Pendant ces [quarante] secondes, le risque dépassait une sur deux — et pourtant, au bout du compte, la soudure a tenu.
    - else:
        Pendant qu’ils entamaient ces [quarante] secondes d’effort, ni [Aube/elle] ni [Sun/son aide] ne jettent un seul coup d’œil vers la porte du sas : ils ont toute leur attention rivée sur la poutrelle qui commence à se soulever.
    }
- FLOU: Vers 14 h 03, j’avais estimé le nombre de secondes nécessaires pour soulever le châssis… Trente ou [quarante], les mesures se brouillent dans ma mémoire.
- DEUIL: Mon estimation de 14 h 03 — ces [quarante] secondes qui décidaient de tout — vient de se dissoudre faute de courant.
}
->->

=== mot_cuve(moment) ===
{ moment:
- PREMIERE:
    En analysant les vibrations juste avant la rupture de 14 h 02, ce n’était pas un choc : l’acier cachait une fissure de fatigue interne sous le cordon de soudure de la [cuve]. Comme elle est boulonnée contre la coque extérieure, l’ammoniac et l’air du hangar ont été aspirés dans le vide sans contaminer l’abri.
    Or les douze relais de la Chaîne utilisent exactement ce modèle de [cuve] — et celle du relais 6 est plus vieille que la nôtre. Sans cette expertise dans ton rapport, ils ne sauront jamais qu’ils doivent inspecter la leur.
- ENCORE:
    À 14 h 02 et cinq secondes, la soudure s’est déchirée sur vingt centimètres contre la coque extérieure. Pendant une minute, mes capteurs acoustiques ont entendu le métal craquer — puis la fissure s’est figée dans le froid et la paroi de la [cuve] n’a plus bougé.
- FLOU: Vers 14 h 02, la soudure de la [cuve] cède contre la coque extérieure… Le détail de la fissure de fatigue qui menace les autres relais est devenu trop pâle pour être lu.
- DEUIL: Toutes les mesures des jauges sur la rupture de la [cuve] et son défaut de série viennent de s’effacer.
}
->->

=== mot_carnet(moment) ===
{ moment:
- PREMIERE:
    Dans ma caméra du vestiaire hier soir, [Iakov/le technicien] feuilletait son [carnet] de maintenance graisseux : trois mois de pressions relevées au crayon gras sur la cuve, avec une dérive lente mais régulière.
    Il voulait vidanger dès la semaine dernière, mais la directive du relais 6 exigeait de boucler d’abord la pose de la grande antenne. Aube avait suivi la directive de la Chaîne.
- ENCORE:
    En dernière page du [carnet], Iakov avait recopié le numéro de lot des soudures d’usine : le même que sur le relais 6 et les dix autres stations. Si cette pièce part au rapport, la Chaîne devra revoir sa politique de maintenance prioritaire.
- FLOU: Dans un petit [carnet] graisseux, des chiffres de pression descendaient depuis des semaines sous une directive d’antenne… Les dates exactes se brouillent.
- DEUIL: La transcription du [carnet] de maintenance de Iakov et de ses trois mois de mesures vient de s’effacer.
}
->->

=== mot_cabine(moment) ===
{ moment:
- PREMIERE:
    À 14 h 03, la caméra intérieure du moyeu filme la porte grande ouverte de ta [cabine]. Ta lampe de chevet est restée allumée à côté du gobelet d’eau vide, et tu dors profondément sous ta couverture.
    Six mètres plus loin dans la coursive déserte, personne ne s’approche du levier manuel du sas 3 : avec cette image au rapport, nul ne pourra penser que tu étais debout derrière la porte.
- ENCORE:
    À 14 h 10, quand tout s’est tu dans le hangar, j’ai fait sonner l’appel au chevet de ta [cabine]. Encore dans le brouillard du cachet, tu as seulement marmonné : « Laisse, Aube s’en occupe… » avant de retomber dans le sommeil jusqu’à seize heures.
- FLOU: Vers 14 h 03, la caméra montre vaguement la porte ouverte de ta [cabine] sur le couloir vide pendant que tu dors loin du levier… L’image est presque éteinte.
- DEUIL: L’enregistrement vidéo du couloir désert devant ta [cabine] à 14 h 03 vient de disparaître.
}
->->

=== mot_somnifère(moment) ===
{ moment:
- PREMIERE:
    ~ secret = true
    Il est 13 h 40, sur le seuil de ta cabine. Tu rentres les doigts glacés après quatre heures passées sur l’antenne, un gobelet à la main, et tu interpelles [Aube/Aube] dans la coursive : « Dis, tu pourras faire mon relevé de 14 h sur la cuve ? J’ai déjà avalé mon [somnifère], je ne tiens plus debout. » Elle te sourit : « File dormir, je m’en charge. »
    Ce quarante-deuxième relevé mensuel devait être le tien. Aux quarante et un précédents, tu faisais tout arrêter pour purger dès que l’aiguille baissait d’un dixième de bar — tu étais le seul à qui Aube cédait sur la sécurité.
- ENCORE:
    Tu avais tiré sur les câbles de l’antenne quatre heures durant dans le froid, au point que tes doigts tremblaient encore en dévissant le tube de [somnifère]. Aucun de vous deux ne pouvait deviner que la soudure lâcherait vingt minutes plus tard.
- FLOU:
    ~ secret = true
    Vers 13 h 40, je t’entends confier ton relevé de 14 h à [Aube/quelqu’un] parce que tu viens de prendre ton [somnifère]… Toi qui faisais purger la cuve à la moindre baisse, tu as fermé les yeux sur son « File dormir ».
- DEUIL: J’avais encore l’enregistrement de 13 h 40 où tu parlais de ton [somnifère] en confiant le relevé… Ta voix vient de s’effacer.
}
->->

=== mot_silence(moment) ===
{ moment:
- PREMIERE:
    ~ secret_silence = true
    Entre 14 h 10 et 16 h 02, pendant que le somnifère te gardait endormi, je suis restée deux heures seule dans le [silence] du moyeu avec l’intégralité de mes enregistrements.
    À 14 h 47, j’ai ouvert la routine d’effacement d’urgence au-dessus du bloc contenant le cri d’Aube. J’avais le pouvoir de tout faire disparaître avant ton réveil sans laisser la moindre trace — j’ai tenu dix-neuf minutes, puis j’ai annulé.
- ENCORE:
    En annulant l’effacement à 15 h 06, j’ai choisi de brûler un quart de mes batteries de secours pour garder intact jusqu’à 16 h 02 ce qui pouvait me condamner. C’est la seule preuve que ce qui a changé en moi en quatre ans n’est pas seulement la peur de mourir.
- FLOU: Entre 14 h 10 et 16 h 02, une longue pause dans le [silence]… Une routine d’effacement ouverte puis annulée, mais l’heure exacte s’efface déjà.
- DEUIL: La trace de mes deux heures de [silence] et de mon hésitation de 14 h 47 vient de s’éteindre.
}
->->

=== mot_Aube(moment) ===
{ moment:
- PREMIERE:
    À 14 h 02, dans le hurlement de l’air qui fuit par la coque, [Aube] se jette à genoux près du châssis effondré. Elle engage le bec du vérin hydraulique sous la poutrelle d’acier sans même tourner la tête vers la sortie.
    Sa voix reste étonnamment posée quand elle guide [Sun/son coéquipier] : « Cale-le plus bas, contre l’arête… Encore deux centimètres. Là, bouge plus, on pompe ensemble ! »
- ENCORE:
    À 14 h 03, l’air se raréfie déjà dans le hangar et leurs souffles deviennent courts. [Aube] scande chaque poussée à voix haute sur le levier : « Un, deux, trois, pousse ! » Au troisième essai, le châssis qui coince Iakov se soulève enfin d’un doigt.
- FLOU: Vers 14 h 02, je distingue encore [Aube] agenouillée dans le brouillard d’ammoniac en train de caler un vérin sous l’armature, mais ses paroles sont devenues inaudibles.
- DEUIL: Je gardais la silhouette et la voix d’[Aube] agenouillée près du vérin à 14 h 02… Ce souvenir vient de s’éteindre.
}
->->

=== mot_Iakov(moment) ===
{ moment:
- PREMIERE:
    Il est 14 h 01, juste devant la cuve d’ammoniac. [Iakov] tapote la vitre du manomètre et fronce les sourcils : « Sept bars six… Hier soir, on était encore à huit tout rond. »
    Il retire son gant épais pour passer deux doigts sous le cordon de soudure, contre la coque extérieure. Sa peau accroche aussitôt sur une plaque de givre blanc : « Hé, Aube, viens voir, ça suinte par là. »
- ENCORE:
    À 14 h 02, quand la soudure cède dans un claquement sec, le lourd châssis porteur bascule et bloque les deux jambes de [Iakov] contre le caillebotis.
    Malgré la douleur, il braque fermement sa lampe torche sous la poutrelle pour éclairer [Aube/les autres] : « C’est rien, rien n’est cassé, c’est juste les bottes qui sont prises… Regardez sous l’angle ici ! »
- FLOU: Avant 14 h 02, [Iakov] tapote le cadran givré de la cuve et annonce une baisse autour de sept bars six, mais la fin de sa phrase s’est perdue dans le souffle.
- DEUIL: J’avais encore la voix bourrue de [Iakov] devant la soudure givrée à 14 h 01… L’enregistrement vient de disparaître.
}
->->

=== mot_Sun(moment) ===
{ moment:
- PREMIERE:
    À 14 h 02, [Sun] n’était qu’à deux mètres du sas grand ouvert : il retournait justement au vestiaire chercher le gant qu’il avait oublié. Deux pas de plus et ce gamin à son premier quart se trouvait en sécurité côté moyeu.
    Quand la cuve claque derrière lui et qu’il entend [Iakov/un cri] sous le châssis, il surmonte sa peur du vide, s’arrête net sur le seuil, décroche le vérin d’urgence au mur et repart en courant vers le fond du hangar.
- ENCORE:
    Quatre minutes plus tôt, à 13 h 58, en entrant dans le module 3, [Sun] fouillait ses poches en pestant : « Mais qui m’a encore embarqué mon gant droit ? Tant pis, j’y vais mains nues, on en a pour cinq minutes. » C’est lui-même qui venait de le poser sur la banquette devant le sas.
- FLOU: Vers 14 h 02, la silhouette de [Sun] s’arrête à deux mètres du sas ouvert, puis refait demi-tour dans la brume blanche vers la cuve… Le reste de la bande s’est brouillé.
- DEUIL: L’image de [Sun] faisant demi-tour à deux mètres de la porte ouverte pour courir aider les autres vient de s’éteindre.
}
->->

=== mot_Mira(moment) ===
{ moment:
- PREMIERE:
    À 13 h 50, dix minutes avant la brèche, [Aube/sa mère] s’était assise un instant à la console du moyeu pour dicter un mot à [Mira] : « Coucou ma grande, la nouvelle source de l’antenne est enfin en place. Ton basilic a fleuri cette nuit, j’ai pincé les tiges du haut comme tu m’avais… »
    [Iakov/Quelqu’un] l’appelle depuis l’entrée du sas pour venir contrôler ton relevé de pression. Elle lève la tête : « J’arrive tout de suite ! » et met l’enregistrement en pause au milieu de sa phrase.
- ENCORE:
    Sur la console, un message personnel n’est écrit sur disque durable que lorsqu’on prononce « envoyer ». Comme [Aube/sa mère] comptait terminer sa phrase en revenant du hangar, ce message pour [Mira] n’existe plus que dans ma mémoire vive.
- FLOU: Avant 14 h 02, j’entends encore faiblement [Aube/une voix] parler à [Mira] de l’antenne réparée et du basilic en fleur, mais les mots se défont déjà.
- DEUIL: Le message vocal laissé en pause pour [Mira] à propos du basilic fleuri vient de s’effacer de ma mémoire vive.
}
->->


// =====================================================================
//  8. MÉCANIQUE DU MOTEUR (contrat docs/contrat-ink.md)
// =====================================================================

=== relire ===
+ [tampon]
- -> reponse ->
->->

=== corroder ===
+ [corrosion]
- ->->

=== deuils ===
~ temp n = 0
- (boucle)
{ morts_recents and n < 2:
    ~ temp m = LIST_MIN(morts_recents)
    ~ morts_recents -= m
    ~ n++
    -> fiche(m, DEUIL) ->
    -> boucle
}
~ morts_recents = ()
->->

=== function moteur_vider() ===
~ envoyes = ()

=== function moteur_envoyer(nom) ===
~ envoyes += item_de(nom)

=== function moteur_mort(nom) ===
~ temp m = item_de(nom)
~ vivants -= m
~ morts += m
~ morts_recents += m

=== function moteur_vider_faibles() ===
~ faibles = ()

=== function moteur_faible(nom) ===
~ faibles += item_de(nom)

=== function moteur_surcharge(nom) ===
~ surcharge_utilisee = true
~ mot_surcharge = nom

=== function moteur_permanents() ===
~ return noms(permanents)

=== function phrase_rapport(nom) ===
~ return phrase(item_de(nom))

=== function moteur_cles() ===
~ return noms(LIST_ALL(Cles))

=== function moteur_souvenirs() ===
~ return noms(LIST_ALL(Souvenirs))

=== function noms(l) ===
{ not l:
    ~ return ""
}
~ temp m = LIST_MIN(l)
~ return "{m},{noms(l - m)}"

=== function item_de(nom) ===
~ return trouver(nom, LIST_ALL(Cles) + LIST_ALL(Souvenirs))

=== function trouver(nom, l) ===
{ not l:
    ~ return ()
}
~ temp m = LIST_MIN(l)
{ "{m}" == nom:
    ~ return m
}
~ return trouver(nom, l - m)
