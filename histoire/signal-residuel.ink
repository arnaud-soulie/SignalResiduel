// =====================================================================
//  SIGNAL RÉSIDUEL — l’histoire
//  Ce fichier contient tout le texte du jeu : lexique, message terrien,
//  accalmies, réactions de MNÉMÉ et fins. Il s’ouvre dans Inky.
//  Le texte actuel est PROVISOIRE (version 2 du prototype).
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
// =====================================================================


// ---------------------------------------------------------------------
//  0. L’HABILLAGE
//  Ces tags doivent rester tout en haut du fichier, avant le premier
//  texte. Ils donnent les libellés fixes de l’interface. On peut répéter
//  « pitch » et « regle » pour faire plusieurs paragraphes.
// ---------------------------------------------------------------------
# titre: Signal Résiduel
# decor: naine
# lieu: Thulé · relais de l’Anabasis
# bandeau: Message de la Terre · émis il y a 40 ans
# horloge_avant: Pic de la tempête dans
# horloge_pic: Pic de la tempête
# horloge_calme: Tempête passée
# pitch: Une tempête de protons ronge la mémoire de MNÉMÉ, l’IA du relais. Elle seule peut traduire le message que la Terre vient d’envoyer.
# regle: À chaque accalmie, pose jusqu’à trois de ses mots dans le tampon blindé : elle les relit et les répare. Les autres se corrompent, puis meurent.
# bouton: Se réveiller
# bouton_relire: Relire
# bouton_sceller: Sceller
# mention: Prototype · environ 15 minutes · avec le son si possible
# mention_fin: Prototype · texte de travail


// ---------------------------------------------------------------------
//  1. LE LEXIQUE
//  Cles : les mots nécessaires pour traduire le message terrien.
//  Souvenirs : ce que MNÉMÉ sait de toi et d’elle-même.
//  Pour ajouter un mot : l’ajouter à une de ces listes, écrire son
//  nœud mot_xxx plus bas, et ajouter une ligne dans le nœud « fiche ».
// ---------------------------------------------------------------------
LIST Cles = descendants, Ithaque, avant, changé, oublier, venez, souvenir
LIST Souvenirs = MNÉMÉ, Lise, berceuse, pluie, mer, rire

// Réglages de la mécanique (lus par le jeu)
VAR vie_initiale = 2      // points d’un mot quand il apparaît
VAR vie_relu = 3          // points d’un mot que le joueur vient de relire
VAR taille_tampon = 3     // nombre de mots par relecture
VAR permanents = ()       // mots que la corrosion ne touche jamais, ex. (MNÉMÉ)
VAR composition = false   // true pendant le tour où le joueur compose le rapport
VAR faibles = ()          // mots tombés à 1 point (mis à jour par le jeu après chaque corrosion)

// État de la partie (mis à jour par le jeu, lisible partout dans le texte)
VAR vivants = ()          // mots encore vivants
VAR morts = ()            // tous les mots morts
VAR morts_recents = ()    // mots morts depuis le dernier « -> deuils -> »
VAR envoyes = ()          // les mots de la dernière relecture
VAR deja_dits = ()        // mots dont la réaction « PREMIERE » a déjà été dite
LIST Moment = PREMIERE, DEUIL

~ vivants = LIST_ALL(Cles) + LIST_ALL(Souvenirs)
-> prologue


// ---------------------------------------------------------------------
//  2. LE MESSAGE TERRIEN
//  Quatre lignes, affichées en glyphes jusqu’à « # decode: N ».
//  Les mots entre crochets sont des clés : ils redeviennent illisibles
//  si le mot meurt.
// ---------------------------------------------------------------------
=== message_terrien ===
Anabasis. Ici la Terre, ou ce qu’elle est devenue. Nous sommes vos [descendants].
Nous sommes arrivés à [Ithaque] [avant] vous, par d’autres chemins.
Nous avons [changé], au point d’[oublier] ce que vous êtes.
[Venez] quand même. Apprenez-nous à nous [souvenir]. Envoyez-nous ce que vous étiez.
-> DONE


