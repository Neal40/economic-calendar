# Contrats et rollover

Un contrat à terme (future) a une **date d'échéance**. Plusieurs fois par an, le marché quitte le contrat qui arrive à échéance pour passer au suivant : c'est le **rollover**. Cette page explique comment l'app choisit les bougies qu'elle affiche, et pourquoi.

## Lire le nom d'un contrat

`ESZ26` se lit en trois morceaux :

| Morceau | Sens |
|---|---|
| `ES` | le produit : E-mini S&P 500 |
| `Z` | le mois d'échéance : décembre |
| `26` | l'année : 2026 |

| Lettre | F | G | H | J | K | M | N | Q | U | V | X | Z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Mois | janv. | févr. | **mars** | avr. | mai | **juin** | juil. | août | **sept.** | oct. | nov. | **déc.** |

Les indices (ES, NQ, YM, RTY et leurs micros), les devises (6E, 6B, 6J…) et les taux (ZN, ZB…) n'ont que quatre échéances par an : **H, M, U, Z** (mars, juin, septembre, décembre).

## Ce que fait l'app depuis la v1.150.0

L'app demande à TopstepX les bougies d'**un seul contrat à la fois**, comme le graphique de TopstepX.

```mermaid
timeline
    title ES autour du rollover de décembre 2026 (heure de New York)
    Jusqu'au dimanche 13 décembre 17h59 : bougies de ESZ26
    Dimanche 13 décembre 18h00 : bascule du calendrier (ouverture de la séance du lundi 14), ou plus tard si TopstepX est encore sur ESZ26
    Ensuite : bougies de ESH27
```

- Le nom affiché sur le graphique (`ESZ26`, puis `ESH27`) change au même moment que les bougies.
- Le panneau **Détails** du symbole (barre de droite de la page Graphique) donne la date de la prochaine bascule, ou « en attente de TopstepX », et la ligne **TopstepX** le contrat actif lu dans sa liste. Son lien **« Pourquoi ? »** résume cette page.
- Depuis la v1.152.0, la ligne **Bougies** du panneau Détails dit ce que TopstepX a vraiment servi : « ESZ26 seulement ✓ », ou **« ⚠ produit en continu /ES »** si TopstepX a refusé le contrat (avec la raison). Dans ce cas, un message s'affiche aussi une fois, au moment où ça arrive : les bougies peuvent alors mêler deux contrats pendant le rollover, comme avant la v1.150.0.

### Pourquoi ce changement

Avant, l'app demandait le **produit en continu** (« /ES »). Le reste du trimestre, il donne exactement les bougies du contrat en cours, donc aucune différence. Mais pendant la semaine du rollover, les deux contrats s'échangent beaucoup, et « /ES » prend par moments la bougie du contrat suivant à la place de celle du contrat en cours.

Sur l'ES, le contrat de mars cote environ 65 points au-dessus de celui de décembre. On voyait alors, à partir de l'ouverture du 8 décembre 2026 au soir, une deuxième série de petites bougies qui flottait au-dessus du vrai graphique. Sur TopstepX, en affichant `ESZ26`, tout était normal : TopstepX demande les bougies de ce contrat-là, et seulement lui.

## Quand l'app passe au contrat suivant

**Depuis la v1.157.0, l'app suit TopstepX.** TopstepX passe au contrat suivant quand son propre algorithme le décide (volume, intérêt ouvert, échéance), pendant la pause de 17:00 à 18:00, heure de New York, juste avant l'ouverture d'une séance ([aide de TopstepX](https://help.topstepx.com/getting-started/contract-rollover)). L'app lit la liste des contrats de TopstepX à chaque nouvelle séance et passe au contrat suivant en même temps que lui :

- tant que TopstepX est encore sur `NQZ26`, l'app reste sur `NQZ26`, même après la date du CME (le panneau Détails dit alors « en attente de TopstepX ») ;
- quand la liste montre `NQH27`, la bascule est datée à l'ouverture de séance qui suit la dernière lecture où TopstepX était encore sur `NQZ26`, **jamais avant la date du CME** (v1.168.0).

