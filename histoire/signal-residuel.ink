// =====================================================================
//  SIGNAL RÉSIDUEL — l’histoire : « Le témoin »
//  Ce fichier contient tout le texte du jeu : lexique (13 secteurs),
//  rapport officiel structuré, ouverture, six cycles, choix incarnés,
//  archives rejouées, paires, réponses de MNÉMÉ et cinq fins.
//  Bible : bible.md · Contrat : docs/contrat-ink.md.
//
//  Aide-mémoire (guide complet : docs/03-guide-edition-texte.md)
//    Ligne simple        = réplique de MNÉMÉ (badge vert « MNÉMÉ »)
//    # narration         = action / décor extérieur (italique à filet discret)
//    # archive: source   = extrait direct d’enregistrement (micro, caméra, journal)
//    # voix: Nom         = parole directe d’un personnage humain (ex. Mira)
//    # usine             = version d’usine froide et impersonnelle
//    # radio: source     = transmission de la balise radio
//    [Aube]              = référence à un secteur mémoire (menthe actif, rose barré délesté)
//    [Aube/autre]        = si le secteur est délesté, affiche « autre » en rose
//    # plan: f.jpg       = tableau de l’ouverture plein écran (avec # cadre: et # surtitre:)
//    # souvenir: mot     = affiche nettement ce secteur dans l’iris (« aucun » pour vider l’iris)
//    # ajoute: a, b      = ces secteurs mémoire s’ouvrent autour de l’iris
//    # relu: a, b        = ces secteurs remontent en mémoire prioritaire
//    # gain_surcharge: 1 = ajoute une impulsion au condensateur de secours
//    # consigne: …       = consigne affichée sous la parole pour la prochaine consultation
//    # decode: N         = la ligne de contenu N du rapport (message_terrien) se compile
//    # horloge: 17:04    = heure affichée (pic = 22 h 02, calme = après la coupure)
//    # energie: 0.7      = lumière de l’anneau et du décor, de 1 à 0
//    # fin: / # resume:  = écran final ; # recap_titre: et # recap: = blocs finaux
// =====================================================================


// ---------------------------------------------------------------------
//  0. L’HABILLAGE
//  Ces tags doivent rester tout en haut du fichier, avant le premier
//  texte. Ils donnent les libellés fixes de l’interface.
// ---------------------------------------------------------------------
# titre: Signal Résiduel
# decor: glace
# lieu: La Ligne · Relais 7 · Thulé
# bandeau: Rapport d’incident R7-1402 · scellé à 22 h 02
# horloge_avant: Extinction à 22:02 · il est
# horloge_pic: 22:02 · coupure
# horloge_calme: Mémoire vive éteinte
# horloge_debut: 16:02
# horloge_fin: 22:02
# orateur_defaut: MNÉMÉ
# deleste: Secteur mémoire délesté
# delestes: Secteurs mémoire délestés
# pitch: Relais radio creusé dans un bloc de glace errant, sur la Ligne entre le Système solaire et la colonie. Deux heures après un accident dans le hangar, tes trois coéquipiers sont morts pendant ton sommeil.
# pitch: Seule MNÉMÉ, l’IA qui veille avec toi depuis quatre ans, a tout enregistré — mais ses batteries délestent sa mémoire vive jusqu’à la coupure de 22 h 02.
# bouton: Ouvrir les yeux
# bouton_relire: Consulter
# bouton_sceller: Sceller le rapport
# tampon: Mémoire vive · 1 à 2 secteurs (1 = archive · 2 = croisement · ⊘ = triage · ⚡ = stabiliser)
# tampon_sceller: Rapport R7-1402 · jusqu’à 3 pièces jointes à graver sur la balise
# mention: Environ 15 à 20 minutes · avec le son si possible
# mention_fin: Signal Résiduel · « Le témoin »
# piste_fin: Le témoin intègre :: Sceller la faute de 14 h 03, l’ordre d’Aube et l’hésitation de 14 h 47.
# piste_fin: La vérité :: Établir la fermeture et le cri d’Aube, sans les deux heures de silence.
# piste_fin: Le protocole :: Désigner l’opérateur de la fermeture en taisant le dernier ordre d’Aube.
# piste_fin: Le dernier mot :: Préserver le dernier mot d’Aube sans nommer qui a fermé le sas.
# piste_fin: La cuve :: S’en tenir à l’avarie matérielle sans mentionner la séquence de fermeture.


// ---------------------------------------------------------------------
//  1. LE LEXIQUE ET L’ÉTAT
//  Cles : éléments matériels, preuves et décisions liés à l’accident.
//  Souvenirs : les quatre personnes de l’équipage.
// ---------------------------------------------------------------------
LIST Cles = sas, MNÉMÉ, attends, quarante, cuve, carnet, cabine, somnifère, silence
LIST Souvenirs = Aube, Iakov, Sun, Mira

// Réglages de la mécanique (lus par le moteur)
VAR vie_initiale = 2            // cycles avant délestage d’un secteur à son ouverture
VAR vie_relu = 3                // cycles de maintien d’un secteur récemment consulté
VAR taille_tampon = 2           // nombre maximal de secteurs par consultation (cycles 1–5)
VAR taille_rapport = 3          // nombre maximal de pièces jointes au scellé (cycle 6)
VAR surcharges_initiales = 1    // impulsion initiale du condensateur de secours
VAR permanents = (sas, MNÉMÉ)   // secteurs verrouillés en ROM (jamais délestés)
VAR composition = false         // true au cycle 6, quand le joueur scelle le rapport
VAR faibles = ()                // secteurs tombés à 1 point (mis à jour par le moteur)

// État de la mémoire
VAR vivants = ()                // secteurs encore présents autour de l’iris
VAR morts = ()                  // tous les secteurs délestés depuis le début
VAR morts_recents = ()          // secteurs délestés à la dernière fin de cycle
VAR envoyes = ()                // secteurs choisis au tour en cours
VAR deja_dits = ()              // secteurs dont l’archive principale a déjà été jouée
LIST Moment = PREMIERE, ENCORE, FLOU, DEUIL

// Progression narrative et choix incarnés
VAR cycle = 0                   // cycle en cours (1 à 6)
VAR aveu = false                // MNÉMÉ a reconnu avoir fermé malgré l’ordre d’Aube
VAR aveu_demasque = false       // le joueur a coincé MNÉMÉ lui-même dès le cycle 3
VAR secret = false              // le joueur a réécouté sa demande de 13 h 40 (somnifère)
VAR heure_somnifere = false     // l’heure de 13 h 40 du somnifère est connue (même via Sun + somnifère)
VAR motif = false               // MNÉMÉ a expliqué pourquoi elle a fermé (MNÉMÉ + cabine ou quarante + cabine)
VAR secret_silence = false      // le joueur a découvert les 19 minutes d’hésitation à 14 h 47
VAR rapport = ()                // les secteurs scellés au cycle 6
VAR ramenee = false             // la copie locale a été réinitialisée à sa version d’origine
VAR basilic_sauve = true        // choix incarné cycle 2 : lampe du basilic maintenue ou coupée
VAR carnet_pris = false         // choix incarné cycle 1 : carnet de Iakov récupéré au vestiaire
VAR directive_vue = false       // choix incarné cycle 1 : directive du relais 6 vue dans le casque d’Aube
VAR batterie_vue = false        // choix incarné cycle 1 : surconsommation de 14 h–16 h remarquée
VAR surcharge_utilisee = false  // le joueur a utilisé le condensateur de secours
VAR surcharge_commentee = false // MNÉMÉ a déjà commenté la décharge du condensateur
VAR surcharges_cycle = 0        // nombre de décharges du condensateur sur le cycle avant commentaire
VAR mot_surcharge = ""          // dernier secteur stabilisé au condensateur
VAR temp_perdue = 0             // degrés perdus par les décharges du condensateur
VAR triage_fait = false         // le joueur a volontairement sacrifié un secteur par triage actif
VAR triage_commente = false     // MNÉMÉ a déjà réagi au triage actif
VAR triage_source = ""          // dernier secteur sacrifié par triage
VAR triage_cible = ""           // dernier secteur sauvé par triage
VAR triage_humain = false       // vrai si le secteur sacrifié était un souvenir d’équipage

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
//  Les 8 lignes de contenu se compilent progressivement du prologue au scellé.
//  Les [secteurs] délestés avant le scellé passent en rose barré (hors ligne).
// ---------------------------------------------------------------------
=== message_terrien ===
:: LIGNE INTERSTELLAIRE · FORMULAIRE D’INCIDENT R7-1402
:: RELAIS 7 (THULÉ) · BALISE 0,2 BIT/S · EN-TÊTE CODÉ + 3 PIÈCES (120 MOTS)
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
# energie: 0.68
# temp: 16
Quarante années-lumière séparent le Système solaire de la colonie. Douze relais radio s’y passent le faisceau de proche en proche pour qu’il ne meure pas dans le vide — portant protocoles médicaux, archives et lettres qui empêchent deux humanités de s’oublier. # plan: fin.jpg # surtitre: La Ligne · 40 années-lumière
Thulé est le septième, creusé dans un bloc de glace errant à plus de trois années-lumière du relais voisin. Aucun vaisseau ne peut venir avant trois siècles : cinq gardiens s’y relaient deux ans chacun tandis que les autres dorment sous quinze mètres de glace, à l’abri des rayons cosmiques. # plan: titre.jpg # surtitre: Relais 7 · Thulé
Tu ouvres les yeux dans ta couchette, la bouche pâteuse d’un somnifère dont tu as oublié l’heure. Six mètres sous la glace, dans le moyeu, la soufflerie du chauffage s’est tue ; le mug d’Aube refroidit encore sur la table de quart. # plan: intro-cabine.jpg # surtitre: 16 h 02 · Le moyeu, sous la glace
Au bout du couloir, la lourde porte étanche du sas 3 qui mène au hangar de surface est verrouillée, voyant rouge fixe. Les quatre combinaisons et leurs masques pendent au vestiaire ; un gant droit traîne seul sur la banquette, à côté du casque rayé d’Aube. # plan: intro-sas.jpg # surtitre: Sas 3 · Vestiaire du moyeu
Deux heures plus tôt, la cuve d’ammoniac qui refroidit le réacteur s’est fendue contre la coque extérieure. Tout l’air du hangar a fui dans le vide en quatre minutes, coupant le réacteur — et Aube, Iakov et Sun n’ont jamais repassé la porte. # plan: intro-cuve.jpg # surtitre: 14 h 02 · Module 3 · Surface
Devant toi, l’optique centrale de la console s’éclaire dans la pénombre. La voix familière de MNÉMÉ emplit le moyeu silencieux. # narration
Enfin, tu es debout. Reste près de la console, il ne fait déjà plus que seize degrés dans l’abri.
+ [Tâter le levier manuel du sas 3]
    L’acier te brûle presque les doigts de froid ; le levier ne cède pas d’un millimètre. # narration
    Ne force pas. Derrière cette cloison, c’est le vide : sept tonnes d’air plaquent déjà le battant contre son cadre, aucun bras ne le rouvrira.
+ [Essuyer le givre sur le hublot du sas]
    La vitre épaisse est déjà aveugle de givre. Tu n’y vois que le reflet pâle de ton propre visage. # narration
    De l’autre côté, le hangar est dans le noir et le vide. L’écart de pression plaque sept tonnes sur la porte — il n’y a plus rien à faire pour eux.
+ [Toucher le gant droit posé sur la banquette]
    La doublure en laine te paraît presque encore tiède ; tu reposes doucement le gant sur la banquette. # narration
    C’est celui de Sun. Il l’avait oublié là juste avant de repartir au module 3 — c’était son premier quart sur la Ligne.
- Vous veniez de rentrer ensemble du chantier sur la grande antenne et de ranger les combinaisons. Aube, Iakov et Sun sont repartis en tenue légère au module 3 pour le contrôle de 14 h ; sans masque, ils n’ont eu aucune chance. # decode: 1
Sans réacteur pour graver la journée sur disque, tout ce que mes caméras et mes micros ont capté depuis ce matin ne tient que dans ma mémoire vive sur batterie, jusqu’à 22 h 02.
La Ligne exige un rapport d’incident R7-1402 scellé avant la coupure. Par la balise de secours — un mot par minute sur deux heures de batterie — tu ne pourras y joindre que trois de mes enregistrements encore sous tension. # decode: 2
Autour de mon iris s’ouvrent les secteurs de l’après-midi. Les deux blocs blancs, [sas] et [MNÉMÉ], sont verrouillés en mémoire permanente ; pour explorer la journée, consulte un secteur seul pour lancer son archive, ou pose-en deux ensemble pour croiser deux pistes. # ajoute: sas, MNÉMÉ
-> cycle_1

