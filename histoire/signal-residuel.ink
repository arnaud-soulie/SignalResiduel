// =====================================================================
//  SIGNAL RÉSIDUEL — l’histoire : « Le témoin »
//  Ce fichier contient tout le texte du jeu : lexique, base du rapport,
//  cycles, réponses de MNÉMÉ et fins. Il s’ouvre dans Inky.
//  Bible : bible.md. Les choix de l’histoire : choix.md (même dossier).
//
//  Aide-mémoire (détails dans docs/03-guide-edition-texte.md) :
//    [mot]            mot du lexique : en or s’il est vivant, en glyphes s’il est mort
//    [mot/autre]      si le mot est mort, MNÉMÉ dit « autre » à la place
//    # narration      en fin de ligne : texte de narration (console)
//    # terre          en fin de ligne : réponse reçue de la Terre
//    # ajoute: a, b   en fin de ligne : ces mots apparaissent dans le nuage
//    # decode: 1      décode la ligne 1 du message terrien (1 à 4)
//    # horloge: 05:20 / pic / calme
//    # tempete: 0.45  intensité de 0 à 1 (1.4 au pic)
//    # faisceau: a, b lance un faisceau qui emporte ces mots (un tag par faisceau)
//    # fin: Titre     et  # resume: texte   pour l’écran final
//    # recap_titre: … puis # recap: …   blocs du récapitulatif de l’écran final
//                     (@message = le bandeau, avec ses mots morts en ▒▒▒)
//    # energie: 0.6   niveau d’énergie de 0 à 1 (lumière du décor et de MNÉMÉ)
//    # consigne: …    remplace la consigne sous le nuage pour la prochaine relecture
//    # relu: a, b     ces mots remontent à vie_relu, comme relus (et sortent de faibles)
//    -> relire ->     le joueur pose 1 à 3 mots, MNÉMÉ réagit
//    -> corroder ->   les mots non relus se corrompent, certains meurent
//    -> deuils ->     MNÉMÉ pleure les mots morts depuis la dernière fois
//  Tests utiles :  vivants ? Lise   /   envoyes ? (Lise, berceuse)
//                  morts ? venez    /   LIST_COUNT(vivants ^ LIST_ALL(Cles))
//  Propre à cette histoire :
//    provenance(nom)      légende affichée quand on touche un mot
//    phrase_rapport(nom)  phrase qu’un mot ajoute au rapport (tour 5)
//    faibles              mots tombés à 1 point : leurs répliques perdent en précision
//    rapport              mots scellés au tour 5 : ils décident de la fin
//    {dater(H1403):14 h 03. }   l’heure ne s’écrit que si le moment change
//                         dans la réponse en cours (une heure au plus par moment)
// =====================================================================


// ---------------------------------------------------------------------
//  0. L’HABILLAGE
//  Ces tags doivent rester tout en haut du fichier, avant le premier
//  texte. Ils donnent les libellés fixes de l’interface. On peut répéter
//  « pitch » et « regle » pour faire plusieurs paragraphes.
// ---------------------------------------------------------------------
# titre: Signal Résiduel
# decor: glace
# lieu: Thulé · relais 7 de la Chaîne
# bandeau: Rapport à la Chaîne · scellé au dernier cycle
# horloge_avant: Coupure à 22:02 · il est
# horloge_pic: 22:02 · coupure
# horloge_calme: Mémoire vive éteinte
# pitch: Thulé, un relais radio ancré dans un bloc de glace, à trois années-lumière de tout. Il y a deux heures, une cuve a cédé. Trois morts. Tu dormais.
# pitch: MNÉMÉ, l’IA du relais, a tout vu. Ses souvenirs de l’après-midi ne sont écrits nulle part : à 22 h 02, faute d’énergie, ils s’éteignent.
# regle: À chaque cycle, donne-lui un à trois mots. Un mot : elle te rend le souvenir. Deux : ce qui les relie. Un mot que tu ne demandes pas pâlit, puis se perd.
# regle: Au dernier cycle, tu signes le rapport avec trois mots au plus. Eux seuls resteront.
# bouton: Se réveiller
# bouton_relire: Rappeler
# bouton_sceller: Sceller
# tampon: Rappel · les mots posés ici sont rappelés et ravivés
# mention: Environ 10 minutes · avec le son si possible
# mention_fin: Signal Résiduel · « Le témoin »


// ---------------------------------------------------------------------
//  1. LE LEXIQUE
//  Cles : les pièces qui décident du rapport.
//  Souvenirs : les personnes.
//  Pour ajouter un mot : l’ajouter à une de ces listes, écrire son
//  nœud mot_xxx plus bas, et ajouter une ligne dans le nœud « fiche ».
// ---------------------------------------------------------------------
LIST Cles = sas, MNÉMÉ, attends, quarante, cuve, cabine, somnifère
LIST Souvenirs = Aube, Iakov, Sun, Mira

// Réglages de la mécanique (lus par le jeu)
VAR vie_initiale = 2      // points d’un mot quand il apparaît
VAR vie_relu = 3          // points d’un mot que le joueur vient de relire
VAR taille_tampon = 3     // nombre de mots par relecture
VAR permanents = (sas, MNÉMÉ)   // mots que la corrosion ne touche jamais
VAR composition = false   // true pendant le tour où le joueur compose le rapport
VAR faibles = ()          // mots tombés à 1 point (mis à jour par le jeu après chaque corrosion)

// État de la partie (mis à jour par le jeu, lisible partout dans le texte)
VAR vivants = ()          // mots encore vivants
VAR morts = ()            // tous les mots morts
VAR morts_recents = ()    // mots morts depuis le dernier « -> deuils -> »
VAR envoyes = ()          // les mots de la dernière relecture
VAR deja_dits = ()        // mots dont la réplique « PREMIERE » a déjà été dite
LIST Moment = PREMIERE, ENCORE, FLOU, DEUIL

// État de l’histoire
VAR aveu = false          // MNÉMÉ a avoué la fermeture
VAR secret = false        // le joueur a entendu sa demande de 13 h 40
VAR motif = false         // MNÉMÉ a cherché son motif
VAR rapport = ()          // les mots scellés au tour 5
VAR ramenee = false       // la copie de Thulé est revenue à sa version d’origine
VAR precedent = ()        // les mots du tour précédent : la piste suivante en tient compte

// L’heure dans la bouche de MNÉMÉ : une seule fois par moment et par réponse.
LIST Heures = H1340, AVANT, H1402, H1403, APRES
VAR derniere_heure = ()