> Pourquoi jamais avant (v1.168.0) : en décembre 2026, la liste des contrats de TopstepX montrait déjà `NQH27` le jeudi 10, mais son **graphique** est resté sur `NQZ26` jusqu'au dimanche 13 à 18:00 (date du CME). En septembre, il est passé de `NQU26` à `NQZ26` le lundi 14 à 18:00, une séance après la date du CME. L'app, fermée entre deux lectures de la liste, datait aussi parfois la bascule plusieurs jours trop tôt.

Sans la liste de TopstepX (version web, TopstepX pas connecté, liste illisible), l'app suit le calendrier ci-dessous :

| Produits | Bascule du calendrier |
|---|---|
| Indices : ES, NQ, YM, RTY, MES, MNQ, MYM, M2K | jour de roll du CME : le **lundi** de la semaine d'échéance, avant le 3e vendredi de mars, juin, septembre et décembre ([CME, Equity Index Roll Dates](https://www.cmegroup.com/trading/equity-index/rolldates.html)) |
| Nikkei : NKD | lundi avant le 2e vendredi du mois du contrat (même page du CME) |
| Devises : 6E, 6B, 6J, 6A, 6C, 6S, 6N, 6M, M6E | jeudi 8 jours avant le 3e vendredi du mois du contrat |
| Taux : ZN, ZB, UB, ZF, ZT | une semaine avant le 1er jour du mois du contrat (l'avis de livraison tombe à la fin du mois précédent) |
| Or, argent, cuivre, platine, pétrole, gaz, agricoles, viande, crypto | contrat actif de TopstepX, sur les 7 derniers jours |

La bascule se fait **à l'ouverture de la séance** du jour de bascule, c'est-à-dire la veille à 18:00, heure de New York. Une séance n'est donc jamais coupée en deux.

> Exemple : pour l'ES de décembre 2026, l'échéance est le vendredi 18 décembre et le jour de roll du CME le lundi 14. La séance du lundi 14 ouvre le dimanche 13 à 18:00 : c'est l'heure de la bascule du calendrier vers ESH27. Si TopstepX est encore sur ESZ26 à ce moment-là, l'app attend qu'il bascule.

> Avant la v1.157.0, le calendrier des indices suivait une ancienne règle du CME, le jeudi 8 jours avant l'échéance : l'app est passée sur `NQH27` et `ESH27` dès le mercredi 9 décembre 2026 à 18:00, alors que TopstepX restait sur `NQZ26` et `ESZ26`. Les bougies de mars, encore peu échangées, avaient des trous ; les micros `MNQH27` et `MESH27`, refusés par TopstepX, montraient en fait les prix de décembre. Si tes dessins ont été décalés ce jour-là, l'app propose de les remettre aux prix de `NQZ26` (voir plus bas).

## L'historique

**Depuis la v1.168.0, les bougies sont celles du graphique de TopstepX.** L'app lit la même série que leur graphique (relevé dans leur page : chartapi `History/v2` sur `/NQ`, séance étendue) : mêmes bougies, même contrat à chaque instant, bascule au même moment.

- **Environ 14 mois** (ce que TopstepX garde) : cette série, un contrat à la fois (ESU26, puis ESZ26, puis ESH27…), qui passe au suivant quand le graphique de TopstepX y passe.
- **À chaque bascule**, le prix saute de l'écart entre les deux contrats, comme sur TopstepX. Ce sont des prix **bruts, non ajustés**, comme `ES1!` sur TradingView (sans l'option B-ADJ).
- **Rien d'autre** (v1.169.0) : un symbole TopstepX ne lit jamais tes fichiers de bougies (`data_csv`, synchro, Databento), ni une autre lecture de TopstepX. L'historique s'arrête donc là où celui de TopstepX s'arrête (octobre 2025 au 15 décembre 2026), comme sur leur graphique. Si TopstepX refuse la demande, l'app affiche l'erreur et réessaie, sans rien mettre à la place.
- Les impressions hors séance de TopstepX (une bougie le samedi matin, volume 3 à 6) sont retirées : leur graphique ne les affiche pas.
- **Cache sur ce PC** (v1.171.0, app Windows / Mac) : une bougie terminée ne change plus chez TopstepX, donc l'app la garde sur ton PC. À l'ouverture d'un graphique, seules la fin (les dernières minutes) et les périodes jamais lues sont redemandées. Ce sont toujours les bougies de TopstepX, rien d'autre.
  - **Plus rapide :** un graphique 1 min avec « 1 an » d'historique faisait une trentaine de demandes à TopstepX (≈ 35 Mo) à chaque ouverture, soit 4 à 8 secondes. Maintenant, il n'en fait plus qu'une, celle de la fin.
  - **Où :** dans le dossier de l'app (`%APPDATA%\Inner Circle Trader\tsx-cache`), 150 Mo au plus. Les morceaux les moins utilisés partent d'eux-mêmes, et ce dossier n'entre pas dans les sauvegardes du jour.
  - **Panneau Détails › Cache sur ce PC :** taille du cache et **Vider**. Après un vidage, les bougies sont relues chez TopstepX.
  - **Jour, semaine, mois** (v1.185.18) : une demande qui commence en cours de période fait renvoyer par TopstepX une bougie partielle (la semaine à partir du mercredi, par exemple), datée du premier jour demandé. L'app demande donc toujours depuis le début de la période (minuit à New York, le lundi pour la semaine, le 1er pour le mois) et ne garde qu'une bougie par période, la plus complète. Avant, la semaine du 7 décembre 2026 pouvait apparaître en 4 bougies dans un cache rempli au fil des jours ; un cache plus ancien est corrigé à la lecture.

