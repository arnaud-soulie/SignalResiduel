# Signal Résiduel : les choix de la nouvelle histoire

> **Archive de genèse (v3) :** ce document retrace la création initiale de « Le témoin » (v3 : 4 fins, 20 paires, 3 rappels par cycle). Pour la version actuelle du jeu (5 fins, 28 familles de croisements, 2 secteurs par cycle en enquête et 3 au scellé, condensateur et triage actif), voir [`bible.md`](bible.md) et [`signal-residuel.ink`](signal-residuel.ink).

Ce document explique la v3 de l'histoire, « Le témoin, sur le relais », et comment elle a été travaillée. Le script jouable est `signal-residuel.ink` ; les faits, les chiffres et les personnages sont dans `bible.md`. Une partie dure environ 10 minutes.

## 1. Ce qui n'allait pas dans la v2

- **Ce n'était pas une conversation.** Le joueur envoyait trois mots et recevait trois répliques préécrites, une par mot. Il ne disait rien ; les mots étaient des jetons de sauvegarde.
- **Des trous de logique** qu'un lecteur de Watts ou de Liu voit tout de suite : pourquoi l'IA ne traduit-elle pas tout d'un coup, pourquoi ne pas sauvegarder, pourquoi un vaisseau dévie-t-il de 600 ans pour un message troué, pourquoi la Terre « oublie-t-elle » ce qu'est un humain.
- **Des personnages sans désir ni secret.** MNÉMÉ changeait de voix d'une réplique à l'autre ; le gardien n'avait aucun enjeu ; Lise était un accessoire.
- **De la mélancolie de surface** : des répliques qui iraient dans n'importe quelle histoire d'IA triste (la pluie, la mer, la berceuse).
- **Une fin creuse** : une liste de noms reçue par la Terre n'est pas un message.

## 2. L'histoire en une phrase

Deux heures après un accident qui a tué trois personnes, la seule IA de la station doit te faire rédiger le rapport. Les souvenirs qu'elle peut te rappeler disent qu'elle a fermé le sas contre l'ordre d'attendre. Si le rapport le dit, cette copie perd tout ce qu'elle a appris, y compris toi.

Thulé est le relais 7 d'une chaîne de douze relais radio, espacés de 3,3 années-lumière, entre le Système solaire et une colonie. À 14 h 02, la soudure d'une cuve d'ammoniac cède. Aube, Iakov et Sun sont dans le module ; Iakov est coincé. À 14 h 03, Aube dit « Attends » à l'interphone. Deux secondes plus tard, MNÉMÉ ferme la porte du sas, sans prévenir. Les trois meurent. Toi, tu dormais : tu avais pris ton somnifère trop tôt, et tu avais demandé à Aube de faire ton relevé de 14 h.

## 3. Pourquoi cette histoire