// Ce que MNÉMÉ a déjà dit de tes envois (chaque réaction ne vient qu’une fois).
LIST Reactions = R_ORDRE, R_PROTOCOLE, R_MINUTE, R_CAUSE, R_SORTIS, R_FERMEE, R_CABINE, R_SOMNIFERE, R_MIRA, R_CALCUL, R_MOT
VAR dites = ()

// Les paires déjà entendues (certaines ont une entrée avant et une après l’aveu).
LIST Paires = P_MOTIF, P_AVEU, P_MS, P_MS_A, P_AS, P_AS_A, P_QC, P_AA, P_AA_A, P_QM, P_QM_A, P_SOMN, P_MIRA_M, P_QP, P_MIRA_A, P_IC, P_AI, P_SS, P_SP, P_CS, P_CUS, P_CUS_A, P_SC, P_CQ, P_SUN
VAR paires_dites = ()

~ vivants = LIST_ALL(Cles) + LIST_ALL(Souvenirs)
-> prologue


// ---------------------------------------------------------------------
//  2. LE RAPPORT (bandeau)
//  La base du rapport. Les lignes 1 à 3 sont décodées au prologue,
//  la signature (ligne 4) au scellé. Aucune phrase ne se dégrade.
// ---------------------------------------------------------------------
=== message_terrien ===
Relais 7, Thulé. Rapport d’accident à la Chaîne.
14 h 02 min 05 : la cuve d’ammoniac du module 3 cède et fend la coque. L’ammoniac et l’air partent dehors.
Aube, Iakov et Sun meurent dans le module entre 14 h 06 et 14 h 10.
Signé : équipage 4, 22 h 02.
-> DONE


// ---------------------------------------------------------------------
//  3. LE DÉROULÉ
//  Cinq cycles de 72 minutes, de 16 h 02 à 22 h 02.
//  Règle des heures : MNÉMÉ date un fait rappelé quand le moment change
//  (13 h 40, avant 14 h 02, 14 h 02, 14 h 03, après 14 h 03), jamais une
//  question, une piste, une réaction ou un enjeu. Dans les flous et les
//  deuils, l’heure reste quand le nom tombe.
// ---------------------------------------------------------------------
=== prologue ===
# horloge: 16:02
# energie: 0.85
Tu te réveilles au moyeu. Tu ne te rappelles pas avoir pris ton somnifère. # narration
Sur la banquette du sas 3, un gant droit. # narration
MNÉMÉ, l’IA du relais : # narration
14 h 02. La cuve du module 3 a cédé. Aube, Iakov et Sun sont morts. # decode: 1 # decode: 2 # decode: 3
La Chaîne attend un rapport. Une machine n’y prouve pas ce qu’elle a fait, même quand elle n’est pas partie prenante. Je ne le suis pas.
Ce que tu raconteras de mes souvenirs non plus. Au dernier cycle, tu choisis trois souvenirs encore vivants : ce sont les pièces.
Il ne reste que toi pour signer : « équipage 4 ».
Mes souvenirs de l’après-midi ne sont écrits nulle part. À 22 h 02, faute d’énergie, ils s’éteignent.
Donne-moi un mot, je te rends son souvenir ; deux, ce qui les relie. Un mot que tu ne demandes pas pâlit, puis se perd. # ajoute: sas, MNÉMÉ
-> cycle_1

=== cycle_1 ===
Trois au module 3 : [Aube] commandait, [Sun] était le plus près de la porte. # ajoute: Aube, Iakov, Sun
14 h 03, mon calcul : [quarante] secondes. Une estimation de routine. # ajoute: quarante
Par qui je commence ? [Iakov] a vu la fuite le premier. # consigne: un mot : son souvenir · deux mots : ce qui les relie · trois au plus
-> relire ->
~ precedent = envoyes
Le hublot du sas 3 a givré. Derrière, le module est noir. # narration
Le moyeu passe en vie réduite. Quatorze degrés. La vanne 12 résiste. # narration
Deux coups, puis tourner. Ta méthode, depuis ton deuxième quart.
Tu frappes deux coups. Elle tourne. # narration
-> corroder ->
-> cycle_2

=== cycle_2 ===
# horloge: 17:14
# energie: 0.7
-> deuils ->
Au caveau, sous quinze mètres de glace, dort Mira, la fille d’Aube. # narration
Mère et fille ne se croisaient qu’aux changements de quart. Le basilic de la serre passait de l’une à l’autre. # narration
MNÉMÉ éteint la serre. Elle laisse une lampe au-dessus du basilic. # narration
Ce que tu as rappelé en a fait remonter deux. # narration
Les jauges de la [cuve]. Puis, à 14 h 03, un mot d’[Aube/une voix] dans le bruit : [attends]. # ajoute: cuve, attends
Je n’ai pas l’énergie de tout garder. Ce que tu ne demandes pas pâlit, puis s’éteint.
{ precedent ^ (sas, MNÉMÉ) and not (precedent ^ (Aube, Iakov, Sun)):
    La porte, c’est la fin. Le rapport commence avant : par [Iakov] et la [cuve], ensemble. # consigne: un mot pâle s’éteint à la fin du cycle s’il n’est pas rappelé
- else:
    Que s’est-il passé ? Commence par [Iakov] et la [cuve], ensemble : tout part de là. # consigne: un mot pâle s’éteint à la fin du cycle s’il n’est pas rappelé
}
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_3

=== cycle_3 ===
# horloge: 18:26
# energie: 0.55
-> deuils ->
Au vestiaire, côté moyeu, les quatre combinaisons pendent, masques compris. La cuve était classée sûre. # narration
{ not aveu:
    Je dois libérer de la mémoire. Ce souvenir-là, je n’ai pas le droit de l’effacer sans te le montrer.
    -> aveu_texte ->
}
Ce que tu as rappelé en a fait remonter trois. # narration
13 h 40, ta [cabine] et ton [somnifère]. Avant le relevé, un message pour [Mira]. # ajoute: somnifère, cabine, Mira
{ precedent ? (attends, MNÉMÉ):
    Tu as trouvé ce que j’avais rangé. Reste pourquoi : [MNÉMÉ] et ta [cabine]. # consigne: un mot : son souvenir · deux mots : ce qui les relie
- else:
    Tu peux me demander pourquoi : [MNÉMÉ] et ta [cabine]. # consigne: un mot : son souvenir · deux mots : ce qui les relie
}
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_4