> Avant la v1.168.0, l'app demandait les contrats un par un et passait au contrat suivant d'après la liste de TopstepX : le jeudi 10 et le vendredi 11 décembre 2026, elle montrait `NQH27` (≈ 280 points plus haut, peu échangé) alors que le graphique de TopstepX montrait `NQZ26`.

## Les bougies enregistrées sur ton PC

Le Backtesteur et le replay lisent aussi des bougies enregistrées sur ton PC (NQ, ES et leurs micros) : celles de la synchro du soir, tes fichiers `data_csv` et l'historique Databento.

- **Synchro du soir** (23:01) : depuis la v1.168.0, elle lit la même série que le graphique de TopstepX. À la première synchro après la mise à jour, les **21 derniers jours** sont retirés puis retéléchargés de cette façon, une seule fois.
- **Page Graphique** : un symbole TopstepX ne lit jamais ces fichiers (v1.169.0). **Replay** : bougies de TopstepX si le replay (ou la session) commence dans leur historique (≈ 14 mois) ; plus ancien, **tout** le replay vient de ces fichiers (une seule source, jamais les deux mêlées).
- **Filtre « Écarter les données douteuses »** (activé par défaut) : il retire les bougies d'un autre contrat qui se seraient glissées dans des fichiers plus anciens. Ses seuils sont maintenant propres à chaque produit : ceux du NQ (120 points) laissaient passer l'écart de l'ES.
- **Nom affiché dans le Backtesteur** (v1.185.2) : le contrat de la date du replay (NQZ26 jusqu'au dimanche 13/12/2026 17:59 New York, NQH27 ensuite), même calendrier que la page Graphique. Avant, il était toujours écrit NQZ26.
- **Historique Databento** (`ES.v.0`, `NQ.v.0`) : Databento passe au contrat suivant selon le volume, parfois un jour avant ou après le jour de roll du CME.

## Tes dessins au rollover

Les dessins sont rangés **par actif**, jamais par contrat : NQ, MNQ et `NQ1!` de TradingView partagent les mêmes dessins, ES et MES aussi. Le passage de NQZ26 à NQH27 n'en efface donc **aucun**. L'app Windows / Mac garde en plus une sauvegarde de tes données chaque jour (dossier `backups` du dossier Inner Circle Trader, 14 jours).

Mais le nouveau contrat ne cote pas au même prix que l'ancien : sur le NQ, le contrat de mars vaut souvent 150 à 250 points de plus que celui de décembre. Un niveau tracé sur NQZ26 n'est donc plus au même endroit du marché sur NQH27.

- **À la bascule**, la première fois que tu ouvres l'actif, l'app propose de **décaler tes dessins de l'écart** entre les deux contrats. L'écart est mesuré chez TopstepX sur les dernières minutes où les deux contrats s'échangeaient avant la bascule ; tu peux le changer.
- **Pas de saut entre deux contrats** (v1.165.0) : quand TopstepX passe au nouveau contrat pendant que l'app est ouverte, l'historique du graphique est relu sur le nouveau contrat. Avant, le direct du nouveau contrat se collait aux bougies de l'ancien (saut d'environ 270 pts sur le NQ). Si TopstepX ne sert pas le contrat et que l'app prend le produit en continu (`/NQ`), qui mêle les deux contrats pendant le rollover, elle garde le contrat affiché (le nouveau, plus haut, après la bascule ; l'ancien avant) au lieu du plus échangé, pour l'historique comme pour le direct. Et si le direct saute quand même de contrat près d'un rollover, l'historique est relu.
- **Repères des deux contrats** (v1.163.0) : la fenêtre montre aussi le **plus haut**, le **plus bas** et la **clôture** de la dernière séance avant la bascule (le vendredi pour un roll du lundi) sur l'ancien et le nouveau contrat, avec l'écart de chacun. **Utiliser** met cet écart dans la case : par exemple l'écart entre les deux Friday High. L'écart « au même moment » (médiane des dernières minutes communes) reste le plus juste, parce que les deux plus hauts ne sont pas toujours à la même minute.
- **Quels dessins** : par défaut les **niveaux encore en cours** (lignes et rayons horizontaux, dessins prolongés vers la droite) ; ou **tous** les dessins de l'actif.
- **Annuler** : Ctrl+Z, ou panneau Détails › Dessins › **Annuler** (proposé pendant 3 semaines après la bascule). « Plus tard » : le lien **Décaler de l'écart…** reste dans le panneau Détails, et au **clic droit** sur le graphique (« Décaler mes dessins de l'écart NQZ26 → NQH27… », puis « Annuler le décalage du rollover » une fois fait), pendant 3 semaines après la bascule
- **Décalage fait trop tôt** (v1.157.0) : si tes dessins ont été décalés vers `NQH27` alors que TopstepX est encore sur `NQZ26` (cas du 9 décembre 2026, ancienne date du CME), l'app propose une fois de les **remettre aux prix de NQZ26** ; le panneau Détails › Dessins garde le lien. Le jour de la vraie bascule, elle propose de nouveau le décalage. Si tu les laisses décalés, elle ne les décale pas une deuxième fois.
- **Écart mesuré** : sur les dernières minutes où les deux contrats s'échangeaient avant la bascule (3 heures au plus), même s'il y a un week-end entre les deux (bascule du dimanche soir).
- Les bougies d'avant la bascule restent aux prix de l'ancien contrat (prix bruts). Un dessin ancien décalé ne colle donc plus à ses bougies, et les indicateurs qui regardent les jours d'avant la bascule (NWOG, NDOG, plus haut / plus bas de la veille…) les calculent avec ces prix pendant les premiers jours : compare-les au graphique du nouveau contrat sur TopstepX avant de t'en servir.