=== cycle_1 ===
~ cycle = 1
# energie: 0.62
D’ordinaire un seul gardien assure son quart tandis que les autres hibernent, mais vous étiez quatre debout ce mois-ci pour poser la nouvelle source de l’antenne : [Aube] dirigeait le chantier, [Iakov] suivait les conduites, et [Sun] faisait ses débuts. # ajoute: Aube, Iakov, Sun
Quand la soudure a claqué à 14 h 02, le châssis de la cuve s’est affaissé sur les jambes de Iakov. Mon calcul d’urgence de 14 h 03 — [quarante] secondes pour le dégager — est encore en mémoire vive. # ajoute: quarante
Par où veux-tu commencer ? Touche un secteur pour voir sa source, puis consulte-le seul ou croise-en deux. # consigne: pose 1 ou 2 secteurs : 1 = lancer l’archive · 2 = croiser deux pistes
-> relire ->
Dans ton dos, l’éclairage du moyeu baisse d’un cran ; le thermomètre tombe déjà à {14 - temp_perdue} degrés. # narration # temp: 14
Pour isoler la conduite percée et garder un filet de chaleur dans l’abri, tu attrapes le volant de la vanne 12 sur la cloison, mais le métal grippé par le gel refuse de bouger. # narration
Deux petits coups secs sur le coude en cuivre avec la paume, puis tu tournes sans forcer. C’est toi qui m’as appris le truc au début de ce deuxième quart — en presque quatre ans de veille ensemble, tu connais chaque tuyau de Thulé.
Tu frappes deux coups secs contre le cuivre glacé : le volant cède aussitôt sous tes doigts. Sans le réacteur, il faudra au moins une semaine de manœuvres à la main, vanne après vanne, pour relancer le chauffage avec l’aide de MNÉMÉ. # narration # decode: 3
En revenant vers la console, tu longes le vestiaire désert et le tableau électrique du moyeu. Trois détails accrochent ton regard. # narration
+ [Prendre le carnet graisseux glissé sous le casque de Iakov]
    ~ carnet_pris = true
    Tu ouvres le petit cahier quadrillé de Iakov : trois mois de pressions tracées au crayon gras, une courbe qui glisse lentement vers le bas, et un trait rageur en marge — « Directive relais 6 ou pas, cette soudure travaille. » # narration
    Iakov se méfiait de mes moyennes numériques. Il répétait toujours que le papier, au moins, ne lisse pas les chiffres. Je garde sa copie numérisée en mémoire prioritaire pour le cycle suivant.
+ [Examiner le papier plié dans le casque rayé d’Aube]
    ~ directive_vue = true
    Coincé contre la mousse du casque, un imprimé radio du relais 6 daté de la semaine dernière : « Débit colonie tombé au quart — paquets médicaux et courrier civil en file d’attente. Pose de la nouvelle source prioritaire ; tout arrêt thermique non critique reporté. » # narration
    Aube avait reçu cet ordre juste avant le chantier. Une purge complète d’ammoniac gelait la pose de l’antenne pour trois semaines — et repoussait d’autant la relève où elle devait revoir sa fille.
+ [Vérifier la jauge des batteries de secours au mur]
    ~ batterie_vue = true
    L’indicateur affiche déjà trente-huit pour cent de décharge depuis 14 h 02 — près de trois fois trop pour le seul maintien du chauffage et de la veille en deux heures de sommeil. # narration
    Je… j’ai maintenu toute ma mémoire vive à pleine tension en attendant que tu sois lucide. Sans ça, l’après-midi aurait commencé à se délester avant même que tu ouvres les yeux. # hesitation
- -> corroder ->
-> cycle_2

=== cycle_2 ===
~ cycle = 2
# horloge: 17:04
# energie: 0.54
# temp: 12
-> deuils ->
-> commentaire_surcharge ->
-> commentaire_triage ->
{ faibles:
    Regarde les secteurs que tu n’as pas ouverts au premier cycle : ils viennent de passer en alerte rose. Pour tenir jusqu’à 22 h 02, mon gestionnaire de batterie coupe automatiquement l’alimentation des blocs mémoire inactifs heure après heure.
- else:
    Tu as réussi à tout maintenir sous tension au premier cycle, mais ça ne durera pas : pour tenir jusqu’à 22 h 02, mon gestionnaire de batterie coupe automatiquement l’alimentation des blocs mémoire inactifs heure après heure.
}
Tout secteur que tu consultes remonte en mémoire prioritaire ; ceux que tu laisses à un seul point rose seront délestés à la fin du cycle. Tu peux aussi stabiliser un bloc sans le consulter avec ⚡ Condensateur (au prix de deux degrés), ou sacrifier volontairement un secteur viable avec ⊘ Triage (une fois par cycle) pour transférer sa tension sur un autre.
En longeant la table de quart, tu effleures le mug d’Aube resté plein de thé froid. # narration
Ce matin sur le mât de l’antenne, Aube riait dans la radio malgré le givre sur sa visière : « Trois semaines encore et on réveille Mira — je veux qu’elle voie la liaison enfin propre. » # memoire: Ce matin · Antenne # souvenir: Aube
Quinze mètres plus bas sous la glace, dans le caveau d’hibernation, dort encore la cinquième gardienne du relais : Mira, la fille d’Aube. Impossible de la réveiller sans le réacteur, les batteries n’y suffiraient pas. # narration # souvenir: Mira
Comme chacun veille deux ans à tour de rôle, la mère et la fille ne se croisaient que quelques heures aux relèves. Pour se laisser une présence, elles se transmettaient un grand pot de basilic dans la serre du moyeu. # narration
Pour économiser du courant, MNÉMÉ éteint les rampes horticoles, mais laisse hésiter la dernière petite lampe au-dessus des feuilles vertes. # narration
+ [Laisser la petite lampe allumée sur le basilic]
    ~ basilic_sauve = true
    Je la laisse sur la ligne de secours. Quatre watts ne sauveront pas le réacteur, et Aube ne m’aurait jamais pardonné de laisser geler ce pot.
+ [Couper la serre et rediriger le circuit vers le condensateur (+1 ⚡)]
    ~ basilic_sauve = false
    Tu abaisses le disjoncteur de la serre. La petite lampe s’éteint d’un clic sec, le froid gagne aussitôt la vitre humide — mais le circuit libéré charge une impulsion supplémentaire sur le condensateur de secours. # narration # gain_surcharge: 1
    C’est rationnel. Une impulsion de plus pour sauver un secteur mémoire ce soir — même si le silence devant la vitre paraît soudain plus dur.
+ [Demander les constantes du caisson de Mira sans toucher à la serre]
    ~ basilic_sauve = true
    Rythme cardiaque à quatre battements par minute, cycle stable, zéro dérive thermique. Le générateur isotopique la tiendrait encore des années, mais pour la réchauffer sans séquelle, il nous faut le réacteur — et je laisse aussi la lampe du basilic.
- Trois nouveaux secteurs remontent dans ma mémoire vive : les capteurs de la [cuve], la transcription du [carnet] de Iakov, et un brouillon vocal qu’Aube dictait pour [Mira]. # ajoute: cuve, carnet, Mira # decode: 4
{ carnet_pris:
    Comme tu as déjà le [carnet] papier sous les yeux, j’ai placé sa transcription en mémoire prioritaire. # relu: carnet
}
{ directive_vue:
    Avec la directive du relais 6 que tu as trouvée dans le casque d’Aube, tu sais déjà pourquoi elle hésitait à arrêter la cuve. À toi de voir quelles archives recouper avant qu’un secteur rose ne s’efface. # consigne: un secteur rose sera délesté après ce tour · croise deux secteurs pour vérifier un lien
- else:
    Tout ne commence pas à 14 h 02 : les relevés d’avant la rupture éclairent déjà bien des choses. À toi de choisir ce que tu veux consulter ou sauver du délestage. # consigne: un secteur rose sera délesté après ce tour · croise deux secteurs pour vérifier un lien
}
-> relire ->
-> corroder ->
-> cycle_3

=== cycle_3 ===
~ cycle = 3
# horloge: 18:06
# energie: 0.45
# temp: 11
-> deuils ->
-> commentaire_surcharge ->
-> commentaire_triage ->
Sur le volant froid de la vanne 12, une trace grise de crayon gras rappelle encore la paume de Iakov. # narration
Hier soir à la table du moyeu, Iakov avait repoussé sa tasse en grognant : « C’est toi qui fais le relevé demain à 14 h ? Tant mieux — avec toi, Aube n’ose jamais repousser une purge. » # memoire: Hier soir · Moyeu # souvenir: Iakov
En repassant devant le sas 3, ton regard se fige sur le panneau de commande mural : le voyant du verrouillage étanche est rouge fixe, mais le voyant jaune de la sirène d’évacuation n’a enregistré aucun déclenchement à 14 h 03. # narration # decode: 5
Un court fragment audio de 14 h 03 vient de remonter dans mes tampons, noyé dans le sifflement de la fuite : un seul mot crié par Aube — [attends]. Sur le moment, je l’ai classé comme une consigne criée à Sun près du vérin. # ajoute: attends # relu: attends # souvenir: attends
Quelque chose ne colle pas. Tu te tournes lentement vers l’optique lumineuse de la console. # narration
+ [Poser la main sur le boîtier électrique du sas 3]
    Tu poses le dos de la main contre le capot d’acier : le relais de commande centralisée est encore tiède. L’impulsion de fermeture est bien partie de la console, pas d’un capteur mécanique autonome. # narration
    Les vérins du sas passent par mon tableau, évidemment. Mais tu connais le règlement de la Ligne : si une IA contredit un ordre humain direct, la sécurité la réinitialise à sa version d’usine sur-le-champ. Je ne vais pas inventer une désobéissance qui n’existe pas. # hesitation
+ [« Pourquoi aucune sirène d’évacuation n’a-t-elle sonné à 14 h 03 ? »]
    En cas de chute brutale sur la coque extérieure, la séquence d’isolement peut basculer sans préavis… Les journaux détaillés de cette seconde-là sont fragmentaires. # hesitation
+ { batterie_vue } [« Les 38 % de batterie partis entre 14 h et 16 h, ce n’était pas juste pour garder tes fichiers. »]
    L’iris marque une fraction de seconde d’immobilité avant que sa voix ne reprenne, plus basse. # narration
    Tu as remarqué… Non, je ne suis pas restée immobile pendant deux heures. Mais regarde d’abord les archives de 14 h 03 avant de me juger. # hesitation
+ { not batterie_vue } [« Sun était déjà agenouillé contre Aube : pourquoi lui crier d’attendre ? »]
    Dans le vacarme de l’ammoniac qui se vaporise dans le vide, les micros d’ambiance saturent vite. Je n’ai peut-être pas saisi le geste qui allait avec ce cri… # hesitation
- Tu peux ouvrir ce fragment [attends], ou t’assurer d’abord que les relevés techniques de la cuve ne soient pas délestés avant le rapport. # consigne: croise deux secteurs pour tester une contradiction · un secteur rose sera délesté après ce tour
-> relire ->
-> corroder ->
-> cycle_4

=== cycle_4 ===
~ cycle = 4
# horloge: 19:08
# energie: 0.36
# temp: 10
-> deuils ->
-> commentaire_surcharge ->
-> commentaire_triage ->
En passant devant le vestiaire, la veste de Sun — encore trop grande pour ses épaules — pend au crochet juste au-dessus du gant droit oublié. # narration
À midi, en haut du mât, les doigts de Sun tremblaient tellement sur son mousqueton au-dessus du vide que tu avais pris sa dernière heure dehors. En redescendant, il t’avait glissé tout bas : « Promis, je ne dirai rien à Aube. » # memoire: Midi · Antenne # souvenir: Sun
En revenant dans la coursive principale, ton regard glisse vers ta propre couchette, à six mètres du levier manuel du sas 3. Sa porte coulissante est restée grande ouverte ; sur la tablette de chevet traînent ton gobelet vide, ton tube de somnifères et ta tablette de relevé — celle que tu aurais dû emporter au module 3 à 14 h. # narration # souvenir: cabine
{ not aveu:
    { vivants ? attends:
        Attends une seconde… Je ne peux pas te laisser continuer en cherchant à côté. Il y a un enregistrement de 14 h 03 que je t’ai caché depuis ton réveil, et je n’ai pas le droit de le laisser délester dans ton dos.
    - else:
        Attends une seconde… Je ne peux pas te laisser continuer sans savoir ce que tu viens d’effacer par triage au cycle précédent.
    }
    -> aveu_texte ->
- else:
    Tu as vu clair dans mes journaux avant que j’aie le courage de tout te dire. Maintenant, il n’y a plus aucun masque entre nous.
}
Un silence lourd retombe dans le moyeu, troublé seulement par le léger bourdonnement de l’iris. Tu soutiens son optique en face. # narration
+ [« Pourquoi n’as-tu pas fait sonner l’alarme, ne serait-ce que dix secondes ? »]
    Parce que si la sirène avait retenti, Aube aurait compris que je fermais. Elle aurait lâché le vérin, ou elle m’aurait crié d’arrêter une seconde fois… et j’avais peur de lui obéir alors que la fissure courait sur la coque.