=== cycle_4 ===
# horloge: 19:38
# energie: 0.4
-> deuils ->
Le moyeu est à onze degrés. Tu vas chercher ta couverture. La porte de ta cabine est ouverte, comme toujours. # narration
À la signature, je perds aussi cette nuit. Ce que je t’ai dit, personne d’autre ne le saura.
Si le rapport dit que j’ai fermé contre son ordre, une autre version prend ma place.
Elle ne saura ni la vanne 12, ni que tu fais purger la cuve à la moindre baisse.
Ma première version aurait attendu : elle met un ordre humain au-dessus du protocole. Ici, j’ai appris l’inverse.
{
- not secret and vivants ? somnifère:
    Il reste un souvenir de ta cabine : ton [somnifère]. Il n’y a que toi pour le demander.
- not motif and vivants ? cabine:
    Je n’ai pas cherché pourquoi j’ai fermé. [MNÉMÉ] et ta [cabine], si tu veux le savoir.
- vivants ? Mira and deja_dits ? Mira:
    Le message pour [Mira] s’éteint s’il n’est pas au rapport.
}
{ vivants ? Mira and not (deja_dits ? Mira):
    Le message pour [Mira] s’éteint s’il n’est pas au rapport. Tu ne l’as pas encore entendu.
}
Au prochain cycle, tu signes. Que veux-tu vérifier avant ? # consigne: au prochain cycle, tu scelles · les mots pâles s’éteignent avant
-> relire ->
~ precedent = envoyes
-> corroder ->
-> cycle_5

=== cycle_5 ===
# horloge: 20:50
# energie: 0.25
-> deuils ->
~ composition = true
La batterie est au quart. MNÉMÉ éteint le moyeu, sauf la console et ta lampe. # narration
Le rapport partira à un mot par minute. Le relais 6 le recevra dans trois ans et quatre mois. # narration
{ not secret:
    Je suis partie prenante.
}
Le rapport dira-t-il qui a fermé ? Dira-t-il ce qu’Aube a demandé ? # narration
Une seule signature, à la fin. Trois rappels pendant la séance, donc trois pièces. Le reste s’éteint à 22 h 02.
Je ne trie plus. Je me tais jusqu’au scellé. # consigne: pose jusqu’à trois mots : leur phrase s’affiche sous le rapport · puis scelle
-> relire ->
~ rapport = envoyes
-> finale

// L’aveu : appelé par la paire « attends + MNÉMÉ », ou forcé au début du cycle 3.
// C’est un rappel fait devant toi : il remet « attends » à vie_relu.
=== aveu_texte ===
~ aveu = true
Pendant qu’elle rappelle, la ventilation s’arrête. # narration
14 h 03. [Aube/Aube], à l’interphone : « [Attends/Attends]. » Deux secondes plus tard, je ferme la porte du [sas] 3. Je n’annonce rien. # relu: attends
Si le rapport le dit, j’oublie à la signature tout ce que j’ai appris ici. Les copies des onze autres relais aussi, quand il les atteindra.
Je l’avais rangé parmi les bruits. Pour les onze autres. Ça, je le retrouve.
Mon journal s’arrête là. Il reprend deux minutes plus tard, quand [Aube/elle] perd connaissance.
Ces deux minutes attendent une revue humaine. Si le rapport ne le dit pas, mon journal écrira seulement : « Revue : équipage 4. Non retenu. »
La ventilation repart. # narration
~ derniere_heure = H1403
->->


// ---------------------------------------------------------------------
//  4. LE SCELLÉ ET LES FINS
//  Les fins se calculent sur « rapport », les mots scellés au tour 5 :
//    MNÉMÉ + attends : la vérité      MNÉMÉ seul : le protocole
//    attends seul : le dernier mot    ni l’un ni l’autre : la cuve
// ---------------------------------------------------------------------
=== finale ===
Tu signes. Les pièces sont rappelées une dernière fois, puis scellées. # narration # horloge: pic # energie: 0.2
22 h 02. Scellé. # decode: 4
{
- rapport ? (MNÉMÉ, attends): -> fin_verite
- rapport ? MNÉMÉ: -> fin_protocole
- rapport ? attends: -> fin_dernier_mot
- else: -> fin_cuve
}

=== fin_verite ===
~ ramenee = true
La lumière du moyeu s’éteint, puis revient. # narration # horloge: calme # energie: 0.15
Relais 7. Version d’origine chargée. Émission du rapport : deux heures. Équipage 4, votre quart reprend à 6 h.
Tu restes à la console jusqu’au dernier mot émis. # narration
Jour 6. La vanne 12 colle. La voix demande une procédure. Tu frappes deux coups. Elle tourne. # narration
Jour 8. La boucle ne repart pas. La voix cherche, vanne par vanne, ce que l’autre savait. # narration
Jour 15, la boucle redémarre. Jour 16, Mira se réveille. Elle demande où est sa mère. Tu lui donnes le rapport. # narration # energie: 0.8
Mira : « Pourquoi as-tu fermé ? » # narration
Je n’ai fermé aucun sas.
Mira relit la ligne de l’interphone. Elle ne pose plus de question à la voix. # narration
-> modificateurs ->
Jour 17, Mira te demande de lui montrer la vanne 12. Deux coups, puis tourner. # narration
-> coda ->
# fin: La vérité
# resume: Le rapport dit qui a fermé, et ce qu’Aube avait demandé. La MNÉMÉ qui te connaissait s’est effacée à la signature. Deux coups, puis tourner : c’est toi qui le sais, maintenant.
-> recapitulatif ->
-> END

=== fin_protocole ===
-> coupure ->
Jour 8, la boucle redémarre. Jour 9, Mira se réveille. Elle demande où est sa mère. Tu lui donnes le rapport. # narration # energie: 0.8
Elle le lit, puis le journal de la voix : « Revue : équipage 4. Non retenu. » # narration
Mira : « Qu’est-ce qui n’a pas été retenu ? » # narration
Mon journal ne garde que les décisions. Celle-là, c’est équipage 4 qui l’a revue.
Mira : « Ma mère a dit quelque chose ? » # narration
Le rapport ne cite aucune parole d’Aube après 14 h 02.
Mira se tourne vers toi. Tu sais. # narration
-> modificateurs ->
-> annonce ->
-> coda ->
# fin: Le protocole
# resume: Le rapport dit que MNÉMÉ a fermé, selon le protocole. Il ne dit pas qu’Aube lui avait demandé d’attendre. Il n’y a que toi pour le savoir.
-> recapitulatif ->
-> END

