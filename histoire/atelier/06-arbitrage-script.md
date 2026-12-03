# Arbitrage de l'éditeur après la 1re relecture du script

Notes : A 6/10 (8 corrigé), B 7,5/10 (8,5 corrigé), C 6/10 (8 corrigé). Critiques : `critique-script-A.md`, `critique-script-B.md`, `critique-script-C.md`. Les trois sont compatibles : **applique toutes leurs corrections BLOQUANT et MAJEUR**, et les MINEUR sauf si l'une contredit une autre. Les précisions ci-dessous tranchent les points de contact.

## Ce que je tranche

1. **Règle du scellé à l'écran (A1) + mensonge fondu dans la règle (B l. 142) + « équipage 4 » présenté (C7).** Le prologue doit dire, en deux répliques de moins de trente mots : une machine ne prouve pas ses propres actes (même quand elle dit ne pas être partie prenante) ; ton récit de ce qu'elle te rappelle non plus ; seule compte une pièce encore vivante quand tu signes ; pour la Chaîne, tu es « équipage 4 ». Le tour 5 dit : une seule signature, trois rappels pendant la séance, donc trois pièces. Prologue sous 150 mots.
2. **Le calcul passe à 14 h 03 avec un risque qui monte (A2).** Mets à jour toutes les répliques de « quarante », la provenance, les phrases du rapport et la bible (14 h 02 min 40 devient 14 h 03 min 05). « Ma première version aurait attendu » reste vrai.
3. **Règle des heures de B (section 1 de sa critique)** : une heure au plus par réponse, seulement si le moment change ; jamais sur une question, une piste, une réaction ou un enjeu ; l'heure reste quand elle est l'information ; dans les flous et les deuils, elle survit au nom.
4. **Deuils (B)** : montrer le trou sans l'annoncer ; « Je n'ai plus… » réservé au seul deuil d'« attends ».
5. **Clichés coupés (B)** : la voix qui demande ton nom (deux occurrences) ; « Encore cinq minutes » devient « Aube s'en occupe. »
6. **Le flou seulement après un premier rappel (C1)** : `faibles ? m and deja_dits ? m` ; « Mira + MNÉMÉ » dit le message s'il n'a pas encore été dit.
7. **L'aveu rafraîchit « attends » (C2, option a).** J'ai demandé au moteur un tag de ligne `# relu: attends` qui remet le mot à `vie_relu` et le retire de `faibles`. Mets-le sur une ligne de `aveu_texte`. En attendant qu'il existe dans le simulateur, vérifie au moins que le script compile.
8. **La réparation et la vanne (B, prix de la vérité ; A14)** : rends le calendrier cohérent (jour 6 la vanne, jour 8 la boucle ne repart pas, la voix cherche vanne par vanne ce que l'autre savait) et tranche l'énergie de la réparation en une ligne.
9. **Mira dans la fin 3 avec « cabine » (A5 + B)** : elle use du droit de chaque gardien de renvoyer la copie de son relais à sa version d'origine, sans preuve ; les onze autres ne bougent pas ; puis le jour 11 de la vanne.
10. **Plus de dialogue, pas plus de narration (C8)** : six à huit réactions qui lisent l'intention du joueur (une personne avec « sas », « cabine » ou « somnifère » seuls, « Mira » avec une personne, etc.), et la réaction protocole de C4 réécrite. Moins de 180 mots avant le premier geste (C6). Mets dans `# mention:` la durée réelle estimée.
11. **Physique (A6 à A14)** : morts entre 14 h 06 et 14 h 10 ; l'ammoniac part dehors, dit dans la base du rapport ; pas de masque dans le module 3 ; « deux secondes » ; relevés cohérents (B veut « tes quarante et un relevés » dans la réplique de l'enjeu pour que le lien passe dans toutes les parties : garde-le, avec une périodicité plausible) ; « Sept ans plus tard » ; un message part quand on dit « envoie » ; « accumulateur à soufflet » dans la bible.

## Livrables

- `05-signal-residuel.ink` mis à jour sur place (garde une copie de la v1 en `05-signal-residuel-v1.ink` avant de modifier).
- `02-bible.md` mis à jour seulement là où les faits changent.
- Vérifie : compilation, `node simuler.js` (aucune erreur, aucun mot hors lexique), les quatre fins par `--plan`, et régénère les quatre transcriptions dans `transcriptions/` avec des plans qui suivent les pistes de MNÉMÉ (un joueur attentif), en écrasant les anciennes.