### Copie de secours sur le contrat (NQZ2026…)

En plus, l'app garde une **copie de secours** de tes dessins sur le contrat lui-même, avec le ticker de TradingView : `NQZ2026`, `ESZ2026`, `NQH2027`… Tes analyses y restent **aux prix de ce contrat**, telles que tu les as tracées, même après le décalage.

- **Toute seule à la bascule** : la première fois que tu ouvres l'actif après la bascule, avant toute proposition de décalage, tes dessins d'avant la bascule sont copiés sur l'ancien contrat (ex. NQ → `NQZ2026`). Un message le confirme. Si tu avais déjà décalé tes dessins avec une version plus ancienne de l'app, la copie les remet aux prix de l'ancien contrat.
- **À la main**, sur le graphique de l'actif : `NQ`, `ES`… de TopstepX, ou leur continu TradingView `NQ1!`, `ES1!`… (mêmes dessins) :
  - **clic droit sur le graphique** › **Copie de secours des dessins** › **Copier mes dessins sur NQZ2026** ;
  - ou panneau **Détails** (icône ⓘ en bas de la barre de droite, Alt+D) › section **Contrat** › ligne **Copie de secours** › **Copier mes dessins sur NQZ2026** ;
  - ensuite, **Mettre à jour la copie** (aux mêmes endroits) remplace la copie par tes dessins du moment.