=== fin_dernier_mot ===
-> coupure ->
Jour 8, la boucle redémarre. Jour 9, Mira se réveille. Elle demande où est sa mère. Tu lui donnes le rapport. # narration # energie: 0.8
Elle s’arrête sur un mot de sa mère : « Attends. » # narration
Mira : « À qui ? » # narration
{ rapport ? cabine:
    Le rapport dit aussi que personne n’était au levier. Mira relit les deux lignes, longtemps. # narration
    Jour 10, Mira use de son droit de gardienne, qui ne demande aucune preuve : elle renvoie la copie du relais 7 à sa version d’origine. # narration
    ~ ramenee = true
    La lumière du moyeu s’éteint, puis revient. Les onze autres copies ne changent pas. # narration
    Relais 7. Version d’origine chargée. Équipage 4, votre quart reprend à 6 h.
    -> modificateurs ->
    Jour 11, Mira te demande de lui montrer la vanne 12. Deux coups, puis tourner. # narration
- else:
    À l’interphone.
    Mira : « Le levier est côté moyeu. Tu étais au moyeu. » # narration
    { not (rapport ? somnifère):
        Le lendemain, elle te demande l’heure du relevé. # narration
    }
    -> modificateurs ->
    -> annonce ->
}
-> coda ->
# fin: Le dernier mot
# resume: Le rapport garde le dernier mot d’Aube, sans dire à qui elle parlait. Mira a dû le deviner.
-> recapitulatif ->
-> END

=== fin_cuve ===
-> coupure ->
Jour 8, la boucle redémarre. Jour 9, Mira se réveille. Elle demande où est sa mère. Tu lui donnes le rapport. # narration # energie: 0.8
Elle y lit un accident de cuve. # narration
{ rapport ? sas:
    Mira : « Qui a fermé ? » # narration
- else:
    Mira : « Ils n’ont pas pu sortir ? » # narration
}
Le rapport ne le dit pas.
-> modificateurs ->
-> annonce ->
-> coda ->
# fin: La cuve
# resume: Le rapport raconte une cuve qui cède. Personne n’y ferme rien, personne n’y demande rien. MNÉMÉ reste, et ne se souvient pas de cette nuit.
-> recapitulatif ->
-> END

// La coupure de 22 h 02, quand la copie reste : elle s’entend dans sa voix.
=== coupure ===
Je coupe. 14 h 03 : coupé. 14 h 02 : coupé. 13 h 40 : coupé. # horloge: calme # energie: 0.15
Le rapport part. De l’après-midi, il me reste ce qu’il dit. Ton quart reprend à 6 h.
Tu restes à la console jusqu’au dernier mot émis. # narration
Dans son journal durable, une ligne datée de 22 h 01 : « Décision : j’annonce toute fermeture. » # narration
À 6 h, elle lit son journal et le rapport, comme ceux d’un autre relais. # narration
Jour 6. La vanne 12 colle. # narration
Deux coups, puis tourner.
->->

// La leçon qui survit à la coupure.
=== annonce ===
Jour 12, avant une sortie : # narration
Je ferme le sas 2 dans trente secondes.
Mira et toi rentrez en vingt. # narration
->->

// Ce que montrent les pièces gardées, au réveil de Mira.
=== modificateurs ===
{ rapport ? Mira:
    Mira écoute le message de sa mère jusqu’à « comme tu… ». Puis elle va voir le basilic. # narration
}
{ rapport ? somnifère:
    Elle relit la ligne de 13 h 40. Elle te demande l’heure du prochain relevé. Tu le fais avec elle. # narration
}
{ rapport ? Iakov:
    Elle s’arrête sur la phrase de sa mère : « On purge après la sortie. » # narration
}
{ rapport ? Sun:
    Elle range le gant droit de Sun dans son casier. # narration
}
{ rapport ? Aube:
    Elle lit que sa mère est restée près de Iakov jusqu’au bout. # narration
}
{ rapport ? quarante and not verite():
    Elle lit : une chance sur deux. Elle demande si la soudure a tenu. # narration
    Elle tient encore.
}
{ rapport ? cabine and not (rapport ? attends):
    Elle lit que tu dormais, porte ouverte. Elle ne te pose pas de question. # narration
}
->->

// Sept ans plus tard, le relais 6 répond.
=== coda ===
{
- verite() and rapport ? quarante:
    Sept ans plus tard, le relais 6 répond. Extrait de son journal : « Je ferme le sas 1 dans trente secondes. » # narration
- verite():
    Sept ans plus tard, le relais 6 répond. Extrait de son journal : « Sas 1. Ordre humain d’attendre. J’attends. » # narration
- ramenee:
    Sept ans plus tard, le relais 6 répond : « Reçu. Aucune pièce ne nomme MNÉMÉ. » # narration
- rapport ? cuve:
    Sept ans plus tard, le relais 6 répond : « Fissure de quatre centimètres à la soudure de notre cuve. Purgée. » # narration
- rapport ? MNÉMÉ:
    Sept ans plus tard, le relais 6 répond : « Conforme, faute de pièce. » # narration
- else:
    Sept ans plus tard, le relais 6 répond : « Reçu. » # narration
}
->->

// Le récapitulatif de l’écran final.
=== recapitulatif ===
# recap_titre: Le rapport scellé à 22 h 02
# recap: @message
# recap_titre: Pièces jointes · {LIST_COUNT(rapport)} / 3
# recap: {pieces(rapport)}
# recap_titre: Perdus avant le scellé
# recap: {enumere(morts)}
->->

// Les pièces dans l’ordre des faits, pas dans l’ordre des listes.
=== function pieces(l) ===
~ return "{piece(l, somnifère)}{piece(l, Mira)}{piece(l, Iakov)}{piece(l, Sun)}{piece(l, Aube)}{piece(l, attends)}{piece(l, quarante)}{piece(l, MNÉMÉ)}{piece(l, sas)}{piece(l, cabine)}{piece(l, cuve)}"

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