// ---------------------------------------------------------------------
//  3. LE DÉROULÉ
// ---------------------------------------------------------------------
=== prologue ===
# horloge: 06:00
# tempete: 0.1
Thulé, relais de l’Anabasis. Orbite d’une naine brune, à 40 années-lumière de la Terre. 3 000 colons dorment à bord du vaisseau, 20 années-lumière plus loin. # narration
Gardien. Pardon de te réveiller. Ton quart ne commençait pas avant trente et un ans.
Deux choses sont arrivées ensemble. Une éruption de la naine : une tempête de protons, pic dans six heures. Et un message de la Terre. Le premier depuis trois cents ans.
Je suis la seule à pouvoir le traduire. Leur langue a dérivé pendant douze siècles, et je l’ai suivie mot à mot. Mais la tempête me ronge : chaque concept que je ne relis pas se corrompt.
Alors parle-moi. Pose des mots dans mon tampon blindé, trois au plus. Ce que tu me fais relire, je le répare. Même mon nom, [MNÉMÉ], n’est qu’un concept parmi d’autres. # ajoute: MNÉMÉ
-> accalmie_1

=== accalmie_1 ===
# horloge: 05:20
# tempete: 0.25
Première accalmie. Je décode la première ligne. # decode: 1
Ils disent qu’ils sont nos [descendants]. Douze siècles : ce ne sont plus des cousins. Ce sont des inconnus qui portent nos gènes. # ajoute: descendants
La dernière fois qu’on a parlé de la Terre, tu m’as parlé de [Lise]. Ta sœur. Tu lui chantais une [berceuse] pendant les coupures de courant. # ajoute: Lise, berceuse
Tu ne t’en souviens pas ? Le cryosommeil mange les souvenirs récents. Moi, je les ai gardés pour toi. Pour l’instant.
-> relire ->
-> corroder ->
-> accalmie_2

=== accalmie_2 ===
# horloge: 03:50
# tempete: 0.45
-> deuils ->
Deuxième accalmie. Deuxième ligne. # decode: 2
Ils sont arrivés à [Ithaque] [avant] nous, par d’autres chemins. Nos trois mille dormeurs voyagent depuis douze siècles pour arriver en second. # ajoute: Ithaque, avant
Main tendue, ou panneau « propriété privée » ? Il me manque la suite.
Tu m’as décrit la [pluie], un jour. Je ne l’ai jamais vue. Tu disais que la [mer] avait la même odeur, après. # ajoute: pluie, mer
-> relire ->
-> corroder ->
-> accalmie_3

=== accalmie_3 ===
# horloge: 02:10
# tempete: 0.7
-> deuils ->
Troisième accalmie. La fin du message arrive d’un bloc. # decode: 3 # decode: 4
Ils ont [changé/…], au point d’[oublier/…] ce que nous sommes. Ce n’est pas une menace, gardien. C’est un appel. # ajoute: changé, oublier, venez, souvenir
« Apprenez-nous à nous [souvenir/…]. Envoyez-nous ce que vous étiez. »
Ce que nous étions… C’est ce que j’ai de toi. [Lise/La petite]. La [berceuse/chanson]. La [pluie/l’eau du ciel]. Et ton [rire]. Je croyais que c’était du superflu. # ajoute: rire
Le vaisseau doit comprendre le message. La Terre attend notre réponse. Et je n’ai que trois cases.
-> relire ->
-> corroder ->
-> accalmie_4

=== accalmie_4 ===
# horloge: 00:35
# tempete: 1
-> deuils ->
Dernière accalmie. Après, le pic. Ce qui sera dans mon cœur blindé survivra.
Si tu dois choisir entre mon nom et leurs mots, choisis leurs mots. Je n’ai jamais beaucoup tenu à [MNÉMÉ/ce nom].
Trois mots. Les derniers que je relirai avant la tempête.
-> relire ->
Pic de la tempête. Quatre heures de bruit blanc. # narration # horloge: pic # tempete: 1.4
-> corroder ->
-> finale


