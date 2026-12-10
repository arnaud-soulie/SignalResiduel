# Signal Résiduel : guide d'écriture

Pour l'histoire actuelle, « Le témoin ». Mis à jour le 8 décembre 2026.

## En bref

- **Tout le texte du jeu est dans un seul fichier : `histoire/signal-residuel.ink`.** Répliques de MNÉMÉ, narration, mots, phrases du rapport, légendes et fins. Le reste du dépôt est du code : on n'a pas besoin d'y toucher pour écrire.
- **On l'ouvre avec Inky**, l'éditeur gratuit fait pour ce format ([télécharger Inky](https://github.com/inkle/inky/releases)). On peut aussi utiliser n'importe quel éditeur de texte. Inky a deux avantages : il souligne les erreurs en rouge, et il permet de lire l'histoire dans la colonne de droite au fil de la frappe.
- **Pour voir le résultat dans le vrai jeu**, ouvre `jeu/index.html` dans un navigateur, clique « Charger une autre histoire » sur l'écran titre et choisis ton fichier. Si quelque chose ne va pas, le jeu affiche le numéro de la ligne fautive.
- **Pour que le jeu garde ta nouvelle version**, il faut le refabriquer (voir l'annexe, ou demande-le à Claude) : `jeu/index.html` contient une copie de l'histoire, qui ne se met pas à jour toute seule.

Pour comprendre l'histoire elle-même (les faits, les personnages, les chiffres), lis plutôt `histoire/bible.md`. Ce guide ne parle que de la façon de modifier le texte.

## Comment se déroule une partie

Le joueur se réveille sur Thulé deux heures après l'accident. MNÉMÉ, l'IA du relais, a tout vu, mais ses souvenirs de l'après-midi s'éteignent à 22 h 02.

1. **Le prologue** pose la situation (avec des tableaux d'ouverture plein écran puis un premier choix) et décode le début du rapport, dans le volet qui s'ouvre sur le côté.
2. **Six cycles**, de 16 h 02 à 22 h 02. À chacun des cinq premiers cycles, un choix se présente dans la station, puis le joueur choisit un à deux secteurs mémoire autour de l'iris de MNÉMÉ et appuie sur « Consulter ».
   - Un secteur seul : la console rejoue l'archive correspondante (micro, caméra, journal), puis MNÉMÉ l'éclaire.
   - Deux secteurs qui vont ensemble (par exemple « Iakov » et « cuve ») : l'écran signale le lien et elle raconte ce qui les relie. Si la paire n'a pas de texte prévu, elle joue chaque secteur séparément.
   - Ensuite, elle réagit parfois en une ligne à ce que le joueur semble chercher.
   - Le bouton du condensateur (`⚡`) permet de stabiliser un secteur affaibli sans utiliser la consultation (1 impulsion au départ, +1 si on coupe la lampe de la serre au cycle 2, au prix de −2 °C), et le triage actif (`⊘ Triage`, une fois par cycle) permet de sacrifier un secteur encore viable (2–3 points) pour en sauver un autre.
3. **Les secteurs qu'on ne consulte pas sont délestés** par le gestionnaire de batterie : ils passent en alerte rose puis disparaissent à la fin du cycle. Au début du cycle suivant, MNÉMÉ constate quelles archives sont hors ligne. « sas » et « MNÉMÉ » sont verrouillés en permanence.
4. **Au sixième cycle** (21 h 12), le bouton devient « Sceller ». Le joueur choisit jusqu'à trois mots : chacun ajoute une phrase au rapport. Ces mots décident de la fin.
5. **La fin** raconte les jours qui suivent, puis un écran récapitule le rapport, les pièces jointes et les souvenirs perdus.

### Les treize mots

| Mot | Apparaît | Ce qu'il rappelle |
| --- | --- | --- |
| sas | prologue | la porte du sas 3 (ne s'éteint jamais) |
| MNÉMÉ | prologue | ses propres actes (ne s'éteint jamais) |
| Aube, Iakov, Sun | cycle 1 | les trois coéquipiers disparus |
| quarante | cycle 1 | le calcul de MNÉMÉ : quarante secondes |
| cuve | cycle 2 | la cuve d'ammoniac qui a cédé (et le défaut de série pour le relais 6) |
| carnet | cycle 2 | le carnet papier de Iakov et les trois mois de baisse de pression |
| Mira | cycle 2 | la fille d'Aube, et le message de sa mère |
| attends | cycle 3 | le dernier mot d'Aube dans l'interphone |
| somnifère, cabine | cycle 4 | ce que faisait le joueur et pourquoi MNÉMÉ a fermé |
| silence | cycle 5 | les deux heures de veille de MNÉMÉ et son hésitation de 14 h 47 |

### Les cinq fins

Elles dépendent seulement des mots scellés au sixième cycle :

| Mots scellés | Fin |
| --- | --- |
| « MNÉMÉ », « attends » et « silence » | Le témoin intègre |
| « MNÉMÉ » et « attends » (sans « silence ») | La vérité |
| « MNÉMÉ » sans « attends » | Le protocole |
| « attends » sans « MNÉMÉ » | Le dernier mot |
| ni « MNÉMÉ » ni « attends » | La cuve |

Les autres mots scellés changent des détails de la fin (ce que Mira lit, ce que répond le relais 6).

## Où trouver quoi dans le fichier

Le fichier est découpé en parties numérotées, avec un titre en commentaire. Dans Inky, cherche le nom indiqué (Ctrl+F ou Cmd+F).

| Ce que tu veux changer | Où c'est | Nom à chercher |
| --- | --- | --- |
| Les textes de l'interface (titre, pitch, boutons, horloge) | partie 0, tout en haut | `# titre:` |
| La liste des mots | partie 1 | `LIST Cles` et `LIST Souvenirs` |
| Le rapport structuré R7-1402, dans le volet « Rapport » | partie 2 | `=== message_terrien ===` (lignes d'en-tête `::`, titres `##` et 8 lignes décodées) |
| Le réveil | partie 3 | `=== prologue ===` |
| Ce que dit MNÉMÉ à chaque cycle | partie 3 | `=== cycle_1 ===` à `=== cycle_6 ===` |
| L'aveu de MNÉMÉ | partie 3 | `=== aveu_texte ===` |
| Ce qui mène à chaque fin | partie 4 | `=== finale ===` |
| Le texte des fins | partie 4 | `=== fin_temoin_integre ===`, `=== fin_verite ===`, `=== fin_protocole ===`, `=== fin_dernier_mot ===`, `=== fin_cuve ===`, et les morceaux communs `coupure`, `annonce`, `echo_trous_rapport`, `echo_basilic`, `echo_carnet_vestiaire`, `modificateurs`, `coda` |
| L'écran final | partie 4 | `=== recapitulatif ===` |
| La phrase qu'un mot ajoute au rapport | partie 4 | `=== function phrase(m) ===` |
| La légende affichée quand on touche un mot | partie 4 | `=== function provenance(nom) ===` |
| Si deux mots forment une paire encore inédite | partie 5 | `=== function a_un_lien(nom_a, nom_b) ===` |
| La réponse à deux mots envoyés ensemble | partie 6 | `=== reponse ===` |
| La petite réaction après un rappel | partie 6 | `=== reaction ===` |
| Ce que MNÉMÉ dit d'un mot seul | partie 7 | `=== mot_cuve(moment) ===`, `=== mot_Aube(moment) ===`, etc. |
| Les règles du jeu | partie 8, tout en bas | `//  8. MÉCANIQUE DU MOTEUR` (à ne pas modifier) |

## Lire une ligne du fichier

**Une ligne de texte simple est une réplique de MNÉMÉ.** Il n'y a ni guillemets ni virgules à respecter : on écrit comme dans un traitement de texte. Le reste est un petit nombre de signes :

| Ce que tu vois | Ce que ça veut dire |
| --- | --- |
| `// …` | Un commentaire, pour les auteurs. Le joueur ne le voit jamais. |
| `… # plan: titre.jpg` | Affiche cette ligne sur un tableau d'ouverture plein écran (avec éventuellement `# cadre: sas` et `# surtitre: …`). |
| `… # narration` | Cette ligne n'est pas dite par MNÉMÉ : c'est de la narration (action ou décor), affichée en italique sans nom d'orateur. |
| `… # archive: 14 h 01 · Micro module 3` | Un extrait direct d'enregistrement (audio, caméra, journal), affiché dans un encart cyan avec sa source. |
| `… # voix: Mira` | Une réplique directe d'un personnage humain (comme Mira dans les fins), avec son nom affiché en doré pâle. |
| `… # memoire: Ce matin` | Un flash de souvenir humain involontaire du protagoniste (en italique ivoire à filet pointillé). |
| `… # hesitation` | Ajoute une brève hésitation lumineuse de l'iris et de la frappe avant la réplique. |
| `… # temp: 12` | Règle la température affichée du moyeu en °C (pilote aussi le givre discret sous 10 °C). |
| `… # souvenir: Mira` | Affiche nettement l’image de ce secteur dans l’iris (ou `aucun` pour vider l’iris). |
| `… # usine` | Une réplique de la version d'usine froide et impersonnelle, en police machine blanche. |
| `… # radio: Relais 6` | Une transmission radio / balise, affichée en police machine cyan. |
| `[Aube]` | Référence à un des treize secteurs : en vert s'il est encore en ligne, en rose barré (`⊘`) s'il a été délesté. |
| `[Aube/une voix]` | Si le secteur « Aube » est délesté, affiche « une voix » en rose à la place. |
| `… # gain_surcharge: 1` | Ajoute une impulsion au condensateur de secours (`⚡`). |
| `:: …` et `\#\# …` | Dans `message_terrien` : ligne d'en-tête (`::`) ou titre de section (`\#\#`, avec `\` devant chaque `#` pour qu'Inky ne le prenne pas pour un tag) du rapport. Les autres lignes se décodent avec `# decode: 1` à `# decode: 8`. |
| `… # ajoute: cuve, attends` | Après cette ligne, ces mots apparaissent autour de l'iris. |
| `… # consigne: …` | Remplace la petite consigne affichée sous la réplique, pour le prochain rappel. |
| `# horloge: 17:04` | L'heure affichée en haut de l'écran. |
| `# energie: 0.7` | La lumière du décor, de 1 (pleine) à 0 (éteinte). Elle baisse à chaque cycle. |
| `{ vivants ? Mira: … }` | « Si le mot Mira n'est pas éteint, afficher … ». `morts ? Mira` veut dire l'inverse. |
| `{ aveu: … - else: … }` | « Si MNÉMÉ a déjà avoué, ceci, sinon cela. » |
| `{ rapport ? cabine: … }` | « Si le joueur a scellé le mot cabine, afficher … ». |
| `-> cycle_2` | « Passer à la partie cycle_2. » |
| `-> deuils ->`, `-> relire ->` | « Faire ce morceau, puis revenir ici. » Par exemple, `-> relire ->` est le moment où le joueur choisit ses mots. |
| `~ …` | Une ligne de calcul : elle met à jour l'état de l'histoire et ne s'affiche pas. |
| `=== nom ===` | Le début d'une partie. |

Les lignes qui commencent par `{`, `}`, `-` ou `~` sont de la logique. On peut réécrire le texte qui se trouve après les deux-points sans y toucher.

## Recettes

### Changer une réplique

Cherche la phrase dans Inky et remplace-la. Garde les crochets autour des treize mots, et garde ce qui suit `#` en fin de ligne.

### Changer ce que MNÉMÉ dit d'un mot seul

Chaque mot a sa fiche, par exemple `=== mot_cuve(moment) ===`. Elle contient quatre répliques, une par situation :

| Dans le fichier | Quand MNÉMÉ la dit |
| --- | --- |
| `- PREMIERE:` | La première fois que le joueur demande ce mot. |
| `- ENCORE:` | Les fois suivantes. Elle ajoute un détail nouveau. |
| `- FLOU:` | Le mot a pâli (il ne reste qu'un point). Le souvenir devient imprécis. |
| `- DEUIL:` | Le mot vient de s'éteindre. C'est ce qu'il en reste, au début du cycle suivant. |

Les fiches de « sas » et « MNÉMÉ » sont écrites un peu différemment (`- moment == ENCORE:`, `- aveu:`, `- else:`), parce que ces deux mots ne pâlissent jamais : elles n'ont que les répliques « première fois avant l'aveu », « première fois après l'aveu » et « encore ».

Certaines répliques changent selon que MNÉMÉ a déjà avoué ou non : elles sont dans un bloc `{ aveu: … - else: … }`. La première version est dite après l'aveu, la seconde avant.

### Changer la réponse à deux mots envoyés ensemble

Dans `=== reponse ===`, chaque paire commence par une ligne comme `- e ? (Iakov, cuve) and nouvelle(P_IC):`, ce qui veut dire « si le joueur a envoyé Iakov et cuve, et que cette paire n'a pas encore été racontée ». Le texte de la réponse suit. Les lignes `~ …` qui l'entourent ne s'affichent pas : laisse-les en place.

Les paires sont essayées dans l'ordre du fichier : si deux secteurs consultés ensemble forment une paire écrite pas encore entendue, celle-ci est jouée ; sinon chaque secteur est raconté seul.

Pour **ajouter une paire**, il faut lui donner un nom dans `LIST Paires`, ajouter sa réponse dans `=== reponse ===` et l'ajouter aussi dans `=== function a_un_lien(nom_a, nom_b) ===` pour que le jeu détecte le lien quand le joueur pose les deux mots. Le plus simple est de copier une paire existante et de changer les deux mots et le nom (par exemple `P_IC`) aux endroits correspondants.

### Changer une phrase du rapport ou une légende

- **La phrase qu'un mot ajoute au rapport** quand on le scelle est dans `=== function phrase(m) ===`, une ligne par mot : `- cuve: ~ return "…"`. Change seulement le texte entre guillemets droits, et n'y mets pas de guillemets droits `"` (les « chevrons » français vont très bien).
- **La légende** affichée quand on touche un mot est dans `=== function provenance(nom) ===`, sur le même modèle.

### Changer une fin

- Le texte de chaque fin est dans son nœud (`fin_verite`, etc.). Les deux dernières lignes avant `-> recapitulatif ->` donnent le titre et le résumé de l'écran final : `# fin: La vérité` et `# resume: …`.
- Les morceaux partagés par plusieurs fins sont juste en dessous : `coupure` (22 h 02, quand la copie de MNÉMÉ reste), `annonce`, `modificateurs` (les détails qui dépendent des autres mots scellés) et `coda` (la réponse du relais 6).
- Ce qui mène à chaque fin est dans `=== finale ===`. Si tu veux une autre règle, décris-la-moi, ou modifie ces lignes sur le même modèle.

### Changer les textes de l'interface

Tout en haut du fichier, chaque ligne `# nom: texte` règle un texte fixe de l'écran :

| Ligne | Où le texte s'affiche |
| --- | --- |
| `# titre:` | Le titre de l'écran d'accueil et de l'onglet. |
| `# lieu:` | En haut à gauche pendant la partie. |
| `# bandeau:` | Le titre du rapport, dans le volet qui s'ouvre avec le bouton « Rapport ». |
| `# horloge_avant:`, `# horloge_pic:`, `# horloge_calme:` | L'horloge : le texte devant l'heure, le texte à 22 h 02, le texte après. |
| `# horloge_debut:`, `# horloge_fin:` | Les deux heures aux bouts de la barre du temps, en haut de l'écran (par exemple 16:02 et 22:02). |
| `# pitch:`, `# regle:` | Les paragraphes de l'écran d'accueil (on peut en mettre plusieurs). |
| `# bouton:` | Le bouton qui lance la partie. |
| `# bouton_relire:`, `# bouton_sceller:` | Le bouton d'envoi des mots, aux cycles 1 à 5 puis au cycle 6. |
| `# tampon:`, `# tampon_sceller:` | Le texte au-dessus des cases de consultation (cycles 1 à 5) puis du scellé (cycle 6). |
| `# mention:`, `# mention_fin:` | Les petites mentions en bas de l'écran d'accueil et de l'écran final. |
| `# decor: glace` | Réglage de l'ancienne version, sans effet aujourd'hui : les décors sont des images (dossier `src/images/`). |

Ces lignes doivent rester tout en haut, avant le premier texte de l'histoire.

## Vérifier son travail

1. **Dans Inky** : s'il n'y a rien en rouge, le fichier est valide. La colonne de droite permet de lire l'histoire. Les deux choix « tampon » et « corrosion » qu'Inky propose sont des repères pour le jeu : clique-les pour avancer. Dans Inky, aucun mot n'est rappelé ni ne s'éteint, donc certaines répliques ne s'y voient pas.
2. **Dans le jeu** : « Charger une autre histoire » sur l'écran titre, puis joue. C'est le seul endroit où l'on voit les mots pâlir et s'éteindre.
3. **Pour aller plus loin**, un simulateur joue des milliers de parties d'un coup et dit quelles fins sortent et combien souvent, ou écrit une partie entière en texte pour la relire d'une traite. Il demande une commande dans un terminal (voir l'annexe), donc tu peux aussi me demander de le lancer.

Quand ta version te convient, pousse le fichier dans le dépôt et demande-moi de l'intégrer au jeu publié.

## Petit lexique

Certains noms du fichier datent des premières versions. Voici ce qu'ils désignent dans « Le témoin » :

| Dans le fichier | Dans le jeu |
| --- | --- |
| `Cles` | Les mots qui comptent pour le rapport : sas, MNÉMÉ, attends, quarante, cuve, carnet, cabine, somnifère, silence. |
| `Souvenirs` | Les personnes : Aube, Iakov, Sun, Mira. |
| `tampon`, `relire` | Les cases de consultation (2 en enquête, 3 au scellé), et le moment où le joueur y pose ses secteurs. |
| `corrosion`, `corroder` | La fin d'un cycle : les mots non demandés pâlissent ou s'éteignent. |
| `vie` | Les points d'un mot : 2 quand il apparaît, 3 quand on le rappelle, un de moins à chaque cycle sans rappel. À 0, il s'éteint. |
| `faibles` | Les mots qui n'ont plus qu'un point (pâles). |
| `permanents` | Les mots qui ne s'éteignent jamais : sas et MNÉMÉ. |
| `surcharges_initiales` | Le nombre de fois où le condensateur de secours peut stabiliser un mot affaibli (1 dans cette histoire). |
| `a_un_lien` | Indique à l'écran si deux mots posés ensemble forment une paire pas encore entendue. |
| `composition`, `rapport` | Le sixième cycle, et les mots scellés. |
| `message_terrien`, `# decode:` | Le rapport structuré R7-1402 (`::` pour l'en-tête, `##` pour les titres de section) dans le volet « Rapport », et le moment où une ligne devient lisible. |
| `deuils` | Ce que MNÉMÉ dit au début d'un cycle des mots perdus au cycle précédent. |
| nœud | Une partie du fichier qui commence par `=== nom ===`. |
| tag | Une indication pour le jeu, après `#` : elle ne s'affiche pas telle quelle. |

## Annexe : pour qui code

**Les outils** (Node.js requis, une fois `npm install` à la racine du dépôt) :

- `npm run simuler` : 2 000 parties au hasard, la répartition des fins et les erreurs repérées (mot entre crochets hors de la liste, `# ajoute` d'un mot inconnu, erreur Ink).
- `npm run simuler -- --lire` : une partie au hasard, en transcription complète.
- `npm run simuler -- --plan "sas,MNÉMÉ|Iakov,cuve|attends,MNÉMÉ|somnifère|silence|MNÉMÉ,attends,silence"` : une partie avec ces mots, cycle par cycle (6 cycles séparés par `|`).
- `npm run simuler -- --fichier autre.ink` : simule un autre fichier.
- `npm run construire` : vérifie l'histoire et refabrique `jeu/index.html`, qui fonctionne alors seul, sans serveur.
- `npm run dev` : ouvre le jeu sur `http://localhost:8000/src/` ; il lit directement `histoire/signal-residuel.ink`, il suffit de recharger la page après chaque modification.
- `npm test` : vérifie que l'histoire compile et que les cinq fins restent atteignables.

Le détail technique de ce que le jeu attend du fichier (fonctions, variables, tags) est dans `docs/contrat-ink.md`.

**Tous les tags reconnus par le moteur** :

- En haut du fichier : `titre`, `lieu`, `bandeau`, `horloge_avant`, `horloge_pic`, `horloge_calme`, `horloge_debut`, `horloge_fin`, `orateur_defaut`, `deleste`, `delestes`, `pitch`, `regle`, `bouton`, `bouton_relire`, `bouton_sceller`, `tampon`, `tampon_sceller`, `piste_fin` (`Titre :: indice`, un par fin), `mention`, `mention_fin`, `decor` (sans effet aujourd'hui).
- Sur une ligne : `plan: fichier.jpg` (tableau d'ouverture plein écran), `cadre: mot` (image-souvenir centrale sur un plan), `surtitre: …` (repère en haut d'un plan), `narration`, `archive: source` (extrait direct d'enregistrement), `memoire: repère` (flash humain), `voix: Nom` (parole directe d'un personnage humain), `usine` (copie d'usine froide avec coupure sonore), `radio: source` / `terre` (transmission balise en cyan), `hesitation` (bref recul optique), `temp: N` (température en °C), `souvenir: mot` (ou `aucun`, image affichée dans l’iris), `ajoute: a, b`, `relu: a, b` (remet ces secteurs à 3 points), `gain_surcharge: N` (ajoute des impulsions au condensateur), `decode: N`, `horloge: HH:MM` (ou `pic`, `calme`), `energie: 0..1` (l'anneau autour de l'iris, la lumière et la chaleur de la nappe sonore), `tempete: 0..1.4` (un grondement), `consigne: …`, `faisceau_rapport` (faisceau d’émission portant les pièces scellées), `faisceau: a, b` (un faisceau de transmission par tag), `fin: …`, `resume: …`, `recap_titre: …` et `recap: …` (blocs de l'écran final ; `@message` y est remplacé par le rapport).

**Ce que le moteur lit ou écrit dans l'Ink** : `vie_initiale`, `vie_relu`, `taille_tampon`, `taille_rapport`, `surcharges_initiales`, `permanents`, `composition` ; il écrit `vivants`, `morts`, `morts_recents`, `envoyes`, `faibles` via les fonctions `moteur_*` (et appelle `moteur_surcharge(nom)` lors d'une décharge du condensateur et `moteur_triage(source, cible)` lors d'un triage actif), et lit `phrase_rapport(nom)`, `provenance(nom)`, `a_un_lien(a, b)`, `lien_masque(a, b)`, `alerte_rapport(a, b, c)`, `etat_enquete()`, `moteur_paires_dites()`, `moteur_nb_paires()` ainsi que le nœud structuré `message_terrien` (`::`, `##`, lignes de contenu). Les choix nommés exactement « tampon » et « corrosion » lui sont réservés ; tout autre choix Ink s'affiche en bouton.