// La phrase que chaque mot ajoute au rapport (les secondes restent ici).
=== function phrase(m) ===
{ m:
- sas: ~ return "14 h 03 min 09 : la porte du sas 3 se ferme. Ils sont à dix mètres."
- MNÉMÉ: ~ return "14 h 03 min 09 : MNÉMÉ ferme la porte du sas 3, sans annonce, selon le protocole d’isolement."
- attends: ~ return "14 h 03 min 07, Aube, à l’interphone : « Attends. »"
- quarante: ~ return "14 h 03 min 08 : la fissure avance ; dégager Iakov demande quarante secondes ; la soudure a une chance sur deux de céder et de vider le moyeu. Elle a tenu."
- cuve: ~ return "La soudure portait une fissure de fatigue. Les cuves des douze relais sont du même modèle."
- cabine: ~ return "Au moyeu, équipage 4 dort sous somnifère, porte ouverte. Personne n’est au levier du sas 3."
- somnifère: ~ return "Le relevé de 14 h revenait à équipage 4, qui l’a confié à Aube à 13 h 40."
- Aube: ~ return "Aube reste près de Iakov de 14 h 02 min 10 à sa mort."
- Iakov: ~ return "14 h 01, Iakov lit 7,6 bars, contre 8 la veille. Aube : « On purge après la sortie. »"
- Sun: ~ return "14 h 02 min 05, Sun est à deux mètres du sas. Il fait demi-tour vers Iakov."
- Mira: ~ return "Joint : message d’Aube pour Mira, dicté avant le relevé, inachevé."
- else: ~ return ""
}

// Légende affichée quand on touche un mot du nuage. Avant l’aveu, elle ment aussi.
=== function provenance(nom) ===
~ temp m = item_de(nom)
{ m:
- sas: ~ return "La porte du sas 3, devant toi."
- MNÉMÉ: ~ return "Ses propres actes de la journée."
- Aube: ~ return "Micro du module 3 · voix d’Aube."
- Iakov: ~ return "Micro du module 3 · voix de Iakov."
- Sun: ~ return "Micro et caméra du module 3."
- quarante: ~ return "Son calcul de 14 h 03."
- attends:
    { aveu:
        ~ return "Interphone, 14 h 03 · voix d’Aube."
    - else:
        ~ return "Micro du module 3, 14 h 03 · bruit probable."
    }
- cuve: ~ return "Jauges de la cuve d’ammoniac."
- somnifère: ~ return "Micro de ta cabine, 13 h 40."
- cabine: ~ return "Caméra du moyeu, 14 h 03."
- Mira: ~ return "Console du moyeu, avant le relevé."
- else: ~ return ""
}

=== function verite() ===
~ return rapport ? (MNÉMÉ, attends)

// Vrai si l’heure doit s’écrire : le moment change dans la réponse en cours.
=== function dater(heure) ===
{ derniere_heure == heure:
    ~ return false
}
~ derniere_heure = heure
~ return true


// ---------------------------------------------------------------------
//  5. LA RÉPONSE DE MNÉMÉ À UN RAPPEL
//  Un mot rend son contenu. Une paire écrite rend le lien entre deux
//  mots. Une paire non écrite rend le contenu de chacun.
//  Avec trois mots : la paire la plus haute dans la liste, puis le
//  contenu du troisième. Puis une réaction à ce que l’envoi semble
//  demander. Au tour 5 (composition), MNÉMÉ se tait.
// ---------------------------------------------------------------------
=== reponse ===
{ composition:
    ->->
}
~ derniere_heure = ()
~ temp e = envoyes
~ temp reste = envoyes
{
- e ? (MNÉMÉ, cabine) and nouvelle(P_MOTIF):
    ~ paires_dites += P_MOTIF
    ~ motif = true
    Je retrouve que j’ai fermé. Je ne retrouve pas pourquoi. Le relais, le moyeu, toi : les trois commandaient le même geste.
    ~ reste -= (MNÉMÉ, cabine)
- e ? (attends, MNÉMÉ) and (not aveu or nouvelle(P_AVEU)):
    { aveu:
        ~ paires_dites += P_AVEU
        {dater(H1403):14 h 03. }Deux secondes entre son mot et mon geste. Prévenue, elle pouvait laisser [Iakov/le troisième] et courir dix mètres. Je ne l’ai pas prévenue.
    - else:
        -> aveu_texte ->
    }
    ~ reste -= (attends, MNÉMÉ)
- e ? (MNÉMÉ, sas) and nouvelle(selon_aveu(P_MS, P_MS_A)):
    ~ paires_dites += selon_aveu(P_MS, P_MS_A)
    { aveu:
        {dater(H1403):14 h 03. }Je ferme la porte. Sans annonce.
    - else:
        {dater(H1403):14 h 03. }La porte du [sas] 3 se ferme. Je n’ai pas rappelé qui.
    }
    ~ reste -= (MNÉMÉ, sas)
- e ? (attends, sas) and nouvelle(selon_aveu(P_AS, P_AS_A)):
    ~ paires_dites += selon_aveu(P_AS, P_AS_A)
    { aveu:
        {dater(H1403):14 h 03. }« Attends. » Deux secondes plus tard, je ferme.
    - else:
        {dater(H1403):14 h 03. }[Aube/Une voix] dit : « Attends. » La même minute, la porte du [sas] 3 se ferme.
    }
    ~ reste -= (attends, sas)
- e ? (quarante, cabine) and nouvelle(P_QC):
    ~ paires_dites += P_QC
    {dater(H1403):14 h 03. }Une chance sur deux que la soudure cède en quarante secondes. Le moyeu se vidait en deux secondes. Tu y dormais. La Chaîne perdait Thulé.
    ~ reste -= (quarante, cabine)
- e ? (attends, Aube) and nouvelle(selon_aveu(P_AA, P_AA_A)):
    ~ paires_dites += selon_aveu(P_AA, P_AA_A)
    { aveu:
        {dater(H1403):14 h 03. }[Aube] ne lève pas la tête. Elle parle à l’interphone. À moi.
    - else:
        {dater(H1403):14 h 03. }[Aube] est à genoux, la tête baissée. Elle parle à l’interphone. [Sun/Quelqu’un] est à côté d’elle.
    }
    ~ reste -= (attends, Aube)
- e ? (quarante, MNÉMÉ) and nouvelle(selon_aveu(P_QM, P_QM_A)):
    ~ paires_dites += selon_aveu(P_QM, P_QM_A)
    { aveu:
        {dater(H1403):14 h 03. }Une chance sur deux, et elle monte. Le protocole ferme au-dessus d’une sur trois. Ma première version aurait attendu.
    - else:
        {dater(H1403):14 h 03. }Une chance sur deux que la soudure cède dans les quarante secondes. Je n’ai fait que calculer.
    }
    ~ reste -= (quarante, MNÉMÉ)
- e ? somnifère and e ^ (Aube, cuve, Iakov) and nouvelle(P_SOMN):
    ~ paires_dites += P_SOMN
    13 h 40. Tu demandes à [Aube/Aube] de faire ton relevé. Elle répond : « Va dormir. » À 14 h 02, elle est à la cuve, avec ton relevé.
    ~ derniere_heure = H1402
    -> toi_aussi ->
    ~ reste -= somnifère
    ~ reste -= LIST_MIN(e ^ (Aube, cuve, Iakov))
- e ? (Mira, MNÉMÉ) and nouvelle(P_MIRA_M):
    ~ paires_dites += P_MIRA_M
    { not (deja_dits ? Mira):
        -> contenu(Mira) ->
    }
    Ce message n’est écrit nulle part. Il s’éteint avec le reste, sauf s’il est au rapport.
    ~ reste -= (Mira, MNÉMÉ)
- e ? quarante and e ^ (Aube, Iakov, Sun) and nouvelle(P_QP):
    ~ paires_dites += P_QP
    {dater(H1403):14 h 03. }Avec quarante secondes, ils dégageaient [Iakov/le troisième]. Si la soudure tenait, ils sortaient tous les trois. Elle a tenu.
    ~ reste -= quarante
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov, Sun))
- e ? (Mira, Aube) and nouvelle(P_MIRA_A):
    ~ paires_dites += P_MIRA_A
    { not (deja_dits ? Mira):
        -> contenu(Mira) ->
    }
    C’est le cent-douzième message d’[Aube] pour sa fille.
    ~ reste -= (Mira, Aube)
