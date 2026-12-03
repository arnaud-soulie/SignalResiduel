# Relecture C, 2e passe : script v2

Sources : `simuler.js --fichier` (2 000 parties, aucune erreur), les transcriptions, des `--plan`, et `../simC/sim_script3.js` (1 500 parties par type, avec `# relu:`).

## Mes remarques de la 1re passe

| Remarque | Statut | Ligne v2 |
|---|---|---|
| 1. Le flou au premier rappel ; « Mira + MNÉMÉ » muette | corrigé | 739, 567-572 |
| 2. « attends » perdu au cycle 3 sans le savoir | corrigé (`# relu:`) | 248 |
| 3. Règle obscure en cours de partie | corrigé | 144, 169 |
| 4. Réaction « protocole » qui comprend mal | corrigé | 656-658 |
| 5. Mots pâles avant le scellé | corrigé | 220 |
| 6. Texte avant le premier geste | corrigé : 177 mots | 136-151 |
| 7. « équipage 4 » et « revue » | corrigé | 142, 252, 317 |
| 8. Durée et dialogue | corrigé : 11 réactions, « Environ 10 minutes » juste (1 090 à 1 170 mots par partie) | 58, 650-685 |
| Mineures (l. 143, répétition d’« attends ») | corrigées | 151, 813 |

## Ce que le joueur entend vraiment (v1 → v2)

| Joueur | Vérité et dernier mot possibles au scellé | Message de Mira en entier | Ton secret en clair | Motif |
|---|---|---|---|---|
| Au hasard | 41 → 100 % | 17 → 38 % | 24 → 35 % | 7 → 6 % |
| Un mot par cycle | 22 → 100 % | 12 → 23 % | 10 → 22 % | 0 % |
| Suit les pistes de MNÉMÉ | 38 → 100 % | 13 → 36 % | 79 → 91 % | 100 % |

Au hasard, les fins se répartissent ainsi : cuve 47 %, protocole 25 %, dernier mot 18 %, vérité 10 %. Toutes sont atteignables et toutes restent ouvertes au scellé. Le choix central se fait désormais en connaissance de cause, au tour 5. Il n’y a rien à rééquilibrer.

## Ce que la réécriture a cassé ou laissé

**MAJEUR. Le prologue ne dit plus qu’il faut un rapport ni qu’on y mettra trois pièces (l. 140-141).** La v1 disait « La Chaîne attend un rapport » et « Au dernier cycle, tu choisis trois pièces ». Ces deux phrases ont disparu dans la fusion avec la règle du scellé. Le prologue parle maintenant d’« un rapport » et d’« une pièce » sans les avoir présentés. Seul l’écran titre, souvent passé, dit encore « trois mots ». Et « Ton récit de mes rappels non plus » est la phrase la plus dure de la première minute.
*Correction :* l. 140, « La Chaîne attend un rapport, signé à 22 h 02. Une machine n’y prouve pas ses actes, même sans être partie prenante, comme moi. » l. 141, « Ce que tu en raconterais non plus. Au dernier cycle, tu choisis trois souvenirs encore vivants : ce sont les pièces. » Le prologue passe à environ 140 mots.

**MAJEUR. La paire « somnifère + cabine » cache ton secret (l. 617-619).** Le cycle 3 présente les deux mots ensemble (« ta cabine et ton somnifère », l. 191). La piste du cycle 4 invite à demander « ton somnifère ». Le geste naturel est donc d’envoyer les deux, et la paire répond « ton somnifère est déjà pris… tu dors encore » : ni la demande à Aube, ni « Toi aussi ». Vérifié par `--plan "sas,MNÉMÉ|attends,sas|attends,sas,MNÉMÉ|somnifère,cabine|attends,cabine"` : la partie se finit sans que le joueur apprenne sa part.
*Correction :* comme pour Mira, en tête de la branche l. 617, `{ not (deja_dits ? somnifère): -> contenu(somnifère) -> }`. Le contenu porte déjà `toi_aussi`.

**MAJEUR. Deux joueurs attentifs sur trois n’entendent jamais le message de Mira (l. 210-219).** Les pistes du cycle 4 forment une cascade : la ligne « Tu ne l’as pas encore entendu » ne s’affiche que s’il n’y a ni secret ni motif à proposer. Or le joueur qui suit MNÉMÉ a presque toujours le secret en attente. Mira, arrivée au cycle 3, s’éteint donc pâle sans avoir été entendue : 36 % seulement l’entendent.
*Correction :* sortir le cas `vivants ? Mira and not (deja_dits ? Mira)` de la cascade et l’afficher en plus de la première piste.

**MINEUR, en une ligne :**
- l. 208, « ni tes quarante et un relevés » est opaque sans le souvenir « somnifère » : écrire « ni que tu faisais purger à la moindre baisse ».
- l. 655, « Le rapport suivra cet ordre » se lit comme un ordre donné, dans une histoire d’ordre refusé : écrire « Le rapport ira dans ce sens ».

## Note : 8/10

Toutes mes remarques de la 1re passe sont corrigées ; le choix central reste ouvert à tous jusqu’au scellé. Restent trois trous de lisibilité, chacun d’une ou deux lignes : le prologue, la paire du somnifère et la cascade de Mira. Une fois corrigés, 8,5.