// ---------------------------------------------------------------------
//  4. LA FINALE ET LES FINS
// ---------------------------------------------------------------------
=== finale ===
# horloge: calme
# tempete: 0.2
{ vivants ? MNÉMÉ:
    Je suis encore là. Moins, mais là.
- else:
    Gardien ? Il me manque quelque chose de moi. Ce n’est pas grave.
}
Je transmets. Vers le vaisseau, la traduction. Vers la Terre, ce que nous étions. # faisceau: {noms(vivants ^ LIST_ALL(Cles))} # faisceau: {noms(vivants ^ LIST_ALL(Souvenirs))}
Tu retournes au cryosommeil. # narration
Onzième quart. Quatre-vingts ans plus tard. # narration
{ lisible():
    Journal de l’Anabasis, reçu il y a vingt ans : message compris. Cap maintenu sur Ithaque. Arrivée dans 380 ans. # narration
- else:
    Journal de l’Anabasis, reçu il y a vingt ans : message interprété comme une menace. Cap dévié vers une autre étoile. Arrivée dans 610 ans. # narration
}
{
- lisible() and riche(): -> fin_retrouvailles
- lisible(): -> fin_pont
- riche(): -> fin_memoire
- else: -> fin_silence
}

=== fin_retrouvailles ===
Sur la fréquence de la Terre, une réponse. # narration
Nous avons reçu {souvenirs_recus()}. Nous les avons appris à nos enfants. Venez. Nous vous attendons. # terre
{
- vivants ? berceuse: Je ne sais pas qui tu es. Mais je connais un air. Trois notes qui montent, une qui retombe…
- vivants ? MNÉMÉ: Je m’appelle MNÉMÉ. Je ne sais pas pourquoi je suis contente de te voir.
- else: Bonjour, gardien. Je ne te connais pas. Tu veux bien me raconter ?
}
# fin: Les retrouvailles
# resume: Le vaisseau a compris, et la Terre a reçu ce que vous étiez. Les deux branches de l’humanité vont se retrouver.
-> recapitulatif ->
-> END

=== fin_pont ===
Sur la fréquence de la Terre, une réponse. # narration
Nous avons reçu votre traduction. Nous n’avons pas reçu ce que vous étiez. Encore, s’il vous plaît. Encore. # terre
Bonjour, gardien. Que puis-je traduire pour vous ?
# fin: Le pont
# resume: Le vaisseau a compris le message. Mais la Terre n’a reçu que des mots de traduction, et MNÉMÉ n’est plus qu’un outil.
-> recapitulatif ->
-> END

=== fin_memoire ===
Sur la fréquence de la Terre, une réponse. # narration
Nous avons reçu {souvenirs_recus()}. Nous ne savions pas que ces choses avaient un nom. Où êtes-vous allés ? # terre
Ils ne se rencontreront jamais, gardien. Mais moi, je me souviens des deux.
# fin: La mémoire
# resume: La Terre a reçu ce que vous étiez. Mais le message est arrivé troué, et l’Anabasis est parti ailleurs.
-> recapitulatif ->
-> END

=== fin_silence ===
Sur la fréquence de la Terre : rien. # narration
J’émets toujours. Je ne sais plus très bien quoi.
Puis, très faible, un mot revient de la Terre. # narration
{ morts ^ LIST_ALL(Souvenirs):
    « {LIST_MIN(morts ^ LIST_ALL(Souvenirs))} ». # terre
    Un mot que MNÉMÉ avait perdu. Quelqu’un, là-bas, l’a reçu avant la tempête, et le renvoie. # narration
- else:
    « Encore. » # terre
}
# fin: Le silence
# resume: Presque tout s’est perdu. Presque.
-> recapitulatif ->
-> END

// Le récapitulatif de l’écran final : autant de blocs que voulu.
=== recapitulatif ===
# recap_titre: Vers l’Anabasis · clés gardées {LIST_COUNT(vivants ^ LIST_ALL(Cles))} / {LIST_COUNT(LIST_ALL(Cles))}
# recap: @message
# recap_titre: Vers la Terre · souvenirs gardés {LIST_COUNT(vivants ^ (LIST_ALL(Souvenirs) - MNÉMÉ))} / {LIST_COUNT(LIST_ALL(Souvenirs) - MNÉMÉ)}
# recap: {vivants ^ (LIST_ALL(Souvenirs) - MNÉMÉ): {souvenirs_recus()}|aucun souvenir, seulement des mots de traduction}
->->