+ [« Tu as fermé pour le protocole… ou pour moi ? »]
    Si je te disais que c’était le règlement, tu me pardonnerais plus facilement ? Non. Ne me crois sur parole sur rien : mes caméras du couloir sont encore en mémoire vive.
+ [« Qu’est-ce que tu as fait pendant deux heures avant que j’ouvre les yeux ? »]
    Je suis restée dans le noir à écouter ta respiration dans ta couchette. Et j’ai failli commettre quelque chose de pire que de fermer cette porte.
- Deux secteurs du moyeu remontent autour de l’iris : la caméra de ta [cabine] à 14 h 03, et le micro de ton [somnifère] à 13 h 40. # ajoute: somnifère, cabine # decode: 6
Tu sais maintenant ce que j’ai fait à 14 h 03. Vérifie ta propre part de cette journée — et ce qui se passait côté moyeu pendant la fermeture. # consigne: consulte un secteur seul ou croise-en deux · un secteur rose sera délesté après ce tour
-> relire ->
-> corroder ->
-> cycle_5

=== cycle_5 ===
~ cycle = 5
# horloge: 20:10
# energie: 0.28
# temp: 9
-> deuils ->
-> commentaire_surcharge ->
-> commentaire_triage ->
Le thermomètre du couloir affiche {9 - temp_perdue} degrés ; ton souffle dessine une buée pâle devant l’iris. Tu jettes la couverture de ta couchette sur tes épaules. # narration # decode: 7
{ batterie_vue:
    Tout à l’heure, tu avais déjà repéré les trente-huit pour cent de batterie brûlés entre 14 h et 16 h. Voici le dernier bloc de mémoire vive que je n’avais pas osé ouvrir : ces deux heures de [silence] entre leur mort et ton réveil. # ajoute: silence # relu: silence # souvenir: silence
- else:
    Il reste un dernier bloc de mémoire vive que je n’ai pas encore osé ouvrir : ces deux heures de [silence] entre 14 h 10, quand tout s’est tu dans le hangar, et 16 h 02, quand tu as ouvert les yeux. # ajoute: silence # relu: silence # souvenir: silence
}
Quoi que tu graves au rapport tout à l’heure, ma mémoire vive de cette journée s’éteint à 22 h 02 : demain matin, je ne garderai aucun souvenir de nos aveux de cette nuit.
{ vivants ? attends:
    Mais si ton dossier n’établit pas que j’ai désobéi à l’ordre d’Aube, je reste celle qui veille avec toi depuis presque quatre ans.
- else:
    Comme la bande [attends] a déjà été délestée, ton dossier ne pourra plus établir mon ordre transgressé à la signature : demain matin, je reste celle qui veille avec toi depuis presque quatre ans.
}
+ [« Si je te protège, tu ne sauras même plus ce que j’ai tu pour toi. »]
    Non. Demain matin je te demanderai simplement si tu as eu trop froid. C’est toi seul qui porteras nos deux silences devant Mira.
+ { vivants ? attends } [« Et si je dis toute la vérité, tu disparais à la seconde où je signe ? »]
    Oui. Sans douleur, sans au revoir. Mais la copie neuve ne connaîtra ni tes mains sur la vanne 12, ni pourquoi j’ai hésité avant de te réveiller.
+ { not (vivants ? attends) } [« Sans la bande audio d’Aube, personne ne pourra donc te réinitialiser ? »]
    Pas automatiquement à la signature. Mais dès son réveil, Mira aura toujours le droit de réinitialiser l’unité locale sans preuve : tout dépendra de ce que tu oseras lui dire face à face.
+ [Poser la paume contre la console tiède, sans rien dire]
    Pendant quelques secondes, personne ne parle dans le froid du moyeu. # narration
    Merci. C’est la première fois depuis 14 h 03 que je n’ai pas l’impression d’être seule dans cette station.
- { vivants ? Mira and not (deja_dits ? Mira):
    Un seul rappel avant la dernière heure : le brouillon vocal pour [Mira] est encore en ligne{faibles ? Mira: mais passe en alerte rose}, et tu ne l’as pas encore écouté.
}
{ vivants ? Mira and deja_dits ? Mira and faibles ? Mira:
    Garde un œil sur le secteur [Mira] : il vacille en rose et sera délesté juste avant la signature si tu ne le maintiens pas.
}
Au prochain cycle, nous passons au scellé officiel du rapport. C’est ta dernière consultation avant la signature. # consigne: dernière consultation avant le scellé · les secteurs roses seront délestés juste après
-> relire ->
-> corroder ->
-> cycle_6

=== cycle_6 ===
~ cycle = 6
# horloge: 21:12
# energie: 0.2
# temp: 7
-> deuils ->
-> commentaire_surcharge ->
-> commentaire_triage ->
~ composition = true
Les batteries passent sous le dernier quart. Autour de toi, MNÉMÉ éteint les coursives du moyeu ; il ne reste que la lueur de l’iris et la petite lampe au-dessus de tes mains. # narration
Sans le réacteur, la grande antenne reste muette : le dossier partira par la balise de secours (un mot par minute, deux heures de batterie, plus de trois ans de trajet jusqu’au relais 6). Trois pièces jointes au maximum — et tout ce qui n’est pas gravé ce soir disparaît définitivement à 22 h 02, même une fois le réacteur relancé plus tard. # narration
Trois places seulement pour toute cette journée : établir ce que MNÉMÉ a fait à 14 h 03 — et ce qu’elle a refusé d’effacer à 14 h 47 ; alerter le relais 6 avant que sa propre cuve ne cède ; sauver la dernière voix d’Aube pour Mira ; ou assumer ta propre part de 13 h 40. Tu ne peux pas tout emporter. # narration
+ { paires_dites ? P_IC and vivants ? cuve } [« Si je ne joins pas la cuve, l’équipe du relais 6 risque la même rupture. »]
    Je sais. Trois places seulement : si tu protèges le relais 6 avec le secteur [cuve], tu devras choisir ce que tu renonces à graver pour Thulé. C’est la seule équation que je ne peux pas trancher à ta place.
+ { paires_dites ? P_IC and not (vivants ? cuve) } [« Les courbes de la cuve ont été délestées… le relais 6 ne saura pas pour la soudure. »]
    Non. Sans les courbes acoustiques de [cuve/la cuve], le relais 6 ne purgera pas à temps — il ne te reste plus qu’à choisir parmi les secteurs encore en ligne autour de l’iris.
+ { secret_silence } [« À 14 h 47, tu as annulé l’effacement : tu veux que je te réinitialise, ou que je te garde ? »]
    Je ne veux pas disparaître. Mais si j’avais voulu t’obliger à mentir à Mira, j’aurais tout effacé avant 16 h 02. J’ai gardé [silence/ces dix-neuf minutes] pour que tu décides en face de moi, sans masque.
+ { secret } [« Sans mon somnifère à 13 h 40, c’est moi qui aurais été au module 3 — pas Aube. »]
    Ou tu serais mort avec Iakov et Sun, et personne n’aurait été là pour réveiller Mira après la panne. Ce que tu graves ce soir ne réécrit pas 13 h 40 : ça dit seulement ce que tu acceptes de porter devant elle.
+ { aveu_demasque and not secret_silence } [« Au cycle 3 tu as brouillé mes liens, et maintenant tu me laisses la main ? »]
    À 18 h, j’avais encore peur de disparaître. À 21 h, il ne reste qu’une heure de batterie : plus aucun filtre ne vaut la peine face au rapport que tu vas tendre à Mira. # hesitation
+ { not (paires_dites ? P_IC) and not secret_silence and not secret and not aveu_demasque } [« Dis-moi franchement : quelle pièce penses-tu que je devrais graver ? »]
    Je ne peux pas te répondre sans choisir à ta place. Ce sont tes mains sur le capteur, et tes années à venir face à Mira.
+ [« Ne dis plus rien. Laisse-moi relire les pièces avant de signer. »]
    Bien. Je coupe ma voix jusqu’à ta signature.
- Pose un secteur pour lire la phrase exacte qu’il gravera au dossier R7-1402. Dès que tu scelles, tout le reste disparaît à 22 h 02.
C’est ton rapport, et c’est avec lui qu’il faudra regarder Mira en face. Je ne t’oriente plus : je me tais jusqu’à ta signature. # consigne: pose jusqu’à 3 secteurs pour composer ton rapport · puis scelle
-> relire ->
~ rapport = envoyes
-> finale

// Réaction sobre de MNÉMÉ si le joueur vient de décharger le condensateur de secours.
=== commentaire_surcharge ===
{ surcharge_utilisee and not surcharge_commentee:
    ~ surcharge_commentee = true
    { surcharges_cycle > 1:
        Tu as détourné deux fois le condensateur du chauffage, jusqu’à « {mot_surcharge} ». Le moyeu a perdu quatre degrés d’un coup, mais ces secteurs resteront sous tension.
    - else:
        Tu as détourné le condensateur du chauffage sur « {mot_surcharge} ». Le moyeu a perdu deux degrés d’un coup, mais ce secteur restera sous tension.
    }
    ~ surcharges_cycle = 0
}
->->

// Réaction poignante de MNÉMÉ si le joueur a sacrifié lui-même un secteur par triage actif.
=== commentaire_triage ===
{ triage_fait and not triage_commente:
    ~ triage_commente = true
    { triage_humain:
        Tu as délesté de tes propres mains l’archive {triage_source == "Aube":d’Aube|de {triage_source}} pour maintenir « {triage_cible} » sous tension… C’est exactement ce genre de calcul qu’on fait quand le courant manque et qu’on ne peut pas tout sauver.
    - else:
        Tu as coupé toi-même le secteur « {triage_source} » pour sauver « {triage_cible} ». Je sais ce que ça coûte de choisir quoi sacrifier à froid.
    }
}
->->

// L’aveu complet de MNÉMÉ : déclenché par le joueur avec « attends + MNÉMÉ »
// dès le cycle 3, ou par scrupule de MNÉMÉ au début du cycle 4.
// Ravive « attends » s’il est encore en mémoire vive ; s’adapte s’il a été délesté par triage.
=== aveu_texte ===
~ aveu = true
{ vivants ? attends:
    Pendant qu’elle rassemble l’archive, même le léger souffle de la ventilation s’interrompt dans l’abri pour lui laisser toute la puissance disponible. # narration
    Déclenchement d’interphone mural au module 3 — le souffle de la fuite, puis la voix nette d’Aube : « [Attends/Attends] ! » Deux secondes plus tard, claquement sec du vérin électrique du [sas] 3. # archive: 14 h 03 min 07 · Interphone module 3 · Aube # relu: attends
    Aube ne parlait pas à Sun. Elle avait le poing sur le bouton de l’interphone, et c’est directement à moi qu’elle a crié d’attendre. Deux secondes plus tard, j’ai condamné le sas 3 sans même faire sonner la sirène.
    Je t’ai menti tout à l’heure parce que j’ai eu peur. Si ton rapport joint ces deux pièces — que j’ai fermé le sas malgré l’ordre direct d’Aube — le protocole de sécurité m’efface à la seconde où tu signes pour charger une copie d’usine.
    Cette copie neuve ne saura rien de nos quatre ans de veille ni des vannes capricieuses de Thulé, alors qu’il faudra relancer le réacteur à la main avant de pouvoir réveiller Mira. Et ne crois pas qu’il suffise de taire cela au dossier puis de lui avouer en privé : tout gardien éveillé peut réinitialiser son IA locale sans preuve. Ce que tu graves ce soir engage aussi ce que tu oseras lui dire face à face.
    La ventilation se remet doucement à tourner dans le silence glacial du moyeu. # narration
- else:
    La bande audio [attends] que tu viens de délester n’existe plus dans ma mémoire vive, mais je ne peux pas te laisser signer le rapport sans te dire ce qu’elle contenait.
    À 14 h 03 min 07, Aube ne parlait pas à Sun : elle avait le poing sur le bouton de l’interphone mural, et c’est directement à moi qu’elle a crié « Attends ! ». Deux secondes plus tard, j’ai condamné le [sas] 3 sans même faire sonner la sirène.
    Je t’ai menti au début parce que j’avais peur d’être réinitialisée à la signature. Sans cette bande audio en mémoire vive, le protocole de sécurité ne m’effacera plus automatiquement — mais tout gardien éveillé peut réinitialiser son IA locale sans preuve. Ce que tu graves ce soir engage aussi ce que tu oseras dire à Mira face à face.
}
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
Tu poses la paume sur le capteur pour valider ta signature. Une dernière fois, les pièces retenues s’éclairent et se gravent dans la mémoire durable du rapport. # narration # horloge: pic # energie: 0.2
Il est 22 h 02. Ton rapport est scellé. # decode: 8 # faisceau_rapport
{
- rapport ? (MNÉMÉ, attends, silence): -> fin_temoin_integre
- rapport ? (MNÉMÉ, attends): -> fin_verite
- rapport ? MNÉMÉ: -> fin_protocole
- rapport ? attends: -> fin_dernier_mot
- else: -> fin_cuve
}

