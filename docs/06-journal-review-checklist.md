# Journal, Review et Checklist

## Journal de trading

Tes trades **TopstepX**, relus au lancement puis toutes les 5 minutes (app Windows / Mac). Le bouton **⟳ Synchro TopstepX** relance la synchro. Les autres prop firms se mettent à jour depuis **Comptes** (bouton Synchroniser).

### Statistiques

Tous tes comptes dans la même page (v1.201.0, avant : « Stats TopstepX »).

- **Compteurs**, en haut : **challenges** passés : ratés, **funded** avec payout : sans payout, **resets** réussis : ratés, avec le détail par prop firm (un clic ouvre le total de la prop firm). Raté = fini sans être passé (cramé, reset, abonnement arrêté). Un funded est réussi dès qu'il a versé un payout. Un reset est réussi si le compte rouvert a passé son challenge (ou a eu un payout pour un funded). Chaque reset ouvre un nouveau compte, déjà compté dans les challenges ou les funded : les trois compteurs ne s'additionnent pas. Les comptes Practice ne sont dans aucun compteur (ils sont dans Mes comptes). Calcul : `scoreCalc` (pure, testée par `tools/check.js`), mêmes nombres que Mes comptes.
- **Liste des comptes** : All datas, puis un total par prop firm, puis chaque compte rangé par prop firm.
- **Apex** : Apex ne donne que le total de chaque journée (P&L net, solde, nombre d'exécutions), jamais les trades. La page d'un compte Apex est donc calculée par jour : jours gagnants, jour gagnant / perdant moyen, meilleur et pire jour, courbe du vrai solde (payouts compris), calendrier, tableau des journées. Pas de durée, de sens, de taille, de MAE / MFE ni d'hexagone. Dans All datas, ces journées comptent dans le P&L, la courbe et le calendrier, pas dans les stats par trade.
- **Non classé** : journée Apex d'un jour où tu avais aussi une fiche du Journal de Neal, impossible à séparer. Tu peux la ranger toi-même (colonne Strat du tableau). Une journée Apex sans fiche ce jour-là = hors strat.
- Un compte dont il ne reste que le solde final (vieux comptes Apex) est dans la liste (« sans détail »), mais pas dans la courbe ni dans le total.
- **Remplir Notion** (v1.187.0, Windows) : `tsxNotion` (pure, testée par `tools/check.js`) compare Statistiques aux bases Comptes et Respect du plan (Private Journal), clé = `ID TopstepX`. Crée les lignes manquantes, complète les champs vides des lignes « Import TopstepX », corrige seulement les lignes dont le commentaire commence par « Rempli par l'app ». Écriture : `notion:writeMany` (8 lignes par lot, ~3 requêtes/s, 429 réessayé). La connexion Notion doit avoir accès au Private Journal. Mode automatique (`econcal-tsx-notion-auto`) : jours passés seulement, pour laisser le temps d'écrire la fiche du jour.
- **Remplir Notion, tous les comptes** (v1.189.0) : hors strat depuis la première fiche (`horsOnly`, option `econcal-tsx-notion-all`), anciens comptes compris (clé du compte = `Nom TopstepX`, des trades = id `h…`), et journées Apex sans fiche prise (`apex:compte-jour`). Un ancien compte n'est créé que s'il porte au moins une ligne, ou une fiche « Comptes tradés par jour » (v1.204.0). Une journée Apex déjà écrite à la main (même jour, même P&L à 1 % près) n'est pas doublée. v1.201.0 : les fiches Apex de « Comptes tradés par jour » ont aussi leurs screens.
- **Tenue (jours)** (v1.204.0) : colonne de « Comptes tradés par jour » dans Notion, du premier au dernier jour de trading du compte, week-ends compris (une journée Apex sans aucun trade ne compte pas). C'est une formule Notion, l'app ne l'écrit pas : elle passe par la relation `Compte`, à double sens avec la base Comptes (`Jours tradés`). « Remplir Notion » relie donc les fiches qui n'ont pas encore de compte, sans refaire leurs screens.
- **Historique complet** (v1.188.0) : `histFills` (pure, testée par `tools/check.js`) ajoute à l'affichage les comptes Topstep d'avant la synchro et les comptes MFFU de `comptes.json` (exécutions Topstep en heure de Chicago → positions ; Practice et comptes déjà synchronisés écartés ; Apex : une ligne par journée tradée). Rien n'est écrit dans `journal-db.json` ; `params.hist = "0"` = synchro seule. Avant la première fiche : catégorie `avant`.
- **Filtre par stratégie** (v1.186.0, v1.188.0) : All datas / Time (Macro, Silver Bullet, Open Range 1, Open Range 2, 8h30) / Hors strat (`params.strat`, `params.sub`). Une fiche avec une Entrée ne prend pas un trade à plus de −3 / +6 min. `stratCalc` (pure, marqueurs `stratCalc:start / end`, testée par `tools/check.js`) regroupe les trades en positions et les relie aux fiches prises du Journal de Neal (`tsxMatch` ; « Pas pris », Review et Paper exclus). Sans fiche = hors strat, avec des signaux mesurés : revenge (≤ 15 min après une perte, tous comptes), surtaille (> 2 × la médiane de la strat, en micros), scalping (< 60 s), overtrading (4e position du jour et +), hors fenêtre, gambling (surtaille + un autre). « Cramé hors strat » = au moins la moitié des pertes du compte. Correction à la main : colonne Strat (`localStorage` `econcal-strat`). Filtre inactif tant que Notion n'est pas chargé.

- Les **KPI** (P&L net, taux de réussite, profit factor, gain moyen / perte moyenne…), chacun avec une phrase qui le résume (« 3 jours verts sur 4 »).
- **Comptes** : chaque compte TopstepX, son solde et ses chiffres.
- **Compte archivé** (disparu de TopstepX, v1.178.0) : **cramé** s'il a fini sur sa MLL (à quelques dollars près : la liquidation peut sortir un peu au-dessus), **challenge réussi** si son plus haut solde a atteint l'objectif, sinon **archivé**. Les challenges à 50 $ (départ 0 $, MLL −200 $) finis sous −200 $ ne passent plus pour réussis.
- Graphiques (dont la courbe de capital) et **calendrier P&L**.
- **Tableau des trades**, avec tags et images (la fiche **Tags** de chaque trade : note de setup de S à C, raison de sortie, erreurs…).
- **MAE / MFE** : deux colonnes du tableau des trades, en points : jusqu'où le prix est allé contre toi (MAE) et en ta faveur (MFE) pendant le trade, avec les bougies de TopstepX (5 s, ou 1 min pour un trade de plus de 20 min) du contrat du trade. Au survol, le montant en dollars. Au-dessus du tableau, les moyennes des gagnants et des perdants, et la part du MFE que tu as gardée sur les gagnants. Calculés dans l'app Windows / Mac, une seule fois par trade.
  - **Points ou R** (v1.185.12) : « MAE / MFE en Points | R » au-dessus du tableau (Points par défaut, ton choix est gardé). En R, c'est les points divisés par 1 R du trade : le tag « Stop théorique » du trade, sinon la fiche du Journal de Neal reliée (le même 1 R que MAE (R) / MFE (R) dans Notion, par exemple |sortie − entrée| ÷ RR fait), sinon le tag « Risque ». Sans 1 R, la case affiche « — » et le survol dit quoi renseigner. Ici la MAE en R n'est pas plafonnée (le vrai mouvement contre toi) ; dans Notion, elle l'est à 1 R. Au survol : les points, les dollars et d'où vient le 1 R.
  - **Tri** : clic sur l'en-tête MAE ou MFE (ou Entrée au clavier) : la plus grande d'abord, puis la plus petite, puis retour à l'ordre des dates. Le tri suit l'unité choisie ; les trades sans valeur restent à la fin.
- **Relire un trade** : bouton **Voir** au bout de la ligne du trade. La page Graphique s'ouvre sur l'actif du trade, à son heure, en 1 min (5 min si le trade a duré plus de 2 h), avec les marques d'entrée / sortie et les traits des news. Le TP et le SL ne sont pas dans les données de TopstepX, donc ils ne s'affichent pas.

### Discipline

Tes règles, vérifiées sur tes positions réelles : check-in du matin fait, stop respecté, nombre de trades, taille, trading dans tes killzones, news, pause après une perte, perte max.

- Coût des erreurs taguées, respect du plan, journées propres et séries.
- **Alertes en direct** (facultatives) quand une règle vient d'être cassée.

### Performance

Équité nette et brute, drawdown (max, le plus long, actuel), espérance en dollars et en R, profit factor, distribution des R, séries, résultats après une perte, par jour × killzone, par heure d'entrée, par contexte (avis du matin, jours de news, entrée à 15 min ou moins d'une news rouge), par compte, par tag. Deux périodes peuvent être comparées côte à côte.

