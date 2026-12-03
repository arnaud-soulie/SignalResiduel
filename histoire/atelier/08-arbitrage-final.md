# Arbitrage final (2e relecture du script)

Notes : A 8/10 (9 corrigé), B 8,5/10 (publiable corrigé), C 8/10 (8,5 corrigé). Critiques : `critique-script2-A.md`, `critique-script2-B.md`, `critique-script2-C.md`. C'est la dernière passe : corrige ce qui suit, rien d'autre. Garde une copie de la v2 en `05-signal-residuel-v2.ink` avant de modifier.

## A et B

1. **Les secondes du calcul (A, MAJEUR).** Le calcul passe à **14 h 03 min 08**, après « Attends » (min 07) : le seuil est franchi pendant que l'ordre est actif, donc « Ma première version aurait attendu » redevient exact. Script (`phrase(quarante)` et partout où :05 apparaît), bible (chronologie, §1 règle de la Chaîne si besoin) et récapitulatifs.
2. **La coda de la fin 3 avec « cabine » (A, MAJEUR) et le modificateur `quarante` (A, mineur).** Seule la copie de Thulé revient à l'origine dans ce cas. La coda et le modificateur testent `verite()` au lieu de `ramenee`. La fin 3 avec « cabine » reçoit sa propre ligne du relais 6, celle d'une copie qui n'a pas changé et qui lit « Attends » sans nom (par exemple « Reçu. Aucune pièce ne nomme MNÉMÉ. »). Vérifie que la fin vérité garde ses deux codas.
3. **Le mensonge qui se contredit (B, MAJEUR, et A mineur, l. 658).** La réaction R_PROTOCOLE devient : « La porte a suivi le protocole. Au-dessus d'une chance sur trois que la coque cède, le module est isolé. »
4. **Le prologue (B et C, MAJEUR, l. 140-144).** Deux défauts : il est abstrait (B), et il ne dit plus qu'un rapport est attendu ni qu'on y met trois pièces (C). Dans la bouche de MNÉMÉ : toujours « souvenir » ; « pièce » seulement pour le rapport. Base, à ajuster si le rythme l'exige :
   - « La Chaîne attend un rapport, signé à 22 h 02. Une machine n'y prouve pas ce qu'elle a fait, même quand elle n'est pas partie prenante. Je ne le suis pas. »
   - « Ce que tu raconteras de mes souvenirs non plus. Au dernier cycle, tu choisis trois souvenirs encore vivants : ce sont les pièces. »
   - « Il ne reste que toi pour signer : « équipage 4 ». »
   - l. 143 inchangée.
   - l. 144 : « Donne-moi un mot, je te rends son souvenir ; deux, ce qui les relie. Un mot que tu ne demandes pas pâlit, puis se perd. »
   Le prologue reste sous 150 mots, le premier geste sous 180. Le tour 5 continue de compter (« trois rappels, donc trois pièces ») sans contredire le prologue.
5. **Les MINEUR de B, acceptés** : l. 655-685 (varie au moins deux des quatre « Tu cherches… », par exemple « Ta part ? Deux secondes, et six mètres jusqu'au levier. Tu dormais. ») ; l. 685 ; l. 589 ; l. 252 ; l. 184-185 ; l. 361 ; l. 317.
6. **Refusé : l. 880 (B).** Le relevé mensuel est l'inspection humaine qui décide de la purge ; « Hier, huit » est la jauge que Iakov compare au relevé automatique de la veille. Pas de contradiction. Garde « relevé mensuel ».

## C

7. **La paire « somnifère + cabine » cache ton secret (C, MAJEUR, l. 617).** En tête de la branche : `{ not (deja_dits ? somnifère): -> contenu(somnifère) -> }`, comme pour Mira, puis la réplique de la paire. Vérifie que `toi_aussi` passe bien par là, et le plan de C : `sas,MNÉMÉ|attends,sas|attends,sas,MNÉMÉ|somnifère,cabine|attends,cabine`.
8. **Le message de Mira (C, MAJEUR, l. 210-219).** Sors le cas `vivants ? Mira and not (deja_dits ? Mira)` de la cascade : il s'affiche en plus de la première piste. Garde le cas « déjà entendu » dans la cascade.
9. **MINEUR de C, acceptés.**
   - l. 208 : « Elle ne saura ni la vanne 12, ni que tu fais purger la cuve à la moindre baisse. » (le lien avec le souvenir « somnifère », l. 880, passe par l'habitude de purger.)
   - l. 655 : « Tu commences par eux. Le rapport fera de même : eux, la cuve, puis la porte. »

## Livrables

- `05-signal-residuel.ink` mis à jour sur place (copie de la v2 en `05-signal-residuel-v2.ink`).
- `02-bible.md` mis à jour seulement là où les faits changent (14 h 03 min 08, coda de la fin 3, prologue au §6, une ligne au §10).
- Vérifie : compilation (inkjs), `node simuler.js --fichier …` (aucune erreur, aucun mot hors lexique), les quatre fins par `--plan`, le plan de C ci-dessus, et régénère les quatre transcriptions dans `transcriptions/` (joueur attentif), en écrasant les anciennes.
- Réponds en 120 mots au plus : ce qui a changé, les chiffres du simulateur, le nombre de mots du prologue.