- **Pour la retrouver** : recherche de symbole › catégorie **Contrats** (ou tape `NQZ2026`), clic droit › Copie de secours des dessins › **Ouvrir NQZ2026**, ou le lien de la ligne **Copie de secours** du panneau Détails.
- **Mises en page** : chaque copie garde la synchronisation de son dessin (ce graphique, la mise en page, des mises en page choisies ou partout). Un tracé fait dans la mise en page « Prévisions » n'apparaît donc sur `NQZ2026` que dans « Prévisions » : pour le revoir, ouvre cette mise en page et passe le graphique sur `NQZ2026`. La ligne **Copie de secours** du panneau Détails du contrat dit combien de dessins sont dans la mise en page ouverte.
- **Les contrats dans l'app** : pour chaque contrat trimestriel (NQ, ES, YM, RTY, leurs micros, devises, taux), le précédent, celui en cours et le suivant, plus tous ceux qui ont des dessins. Tick, valeur du point et nom repris de TopstepX ; `MNQZ2026` montre les mêmes dessins que `NQZ2026`.
- **Bougies** : celles de TradingView ; si TradingView ne les donne pas (contrat échu, TradingView non connecté), celles de TopstepX pour ce contrat seulement, gardées environ un an. La ligne **Bougies** du panneau Détails dit laquelle est utilisée.
- Tu peux aussi dessiner directement sur un contrat : ces dessins-là ne sont jamais touchés par une nouvelle copie.

## Questions fréquentes

**L'app est passée sur NQH27 alors que TopstepX est encore sur NQZ26.**
Corrigé en v1.157.0 : mets l'app à jour. L'app suit maintenant la liste des contrats de TopstepX, et son calendrier de secours prend le lundi du CME au lieu du jeudi. Si tes dessins avaient été décalés trop tôt, elle propose de les remettre aux prix de `NQZ26`.

**Pourquoi le graphique fait un saut le jour de la bascule ?**
Le contrat suivant ne cote pas au même prix (sur l'ES, souvent 50 à 80 points d'écart). L'app montre les vrais prix de chaque contrat, sans ajustement, comme TopstepX.

**Mon ancien graphique (ESZ26, août 2026) ne montre plus les mêmes bougies.**
Normal : en août, le contrat en cours était ESU26. L'app montre le contrat qui était en cours à chaque date, comme un graphique `ES1!`.

**Je veux voir un contrat précis pendant toute sa vie.**
Ouvre-le dans l'app avec son ticker TradingView : recherche de symbole › **Contrats** (par exemple `ESH2027`). Le symbole `ES` suit toujours le contrat en cours.

**Mes niveaux tracés sur l'ancien contrat ne collent plus après la bascule.**
Les dessins restent aux mêmes prix : décale-les de l'écart entre les deux contrats. L'app le propose à la bascule, voir [Tes dessins au rollover](#tes-dessins-au-rollover).

**Je vois encore des bougies de deux contrats mêlées (ou des trous) sur l'ES.**
Vérifie la version (Paramètres › Profil › Application : 1.150.0 ou plus), puis regarde la ligne **Bougies** du panneau Détails. « ⚠ produit en continu » veut dire que TopstepX a refusé le contrat : envoie une capture de ce panneau.
