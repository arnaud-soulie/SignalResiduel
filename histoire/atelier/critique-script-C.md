# Relecture C : le script (`05-signal-residuel.ink`)

Angle : le joueur sur téléphone. Sources : `simuler.js` (2 000 parties), les quatre transcriptions, et `../simC/sim_script.js` (hors du dossier : mêmes règles que le moteur, lu sans modification, 3 000 parties par type de joueur).

**En bref.** L’arbitrage est appliqué et ça se voit. Le prologue donne la règle des paires, « Aucun lien » a disparu, chaque cycle finit sur une consigne, le tour 5 pose ses deux questions. On suit l’histoire d’un cycle à l’autre. Mais deux défauts de mécanique cachent le meilleur texte et retirent le choix central à la majorité des joueurs, sans qu’ils le sachent. Les deux se corrigent en quelques lignes.

## Ce que le joueur entend vraiment

| Joueur | Vérité ou dernier mot encore possibles au tour 5 | Message de Mira en entier | Ton secret en clair | Motif |
|---|---|---|---|---|
| Au hasard | 41 % | 17 % | 24 % | 7 % |
| Un mot par cycle | 22 % | 12 % | 10 % | 0 % |
| Suit les pistes de MNÉMÉ | 38 % | 13 % | 79 % | 100 % |

**Les 54 % de « La cuve » ne sont pas un défaut.** `simuler.js` compose le rapport au hasard : un à trois mots tirés parmi six ou sept contiennent rarement « MNÉMÉ » et « attends » ensemble. Un vrai joueur lit les deux questions du tour 5 et choisit. Il ne faut donc pas rééquilibrer les conditions des fins. Le bon indicateur est la première colonne : dans six parties sur dix, la vérité n’est plus possible au scellé, et le joueur ne l’a pas décidé (remarque 2).

## BLOQUANT

**1. Le premier rappel d’un mot pâle donne sa version floue (l. 613).** `contenu` teste `faibles` avant `deja_dits`. Un mot arrivé au cycle 3 et rappelé pour la première fois au cycle 4 rend donc directement sa version floue, sans jamais avoir été entendu en clair. Cela touche « Mira », « somnifère » et « cabine », soit 1,5 premier rappel par partie au hasard. Transcription 3 : « Ton basilic a fleuri… Je n’ai plus la suite. » Puis la fin dit : « Mira écoute le message de sa mère jusqu’à “comme tu…” ». Le joueur n’a jamais entendu ces mots. Pire, au cycle 3, juste après l’aveu, « attends » envoyé seul répond « Vers 14 h 03, “Attends.” Je ne sais plus de quel micro », alors qu’elle vient de dire « à l’interphone » (testé par `--plan "sas|Iakov,cuve|attends|…"`). Enfin, la paire « Mira + MNÉMÉ » (l. 529-531) ne rend que des métadonnées : la transcription 2 met le message au rapport sans l’avoir fait entendre.
*Correction :* l. 613, `- faibles ? m and deja_dits ? m:`. Le flou ne vaut que pour ce qu’on a déjà entendu, sinon la perte ne se perçoit pas. Pour « Mira + MNÉMÉ », dire le message s’il n’a pas encore été dit. Testé sur une copie : message de Mira en entier de 17 à 34 % (au hasard) et de 13 à 36 % (pistes) ; secret en clair de 79 à 92 % (pistes).

**2. La vérité se perd au cycle 3 sans que le joueur le sache (l. 172-182).** « attends » arrive au cycle 2. S’il n’y est pas rappelé, il est pâle au cycle 3 et meurt à la fin de ce cycle. Or l’aveu forcé l’annonce sans dire qu’il s’éteint, et la piste de MNÉMÉ (« MNÉMÉ et ta cabine ») prend deux des trois cases. Un joueur qui la croit après son aveu perd la vérité dans 62 % des parties : la manipulation continue là où l’arbitrage dit qu’elle s’arrête. Le joueur découvre au tour 5 qu’il s’est tu sans l’avoir décidé.
*Correction, au choix :*
- **(a, recommandée)** L’aveu est un rappel fait devant toi : il remet « attends » à 3 points. Vérité et dernier mot restent ouverts jusqu’au scellé, et le choix se fait en connaissance de cause au tour 5. Il faut un tag au moteur, `# relu: attends`, à demander à l’éditeur. Testé en simulation : « attends » est vivant au scellé dans 100 % des parties, contre 41 % aujourd’hui.
- **(b, sans moteur)** Après `aveu_texte`, ajouter `{ faibles ? attends: « Attends » s’efface à la fin de ce cycle. Je ne te dirai pas quoi en faire. }`, et ne proposer la piste « MNÉMÉ et ta cabine » que si « attends » n’est pas pâle.

## MAJEUR