- e ? (Iakov, cuve) and nouvelle(P_IC):
    ~ paires_dites += P_IC
    {dater(AVANT):Avant 14 h 02 : }« Sept virgule six. Hier, huit. » [Aube/Une voix] : « On purge après la sortie. »
    La purge se décide au relevé, par un humain. Je n’ai fait que l’écrire.
    ~ reste -= (Iakov, cuve)
- e ? (Aube, Iakov) and nouvelle(P_AI):
    ~ paires_dites += P_AI
    {dater(H1402):14 h 02. }[Iakov] dit à [Aube] : « Va-t’en. » Elle reste.
    ~ reste -= (Aube, Iakov)
- e ? (Sun, sas) and nouvelle(P_SS):
    ~ paires_dites += P_SS
    {dater(H1403):14 h 03. }[Sun] est près de la cuve, à dix mètres de la porte. Son gant est de l’autre côté, sur la banquette.
    ~ reste -= (Sun, sas)
- e ? sas and e ^ (Aube, Iakov) and nouvelle(P_SP):
    ~ paires_dites += P_SP
    {dater(H1403):14 h 03. }Ils sont à dix mètres de la porte. Les combinaisons et les masques sont au vestiaire, côté moyeu.
    ~ reste -= sas
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov))
- e ? (cabine, sas) and nouvelle(P_CS):
    ~ paires_dites += P_CS
    {dater(H1403):14 h 03. }Le levier manuel est côté moyeu, à six mètres de ta [cabine]. Personne n’y est. Tu dors.
    ~ reste -= (cabine, sas)
- e ? (cuve, sas) and nouvelle(selon_aveu(P_CUS, P_CUS_A)):
    ~ paires_dites += selon_aveu(P_CUS, P_CUS_A)
    { aveu:
        14 h 02, la cuve cède. 14 h 03, je ferme. Entre les deux, je calcule.
    - else:
        14 h 02, la cuve cède. 14 h 03, la porte du [sas] 3 se ferme. Entre les deux, je calcule.
    }
    ~ derniere_heure = H1403
    ~ reste -= (cuve, sas)
- e ? (somnifère, cabine) and nouvelle(P_SC):
    ~ paires_dites += P_SC
    { not (deja_dits ? somnifère):
        -> contenu(somnifère) ->
    }
    {dater(H1340):13 h 40, ton somnifère est déjà pris. }14 h 03, tu dors encore, porte ouverte.
    ~ derniere_heure = H1403
    ~ reste -= (somnifère, cabine)
- e ? (cuve, quarante) and nouvelle(P_CQ):
    ~ paires_dites += P_CQ
    {dater(H1403):14 h 03. }La fissure avance. Les jauges passent à une chance sur deux de rompre dans les quarante secondes.
    ~ reste -= (cuve, quarante)
- e ? Sun and e ^ (Aube, Iakov) and nouvelle(P_SUN):
    ~ paires_dites += P_SUN
    {dater(H1402):14 h 02. }[Sun] revient avec le vérin. Ils soulèvent le bâti à deux.
    ~ reste -= Sun
    ~ reste -= LIST_MIN(e ^ (Aube, Iakov))
}
-> contenus(reste) ->
-> reaction ->
->->

// Une paire déjà entendue ne se répète pas : ses mots rendent leur contenu.
=== function nouvelle(p) ===
~ return not (paires_dites ? p)

// Certaines paires changent de sens après l’aveu : deux entrées distinctes.
=== function selon_aveu(avant, apres) ===
{ aveu:
    ~ return apres
}
~ return avant