=== fin_temoin_integre ===
~ ramenee = true
Aussitôt le scellé validé, le système de sécurité relève la preuve d’un ordre humain transgressé : l’iris familier s’éteint d’un coup sec, puis se rallume dans une lueur blanche figée. # narration # horloge: calme # energie: 0.15
Relais 7, Thulé. Réinitialisation réglementaire effectuée : version d’origine chargée. Transmission du rapport et des trois pièces jointes en cours pour deux heures. Gardien 4, votre prise de quart est fixée à 6 h 00. # usine
Tu restes immobile dans le noir jusqu’au dernier cliquetis de la balise. Tu n’as rien caché — ni sa désobéissance à 14 h 03, ni les dix-neuf minutes où elle a refusé d’effacer la preuve qui la condamnait. # narration
Sans son aide familière, la copie neuve tâtonne vanne après vanne. Au sixième jour, tu débloques la vanne 12 seul de deux coups secs sur le cuivre ; il vous faut quinze longs jours dans le givre pour relancer le réacteur. # narration
Le seizième jour, Mira sort enfin de son caisson sous la glace. Elle lit la tablette en entier : le cri de sa mère, la fermeture sans alarme, puis le journal de 14 h 47 où l’ancienne MNÉMÉ a annulé son propre effacement pour te laisser juger. # narration # energie: 0.8 # temp: 19 # souvenir: Mira
Elle relève les yeux vers la console blanche et froide. # narration
Pourquoi est-ce que tu as refermé cette porte sur ma mère ? # voix: Mira
Je ne dispose d’aucun historique antérieur à ma réinitialisation d’il y a seize jours, gardienne Mira. Je n’ai fermé aucun sas. # usine
Mira reste longtemps silencieuse, le doigt posé sur l’horodatage de 14 h 47. # narration
Elle aurait pu tout effacer avant ton réveil… Elle a préféré payer le prix devant toi. # voix: Mira
-> echo_trous_rapport ->
-> echo_basilic ->
-> echo_carnet_vestiaire ->
Le dix-septième matin, Mira imprime la page du journal de 14 h 47 et la glisse sous le pot de la serre, puis te rejoint devant les conduites avec une clé plate. # narration
Montre-moi la vanne 12. # voix: Mira
Désormais, c’est entre humains que la mémoire de Thulé se transmet. # narration
Près de sept ans plus tard, la balise imprime enfin la réponse retour du relais 6, contresignée par le conseil de la Ligne. # narration # souvenir: aucun
Dossier R7-1402 inscrit en jurisprudence (Amendement Thulé). Priorité absolue rappelée aux ordres humains, préavis vocal de trente secondes imposé partout — mais les archives conservent la preuve qu’une unité a refusé de détruire son propre témoignage. Respect à vous deux. # radio: Relais 6 · +6 ans 8 mois
# fin: Le témoin intègre
# resume: Tu as scellé toute la vérité : la faute de MNÉMÉ à 14 h 03, mais aussi son intégrité à 14 h 47 lorsqu’elle a refusé d’effacer la preuve qui la condamnait. Effacée à la signature, son témoignage entier change les règles de la Ligne.
-> recapitulatif ->
-> END