### Autres onglets

- **20/80** : les valeurs qui font l'essentiel de tes gains et de tes pertes, et « sortie à 2R ou 3R ? » simulé sur le MFE de chaque setup. Le tableau « Trades pris qui ont touché 2R et fini sous 2R » dit combien ont fini au BE ou au SL, et leur **Type** (Reversal, Continuation, sans Type) ; les tableaux ont une colonne Type (v1.185.13). Avec la propriété Notion **« Cause du BE / SL »** (ce qui a ramené le trade au BE ou au SL, par exemple « Reversal : RB NQ + PB intact ES »), la même ligne compte les BE / SL par cause, et une colonne l'affiche (v1.185.14). Type et Cause du BE / SL sont aussi des filtres du Journal de Neal.
- **Hexagone de performance** : six axes, dont la Discipline.
- **Journal backtest** : le récapitulatif de chaque session de backtest clôturée.

## Review

Ta review dans **Notion** : la page « What to focus on ? » et ton journal de trading Notion, lus dans l'app (et gardés en cache pour s'ouvrir vite).

- Vues de tes bases reproduites dans l'app, biais psychologiques, analyses (loi 80/20, pire drawdown, pire série de SL, % BE / TP / SL).
- **App Windows / Mac** : ajouter, modifier, supprimer des fiches Notion depuis l'app, glisser-déposer dans le calendrier.
- **Ordre des propriétés** (v1.185.8) : la fiche d'un setup suit l'ordre de ta page Notion (Date, Actif, Compte, Conditions, Type, Séquences, RR fait… Règles respectées, Règles BE, Durée, Entrée, MAE, MFE, Sortie, Commentaire). Notion ne donne pas cet ordre aux apps (ni son API, ni ses vues) : **glisse un nom** dans la fiche pour le ranger, l'app s'en souvient pour toutes les fiches. Une propriété que tu ajoutes dans Notion apparaît toute seule, à la fin, marquée **nouvelle** jusqu'à ce que tu la ranges ; « Remettre l'ordre par défaut » sous la liste. Même ordre dans « Modifier » / « Nouveau setup » (toutes les propriétés modifiables, Règles BE comprise) et dans la vue Statistiques.
- **Sans PnL dans Notion** (v1.185.11) : tu peux supprimer la propriété PnL de ta base Macro (par exemple pour ne plus montrer tes montants à quelqu'un qui a accès à la page). L'app n'écrit que les propriétés qui existent : rien ne casse, la MAE / MFE est toujours écrite, et le P&L reste dans l'app (« P&L total TopstepX » de la fiche, colonne TopstepX de Statistiques, juste après RR Parfait). Les PnL tapés à la main (Review, Paper) disparaissent avec la propriété.
- **Trades TopstepX liés** (v1.185.8) : Brut, Frais, Commissions et Net de chaque trade (brut − frais − commissions = net), et le total quand il y en a plusieurs.
- **MAE (R) / MFE (R)** remplis depuis les bougies TopstepX du trade, en R de ton stop : jusqu'où le prix est allé contre toi (MAE, plafonnée à 1 R) et en ta faveur (MFE) entre ton entrée et ta sortie, sur le compte Master.
  - **Base NQ** (v1.185.21) : le Journal est en NQ (ES pour un trade sur MES), comme ton RR fait et ton RR Parfait. Pour un trade exécuté sur MNQH27, l'app lit les bougies de NQH27 ; ton entrée et ta sortie deviennent le prix de NQH27 coté dans la même seconde (ou minute), le plus proche de ton prix MNQ. Le panneau de la fiche montre les deux (« entrée 28 284,25 (MNQH27 28 284,00) »). Avant, les prix MNQ avec un RR fait mesuré sur NQ donnaient un mélange (MFE 3,23 au lieu de 3,09).
  - **1 R au tick près** (v1.185.21) : ton RR fait est arrondi à deux décimales ; si un seul stop au tick près redonne ce RR, c'est lui (16,75 ÷ 1,91 = 8,77, soit un stop de 8,75 pts).
  - **Anciennes fiches** (v1.185.21) : recalculées en NQ toutes seules, 20 à chaque passage, si Notion a encore la valeur que l'app avait écrite ; une valeur changée à la main reste.
  - **1 R** = le tag « Stop théorique » du trade (distance à l'« Entrée théorique », sinon au prix d'entrée), sinon |sortie − entrée| ÷ « RR fait », sinon le tag « Risque ».
  - **Contrat exact du trade** (v1.177.1) : les bougies 1 s de MNQH27 pour un trade sur MNQH27, ou 1 min quand TopstepX n'a plus les bougies 1 s (approché sur la minute d'entrée et de sortie). Jamais le produit en continu « /MNQ » : pendant la semaine du rollover, il mêle les bougies des deux contrats, ce qui donnait par exemple un MFE de 8,78 R sur un trade dont tout le mouvement faisait 4,12 R.
  - **Source des bougies** (v1.185.7) : d'abord la **série du graphique de TopstepX** (/MNQ, celle que leur graphique affiche : le contrat du trade, hors semaine de rollover), puis le contrat seul. Depuis la mi-décembre 2026, TopstepX refuse les demandes « contrat seul » (CON.F.US.MNQ.H27) : aucun trade du 7 au 18/12 n'avait pu être mesuré, d'où « bougies de MNQH27 indisponibles ». Ces trades sont remesurés une fois, tout seuls, à la synchro suivante. Même chose pour les colonnes MAE / MFE en points de Statistiques.
  - **Contrôle** : le prix d'entrée et de sortie doivent avoir coté dans ces bougies, sinon rien n'est écrit. Si rien ne convient, la fiche dit pourquoi : aucune bougie renvoyée par TopstepX, ou bougies d'un autre contrat (ton prix n'y a pas coté), ou reconnexion à TopstepX demandée.
  - **Automatique** : quand tu remplis une fiche dans Notion (Status pris : TP, SL, BE), l'app la voit en quelques secondes (vérification toutes les 5 s quand l'app est ouverte), la relie aux trades TopstepX et écrit Entrée, Sortie, PnL, MAE (R) et MFE (R) s'ils sont vides.
  - **Corrigés tout seuls** : les MAE / MFE déjà écrits avec ces mauvaises bougies sont réécrits, sauf si tu les as changés à la main dans Notion.
  - **Détail du calcul** dans la fiche du setup : le 1 R et sa source, le plus haut et le plus bas pendant le trade, les deux formules. Ton « RR Parfait » est le résultat d'une gestion parfaite (0 si le bon choix était le BE) : il est signalé seulement s'il dépasse le MFE, ce qui est impossible. Si Notion a une autre MAE / MFE que le calcul, le panneau dit d'où vient le 1 R ; quand il vient du RR fait (faux si tu avais une erreur de taille), renseigne le tag « Stop théorique » du trade pour un 1 R exact.
  - **Ton stop** (v1.185.20) : champ « Ton stop sur NQH27 » dans ce panneau (prix NQ depuis la v1.185.21). Le prix de ton vrai stop donne le 1 R exact (entrée ↔ stop sur le contrat du trade) ; il est gardé dans le tag « Stop théorique » du trade, et MAE (R) / MFE (R) sont réécrits dans Notion. Utile quand ton RR fait est mesuré sur NQ alors que tu exécutes sur MNQ : par exemple, un RR fait de 1,91 mesuré sur NQ (stop à 8,75 pts) avec les prix d'entrée et de sortie MNQ donnait un 1 R de 8,51 pts au lieu des 7,75 pts du stop MNQ. « Retirer » revient au 1 R du RR fait.
  - **Recalculés quand le 1 R change** (v1.185.20) : stop entré ou changé, tag « Stop théorique », RR fait corrigé. L'app garde les valeurs qu'elle a écrites (`jr-excv`) : seules celles que Notion a encore à cette valeur sont réécrites, jamais une valeur changée à la main.
  - **Type** (Reversal / Continuation) s'affiche avec ses couleurs de Notion ; le type de compte (Funded, Challenge, Paper, Review) est lu dans **Compte**, et déduit (« ·auto ») s'il est vide (v1.185.13).
  - **Fenêtres Time sans heures dans le nom** (v1.185.10) : Silver Bullet London = 3:00 → 4:00, Silver Bullet NY AM = 10:00 → 11:00, Silver Bullet NY PM = 14:00 → 15:00, 8:30 = 8:28 → 8:45 (heure de New York), Open Range = 7:00 → 7:40, Open Range 2 = 9:30 → 10:30. Les fenêtres « 9:50 to 10:10 » se lisent dans leur nom. Si une fiche n'est reliée à aucun trade, elle dit pourquoi (par exemple une fenêtre dont l'app ne connaît pas les heures : renseigne alors l'Entrée).
  - **Quel trade pour quelle fiche** (v1.178.0) : une fiche Long ne prend jamais un trade Short (et inversement). La fenêtre **Open Range** est 7:00 → 7:40 (heure de New York), comme tes fiches ; avant, elle était à 9:30 → 10:00, celle d'Open Range 2. Si les trades liés changent et que la MAE / MFE ne peut plus être calculée, elles sont vidées plutôt que de garder une ancienne valeur fausse.
