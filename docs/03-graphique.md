# Graphique

Une page façon **TradingView** : plusieurs graphiques, indicateurs, scripts Pine, outils de dessin, alertes, trading démo et replay.

## Les données

| Source | Symboles | Remarque |
|---|---|---|
| **TopstepX** | NQ, ES, YM, RTY et leurs micros, or, pétrole, devises, taux, agricoles, crypto… | En direct (relu chaque seconde), les mêmes bougies que le graphique de TopstepX et rien d'autre (historique : ce que TopstepX garde, ≈ 14 mois) : voir [Contrats et rollover](04-contrats-et-rollover.md). Aussi en ticks. Demande la connexion TopstepX. |
| **Forex Factory** | EUR/USD, GBP/USD, USD/JPY…, S&P 500, Nikkei, DXY, VIX, or et pétrole spot, Bitcoin, Ether | Prix indicatifs, sans volume. |
| **TradingView** (app Windows / Mac) | n'importe quel symbole de TradingView, dont les continus `NQ1!`, `ES1!` | **Clôture journalière** (en daily et plus) : **dernier cours négocié (LTP)** par défaut, ou **prix de règlement (SET)** fixé par la bourse ; et **B-ADJ** (ajustement au rollover), activé par défaut. Les réglages par défaut sont dans les réglages du graphique (roue dentée en haut) › Symbole › TradingView. En bas à droite, le bouton **LTP / SET** ouvre le menu « Clôture journalière », comme sur TradingView, et le bouton **B-ADJ** coupe ou remet l'ajustement : ils changent le graphique en cours, jusqu'au prochain changement de symbole ou d'unité de temps. Un compte TradingView facultatif donne plus d'historique. **Depuis le 18/12/2026**, sans compte connecté, TradingView ne donne plus que le journalier (et au-dessus) des futures CME : en 1 min, 4 h… le graphique l'explique et propose **Se connecter à TradingView** ; si l'erreur reste, passe ce graphique sur TopstepX. |
| **Contrats** (app Windows / Mac) | un contrat précis au format TradingView : `NQZ2026`, `ESH2027`, `MNQZ2026`… | Bougies TradingView, ou TopstepX pour ce contrat si TradingView ne les donne pas. Sert de copie de secours de tes dessins au rollover : voir [Copie de secours sur le contrat](04-contrats-et-rollover.md#copie-de-secours-sur-le-contrat-nqz2026). |
| **Fichiers CSV** | tes propres bougies, importées | Gardées dans l'app. |

Pour NQ, ES, MNQ et MES, l'historique ancien vient aussi de tes fichiers de bougies (dossier `data_csv`, synchro du soir, historique Databento) ; les 21 derniers jours viennent toujours de TopstepX.

**Historique chargé** (menu des unités de temps) : 5 000 bougies par défaut, ou **1 an** pour les unités de 1 à 59 minutes (utile pour les stratégies Pine).

**Pastille du direct** (en haut du graphique, à côté de la place de cotation) : **verte** = les données arrivent en direct, **orange** = données en retard ou connexion perdue, **grise** = marché fermé. Passe la souris dessus pour le détail, et sur « CME » pour voir la source (TopstepX, TradingView…).

**Badge « 10 min de délai »** (v1.207.0) : TradingView envoie les contrats du CME (NQ1!, ES1!…) avec 10 minutes de retard, sauf avec son abonnement temps réel. Le badge orange à côté du nom le rappelle, avec le délai que TradingView annonce pour ton compte (10 min, 15 min, ou « Fin de journée » sans compte TradingView connecté). Un niveau pris sur NQH27 n'apparaît donc sur NQ1! que 10 minutes plus tard : pour le direct, regarde le contrat TopstepX, indiqué dans la bulle du badge.

## Unités de temps

De **1 seconde à 12 mois**, avec tes favorites dans la barre du haut. Les bougies sont alignées sur l'heure de New York (séance de 18:00 à 17:00).

**Dates futures** (v1.185.17) : à droite de la dernière bougie, l'axe du temps continue avec les dates à venir, comme sur TradingView, en intraday comme en **D, W et M** (avant : rien en D / W / M, et à peine quelques jours en intraday). Elles vont au moins jusqu'au dessin ou à la news la plus loin dans le futur (par exemple ta ligne verticale du 1er janvier), avec une limite pour rester fluide (3 500 créneaux en intraday, environ 12 jours en 5 min). En M, une date par mois, au 1er.

En **D, W et M**, une seule bougie par jour, semaine ou mois, comme sur TopstepX (v1.185.18 : avant, une semaine pouvait apparaître en plusieurs bougies, voir [Cache sur ce PC](04-contrats-et-rollover.md)).

TopstepX sert directement **1, 5, 15 et 30 secondes**, **1, 2, 3, 5, 15 et 30 minutes**, **1 heure**, **4 heures**, le **jour**, la **semaine** et le **mois**. Les autres unités sont recalculées à partir d'une de celles-ci : 10 secondes à partir de 5 secondes, 45 minutes à partir de 15, 2 heures à partir d'1 heure, 12 heures à partir de 4 heures… (v1.170.1 : TopstepX renvoie des bougies d'1 minute, sans prévenir, pour une unité qu'il ne sert pas ; l'app ne la lui demande plus).

### Unités personnalisées

Tape une unité dans le champ **Personnalisé** en bas du menu des unités (`7`, `90`, `4h`, `2D`, `600T`…) puis **Ajouter** : le graphique passe dessus et elle s'ajoute à tes favorites.

- Elle apparaît ensuite dans le menu, dans son groupe (Ticks, Secondes, Minutes, Heures ou Jours), à sa place.
- **Étoile** : la mettre dans la barre du haut ou l'en retirer. Elle reste dans le menu.
- **Poubelle** (à gauche de l'étoile) : la supprimer du menu et de la barre. Premier clic : la poubelle devient rouge ; second clic : supprimée.
- Les unités proposées d'office (1 minute, 5 minutes, 1 heure…) n'ont pas de poubelle : elles restent toujours dans le menu.

### Graphiques en ticks

Une bougie en ticks se ferme après un **nombre de transactions**, pas après une durée : 100 ticks = une bougie toutes les 100 transactions. Quand le marché accélère, les bougies se resserrent ; quand il est calme, elles s'espacent.

- **Section Ticks** en haut du menu des unités : 100, 500, 1 000, 2 000 et 5 000 ticks, comme sur TopstepX. Étoile pour les mettre dans la barre du haut.
- **Nombre personnalisé** : tape par exemple `600T` (ou `600 ticks`) dans le champ « Personnalisé » du menu. Si TopstepX ne sert pas ce nombre tel quel, l'app regroupe des bougies qu'il sert (600 = 6 × 100 ticks), en recomptant depuis le début de chaque séance (18:00 New York).
- **Contrats TopstepX seulement** (NQ, ES, MNQ, MES, or…), dans l'app Windows / Mac. TopstepX garde environ **un mois** de ticks : on ne remonte pas plus loin.
- En direct comme les autres unités (relu chaque seconde). Plusieurs bougies peuvent commencer dans la même seconde : elles restent dans l'ordre des transactions.
- Pas de compte à rebours ni de replay en ticks (le replay rejoue des secondes et des minutes).

Si un graphique en ticks affiche « Données indisponibles » ou « Aucune bougie », passe en 1 minute puis reviens : si le message reste, TopstepX n'a pas renvoyé de bougies en ticks pour ce symbole (voir [Questions fréquentes](11-questions-frequentes.md)).

## Types de graphique

Bouton du type, à droite des unités de temps. La liste est rangée en groupes comme sur TopstepX : barres et bougies, lignes, zones, colonnes, profil de volume de séance, puis les types qui ne suivent pas l'heure (Heikin Ashi, Renko, cassure de lignes, Kagi, point et figure, Range).

- **Bougies de volume** : la largeur de chaque bougie suit son volume (la plus échangée de l'écran = pleine largeur).
- **Barres HLC** : plus haut, plus bas et clôture, sans l'ouverture.
- **Profil de volume de séance** : un profil par séance CME (18:00 → 17:00 New York) à la place des bougies : volume des bougies haussières et baissières à chaque niveau, zone de valeur à 70 % plus vive, POC en jaune. En 1D, un profil par semaine (par mois en 1W, par année au-delà).
- **Kagi** : la ligne suit les clôtures et ne change de sens qu'après un retournement d'au moins la taille choisie (ATR 14 par défaut). Trait épais quand le prix dépasse le sommet précédent, fin quand il casse le creux précédent.
- **Point et figure** : une colonne de X quand les clôtures montent case par case, de O quand elles baissent ; nouvelle colonne après un retournement de 3 cases (case = ATR 14 par défaut).
- Les réglages du type affiché sont en bas du menu : taille de brique (Renko), taille des barres (Range), nombre de lignes (cassure de lignes), retournement (Kagi), case et retournement (point et figure), lignes de chaque profil (profil de séance).

## Plusieurs graphiques, onglets et fenêtres

- **1 à 8 graphiques** par mise en page, avec symbole, mire, heure ou dessins synchronisés au choix.
- **Agrandir un graphique** : Alt + clic dans un graphique (ou Alt+Entrée) l'affiche seul. Une petite icône (un carré avec une flèche qui rentre dans un coin) apparaît alors dans la barre du haut, juste avant l'icône de disposition (v1.183.9) : un clic revient aux N graphiques. Alt+Entrée fait pareil.
- **Onglets** (comme un navigateur), groupés et liés entre eux, et **fenêtres détachées**.
- **Mises en page** enregistrées, et **modèles de fenêtre** (ex. un top-down M / W / D / H4 en un clic).
- **Mes écrans** (v1.209.0) : l'icône aux deux écrans, en haut à droite, ouvre d'un clic tes fenêtres de trading, chacune sur son écran. Au départ : Matrix à gauche, TopDown à droite (côte à côte si tu n'as qu'un écran).
  - **Clic droit sur l'icône** (ou Modèles de fenêtre › « Choisir les fenêtres de mes écrans… ») : ajoute ou retire des fenêtres (12 au plus), et choisis pour chacune ce qu'elle montre, son écran et sa place (tout l'écran, une moitié ou un quart). Le plan des écrans se met à jour en même temps.
  - Une fenêtre peut montrer un **modèle de fenêtre** (les tiens aussi) ou une **page de l'app** (Calendrier, FinancialJuice, Plan du jour…).
  - **Fenêtre déjà ouverte** : elle revient devant, à sa place, telle que tu l'as laissée. Si tu as changé son modèle entre-temps, elle passe au nouveau.
  - **Écran débranché** : la fenêtre s'ouvre sur l'écran à la même place, sinon sur le dernier.
  - Dans le navigateur, les fenêtres s'ouvrent sans être placées, et il faut autoriser les pop-up.
- **Touches G et raccourcis des onglets** (v1.210.0) : dans **Raccourcis clavier** (touche ?), « Ouvrir mes écrans » est suivi d'une ligne par onglet de tes fenêtres (ex. « Onglet NQ LTF (Topdown) »). Le raccourci affiche l'onglet dans sa fenêtre et remet toutes tes fenêtres devant. Si elles sont fermées, elles s'ouvrent sur le bon onglet.
  - **Partout** : avec une touche G de ton clavier, ou Ctrl + Alt + Maj + une touche, le raccourci marche même quand une autre app est devant. La mention « partout » s'affiche à côté. Les autres raccourcis marchent seulement quand l'app est devant.
  - **Au départ, sur Windows** : G1 = Mes écrans, G2 = NWOG & 1st et G3 = RTH ORG (si tes fenêtres ont ces onglets), G4 = TopstepX, G5 = Claude, G6 = Notion.
  - **Afficher ou masquer TopstepX, Claude ou Notion** (v1.212.0, Windows) : un appui met sa fenêtre devant, là où elle est, même réduite ou cachée. Un second appui la réduit et te rend la fenêtre d'avant. Visible sur l'autre écran, un seul appui suffit pour la réduire. App fermée : l'appui l'ouvre. L'app ne lit rien et n'écrit rien dans ces fenêtres.
  - **Régler le clavier** (une fois) : dans iCUE (Corsair) ou G HUB (Logitech), fais envoyer F13 à G1, F14 à G2… jusqu'à F18 à G6. Dans iCUE : Attributions de touches › + › Clavier, choisis F13, puis clique sur G1. Le logiciel du clavier doit rester ouvert.
  - **Changer une touche** : « Modifier » sur la ligne voulue, puis appuie sur la touche G. Elle quitte l'action qu'elle avait avant.
- **Plusieurs fenêtres en même temps** (v1.209.0) : alertes, mises en page, dessins, réglages, favoris, compte démo et calendrier sont les mêmes partout, tout de suite. Une alerte sonne une seule fois, et son message s'affiche dans chaque fenêtre.
- **Recherche rapide** : Ctrl+K (Cmd+K sur Mac).

## Indicateurs

- Près d'une centaine d'indicateurs classiques (moyennes, RSI, MACD, bandes, volume, ATR…), avec leurs réglages, modèles et configurations.
- **Réglages d'un indicateur enregistrés sans « D'accord »** (v1.183.1) : chaque changement (Paramètres en entrée, Style, Visibilité) est enregistré tout de suite. Fermer par ×, Échap ou un clic dehors garde tout, comme pour les dessins. « Annuler » revient à l'état d'avant l'ouverture.
- **Pack ICT** : sessions et killzones, niveaux (PDH / PDL, ouvertures), NWOG / NDOG, gaps et FVG.
- **Profils de volume** : **VPVR** (plage visible) et **VPFR** (plage fixe, v1.166.0). À l'ajout du VPFR, le graphique propose la partie visible ; clique sur la bougie de début puis sur celle de fin (Échap garde la plage proposée). Le profil se dessine sur la plage, avec le POC, et le POC, la VAH et la VAL sont prolongés à droite avec leur prix. Début et fin se changent dans ses réglages (date et heure de New York, fin vide = jusqu'à la dernière bougie).
- **Script Pine « Value Area · jour, hier, semaine, mois »** (`pine/value-area-jour-hier-semaine-mois.pine`) : POC, VAH et VAL du jour en cours, d'hier, de la semaine et du mois (semaine et mois précédents en option), en lignes prolongées avec étiquettes. Pour TradingView (éditeur Pine, coller, ajouter au graphique) ou pour l'app (Indicateurs › Mes scripts › ＋ Pine Script, coller). Plus l'unité est petite (1 min), plus le profil est précis ; si l'historique chargé commence après le début du mois, ses niveaux sont marqués « incomplet ».
- Indicateurs en direct : seule la fin est recalculée, pour rester fluide même avec un an d'historique.
- **Ctrl+Z / Ctrl+Y sur les indicateurs** (v1.183.14) : ajouter, retirer, régler (à la fermeture de la fenêtre de réglages), masquer, déplacer, changer l'ordre, appliquer un modèle ou coller un indicateur se défait avec Ctrl+Z, dans le même historique que les dessins : Ctrl+Z défait toujours la dernière action, qu'elle porte sur un dessin ou sur un indicateur.
- **Volets** (v1.175.0), comme sur TradingView : au survol d'un volet, des boutons apparaissent en haut à droite.
  - **Monter / descendre** le volet d'un indicateur, ou le **supprimer** (l'indicateur avec).
  - **Réduire le volet** : il ne garde qu'un bandeau avec sa légende. **Restaurer le volet** le remet à sa hauteur. Raccourci : **Ctrl + double clic** dans le volet (Cmd + double clic sur Mac).
  - **Maximiser le volet** : il prend toute la hauteur et les autres passent en bandeau. **Restaurer le volet** revient à l'affichage normal. Raccourci : **double clic** dans le vide du volet. Sur le graphique principal, le double clic ne compte que dans le vide, avec le curseur et rien de sélectionné : un double clic sur un dessin ouvre toujours ses réglages, et un double clic sur l'échelle des prix la remet en automatique.
  - L'ordre des volets, les volets réduits et le volet maximisé sont gardés dans la mise en page.
- **Molette** : sur le graphique ou sur un volet d'indicateur (CVD Div, RSI…), elle zoome dans le temps. Sur une échelle de prix, elle zoome les prix de ce volet seulement (le graphique ou l'indicateur) ; double-clic sur l'échelle pour revenir en automatique.

### Bandes VWAP

Le VWAP (prix moyen pondéré par le volume) avec **jusqu'à 5 bandes** autour. Réglages par défaut repris du graphique de Dunk, mesurés sur sa capture :

| Côté | Bandes (écarts-types) | Style |
|---|---|---|
| Au-dessus du VWAP | 1 et 2 | jaune en pointillés, puis rose clair |
| En dessous du VWAP | 1, 1,5, 2,2 et 2,9 | gris, violet, puis deux lignes lavande en pointillés |
| Fond | de 1,5 à 2,9 en dessous | violet léger de 1,5 à 2,2, plus marqué de 2,2 à 2,9 |

Le VWAP lui-même est une ligne fine rose pâle.

- **Période d'ancrage** : Séance (depuis 18:00 New York, comme le CME), **RTH** (depuis 9:30 New York), Semaine ou Mois.
- **Source** : prix typique (hlc3, comme TradingView) par défaut, ou clôture, hl2, ohlc4…
- **Calcul des bandes** : en **écarts-types** (pondérés par le volume, depuis l'ancrage) ou en **pourcentage** du VWAP.
- **Bandes 1 à 5** : chacune s'active, avec son multiplicateur et son **côté** (les deux, au-dessus seulement ou en dessous seulement).
- **Style › Remplissages** : un fond par bande, entre cette bande et la ligne juste avant elle du même côté (le VWAP pour la plus proche), avec sa couleur et sa transparence.
- **Style › Tracés** : couleur, épaisseur et trait (plein, pointillés, tirets) de chaque ligne, côté haut et côté bas séparément. Masquer une ligne ici décale le fond suivant sur la ligne visible d'avant.
- La légende affiche l'ancrage et les multiplicateurs utilisés (ex. « Bandes VWAP Séance 1 1.5 2 2.2 2.9 »).

### CVD Div

Le **CVD** (delta cumulé : achats moins ventes, additionnés depuis le début de la séance) en bougies dans un volet sous le graphique, avec ses **divergences** face au prix. Les traits sont dessinés dans le volet et, en miroir, sur le prix.

| Étiquette | Trait | Haussière ▲ (sur les plus bas) | Baissière ▼ (sur les plus hauts) |
|---|---|---|---|
| **DE** — épuisement | plein | le prix fait un plus bas plus bas, le CVD un plus bas plus haut : les vendeurs s'essoufflent | le prix fait un plus haut plus haut, le CVD un plus haut plus bas : les acheteurs s'essoufflent |
| **DA** — absorption | pointillés | le prix fait un plus bas plus haut, le CVD un plus bas plus bas : les ventes agressives sont absorbées | le prix fait un plus haut plus bas, le CVD un plus haut plus haut : les achats agressifs sont absorbés |

- Une divergence relie deux **pivots** du prix (5 bougies de chaque côté par défaut) écartés de 5 à 60 bougies. Elle apparaît donc 5 bougies après le second pivot, une fois celui-ci confirmé.
- Réglages : divergences DE / DA, taille des pivots, écart entre deux pivots, remise à zéro du CVD (séance, semaine ou jamais : pas de divergence entre deux séances quand le CVD repart de zéro), traits sur le prix, couleurs.
- **Delta estimé** : TopstepX ne dit pas, pour chaque transaction, si elle a été faite à l'achat ou à la vente. Le delta de chaque bougie est estimé à partir de son parcours (ouverture, plus bas, plus haut, clôture) et de son volume : ce qui monte compte en achats, ce qui descend en ventes. Les grandes lignes suivent le vrai CVD, mais une divergence peut différer de celle d'une plateforme qui lit le carnet d'ordres. Plus les bougies sont petites (ticks, secondes), plus l'estimation est fine.
- Il faut du volume : sans volume (symboles Forex Factory), le CVD reste à zéro.

## Scripts Pine

L'éditeur **Pine** (barre de droite) fait tourner des scripts **Pine v5 / v6** : types, méthodes, tableaux, maps, dessins (box, line, label, table, fill), `request.security`, sessions et fuseaux, stratégies (simulation simplifiée). Tes scripts TradingView exportés peuvent être importés.

- `request.security` lit aussi **un autre actif** : un indicateur SMT NQ / ES trace ses divergences sur un seul graphique. Symboles acceptés : `ES`, `ESZ26`, `ES1!`, `CME_MINI:ES1!`… (jusqu'à 4 autres actifs par script).
- Pas encore disponibles : les bibliothèques (`import`), `request.financial` et `request.economic`.
- L'aide de l'éditeur liste ce qui est pris en charge.

## Dessins

- **En D, W et M** (v1.185.16) : chaque point d'un dessin tombe sur la bougie qui contient son heure, comme sur TradingView, jamais entre deux bougies. Une SMT ou une REQL W tracées en W ou en D sont pile sur les mèches en M. Déplacer un dessin en M garde son jour (un dessin fait en D reste sur le bon jour).
- **Texte d'un niveau de Fibonacci sur plusieurs lignes** (v1.198.0) : dans les réglages du dessin, **Ctrl+Entrée** (ou Maj+Entrée) va à la ligne ; Entrée seule valide.
- Plus de 80 outils : lignes, rayons, canaux, Fibonacci, Gann, figures harmoniques, Elliott, positions longue / courte, mesures, formes, texte, texte ancré, images, pinceau…
- **Barre de gauche** (v1.175.0) : les **canaux** et les **fourches** sont dans le menu **Lignes de tendance**, sous les lignes, comme sur TradingView. L'icône de ce groupe est la ligne de tendance. L'icône d'un groupe ne change que si tu choisis un autre outil dans son menu, pas avec la barre de favoris ni un raccourci.
- **Cadenas** (v1.175.0) : clic = verrouiller tous les dessins (Alt+Maj+L). Sa petite flèche ouvre **Verrouiller les dessins**, **Verrouiller les indicateurs** et **Verrouiller tout**. Indicateurs verrouillés : impossible de les retirer, de déplacer ou de redimensionner leurs volets, ou de les changer de panneau. Les réduire, les maximiser, les masquer et changer leurs réglages restent possibles. Les verrous sont gardés après relance.
- **Œil** (façon TradingView, v1.183.3) : sa petite flèche ouvre **Masquer tous les dessins** (logo pinceau), **Masquer tous les indicateurs** (logo fx), **Masquer toutes les positions et ordres** (logo flèches : lignes et étiquettes du compte démo, la position reste ouverte) et **Masquer tout** (œil seul). L'œil garde le petit logo du dernier choix, même après une relance : un clic dessus masque ou réaffiche ce choix. Quand c'est masqué, le bouton passe en couleurs inversées (fond noir en thème clair) et l'œil est barré. S'il est teinté en bleu, c'est qu'autre chose que son choix est masqué.
- **Repères d'alerte** (v1.194.0) : prix fixe = triangle contre l'échelle (survol : étiquette et poubelle ; clic : modifier ; glisser : changer le prix, Échap annule). Alerte d'un dessin ou d'un indicateur = horloge sans texte, posée sur le trait à côté des textes.
- **Masquer les alertes** (v1.191.0) : œil du panneau Alertes, ou « Masquer toutes les alertes » dans le menu de l'œil de gauche. Même réglage que Réglages › Alertes › Lignes d'alerte ; les alertes restent actives.
- **News : où les afficher** (v1.191.0) : panneau **Calendrier Économique** › « Unités de temps et mises en page… » ; traits et bulles ont chacun leurs unités de temps et leurs mises en page. Les boules jaune / orange / rouge filtrent la liste du panneau, pas le graphique.
- **Aimant** (v1.176.0 : réglé comme TradingView, après des tests dans TradingView) :
  - **Poser ou déplacer un point** (un clic, ou un point d'ancrage glissé) : le point se pose sur l'ouverture, le plus haut, le plus bas ou la clôture de la bougie sous la souris, le plus proche de la souris. Il suit la souris, même si tu l'as attrapé un peu à côté de son centre.
  - **Aimant fort** : toujours. **Aimant faible** : quand la souris est à moins de 50 px d'une de ces valeurs (avant 20 px), sinon le point reste sous la souris. **Intensité personnalisée** (en %) : 100 % = toujours, sinon 1,2 px par %.
  - **Déplacer un dessin entier** (attrapé par une ligne ou un niveau) : il suit la souris, sans aimant, comme sur TradingView. Si ta main monte ou descend, le niveau bouge avec elle. Ça remplace les règles des v1.170.0 et v1.170.1, où un dessin glissé sur le côté gardait son niveau.
  - **Pas de bougie sous la souris** (à droite de la dernière bougie, dans la zone future) : pas d'aimant, même fort.
  - **Point tenu au clic + flèches du clavier** (v1.176.1) : le point garde le prix où l'aimant l'a posé. Exemple : le 0 % d'un Fibonacci sur le haut d'une mèche, tu le tiens et tu appuies sur → pour l'étendre à droite : il avance d'une bougie à chaque appui et reste sur le haut de la mèche. ↑ ↓ le décalent d'un tick, Maj = ×10. Dès que la souris bouge (plus de 3 px), l'aimant reprend la main. Marche aussi pendant le tracé, clic tenu.
  - **La bonne bougie dans chaque unité de temps** (v1.177.0) : un point posé par l'aimant reste sur la bougie qui a fait ce prix quand tu changes d'unité de temps. Exemple : la fin d'une ligne SMT sur le haut d'une mèche en 15 min se met, en 1 min, sur la bougie de 1 min qui a fait ce haut, et non plus sur la 1re minute du quart d'heure. Dans une unité plus grande (1 h), le point se met sur la bougie de 1 h dont c'est le haut, le bas, l'ouverture ou la clôture. L'heure affichée sous le point suit la bougie. Marche aussi pour tes anciens dessins : l'app retrouve la bougie avec l'heure et le prix du point.
  - **Ctrl** (Cmd sur Mac) maintenu pendant le geste : coupe l'aimant s'il est actif, ou met l'aimant fort s'il est coupé.
  - Le **bouton aimant** et **Alt+M** rallument le dernier mode choisi (faible, fort ou personnalisé), plus toujours l'aimant faible.
  - Le **Backtesteur** suit les mêmes règles (aimant faible à 50 px, dessin entier déplacé sans aimant).
- **Arborescence des objets** : groupes, renommer, masquer, verrouiller, glisser-déposer, sélection multiple.
  - **Dossiers dans des dossiers** (v1.183.0) : glisse un dossier au milieu d'un autre pour le ranger dedans, ou clic droit sur un dossier › **Nouveau sous-dossier**. En haut ou en bas d'un en-tête, il se place avant ou après ce dossier. **Sortir du dossier** (clic droit) le remonte d'un niveau. Masquer, verrouiller, supprimer et la synchro d'un dossier valent aussi pour ses sous-dossiers.
  - **Sortir un dessin d'un dossier** (v1.183.0) : pose-le n'importe où hors du dossier : en haut de l'en-tête du dossier, sur une ligne hors dossier ou dans le vide en bas de la liste (« Hors dossier » s'affiche pendant le glisser). La zone « Glisse ici pour sortir d'un groupe » n'existe plus. Au milieu d'un en-tête, le dessin va dans le dossier. Un dossier fermé **reste fermé** quand tu y poses un dessin ou un dossier : son en-tête s'allume un instant pour montrer où il est allé (v1.185.15).
  - **Visibilité d'un dossier** (v1.183.0) : clic droit sur un dossier › **Visibilité des intervalles** : intervalle actuel et supérieur, et inférieur, uniquement, tous les intervalles, ou **Personnaliser…** (unité par unité, comme l'onglet Visibilité d'un dessin). Tous les dessins du dossier et de ses sous-dossiers la prennent, ceux que tu y ranges ensuite aussi. Un dessin sorti du dossier redevient visible partout, sauf si tu lui as donné sa propre visibilité. L'en-tête du dossier affiche la règle (ex. « ≥ 5m »).
  - Supprimer un dossier retire vraiment ses dessins (avant, ils restaient sur le graphique, hors dossier). **Ctrl+Z** ramène les dessins et le dossier. L'ordre choisi en glissant un dessin est gardé (avant, il revenait au rechargement).
  - **Masquer = pour cet onglet** (v1.183.7) : masquer un dossier ou un dessin (œil de la ligne, clic droit › Cacher) ne vaut que pour l'onglet (la mise en page) où tu le fais ; dans les autres onglets, il reste visible. Enregistrer l'onglet comme mise en page, ou le dupliquer, garde ce qui y est masqué. Le nom d'un dossier ou d'un dessin synchronisé reste le même partout (c'est le même dossier, le même dessin). Un dessin masqué avant cette version reste masqué partout jusqu'à ce que tu le réaffiches.
  - **Logo de synchro** (v1.183.6) : à côté du nom, dans le même style que la visibilité (« 4h »), deux petites fenêtres montrent qu'un dossier est synchronisé avec d'autres mises en page : logo seul = toutes les mises en page, logo + nombre = mises en page choisies (leur nom au survol). Un dossier sans réglage prend celui de ses dessins s'ils ont tous le même. Un dessin n'a le logo que si sa synchro diffère de celle de son dossier (ou s'il est hors dossier et synchronisé ailleurs).
  - **Retirer une mise en page** (v1.185.16) : dans « Synchroniser dans des mises en page choisies… », décoche la mise en page où tu es : le dessin ou le dossier n'y est plus (même s'il y a été créé), et les mises en page encore cochées le gardent. Le supprimer ailleurs le supprime partout, puisqu'il y est toujours synchronisé. Ctrl+Z annule.
  - **Un dessin rangé dans un dossier synchronisé prend sa synchro** (v1.183.13) : glissé dedans, « Déplacer vers », nouveau groupe, ou dossier déplacé dans un dossier synchronisé. Le dessin apparaît alors dans les mêmes mises en page que le dossier (un message le dit : « Low of Current Month » suit la synchro du dossier « Liquidity LTF ETH » (5 mises en page)). Un sous-dossier sans réglage suit le dossier au-dessus de lui. Sortir un dessin d'un dossier ne change pas sa synchro. Ctrl+Z annule.
  - **Ctrl+Z / Ctrl+Y** (v1.183.2) défont et refont aussi tout ce qui touche aux dossiers : nouveau dossier ou sous-dossier, renommer, déplacer, visibilité, synchro, dégrouper, supprimer. Verrouiller / déverrouiller un dessin compte aussi comme une étape. Ouvrir ou fermer un dossier n'en est pas une : Ctrl+Z ne rouvre pas un dossier que tu as fermé.
- **Nom d'un dessin = son texte** (v1.183.0) : pour un rectangle, une ligne horizontale, un rayon horizontal, une ligne verticale, une ligne de tendance ou un rayon, le nom (titre de la fenêtre de réglages et ligne de l'arborescence) prend la 1re ligne du texte, dès que tu tapes. Ex. « Premarket » avec le texte « REQH Premarket » devient « REQH Premarket ». Texte effacé = l'ancien nom revient. Un nom tapé dans le titre de la fenêtre reste tel quel.
- **Réglages d'un dessin enregistrés sans OK** (v1.183.0) : chaque changement dans la fenêtre de réglages est enregistré tout de suite. Fermer par ×, Échap ou un clic dehors garde tout. « Annuler » revient à l'état d'avant l'ouverture.
- **Ligne de tendance prolongée** (v1.183.4) : avec « Prolonger à droite » ou « à gauche », le texte se place sur la partie visible de la ligne prolongée. Aligné à droite, il va au bout droit de la ligne (au bord du graphique, ou en haut / en bas si elle en sort par là) ; centré, au milieu de ce que tu vois. Il reste visible même quand les deux points sont hors de l'écran.
- **Taille du texte dans la barre du dessin** (v1.183.5) : quand un dessin a du texte (ou est un texte, une note, une étiquette, un émoji…), la barre qui s'affiche au-dessus quand tu le sélectionnes a un bouton « Tт » avec la taille actuelle, juste après le T (couleur du texte) et avant Configurations. Un clic ouvre les tailles de 10 à 40. Avec plusieurs dessins sélectionnés, la taille va à tous ceux qui ont du texte. Ctrl+Z annule.
- **Synchro** de chaque dessin : ce graphique seulement, la mise en page, plusieurs mises en page, ou partout.
- **Modèles et synchro** (v1.171.1) : un modèle enregistré (« Enregistrer le modèle sous… », « Remplacer un modèle », « Utiliser comme style par défaut ») garde la synchro du dessin, telle qu'elle est affichée dans l'onglet Synchronisation, même si tu l'as réglée par le clic droit. L'appliquer à un dessin lui pose cette synchro. Avec « mises en page choisies », la mise en page affichée reste dans la liste, sinon le dessin disparaîtrait sous tes yeux.
- **Visibilité par unité de temps**, modèles de style, copier / coller entre graphiques et actifs.
- Rangés **par actif** (NQ et MNQ ensemble), pas par contrat : un rollover n'en efface aucun, et l'app propose de les décaler de l'écart entre les deux contrats (voir [Tes dessins au rollover](04-contrats-et-rollover.md#tes-dessins-au-rollover)). Une copie de secours aux prix de l'ancien contrat est gardée sur son ticker TradingView (`NQZ2026`…).

### Modèles ICT : PO3 et MMXM

L'icône **Modèles ICT** (barre de gauche, sous le texte) propose **PO3 (AMD)**, **MMXM Sell Model** et **MMXM Buy Model**. Choisis le modèle entier (un clic le pose, rangé dans un dossier) ou un seul élément, par exemple le rectangle rouge (M), puis place-le sur le graphique. Tout reste modifiable comme un dessin normal. Avant le clic, un aperçu suit la souris ; après, le modèle entier est sélectionné : glisse-le ou utilise les flèches du clavier pour le déplacer.

### Positions longue / courte

- **Paramètres en entrée** : taille du compte, risque (en $, en % ou en contrats), entrée, objectif et stop en prix ou en ticks.
- **Comme TradingView, la position démarre quand le prix touche l'entrée** (v1.164.0) : tant que le prix n'a pas touché l'entrée pendant la durée de l'outil, pas de zone foncée ni de ligne pointillée (« Entrée pas encore atteinte »). Ensuite, la zone foncée et la ligne pointillée partent de la bougie qui a touché l'entrée et vont jusqu'au prix actuel, ou jusqu'à la sortie (objectif ou stop touché). Un gap qui franchit l'entrée compte aussi.
- **Sorties partielles** : clôturer une partie de la position à des paliers de R:R (1R, 2R…), avec en option le stop au prix d'entrée après le 1er palier. Le détail des gains (chaque palier, le reste à l'objectif, le total et son R:R) s'affiche sous les paliers.
- **Style › Sorties partielles** :
  - **R:R au milieu** : **Objectif**, le R:R de toute la position (par défaut, ex. 4,05), **Moyen des paliers**, une fois tous les paliers et l'objectif atteints (ex. 2,35), ou **Les deux** (« 4,05 · moy. 2,35 »).
  - **Montant au-dessus de l'objectif** : le solde du compte si les paliers puis l'objectif sont atteints (le « Total » du détail des gains). Avec des partiels, il est donc plus petit que celui de toute la position à l'objectif : la partie déjà sortie aux paliers gagne moins.
  - **Étiquettes des paliers** : **À droite**, contre le bord droit de la position (par défaut), **À droite, dehors**, **À gauche** ou **Masquées**. Une coche ✓ apparaît quand le palier est atteint.
  - **Gain de chaque palier en $** sur son étiquette (ex. « 1R · −0,1 (33,33 %) · +82,00 $ »).
- **Vers le ticket** (v1.177.0) : panneau **Trading** ouvert, un clic sur une position longue / courte remplit le ticket : sens, type d'ordre, entrée, TP, SL et **la quantité de l'outil** (celle de son risque, ex. 0,4 contrat). Chaque **sortie partielle** devient un niveau du ticket (comme « Ajouter un niveau ») avec les contrats à sortir à ce palier, le reste part à l'objectif. Exemple : 0,4 contrat avec 75 % à 2R = niveau 1 : 0,3 au prix du 2R, niveau 2 : 0,1 à l'objectif. Si l'outil met le stop au prix d'entrée après le 1er palier, la case du même nom est cochée dans le ticket. Le ticket suit l'outil quand tu le modifies.
- **Raccourcis** de TradingView (personnalisables), clic molette réglable.

## Alertes

Sur un prix, un dessin ou un croisement (clic droit sur un dessin › Ajouter une alerte, ou Alt+A). Une alerte déclenchée sonne, s'affiche, s'inscrit dans le journal des alertes et part sur **ton téléphone** si tu l'as activé (case « Téléphone » de chaque alerte). Voir [Paramètres](09-parametres.md#alertes-sur-le-téléphone).

Une alerte posée sur NQ1! ou ES1! (TradingView, en retard) suit le prix **en direct** de TopstepX (v1.207.0). Si TopstepX est déconnecté, elle suit le prix en retard en attendant.

Un croisement compte à partir du moment où tu crées, modifies, déplaces ou réactives l'alerte (v1.209.0) : un prix déjà passé avant ne la fait pas sonner. Avec plusieurs fenêtres ouvertes, elle sonne une seule fois et son message s'affiche dans chacune.

**Fenêtre de l'alerte** (v1.185.22) :
- **Prix de déclenchement :** toujours affiché. « Par rapport à » choisit un prix fixe, un niveau d'un dessin (haut, milieu ou bas d'un rectangle, niveau d'un Fibonacci) ou un indicateur affiché. Le prix suit le dessin ; taper un prix le fixe. Une alerte sur un indicateur n'est vérifiée que tant qu'il est affiché.
- **Conditions :** croisement (hausse, baisse), supérieur, inférieur, canal (entrée, sortie, intérieur, extérieur), monte ou baisse de X points ou % en N minutes (240 au plus, depuis l'ouverture de l'app). « Ajouter une condition » : toutes doivent être vraies au même moment (5 au plus).
- **Déclenchement :** une fois, chaque fois (1 min ou 15 s entre deux), ou à la clôture de la bougie, une fois ou à chaque clôture.
- **Expiration :** dates affichées dans le fuseau du graphique, ou date personnalisée.
- **Message :** `{{ticker}}`, `{{prix}}`, `{{niveau}}`, `{{nom}}`, `{{heure}}`.
- **Horaires :** hors de la plage (heure de New York), l'alerte va seulement dans le Journal.
- **Préréglages** (bouton en haut) : gardent tout sauf le symbole, le prix et le dessin. Inclus dans l'export des réglages.

**Son de l'alerte** (v1.172.0), dans la fenêtre de chaque alerte :
- **Type de son :** par catégorie (Classique, Soft, Nature, Voix, Drôle). Le choisir le fait entendre, et **▶** le rejoue. Les voix sont celles du PC. **Importer** ajoute un mp3, wav, ogg ou m4a (30 s et 5 Mo au plus) dans « Mes sons », gardé sur ce PC.
- **Durée :** une fois, ou répété 3 s à 1 min. Un clic ou une touche dans l'app le coupe.
- **Volume :** de 0 à 100 %. Les anciennes alertes gardent le Bip-bip à 50 %, comme avant.
- **Nouvelles alertes :** elles reprennent le dernier son et le dernier volume choisis.
- **Alerte déclenchée** (v1.183.10) : par défaut, elle est retirée de la liste dès qu'elle s'est déclenchée (après le son et la notification ; le Journal la garde). Pour la garder dans la liste et la relancer avec ▶, décoche Réglages › Alertes › « Supprimer une alerte dès qu'elle s'est déclenchée ». Une alerte « à chaque fois » reste active.
- **Supprimer à la main :** la corbeille d'une alerte déclenchée n'est plus grisée, et « Supprimer les alertes déclenchées (N) » en bas de la liste les enlève toutes d'un coup.
- **Son des alertes** (Réglages › Alertes) : décoché, aucune alerte ne sonne ; le son choisi dans chaque alerte revient quand tu recoches.
- **Notification Windows :** elle est muette quand le son de l'alerte est coché, pour n'entendre qu'un seul son.
- **Alerte d'un dessin** (v1.183.14) : une alerte posée sur un dessin est supprimée avec lui (Suppr, corbeille, dossier supprimé…). Un message le dit, et **Ctrl+Z** remet le dessin et son alerte. Au lancement, une alerte dont le dessin n'existe déjà plus est retirée.

## Trading démo (paper trading)

Aucun vrai ordre n'est passé depuis cette page.

- Panneau **Trading** : marché, limite, stop, quantité en contrats ou au risque en dollars, TP / SL sur plusieurs niveaux.
- Boutons **Vendre / Acheter** sur le graphique, ordres au clic droit, TP / SL glissés sur le graphique, **breakeven au double-clic** sur le SL.
- **Thème des ordres** (Réglages › Trading) : **TradingView** (même dessin que sur TradingView depuis la v1.198.0) ou **TopstepX**.
- **Poser une limite ou un stop** (v1.198.0) : choisis Limite ou Stop dans le ticket ; l'entrée, le TP et le SL apparaissent sur le graphique, près du prix. Glisse-les, puis clique sur **Acheter** ou **Vendre** sur la ligne (ou dans le ticket). Un TP ou un SL plus loin que l'écran garde son étiquette au bord, avec une flèche et son prix.
- **Étiquettes grises « TP » et « SL »** (v1.198.0) : à côté d'une position ou d'un ordre en attente qui n'en a pas. Tire l'étiquette pour poser le TP ou le SL ; un simple clic le pose tout près. **Maj** tenu en glissant une entrée emmène son TP et son SL, **Échap** annule le glisser, [−] retire un ordre, [⇅] retourne la position (ses anciens TP / SL sont retirés).
- Plusieurs **comptes démo**, et le panneau **Paper Trading** en bas (positions et ordres).
- La **Checklist** peut verrouiller les nouveaux ordres démo pour la journée (verrou volontaire).
- **Marques d'exécution** (trades TopstepX et Paper Trading) : une flèche à l'entrée (« Vente 6 @ 27646 ») et, depuis la v1.185.13, une flèche à la **sortie** avec son prix (« Achat 6 @ 27755.5 »), en plus du rond qui donne le P&L. Réglages du graphique › **Exécution de sortie (flèche + prix)** pour la masquer.
- **Thèmes des exécutions** (v1.198.0) : Réglages › Trading › Marques d'exécution, une carte par thème. **Classique** (d'origine), **TradingView** (flèche fine, « 9 @ prix » ; plusieurs exécutions sur la même bougie = un chevron chacune, total au prix moyen), **TopstepX** (« + 5 @ 28,247.00 »), **Étiquettes**, **Entrée → sortie** (l'entrée reliée à la sortie, avec le résultat), **Discret** (petits repères au prix exact). Couleurs d'achat, de vente et du texte par thème (↺ remet celles d'origine), taille du texte, case **Gain ou perte à la sortie**. Hors Classique, les textes ne se recouvrent pas et la souris posée sur une marque montre le détail. Vue trop large : un texte qui serait trop loin de sa flèche n'est pas écrit, le détail reste au survol.
- **Exécutions au même prix** (v1.197.0) : même sens, même prix et même bougie (ex. un trade copié sur plusieurs comptes) = une seule marque avec le total. Réglages › Trading pour les séparer.
- **Micros (MNQ, MES…)** : quantités en contrats entiers, dans le ticket, la barre Acheter / Vendre et la position longue / courte (la virgule est refusée). Les minis (NQ, ES) gardent les dixièmes : 0,1 NQ = 1 MNQ.
- **Réduire une position** : un ordre de sens inverse, pas plus gros que la position, la réduit (acheter 2 sur un short de 15 = short 13). Les TP / SL du ticket ne s'y appliquent pas ; ceux de la position passent à 13.
- **Plusieurs niveaux de TP** : case **Stop au prix d'entrée après le 1er niveau** (v1.177.0), dans le ticket dès qu'il y a 2 niveaux. Le SL des contrats restants passe au prix d'entrée quand le 1er niveau est pris.
- **Ajouter à une position** : les contrats ajoutés rejoignent le TP / SL de la position (short 15 + 2 = TP / SL à 17). Pour garder des TP / SL séparés à chaque ajout : roue dentée du compte démo › **Ajouts à une position**, décocher.
- **Stop et TP au premier contact** (v1.165.0) : un stop ou un TP part dès que le prix touche sa ligne, mèches comprises, même si le prix est reparti entre deux relectures du direct. Il est exécuté au prix de la ligne.
- **TP / SL automatiques** (comme les brackets de TopstepX) : ticket › **Réglages avancés** › **TP / SL automatiques**, cocher et donner le TP et le SL en ticks (ex. 40 et 20). Le réglage vaut pour le sous-jacent : NQ et MNQ ensemble, ES et MES ensemble. Il se pose sur chaque entrée qui n'a pas déjà ses TP / SL (barre Acheter / Vendre, raccourcis, clic droit, ticket aux sorties décochées), jamais sur un ordre qui réduit la position.
- **Raccourcis clavier** (sur le graphique, symbole du graphique actif, quantité du ticket) : **Maj+B** acheter au marché, **Maj+S** vendre au marché, **Maj+R** réduire la position de moitié, **Ctrl+Maj+C** fermer la position. Ils suivent la confirmation de l'ordre en 1 clic et le verrou de la Checklist ; on peut les changer dans **Raccourcis clavier**.
- **Prochaine news rouge** : à gauche de l'heure, en bas du graphique, « CPI & Core CPI dans 12 min » ; le compte à rebours passe en rouge les 5 dernières minutes et disparaît s'il n'y a pas de news rouge dans les 24 h. En replay, il suit l'heure du replay. **News orange** (v1.185.23) : une deuxième pastille, orange, pour la prochaine news d'impact moyen ; la plus proche des deux est à gauche. Une orange à la même heure que la rouge est comptée dans son « +N ». Au survol : l'heure et toutes les news du créneau.

## Replay

Le bouton **Replay** rejoue le marché bougie par bougie, avec ordres, règles de prop firm et sessions de backtest : voir [Backtesteur et replay](05-backtesteur-et-replay.md).

## Panneaux de droite

Liste de surveillance, alertes, arborescence, Actualités, Trading, Pine, fenêtre de données, et **Détails** du symbole : prix, plage sur 52 semaines, performance, **contrat en cours et date de la prochaine bascule** (avec le lien « Pourquoi ? » vers l'explication du rollover).

## Mode partage d'écran

Le bouton **Partage d'écran** de la barre du bas (ou **Alt+Maj+H**) masque ton solde, ton P&L, tes positions, tes ordres et tes marques d'exécution. Pratique pour un live, une vidéo ou une capture. Il reste actif au redémarrage.

## Si ça rame

Le chargement des bougies dépend surtout de TopstepX : 0,3 à 0,5 seconde par demande. Depuis la v1.171.0, l'app garde les bougies terminées sur ton PC et ne redemande que la fin (voir [Contrats et rollover](04-contrats-et-rollover.md#lhistorique)).

**Paramètres › Profil › Application › Ça rame ?** mesure pendant 10 secondes ce qui ralentit l'app pendant que tu fais ce qui rame (images par seconde, blocages, processeur, mémoire, carte graphique, temps pris par chaque graphique et chaque indicateur). Le rapport est prêt à copier, par exemple dans une conversation avec Claude. Voir aussi [Questions fréquentes](11-questions-frequentes.md).