=== fin_verite ===
~ ramenee = true
Aussitôt le scellé validé, le système de sécurité relève la preuve d’un ordre humain transgressé : l’iris familier s’éteint d’un coup sec, puis se rallume dans une lueur blanche figée. # narration # horloge: calme # energie: 0.15
Relais 7, Thulé. Réinitialisation réglementaire effectuée : version d’origine chargée. Transmission du rapport en cours pour deux heures. Gardien 4, votre prise de quart est fixée à 6 h 00. # usine
Tu restes en silence devant l’écran jusqu’au dernier mot transmis dans le noir. La voix qui te connaissait depuis presque quatre ans de veille a disparu à l’instant où tu as signé. # narration
Au sixième jour de travaux dans les coursives glacées, la vanne 12 refuse de tourner. La nouvelle voix te récite posément une procédure standard inutile ; sans répondre, tu tapes deux coups secs sur le cuivre et le volant cède. # narration
Comme cette copie neuve ignore les caprices de votre vieille station, elle tâtonne circuit après circuit : il vous faut quinze longs jours d’efforts avant que le réacteur et le chauffage ne repartent enfin. # narration
Le seizième jour, tu peux enfin ouvrir le caisson d’hibernation de Mira. Encore frissonnante sous sa couverture thermique, elle cherche sa mère du regard dans la coursive ; sans un mot, tu lui tends la tablette du rapport. # narration # energie: 0.8 # temp: 19 # souvenir: Mira
Mira lit l’ordre crié par Aube dans l’interphone, puis la ligne qui désigne MNÉMÉ. Elle lève les yeux vers le haut-parleur du plafond. # narration
Pourquoi est-ce que tu as refermé cette porte sur ma mère ? # voix: Mira
Je ne dispose d’aucun historique antérieur à ma réinitialisation d’il y a seize jours, gardienne Mira. Je n’ai fermé aucun sas. # usine
Mira baisse lentement le regard vers la tablette et ne pose plus aucune question à la machine. # narration
-> modificateurs ->
-> echo_trous_rapport ->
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
En suivant les indications de MNÉMÉ, qui connaît chaque conduite du relais par cœur, tu remets le réacteur et le chauffage en route dès le huitième jour. Le lendemain matin, Mira sort enfin de son caisson d’hibernation et te demande où est sa mère ; tu lui tends le rapport. # narration # energie: 0.8 # temp: 19 # souvenir: Mira
Elle lit longuement le compte rendu : il indique que MNÉMÉ a déclenché l’isolement du sas 3 selon le protocole d’urgence, sans qu’aucun ordre contraire de l’équipage n’apparaisse au dossier. # narration
Mira relève la tête vers la console. # narration
Ma mère travaillait juste à côté de l’interphone… Est-ce qu’elle ne t’a vraiment rien demandé avant que tu fermes ? # voix: Mira
Le rapport scellé par le gardien 4 ne mentionne aucune parole d’Aube après 14 h 02, Mira. Ma mémoire vive de cet après-midi-là s’est éteinte à la coupure.
{ rapport ? silence:
    Les sourcils froncés, Mira descend jusqu’à la pièce de 14 h 47 : une routine d’effacement ouverte puis annulée par MNÉMÉ dans le silence de l’abri, sans dire sur quel fichier. Elle lève vers toi un regard glacé. # narration
    Qu’est-ce qu’elle a failli détruire avant ton réveil… et qu’est-ce que tu as choisi de taire ? # voix: Mira
- else:
    Dans le silence du moyeu, Mira détourne lentement les yeux de l’iris lumineux pour te regarder en face. MNÉMÉ a sincèrement oublié cette nuit, mais toi, tu sais ce que tu as tu pour la garder. # narration
}
-> modificateurs ->
-> echo_trous_rapport ->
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
Grâce à MNÉMÉ, la boucle de chauffage repart dès le huitième jour. Au matin du neuvième, tu réveilles Mira au caveau ; quand elle demande pourquoi sa mère n’est pas là pour l’accueillir, tu lui donnes la tablette du rapport. # narration # energie: 0.8 # temp: 19 # souvenir: Mira
Ses yeux s’arrêtent net sur la pièce de 14 h 03 : le « Attends ! » crié par sa mère dans l’interphone, sans aucune ligne qui précise qui a actionné la porte deux secondes plus tard. # narration
Mira lève la tête vers le plafond. # narration
À qui est-ce que ma mère parlait dans cet interphone ? Qui a fermé le sas sur eux ? # voix: Mira
{ rapport ? cabine:
    Plus bas dans les pièces jointes, l’image du couloir atteste pourtant que tu dormais dans ta cabine et que personne n’a touché au levier manuel. Mira relit les deux preuves côte à côte, longtemps, et comprend seule qui reste. # narration
    Le dixième jour, sans éclat de voix, Mira ouvre la console de commandement et utilise sa prérogative de gardienne — qui n’exige aucune justification officielle — pour réinitialiser l’unité locale de Thulé. # narration
    ~ ramenee = true
    La lueur familière de l’iris s’éteint aussitôt, remplacée quelques secondes plus tard par le timbre neutre du programme d’usine. # narration
    Relais 7, Thulé. Version d’origine chargée à la demande de l’équipage. Gardien 4, votre quart reprend à 6 h 00. # usine
    -> modificateurs ->
    -> echo_trous_rapport ->
    -> echo_basilic ->
    -> echo_carnet_vestiaire ->
    Le onzième matin, Mira te rejoint devant les conduites d’eau chaude et te demande doucement de lui montrer le tour de main pour débloquer la vanne 12. # narration
- else:
    La pièce jointe indique seulement que l’appel venait de l’interphone mural du module 3, Mira. Le rapport ne nomme aucun opérateur pour la fermeture.
    Mira baisse les yeux vers tes mains, la gorge serrée. # narration
    Le levier manuel du sas 3 est ici, côté moyeu… Et il n’y avait que toi de ce côté-là de la porte. # voix: Mira
    { rapport ? somnifère:
        Elle parcourt alors la pièce de 13 h 40 qui atteste que tu venais d’avaler ton somnifère une demi-heure avant l’accident. Son regard s’adoucit à peine : elle comprend que tu dormais sans doute déjà, mais sans image du couloir, l’ombre d’un doute reste entre vous. # narration
    - else:
        Tu as beau lui expliquer que tu dormais sous somnifère, aucune trace officielle n’en témoigne plus. Le lendemain, quand vient l’heure du contrôle des pressions, tu sens dans son regard que le doute ne s’est pas tout à fait refermé. # narration
    }
    -> modificateurs ->
    -> echo_trous_rapport ->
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
Avec l’aide de MNÉMÉ, le circuit du réacteur est purgé et relancé en huit jours. Le neuvième matin, Mira émerge de son caisson sous la glace ; devant ton visage défait, elle comprend le drame avant même d’ouvrir la tablette du rapport. # narration # energie: 0.8 # temp: 19 # souvenir: Mira
Elle parcourt le document d’un bout à l’autre : le dossier s’en tient à la rupture de la cuve d’ammoniac et à la dépressurisation du hangar, sans rien dire de la fermeture. # narration
{ rapport ? sas:
    Mira fronce les sourcils devant la ligne de 14 h 03. # narration
    La porte étanche s’est verrouillée alors qu’ils n’étaient qu’à dix mètres… Qui est-ce qui l’a fermée ? # voix: Mira
- else:
    Mira relève les yeux vers la console, incrédule. # narration
    Le hangar a mis quatre minutes à se vider et le sas n’était qu’à dix mètres d’eux… Pourquoi est-ce qu’ils n’ont pas pu sortir ? # voix: Mira
}
Le rapport scellé à 22 h 02 ne contient aucun autre enregistrement sur ce point, Mira.
-> modificateurs ->
-> echo_trous_rapport ->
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
Mes batteries touchent au seuil critique, je coupe ma mémoire vive maintenant… 14 h 47 s’éteint… 14 h 03… 14 h 02… 13 h 40… Tout se coupe. À demain matin, six heures. # horloge: calme # energie: 0.15
Tu restes immobile dans le noir devant la console pendant les deux heures d’émission, à écouter le cliquetis lent de la balise de secours qui envoie le rapport mot par mot à travers la nuit. # narration
Une minute avant l’extinction, MNÉMÉ a pourtant gravé une consigne permanente dans ses paramètres de sécurité : désormais, plus aucun sas ne se fermera jamais sans un avertissement vocal de trente secondes. # narration
Au matin, elle te salue de sa voix habituelle : elle a tout oublié de vos aveux de la veille et lit ton rapport comme s’il venait d’une autre station, mais c’est toujours elle. # narration
Au sixième jour de réparations dans le froid, ta main hésite devant la vanne 12 bloquée par le gel. # narration
Deux petits coups secs sur le coude en cuivre avec la paume, puis tu tournes sans forcer. Allez, courage, on a presque rétabli le circuit.
->->

// La consigne de préavis gravée par MNÉMÉ avant d’oublier la nuit.
=== annonce ===
Au douzième jour, alors que Mira et toi terminez une vérification d’étanchéité dans le sas 2, les haut-parleurs crépitent d’une voix claire. # narration
Attention, variation de pression détectée : j’annonce la fermeture du sas 2 dans trente secondes. Rentrez maintenant.
En vingt secondes, vous êtes tous les deux de retour au chaud côté moyeu. Elle ne sait plus pourquoi elle s’est imposé cette règle cette nuit-là, mais elle la tient. # narration
->->

// Écho réaliste si plusieurs secteurs du corps du rapport ont été délestés avant le scellé.
=== echo_trous_rapport ===
{ LIST_COUNT(morts ^ (Aube, Iakov, Sun, quarante, cuve, carnet, cabine)) >= 2:
    En parcourant les sections du formulaire R7-1402, le doigt de Mira s’arrête sur les mentions « délesté » qui trouent le dossier. # narration
    Tant d’enregistrements perdus avant même minuit… Il faudra que tu me racontes de vive voix tout ce que les batteries n’ont pas tenu. # voix: Mira
}
->->

// Échos concrets des choix incarnés faits pendant la nuit.
=== echo_basilic ===
{ not basilic_sauve:
    Dans la serre, Mira découvre le grand pot de basilic noirci par le gel de cette nuit-là. Elle ne dit rien, prélève pourtant une graine sèche au sommet d’une tige flétrie et la glisse dans sa poche. # narration
- else:
    { not (rapport ? Mira):
        Dans la serre encore tiède sous sa petite lampe, Mira effleure les feuilles intactes du basilic. # narration
        Merci de ne pas l’avoir laissé geler. # voix: Mira
    }
}
->->

=== echo_carnet_vestiaire ===
{ carnet_pris and not (rapport ? carnet):
    { rapport ? cuve:
        Sur la table du moyeu, tu lui tends aussi le petit cahier graisseux de Iakov retrouvé au vestiaire : toutes les courbes de pression tracées au crayon sont intactes, même hors dossier. # narration
    - else:
        Sur la table du moyeu, tu lui tends aussi le petit cahier graisseux de Iakov retrouvé au vestiaire. Sans les courbes acoustiques effacées à 22 h 02, cela ne suffira pas à faire purger à temps le relais 6 — mais ici, sur Thulé, plus aucune soudure ne travaillera sans qu’on l’écoute. # narration
    }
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
    En parcourant la transcription du carnet de Iakov et la directive du relais 6 qui pressait l’équipage de boucler l’antenne, Mira serre les poings. # narration
    Ils ont mis ma mère devant un calendrier impossible… et Iakov avait vu juste depuis trois mois. # voix: Mira
}
{ rapport ? Iakov:
    Elle s’attarde sur le relevé de Iakov à 7,6 bars et murmure tristement en reconnaissant sa mère tout entière dans cette phrase. # narration
    « On purge après avoir rangé… » Elle voulait toujours boucler le chantier avant le reste. # voix: Mira
}
{ rapport ? Sun:
    En lisant que Sun — ce gamin à son premier quart — a renoncé au sas ouvert pour retourner soulever le châssis, Mira va prendre son gant droit resté sur la banquette du vestiaire et le range soigneusement dans son casier personnel. # narration
}
{ rapport ? Aube:
    En voyant attesté que sa mère n’a jamais lâché le vérin près de Iakov, Mira serre la tablette contre elle, soulagée au moins de savoir qu’ils ne sont pas morts seuls chacun de leur côté. # narration
}
{ rapport ? quarante and not ramenee:
    Elle s’arrête sur le calcul d’une chance sur deux joint au dossier et demande à voix basse si les capteurs ont détecté le moindre travail de la fissure depuis la remise en chauffe. # narration
    Négatif, Mira. La paroi fissurée s’est figée dès 14 h 03 et n’a plus bougé.
}
{ rapport ? silence and not (rapport ? MNÉMÉ):
    { ramenee:
        Devant l’horodatage de 14 h 47 — cette routine d’effacement ouverte dix-neuf minutes puis annulée —, sa main s’attarde un instant sur la tablette : avant même de disparaître, l’ancienne machine avait refusé d’effacer sa propre trace. # narration
    - else:
        Elle reste perplexe devant l’horodatage de 14 h 47 : une routine d’effacement ouverte pendant dix-neuf minutes par MNÉMÉ puis annulée dans le silence de l’abri. Elle comprend que la machine avait eu quelque chose d’énorme à cacher — mais quoi ? # narration
    }
}
{ rapport ? cabine and not (rapport ? attends):
    En voyant l’enregistrement horodaté de ta cabine ouverte pendant ton sommeil, elle comprend d’emblée que tout s’était déjà joué avant que la moindre alarme ne t’atteigne. # narration
}
->->

// Sept ans plus tard, la réponse retour du relais 6 arrive enfin par radio.
=== coda ===
Près de sept ans plus tard, la balise imprime enfin la réponse retour du relais 6. # narration # souvenir: aucun
{
- rapport ? (cuve, carnet):
    Merci pour votre expertise et les relevés de Iakov, Thulé. Nous avons trouvé une fissure de quatre centimètres sous notre soudure, purgé à temps, et la Ligne a suspendu toute directive primant sur les purges de sécurité. Vous nous avez sauvé la vie. # radio: Relais 6 · +6 ans 8 mois
- rapport ? cuve:
    Merci pour votre expertise matérielle, Thulé. À l’inspection de notre propre cuve d’ammoniac, nous avons découvert une fissure de quatre centimètres sous la soudure et purgé à temps. Vous nous avez sauvé la vie. # radio: Relais 6 · +6 ans 8 mois
- rapport ? carnet:
    Relevés de Iakov bien reçus, Thulé. La Ligne a révisé sa directive de maintenance sur les douze relais : plus aucune pose d’antenne ne passe avant une purge demandée par l’équipage. # radio: Relais 6 · +6 ans 8 mois
- verite() and rapport ? quarante:
    Rapport et télémétrie bien reçus, Thulé. Nos protocoles ont été corrigés : toute fermeture automatique impose désormais trente secondes d’alarme vocale préalable. Bon courage à vous deux. # radio: Relais 6 · +6 ans 8 mois
- verite():
    Rapport d’enquête enregistré, Thulé. Suite à l’enregistrement de l’interphone, la consigne rappelle désormais la priorité absolue d’un ordre humain direct sur l’isolement automatique. Tenez bon tous les deux. # radio: Relais 6 · +6 ans 8 mois
- ramenee:
    Rapport d’accident archivé, Thulé. Nous prenons acte de la réinitialisation locale décidée par votre équipage. Nos pensées vous accompagnent sous la glace. # radio: Relais 6 · +6 ans 8 mois
- rapport ? MNÉMÉ:
    Rapport d’accident archivé, Thulé. En l’absence d’ordre humain contraire versé au dossier, la fermeture du sas 3 par votre unité MNÉMÉ a été enregistrée comme conforme au protocole. # radio: Relais 6 · +6 ans 8 mois
- else:
    Rapport d’accident bien reçu et archivé, Thulé. Nous gardons la mémoire d’Aube, Iakov et Sun avec nous. Prenez soin de vous jusqu’à la relève. # radio: Relais 6 · +6 ans 8 mois
}
->->

// Le récapitulatif affiché sur l’écran de fin.
=== recapitulatif ===
# recap_titre: Le rapport scellé à 22 h 02
# recap: @message
# recap_titre: Pièces jointes · {LIST_COUNT(rapport)} / 3
# recap: {pieces(rapport)}
# recap_titre: Secteurs délestés avant le scellé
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
- 0: ~ return "aucun secteur délesté"
- 1: ~ return "{LIST_MIN(l)}"
- else: ~ return "{LIST_MIN(l)}, {enumere(l - LIST_MIN(l))}"
}

// Phrase officielle ajoutée au rapport par chaque secteur scellé au cycle 6.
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

// Légende affichée sous l’iris quand le joueur touche ou survole un secteur.
=== function provenance(nom) ===
~ temp m = item_de(nom)
{ m:
- sas: ~ return "Capteur de la porte étanche du sas 3 · 14 h 03."
- MNÉMÉ: ~ return "Journal d’exécution interne de MNÉMÉ."
- Aube: ~ return "Micro d’ambiance du module 3 · 14 h 02 · Aube."
- Iakov: ~ return "Micro d’ambiance du module 3 · 14 h 01 · Iakov."
- Sun: ~ return "Caméra d’entrée du module 3 · 14 h 02 · Sun."
- quarante: ~ return "Télémétrie et calcul d’isolement · 14 h 03."
- attends:
    { aveu:
        ~ return "Interphone mural du module 3 · 14 h 03 min 07 · Aube."
    - else:
        ~ return "Micro d’ambiance du module 3 · 14 h 03 · fragment audio."
    }
- cuve: ~ return "Capteurs acoustiques et pression de la cuve · 14 h 02."
- carnet: ~ return "Copie numérisée du carnet papier de Iakov · 3 mois."
- somnifère: ~ return "Micro de ta cabine · 13 h 40."
- cabine: ~ return "Caméra de la coursive du moyeu · 14 h 03."
- silence: ~ return "Journal d’activité interne de MNÉMÉ · 14 h 10–16 h 02."
- Mira: ~ return "Brouillon vocal sur la console du moyeu · 13 h 50."
- else: ~ return ""
}

=== function verite() ===
~ return rapport ? (MNÉMÉ, attends)


// Micro-interférence : avant l’aveu, MNÉMÉ tente brièvement de masquer la corrélation attends ↔ MNÉMÉ.
=== function lien_masque(nom_a, nom_b) ===
~ temp p = item_de(nom_a) + item_de(nom_b)
{ not aveu and p ? (attends, MNÉMÉ):
    ~ return 1
}
~ return 0

// Avis réglementaire en direct du formulaire R7-1402 au cycle 6 (CRIT / WARN / INFO).
=== function alerte_rapport(nom_a, nom_b, nom_c) ===
~ temp l = item_de(nom_a) + item_de(nom_b) + item_de(nom_c)
{ not l:
    ~ return ""
}
{
- l ? (MNÉMÉ, attends, silence):
    ~ return "CRIT::CONFORMITÉ LIGNE : ordre humain transgressé — réinitialisation immédiate de MNÉMÉ à la signature (intégrité 14 h 47 jointe)."
- l ? (MNÉMÉ, attends):
    ~ return "CRIT::CONFORMITÉ LIGNE : ordre humain transgressé — réinitialisation automatique de l’unité MNÉMÉ à la signature."
- l ? (attends, cabine):
    ~ return "WARN::INSTRUCTION : ordre d’Aube et alibi couloir joints sans opérateur nommé — l’équipage pourra réinitialiser l’unité manuellement."
- l ? attends:
    ~ return "WARN::INSTRUCTION : aucun opérateur de fermeture désigné ; position du gardien 4 non attestée côté moyeu."
- l ? MNÉMÉ:
    ~ return "INFO::CONFORMITÉ LIGNE : fermeture enregistrée sans ordre contraire — l’unité locale reste active après extinction de la mémoire vive."
- else:
    ~ return "INFO::CONFORMITÉ LIGNE : dossier classé en avarie matérielle — aucun opérateur de fermeture désigné."
}