**3. La seule redite de la règle en cours de partie est obscure (l. 156).** « Je paie tes questions avant que tu les poses : à chaque cycle, je baisse d’avance ce que tu ne demandes pas. » Le prologue (l. 127) est aussi inexact : un mot déjà rappelé ne se perd qu’après trois cycles sans être demandé, pas deux.
*Correction :* l. 156, « Je n’ai pas l’énergie de tout garder. Ce que tu ne demandes pas pâlit, puis s’éteint. » l. 127, « Un souvenir que tu ne demandes pas pâlit, puis je le perds. »

**4. Une réplique répond à une question que le joueur n’a pas posée (l. 581-583).** Elle se déclenche sur tout envoi qui contient « sas » ou « MNÉMÉ », par exemple « Sun + sas » : « Tu demandes si la porte a suivi le protocole. Oui : au-dessus d’une chance sur trois, on ferme. » Au cycle 1, le joueur ne sait pas de quelle chance il s’agit, et le « Tu demandes » lui fait croire que le jeu l’a mal compris.
*Correction :* la réplique devient une déviation assumée, sans « Tu demandes » : « La porte a suivi le protocole. Quand la coque risque de céder une fois sur trois, je ferme. » La déclencher seulement si « sas » ou « MNÉMÉ » sont envoyés sans nom de personne.

**5. Au cycle 4, rien ne dit que les mots pâles manqueront au scellé (l. 204).** La consigne « au prochain cycle, tu scelles le rapport » remplace celle du cycle 2 sur les mots pâles. Mira et ton secret, pâles à ce moment-là dans la plupart des parties, s’éteignent juste avant le tour où ils comptent.
*Correction :* « au prochain cycle, tu scelles · les mots pâles s’éteignent avant ».

**6. Trois cents mots avant le premier geste (l. 117-143).** Écran titre, prologue, puis huit lignes de narration au cycle 1 (réacteur, hublot, vanne 12, Mira, basilic, copies) : deux minutes de lecture avant de toucher un mot.
*Correction :* au cycle 1, garder le hublot, « Ils étaient trois » et la question. La vanne 12 (l. 134-136) passe après la première réponse, Mira et le basilic (l. 137-138) à l’ouverture du cycle 2. Moins de 180 mots avant le premier geste.

**7. « Équipage 4 » et « revue » ne sont jamais expliqués (l. 277, 298, 431-432).** Au tour 5, « le relevé revenait à équipage 4 » ne dit pas au joueur qu’il s’agit de lui. « Revue : équipage 4. Non retenu. » et « elle signe sa propre revue » restent opaques.
*Correction :* l. 124, « Il faut un humain : il ne reste que toi. Pour la Chaîne, tu es “équipage 4”. » Dans l’aveu (l. 232), ajouter « Si tu ne le mets pas au rapport, mon journal écrira : “Revue : équipage 4. Non retenu.” » l. 298 : « elle envoie sa propre déclaration à la Chaîne ».

**8. La durée réelle est d’environ 10 minutes, pas 13 (l. 55).** Une partie affiche de 1 040 à 1 190 mots : environ six minutes de lecture, plus cinq choix. Le brief en demandait 12 à 15. Le manque vient surtout du peu de réactions à l’intention du joueur (`reaction`, l. 579-591 : quatre cas).
*Correction :* ne pas allonger la narration. Écrire six à huit réactions qui lisent l’intention : une personne avec « sas » (« Pourquoi ils ne sont pas sortis ? »), « cabine » ou « somnifère » seuls (« Tu cherches ta part »), « Mira » avec une personne. On gagne une minute et un vrai dialogue. Sinon, corriger la mention : « Environ 10 minutes ».

## MINEUR

- l. 143 : « [Iakov] a lu la cuve » ; écrire « a lu la pression de la cuve ».
- l. 685 et l. 679 : « attends », rappelé après l’aveu, répète trois fois « C’était pour moi » ou « Deux secondes plus tard ». Pour ENCORE après l’aveu, une ligne neuve : « 14 h 03. Un seul mot. Elle ne le répète pas. »

## Moteur

Rien à ajouter, sauf `# relu: mot` si l’éditeur retient la correction 2a. Le reste (`provenance`, `faibles`, `phrase_rapport`, permanents, « Sceller ») est utilisé correctement.

## Note : 6/10

Le texte est clair d’un cycle à l’autre, le tour 5 se lit et chaque fin se tient. Mais aujourd’hui, six joueurs sur dix perdent la vérité sans l’avoir choisi, et quatre sur cinq n’entendent jamais le message de Mira. 8 avec trois corrections :
1. Le flou seulement après un premier rappel (l. 613), et le message dans « Mira + MNÉMÉ ».
2. L’aveu rafraîchit « attends » (`# relu:`), ou au moins le dit pâle.
3. Les lignes 156, 204 et 583 réécrites, et « équipage 4 » présenté au prologue.