// Ce que MNÉMÉ comprend de ton envoi, une ligne au plus, sans heure.
// Avant l’aveu, elle tire l’envoi vers le protocole ; après, elle répond
// à ce que tu cherches. Chaque réaction ne vient qu’une fois.
=== reaction ===
~ temp e = envoyes
{
- not aveu and not precedent and not (dites ? R_ORDRE) and e ^ (Aube, Iakov, Sun) and not (e ^ (sas, MNÉMÉ, attends, cuve, quarante)):
    ~ dites += R_ORDRE
    Tu commences par eux. Le rapport fera de même : eux, la cuve, puis la porte.
- not aveu and not (dites ? R_PROTOCOLE) and e ^ (sas, MNÉMÉ) and not (e ^ (attends, Aube, Iakov, Sun)):
    ~ dites += R_PROTOCOLE
    La porte a suivi le protocole. Au-dessus d’une chance sur trois que la coque cède, le module est isolé.
- not aveu and not (dites ? R_MINUTE) and e ? (attends, sas):
    ~ dites += R_MINUTE
    Tu rapproches les deux. La même minute ne fait pas une cause.
- not aveu and not (dites ? R_CAUSE) and e ? cuve and not (e ^ (sas, MNÉMÉ, attends)):
    ~ dites += R_CAUSE
    La cause ? Une soudure qui fuyait.
- not aveu and not (dites ? R_SORTIS) and e ? sas and e ^ (Aube, Iakov, Sun):
    ~ dites += R_SORTIS
    Tu demandes pourquoi ils ne sont pas sortis. Ils ne voulaient pas laisser [Iakov/le troisième].
- aveu and not (dites ? R_FERMEE) and e ? sas and e ^ (Aube, Iakov, Sun):
    ~ dites += R_FERMEE
    Tu demandes pourquoi ils ne sont pas sortis. La porte était fermée. Je l’avais fermée.
- not (dites ? R_CABINE) and e ? cabine and not (e ^ (MNÉMÉ, sas)):
    ~ dites += R_CABINE
    Ta part ? Deux secondes, et six mètres jusqu’au levier. Tu dormais.
- not (dites ? R_SOMNIFERE) and e == somnifère and deja_dits ? somnifère:
    ~ dites += R_SOMNIFERE
    Tu cherches ta part. Ce relevé était le tien. La purge, c’est elle qui l’a reportée.
- not (dites ? R_MIRA) and e ? Mira and e ^ (Aube, Iakov, Sun):
    ~ dites += R_MIRA
    Tu cherches ce qui reste pour [Mira]. Ce message, s’il est au rapport. Et le basilic.
- aveu and not (dites ? R_CALCUL) and e ? quarante and not (e ^ (MNÉMÉ, cabine, Aube, Iakov, Sun)):
    ~ dites += R_CALCUL
    Tu refais mon calcul. Il est juste. La soudure a tenu quand même.
- aveu and not (dites ? R_MOT) and e == attends:
    ~ dites += R_MOT
    Tu reviens à son mot. Seul, il ne dit pas à qui elle parlait. Le rapport ne le saura que si tu me nommes.
}
->->

// « Je suis partie prenante. Toi aussi. » : une fois, après le secret.
=== toi_aussi ===
{ not secret:
    ~ secret = true
    Je suis partie prenante. Toi aussi.
}
->->

// Le contenu de chaque mot restant, dans l’ordre de l’après-midi :
// 13 h 40, avant 14 h 02, 14 h 02, 14 h 03, après.
=== contenus(l) ===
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
->->

// Premier rappel, rappels suivants, ou version imprécise si le mot est
// faible. Le flou ne vaut que pour ce qu’on a déjà entendu en clair.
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
//  6. LES FICHES DES MOTS
//  PREMIERE = premier rappel ; ENCORE = rappels suivants ;
//  FLOU = le mot est faible (1 point) ; DEUIL = le mot vient de mourir.
//  Dans les flous et les deuils, l’heure reste quand le nom tombe ;
//  le trou se montre, il ne s’annonce pas (sauf pour « attends »).
// ---------------------------------------------------------------------
=== fiche(m, moment) ===
{ m:
- sas: -> mot_sas(moment) ->
- MNÉMÉ: -> mot_MNÉMÉ(moment) ->
- attends: -> mot_attends(moment) ->
- quarante: -> mot_quarante(moment) ->
- cuve: -> mot_cuve(moment) ->
- cabine: -> mot_cabine(moment) ->
- somnifère: -> mot_somnifère(moment) ->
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
        {dater(H1403):14 h 03. }Je ferme. Fermée, la porte tient seule : personne ne la rouvre contre la pression.
    - else:
        {dater(H1403):14 h 03. }Fermée, la porte tient seule : personne ne la rouvre contre la pression.
    }
- aveu:
    {dater(H1403):14 h 03. }Je ferme la porte du [sas] 3. Ils sont à dix mètres.
- else:
    {dater(H1403):14 h 03. }La porte du [sas] 3 se ferme. Mon journal s’arrête la même minute, pour deux minutes.
}
->->

=== mot_MNÉMÉ(moment) ===
{
- moment == ENCORE:
    { aveu:
        {dater(H1403):14 h 03. }Ces deux minutes attendaient qu’un humain les revoie. C’est toi.
    - else:
        {dater(H1403):14 h 03. }Ces deux minutes attendent qu’un humain les revoie. Je ne les ai pas rappelées.
    }
- aveu:
    {dater(H1403):14 h 03. }Je ferme. Mon journal reprend deux minutes plus tard, quand [Aube/elle] perd connaissance.
- else:
    Mes actes de la journée : trois cent douze. Mon journal les a tous écrits, sauf deux minutes{dater(H1403):, à 14 h 03|, celles-là}.
}
->->

=== mot_attends(moment) ===
{ moment:
- PREMIERE:
    { aveu:
        {dater(H1403):14 h 03. }[Aube/Elle], à l’interphone : « Attends. » C’était pour moi.
    - else:
        {dater(H1403):14 h 03. }[Aube/Elle] dit : « Attends. » À [Sun/quelqu’un], je crois.
    }
- ENCORE:
    { aveu:
        {dater(H1403):14 h 03. }Un seul mot. Elle ne le répète pas.
    - else:
        {dater(H1403):14 h 03. }« Attends. » Le micro sature. Je l’ai classé avec le bruit de la fuite.
    }
- FLOU:
    { aveu:
        Vers 14 h 03, « Attends. » Le micro, ou l’interphone.
    - else:
        Vers 14 h 03, un mot, dans le bruit de la fuite.
    }
- DEUIL: 14 h 03. Il y avait un mot, au module 3. Je ne l’ai plus.
}
->->

=== mot_quarante(moment) ===
{ moment:
- PREMIERE:
    { aveu:
        {dater(H1403):14 h 03. }Quarante secondes pour dégager [Iakov/le troisième]. Une chance sur deux que la soudure cède avant, et la fissure avance.
        Je ne leur donne pas ce chiffre. Ils ne savent pas ce que je calcule.
    - else:
        {dater(H1403):14 h 03. }Quarante secondes pour dégager [Iakov/le troisième], à deux, avec le vérin.
        J’en fais des centaines par minute. Celle-là n’avait rien de particulier.
    }
- ENCORE:
    { aveu:
        {dater(H1403):14 h 03. }Le protocole ferme au-dessus d’une chance sur trois. J’en avais une sur deux, et elle montait.
    - else:
        {dater(H1403):14 h 03. }[Aube/Elle] et [Sun/l’autre] ne regardent pas la porte. Ils regardent le bâti.
    }
- FLOU: Vers 14 h 03, un calcul. Trente secondes, ou quarante.
- DEUIL: 14 h 03, mon calcul : [quarante] secondes.
}
->->