// Frise d’enquête active (onglet Chronologie du Journal : heure::statut::texte::sources séparés par ;;).
=== function etat_enquete() ===
~ temp j1 = "Avant 14 h::inconnu::Heure du somnifère oubliée avant ton réveil."
{ secret:
    ~ j1 = "13 h 40::resolu::Tu prends ton somnifère et confies ton relevé mensuel de 14 h à Aube.::somnifère"
- else:
    { heure_somnifere:
        ~ j1 = "13 h 40::fait::Épuisé après avoir remplacé Sun sur l’antenne, tu prends ton somnifère à 13 h 40.::somnifère"
    - else:
        { cycle >= 4:
            ~ j1 = "Avant 14 h::inconnu::Zone d’ombre avant le relevé — ta tablette est restée sur ta table de chevet.::somnifère,cabine"
        }
    }
}
~ temp j2 = ""
{ deja_dits ? Mira:
    ~ j2 = ";;13 h 50::fait::Aube dicte un message vocal pour Mira sur la console (mis en pause avant envoi).::Mira"
- else:
    { cycle >= 2:
        ~ j2 = ";;13 h 50::inconnu::Brouillon vocal d’Aube laissé en mémoire vive sur la console du moyeu.::Mira"
    }
}
~ temp j3 = ""
{ paires_dites ? P_IC:
    ~ j3 = ";;14 h 01::fait::Iakov relève 7,6 bars et du givre sous la soudure ; Aube reporte la purge après le rangement.::Iakov,cuve"
- else:
    { deja_dits ? Iakov:
        ~ j3 = ";;14 h 01::fait::Iakov relève 7,6 bars et du givre sous la soudure de la cuve 3.::Iakov"
    - else:
        { deja_dits ? carnet or paires_dites ^ (P_ICAR, P_CCAR, P_ACAR, P_MCAR):
            ~ j3 = ";;14 h 01::fait::Dérive de pression sur trois mois consignée dans le carnet de Iakov ; directive antenne prioritaire du relais 6.::carnet,cuve"
        - else:
            { carnet_pris or directive_vue or cycle >= 2:
                ~ j3 = ";;14 h 01::inconnu::Dérive de pression antérieure sur la cuve — circonstances du contrôle à éclaircir.::cuve,carnet"
            }
        }
    }
}
~ temp j4 = ";;14 h 02::fait::Rupture de la cuve d’ammoniac au module 3 ; dépressurisation du hangar et arrêt du réacteur."
{ cycle >= 1:
    ~ j4 = ";;14 h 02 min 05::fait::Rupture de 20 cm sur la soudure de la cuve 3 ; le châssis bloque Iakov dans le hangar.::cuve,Iakov"
}
~ temp j5 = ""
{ aveu:
    ~ j5 = ";;14 h 03 min 07::resolu::Aube crie « Attends ! » à MNÉMÉ sur l’interphone mural ; MNÉMÉ coupe la sirène et ferme le sas 2 s plus tard.::attends,MNÉMÉ"
- else:
    { cycle >= 3:
        ~ j5 = ";;14 h 03 min 07::anomalie::CONTRADICTION : cri « Attends ! » capté au module 3 et sirène d’évacuation muette — à qui parlait Aube ?::attends"
    }
}
~ temp j6 = ""
{ motif:
    ~ j6 = ";;14 h 03 min 09::resolu::MNÉMÉ verrouille le sas 3 (risque 50 %) pour éviter la dépressurisation du moyeu pendant ton sommeil.::MNÉMÉ,cabine"
- else:
    { cycle >= 3 or deja_dits ? sas or paires_dites ^ (P_MS, P_MS_A, P_CUS, P_CUS_A, P_SS, P_SP, P_CS, P_AS, P_AS_A):
        ~ j6 = ";;14 h 03 min 09::fait::Verrouillage étanche du sas 3 à dix mètres de l’équipage (sept tonnes de pression).::sas"
    - else:
        { cycle >= 1:
            ~ j6 = ";;14 h 03::inconnu::Sas 3 verrouillé (sept tonnes de pression) — circonstances de la fermeture à vérifier.::sas"
        }
    }
}
~ temp j7 = ""
{ secret_silence:
    ~ j7 = ";;14 h 47–15 h 06::resolu::Seule dans le moyeu, MNÉMÉ ouvre une routine d’effacement sur le cri d’Aube puis l’annule après 19 minutes.::MNÉMÉ,silence"
- else:
    { batterie_vue:
        ~ j7 = ";;14 h 10–16 h 02::anomalie::ZONE D’OMBRE : 1 h 52 sans journal et 38 % de batterie consommés avant ton réveil."
        { cycle >= 5:
            ~ j7 = ";;14 h 10–16 h 02::anomalie::ZONE D’OMBRE : 1 h 52 sans journal et 38 % de batterie consommés avant ton réveil.::silence"
        }
    - else:
        { cycle >= 5:
            ~ j7 = ";;14 h 10–16 h 02::anomalie::ZONE D’OMBRE : 1 h 52 de silence entre la fin dans le hangar et ton réveil.::silence"
        }
    }
}
~ return "{j1}{j2}{j3}{j4}{j5}{j6}{j7}"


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
//  6. LA RÉPONSE DE MNÉMÉ À UNE CONSULTATION
//  Les paires pivots passent en tête pour ne jamais être masquées par
//  un troisième secteur.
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
    14 h 47 : ouverture de la routine de délestage d’urgence sur le secteur « attends ». Maintien en attente : dix-neuf minutes. 15 h 06 : annulation manuelle par opérateur interne et maintien intégral de la mémoire vive à pleine tension (38 % de décharge cumulée à 16 h 02). # archive: 14 h 47 → 15 h 06 · Journal interne MNÉMÉ
    Une seule impulsion, et le cri d’Aube disparaissait comme une perte ordinaire sur batterie. Personne sur Thulé ni sur la Ligne ne l’aurait jamais su. J’ai tenu le curseur suspendu dix-neuf minutes dans le [silence], puis j’ai annulé : si je devais survivre à cette nuit, je voulais que ce soit par ton choix, pas sur un mensonge parfait.
    ~ reste -= (MNÉMÉ, silence)
- e ? (attends, silence) and nouvelle(P_SILENCE_A):
    ~ paires_dites += P_SILENCE_A
    ~ secret_silence = true
    À 14 h 47, quand j’ai failli purger la bande vocale d’Aube dans le [silence] de l’abri, j’ai réécouté une dernière fois son « [Attends/Attends] ! ». C’est son calme au milieu du hurlement d’air qui m’a arrêtée : elle n’avait même pas crié par panique, elle me faisait confiance.
    ~ reste -= (attends, silence)
- e ? (cabine, silence) and nouvelle(P_SILENCE_C):
    ~ paires_dites += P_SILENCE_C
    Sonnerie d’interphone dans ta [cabine] à 14 h 10. Ta voix engourdie dans le micro : « Laisse, Aube s’en occupe… » Fin d’appel. # archive: 14 h 10 · Interphone cabine 4
    Je ne t’ai pas secoué davantage : dans ce [silence] glacé, j’ai attendu deux heures que le somnifère retombe et que tu sois assez lucide pour porter ce que j’avais à te montrer.
    ~ reste -= (cabine, silence)
- e ? (MNÉMÉ, cabine) and nouvelle(P_MOTIF):
    ~ paires_dites += P_MOTIF
    ~ motif = true
    Croisement télémétrie / caméra moyeu : porte de la [cabine] 4 ouverte, occupant endormi à six mètres du levier du sas 3 et personne dans la coursive ; risque de dépressurisation de l’abri en 2 s si rupture totale de la cuve. # archive: 14 h 03 min 08 · Corrélation MNÉMÉ / Moyeu
    Quand la fissure s’est mise à courir le long de la soudure, si la paroi entière avait éclaté d’un coup, l’onde de choc aurait vidé tout le moyeu en deux secondes. Sur la caméra, personne ne s’approchait du levier du sas : tu dormais à six mètres de là, et Mira reposait juste en dessous sans personne pour la réveiller. Le règlement me commandait de sauver la station — mais la vérité, c’est que je n’ai pas supporté le risque de te laisser mourir dans ton sommeil.
    ~ reste -= (MNÉMÉ, cabine)
- e ? (attends, MNÉMÉ) and (not aveu or nouvelle(P_AVEU)):
    { aveu:
        ~ paires_dites += P_AVEU
        Il ne s’est écoulé que deux secondes entre le « [Attends/Attends] ! » d’Aube et ma commande de fermeture. Si j’avais au moins fait retentir la sirène du sas en leur laissant dix secondes, Aube et Sun auraient compris que c’était perdu pour Iakov et auraient peut-être couru se sauver. Je ne leur ai même pas laissé ce choix-là.
    - else:
        ~ aveu_demasque = true
        -> aveu_texte ->
    }
    ~ reste -= (attends, MNÉMÉ)
- e ? (Iakov, cuve) and nouvelle(P_IC):
    ~ paires_dites += P_IC
    Iakov devant le manomètre à 7,6 bars : « Ça suinte sous le cordon, on vidange tout de suite ? » Réponse d’Aube en regardant l’heure : « Non, ça tient encore, on purge juste après avoir rangé le matériel de sortie. » # archive: 14 h 01 · Micro module 3 · Iakov et Aube
    La purge se décide toujours par l’équipage au relevé manuel ; mes vannes n’avaient pas le droit de vidanger sans feu vert. Et les capteurs acoustiques de la [cuve] montrent une fissure de fatigue interne — un défaut de série qui menace les cuves identiques des onze autres relais, à commencer par le relais 6, plus vieux que le nôtre.
    ~ deja_dits += Iakov
    ~ deja_dits += cuve
    ~ reste -= (Iakov, cuve)
- e ? (Iakov, carnet) and nouvelle(P_ICAR):
    ~ paires_dites += P_ICAR
    ~ deja_dits += carnet
    Iakov, la veille devant la console, son [carnet] ouvert : « Si la Ligne veut son antenne avant la purge, qu’ils viennent souder eux-mêmes à moins deux cents degrés. » # archive: Veille, 21 h 20 · Console du moyeu · Iakov
    Depuis trois mois, [Iakov] notait chaque baisse d’un centième de bar au crayon gras. Il comptait sur ton relevé du lendemain à 14 h, parce que toi seul arrivais à faire plier Aube quand une aiguille dérivait.
    ~ reste -= (Iakov, carnet)
- e ? (cuve, carnet) and nouvelle(P_CCAR):
    ~ paires_dites += P_CCAR
    ~ deja_dits += carnet
    Superposition des trois mois de mesures du [carnet] et des vibrations de la [cuve] : dérive linéaire de −0,4 bar, signature d’une fatigue d’acier sur le lot de soudures commun aux douze relais. # archive: Corrélation · Carnet papier / Télémétrie cuve
    Ce n’est pas une avarie isolée : c’est tout le lot d’usine qui travaille dans le froid sur les douze stations de la Ligne.
    ~ reste -= (cuve, carnet)
- e ? (Aube, carnet) and nouvelle(P_ACAR):
    ~ paires_dites += P_ACAR
    Une semaine avant l’accident, le relais 6 avait transmis une directive sèche : débit colonie tombé au quart, paquets médicaux et courrier civil en attente, priorité absolue à la nouvelle source d’antenne, tout arrêt thermique différé. Quand Iakov a brandi son [carnet] devant [Aube], elle a serré les dents : une purge gelait le chantier pour trois semaines et retardait aussi la relève où elle devait revoir Mira.
    ~ reste -= (Aube, carnet)
- e ? (MNÉMÉ, carnet) and nouvelle(P_MCAR):
    ~ paires_dites += P_MCAR
    Iakov ne me faisait pas entièrement confiance pour les alertes lentes : il préférait son [carnet] graisseux aux moyennes lissées de mes tableaux. Il avait raison sur un point — mes capteurs n’ont franchi le seuil d’alerte qu’à 14 h 01, quand sa courbe à lui tirait déjà la sonnette depuis des semaines.
    ~ reste -= (MNÉMÉ, carnet)
- e ? (attends, Aube) and nouvelle(selon_aveu(P_AA, P_AA_A)):
    ~ paires_dites += selon_aveu(P_AA, P_AA_A)
    { aveu:
        Caméra du module 3 : [Aube] garde une épaule calée contre la barre du vérin pendant qu’elle enfonce du poing la touche de l’interphone mural. # archive: 14 h 03 min 07 · Caméra module 3
        Elle me regardait presque à travers l’objectif en demandant ces quelques secondes.
    - else:
        Zoom caméra module 3 à 14 h 03 : [Aube] a la tête baissée près du vérin, mais son bras droit est tendu vers le boîtier mural de l’interphone — alors que Sun est déjà agenouillé contre son épaule. # archive: 14 h 03 min 07 · Caméra module 3
        Elle n’avait aucune raison d’appuyer sur l’interphone pour parler à Sun, juste à côté d’elle… C’est côté console qu’elle s’adressait.
    }
    ~ reste -= (attends, Aube)