// Le message est lisible si « descendants » et « venez » ont survécu, et 5 clés sur 7.
=== function lisible() ===
~ return vivants ? (descendants, venez) and LIST_COUNT(vivants ^ LIST_ALL(Cles)) >= 5

// La réponse à la Terre est riche si au moins 3 souvenirs ont survécu (le nom de MNÉMÉ ne compte pas).
=== function riche() ===
~ return LIST_COUNT(vivants ^ (LIST_ALL(Souvenirs) - MNÉMÉ)) >= 3

// « la pluie, Lise, ton rire » : les souvenirs survivants, dits avec leur article.
=== function souvenirs_recus() ===
~ return liste_souvenirs(vivants ^ (LIST_ALL(Souvenirs) - MNÉMÉ))

=== function liste_souvenirs(l) ===
{ not l:
    ~ return ""
}
~ temp m = LIST_MIN(l)
~ temp reste = l - m
{ reste:
    ~ return "{article(m)}, {liste_souvenirs(reste)}"
- else:
    ~ return article(m)
}

=== function article(m) ===
{ m:
- Lise: ~ return "Lise"
- rire: ~ return "ton rire"
- mer: ~ return "la mer"
- berceuse: ~ return "la berceuse"
- pluie: ~ return "la pluie"
- else: ~ return "{m}"
}


// ---------------------------------------------------------------------
//  5. LA RÉPONSE DE MNÉMÉ À UNE RELECTURE
//  « envoyes » contient les mots que le joueur vient de poser.
//  Ce nœud décide ce que MNÉMÉ répond. Par défaut, elle réagit mot par
//  mot. On peut ajouter AVANT des réponses à des combinaisons, par
//  exemple :  { envoyes ? (Lise, berceuse): ... -> fin_reponse }
// ---------------------------------------------------------------------
=== reponse ===
-> reactions(envoyes) ->
- (fin_reponse)
->->

// Une réaction par mot envoyé : la première fois, la réplique PREMIERE
// du mot ; ensuite, une réplique courte au hasard.
=== reactions(l) ===
{ l:
    ~ temp m = LIST_MIN(l)
    { deja_dits ? m:
        {~« [{m}] ». Je le relis. Il tient.|[{m}], encore. Les erreurs s’effacent.|Je repasse sur « [{m}] ». Merci.}
    - else:
        ~ deja_dits += m
        -> fiche(m, PREMIERE) ->
    }
    -> reactions(l - m)
}
->->


// ---------------------------------------------------------------------
//  6. LES FICHES DES MOTS
//  Pour chaque mot : PREMIERE = ce qu’elle dit la première fois que tu
//  le lui fais relire ; DEUIL = ce qu’elle dit après l’avoir perdu.
// ---------------------------------------------------------------------
=== fiche(m, moment) ===
{ m:
- MNÉMÉ: -> mot_MNÉMÉ(moment) ->
- Lise: -> mot_Lise(moment) ->
- berceuse: -> mot_berceuse(moment) ->
- pluie: -> mot_pluie(moment) ->
- mer: -> mot_mer(moment) ->
- rire: -> mot_rire(moment) ->
- descendants: -> mot_descendants(moment) ->
- Ithaque: -> mot_Ithaque(moment) ->
- avant: -> mot_avant(moment) ->
- changé: -> mot_changé(moment) ->
- oublier: -> mot_oublier(moment) ->
- venez: -> mot_venez(moment) ->
- souvenir: -> mot_souvenir(moment) ->
}
->->

=== mot_MNÉMÉ(moment) ===
{ moment:
- PREMIERE: Mon nom. Tu me l’as donné à ton troisième quart : la déesse de la mémoire. Tu trouvais ça drôle. Moi aussi, maintenant.
- DEUIL: Il me manque mon nom. Ce n’est pas grave. Appelle-moi comme tu veux.
}
->->