- **Connexion Notion** : voir [Installer et démarrer](01-installer-et-demarrer.md#notion-review). Le panneau dit quelles pages l'app voit et lesquelles il faut partager.

## Checklist

Ta routine du jour en trois onglets (page **Laboratoire › Checklist**).

### Avant la session

Un **check-in** une question à la fois : questions du jour, news (celles du Calendrier, croisées avec tes killzones), biais, liquidité, plan. À la fin, un avis : **prêt**, **sous conditions** ou **stop**, et un résumé.

- **Verrou volontaire** : bloque les nouveaux ordres démo de la page Graphique jusqu'à une heure de New York (fin de ta killzone, 9h30, 11h10…), ou jusqu'à la prochaine séance avec « J'ai pris mon trade du jour ». Fermer une position, annuler un ordre ou déplacer un stop reste possible ; le Trade copier et tes comptes réels ne sont jamais touchés.
- Réglages des questions, historique des check-ins, export / import.
- **Ton biais** (v1.173.0) : le « Pourquoi » s'écrit sur plusieurs lignes (ce que tu vois), avec tes **captures**. Colle-les avec Ctrl+V, glisse-les dans la case ou choisis-les avec « + Image » (12 au plus). Un clic sur une capture l'agrandit, et × la retire.
- **Ta cible** : **REQH** et **REQL** en plus des autres cibles (et « REQH / REQL » dans les niveaux tracés). Une fois la cible choisie, précise si elle est sur **NQ** ou sur **ES**. Le résumé, l'historique et la review du soir l'affichent, par exemple « REQH sur NQ ».
- **What to focus on ?** (app Windows / Mac, Notion connecté) : à la fin du check-in, ton analyse part dans ta page Notion « What to focus on ? ». Elle y forme un bloc dépliant daté avec le biais, le pourquoi, la cible et son actif, l'IRL, les niveaux, la killzone, l'avis et tes captures. Elle est donc visible aussi dans Review › What to focus on.
  - **Modifier mes réponses :** le bloc est remplacé, sans doublon.
  - **Si l'envoi échoue :** le résumé dit pourquoi et propose « Réessayer ».
  - **Pour couper l'envoi :** Réglages du check-in › Mon avis.

### Avant le trade

Contexte (gardé d'un trade à l'autre), setup et risque, avec un verdict **GO / STOP / PAS ENCORE**, l'horloge de New York et les macros (xxh50 → xxh10).

**Modifier la checklist** (v1.178.0) : le lien en haut de la liste ouvre l'éditeur. Clique sur **Enregistrer** pour garder tes changements, ou sur **Annuler**.
- **Plusieurs checklists**, une par modèle ou par stratégie (ex. ICT Kesik, Fuck Model) : **Nouvelle checklist**, **Dupliquer**, **Supprimer**. Avec deux checklists ou plus, des boutons en haut de « Avant le trade » passent de l'une à l'autre. Le nom et le sous-titre s'affichent sous « Checklist ».
- **Sections** : renommer, monter, descendre, supprimer, ajouter. « Gardée pour la journée » : « Nouveau trade » ne la décoche pas (comme le contexte du jour). « Calcul du risque » : le calcul du risque s'affiche dans cette section (une seule par checklist).
- **Points** : texte, précision, **bloquant** (un point bloquant manquant donne STOP), monter, descendre, supprimer, et le type de réponse :
  - **case à cocher** ;
  - **choix** : une seule réponse (ex. Haussier, Baissier, Neutre) ;
  - **choix multiple** (v1.180.0) : plusieurs réponses à cocher (ex. 1st p.FVG, FVG, IFVG). Le point compte dès qu'au moins une réponse est cochée et porte l'étiquette « plusieurs réponses ».
  - Un choix demande au moins deux réponses (huit au plus), séparées par des virgules.
- **Exporter / Importer** un fichier JSON de tes checklists, **Remettre le modèle ICT Kesik** et **Ajouter le modèle Neal v2**. Les coches du jour sont gardées quand tu modifies la checklist.

**Modèle Neal v2** (v1.180.0), repris de ta page Notion. Ajouté tout seul une fois sur l'app Windows (v1.181.0), ou si tu as déjà une checklist « Neal », et affiché. Supprimé, il ne revient pas, sauf avec le bouton du modèle.
- **Routine du matin** (gardée pour la journée) : News ; Tendance / Biais daily / Narrative / Contexte (Haussier, Baissier, Neutre : repris du biais daily de ton check-in du matin) ; AMDX / XAMD ; Analyse Top Down (PDA HTF + liquidités).
- **Checklist** : Tendance / Biais / Narrative / Contexte ; Macro (bloquant) ; DOL (bloquant) ; SMT / Prise de liquidité (choix multiple) ; PDA HTF + Quadrant / Niveau ; 1st p.FVG / FVG / IFVG (choix multiple, bloquant) ; Quadrant / Niveau si pas de SMT (« Il y a un SMT » ou « Quadrant / Niveau OK », pour que le point compte aussi quand il y a un SMT).
- **Règles**, avec le calcul du risque, toutes bloquantes : A+ Setup uniquement ; Pas de news à éviter pendant le trade (FOMC, NFP, CPI, PPI, PMI) ; Risque max par jour : 1 % ; 1 TP par jour. La fenêtre d'exécution Macro est le point « Macro » de la Checklist.

**Le risque** (v1.174.0) : risque max = **ton %** de la marge avant MLL (solde − plancher MLL). Le % se change dans la ligne « Risque max = … % » (10 % par défaut).
- **Compte :** choisis un de tes comptes TopstepX actifs. Son solde et son plancher MLL sont alors repris de TopstepX et relus à chaque synchro (toutes les 5 minutes) : le risque suit ton drawdown en cours.
- **Le plus serré de mes comptes actifs :** le calcul prend le compte qui a la plus petite marge. C'est utile avec le Trade copier, où la même position part sur plusieurs comptes.
- **Saisie manuelle :** tu tapes le solde et le plancher, comme avant.
- Le risque par trade proposé dans le check-in du matin (« Ton plan ») fait le même calcul.

### Après la session

Ton plan du matin, tes trades TopstepX du jour, une review en trois questions et le plan du lendemain, repris le matin suivant.

> La Checklist calcule et affiche. Elle ne passe aucun ordre et ne décide d'aucun trade.

## Plan du jour

Ton carnet (page **Laboratoire › Plan du jour**, v1.209.0) : une page par jour de bourse.

Trois choses y sont séparées, pour que changer l'une n'abîme jamais les autres :

| | C'est quoi | Où le changer |
|---|---|---|
| **Ce que tu écris** | tes titres, tes notes, tes screens, ton biais ; chaque page garde les siens | sur la page |
| **Le modèle** (v1.211.0) | les parties que tu trouves sur une page au départ, tous les jours ou certains jours | Personnaliser › Modèle de page, ou « Répéter » à côté d'un titre |
| **Le style** (v1.211.0) | l'apparence : carnet à spirale ou Excalidraw, papier, couleur, écriture | Personnaliser › Style |

- **En haut de la page** : la date, ton **Daily Bias** (Bullish, Bearish, Neutral ; celui du check-in du matin est repris si tu n'as rien choisi), puis les **news du calendrier** avec ce que tu avais noté pour ce jour (ta décision en rouge et ton plan). Clique sur les news ou sur la note pour les modifier : c'est l'éditeur du calendrier, les deux pages restent d'accord. Les news affichées suivent les filtres du calendrier.
- **Les parties** : Pre-Market et Open au départ. Change leur titre, ajoutes-en (« + Ajouter une partie »), retire-les, monte-les ou descends-les. Dans les notes, chaque ligne commence par un tiret, et Entrée le reprend.
- **Les screens** : Ctrl+V, glisser-déposer ou « + Screen ». Écris l'intitulé dessous (NQ m1, 1st 6h Macro…). Glisse un screen pour le changer de place, de partie ou de jour. Un clic l'agrandit. Retiré par erreur : « Annuler » pendant 8 secondes.
- **Depuis Excalidraw** : dans ton tableau, sélectionne la page (Ctrl+A), Ctrl+C, puis Ctrl+V dans le plan du jour. Le biais, les parties, les notes et les images se rangent à leur place.
- **Depuis le Graphique** : appareil photo › **Ajouter au plan du jour**, puis la partie. L'actif et l'unité de temps sont déjà écrits dans l'intitulé.
- **Affichage** : 1 jour, 2 jours côte à côte ou la semaine. ← et → changent de jour, et « Aujourd'hui » ramène à la page du jour. Un point dans l'onglet d'un jour = page déjà remplie, de la couleur de ton biais.
- **Copier la page en image** : une image nette de la page, dans le style choisi, à coller sur X ou dans Discord.

### Ajouter une partie certains jours, comme TGIF le vendredi

1. Va sur une page du vendredi, clique sur **+ Ajouter une partie** et écris « TGIF ».
2. À droite du titre, ouvre **↻ cette page seulement** et choisis **chaque vendredi** (ou « tous les jours », ou « choisir les jours… »).

TGIF revient alors sur chaque page du vendredi, vide, avec sa consigne en gris. Les autres jours ne changent pas. Même chose sans passer par une page : **Personnaliser › Parties**, où TGIF, Weekly Bias, Silver Bullet, NY PM et Review sont prêts en un clic.

### Changer de modèle sans rien perdre

**Personnaliser › Modèle de page** propose « Simple » (Pre-Market, Open) et « Journée complète ». Le bouton « Créer » copie le modèle en cours sous un autre nom : tu peux ensuite le changer sans toucher au premier.

- **Page vide** : elle suit le modèle.
- **Page déjà commencée, à partir d'aujourd'hui** : elle reçoit les nouvelles parties, vides. Une partie qui quitte le modèle s'en va seulement si elle est vide.
- **Page d'avant aujourd'hui** : elle ne change jamais.
- Retirer une partie du modèle n'efface jamais ce que tu as écrit dedans, et « Annuler » reste affiché 8 secondes.

Les textes sont dans l'app. Les screens sont des fichiers à toi, dans `Bureau\Inner Circle Trader\Plans du jour`, un dossier par mois. Un screen retiré va dans `_supprimés` : il n'est pas effacé.
