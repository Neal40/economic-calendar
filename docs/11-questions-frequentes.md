# Questions fréquentes

## Graphique et données

**Mon ES (ou un autre contrat) affiche une deuxième série de bougies au-dessus ou en dessous.**
C'était le mélange de deux contrats pendant le rollover, corrigé en v1.150.0 : mets l'app à jour. Explication complète dans [Contrats et rollover](04-contrats-et-rollover.md).

**Le prix saute d'un coup un soir de mars, juin, septembre ou décembre.**
C'est la bascule vers le contrat suivant, qui ne cote pas au même prix : à l'ouverture d'une séance (18:00, heure de New York), en même temps que TopstepX. Le panneau **Détails** donne la date de la prochaine bascule.

**L'app affiche NQH27 / ESH27 alors que TopstepX est encore sur NQZ26 / ESZ26.**
Corrigé en v1.157.0 : mets l'app à jour. Avant, l'app basculait le jeudi 8 jours avant l'échéance (une ancienne règle du CME), le mercredi 9 décembre 2026 à 18:00. Le CME dit maintenant le lundi de la semaine d'échéance, et TopstepX bascule, lui, avec son propre algorithme. L'app suit donc la liste des contrats de TopstepX et passe au contrat suivant en même temps que lui. Si tes dessins avaient été décalés vers NQH27, elle propose de les remettre aux prix de NQZ26. Voir [Quand l'app passe au contrat suivant](04-contrats-et-rollover.md#quand-lapp-passe-au-contrat-suivant).

**Mes bougies ne sont pas les mêmes que sur TopstepX (marches d'environ 280 points autour du rollover).**
Corrigé en v1.168.0 : mets l'app à jour. L'app lit maintenant la même série que le graphique de TopstepX. Avant, elle passait au contrat suivant trop tôt (NQH27 dès le jeudi alors que TopstepX restait sur NQZ26 jusqu'au dimanche 18:00), et tes fichiers de bougies plus anciens n'étaient pas recalés sur TopstepX. La ligne **Bougies** du panneau Détails dit « celles du graphique TopstepX ✓ ». Depuis la v1.169.0, un symbole TopstepX ne lit plus rien d'autre : ni tes fichiers de bougies, ni une autre lecture de TopstepX.

**Est-ce que je perds mes dessins au rollover ?**
Non : ils sont rangés par actif (NQ et MNQ ensemble), pas par contrat. À la bascule, l'app propose de les décaler de l'écart entre l'ancien et le nouveau contrat. Voir [Tes dessins au rollover](04-contrats-et-rollover.md#tes-dessins-au-rollover).

**Où retrouver mes analyses de l'ancien contrat, à leurs prix d'origine ?**
Sur le contrat lui-même, avec son ticker TradingView : recherche de symbole › **Contrats** › `NQZ2026` (ou `ESZ2026`…). L'app y copie tes dessins toute seule à la bascule, avant le décalage. Pour la faire ou la mettre à jour à la main, depuis le graphique de NQ ou NQ1! (ES, ES1!…) : **clic droit** › **Copie de secours des dessins**, ou panneau **Détails** (icône ⓘ en bas de la barre de droite, Alt+D) › Contrat › **Copie de secours**. Chaque copie reste dans la mise en page où tu as tracé le dessin : pour revoir tes tracés de « Prévisions », ouvre « Prévisions » et passe le graphique sur `NQZ2026`. Voir [Copie de secours sur le contrat](04-contrats-et-rollover.md#copie-de-secours-sur-le-contrat-nqz2026).

**La position longue / courte affiche un R:R plus petit que celui de l'objectif.**
Avec des sorties partielles, c'était le R:R moyen des paliers. Depuis la v1.155.0, le milieu de la position montre le R:R de l'objectif par défaut ; Style › Sorties partielles › **R:R au milieu** pour choisir le moyen, ou les deux.

**Avec des sorties partielles, le montant au-dessus de l'objectif est plus petit qu'avant.**
C'est voulu depuis la v1.156.0 : il donne le solde si les paliers puis l'objectif sont atteints (le « Total » du détail des gains). La partie sortie aux paliers gagne moins que si elle allait jusqu'à l'objectif ; sans paliers, rien ne change.

**« Connexion TopstepX nécessaire » ou graphique vide sur un contrat TopstepX.**
Ta session TopstepX a expiré. Clique **⟳ Synchro TopstepX** dans le Journal (ou reconnecte-toi depuis Chrome avec le favori « Synchro App & TopstepX »).

**NQ1! et NQH27 n'affichent pas le même prix.**
C'est un retard, pas un écart de prix : TradingView envoie NQ1! (et tous les contrats du CME) avec 10 minutes de retard, sauf avec son abonnement temps réel. NQH27 vient de TopstepX, en direct. Depuis la v1.207.0, le badge orange « 10 min de délai » le signale à côté du nom. Pour savoir si un niveau est pris, regarde NQH27.

**TopstepX affiche « Market data is live on another device » dans mon navigateur.**
TopstepX n'envoie le direct qu'à un seul appareil ou navigateur à la fois, le dernier connecté ([règle de Topstep](https://help.topstep.com/en/articles/14434175-topstepx)). Tes positions et tes ordres ne sont pas touchés, mais tant que la fenêtre est là tu ne peux ni passer ni modifier un ordre : clique sur **Stream live market data on this device**.
Avant la v1.207.0, l'app pouvait en être la cause : à chaque lancement, elle ouvre une page TopstepX en arrière-plan pour lire tes comptes et tes trades, et cette page prenait le direct. Ce n'est plus le cas. Si la fenêtre revient, une autre session TopstepX est ouverte : autre navigateur, autre PC ou téléphone.

**« Données indisponibles · History v2 : code 1 » en semaine ou en mois.**
Corrigé en v1.170.1. TopstepX répond « code 1 » quand il n'a rien sur la période demandée (avant le début de son historique, en octobre 2025). L'app le prenait pour une erreur : après un défilement vers la gauche, la semaine et le mois étaient marqués « refusés » et ne se chargeaient plus. Mets à jour l'app : rien d'autre à faire.

**Un graphique en ticks reste vide (« Aucune bougie » ou « Données indisponibles »).**
- Les ticks viennent de TopstepX : seulement pour ses contrats (NQ, ES, MNQ…), dans l'app Windows / Mac, connectée à TopstepX.
- TopstepX garde environ un mois de ticks : on ne remonte pas plus loin.
- Un nombre personnalisé (ex. 250 ticks) que TopstepX ne sert pas et qui n'est pas un multiple de 100 ne peut pas être construit : prends 100, 500, 1 000, 2 000, 5 000 ou un multiple de 100 (600, 1 200…).
- Le message affiché sous « Données indisponibles » dit ce que TopstepX a répondu : copie-le si tu signales le problème.

**Le CVD de l'app n'est pas exactement celui d'une autre plateforme.**
TopstepX ne dit pas si chaque transaction a été faite à l'achat ou à la vente : le delta de l'indicateur **CVD Div** est estimé à partir de chaque bougie (voir [Graphique](03-graphique.md#cvd-div)). La forme générale suit, le détail peut différer, surtout sur de grandes unités de temps.

**Après un zoom sur l'échelle de prix, le graphique revient en « auto » quand je le déplace.**
C'était le cas avec un indicateur posé sur les prix (Bandes VWAP, moyennes…), corrigé en v1.154.0 : mets l'app à jour. Depuis, le zoom tient quand tu glisses le graphique ; un double-clic sur l'échelle (ou le bouton **auto** en bas à droite) la remet en automatique.

**La molette ne zoome plus quand un indicateur est dans un volet en dessous (CVD Div, RSI…).**
Corrigé en v1.156.0 : mets l'app à jour. La molette zoome de nouveau dans le temps, sur le graphique comme sur le volet ; sur l'échelle de prix d'un volet, elle zoome les prix de ce volet seulement (double-clic sur l'échelle pour revenir en automatique).

**La clôture journalière et B-ADJ reviennent tout seuls à « LTP, B-ADJ activé ».**
C'est voulu depuis la v1.156.0 : ce sont les réglages par défaut des symboles TradingView (`NQ1!`, `ES1!`…), dans les réglages du graphique (roue dentée en haut) › Symbole › TradingView. Le bouton LTP / SET (menu « Clôture journalière ») et le bouton B-ADJ de la barre du bas ne changent que le graphique en cours, jusqu'au prochain changement de symbole ou d'unité de temps. Pour avoir le prix de règlement partout, choisis « Prix de règlement (SET) » dans ces réglages.

**Comment retirer une unité de temps personnalisée (ex. 600T) ?**
Ouvre le menu des unités : elle est dans son groupe. L'**étoile** la retire de la barre du haut ; la **poubelle** (deux clics) la supprime du menu. Voir [Unités personnalisées](03-graphique.md#unités-personnalisées).

**Il manque des bougies dans le Backtesteur ou le replay.**
- Vérifie que la synchro du soir a tourné (l'app doit être ouverte à 23:01, sinon lance-la à la main depuis le Backtesteur).
- **Réparer** retélécharge tout l'historique de la synchro.
- Avant juillet 2023, il faut `data_csv` ou l'historique Databento.

**Un indicateur Pine affiche « NaN » ou un avertissement.**
Ouvre l'aide de l'éditeur Pine : elle liste ce qui est pris en charge. Pour un SMT, écris l'autre actif comme `ES`, `ESZ26` ou `CME_MINI:ES1!` ; la légende de l'indicateur indique s'il est en cours de chargement ou inconnu.

**Les news n'apparaissent pas sur le graphique.**
Panneau **Actualités** (ou Réglages › **Événements**) : choisis **Traits**, **Bulles** ou **Les deux** (pas **Rien**), et vérifie la visibilité des traits par unité de temps (bouton Visibilité…). Les pastilles des prochaines news (« mer. 14:00 › ») ont leur propre case dans Réglages › Événements, décochée par défaut.

## Application

**L'app rame.**
1. **Paramètres › Profil › Application › Ça rame ?** pendant que tu fais ce qui rame, puis copie le rapport.
2. Sur la page Graphique, moins de graphiques en direct et l'historique à 5 000 bougies allègent beaucoup.
3. Si l'écran clignote ou reste lent : coupe l'**accélération graphique** au même endroit.

**« Mes écrans » ouvre une fenêtre sur le mauvais écran, ou pas la bonne.**
Clic droit sur l'icône aux deux écrans (page Graphique, en haut à droite) : le plan montre tes écrans tels que Windows ou macOS les place. Choisis l'écran de chaque fenêtre, puis « Enregistrer et ouvrir ». Si la gauche et la droite sont inversées sur le plan, corrige l'ordre des écrans dans les paramètres d'affichage de ton PC.

**Mes touches G ne font rien.**
1. L'app doit être ouverte, et le logiciel du clavier aussi (iCUE, G HUB…).
2. Dans ce logiciel, G1 à G6 doivent envoyer F13 à F18 : voir [Touches G](03-graphique.md). Vérifie aussi que c'est le bon profil qui est actif.
3. Dans Raccourcis clavier (touche ?), la ligne doit porter la mention « partout ». « Pris par une autre app » : un autre programme utilise déjà cette touche. Clique « Modifier » et choisis-en une autre.
4. L'onglet doit être dans une des fenêtres de « Mes écrans » (clic droit sur l'icône aux deux écrans).
5. TopstepX, Claude ou Notion : « pas installé sur ce PC » veut dire que l'app est fermée et que son raccourci n'est ni dans la barre des tâches, ni dans le menu Démarrer. Ouvre-la une fois, puis épingle-la à la barre des tâches.

**Windows demande d'autoriser l'app (« Electron ») sur les réseaux publics et privés.**
- Clique **Autoriser**. Depuis la v1.180.0, l'app se lance toujours depuis le même dossier (`%TEMP%\InnerCircleTrader`) : Windows retient ta réponse et ne redemande plus, même après les mises à jour.
- Pourquoi `%TEMP%` : l'app est un exe « portable », sans installation. Ce fichier unique est une archive qui contient le vrai programme (Chromium + l'app, plusieurs centaines de fichiers). À chaque lancement, il les décompresse dans le dossier temporaire de Windows, lance le programme depuis là, puis efface ce dossier quand tu fermes l'app.
- Avant, chaque version se lançait depuis un nouveau dossier, d'où la question après chaque mise à jour.
- L'app n'a besoin d'aucune connexion entrante : même « Annuler » ne coupe ni les données ni les synchros.

**La mise à jour ne se fait pas.**
- Windows : l'exe doit s'appeler `Inner Circle Trader.exe` et être dans `Bureau\Inner Circle Trader`. Ferme l'app si elle reste ouverte en arrière-plan, puis relance.
- Sinon, télécharge la dernière version sur la page des [releases](https://github.com/Neal40/economic-calendar/releases/latest) et remplace l'exe.

**macOS dit que l'app est endommagée ou d'un développeur non identifié.**
L'app n'est pas notarisée : clic droit › Ouvrir, ou `xattr -cr "/Applications/Inner Circle Trader.app"` dans le Terminal.

**Forex Factory ne répond plus (Marché, Calendrier).**
Forex Factory demande parfois une vérification anti-robot : l'app ouvre une fenêtre, passe la vérification, puis tout reprend.

**La Review ne voit pas une base Notion.**
Ouvre **Connexion Notion** (Review, ou ⚙ Notion dans le Journal) : le panneau indique les pages que l'intégration ne voit pas. Partage-les avec ton intégration dans Notion.

**Plan du jour : je change le style ou le modèle, est-ce que je perds mes notes ?**
Non. Le style ne change que l'apparence. Le modèle ne décide que des parties d'une page vide : ce que tu as écrit reste en place, et les pages d'avant ne bougent jamais. Voir [Changer de modèle sans rien perdre](06-journal-review-checklist.md#changer-de-modèle-sans-rien-perdre).

**Plan du jour : je veux une partie seulement le vendredi (TGIF par exemple).**
Sur une page du vendredi, « + Ajouter une partie », écris le titre, puis choisis **chaque vendredi** à droite du titre. Voir [Ajouter une partie certains jours](06-journal-review-checklist.md#ajouter-une-partie-certains-jours-comme-tgif-le-vendredi).

## Comptes et alertes

**Mes comptes prop firms ne sont pas à jour.**
Clique **Synchroniser** dans la page de la firm (ou « Synchroniser toutes les prop firms ») et connecte-toi dans la fenêtre qui s'ouvre.

**Je ne reçois pas les alertes sur mon téléphone ou dans Discord.**
- L'app doit rester ouverte sur le PC.
- **Envoyer un test** dans Paramètres › Profil › Alertes sur le téléphone et Discord : le message dit quelle destination l'a reçu et laquelle a échoué.
- ntfy : vérifie que l'appli est abonnée au **même sujet**.
- Discord : le message arrive dans le salon mais pas de notification ? Dans l'appli Discord, mets les notifications du salon sur « Tous les messages ». Échec « HTTP 404 » : le webhook a été supprimé dans Discord, crées-en un autre et colle sa nouvelle adresse.

## Où signaler un problème

Ouvre une *issue* sur le dépôt GitHub avec ta version (Paramètres › Profil › Application), ce que tu faisais, et une capture d'écran.
