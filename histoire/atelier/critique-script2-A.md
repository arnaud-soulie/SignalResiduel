# Relecture A, 2e passe : `05-signal-residuel.ink` (v2)

Les numéros de ligne renvoient à la v2.

## Mes remarques de la 1re passe

| # | Remarque | État |
|---|---|---|
| 1 | Règle du scellé à l’écran | **Corrigée** (l. 140-141, 237) |
| 2 | Calcul daté de 14 h 03 | **Corrigée dans la prose** (l. 150, 469, 542, 555, 576, 624, 831-844) ; reste une faille dans les secondes (voir 1 ci-dessous) |
| 3 | Journal qui n’accepte que des décisions | Corrigée (l. 298, 361) |
| 4 | « La purge se décide au relevé » | Corrigée (l. 589) |
| 5 | Droit du gardien, sans preuve | Corrigée (l. 317) |
| 6 | Morts entre 14 h 06 et 14 h 10 | Corrigée (l. 120) |
| 7 | Ammoniac dehors, dans la base | Corrigée (l. 119) |
| 8 | Pas de masques au module 3 | Corrigée (l. 185) |
| 9 | « en deux secondes » | Corrigée (l. 542) |
| 10 | Relevé mensuel | Corrigée (l. 880) |
| 11 | « Sept ans plus tard » | Corrigée (l. 404-412) |
| 12 | « envoie » | Corrigée (l. 932) |
| 13 | Accumulateur à soufflet | Corrigée (bible) |
| 14 | Énergie de la réparation | Corrigée : remplissage à la main, poussé par l’azote (bible) |

Mes deux blocages d’origine sont fermés dans le texte : la mort des trois (l. 119, 184-185, 601) et le scellé (l. 140-141, 237).

## MAJEUR

**1. l. 449 (et bible l. 99) : les secondes contredisent encore « Ma première version aurait attendu ».** La pièce « quarante » date le calcul de 14 h 03 min 05. La bible précise que le risque franchit le seuil à ce moment-là, et « Attends » n’arrive qu’à 14 h 03 min 07. Entre :05 et :07, aucun ordre n’est actif : le protocole commande de fermer, et la version d’origine aurait fermé à :05, avant Aube. Le récapitulatif de la fin 1 met les trois horodatages côte à côte (:05, :07, :09), et le lecteur fait le calcul.
*Réécriture l. 449* : « 14 h 03 min 08 : la fissure avance ; dégager Iakov demande quarante secondes ; la soudure a une chance sur deux de céder et de vider le moyeu. Elle a tenu. » Dans la bible, 14 h 03 min 05 devient 14 h 03 min 08.
Le seuil tombe alors après l’ordre : « Deux secondes plus tard, je ferme » (l. 248) et la règle de la Chaîne redeviennent exacts.

**2. l. 404-406 : la coda de la fin 3 « avec cabine » contredit la ligne 319.** Le texte dit « Les onze autres copies ne changent pas. » (l. 319), puis le relais 6 répond comme une version d’origine : « Sas 1. Ordre humain d’attendre. J’attends. » (transcription 3, l. 101). La cause : `ramenee` passe à vrai pour la seule copie de Thulé, et la coda le lit comme un retour de toute la Chaîne.
*Correction* : la coda doit tester `verite()` au lieu de `ramenee` dans ses deux premières branches. La fin 3 « avec cabine » tombe alors sur « Reçu. », ou mieux sur une ligne propre : « Sept ans plus tard, le relais 6 répond : « Reçu. Aucune pièce ne nomme MNÉMÉ. » »

## MINEUR (une ligne chacun)

- **l. 658 (dans la même réponse que la l. 529, avant l’aveu).** Elle dit « Je n’ai pas rappelé qui » puis, aussitôt, « je ferme ». *Réécriture* : « La porte a suivi le protocole : au-dessus d’une chance sur trois, elle se ferme. »
- **l. 391.** Dans la fin 3 « avec cabine », `not ramenee` masque la pièce « quarante » alors que la Chaîne la lit. Tester `not verite()`.

## Note : 8/10

Toute la physique tient désormais : pressions, débit, délais, énergie, ammoniac, combinaisons. La règle du scellé est à l’écran, et chaque « pourquoi ne pas simplement… » que j’avais relevé est fermé dans le texte. Restent deux corrections d’une ligne : le chiffre des secondes (:05 devient :08) et le test de la coda. Avec elles, 9/10 sous mon angle.