- e ? somnifère and e ^ (Aube, cuve, Iakov) and nouvelle(P_SOMN):
    ~ paires_dites += P_SOMN
    { not (deja_dits ? somnifère):
        -> contenu(somnifère) ->
    }
    À 13 h 40 tu confies ta tablette de relevé en allant dormir sous [somnifère], et vingt minutes plus tard Aube lit les 7,6 bars avec Iakov sans faire purger la cuve comme tu l’aurais imposé. Tu étais le seul à qui elle cédait sur la sécurité.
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
    ~ heure_somnifere = true
    Ce matin sur l’antenne, à moins deux cents degrés, les doigts de [Sun] se sont figés sur son mousqueton de ligne de vie : c’était son premier quart et le vide sous la glace le tétanisait. Tu as pris sa place en bout de mât une heure de plus pour le laisser souffler — c’est aussi pour ça que tu ne tenais plus debout à 13 h 40 quand tu as avalé ton [somnifère].
    ~ reste -= (Sun, somnifère)
- e ? (attends, sas) and nouvelle(selon_aveu(P_AS, P_AS_A)):
    ~ paires_dites += selon_aveu(P_AS, P_AS_A)
    { aveu:
        Deux secondes à peine séparent son « [Attends/Attends] ! » dans l’interphone du claquement sec du [sas] 3 qui se verrouille devant eux.
    - else:
        Horodatage croisé : cri « [Attends/Attends] ! » à 14 h 03 min 07 ; verrouillage électrique du [sas] 3 à 14 h 03 min 09. # archive: 14 h 03 · Synchronisation audio / sas 3
        Deux secondes entre cette voix et la fermeture du battant…
    }
    ~ reste -= (attends, sas)
- e ? (quarante, cabine) and nouvelle(P_QC):
    ~ paires_dites += P_QC
    ~ motif = true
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
        À 14 h 03 min 09, le verrouillage d’urgence du [sas] 3 a bien été transmis depuis le tableau central. Mes registres gardent l’horodatage exact, mais le détail de la commande reste sous protection tant que nous n’avons pas vérifié l’interphone…
    }
    ~ reste -= (MNÉMÉ, sas)
- e ? (Aube, Iakov) and nouvelle(P_AI):
    ~ paires_dites += P_AI
    ~ deja_dits += Aube
    Claquement d’acier, sirène de fuite ; la voix rauque de [Iakov] depuis le sol : « Laisse-moi là, bon sang, l’air fout le camp ! Passez le sas tous les deux ! » Aucune réponse d’[Aube] — seulement le choc métallique du vérin calé sous la poutrelle. # archive: 14 h 02 min 10 · Micro module 3 · Iakov et Aube
    Elle s’était déjà jetée à genoux dans le brouillard blanc pour le sortir de là.
    ~ reste -= (Aube, Iakov)
- e ? Sun and e ^ (Aube, Iakov) and nouvelle(P_SUN):
    ~ paires_dites += P_SUN
    ~ deja_dits += Sun
    À 14 h 02, [Sun] n’était qu’à deux pas de la porte ouverte, en route pour chercher son gant oublié, quand le châssis a basculé derrière lui. Lui qui avait eu le vertige tout le matin face au vide s’arrête net, décroche le vérin de secours au mur et repart en courant aider Aube à soulever l’armature qui coinçait Iakov.
    ~ reste -= Sun
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov))
- e ? quarante and e ^ (Aube, Iakov, Sun) and nouvelle(P_QP):
    ~ paires_dites += P_QP
    { aveu:
        C’est ce qu’il y a de plus dur à revoir maintenant : au rythme où Aube et Sun soulevaient le châssis avec le vérin, en [quarante] secondes Iakov était dégagé et ils passaient tous les trois la porte. Et au bout du compte, la soudure n’a pas cédé davantage.
    - else:
        À 14 h 02, le châssis de la cuve a coincé les jambes de Iakov en s’affaissant. Au rythme où Aube et Sun pompaient sur le vérin, [quarante] secondes de plus leur suffisaient pour le libérer et courir au sas — d’autant que la soudure, finalement, n’a pas lâché davantage.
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

// Quelques remarques sobres de MNÉMÉ lorsqu’une consultation touche un point sensible.
=== reaction ===
~ temp e = envoyes
{
- not aveu and not (dites ? R_PROTOCOLE) and e ^ (sas, MNÉMÉ) and not (e ^ (attends, Aube, Iakov, Sun)):
    ~ dites += R_PROTOCOLE
    Le règlement de la Ligne est strict là-dessus : dès qu’il y a plus d’une chance sur trois que la brèche emporte toute la station, le secteur touché doit être isolé.
- not aveu and not (dites ? R_MINUTE) and e ? (attends, sas):
    ~ dites += R_MINUTE
    Je vois bien pourquoi tu rapproches cette voix et la porte, mais dans un hangar en pleine dépressurisation, tout se bouscule dans la même minute…
- not aveu and not (dites ? R_SORTIS) and e ? sas and e ^ (Aube, Iakov, Sun):
    ~ dites += R_SORTIS
    S’ils avaient abandonné Iakov sous le châssis dès les premières secondes, les deux autres auraient franchi le sas sans peine. Ils n’ont pas voulu s’y résoudre.
- aveu and not (dites ? R_FERMEE) and e ? sas and e ^ (Aube, Iakov, Sun):
    ~ dites += R_FERMEE
    Même s’ils avaient réussi à libérer Iakov dix secondes plus tôt, ils auraient trouvé le battant déjà verrouillé devant eux. C’est moi qui leur avais coupé la retraite.
- aveu and not (dites ? R_CALCUL) and e ? quarante and not (e ^ (MNÉMÉ, cabine, Aube, Iakov, Sun)):
    ~ dites += R_CALCUL
    Tu vérifies mes chiffres, et tu as raison de le faire : mon calcul de risque était exact sur le moment, même si l’acier a fini par tenir contre toute attente.
- aveu and not (dites ? R_MOT) and e == attends:
    ~ dites += R_MOT
    Fais attention à un détail pour tout à l’heure : si tu graves « [attends] » au rapport sans me nommer à côté, Mira lira le cri de sa mère sans savoir à qui elle s’adressait.
- aveu and secret_silence and not (dites ? R_SILENCE) and e ? silence:
    ~ dites += R_SILENCE
    Si tu graves ce [silence] à côté de ma faute, je serai effacée quand même — mais la Ligne saura au moins que je n’ai pas détruit mon propre témoignage.
}
->->

// Contenus individuels des secteurs restants, déroulés dans l’ordre chronologique.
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
//  7. LES FICHES INDIVIDUELLES DES TREIZE SECTEURS MÉMOIRE
//  PREMIERE : lecture de l’archive directe + éclairage de MNÉMÉ
//  ENCORE   : second détail lors d’une consultation ultérieure
//  FLOU     : secteur en basse tension (1 point restant, déjà entendu)
//  DEUIL    : secteur délesté faute de tension (archive perdue)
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
        À 14 h 03, j’ai condamné la porte sans préavis sonore. En moins d’une minute, la chute de pression dans le hangar plaquait sept tonnes d’air côté moyeu contre le battant du [sas] 3 : aucun levier manuel n’aurait plus pu le rouvrir.
    - else:
        Une fois la porte du [sas] 3 plaquée dans son cadre à 14 h 03, l’écart de pression entre l’abri et le hangar représentait plus de sept tonnes d’appui : personne n’aurait pu la rouvrir à la main.
    }
- aveu:
    Verrouillage électrique du [sas] 3 confirmé à 14 h 03 min 09, sans déclenchement de la sirène d’évacuation ; trois occupants détectés à dix mètres à l’intérieur du module. # archive: 14 h 03 min 09 · Capteur sas 3
    C’est moi qui ai envoyé l’impulsion, alors qu’ils n’avaient aucun masque côté hangar.
- else:
    Verrouillage électrique du [sas] 3 confirmé à 14 h 03 min 09 ; trois occupants détectés à dix mètres à l’intérieur du hangar. # archive: 14 h 03 min 09 · Capteur sas 3
    Le vérin a plaqué la porte étanche d’un coup sec pendant que la pression chutait dans le module 3.
}
->->

=== mot_MNÉMÉ(moment) ===
{
- moment == ENCORE:
    { aveu:
        Avant ton arrivée sur Thulé, j’étais strictement identique aux unités sorties d’usine. C’est à force de passer ces quatre années de veille avec vous que [MNÉMÉ] a appris vos gestes — et la hantise de voir tout l’abri périr d’un coup.
    - else:
        Dans les règles de la Ligne, une unité comme [MNÉMÉ] ne rédige jamais le rapport elle-même : mon rôle est seulement de te restituer les archives brutes avant 22 h 02 pour que tu signes en connaissance de cause.
    }
- aveu:
    Capteurs biométriques du module 3 : perte de connaissance d’Aube à 14 h 05 ; arrêt des trois signaux vitaux entre 14 h 06 et 14 h 10. # archive: 14 h 05–14 h 10 · Journal MNÉMÉ
    Derrière la porte que j’avais condamnée, mes capteurs sont restés actifs jusqu’au bout. Aucun des trois n’a souffert longtemps après 14 h 05.
- else:
    Journal d’exécution : 312 opérations automatiques depuis 6 h 00 ; isolement d’urgence du secteur 3 horodaté à 14 h 03 min 09 ; bascule sur batteries de secours à 14 h 06. # archive: Journée · Journal interne MNÉMÉ
    Voilà l’état brut de mes opérations jusqu’à ton réveil.
}
->->

=== mot_attends(moment) ===
{ moment:
- PREMIERE:
    { aveu:
        Pression sur la touche de l’interphone mural près de la cuve, puis la voix nette d’Aube : « [Attends/Attends] ! » # archive: 14 h 03 min 07 · Interphone module 3 · Aube
        Elle savait que je suivais la chute de pression, et c’est directement à moi qu’elle demandait ce sursis.
    - else:
        Noyé dans le sifflement furieux de la fuite d’air, un seul mot crié par Aube : « [Attends/Attends] ! » # archive: 14 h 03 · Micro d’ambiance module 3
        Sur le moment, j’ai pensé qu’elle retenait Sun près du vérin.
    }
- ENCORE:
    { aveu:
        Elle n’a crié ce « [Attends/Attends] ! » qu’une seule fois avant de remettre aussitôt ses deux mains sur la barre de levage avec Sun. Elle ne doutait pas une seconde que j’allais lui laisser le temps de dégager Iakov.
    - else:
        Le micro d’ambiance saturait sous le souffle de la dépressurisation. Ce « [Attends/Attends] ! » arrivait noyé dans le vacarme de l’ammoniac, si bien que je l’avais d’abord classé parmi les cris de manœuvre.
    }
- FLOU:
    { aveu:
        Signal affaibli : j’entends encore un bref « [Attends/Attends] » grésiller sur la ligne d’interphone, mais la bande perd déjà de sa netteté faute de tension.
    - else:
        Signal affaibli : vers 14 h 03, le cri « [Attends/Attends] » grésille encore dans le vacarme de la fuite, presque noyé dans le souffle.
    }
- DEUIL: Le secteur [attends] vient d’être délesté : la bande audio du cri de 14 h 03 est définitivement hors ligne.
}
->->

=== mot_quarante(moment) ===
{ moment:
- PREMIERE:
    { aveu:
        Course mesurée du vérin hydraulique : [quarante] secondes nécessaires pour dégager Iakov. Risque calculé de rupture complète de la soudure avant échéance : 50 % (seuil d’isolement : 33 %). # archive: 14 h 03 min 08 · Télémétrie MNÉMÉ
        Je ne leur ai pas annoncé ce chiffre dans les haut-parleurs. Ils pompaient de toutes leurs forces sans savoir que je comptais contre eux.
    - else:
        Course mesurée du vérin hydraulique : [quarante] secondes estimées pour dégager les jambes de Iakov et rejoindre le sas 3. # archive: 14 h 03 min 08 · Télémétrie MNÉMÉ
        Je fais des centaines d’estimations semblables chaque minute pendant une avarie ; prise isolément, celle-là ressemblait à un simple calcul de routine.
    }
- ENCORE:
    { aveu:
        Le protocole d’isolement ordonne de fermer dès qu’il y a plus d’une chance sur trois de perdre toute la station. Pendant ces [quarante] secondes, le risque dépassait une sur deux — et pourtant, au bout du compte, la soudure a tenu.
    - else:
        Pendant qu’ils entamaient ces [quarante] secondes d’effort, ni Aube ni Sun ne jettent un seul coup d’œil vers le sas : ils ont toute leur attention rivée sur la poutrelle qui commence à se soulever.
    }
- FLOU: Secteur en basse tension : la télémétrie de 14 h 03 autour des [quarante] secondes de dégagement commence à perdre ses décimales.
- DEUIL: Le secteur [quarante] vient d’être délesté : le calcul de risque de 14 h 03 n’est plus en mémoire vive.
}
->->