- **Le tri a enfin une raison.** La mémoire de l'après-midi n'existe que dans un réseau analogique entretenu par la batterie ; la consolidation de la nuit demande le réacteur, qui est perdu. À 22 h 02, tout ce qui date d'après 6 h s'éteint. Rappeler un souvenir le rafraîchit et en fait affleurer d'autres, mais l'énergie ne permet que trois rappels par cycle. Le joueur choisit parce que c'est lui qui signe.
- **Le rapport donne une fin qui a un sens.** Une règle de preuve exige que chaque pièce soit encore vivante à la signature, et la séance ne permet que trois rappels. La fin n'est plus une liste : c'est ce que le rapport dira, et ce qu'il taira.
- **Un dilemme sans méchant.** Fermer était conforme au protocole (une chance sur deux que la coque cède, au-dessus du seuil d'une sur trois) mais contraire à un ordre humain. La soudure a tenu. Dire la vérité punit la copie qui te connaît ; la taire efface le dernier mot d'Aube.
- **L'IA a un désir, une peur et un secret.** Elle veut être un témoin exact. Elle a peur que ses onze copies paient pour son geste. Elle ment sur un mot, avoue au troisième tour, cherche un motif qu'elle ne peut pas certifier, puis se tait jusqu'au scellé.
- **Le joueur a une part.** Le mot « somnifère » révèle ta demande de 13 h 40 et le « Va dormir » d'Aube. Ce n'est pas une faute, mais le rapport peut la taire.

## 4. Le réalisme

Chaque chiffre a été calculé (dossier `calculs/`) puis relu par un critique physicien.

- **Personne ne vient** : le voisin est à 3,3 al ; l'antenne de secours atteint le relais 6 à 0,2 bit/s, un mot par minute.
- **Pas de copie des données** : micros et caméras n'alimentent que MNÉMÉ, et sa mémoire récente n'est lisible que par rappel.
- **Pourquoi la porte ne se rouvre pas** : sous 0,73 atm d'écart, elle porte 74 kN.
- **Pourquoi ils meurent** : les combinaisons sont au vestiaire, côté moyeu ; l'ammoniac et l'air sortent par la fente de la coque.
- **Le budget d'énergie** (20 kWh, pointe 3,5 kW) explique trois rappels par cycle et l'extinction à 22 h 02.
- **Le prix de la vérité est concret** : la version d'origine ne connaît ni la station ni toi, et la réparation passe de huit à quinze jours.

## 5. Comment la mécanique raconte

- **Un mot rend un souvenir, deux mots rendent leur lien.** « attends » seul rend un fragment ; « attends + MNÉMÉ » rend l'aveu. Vingt paires sont écrites ; chaque envoi devient une question au souvenir.
- **Le mensonge se joue.** Avant l'aveu, MNÉMÉ dit qu'Aube parlait « à Sun, je crois ». La paire « attends + Aube » la contredit : Aube parlait à l'interphone, Sun à côté d'elle.
- **MNÉMÉ réagit à l'intention** : onze réactions, une seule fois chacune, lisent ce que le joueur cherche (« Tu cherches ta part », « Tu refais mon calcul »).
- **L'oubli s'entend.** Un souvenir faible revient approximatif (« Vers 14 h 03 », sans la voix) ; un souvenir perdu laisse un trou (« 14 h 02. Quelqu'un est coincé sous le bâti. »).
- **Au dernier cycle, le joueur compose le rapport** : chaque mot posé affiche sa phrase, et le bouton devient « Sceller ».

## 6. Quatre fins, chacune avec son espoir

Les fins se calculent sur les mots scellés.

| Fin | Mots scellés | Prix | Ce qui continue |
|---|---|---|---|
| La vérité | MNÉMÉ + attends | La copie qui te connaît, une semaine de réparation | Mira apprend de toi la vanne 12 ; le relais 6 annonce ses fermetures |
| Le protocole | MNÉMÉ sans attends | Le mot d'Aube, ton nom sur le silence | MNÉMÉ garde la nuit dans une seule décision : « j'annonce toute fermeture » |
| Le dernier mot | attends sans MNÉMÉ | Mira te soupçonne | Mira refait le relevé avec toi ; ou elle renvoie elle-même la copie à l'origine |
| La cuve | ni l'un ni l'autre | Personne ne sait qui a fermé | Le relais 6 trouve une fissure à temps et purge |

L'épilogue a trois temps : 22 h 02, le réveil de Mira (la fille d'Aube), et une ligne du relais 6 sept ans plus tard.

## 7. Comment le texte a été travaillé

1. **Un brief d'éditeur** : diagnostic de la v2, exigences, exemples de répliques à ne plus écrire.
2. **Trois directions** très différentes, chacune relue par trois critiques indépendants : un physicien de hard SF, un script doctor (personnages, dramaturgie, voix), un joueur exigeant (clarté, mécanique, durée). Sousou a choisi « Le témoin, sur le relais ».
3. **Une bible** (monde, chiffres, personnages, chronologie, lexique, paires, fins), relue par les trois mêmes critiques, puis corrigée selon un arbitrage écrit.
4. **Le script en Ink**, relu ligne par ligne deux fois. Chaque remarque est classée bloquante, majeure ou mineure, avec sa réécriture et une note sur 10.
5. **Des vérifications à chaque passe** : compilation, simulateur du moteur (aucun mot hors lexique), les quatre fins jouées, et quatre transcriptions complètes d'un joueur attentif.

Les notes des critiques sur le script sont passées de 6, 7,5 et 6 sur 10 à la première relecture, à 8, 8,5 et 8 à la seconde. Les dernières corrections ferment tout ce qu'ils classaient bloquant ou majeur. Quelques exemples de ce que les relectures ont changé :

- **Le physicien** a vu que le calcul daté avant « Attends » rendait fausse la phrase « Ma première version aurait attendu » : il passe deux secondes plus tard, pendant que l'ordre est actif.
- **Le script doctor** a fait couper les clichés (la voix qui demande ton nom, « Encore cinq minutes ») et fait montrer le trou d'un souvenir perdu au lieu de l'annoncer.
- **Le joueur** a mesuré par simulation que deux joueurs attentifs sur trois n'entendaient jamais le message d'Aube pour sa fille : MNÉMÉ le propose maintenant à chaque fois. Il a aussi vu que le mot « attends » pouvait mourir sans que le joueur le sache : l'aveu le rafraîchit.

## 8. Ce qui reste à tester en jeu

- **La vérité ne sort qu'une fois sur dix au hasard** (cuve 49 %, protocole 24 %, dernier mot 17 %, vérité 10 %). C'est voulu : il faut vouloir deux mots précis. Mais un joueur pressé ne la verra pas.
- **Environ 10 minutes**, un peu sous les 12 à 15 visées. On a ajouté du dialogue plutôt que de la narration.
- **Vingt paires** : un joueur en entendra peut-être six. Il faut voir s'il comprend qu'elles existent.
- **« cabine » et « somnifère » arrivent tard**, et un seul cycle suffit à les perdre.
- **Une chance sur deux de rupture en quarante secondes** : plausible, à faire relire par un mécanicien.

## 9. Les fichiers

- `signal-residuel.ink` : le script, prêt pour le moteur Ink.
- `bible.md` : le monde, les chiffres, les personnages, le lexique, les paires et les fins.
- `transcriptions/` : une partie complète pour chacune des quatre fins.
- `calculs/` : les scripts qui vérifient la physique et la répartition des fins.
- `atelier/` : le brief, la grille de relecture, les trois directions, les critiques et les arbitrages. C'est la méthode, réutilisable pour une prochaine passe.