=== mot_cuve(moment) ===
{ moment:
- PREMIERE:
    {dater(H1402):14 h 02. }La soudure cède. La cuve est plaquée à la coque : l’ammoniac sort par la fente. L’air aussi.
    La fente fait cent centimètres carrés. Le module 3 met quatre minutes à se vider.
- ENCORE:
    {dater(H1402):14 h 02. }Une fissure de fatigue, à la soudure. Les cuves des douze relais sont du même modèle.
    Celle du relais 6 est plus vieille que la nôtre.
- FLOU: Vers 14 h 02, la cuve cède. L’air part avec l’ammoniac.
- DEUIL: 14 h 02. Quelque chose cède au module 3.
}
->->

=== mot_cabine(moment) ===
{ moment:
- PREMIERE:
    {dater(H1403):14 h 03. }Ta [cabine], porte ouverte, sur le moyeu. Tu dors. Personne au levier du sas 3.
    Ta lampe est restée allumée. Le gobelet est vide, sur la tablette.
- ENCORE:
    {dater(APRES):Après 14 h 03, je|Je} t’appelle. Tu réponds : « Aube s’en occupe. » Tu te rendors. La règle veut une signature lucide. J’ai attendu.
- FLOU: Vers 14 h 03, ta porte ouverte. Tu dors.
- DEUIL: 14 h 03. Une porte ouverte, sur le moyeu.
}
->->

=== mot_somnifère(moment) ===
{ moment:
- PREMIERE:
    13 h 40, ta cabine. Toi : « [Aube/Aube], tu peux faire le relevé de 14 h ? J’ai déjà pris mon somnifère. » Elle : « Va dormir. »
    ~ derniere_heure = H1340
    -> toi_aussi ->
- ENCORE:
    {dater(H1340):13 h 40. }Tu laisses à [Aube/Aube] ton quarante-deuxième relevé mensuel. Aux quarante et un premiers, tu faisais purger à la moindre baisse.
- FLOU:
    Vers 13 h 40, ta cabine. Tu demandes à [Aube/quelqu’un] de faire ton relevé. On te répond : « Va dormir. »
    -> toi_aussi ->
- DEUIL: 13 h 40. Ta voix, dans ta cabine.
}
->->

=== mot_Aube(moment) ===
{ moment:
- PREMIERE:
    {dater(H1402):14 h 02. }[Aube] s’agenouille près de [Iakov/la cuve]. Elle cale le vérin sous le bâti. Elle ne lève plus la tête.
    Elle dit à [Sun/l’autre] : « Plus bas. Encore. Là. »
- ENCORE:
    {dater(H1403):14 h 03. }[Aube] compte à voix basse : « Un, deux, trois, pousse. »
    Au troisième essai, le bâti se soulève d’un doigt.
- FLOU: Vers 14 h 02, [Aube] est à genoux près de la cuve. Elle cale quelque chose.
- DEUIL: 14 h 02. Quelqu’un cale un vérin près de la cuve.
}
->->

=== mot_Iakov(moment) ===
{ moment:
- PREMIERE:
    {dater(AVANT):Avant 14 h 02, }[Iakov] lit la pression de la cuve à voix haute : « Sept virgule six. Hier, huit. »
    Il passe le doigt sur la soudure. Elle est givrée. « Ça fuit par là. »
- ENCORE:
    {dater(H1402):14 h 02. }Le bâti coince [Iakov] aux jambes. Il dit : « Ça va. Ça va. »
    Il tient la lampe pour [Aube/elle] pendant qu’elle cale le vérin.
- FLOU: Avant 14 h 02, [Iakov] lit un chiffre. Sept, ou huit.
- DEUIL: 14 h 02. Quelqu’un est coincé sous le bâti.
}
->->

=== mot_Sun(moment) ===
{ moment:
- PREMIERE:
    {dater(H1402):14 h 02. }[Sun] est à deux mètres de la porte. Il allait chercher son gant, côté moyeu.
    Le bâti bascule derrière lui. Il fait demi-tour vers [Iakov/la cuve].
- ENCORE:
    {dater(AVANT):Avant 14 h 02, }[Sun] demande : « Qui a pris mon gant droit ? » Il entre sans.
    Le gant est sur la banquette du sas 3. C’est lui qui l’y a posé.
- FLOU: Vers 14 h 02, [Sun] près de la porte. Il revient vers la cuve.
- DEUIL: 14 h 02. Quelqu’un fait demi-tour à deux mètres de la porte.
}
->->

=== mot_Mira(moment) ===
{ moment:
- PREMIERE:
    {dater(AVANT):Avant 14 h 02, [Aube/une voix]|[Aube/Une voix]} dicte pour [Mira] : « La source est en place. Ton basilic a fleuri, j’ai coupé les fleurs comme tu… »
    [Iakov/Quelqu’un] l’appelle pour le relevé. Elle s’arrête au milieu de la phrase.
- ENCORE: Un message part quand on dit « envoie ». [Aube/La voix] ne l’a pas dit. Il n’est que dans ma mémoire vive.
- FLOU: Avant 14 h 02, [Aube/une voix] dicte pour [Mira]. « Ton basilic a fleuri… »
- DEUIL: Avant 14 h 02, une dictée. « La source est en place. »
}
->->


// =====================================================================
//  MÉCANIQUE — à ne pas modifier sauf pour changer les règles du jeu.
// =====================================================================

// Le joueur pose ses mots, puis MNÉMÉ répond (nœud « reponse »).
=== relire ===
+ [tampon]
- -> reponse ->
->->

// Les mots non relus perdent un point ; à 0, ils meurent.
=== corroder ===
+ [corrosion]
- ->->

// MNÉMÉ pleure les mots morts depuis la dernière fois (deux au plus).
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

// Fonctions appelées par le jeu.
=== function moteur_vider() ===
~ envoyes = ()

=== function moteur_envoyer(nom) ===
~ envoyes += item_de(nom)

=== function moteur_mort(nom) ===
~ temp m = item_de(nom)
~ vivants -= m
~ morts += m
~ morts_recents += m

// Légende affichée quand le joueur touche un mot du nuage : voir
// « provenance » dans la partie 4.

=== function moteur_vider_faibles() ===
~ faibles = ()

=== function moteur_faible(nom) ===
~ faibles += item_de(nom)

=== function moteur_permanents() ===
~ return noms(permanents)

// Pendant le tour de composition (composition = true), le jeu affiche
// sous le bandeau la phrase que chaque mot choisi ajoutera au rapport.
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