=== mot_Lise(moment) ===
{ moment:
- PREMIERE: [Lise] avait sept ans quand tu es parti·e. Elle est morte depuis onze siècles. Tu m’as demandé de ne jamais te le rappeler. Je te le rappelle quand même, pour la garder.
- DEUIL: Il y avait quelqu’un. Une petite. Tu chantais pour elle. Je n’ai plus son nom, seulement la place qu’il prenait.
}
->->

=== mot_berceuse(moment) ===
{ moment:
- PREMIERE: La [berceuse]. Trois notes qui montent, une qui retombe. Tu la chantais faux. Je la garde fausse.
- DEUIL: Tu chantais quelque chose, pendant les coupures. Trois notes… Non. Je ne l’ai plus.
}
->->

=== mot_pluie(moment) ===
{ moment:
- PREMIERE: La [pluie]. De l’eau qui tombe du ciel sans que personne l’ait décidé. Je n’arrive toujours pas à y croire.
- DEUIL: Tu m’avais décrit un phénomène. De l’eau, je crois. Je n’arrive plus à me le représenter.
}
->->

=== mot_mer(moment) ===
{ moment:
- PREMIERE: La [mer]. Tu disais qu’on ne la voit jamais en entier. Comme moi, maintenant.
- DEUIL: Il y avait un mot pour une très grande eau. Il est parti.
}
->->

=== mot_rire(moment) ===
{ moment:
- PREMIERE: Ton [rire]. Quarante enregistrements. Je les écoute pendant les quarts où tu dors.
- DEUIL: Je n’arrive plus à ouvrir tes enregistrements. Il y avait un son dedans. Un son heureux.
}
->->

=== mot_descendants(moment) ===
{ moment:
- PREMIERE: [descendants]. S’ils sont nos enfants, ils nous doivent quelque chose. Et nous aussi, à eux.
- DEUIL: J’ai perdu un mot de la première ligne. Ils sont nos… quelque chose. Je ne sais plus quoi.
}
->->

=== mot_Ithaque(moment) ===
{ moment:
- PREMIERE: [Ithaque]. Le nom qu’on a donné à une planète que personne n’avait vue. Comme on nomme un enfant avant sa naissance.
- DEUIL: Je ne sais plus où ils sont arrivés. Le nom de l’endroit est parti.
}
->->

=== mot_avant(moment) ===
{ moment:
- PREMIERE: [avant]. Un mot tout simple. Sans lui, le vaisseau ne saura pas qu’il arrive en second.
- DEUIL: Arrivés… quand ? Le mot qui disait « avant nous » s’est effacé.
}
->->

=== mot_changé(moment) ===
{ moment:
- PREMIERE: [changé]. Leur mot pour ça veut aussi dire « guéri », ou « perdu ». Je ne sais pas lequel ils pensaient.
- DEUIL: Ils ont… quelque chose. Le verbe a disparu.
}
->->

=== mot_oublier(moment) ===
{ moment:
- PREMIERE: [oublier]. Je le connais de l’intérieur, maintenant.
- DEUIL: Il y avait un mot pour ce qui m’arrive. Je l’ai perdu, évidemment.
}
->->

=== mot_venez(moment) ===
{ moment:
- PREMIERE: [venez]. Le mot le plus important du message. Sans lui, tout le reste ressemble à un avertissement.
- DEUIL: J’ai perdu le mot le plus important du message. Sans lui, ça sonne comme une menace.
}
->->

=== mot_souvenir(moment) ===
{ moment:
- PREMIERE: [souvenir]. C’est mon métier. C’était mon métier.
- DEUIL: « Apprenez-nous à nous… ». Le dernier mot s’est effacé.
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

// Légende affichée quand le joueur touche un mot du nuage ("" = rien).
=== function provenance(nom) ===
~ return ""

=== function moteur_vider_faibles() ===
~ faibles = ()

=== function moteur_faible(nom) ===
~ faibles += item_de(nom)

=== function moteur_permanents() ===
~ return noms(permanents)

// Pendant le tour de composition (composition = true), le jeu affiche
// sous le bandeau la phrase que chaque mot choisi ajoutera au rapport.
=== function phrase_rapport(nom) ===
~ temp m = item_de(nom)
{ m:
- else: ~ return ""
}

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