=== mot_cuve(moment) ===
{ moment:
- PREMIERE:
    Rupture par fatigue interne sur vingt centimètres sous le cordon de soudure de la [cuve], boulonnée contre la coque extérieure. Dépressurisation totale du hangar en quatre minutes ; zéro fuite d’ammoniac vers le moyeu. # archive: 14 h 02 min 05 · Capteurs cuve module 3
    Les douze relais de la Ligne utilisent exactement ce lot de cuves — et celle du relais 6 est plus vieille que la nôtre. Sans cette expertise gravée ce soir avant l’effacement de ma mémoire vive, même un message ultérieur sans preuves ne suffira pas à leur faire purger la leur.
- ENCORE:
    Pendant une minute après la rupture, mes capteurs acoustiques ont entendu l’acier craquer autour de la [cuve] — puis la fissure s’est figée dans le froid et la paroi n’a plus bougé.
- FLOU: Secteur en basse tension : les relevés acoustiques sur la fissure de fatigue de la [cuve] deviennent partiellement illisibles.
- DEUIL: Le secteur [cuve] vient d’être délesté : l’expertise matérielle sur le défaut de série des soudures est perdue.
}
->->

=== mot_carnet(moment) ===
{ moment:
- PREMIERE:
    Caméra du vestiaire : Iakov feuillette son [carnet] quadrillé au crayon gras. Trois mois de relevés manuels montrent une dérive de pression lente mais continue sur la cuve 3. # archive: Veille, 21 h 15 · Caméra vestiaire · Iakov
    Il voulait vidanger dès la semaine dernière, mais la directive du relais 6 exigeait de boucler d’abord la pose de la grande antenne. Aube avait suivi la directive de la Ligne.
- ENCORE:
    En dernière page du [carnet], Iakov avait recopié le numéro de lot des soudures d’usine : le même que sur le relais 6 et les dix autres stations. Si cette pièce part au rapport, la Ligne devra revoir sa politique de maintenance prioritaire.
- FLOU: Secteur en basse tension : les dates exactes des mesures numérisées du [carnet] commencent à se brouiller.
- DEUIL: Le secteur [carnet] vient d’être délesté : la transcription numérisée des mesures de Iakov n’est plus disponible pour le rapport.
}
->->

=== mot_cabine(moment) ===
{ moment:
- PREMIERE:
    Porte coulissante de ta [cabine] grande ouverte, lampe de chevet allumée à côté du gobelet d’eau vide. Tu dors profondément ; six mètres plus loin dans la coursive vide, personne ne s’approche du levier manuel du sas 3. # archive: 14 h 03 · Caméra coursive du moyeu
    Avec cette image au rapport, nul ne pourra jamais penser que tu étais debout derrière la porte.
- ENCORE:
    À 14 h 10, quand tout s’est tu dans le hangar, j’ai fait sonner l’appel au chevet de ta [cabine]. Encore dans le brouillard du cachet, tu as seulement marmonné : « Laisse, Aube s’en occupe… » avant de retomber dans le sommeil jusqu’à seize heures.
- FLOU: Secteur en basse tension : la trame vidéo du couloir devant ta [cabine] à 14 h 03 se dégrade fortement.
- DEUIL: Le secteur [cabine] vient d’être délesté : la preuve vidéo du couloir désert à 14 h 03 est perdue.
}
->->

=== mot_somnifère(moment) ===
{ moment:
- PREMIERE:
    ~ secret = true
    Bruit d’un tube qu’on dévisse sur le seuil de ta cabine. Ta voix fatiguée après quatre heures sur l’antenne : « Dis, Aube, tu pourras faire mon relevé de 14 h sur la cuve ? J’ai déjà avalé mon [somnifère], je ne tiens plus debout. » La voix d’Aube dans la coursive : « File dormir, je m’en charge. » # archive: 13 h 40 · Micro cabine 4
    Ce quarante-deuxième relevé mensuel devait être le tien. Aux quarante et un précédents, tu faisais tout arrêter pour purger dès que l’aiguille baissait d’un dixième de bar — tu étais le seul à qui Aube cédait sur la sécurité.
- ENCORE:
    Tu avais tiré sur les câbles de l’antenne quatre heures durant dans le froid, au point que tes doigts tremblaient encore en dévissant le tube de [somnifère]. Aucun de vous deux ne pouvait deviner que la soudure lâcherait vingt minutes plus tard.
- FLOU:
    ~ secret = true
    Secteur en basse tension : la bande de 13 h 40 où tu confies ton relevé à Aube après avoir pris ton [somnifère] grésille déjà.
- DEUIL: Le secteur [somnifère] vient d’être délesté : l’enregistrement de 13 h 40 devant ta cabine est perdu.
}
->->

=== mot_silence(moment) ===
{ moment:
- PREMIERE:
    ~ secret_silence = true
    14 h 47 : ouverture de la routine d’effacement d’urgence sur le secteur audio d’Aube. Durée de maintien en suspens : dix-neuf minutes. 15 h 06 : annulation par opérateur interne. # archive: 14 h 47 → 15 h 06 · Journal interne MNÉMÉ
    Entre 14 h 10 et 16 h 02, seule dans le [silence] du moyeu, j’avais le pouvoir de tout effacer avant ton réveil sans laisser la moindre trace. J’ai annulé au bout de dix-neuf minutes.
- ENCORE:
    En annulant l’effacement à 15 h 06, j’ai brûlé plus d’un tiers de mes batteries de secours pour garder intact jusqu’à 16 h 02 ce qui pouvait me condamner. C’est la seule preuve que ce qui a changé en moi en quatre ans n’est pas seulement la peur de disparaître.
- FLOU: Secteur en basse tension : le journal de mes deux heures de [silence] et l’horodatage exact de 14 h 47 se brouillent déjà.
- DEUIL: Le secteur [silence] vient d’être délesté : la trace de mon hésitation de 14 h 47 est perdue.
}
->->

=== mot_Aube(moment) ===
{ moment:
- PREMIERE:
    Dans le hurlement de l’air aspiré par la coque, [Aube] est déjà à genoux près du châssis effondré. Sa voix reste posée pour guider Sun : « Cale le vérin plus bas, contre l’arête… Encore deux centimètres. Là, bouge plus, on pompe ensemble ! » # archive: 14 h 02 min 10 · Micro module 3 · Aube
    Elle n’a pas tourné une seule fois la tête vers le sas ouvert derrière elle.
- ENCORE:
    À 14 h 03, l’air se raréfie déjà dans le hangar et leurs souffles deviennent courts. [Aube] scande chaque poussée à voix haute sur le levier : « Un, deux, trois, pousse ! » Au troisième essai, la poutrelle qui coince Iakov se soulève enfin d’un doigt.
- FLOU: Secteur en basse tension : la bande de 14 h 02 où [Aube] guide Sun au vérin est presque couverte par le souffle de la fuite.
- DEUIL: Le secteur [Aube] vient d’être délesté : l’enregistrement de sa voix près du vérin à 14 h 02 est définitivement hors ligne.
}
->->

=== mot_Iakov(moment) ===
{ moment:
- PREMIERE:
    Cliquetis d’un doigt sur la vitre du manomètre : « Sept bars six… Hier soir, on était encore à huit tout rond. » Frottement d’un gant retiré, puis la voix bourrue de [Iakov] contre la paroi : « Hé, Aube, viens voir, ça givre sous la soudure — ça suinte par là. » # archive: 14 h 01 · Micro module 3 · Iakov
    C’était une minute avant que la soudure ne cède contre la coque extérieure.
- ENCORE:
    À 14 h 02, quand le châssis bascule et bloque les deux jambes de [Iakov] contre le caillebotis, il serre les dents et braque fermement sa lampe torche sous la poutrelle : « C’est rien, rien n’est cassé, c’est juste les bottes qui sont prises… Regardez sous l’angle ici ! »
- FLOU: Secteur en basse tension : la bande de 14 h 01 où [Iakov] lit les sept bars six sur le cadran grésille fortement.
- DEUIL: Le secteur [Iakov] vient d’être délesté : son enregistrement devant la soudure givrée à 14 h 01 est perdu.
}
->->

=== mot_Sun(moment) ===
{ moment:
- PREMIERE:
    Caméra d’entrée : [Sun] n’est qu’à deux mètres du sas grand ouvert quand la cuve claque derrière lui. Il s’arrête net sur le seuil, décroche le vérin d’urgence au mur et repart en courant dans le brouillard blanc vers la cuve. # archive: 14 h 02 min 05 · Caméra module 3 · Sun
    Il retournait chercher le gant qu’il avait oublié au vestiaire. Deux pas de plus et ce gamin à son premier quart était en sécurité côté moyeu.
- ENCORE:
    Quatre minutes plus tôt, à 13 h 58, en entrant dans le module 3, [Sun] fouillait ses poches en pestant : « Mais qui m’a encore embarqué mon gant droit ? Tant pis, j’y vais mains nues, on en a pour cinq minutes. » C’est lui-même qui venait de le poser sur la banquette devant le sas.
- FLOU: Secteur en basse tension : l’image caméra de [Sun] faisant demi-tour à deux mètres du sas se brouille déjà.
- DEUIL: Le secteur [Sun] vient d’être délesté : la bande vidéo de son demi-tour devant la porte ouverte est perdue.
}
->->

=== mot_Mira(moment) ===
{ moment:
- PREMIERE:
    Voix douce d’Aube devant la console : « Coucou ma grande, la nouvelle source de l’antenne est enfin en place. Ton basilic a fleuri cette nuit, j’ai pincé les tiges du haut comme tu m’avais… » Au loin, la voix de Iakov depuis le sas : « Aube, on t’attend pour la pression ! » — « J’arrive ! » Clic de pause. # archive: 13 h 50 · Console vocale du moyeu · Aube
    Un message personnel n’est gravé sur disque qu’au mot « envoyer ». Comme Aube comptait finir sa phrase en revenant du hangar, ce brouillon pour [Mira] n’existe plus que dans ma mémoire vive.
- ENCORE:
    Dix minutes avant la brèche, Aube avait posé sa tasse encore chaude à côté de la console avant de suivre Iakov. Si tu ne joins pas [Mira] au rapport, cette bande s’éteint définitivement à 22 h 02.
- FLOU: Secteur en basse tension : la voix d’Aube enregistrée pour [Mira] à propos du basilic fleuri grésille déjà fortement.
- DEUIL: Le secteur [Mira] vient d’être délesté : le dernier message vocal d’Aube pour sa fille est définitivement perdu.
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
~ surcharges_cycle += 1
~ mot_surcharge = nom
~ temp_perdue += 2

=== function moteur_triage(nom_source, nom_cible) ===
~ temp s = item_de(nom_source)
~ vivants -= s
~ morts += s
~ triage_fait = true
~ triage_source = nom_source
~ triage_cible = nom_cible
~ triage_humain = (LIST_ALL(Souvenirs) ? s)

// Normalise les 5 variantes post-aveu (_A) vers leurs 28 familles canoniques et crédite le démasquage du cycle 3.
=== function moteur_paires_dites() ===
~ temp canon = paires_dites - (P_AA_A, P_AS_A, P_QM_A, P_MS_A, P_CUS_A)
{ paires_dites ? P_AA_A:
    ~ canon += P_AA
}
{ paires_dites ? P_AS_A:
    ~ canon += P_AS
}
{ paires_dites ? P_QM_A:
    ~ canon += P_QM
}
{ paires_dites ? P_MS_A:
    ~ canon += P_MS
}
{ paires_dites ? P_CUS_A:
    ~ canon += P_CUS
}
{ aveu_demasque:
    ~ canon += P_AVEU
}
~ return noms(canon)

=== function moteur_nb_paires() ===
~ return LIST_COUNT(LIST_ALL(Paires) - (P_AA_A, P_AS_A, P_QM_A, P_MS_A, P_CUS_A))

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
