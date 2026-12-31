# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions [sémantiques](https://semver.org/lang/fr/).

## [1.212.0] - 2026-12-31

### Ajouté
- **TopstepX, Claude et Notion sur tes touches G** (Windows). Un appui affiche l'app, même réduite ou cachée derrière une autre. Un second appui la réduit et te rend la fenêtre d'avant. Si l'app est fermée, l'appui l'ouvre
- Graphique › Raccourcis clavier : les lignes **Afficher ou masquer TopstepX, Claude et Notion**, à la suite de tes onglets. « Modifier » leur donne une autre touche

### Modifié
- Touches G au départ sur Windows : G1 = Mes écrans, G2 = NWOG & 1st, G3 = RTH ORG, G4 = TopstepX, G5 = Claude, G6 = Notion. Tes choix sur G1 à G3 restent ; G4 à G6 passent aux trois apps

## [1.211.0] - 2026-12-31

### Ajouté
- **Plan du jour en style carnet** : pages à spirale, papier ligné, ton écriture à la main posée sur les lignes, biais entouré au stylo, jour en cours surligné, screens tenus par un bout de ruban adhésif. La page se tourne quand tu changes de jour
- Plan du jour : bouton **Personnaliser**. Le style change en direct : Carnet ou Excalidraw, papier (lignes, grands carreaux, petits carreaux, points, uni), couleur (blanc, ivoire, noir), écriture à la main ou imprimée. Seule l'apparence change, jamais tes notes ni tes screens
- Plan du jour : **modèle de page**, les parties que tu trouves sur une page au départ, chacune tous les jours ou seulement certains jours. Deux modèles prêts, Simple et Journée complète, et tu peux créer les tiens
- Plan du jour : **répéter une partie**. Ajoute « TGIF » sur un vendredi, choisis « chaque vendredi » à côté du titre, et elle revient toutes les semaines ce jour-là. Les autres jours ne changent pas

### Modifié
- Plan du jour : changer de modèle garde tout ce que tu as écrit. Les pages d'avant ne bougent jamais ; à partir d'aujourd'hui, une page déjà commencée reçoit seulement les nouvelles parties, vides
- Plan du jour : la page copiée en image garde le style que tu as choisi
- Plan du jour : la semaine tient en entier sur un écran de PC portable

### Corrigé
- Plan du jour, vue Semaine dans une petite fenêtre : cliquer sur vendredi l'amène à l'écran. Avant, la colonne restait cachée à droite

## [1.210.0] - 2026-12-31

### Ajouté
- **Touches G de ton clavier** (Corsair, Logitech…) : elles marchent partout, même quand Chrome est devant. Au départ sur Windows : G1 et G2 = Mes écrans, G3 = NQ LTF, G4 = ES LTF, G5 = m1, G6 = RTH ORG. Dans le logiciel du clavier, G1 à G6 doivent envoyer F13 à F18
- Graphique › Raccourcis clavier : **un raccourci par onglet** de tes fenêtres « Mes écrans ». L'onglet s'affiche dans sa fenêtre, et toutes reviennent devant. Fenêtres fermées ? Elles s'ouvrent directement sur le bon onglet
- Raccourcis clavier : la mention « partout » montre les raccourcis qui marchent même quand une autre app est devant. Sans touches G, choisis Ctrl + Alt + Maj + une touche

### Modifié
- Raccourcis clavier : un raccourci ne sert plus qu'à une seule action. Donné à une autre, il quitte l'ancienne et un message te le dit
- Raccourcis clavier : la liste garde sa place après un changement, sans remonter en haut

### Corrigé
- Raccourcis clavier : fermer la fenêtre pendant « Appuie sur la combinaison… » annule le choix. Avant, la touche suivante changeait quand même le raccourci
- G1 à G6 essayées sur une autre action avant cette version (« Graphique suivant »…) : retirées de cette action, qui reprend son raccourci de départ

## [1.209.0] - 2026-12-30

### Ajouté
- **Plan du jour** (menu Laboratoire, sous Checklist) : ton carnet, une page par jour, dans le style de tes pages Excalidraw. Date, Daily Bias, les news du calendrier avec ta note et ton plan, puis tes parties (Pre-Market, Open…) avec tes notes et tes screens, chacun avec son intitulé
- Plan du jour : colle tes screens avec Ctrl+V ou glisse-les sur la page. Tu peux aussi coller une page entière copiée dans Excalidraw (Ctrl+A puis Ctrl+C) : le biais, les parties, les notes et les images se rangent à leur place
- Plan du jour : un jour, deux jours côte à côte ou la semaine, et **Copier la page en image** pour la publier
- Graphique : **Ajouter au plan du jour** dans le menu de l'appareil photo envoie la capture dans la partie de ton choix
- Graphique : icône **Mes écrans** en haut à droite, juste avant les modèles de fenêtre. Un clic ouvre Matrix sur l'écran de gauche et TopDown sur celui de droite. Un clic droit te laisse choisir quelles fenêtres, combien, sur quel écran et à quelle place (tout l'écran, une moitié ou un quart)
- Mes écrans : une fenêtre déjà ouverte revient devant, à sa place, sans s'ouvrir en double. Tu peux aussi y mettre une page de l'app : Calendrier, FinancialJuice, Plan du jour…

### Modifié
- Menu rangé à la main : une nouvelle page arrive à côté de ses voisines d'origine, plus tout en bas de la section

### Corrigé
- Alertes : une alerte créée alors que tu n'en avais plus aucune pouvait sonner tout de suite, pour un prix déjà passé. Elle attend maintenant le prochain passage. Pareil quand tu la modifies, la déplaces ou la réactives
- Plusieurs fenêtres ouvertes : une note du calendrier, une alerte, une mise en page, un réglage ou un trade du compte démo pouvait être effacé par une autre fenêtre. Ce que tu changes dans une fenêtre arrive maintenant tout de suite dans les autres
- Plusieurs fenêtres ouvertes : une alerte ou une news rouge FinancialJuice sonnait dans chaque fenêtre et partait autant de fois sur ton téléphone. Elle sonne et part une seule fois, et le message s'affiche partout
- Plusieurs fenêtres ouvertes : « Remplir Notion » en automatique ne tourne que dans une seule fenêtre, pour ne jamais créer deux fois la même fiche. Le stop et le TP du compte démo ne sont exécutés qu'une fois aussi

## [1.208.1] - 2026-12-30

### Corrigé
- « Remplir Notion » : la case « Continuer tout seul » reste visible quand Notion est déjà à jour. Avant, elle disparaissait : impossible de la cocher ou de la décocher

## [1.208.0] - 2026-12-30

### Ajouté
- Comparateur › Firmes : **logos** des firmes et des plateformes, **drapeau** du pays, **ancienneté** et **fiabilité** sur 100. Un clic sur un titre de colonne trie le tableau
- Comparateur › Offres : drapeau, étoiles et logos des plateformes sur chaque ligne

### Corrigé
- Comparateur : toutes les notes viennent maintenant de Trustpilot. Topstep passe de 3,7 à 3,5, et Phidias, TradeDay et FTMO ont leur note. Celle d'E8 est marquée « suspendue » : Trustpilot ne l'affiche plus

## [1.207.0] - 2026-12-30

### Ajouté
- Graphique : badge **10 min de délai** à côté du nom quand TradingView envoie un actif en retard (NQ1!, ES1!, SPX…), comme sur leur site. C'est le délai que TradingView annonce pour ton compte : 10 min, 15 min, ou « Fin de journée ». Passe la souris dessus : la bulle donne le contrat à regarder pour le direct (NQH27)

### Modifié
- Graphique : la pastille d'un actif en retard est orange. Elle restait verte en D, W et M, même avec 10 min de retard

### Corrigé
- Alertes : une alerte posée sur NQ1! pouvait ne jamais sonner tant que seul NQ1! était à l'écran (ES1! et les autres actifs TradingView aussi). Celles de NQ1! et ES1! suivent maintenant le prix en direct de TopstepX, sans les 10 min de retard
- Alertes : après une déconnexion de TopstepX, le suivi des actifs qui ne sont pas à l'écran reprend tout seul
- Graphique : NQ1!, ES1! et les autres actifs TradingView et Forex Factory étaient refaits en entier à chaque mise à jour du prix. Seule la dernière bougie change maintenant : l'app est plus légère
- Lancer l'app ne met plus TopstepX en pause dans ton navigateur (« Market data is live on another device »). La page TopstepX que l'app ouvre en arrière-plan pour lire tes comptes et tes trades ne prend plus le direct : il reste à ton navigateur
- Graphique : après avoir tiré l'échelle de prix, il arrivait que l'échelle puis le graphique ne bougent plus du tout au glisser suivant. Ils répondent maintenant à chaque fois
- Graphique : glisser le graphique de haut en bas n'écrase plus les prix petit à petit (6 % au bout de 40 fois)

## [1.206.0] - 2026-12-30

### Ajouté
- Prof : **tes propres règles, chacun les siennes**. Dans Règles, ajoute tes models, tes créneaux horaires, et choisis les thèmes sur lesquels tu veux être interrogé. Tout reste sur ton appareil
- Prof sur **Mac (Woods)** : rien n'est repris de la stratégie de Neal. Au premier lancement, tu règles ta page, puis les exos commencent
- Prof : une séquence s'écrit une seule fois, pour un long. L'app la retourne pour un short (low devient high, STL devient STH, haussier devient baissier…)
- Prof : deux models de continuation, **FVG m5 + IFVG** et **PD array Daily + IFVG**. Un model de continuation peut aussi servir avec un biais neutre, et sort à ton RR de continuation
- Prof : règle **Setups A+ seulement**. Un reversal qui cumule HRLR, petite prise de liquidité et PD array M1 sans quadrant ni niveau se passe, même avec SMT. Aligné sur un quadrant ou un niveau, il reste A+

### Corrigé
- Prof : quand tu passais un bon trade, aucune des raisons proposées n'était juste. La réponse « Rien ne bloque, je le prends » est maintenant toujours là : elle te rattrape pour la moitié des points sur un bon trade, et compte comme une erreur sur un mauvais

## [1.205.0] - 2026-12-30

### Ajouté
- Comptes › **Comparateur** : 14 prop firms futures côte à côte. Prix avec ou sans promo, activation, objectif, perte max, limite du jour, consistance, jours minimum et part des profits
- Comparateur : **tes chances de réussir** chaque challenge et le **coût moyen par réussite**, calculés sur les mêmes journées que le Simulateur. Une case montre ce que ça change en risquant moitié moins
- Comparateur : filtres par taille, modèle, perte max, plateforme, budget et note. Un clic sur une offre donne le détail, et « Tester dans le Simulateur » y charge ses règles
- **Saisonnalité** et **Préparer** : l'app Windows et Mac utilise maintenant les bougies de **TradingView**, avec Yahoo pour les années plus anciennes ou si TradingView ne répond pas. Dans Saisonnalité, un bouton permet de comparer les deux
- Préparer : le Russell 2000 a maintenant plus de 25 ans d'historique dans l'app

## [1.204.1] - 2026-12-30

### Ajouté
- **Préparer** : une ligne **Sources** en bas de la page, comme sous le calendrier (Forex Factory, NYSE, Nasdaq, CFTC, Yahoo Finance). Chaque nom ouvre la page d'origine pour vérifier

### Corrigé
- Calendrier : la ligne Sources cite aussi le Nasdaq en 2027 quand des earnings sont affichés

## [1.204.0] - 2026-12-30

### Ajouté
- « Remplir Notion » : tes anciens comptes (2025 et vieux Apex) s'ajoutent à la base Comptes, et chaque fiche de « Comptes tradés par jour » est reliée à son compte. La nouvelle colonne **Tenue (jours)** de Notion se remplit ainsi depuis le début : combien de temps chaque compte a duré, de son premier à son dernier jour de trading

## [1.203.1] - 2026-12-30

### Corrigé
- **Préparer** et **Excel** : les textes, les cadres et les boutons étaient presque noirs sur fond noir. Les deux pages sont de nouveau lisibles, en sombre comme le reste de l'app

## [1.203.0] - 2026-12-30

### Ajouté
- Prof : chaque setup suit ta page « Mon temple » : **Routine du matin** (news, biais, narrative), **Checklist** (heure, séquence, liquidité, SMT, PD array M1, DOL, conditions), puis ton compte
- Prof : le **biais** haussier, baissier ou neutre. La séquence est écrite dans le bon sens : TS d'un STL pour un long, d'un STH pour un short
- Prof : 10 models tirés de tes séquences (continuation, propulsion, IOFED, 2022, TS IFVG, V-Shape, Judas Swing, Unicorn, SMT + 1st P.FVG reclaimed, MMBM / MMSM)
- Prof : deux nouveaux thèmes, **Biais et sens** et **Limites du jour** (1 TP par jour, perte max par jour)
- Prof › Payout : combien de drawdown il te reste après un payout, et quel risque prendre ensuite
- Prof › Suivi : **Ce que dit ton Journal de Neal**, tes résultats avec ou sans SMT, par conditions, par type et par séquence
- Prof › Dictée : Routine du matin, Checklist avant le trade et TS IFVG

### Modifié
- Prof : un reversal sans SMT se prend avec une grosse prise de liquidité. Une case de Règles ajoute l'exigence du quadrant ou du niveau
- Prof : un reversal sort à 2 R au lieu de 3 R en conditions HRLR ou sous ton seuil de drawdown (gestion défensive de ta fiche du 09/12). Une case de Règles l'enlève
- Prof : les raisons de passer sont plus claires (« Pas assez de RR jusqu'au DOL »)

## [1.202.0] - 2026-12-30

### Ajouté
- Nouvelle page **Préparer** (menu Laboratoire, sous Calendrier Économique) : ta semaine sur un seul écran, avec les 5 jours (news, earnings, fériés, ton plan), le COT et la saisonnalité de NQ, ES, YM, RTY, DXY, euro, livre, or et pétrole. Dès le samedi, elle montre la semaine suivante
- **COT** : positions nettes des commerciaux et des gros spéculateurs, variation sur la semaine et place de 0 à 100 sur 6 mois, 12 mois ou 3 ans. Données de la CFTC, relues chaque soir
- **Saisonnalité de la semaine** : la moyenne et les années en hausse sur 5 à 25 ans, comparées à une semaine quelconque. Un clic sur un marché ouvre ses courbes
- **Earnings automatiques** : les grosses sociétés du NQ et de l'ES s'ajoutent au calendrier jusqu'à 9 semaines à l'avance, avec ◌ quand l'heure n'est pas confirmée. Janvier 2027 n'en avait aucun
- Simulateur : nouvel onglet **Montée en puissance**. Plus de comptes, plus de taille par paliers, payouts remis dans de nouveaux comptes : ce que ça donne avec tes vraies journées, et le risque de finir en perte
- Nouvelle page **Excel** : tes trades, journées, comptes, payouts, achats, calendrier, COT et saisonnalité dans un classeur. Dans l'app Windows ou Mac, il peut rester à jour après chaque synchro pour nourrir ton propre classeur

## [1.201.1] - 2026-12-30

### Modifié
- Statistiques : le compteur Resets précise que ses comptes sont déjà comptés dans Challenges et Funded. Chaque reset ouvre un nouveau compte : il ne faut pas additionner les trois compteurs

## [1.201.0] - 2026-12-30

### Ajouté
- **Statistiques** remplace « Stats TopstepX » : tous tes comptes sont dedans (Topstep, Apex, My Funded Futures, Tradeify, Phidias), rangés par prop firm dans la liste, avec un total pour chacune
- **Compteurs** en haut de la page : challenges passés : ratés, funded avec payout : sans payout, resets réussis : ratés, avec le détail par prop firm. Un clic sur une prop firm ouvre son total
- **Apex** : P&L, courbe du solde (payouts compris), jours gagnants, meilleur et pire jour, calendrier et une ligne par journée. Apex ne donne pas ses trades : pas de durée, de sens ni de taille
- **Non classé** : les journées Apex d'un jour où tu avais aussi une fiche. Tu peux les ranger toi-même dans ta strat ou en hors strat, dans le tableau en bas de la page
- « Remplir Notion » : les fiches Apex de Comptes tradés par jour ont aussi leurs screens

### Modifié
- All datas : les journées Apex comptent dans le P&L, la courbe et le calendrier. Win rate, durée, sens et taille viennent des autres comptes
- Une séance Apex sans aucune exécution ne compte plus comme une journée de trading
- Meilleur et pire trade d'un ancien compte : son nom s'affiche
- Dans Time, les fenêtres London, Premarket, Lunch et NY PM s'affichent sous leur nom au lieu de « Sans horaire »

## [1.200.0] - 2026-12-30

### Ajouté
- Nouvelle page **Prof** (menu Laboratoire, sous Checklist) : tu t'entraînes sur tes propres règles, avec des scénarios inventés
- **Exos** : un setup avec l'heure, le drawdown, les jours validés, la SMT, ES et les news. Tu prends ou tu passes, tu dis pourquoi, quel risque et où tu sors. Correction tout de suite. Au clavier : 1, 2, 3… puis Entrée
- **Contrôle** : 10 questions en 10 minutes, une note sur 20, la correction à la fin
- **Dictée** : la voix décrit une séquence (Model 2022, AMD, Judas, MMBM, continuation), tu l'écris dans l'ordre ou tu la remets dans l'ordre. Tu peux ajouter tes séquences
- **Suivi** : ta moyenne par thème et tes notes. Tes points faibles reviennent plus souvent, et le niveau monte ou descend tout seul
- **Règles** : risque, seuil de drawdown, délai avant une news, BE, sorties… Les corrections suivent tes réglages
- Journal de Neal : les nouveaux Time London, Premarket, Lunch et NY PM sont reconnus pour relier une fiche à son trade

## [1.199.0] - 2026-12-29

### Ajouté
- Stats TopstepX : un **Delta** à côté de « Hors strat » : ce que Time rapporte de plus (ou de moins) que Hors strat, pour le compte affiché ou pour tous
- **Comptes tradés par jour** : « Remplir Notion » crée aussi une fiche par compte et par jour dans ton Private Journal, avec Time, Hors strat, Delta et les screens de la page Stats TopstepX, telle qu'elle était ce soir-là : solde, plancher MLL, calendrier, trades
- Tout l'historique peut être remonté, anciens comptes Topstep et My Funded Futures compris (case à cocher ; sinon, les 14 derniers jours). Tu peux arrêter et reprendre plus tard, rien n'est fait en double
- Apex : une fiche par jour avec le total, sans screen (Apex ne donne pas le détail des trades)
- « Continuer tout seul » s'occupe aussi de la fiche de la veille

### Modifié
- Un trade relié après coup au Journal de Neal corrige les chiffres de sa fiche et refait ses screens, sauf si tu as écrit quelque chose dedans

## [1.198.0] - 2026-12-29

### Ajouté
- **Thèmes des exécutions** : Réglages › Trading › Marques d'exécution, six styles à choisir en voyant l'aperçu : Classique (celui d'avant), TradingView, TopstepX, Étiquettes, Entrée → sortie, Discret. Couleurs, taille du texte et gain à la sortie réglables ; chaque thème garde ses couleurs
- Avec les nouveaux thèmes, les textes des exécutions ne se recouvrent plus, et passer la souris sur une marque donne le détail : contrats, prix, heure, résultat
- Ticket, Limite ou Stop : l'entrée, le TP et le SL apparaissent près du prix, toujours à l'écran, prêts à glisser. Un TP ou un SL plus loin que l'écran garde son étiquette au bord, avec une flèche et son prix
- Bouton Acheter / Vendre directement sur la ligne de l'ordre à placer
- TP et SL sur un ordre limite ou stop en attente : tire l'étiquette grise « TP » ou « SL » à côté de l'ordre. Un simple clic dessus le pose tout près
- Maj tenu en glissant une entrée : son TP et son SL la suivent. Échap annule un glisser en cours
- Fibonacci : Ctrl+Entrée (ou Maj+Entrée) pour aller à la ligne dans le texte d'un niveau

### Modifié
- Thème d'ordres « TradingView » : position, ordres, TP et SL ont le même dessin que sur TradingView : lignes, étiquettes, ronds reliés entre eux, SL orange, prix encadré sur l'échelle. Pareil sur les autres graphiques et dans les captures
- Limite ⇄ Stop et Acheter ⇄ Vendre dans le ticket : l'entrée, le TP et le SL passent tout seuls du bon côté du prix

### Corrigé
- Position vendeuse : l'étiquette grise SL est au-dessus et TP au-dessous (c'était l'inverse)
- Retourner une position (⇅) retire ses anciens TP et SL : ils restaient et pouvaient agrandir la nouvelle position
- Un ordre expiré emporte son TP et son SL : leurs lignes restaient sur le graphique

## [1.197.2] - 2026-12-29

### Corrigé
- Graphique : cocher « Marques d'exécution », ou n'importe quelle autre case des Réglages, ne déplace plus le graphique : il garde ses heures, son zoom et ses prix (il repartait aux dernières bougies)
- Pareil en changeant le type de graphique, le fuseau horaire ou la séance (RTH / ETH)
- Changer un réglage ne recharge plus l'historique pour rien : c'est immédiat
- Réglages : « Annuler » ou Échap juste après un clic annule bien ce clic

## [1.197.1] - 2026-12-29

### Ajouté
- Modèles PO3 et MMXM : un aperçu à la vraie taille suit la souris avant le clic
- Les flèches du clavier déplacent tous les dessins sélectionnés, donc un modèle entier, avec un seul Ctrl+Z pour revenir
- La pastille du direct dit la vérité : verte = les données arrivent en direct, orange = données en retard ou connexion perdue, grise = marché fermé. Aucune pastille pendant un replay

### Corrigé
- Un rectangle fait en 1 minute puis déplacé en Daily garde sa largeur (il était écrasé)
- Dupliquer ou copier / coller un dessin garde sa forme (un côté pouvait partir sur une autre bougie)
- Position longue / courte : le bord droit reste où tu l'as mis, même si une bougie touche pile l'objectif
- Graphiques en secondes : changer la couleur d'un dessin ne décale plus ses points au début de la minute
- Ligne d'un modèle MMXM : tirer un bout change le niveau de toute la ligne
- Au survol de « CME », la source des données (TopstepX, TradingView…) s'affiche bien

## [1.197.0] - 2026-12-29

### Ajouté
- Graphique : nouvelle icône « Modèles ICT » dans la barre de gauche, sous le texte. **PO3 (AMD)** : le modèle entier, haussier ou baissier, ou seulement le rectangle bleu (A), rouge (M) ou vert (D). **MMXM** : Sell Model et Buy Model, entiers ou élément par élément
- Un modèle entier se pose en un clic, rangé dans un dossier, et se déplace d'un bloc
- Les exécutions au même prix sur la même bougie sont additionnées (longs et shorts) : une seule flèche avec le total des contrats et un seul P&L. Réglage dans Réglages › Trading

### Modifié
- En haut du graphique, la place de cotation (CME, CBOT, COMEX, NYMEX…) remplace « TopstepX » et « TradingView ». La source reste visible au survol et dans la recherche de symbole
- La pastille « en direct » est plus grande : un rond vert avec un halo, comme sur TradingView

### Corrigé
- Un rectangle déplacé avec les flèches du clavier ne se déforme plus et ne disparaît plus. Un rectangle déjà écrasé par ce bug redevient visible

## [1.196.0] - 2026-12-29

### Ajouté
- Graphique, Réglages › Trading : choisis le ou les comptes dont les exécutions sont affichées. Coche les comptes TopstepX un par un (ou « Tous les comptes »), et un ou plusieurs comptes de Paper Trading
- Avec plusieurs comptes de Paper Trading affichés, le nom du compte est écrit à côté de chaque exécution

## [1.195.1] - 2026-12-28

### Ajouté
- Position longue / courte : petites flèches dans les trois cases du risque pour augmenter ou diminuer ($ par 10, contrats par 0,1 ou par 1 sur les micros, % par 0,1). Garde le clic pour aller plus vite ; les touches ↑ et ↓ marchent aussi

## [1.195.0] - 2026-12-28

### Modifié
- Position longue / courte : le risque se règle dans trois cases côte à côte, $, contrats et % du compte. Tu en changes une, les deux autres suivent en direct
- La case entourée en bleu (la dernière modifiée) reste fixe quand tu bouges le stop ; les autres se recalculent
- Micros (MNQ, MES…) : les contrats restent entiers, et le risque réel est écrit dessous quand il diffère du montant demandé

## [1.194.0] - 2026-12-27

### Ajouté
- Alertes sur le graphique : une alerte de prix est un petit triangle contre l'échelle. Au survol : son nom, une poubelle et le prix. Clic = modifier, glisser le triangle = changer le prix
- Alertes sur un dessin : seulement une petite horloge posée sur le trait, à côté des textes du dessin
- Panneau Alertes : recherche, tri, et menu pour tout mettre en pause ou réactiver

### Modifié
- Fenêtre d'une alerte refaite : condition, pourcentages rapides, déclenchement et expiration en listes, puis une page pour le message et une page pour les notifications
- Panneau Alertes refait : onglets Alertes / Journal, logo et état sur chaque ligne ; les boutons apparaissent au survol
- Les captures du graphique ne montrent plus les repères d'alerte

## [1.193.0] - 2026-12-27

### Ajouté
- Calendrier Économique : bouton « Modèles » avec 9 modèles prêts (Gris classique, Neal Clean, Carnet, Gazette, Émeraude, Tableau noir, Nuit, Marine et or, Terminal). L'affiche change en direct, en vue mois comme en vue semaine, quel que soit le thème de l'app
- Pour chaque modèle, tu choisis la police du titre, des news et du plan (14 polices, dont 6 manuscrites) et les couleurs du fond, des cases, du texte et de la décision. Tu peux l'enregistrer sous ton propre nom
- « Automatique » garde l'affichage d'avant, qui suit le thème de l'app

### Modifié
- Éditeur du jour : si tu choisis « No trading », le plan proposé pour trader s'enlève tout seul. Un texte que tu as écrit toi-même reste

## [1.192.1] - 2026-12-27

### Corrigé
- Graphique : la date d'une ligne verticale (ou croisée) disparaît quand son trait sort de l'écran, à gauche comme à droite ; elle ne reste plus collée au bord de l'axe du temps

## [1.192.0] - 2026-12-27

### Ajouté
- Calendrier Économique : ton plan de la semaine s'écrit tout seul le dimanche à partir de 18h (Paris), d'après les news de chaque jour et tes règles. Si l'app est fermée, il s'écrit au lancement suivant. Il ne remplace jamais un texte que tu as écrit, et il suit les changements de news tant que tu n'as pas modifié le jour. Case à décocher dans l'éditeur du jour
- Éditeur du jour : bouton « Proposer un plan », et des décisions prêtes à choisir pour le texte rouge
- Vue semaine : nouveau style « Cartes », avec la date en grand et le plan en gras, sur fond beige

### Modifié
- Éditeur du jour : « En rouge : ma décision » et « En noir : pourquoi et quand » remplacent « Note manuscrite » et « Mon plan »
- Tes anciennes notes sont rangées selon cette règle, fautes de frappe corrigées. Les textes d'origine sont gardés

### Corrigé
- Vue semaine : un jour qui n'a que des news masquées par les filtres affiche « No news » au lieu d'une case vide

## [1.191.1] - 2026-12-27

### Modifié
- Calendrier : espace avant les deux-points (« Sources : Forex Factory », « New Year's Day : NYSE closed »), « New York Open » avec une majuscule, dates espacées (« Dec 28 – Jan 1 »)
- Calendrier, légende de la semaine : « Holiday » est placé juste après « Low impact »

## [1.191.0] - 2026-12-27

### Ajouté
- Graphique › Alertes : un œil à côté du « + » masque les alertes sur le graphique (étiquettes ⏰ et lignes). Elles restent actives : son, notification et Journal ne changent pas
- Bouton œil de la barre de gauche : nouveau choix « Masquer toutes les alertes » ; « Masquer tout » les masque aussi
- News sur le graphique : tu choisis les unités de temps et les mises en page où elles s'affichent, séparément pour les traits et pour les bulles (panneau Calendrier Économique › « Unités de temps et mises en page… »). Ton réglage actuel des traits est gardé
- Panneau des news : trois boules jaune, orange et rouge pour montrer ou cacher chaque niveau d'impact dans la liste

### Modifié
- Le panneau « Actualités · calendrier USD » du Graphique s'appelle maintenant « Calendrier Économique »

## [1.190.1] - 2026-12-25

### Corrigé
- Menu Plateformes : si la liste des navigateurs ne peut pas être lue, « Navigateur par défaut » reste proposé

## [1.190.0] - 2026-12-25

### Ajouté
- Menu **Plateformes** : « Ouvrir TopstepX » et « Ouvrir Tradovate » ouvrent le vrai site dans sa propre fenêtre
- Choix du navigateur pour chaque plateforme (Chrome, Brave, Edge, Vivaldi, Opera, Firefox ou celui par défaut) : au premier clic, par clic droit, ou dans Paramètres › Profil › Plateformes de trading

## [1.189.1] - 2026-12-24

### Corrigé
- Graphique : les flèches d'achat, de vente et le P&L se posent sur la bougie où le prix a vraiment été touché. Une exécution après la 30e seconde s'affichait sur la bougie suivante, en Paper Trading comme pour les trades TopstepX

## [1.189.0] - 2026-12-23

### Modifié
- **Remplir Notion** envoie maintenant tous tes trades hors plan depuis ta première fiche, anciens comptes Topstep, MFFU et Apex compris. Les comptes qui manquent dans Comptes sont créés, avec leur statut et leurs stats
- Apex ne donne que le total du jour : une journée sans aucune fiche devient une ligne « Journée Apex »
- Les trades de ta strat ne partent plus par défaut dans Respect du plan. Coche « Ajouter aussi les trades de ta strat » si tu les veux

## [1.188.0] - 2026-12-23

### Modifié
- Stats TopstepX : le filtre devient **All datas / Time / Hors strat**. Dans Time, choisis Macro, Silver Bullet, Open Range 1, Open Range 2 ou 8h30

### Ajouté
- Tout ton historique est trié **depuis le début** : tes anciens comptes Topstep et MFFU s'ajoutent aux comptes synchronisés. Le bouton « Depuis la synchro TopstepX » revient à l'ancienne vue
- Vue Time : un tableau par fenêtre (Macro 8h, Macro 10h, Open Range 1…) avec tes fiches prises, le win rate, le RR et le P&L des trades reliés, depuis ta première fiche
- Vue Hors strat : depuis ton journal, ou avant ta première fiche

## [1.187.0] - 2026-12-23

### Ajouté
- Stats TopstepX : bouton **Remplir Notion**. L'app écrit tous tes comptes TopstepX dans Comptes et toutes tes positions dans Respect du plan, reliées à leur compte, avec prix, lots, add-in, frais, P&L et durée. Les trades hors strat reçoivent leurs erreurs (revenge, surtaille, scalping, overtrading) et la raison en commentaire
- Tu vois ce qui sera ajouté avant l'écriture. Pas de doublon, et ce que tu as écrit à la main reste intact
- Option pour continuer tout seul : chaque jour, l'app ajoute les trades de la veille

## [1.186.0] - 2026-12-23

### Ajouté
- Stats TopstepX : filtre **All datas / Macro / Silver Bullet / Open Range / Hors strat**. Un trade relié à une fiche du Journal de Neal compte dans ta strat, le reste est hors strat. Toutes les cartes, les graphiques, le calendrier et le tableau suivent le filtre
- Vue **Hors strat** : ce que ces trades te coûtent, les signaux (revenge, surtaille, scalping, overtrading, hors fenêtre, gambling) et les comptes cramés à cause d'eux
- Tableau des trades : colonne **Strat**, avec la raison au survol. Si un trade est mal classé, change-le dans la liste

## [1.185.23] - 2026-12-22

### Ajouté
- Graphique, barre du bas : la prochaine **news orange** a aussi son compte à rebours, à côté de la rouge. La plus proche est à gauche. Passe la souris dessus pour voir l'heure et toutes les news de ce créneau

### Corrigé
- Le prix d'une alerte posée sur un dessin (⏰) ne se superpose plus au nom du trait

## [1.185.22] - 2026-12-22

### Ajouté
- Alertes du Graphique : la fenêtre montre toujours le **prix de déclenchement**, même sur un dessin. Sur un rectangle, choisis le haut, le milieu (50 %) ou le bas ; sur un Fibonacci, le niveau. Le prix suit ton dessin si tu le déplaces, ou tape un prix pour le fixer
- **Conditions** : entrée, sortie, intérieur ou extérieur d'une zone, monte ou baisse de X points ou X % en N minutes, croisement d'un indicateur affiché, et jusqu'à 5 conditions à la fois (« Ajouter une condition »)
- **Déclenchement** : une fois, chaque fois (une fois par minute), ou à la clôture de la bougie (1 min à 1 jour) pour ignorer les mèches
- **Expiration** : fin de journée, 1 jour, 1 semaine, 1 mois avec la date affichée, ou date personnalisée
- **Préréglages d'alertes** (bouton en haut de la fenêtre), **nom** de l'alerte, variables dans le message ({{prix}}, {{niveau}}…) et plage horaire des notifications
- **Sons** : 26 nouveaux sons (Classique, Soft, Nature, Voix, Drôle), une durée jusqu'à 1 minute (un clic le coupe), et « Importer » pour tes propres sons

### Corrigé
- Une alerte posée sur un rectangle ou un Fibonacci suivait une diagonale entre ses deux coins, donc un prix faux qui bougeait avec le temps. Tes anciennes alertes de ce type se déclenchent maintenant sur les vrais niveaux du dessin

## [1.185.21] - 2026-12-21

### Changé
- Journal de Neal : **MAE (R) et MFE (R) sont calculés sur NQ** (ES pour un trade sur MES), comme ton RR fait et ton RR Parfait, même quand tu exécutes sur MNQ. L'app lit les bougies de NQH27 pendant ton trade, et ton entrée et ta sortie MNQ deviennent le prix NQ coté au même moment. Avant, elle mélangeait les prix MNQ avec un RR fait mesuré sur NQ (par exemple un MFE de 3,23 au lieu de 3,09)
- Le 1 R tiré de ton RR fait est ramené au tick : un RR fait de 1,91 sur 16,75 pts donne 8,77, soit un stop de 8,75 pts, le seul qui redonne 1,91 à deux décimales
- Le champ « Ton stop » de la fiche prend un prix NQ (« Ton stop sur NQH27 »), et le panneau montre tes prix NQ avec tes prix MNQ à côté

### Corrigé
- Tes anciennes fiches sont recalculées en NQ toutes seules, petit à petit (20 à chaque passage), sauf les valeurs que tu as changées à la main dans Notion

## [1.185.20] - 2026-12-21

### Ajouté
- Journal de Neal › fiche d'un setup › Calcul MAE / MFE : champ **« Ton stop sur MNQH27 »** (le contrat du trade). Entre le prix de ton vrai stop : le 1 R devient exact (distance entre ton entrée et ton stop, sur le contrat où tu exécutes), puis MAE (R) et MFE (R) sont recalculés et réécrits dans Notion. Le stop est gardé dans le tag « Stop théorique » du trade ; « Retirer » revient au calcul d'avant
- Sans stop, le 1 R est tiré de ton RR fait : faux si ce RR est mesuré sur un autre contrat (NQ pour une exécution sur MNQ) ou avec un autre stop. Le panneau l'indique

### Corrigé
- MAE (R) / MFE (R) déjà écrits par l'app sont recalculés quand leur 1 R change (stop entré, tag « Stop théorique », RR fait corrigé). Avant, ils restaient à l'ancienne valeur. Une valeur que tu as changée à la main dans Notion n'est jamais remplacée

## [1.185.19] - 2026-12-21

### Corrigé
- Graphique : un script Pine qui demande une unité de temps plus petite que celle du graphique (par exemple les bougies journalières sur un graphique en W) reçoit maintenant les vraies bougies de cette unité, comme sur TradingView. Avant, il recevait les bougies du graphique : en W, l'indicateur NWOG / NDOG ne trouvait presque aucun NWOG.

## [1.185.18] - 2026-12-21

### Corrigé
- Graphique : en **W** (et en D / M), plus de bougies en trop. La semaine du 7 décembre 2026 pouvait apparaître en 4 bougies (lundi, puis mercredi, jeudi et vendredi) au lieu d'une. Quand l'app redemandait la fin de l'historique en milieu de semaine, TopstepX renvoyait une semaine partielle (à partir du jour demandé), et le cache du PC la gardait à côté de la vraie. Maintenant, la demande part toujours du début de la semaine (du jour, du mois), et l'app ne garde qu'une bougie par période : la complète. Un cache tout neuf, par exemple sur un autre PC, n'avait pas le problème
- Ton cache actuel est corrigé tout seul (à la lecture, puis sur le disque à la prochaine ouverture du graphique) : rien à vider, et rien ne change en intraday

## [1.185.17] - 2026-12-20

### Corrigé
- Graphique : les **dates futures** s'affichent sur l'axe du temps à droite de la dernière bougie aussi en D, W et M (avant : aucune). En intraday, elles vont maintenant au moins jusqu'au dessin le plus loin dans le futur (par exemple une ligne verticale au 1er janvier), au lieu de s'arrêter après environ 5 jours en 15 min

## [1.185.16] - 2026-12-20

### Corrigé
- Graphique : en D, W et M, chaque point d'un dessin tombe sur la bougie qui contient son heure, comme sur TradingView. En M, une SMT et une REQL W tracées en W ou en D étaient posées entre deux bougies (le 18 novembre aux 57 % entre novembre et décembre) ; elles sont maintenant pile sur les mèches. Déplacer un dessin en M garde son jour
- Graphique : décocher la mise en page où tu es dans « Synchroniser dans des mises en page choisies… » retire vraiment le dossier ou le dessin de cette mise en page, même s'il y a été créé. Les autres mises en page cochées le gardent, et un message le dit (Ctrl+Z pour annuler). Avant, il restait affiché ici, et le supprimer ici le supprimait partout

## [1.185.15] - 2026-12-20

### Changé
- Graphique › Arborescence des objets : poser un dessin (ou un dossier) dans un dossier fermé ne l'ouvre plus. Le dossier reste fermé et son en-tête s'allume un instant pour montrer où le dessin est allé

## [1.185.14] - 2026-12-19

### Ajouté
- Journal de Neal : nouvelle propriété Notion **« Cause du BE / SL »** (ce qui a ramené le trade au BE ou au SL, par exemple « Reversal : RB NQ + PB intact ES »), rangée juste après « Règles BE » dans la fiche
- 20/80 › « Trades pris qui ont touché 2R et fini sous 2R » : les BE / SL comptés par cause, et une colonne « Cause du BE / SL »
- Filtres du Journal de Neal : Type et Cause du BE / SL

## [1.185.13] - 2026-12-19

### Ajouté
- Graphique : flèche d'**exécution de sortie** avec son prix (« Achat 6 @ 27755.5 ») pour chaque trade TopstepX et Paper Trading, comme à l'entrée ; le rond du P&L reste. Se masque dans Réglages du graphique › Exécution de sortie
- 20/80 › « Trades pris qui ont touché 2R et fini sous 2R » : combien ont fini au BE ou au SL, leur Type (Reversal / Continuation), et une colonne Type dans les tableaux

### Corrigé
- Journal de Neal : « Type » (Reversal / Continuation) s'affichait en gris ; il prend maintenant ses couleurs de Notion. Le type de compte (onglets Funded, Challenge…) est lu dans « Compte » : une fiche avec un Type n'en disparaît plus
- Calcul MAE / MFE d'une fiche : plus d'alerte « MFE plus grand que ton RR Parfait » quand le RR Parfait vaut 0 (BE parfait) ; l'alerte reste si le RR Parfait dépasse le MFE. Un écart avec Notion explique d'où vient le 1 R et comment le rendre exact (tag « Stop théorique »)

## [1.185.12] - 2026-12-19

### Ajouté
- Stats TopstepX : la MAE et la MFE du tableau des trades s'affichent en **points** (par défaut) ou en **R**, avec le choix « MAE / MFE en Points | R » au-dessus du tableau. En R, 1 R vient du tag « Stop théorique » du trade, sinon de la fiche du Journal de Neal reliée (le même 1 R que dans Notion), sinon du tag « Risque ». La ligne des moyennes suit l'unité choisie
- Stats TopstepX : tri par MAE ou par MFE en cliquant sur l'en-tête de la colonne (la plus grande d'abord, puis la plus petite, puis retour aux dates)

## [1.185.11] - 2026-12-19

### Changé
- Journal de Neal : si tu supprimes la propriété **PnL** de Notion (pour ne plus montrer tes montants dans la page), l'app continue normalement. Elle n'écrit plus de PnL, la MAE / MFE est toujours écrite, et le P&L reste dans l'app : « P&L total TopstepX » dans la fiche, et colonne TopstepX de la vue Statistiques, maintenant placée juste après RR Parfait (avant : à la fin du tableau)

## [1.185.10] - 2026-12-19

### Corrigé
- Journal de Neal : les fiches **« Silver Bullet London »** (3:00 → 4:00, heure de New York) n'étaient reliées à aucun trade TopstepX : l'app ne connaissait pas les heures de cette fenêtre. Ta fiche SB London du 18/12 (+374,24 $) affichait « Aucun trade TopstepX lié ». Elle est maintenant reliée, et l'app écrit son Entrée, sa Sortie, sa MAE et sa MFE dans Notion (la Durée se calcule alors dans Notion)
- Même chose pour « Silver Bullet NY AM » (10:00 → 11:00) quand l'Entrée n'est pas remplie, « Silver Bullet NY PM » (14:00 → 15:00) et « 8:30 » (8:28 → 8:45)
- Une fiche sans trade relié dit pourquoi : fenêtre dont l'app ne connaît pas les heures, ou aucun trade dans la fenêtre (même jour, même sens). Avant, elle demandait de remplir Time même quand Time était rempli

## [1.185.9] - 2026-12-19

### Corrigé
- Graphique en mode TradingView (ex. ton onglet NQ HTF en 4 h) : l'erreur « unsupported resolution: CME_MINI_EOD:NQ1!, 240 » est **expliquée**. Depuis le 18/12/2026, sans compte TradingView connecté, TradingView ne donne plus que le journalier des futures CME (la vérification automatique de l'app le constate chaque jour). Le graphique propose **Se connecter à TradingView**, puis recharge ; si l'erreur reste, passe ce graphique sur TopstepX. La correction de la v1.183.14 (SET seulement en journalier) restait nécessaire mais ne suffisait pas
- Vérification automatique de TradingView (GitHub) : sans compte, l'intraday des futures CME est un avertissement, et le même appel est vérifié sur un autre symbole ; elle ne signale plus d'échec chaque jour pour ça

## [1.185.8] - 2026-12-19

### Ajouté
- Journal de Neal : la **fiche d'un setup suit l'ordre de ta page Notion** (Compte, Conditions, Type, Séquences juste après Actif ; Règles BE après Règles respectées). Notion ne donne pas l'ordre de ses propriétés aux apps, ni par son API ni par ses vues : **glisse un nom** dans la fiche pour le ranger, l'app s'en souvient. Une propriété ajoutée dans Notion apparaît toute seule, marquée « nouvelle » jusqu'à ce que tu la ranges. Lien « Remettre l'ordre par défaut »
- Même ordre dans **Modifier / Nouveau setup**, qui montre maintenant toutes les propriétés modifiables (Compte, Conditions, Séquences, Règles BE…), et dans la vue **Statistiques** (toutes les propriétés, comme ta vue Notion)
- **Trades TopstepX liés** : colonnes Brut, Frais, Commissions et Net, plus le total quand il y a plusieurs trades

### Changé
- Détail du calcul MAE / MFE : indique d'où viennent les bougies (série du graphique de TopstepX, ou demandées pour ce contrat)

## [1.185.7] - 2026-12-19

### Corrigé
- Journal de Neal : **MAE (R) et MFE (R) de nouveau remplis tout seuls**. Depuis la mi-décembre, TopstepX refuse les demandes de bougies « contrat seul » (MNQH27) : aucun trade du 7 au 18/12 n'avait pu être mesuré, et la fiche affichait « bougies de MNQH27 indisponibles ». L'app lit maintenant d'abord la série du graphique de TopstepX (/MNQ, celle de leur graphique, le même contrat que ton trade hors rollover), et la garde seulement si ton prix d'entrée et de sortie y ont coté. Le contrat seul reste en dernier recours
- Les trades restés sans mesure sont remesurés une fois, tout seuls, à la prochaine synchro TopstepX ; la MAE / MFE est alors écrite dans Notion si la case est vide (jamais à la place d'une valeur tapée à la main)
- Stats TopstepX : colonnes MAE / MFE en points, même correction
- Si le calcul reste impossible, la fiche dit pourquoi : aucune bougie renvoyée, bougies d'un autre contrat, ou reconnexion à TopstepX demandée

## [1.185.6] - 2026-12-18

### Sécurité
- Fabrication de l'app : les outils GitHub qui construisent et publient l'app (Windows, Mac, Android, calendrier, marché) sont figés sur une version précise, repérée par son empreinte. Avant, ils suivaient une étiquette (« v5 ») que leur auteur pouvait déplacer : un outil modifié aurait pu se glisser dans ton app sans qu'on le voie. Rien ne change dans l'app elle-même

## [1.185.5] - 2026-12-18

### Sécurité
- App PC : moteur Electron mis à jour de la 45.2.3 à la 45.8.2 (même version majeure : correctifs de sécurité de Chromium et corrections de bugs, sans changement de fonctionnement). Rien à faire de ton côté : la mise à jour habituelle suffit, tes données sont gardées

## [1.185.4] - 2026-12-18

### Sécurité
- Mise à jour de l'app : une version publiée sans empreinte de vérification (SHA-256) est maintenant refusée, avec un message clair. Avant, le fichier était quand même installé, contrôlé seulement par sa taille. Les versions publiées par le build de l'app ont toujours cette empreinte : rien ne change pour tes mises à jour habituelles

## [1.185.3] - 2026-12-18

### Amélioré
- Graphique : dès qu'une nouvelle bougie s'ouvre (unités d'1 minute et plus), les scripts Pine se recalculent tout de suite, en direct comme en replay. Tu vois donc l'état exact de l'indicateur à chaque clôture. Le rythme espacé de la v1.184.0 ne s'applique plus qu'à l'intérieur d'une bougie, et le graphique reste fluide quand tu le déplaces.

## [1.185.2] - 2026-12-18

### Corrigé
- Backtesteur : le nom du contrat suit la date du replay. Avant, il était écrit NQZ26 en dur, même pour un replay après le roll de décembre (lundi 14/12/2026, qui est sur NQH27). Il change maintenant tout seul : NQZ26 jusqu'au dimanche 13/12/2026 17:59 New York, NQH27 ensuite, avec le même calendrier que la page Graphique (heure d'été comprise). Liste des symboles, liste Contract de l'ordre, titre et filigrane du graphique, liste de surveillance, message « Symbole : … » : tout suit. Un trade du journal garde le contrat de son heure d'entrée. Seul le nom affiché change : les bougies lues, tes trades, tes sessions et tes réglages ne bougent pas

## [1.185.1] - 2026-12-18

### Corrigé
- Stockage plein : si le stockage de l'app est plein, un bandeau le dit tout de suite. Avant, l'enregistrement de tes dessins ou de tes réglages échouait sans rien dire et le changement était perdu à la fermeture.
- Graphique en direct : une demande de bougies à TopstepX restée sans réponse (après une mise en veille, une coupure de connexion) est arrêtée au bout de 30 s puis relancée. Avant, elle pouvait figer le direct d'un graphique jusqu'au redémarrage.
- Journal de trading : si son fichier est abîmé (coupure en pleine écriture), l'app lit sa copie de secours au lieu d'afficher un journal vide, et cette copie n'est plus remplacée par le fichier abîmé.

### Ajouté
- Paramètres › Profil › Application › **Ouvrir le journal des erreurs** : les erreurs de l'app sont notées dans un fichier sur ton PC (sans mots de passe, clés ni webhooks), utile pour décrire un bug.

## [1.185.0] - 2026-12-18

### Ajouté
- Paramètres › Profil › **Rappels à heure fixe** : des rappels qui sonnent à une heure précise, comme celui de la clôture TopstepX. Au départ : **Opening Bell**, l'ouverture de Wall Street à 9h30 New York (15h30 à Paris), avec une cloche comme celle de Wall Street, les jours de bourse seulement. Tu peux en ajouter, les modifier (nom, message, heure de New York ou de ton PC, minutes avant, jours, son), les couper, les tester, les supprimer, et relire les derniers rappels envoyés.
- Les rappels arrivent aussi sur ton téléphone et dans Discord (🔔), avec la case « les rappels à heure fixe » des alertes.
- Nouveau son « Opening Bell (Wall Street) », aussi pour les alertes du graphique.

## [1.184.0] - 2026-12-18

### Amélioré
- Graphique : les scripts Pine lourds (iFVG, Killzones, Quarterly Theory…) ne ralentissent plus le déplacement du graphique. En direct, un script n'est plus recalculé à chaque tick, mais au plus toutes les 2 secondes (plus espacé pour un script long à calculer), et jamais pendant que tu glisses ou zoomes : il se met à jour juste après. Un changement de réglage, de symbole ou d'unité de temps reste pris en compte tout de suite.

## [1.183.14] - 2026-12-18

### Corrigé
- Graphique : une alerte posée sur un dessin est maintenant supprimée avec lui (avant, elle restait dans la liste sans plus jamais sonner). Un message le dit, et **Ctrl+Z** remet le dessin et son alerte. Au lancement, une alerte dont le dessin n'existe déjà plus est retirée.
- Graphique : **Ctrl+Z / Ctrl+Y** défont et refont aussi les indicateurs : retirer, ajouter, régler, masquer, déplacer, changer l'ordre, appliquer un modèle, coller. Ctrl+Z défait toujours la dernière action, dessin ou indicateur.
- Graphique : un graphique TradingView en intrajournalier (4h, 1h…) réglé sur la clôture « settlement » affichait « Données indisponibles · unsupported resolution ». Cette clôture n'existe qu'en jour et plus : en dessous, le graphique prend le dernier prix.

## [1.183.13] - 2026-12-18

### Ajouté
- Graphique › Arborescence : un dessin rangé dans un **dossier synchronisé** prend la synchro du dossier (glissé dedans, « Déplacer vers », nouveau groupe, ou dossier déplacé dans un dossier synchronisé). Il apparaît alors dans les mêmes mises en page que le dossier, et un message le confirme. Un sous-dossier sans réglage suit le dossier au-dessus de lui. Ctrl+Z annule.

## [1.183.12] - 2026-12-18

### Sécurité
- Un lien ouvert depuis l'app (Notion, news, Forex Factory, coach IA) ne part vers ton navigateur que si c'est un lien web (http, https) ou une adresse e-mail. Un lien d'un autre type (fichier du PC, programme de Windows) est ignoré.
- La fenêtre de l'app ne peut plus être remplacée par une autre page, par exemple en lâchant un fichier sur la fenêtre en dehors d'une zone d'import : l'app reste affichée.

### Corrigé
- Si l'app est coupée pendant un enregistrement (PC éteint, app fermée de force), tes clés enregistrées (TopstepX, Notion, Claude, Databento, alertes), l'état de la synchro des bougies et quelques réglages ne peuvent plus être abîmés : l'ancienne version du fichier reste entière.

## [1.183.11] - 2026-12-18

### Corrigé
- Éditeur Pine : agrandir l'éditeur en tirant son bord (ou double-clic sur le bord) met de nouveau à jour la mini-carte du code à droite. Avant, une erreur partait à chaque mouvement.
- Backtesteur : les dimanches de changement d'heure (1er novembre 2026, 14 mars 2027…), la réouverture de 18h (heure de New York) pouvait être décalée d'une heure jusqu'à 19h ou 20h, et ses bougies comptées dans la mauvaise séance. L'heure est maintenant juste toute la soirée.

## [1.183.10] - 2026-12-18

### Ajouté
- Graphique › Alertes : une alerte **déclenchée est supprimée de la liste** dès qu'elle a sonné (le Journal la garde). Case à cocher dans Réglages › Alertes pour remettre l'ancien fonctionnement (elle reste « Déclenchée » et ▶ la relance).
- Réglages › Alertes › **Son des alertes** : une case pour couper ou remettre le son de toutes les alertes.
- Bouton « Supprimer les alertes déclenchées (N) » en bas de la liste.

### Modifié
- Les boutons d'une alerte déclenchée (corbeille, ▶) ne sont plus grisés.

## [1.183.9] - 2026-12-18

### Modifié
- Graphique agrandi seul : le bouton pour revenir aux graphiques devient une **petite icône discrète** dans la barre du haut, juste avant l'icône de disposition (un carré avec une flèche qui rentre dans un coin). Le nombre de graphiques s'affiche au survol.

## [1.183.8] - 2026-12-18

### Ajouté
- Graphique : quand un graphique est agrandi seul dans une disposition à plusieurs (Alt + clic, Alt+Entrée), un bouton **« Revenir aux 2 graphiques »** (ou 3, 4…) apparaît en haut à droite pour revenir à la disposition.

## [1.183.7] - 2026-12-17

### Corrigé
- Graphique › Arborescence des objets : masquer un dossier ou un dessin dans un onglet le masquait aussi dans les autres onglets. Il n'est plus masqué que dans l'onglet (la mise en page) où tu le fais. Enregistrer ou dupliquer l'onglet garde ce qui y est masqué.

### Modifié
- Le nom d'un dossier ou d'un dessin synchronisé reste le même dans toutes les mises en page et tous les onglets (c'est le même dossier, le même dessin).

## [1.183.6] - 2026-12-17

### Ajouté
- Graphique › Arborescence des objets : petit **logo de synchro** à côté du nom, dans le même style que « 4h », quand un dossier est synchronisé avec d'autres mises en page. Logo seul = toutes les mises en page ; logo + nombre = mises en page choisies (leur nom au survol). Les dessins ne l'affichent que si leur synchro diffère de celle de leur dossier.

## [1.183.5] - 2026-12-17

### Ajouté
- Graphique, barre d'un dessin sélectionné : bouton **taille du texte** (icône « Tт » + taille actuelle), juste après le T et avant Configurations, pour les dessins qui ont du texte (et les textes, notes, étiquettes, émojis). Tailles de 10 à 40 ; avec plusieurs dessins sélectionnés, ça change tous ceux qui ont du texte.

## [1.183.4] - 2026-12-17

### Modifié
- Graphique, ligne de tendance **prolongée** (à droite ou à gauche) : le texte suit la ligne prolongée. Aligné à droite, il va au bout de la ligne au bord du graphique ; centré, au milieu de la partie visible. Il reste visible quand les deux points de la ligne sont hors de l'écran.

## [1.183.3] - 2026-12-17

### Modifié
- Graphique, bouton **œil** de la barre de gauche, comme sur TradingView : le menu propose Masquer tous les dessins (pinceau), tous les indicateurs (fx), toutes les positions et ordres (flèches) et Masquer tout (œil seul), chacun avec son petit logo.
- L'œil affiche le logo du **dernier choix**, gardé même après une relance. Un clic dessus masque ou réaffiche ce choix. Quand c'est masqué, le bouton passe en **couleurs inversées** (fond noir en thème clair) avec l'œil barré.

## [1.183.2] - 2026-12-17

### Modifié
- Graphique › Arborescence des objets : **Ctrl+Z / Ctrl+Y** défont et refont aussi les actions sur les dossiers : nouveau dossier ou sous-dossier, renommer, glisser un dossier, visibilité des intervalles, synchronisation, dégrouper, supprimer. Une action = un seul Ctrl+Z, même quand elle change le dossier et ses dessins. Ouvrir ou fermer un dossier ne compte pas.
- Verrouiller / déverrouiller un dessin (arborescence, barre flottante, clic droit) se défait aussi avec Ctrl+Z.

## [1.183.1] - 2026-12-17

### Modifié
- Graphique, fenêtre de paramètres d'un indicateur : chaque changement est **enregistré tout de suite**, sans cliquer sur « D'accord ». Fermer par ×, Échap ou un clic dehors garde tes changements (avant, ils étaient annulés). « Annuler » revient toujours en arrière.

### Corrigé
- Une valeur tapée juste avant Entrée ou × dans les paramètres d'un indicateur pouvait se perdre.

## [1.183.0] - 2026-12-17

### Ajouté
- Graphique › Arborescence des objets : **dossiers dans des dossiers**. Glisse un dossier au milieu d'un autre, ou clic droit › Nouveau sous-dossier. « Sortir du dossier » le remonte d'un niveau.
- Clic droit sur un dossier › **Visibilité des intervalles** (actuel et supérieur, et inférieur, uniquement, tous, ou Personnaliser…). Tous les dessins du dossier la prennent, ceux que tu y ranges ensuite aussi. La règle s'affiche sur le dossier (ex. « ≥ 5m »).
- Rectangle, lignes horizontales et verticales, lignes de tendance et rayons : le **nom suit le texte**. « Premarket » avec le texte « REQH Premarket » devient « REQH Premarket », dans le titre de la fenêtre et dans l'arborescence.

### Modifié
- Un dessin sort d'un dossier quand tu le poses **hors du dossier** : en haut de l'en-tête du dossier, sur une ligne hors dossier ou dans le vide en bas. Plus besoin de la zone « Glisse ici pour sortir d'un groupe ».
- Fenêtre de réglages d'un dessin : chaque changement est **enregistré tout de suite**, sans cliquer sur OK. « Annuler » revient toujours en arrière.

### Corrigé
- Supprimer un dossier (corbeille ou clic droit) laissait ses dessins sur le graphique. Ils sont maintenant retirés, et Ctrl+Z ramène les dessins avec leur dossier.
- L'ordre d'un dessin glissé dans l'arborescence n'était pas gardé.

## [1.182.0] - 2026-12-17

### Ajouté
- Graphique, scripts Pine : un indicateur placé dans un volet peut maintenant dessiner **sur le graphique des prix** (`force_overlay`, comme sur TradingView). Utile pour les cycles de la Quarterly Theory dans le volet du bas et leurs True Opens sur les bougies.

### Corrigé
- Scripts Pine : `max_boxes_count` est bien pris en compte (les cases étaient limitées à 50).

## [1.181.1] - 2026-12-16

### Ajouté
- GitHub : l'installeur **Inner Circle Trader Setup.exe** est refait à chaque version, comme l'exe portable (il datait de la v1.2). Il s'installe dans le dossier de ton choix, avec des raccourcis dans le menu Démarrer et sur le Bureau. Ton exe portable et son bouton de mise à jour ne changent pas.
- Version installée : le bouton de mise à jour ne remplace pas l'app. Il t'envoie vers GitHub pour lancer le nouvel installeur, qui remplace l'ancienne version sans toucher à tes données.

## [1.181.0] - 2026-12-16

### Ajouté
- **Rappel de clôture TopstepX** (Paramètres › Profil) : 10 min avant 16h10 New York, l'app te rappelle de fermer tes positions avec un bandeau, un son et une notification Windows. Il arrive aussi sur ton téléphone ou dans Discord si tu coches « le rappel de clôture TopstepX » dans les alertes.
  - Les jours de clôture anticipée, l'heure limite avance (13h00 la veille de Noël, le 24 décembre), et il n'y a pas de rappel les jours de marché fermé.
  - Activé sur l'app Windows seulement : coupé par défaut sur la version Mac.

### Corrigé
- La checklist **Neal v2** n'apparaissait que si tu avais déjà une checklist nommée « Neal ». Elle est maintenant ajoutée sur l'app Windows et affichée.

## [1.180.0] - 2026-12-16

### Ajouté
- Checklist › Avant le trade › Modifier la checklist : type de point **Choix multiple**. Plusieurs réponses se cochent (ex. 1st p.FVG, FVG, IFVG), et le point compte dès qu'au moins une est cochée.
- **Checklist Neal v2**, reprise de ta page Notion : Routine du matin, Checklist et Règles, avec le calcul du risque. Elle est ajoutée et affichée toute seule, à côté de « Neal ». Le biais daily de ton check-in du matin y est repris. Bouton « Ajouter le modèle Neal v2 » dans l'éditeur.

### Corrigé
- Windows : la fenêtre du pare-feu « Autoriser Electron sur les réseaux publics et privés ? » revenait après chaque mise à jour. L'app se lance maintenant toujours depuis le même dossier : clique **Autoriser** une dernière fois, Windows ne redemandera plus.

## [1.179.0] - 2026-12-16

### Ajouté
- Paramètres › Profil › **Alertes sur le téléphone et Discord** : l'appli ntfy **et** un salon Discord à la fois. Chaque alerte part vers les deux. Choisis « ntfy » ou « Un salon Discord » dans « Ajouter ou modifier » pour ajouter l'autre sans perdre le premier, et oublie-les séparément.
- Discord : un emoji par type d'alerte (📈 graphique, 📅 news rouge à venir, 🚨 news rouge FinancialJuice, ⏰ killzone, ✅ test). Le texte complet reste dans le message, pour que la notification du téléphone l'affiche en entier.

### Corrigé
- Discord : un astérisque, un tiret ou un « # » dans une news ou dans le message d'une alerte ne déforme plus le texte (gras, liste, titre). Les mentions (@everyone…) ne préviennent jamais personne.
- Le dernier envoi indique quelle destination a reçu l'alerte et laquelle a échoué (ex. « reçu par ntfy · Discord : échec, HTTP 404 »).

## [1.178.0] - 2026-12-16

### Ajouté
- Checklist › Avant le trade : **checklist modifiable et enregistrée**, et plusieurs checklists (une par modèle). Sections et points à ajouter, renommer, réordonner, supprimer ; point bloquant, case ou choix ; section gardée pour la journée ; calcul du risque ; export / import.
- FinancialJuice : **alerte des news rouges** (Trump, Iran, NVIDIA…), sans les chiffres économiques, avec bandeau, son et volume réglables, notification Windows, téléphone et mots à ignorer.
- Marché : quand Forex Factory bloque la lecture (vérification anti-robot), **prix, scanners et graphiques lus chez TradingView**.

### Corrigé
- Synchro des prop firms : la page Topstep ne demande que Topstep, et **+ Ajouter un nouveau compte** demande quelle prop firm synchroniser, au lieu d'ouvrir les 5 fenêtres de connexion. Bouton « Arrêter après celle-ci ».
- Stats TopstepX : les **challenges à 50 $** (départ 0 $, MLL −200 $) finis sous leur MLL passaient pour « challenge réussi » : ils sont **cramés**. Seul celui à +502,08 $ est réussi. Un compte archivé fini sur sa MLL est cramé, funded compris.
- Journal de Neal : une fiche **Open Range** (7:00 → 7:40 New York) pouvait prendre le trade de l'Open Range 2 (fenêtre 9:30 → 10:00), et une fiche Long un trade Short : le 16/12, l'Open Range Long 4,26 R était relié au short de 9:36 (MFE de 23,09 R). Si la MAE / MFE ne peut plus être calculée, elle est vidée.
- Marché : la fenêtre de vérification de Forex Factory ne touche plus à la page pendant que Cloudflare vérifie.

## [1.177.1] - 2026-12-16

### Corrigé
- Journal de Neal (Review) : **MAE (R) et MFE (R) faux pendant la semaine du rollover** (14 au 16/12 : un MFE de 8,78 R sur un short MNQ dont tout le mouvement faisait 4,12 R). La synchro lisait les bougies du produit en continu « /MNQ », qui mêle celles de deux contrats pendant le rollover : le plus bas du trade venait de MNQZ26, environ 280 points sous MNQH27.
  - Les bougies viennent maintenant du **contrat exact du trade** (MNQH27). Elles sont refusées si ton prix d'entrée ou de sortie n'y a pas coté.
  - Les valeurs déjà écrites dans Notion avec ces mauvaises bougies sont **corrigées toutes seules**, sauf si tu les as changées à la main.
  - **Détail du calcul** dans la fiche du setup, pour le vérifier : 1 R et sa source, plus haut et plus bas pendant le trade, formules. Un MFE plus grand que le RR Parfait est signalé.

## [1.177.0] - 2026-12-16

### Corrigé
- Graphique, **dessins posés à l'aimant : la bonne bougie dans chaque unité de temps**. Un point posé sur le haut d'une mèche en 15 min se met, en 1 min, sur la bougie de 1 min qui a fait ce haut (avant : sur la 1re minute du quart d'heure, donc décalé). En 1 h, il se met sur la bougie de 1 h dont c'est le haut, le bas, l'ouverture ou la clôture. Vaut aussi pour les anciens dessins.

### Ajouté
- Graphique, **position longue / courte vers le ticket** (panneau Trading ouvert, clic sur la position) : le ticket prend la quantité de l'outil (ex. 0,4 contrat) et chaque sortie partielle devient un niveau du ticket avec ses contrats (ex. 0,3 au 2R, 0,1 à l'objectif).
- Ticket du compte démo : case **Stop au prix d'entrée après le 1er niveau** dès qu'il y a 2 niveaux, cochée d'office si la position longue / courte a cette option.

## [1.176.1] - 2026-12-16

### Corrigé
- Graphique, **point tenu au clic + flèches du clavier** : le point garde le prix où l'aimant l'a posé. Le 0 % d'un Fibonacci sur le haut d'une mèche reste sur le haut de la mèche quand tu l'étends à droite avec →. Depuis la v1.176.0, chaque appui le reposait sur l'O / H / L / C de la nouvelle bougie. ↑ ↓ décalent d'un tick ; dès que la souris bouge, l'aimant reprend la main.

## [1.176.0] - 2026-12-16

### Modifié
- Graphique et Backtesteur : **aimant réglé comme TradingView**, après des tests dans TradingView.
  - Un point posé ou glissé se pose sur l'O / H / L / C de la bougie sous la souris, le plus proche de la souris. Le point suit la souris, même attrapé à côté de son centre.
  - **Aimant faible** : accroche à moins de **50 px** (avant 20 px ; 14 px dans le Backtesteur). Aimant fort : toujours.
  - Un **dessin déplacé en entier** suit la souris **sans aimant**, comme sur TradingView. Fin des règles des v1.170.0 et v1.170.1 (dessin ou point glissé sur le côté qui gardait son niveau).
  - Pas d'aimant à droite de la dernière bougie (zone future).
  - Le bouton aimant et **Alt+M** rallument le **dernier mode choisi** (faible, fort ou personnalisé) au lieu de l'aimant faible.

## [1.175.0] - 2026-12-16

### Ajouté
- Graphique, **volets** comme sur TradingView : boutons en haut à droite au survol pour monter, descendre, supprimer, **réduire / restaurer** (Ctrl + double clic) et **maximiser / restaurer** (double clic) un volet. Le graphique principal se maximise aussi. Ordre et état des volets gardés dans la mise en page.
- Œil › **Masquer les ordres et positions** (lignes et étiquettes du compte démo). « Tout masquer / afficher » les compte aussi.
- Cadenas › **Verrouiller les indicateurs** (pas de retrait, de déplacement ni de redimensionnement de leurs volets) et **Verrouiller tout**. Les verrous sont gardés après relance.

### Modifié
- Barre de gauche : les **canaux et fourches** sont rangés sous **Lignes de tendance** (sections Lignes, Canaux, Fourches), comme sur TradingView. L'icône du groupe est la ligne de tendance. L'icône d'un groupe ne change plus avec la barre de favoris ni les raccourcis, seulement quand tu choisis un outil dans son menu.

## [1.174.0] - 2026-12-16

### Ajouté
- Checklist › Avant le trade › **Le risque** : le **%** de la marge se change (10 % par défaut). Choisis aussi le **compte** : son solde et son plancher MLL viennent de TopstepX et sont relus à chaque synchro, donc le risque max suit ton drawdown en cours.
- « **Le plus serré de mes comptes actifs** » prend le compte qui a la plus petite marge, pratique avec le Trade copier. « Saisie manuelle » reste possible.
- Le risque par trade proposé dans le check-in du matin fait le même calcul.

## [1.173.1] - 2026-12-16

### Corrigé
- Graphique, paramètres d'un script Pine : un réglage de date (`input.time`, par exemple « Date de début des stats ») s'affiche en **date et heure de New York** (jj/mm/aaaa hh:mm) avec un calendrier, au lieu d'un long nombre. Les dates déjà choisies sont gardées.

## [1.173.0] - 2026-12-16

### Ajouté
- Checklist › Avant la session, **ton biais** : le « Pourquoi » s'écrit sur plusieurs lignes, avec tes **captures** (Ctrl+V, glisser-déposer ou « + Image », 12 au plus). Un clic sur une capture l'agrandit.
- **Ta cible** : **REQH** et **REQL** dans les cibles (et « REQH / REQL » dans les niveaux tracés), et le choix **NQ** ou **ES** pour la cible. Le résumé affiche par exemple « REQH sur NQ ».
- **What to focus on ?** : à la fin du check-in, ton analyse part dans ta page Notion « What to focus on ? ». Elle y forme un bloc dépliant daté : biais, pourquoi, cible et actif, IRL, niveaux, killzone, avis et captures. Tu peux ainsi suivre tes attentes jour après jour, aussi dans Review. Si tu modifies tes réponses, le bloc est remplacé. Tu peux couper l'envoi dans les réglages du check-in.

## [1.172.0] - 2026-12-16

### Ajouté
- Alertes du graphique : **type de son et volume** pour chaque alerte (fenêtre Créer / Modifier l'alerte). Huit sons au choix : Bip-bip (celui d'avant), Ding, Carillon, Cloche, Réveil, Sirène, Caisse et Note douce. Volume de 0 à 100 %, et **▶** pour écouter.
- Une nouvelle alerte reprend le dernier son et le dernier volume choisis. Les alertes déjà créées gardent le Bip-bip à 50 %, comme avant.
- Quand le son de l'alerte est coché, la notification Windows est muette : un seul son, celui que tu as choisi.

## [1.171.1] - 2026-12-16

### Corrigé
- Dessins : **un modèle garde la synchronisation du dessin**. « Enregistrer le modèle sous… », « Remplacer un modèle » et « Utiliser comme style par défaut » prennent la synchro affichée dans l'onglet Synchronisation, même réglée par le clic droit (« Synchroniser dans des mises en page choisies » et les mises en page cochées comprises). Avant, le modèle gardait une ancienne synchro, ou aucune.
- Appliquer un modèle à un dessin lui pose aussi sa synchro (avant : le style seulement). Avec « mises en page choisies », la mise en page affichée reste dans la liste, pour que le dessin ne disparaisse pas.

## [1.171.0] - 2026-12-16

### Ajouté
- Graphique (app Windows / Mac) : **les bougies terminées de TopstepX sont gardées sur ton PC**. À l'ouverture d'un graphique, l'app ne redemande plus à TopstepX que la fin (les dernières minutes) et les périodes jamais lues. Ce sont toujours leurs bougies, rien d'autre.
- **Plus rapide :** un graphique 1 min avec « 1 an » d'historique faisait une trentaine de demandes à TopstepX (≈ 35 Mo) à chaque ouverture, soit 4 à 8 secondes. Il n'en fait plus qu'une, celle de la fin. Le défilement vers le passé et le replay sur des jours déjà vus sont aussi instantanés.
- Le cache prend 150 Mo au plus, dans le dossier de l'app : les morceaux les moins utilisés partent d'eux-mêmes, et il n'entre pas dans les sauvegardes du jour. **Panneau Détails › Cache sur ce PC** : sa taille et **Vider**.

## [1.170.2] - 2026-12-16
### Corrigé
- Scripts Pine : le texte d'une étiquette ne coupe plus que la ligne qui le porte. Les autres lignes qui passent derrière (quadrants, octants, niveaux d'autres gaps) restent entières : plus de rectangle vide qui faisait comme un fond derrière le texte (RTH ORG, NWOG / NDOG…).

## [1.170.1] - 2026-12-16

### Corrigé
- Graphique : **glisser un point d'ancrage avec l'aimant** (le rond bleu d'un Fibonacci, d'une ligne…) garde son prix, là où l'aimant l'avait posé. Glissé sur le côté, le haut de la mèche à 28 550,75 reste à 28 550,75, même si la main monte ou descend un peu (moins de 20 px). Avant, il prenait le prix du curseur (28 487,50). Monté ou descendu, il se pose sur l'OHLC de l'aimant.
- Le point tenu suit la main, pas le curseur : cliquer à côté du centre du rond ne le fait plus sauter, avec ou sans aimant.
- Graphique TopstepX en **semaine** ou en **mois** : plus de « Données indisponibles · History v2 : code 1 ». TopstepX répond « code 1 » quand il n'a rien sur la période (avant le début de son historique, octobre 2025) : c'est maintenant « rien », plus une erreur. Avant, un défilement vers la gauche marquait la semaine et le mois comme refusés pour toujours.
- Unités que TopstepX ne sert pas (10 s, 10 min, 45 min, 2 h, 3 h, 6 h, 8 h, 12 h) : TopstepX renvoyait des bougies d'1 minute sans prévenir. L'app ne les lui demande plus et les recalcule (45 min à partir de 15 min, 2 h à partir d'1 h…). Seules les unités qu'il sert vraiment sont demandées : 1, 5, 15, 30 s ; 1, 2, 3, 5, 15, 30 min ; 1 h ; 4 h ; jour ; semaine ; mois.

## [1.170.0] - 2026-12-15

### Corrigé
- Graphique : **déplacer un dessin avec l'aimant** garde le niveau tenu au clic. Glissé sur le côté, un Fibonacci attrapé par son niveau à 52 444 reste à 52 444, même si la main monte ou descend un peu (moins de 20 px). Avant, il suivait la main et finissait à 52 414.
- Monté ou descendu, le niveau tenu se pose pile sur le plus haut, le plus bas, l'ouverture ou la clôture choisis par l'aimant (un niveau 0,618 compris). Sans l'aimant, ou Cmd / Ctrl maintenu pendant le geste, le déplacement reste libre. Les textes, notes, émojis, images et tracés au pinceau se déplacent toujours librement.

## [1.169.0] - 2026-12-15

### Changé
- Un symbole TopstepX ne lit plus que **TopstepX** : la série de leur graphique, sur tout l'historique qu'ils gardent (environ 14 mois). Tes fichiers de bougies (data_csv, synchro, Databento) ne sont plus jamais mêlés à un graphique TopstepX, même recalés. Si TopstepX refuse une demande, l'app affiche l'erreur et réessaie, sans rien mettre à la place.
- Replay : bougies de TopstepX quand le replay (ou la session) commence dans leur historique ; plus ancien, tout le replay vient de tes fichiers. Une seule source par replay.

## [1.168.0] - 2026-12-15

### Corrigé
- Graphique TopstepX : les bougies sont maintenant **celles du graphique de TopstepX** (même série, même contrat à chaque instant, bascule au même moment). L'app lisait les contrats un par un et passait trop tôt au contrat suivant : le jeudi 10 et le vendredi 11 décembre, elle montrait NQH27 (≈ 280 points plus haut, peu échangé) alors que TopstepX montrait NQZ26 jusqu'au dimanche 18:00. D'où les marches d'escalier et les bougies différentes de TopstepX.
- Historique plus ancien (tes fichiers de bougies) **recalé sur TopstepX** au raccord : plus de marche entre les deux (sur le NQ, tes fichiers étaient 284,5 points en dessous du graphique de TopstepX). TopstepX sert maintenant environ 2 mois d'historique en 1 min, 10 mois en 5 min et 400 jours au-delà.
- Plus de bougie fantôme le samedi matin (impression hors séance de TopstepX, volume 3 à 6, que leur graphique n'affiche pas).
- Rollover : l'app ne passe plus au contrat suivant avant la date du CME, même si la liste de TopstepX y est déjà (libellé, trait du roll, décalage des dessins).
- Synchro du soir (Backtesteur, replay) : même série que le graphique de TopstepX ; les 21 derniers jours sont retéléchargés une fois.

## [1.167.0] - 2026-12-15

### Ajouté
- Graphique › type de graphique : **Bougies de volume** (largeur selon le volume), **Barres HLC**, **Profil de volume de séance** (un profil par séance avec POC et zone de valeur), **Kagi** et **Point et figure**, comme sur TopstepX.

### Changé
- Le menu des types de graphique est rangé en groupes séparés comme celui de TopstepX ; en bas, seulement les réglages du type affiché (brique Renko, retournement Kagi, case du point et figure, lignes du profil…).

## [1.166.0] - 2026-12-15

### Ajouté
- Graphique › Indicateurs : **VPFR** (profil de volume sur une plage fixe) : à l'ajout, clic sur la bougie de début puis sur celle de fin ; POC, VAH et VAL prolongés à droite avec leur prix ; début et fin en date et heure de New York dans les réglages.
- Script Pine `pine/value-area-jour-hier-semaine-mois.pine` : POC, VAH et VAL du jour, d'hier, de la semaine et du mois (précédents en option), pour TradingView et pour l'app.

## [1.165.0] - 2026-12-14

### Corrigé
- Compte démo : un **stop ou un TP part dès que le prix touche la ligne**, mèches comprises (le plus haut / plus bas des bougies du direct depuis le passage précédent), même si le prix est reparti entre deux relectures.
- Graphique TopstepX au rollover : **plus de saut de prix** entre l'historique (ancien contrat) et le direct (nouveau contrat). L'historique est relu quand TopstepX change de contrat ou quand le direct saute de contrat près d'un rollover ; avec le produit en continu (/NQ, /ES), l'app garde la série du contrat affiché (d'après son niveau de prix) pour l'historique comme pour le direct.

## [1.164.0] - 2026-12-14

### Changé
- Positions longue / courte : comme TradingView, le trade démarre à la **bougie qui touche le prix d'entrée** (ou le franchit en gap), plus au bord gauche de l'outil. Avant, pas de zone foncée ni de ligne pointillée (« Entrée pas encore atteinte ») ; ensuite elles partent de cette bougie jusqu'au prix actuel ou à la sortie.

## [1.163.0] - 2026-12-14

### Ajouté
- Rollover : la fenêtre de décalage des dessins montre le **plus haut, le plus bas et la clôture** de la dernière séance avant la bascule (ex. Friday High) sur les deux contrats, avec leur écart et un bouton **Utiliser**.
- Rollover : **clic droit** sur un graphique TopstepX : « Décaler mes dessins de l'écart NQZ26 → NQH27… » (si « Plus tard » a été choisi), puis « Annuler le décalage du rollover », pendant 3 semaines.

## [1.162.0] - 2026-12-14

### Changé
- Graphique (symboles TradingView) : le bouton SET devient **LTP / SET**, qui ouvre le menu **Clôture journalière** comme sur TradingView : « Prix de règlement (SET) » ou « Dernier cours négocié (LTP) ». **LTP par défaut**, y compris si SET avait été choisi par défaut avant ; Réglages › Symbole : liste « Clôture journalière ».

## [1.161.0] - 2026-12-11

### Ajouté
- Calendrier : clic sur une news rouge ou orange = son détail, avec la **réaction du NQ** aux 12 dernières publications (amplitude et sens 5 / 15 / 30 min après, bougies 1 min de TopstepX) ; « Compléter l'historique » lit 6 mois de news passées sur Forex Factory.
- Journal : colonnes **MAE / MFE** (points, bougies TopstepX du contrat du trade) et leurs moyennes ; Performance › Contexte : entrée à 15 min ou moins d'une news rouge, ou plus loin.
- Comptes : panneau **Payout** des comptes Topstep financés (règles de Topstep lues le 11/12/2026) et « Où en sont tes comptes financés » en haut de la page Payouts.
- Backtesteur › Analytique : tableau **Par setup** (trades, win rate, R moyen, P&L de chaque tag).

### Corrigé
- Journal › Voir : les trades NQ / ES (Symbol ENQ / EP de TopstepX) ouvrent bien le graphique NQ / ES.

## [1.160.0] — 2026-12-11
### Corrigé
- Graphique (app Windows / Mac) : pendant un rollover, quand TopstepX ne sert pas le contrat en cours et que l'app se rabat sur le produit en continu (/ES, /NQ), les bougies de **deux contrats mêlés** (deux séries entrelacées à ≈ 60 pts d'écart sur l'ES) sont maintenant séparées : l'app garde, séance par séance, le contrat le plus échangé. Un vrai saut de prix (news, réouverture) n'est jamais retiré. Relance l'app pour recharger les graphiques déjà ouverts.

## [1.159.0] - 2026-12-11

### Ajouté
- Compte démo : **TP / SL automatiques** en ticks par sous-jacent (NQ et MNQ ensemble), posés sur chaque entrée sans TP / SL, jamais sur un ordre qui réduit (ticket › Réglages avancés).
- Compte démo : raccourcis **Maj+B** / **Maj+S** (acheter / vendre au marché, quantité du ticket), **Maj+R** (réduire de moitié), **Ctrl+Maj+C** (fermer la position du graphique).
- Graphique : compte à rebours de la **prochaine news rouge** à gauche de l'heure, en rouge les 5 dernières minutes (heure du replay en replay).
- Journal : bouton **Voir** sur chaque trade, qui ouvre le graphique de l'actif à l'heure du trade (1 min, 5 min au-delà de 2 h).

## [1.158.0] — 2026-12-11
### Ajouté
- **Roll et échéance des contrats d'indices dans le Calendrier éco** : « Roll ES / NQ → H27 (date du CME) » le lundi de la semaine d'échéance, et « Échéance ES / NQ Z26 · quadruple witching » le 3e vendredi à 9:30 New York (la veille si ce vendredi est férié, comme le 19 juin 2026). Point violet, toujours affiché, calculé pour chaque trimestre.
- **Traits violets sur les graphiques d'indices** (NQ, ES, YM, RTY, leurs micros et contrats) : l'échéance, et le roll à l'heure réelle de la bascule (celle de TopstepX quand l'app la connaît).
- **Compte démo › Ajouts à une position** (roue dentée du compte) : les contrats ajoutés à une position rejoignent son TP / SL (short 15 + 2 = TP / SL à 17), activé par défaut. Décoché, chaque ajout garde ses propres TP / SL, comme avant.
### Corrigé
- **Micros (MNQ, MES…) en contrats entiers** : 0,1 MNQ n'existe pas. Ticket du compte démo, barre Acheter / Vendre et position longue / courte (risque en contrats, paliers) n'acceptent plus de décimales : la virgule est refusée, une quantité calculée au risque est arrondie à l'entier inférieur (au moins 1). Les minis (NQ, ES) gardent les dixièmes (0,1 NQ = 1 MNQ).
- **Réduire une position démo** : acheter 2 sur un short de 15 renvoyait « Le take profit d'un achat doit être au-dessus de l'entrée » (les TP / SL du ticket étaient ceux du short). Un ordre de sens inverse, pas plus gros que la position, la réduit maintenant sans TP / SL à lui, et les TP / SL de la position passent à la nouvelle taille (13) ; avec des TP / SL séparés, la dernière paire posée est réduite d'abord.

## [1.157.0] — 2026-12-10
### Corrigé
- **Rollover : l'app suit TopstepX.** L'app est passée sur `NQH27` et `ESH27` dès le mercredi 9 décembre à 18:00, alors que TopstepX est encore sur `NQZ26` et `ESZ26`. Elle suivait une ancienne règle du CME (le jeudi 8 jours avant l'échéance). Résultat : des bougies de mars encore peu échangées, avec des trous, et des micros `MNQH27` / `MESH27` refusés par TopstepX qui montraient en fait les prix de décembre.
  - L'app lit maintenant la **liste des contrats de TopstepX** à chaque nouvelle séance et passe au contrat suivant en même temps que lui : tant que TopstepX est sur `NQZ26`, elle reste sur `NQZ26`.
  - Sans cette liste (web, TopstepX pas connecté), le calendrier prend la date du CME d'aujourd'hui : le **lundi** de la semaine d'échéance (lundi 14 décembre 2026, séance ouverte le dimanche 13 à 18:00). Nikkei : le lundi avant le 2e vendredi.
  - Panneau Détails : la ligne **TopstepX** dit le contrat actif lu dans sa liste ; la bascule affiche « en attente de TopstepX » si la date du CME est passée et que TopstepX n'a pas encore basculé.
- **Dessins décalés trop tôt** : si tes dessins ont été décalés vers `NQH27` le 9 décembre, l'app propose une fois de les remettre aux prix de `NQZ26` (aussi dans le panneau Détails › Dessins). Le jour de la vraie bascule, elle repropose le décalage, sans jamais décaler deux fois.
- **Écart entre les deux contrats** mesuré sur les dernières minutes où ils s'échangeaient avant la bascule, même avec un week-end entre les deux (bascule du dimanche soir).

## [1.156.2] — 2026-12-09
### Modifié
- **Copie de secours : chaque dessin reste dans sa mise en page.** Les copies sur `NQZ2026` gardent la synchronisation de leur dessin de NQ (ce graphique, la mise en page, des mises en page choisies ou partout). Tes tracés faits dans la mise en page « Prévisions » n'apparaissent sur `NQZ2026` que dans « Prévisions », plus dans « QMS NQ HTF » ni ailleurs. Avant, toutes les copies apparaissaient dans toutes les mises en page.
  - Les copies déjà faites sont remises toutes seules dans la mise en page de leur dessin, dossiers de l'arborescence compris. Si tu as supprimé un dessin depuis, sa copie reste visible partout.
  - Panneau Détails d'un contrat : la ligne **Copie de secours** dit combien de dessins sont dans la mise en page ouverte.

## [1.156.1] — 2026-12-09
### Ajouté
- **Copie de secours aussi depuis NQ1! (TradingView)** : le continu TradingView partage les dessins de NQ, la copie de secours y est donc proposée elle aussi, au clic droit › **Copie de secours des dessins** et dans le panneau Détails (icône ⓘ, Alt+D) › Contrat › **Copie de secours**. Même chose pour ES1!, MNQ1!… Les autres symboles TradingView (actions, indices) ne sont pas concernés.

## [1.156.0] — 2026-12-09
### Corrigé
- **Molette avec un indicateur dans un volet (CVD Div, RSI…).** Dès qu'un indicateur était affiché dans un volet sous le graphique, la molette ne zoomait plus, et les plages de dates de la barre du bas (1J, 5J…) comme les autres commandes qui recadrent la vue (Aller à, clic sur une news…) restaient sans effet ; un double-clic n'importe où sur le graphique remettait aussi l'échelle de prix en automatique. Tout remarche. En plus, la molette sur l'échelle de prix d'un volet zoome les prix de ce volet seulement ; double-clic sur l'échelle pour revenir en automatique.
### Modifié
- **SET coupé et B-ADJ activé par défaut** sur les symboles TradingView (`NQ1!`, `ES1!`…), et de nouveau à chaque changement de symbole ou d'unité de temps (en daily compris). Ces deux réglages par défaut se changent dans les réglages du graphique (roue dentée) › Symbole › TradingView. Les boutons SET et B-ADJ de la barre du bas ne valent que pour le graphique en cours, jusqu'au prochain changement de symbole ou d'unité ; les choix faits graphique par graphique avant cette version ne sont pas repris. Les contrats (`NQZ2026`…) restent sans B-ADJ.
- **Positions longue / courte avec sorties partielles : le montant au-dessus de l'objectif tient compte des paliers.** C'est le solde si les paliers puis l'objectif sont atteints (le « Total » du détail des gains), et plus celui de toute la position à l'objectif. Exemple : 0,3 contrat, 0,1 sorti à 1R puis 0,1 à 2R, objectif à 4,05R : 50 578,00 au lieu de 50 996,00. Sans paliers, rien ne change.
### Ajouté
- **Copie de secours des dessins au clic droit** : clic droit sur le graphique de NQ (ou ES…) › **Copie de secours des dessins** › « Copier mes dessins sur NQZ2026 » (puis « Mettre à jour la copie »), et « Ouvrir NQZ2026 » pour aller la voir. Elle reste aussi dans le panneau Détails (icône ⓘ en bas de la barre de droite, Alt+D) › Contrat › Copie de secours.
- Documentation : molette et volets, SET / B-ADJ, montant des positions avec paliers, où trouver la copie de secours (Graphique, Contrats et rollover, questions fréquentes).

## [1.155.0] — 2026-12-09
### Ajouté
- **Contrats au format TradingView dans l'app** : `NQZ2026`, `NQH2027`, `ESZ2026`, `MNQZ2026`… (recherche de symbole › nouvelle catégorie **Contrats**, ou tape le ticker, ou le code TopstepX `NQH27`). Pour chaque contrat trimestriel (NQ, ES, YM, RTY, leurs micros, devises, taux) : le précédent, celui en cours et le suivant, plus tous ceux qui ont des dessins. Tick, valeur du point et nom repris de TopstepX ; dessins propres à chaque contrat (le micro avec son mini). Bougies TradingView, ou TopstepX pour ce contrat seulement si TradingView ne les donne pas (contrat échu, TradingView non connecté).
- **Copie de secours des dessins sur le contrat.** Tes dessins de NQ (et MNQ) sont copiés tels quels, aux prix du contrat, sur `NQZ2026` : ton analyse reste consultable à ses prix d'origine après le rollover, même une fois les dessins de NQ décalés.
  - **Toute seule à la bascule**, à la première ouverture de l'actif après celle-ci et avant la proposition de décalage : seulement les dessins d'avant la bascule ; s'ils avaient déjà été décalés par la v1.152, la copie les remet aux prix de l'ancien contrat. Un message le confirme, et la fenêtre de décalage le rappelle.
  - **À la main** : panneau Détails › Contrat › **Copie de secours** › « Copier mes dessins sur NQZ2026 », puis « Mettre à jour ». Les dessins tracés directement sur le contrat ne sont jamais remplacés.
  - Copies visibles dans tous les onglets, groupes de l'arborescence compris.
- **Positions longue / courte : choix d'affichage avec des sorties partielles** (Style › Sorties partielles).
  - **R:R au milieu** : celui de l'objectif pour toute la position (par défaut : 4,05 au lieu du R:R moyen 2,35 de l'exemple), le R:R moyen des paliers, ou les deux. Le montant au-dessus de l'objectif suit le même choix.
  - **Étiquettes des paliers** à droite, contre le bord de la position (par défaut), à droite dehors, à gauche ou masquées ; avec le **gain du palier en $** (« 2R · −0,1 (33,33 %) · +164,00 $ ») et une coche ✓ quand il est atteint.
### Modifié
- Fenêtre de décalage au rollover : seuls les dessins d'avant la bascule sont proposés (ceux tracés après sont déjà aux prix du nouveau contrat).
- Documentation : contrats et copie de secours (Contrats et rollover, Graphique), positions longue / courte, questions fréquentes.
### Corrigé
- Panneau Détails d'un symbole TradingView : la ligne Source indiquait « Fichier CSV importé ».
- Recherche de symbole : les codes longs (ex. `MNQZ2026`) ne passent plus à la ligne.

## [1.154.0] — 2026-12-09
### Corrigé
- **Échelle de prix : le zoom tient quand tu déplaces le graphique.** Avec un indicateur posé sur les prix (Bandes VWAP, moyennes…), un zoom sur l'échelle de prix revenait en « auto » dès qu'on glissait le graphique au clic gauche, et la molette sur l'échelle ne zoomait presque plus : l'échelle se recalculait pour englober toutes les lignes de l'indicateur. Les lignes des indicateurs, des symboles comparés et des zones HLC suivent maintenant l'échelle réglée à la main. Double-clic sur l'échelle (ou bouton « auto ») pour revenir en automatique.
### Ajouté
- **Unités de temps personnalisées dans le menu.** Une unité ajoutée avec « Personnalisé » (ex. `600T`, `7`, `90`) apparaît dans son groupe du menu des unités (Ticks, Secondes, Minutes, Heures, Jours), à sa place. **Étoile** pour la mettre dans la barre du haut ou l'en retirer, **poubelle** (deux clics) pour la supprimer. Les unités proposées d'office ne se suppriment pas. Les favorites personnalisées déjà ajoutées y sont reprises.
- **Bandes VWAP : plus de réglages, style de Dunk par défaut.**
  - Jusqu'à **5 bandes**, chacune avec son multiplicateur et son côté (les deux, au-dessus, en dessous) ; calcul en écarts-types ou en pourcentage du VWAP ; source réglable (hlc3 par défaut).
  - **Fonds** réglables bande par bande (Style › Remplissages) : couleur et transparence du fond entre une bande et la ligne juste avant elle.
  - Réglages par défaut mesurés sur le graphique de Dunk : 1 et 2 écarts-types au-dessus du VWAP (jaune pointillé, rose clair), 1 / 1,5 / 2,2 / 2,9 en dessous (gris, violet, lavande pointillé), fond violet de 1,5 à 2,9 plus marqué de 2,2 à 2,9, VWAP en ligne fine rose pâle. L'indicateur déjà sur ton graphique passe à ces réglages (couleur du VWAP gardée si tu l'avais changée).
  - La légende affiche l'ancrage et les multiplicateurs (« Bandes VWAP Séance 1 1.5 2 2.2 2.9 »).
### Modifié
- **News sur le graphique : plus de pastilles « mer. 14:00 › » par défaut.** Les bulles « US » restent au pied de chaque trait (choix Bulles / Les deux), news à venir comprises, avec l'heure et le nom des news au survol ; la bulle d'info s'affiche maintenant en entier, sans être coupée au bord droit. Les pastilles des prochaines news en bas à droite deviennent une case à part, décochée : Réglages › Événements › « Pastilles des prochaines news ».
- Documentation : unités personnalisées, Bandes VWAP, news sur le graphique (bulles, traits, pastilles), questions fréquentes.

## [1.153.0] — 2026-12-09
### Ajouté
- **News sur le graphique : bulles, traits, les deux ou rien (page Graphique).** Un seul choix en quatre boutons :
  - **Bulles** : un rond « US » en bas du graphique à l'heure de chaque news, comme sur TradingView (rouge = impact fort, orange = moyen, le nombre de news si plusieurs à la même heure) ; détails au survol, et une pastille par jour pour les news à venir.
  - **Traits** : la ligne verticale pointillée à l'heure de la news (réglage « Visibilité des traits… » par unité de temps, comme avant).
  - **Les deux**, ou **Rien** pour enlever toutes les news du graphique.
  - Le choix se fait dans le panneau Actualités (à droite), dans Réglages › Événements, ou au clic droit sur le graphique › News sur le graphique. Il vaut pour tous les graphiques.

## [1.152.0] — 2026-12-09
### Ajouté
- **Tes dessins au rollover (page Graphique).** Les dessins sont rangés par actif (NQ et MNQ ensemble, ES et MES ensemble), pas par contrat : le passage de NQZ26 à NQH27 n'en efface aucun. Mais le nouveau contrat ne cote pas au même prix (souvent 150 à 250 points de plus sur le NQ, 40 à 60 sur l'ES) : un niveau tracé sur l'ancien contrat n'est plus au même endroit du marché.
  - À la bascule, la première fois que tu ouvres l'actif, l'app propose de **décaler tes dessins de l'écart** entre les deux contrats, mesuré chez TopstepX sur les minutes où les deux s'échangeaient juste avant la bascule (tu peux le changer).
  - Par défaut, seulement les **niveaux encore en cours** : lignes et rayons horizontaux, dessins prolongés vers la droite. Ou tous les dessins de l'actif.
  - Annuler : Ctrl+Z, ou panneau Détails › Dessins › Annuler. « Plus tard » : le lien « Décaler de l'écart… » reste dans le panneau Détails pendant 3 semaines.
- **Panneau Détails : contrat vraiment servi par TopstepX.** La ligne « Bougies » affiche « ESZ26 seulement ✓ », ou « ⚠ produit en continu /ES » avec la raison si TopstepX a refusé le contrat ; dans ce cas un message s'affiche aussi une fois. Ça dit tout de suite si des bougies de deux contrats peuvent encore se mêler.
### Corrigé
- Panneau Détails : il ne se mettait plus à jour quand on changeait de symbole pendant le chargement des bougies.

## [1.151.0] — 2026-12-09
### Ajouté
- **Graphiques en ticks (page Graphique)**, comme sur TopstepX : une bougie toutes les 100, 500, 1 000, 2 000 ou 5 000 transactions, dans la nouvelle section **Ticks** en haut du menu des unités (étoile pour les mettre dans la barre du haut).
  - Nombre personnalisé : tape par exemple `600T` (ou `600 ticks`) dans le champ « Personnalisé » du menu. Si TopstepX ne sert pas ce nombre tel quel, l'app regroupe des bougies qu'il sert (600 = 6 × 100 ticks), en recomptant depuis le début de chaque séance.
  - En direct, relu chaque seconde comme les autres unités ; plusieurs bougies qui commencent dans la même seconde gardent l'ordre des transactions. Environ un mois d'historique (ce que TopstepX garde en ticks).
  - Contrats TopstepX seulement, dans l'app Windows / Mac. Pas de compte à rebours ni de replay en ticks.
- **Indicateur Bandes VWAP** : VWAP blanc et trois bandes d'écart-type de chaque côté (violettes, la 3e en rose pointillé), fonds violets de plus en plus marqués vers l'extérieur. Ancrage à la séance (18:00 New York), au RTH (9:30), à la semaine ou au mois ; écarts réglables (1, 2 et 3 par défaut).
- **Indicateur CVD Div** : le delta cumulé (CVD) en bougies dans un volet, et ses divergences avec le prix, tracées dans le volet et sur le prix.
  - **DE** (épuisement, trait plein) : le prix fait un nouveau plus bas (plus haut), pas le CVD. **DA** (absorption, pointillés) : le CVD fait un nouveau plus bas (plus haut), pas le prix. ▲ pour les haussières, ▼ pour les baissières.
  - Réglages : DE / DA, taille des pivots (5 bougies de chaque côté), écart entre deux pivots (5 à 60 bougies), remise à zéro du CVD (séance, semaine, jamais), traits sur le prix, couleurs.
  - TopstepX ne dit pas si chaque transaction a été faite à l'achat ou à la vente : le delta est estimé à partir de chaque bougie (son parcours et son volume). Plus les bougies sont petites (ticks, secondes), plus l'estimation est fine.
- Documentation : graphiques en ticks, Bandes VWAP et CVD Div dans la page Graphique et les questions fréquentes.
### Corrigé
- Réglages d'un indicateur › Visibilité : la case **Ticks** est maintenant appliquée.

## [1.150.0] — 2026-12-09
### Corrigé
- **Graphique pendant le rollover : plus de bougies de deux contrats mêlées.** L'app demandait à TopstepX le produit en continu (« /ES », « /NQ »…). Pendant la semaine du rollover, il mélange par moments des bougies du contrat en cours et du suivant : sur l'ES, une deuxième série de bougies apparaissait environ 65 points au-dessus de la vraie. L'app demande maintenant les bougies d'**un seul contrat à la fois**, comme le graphique de TopstepX : ESZ26 jusqu'à la bascule, puis ESH27. Pour tous les contrats TopstepX, pas seulement l'ES.
  - Bascule : indices et devises au jour de roll du CME (le jeudi 8 jours avant l'échéance) ; taux (ZN, ZB…) une semaine avant le mois du contrat ; toujours à l'ouverture de la séance, la veille à 18:00 heure de New York. Le nom du contrat affiché sur le graphique change au même moment.
  - Or, pétrole, agricoles, crypto : contrat actif de TopstepX sur les 7 derniers jours.
  - Historique : un contrat par période sur environ un an (ce que TopstepX garde), puis le produit en continu. À chaque bascule, le prix saute de l'écart entre les deux contrats (prix bruts, comme sur TopstepX).
  - Les 21 derniers jours viennent toujours de TopstepX, contrat par contrat, même si tes fichiers de bougies les contiennent.
  - Si TopstepX refuse un contrat, l'app reprend le produit en continu pour cette période, comme avant.
- **Bougies enregistrées (NQ, ES et leurs micros, Backtesteur et replay)** : à la prochaine synchro des données, les 21 derniers jours sont retirés puis retéléchargés contrat par contrat, une seule fois. Le filtre « Écarter les données douteuses » a maintenant des seuils propres à l'ES : ceux du NQ laissaient passer l'écart entre deux contrats de l'ES.
- MAE / MFE calculés depuis TopstepX dans la Review : mêmes bougies, contrat par contrat.
### Ajouté
- Panneau **Détails** du symbole (page Graphique) : date de la prochaine bascule et lien « Pourquoi ? », qui explique les contrats, le rollover et ce que fait l'app.
- **Documentation de l'application** sur GitHub, dans le dossier `docs` : installation, chaque page de l'app, contrats et rollover, données et sécurité, questions fréquentes. Lien « Documentation de l'app » dans Paramètres › Profil › Application.

## [1.149.1] — 2026-12-08
### Modifié
- Graphique : **plus de bulles des news en bas du graphique** (les ronds « US » et les pastilles des prochaines news comme « mer. 14:00 › »). Le **trait à l'heure de chaque news** reste, et il est maintenant activé par défaut. Pour remettre les bulles : Paramètres du graphique › Événements › « Bulles des news en bas du graphique ».

## [1.149.0] — 2026-12-08
### Modifié
- Calendrier sur téléphone (app Android et petits écrans) : nouvel **agenda du mois** à la place de l'affiche. En haut, une barre qui reste visible avec le mois, ‹ › et « Aujourd'hui », la bande des jours (un point rouge par news à fort impact ; toucher un jour y descend) et les filtres High / Medium / Low / Earnings. En dessous, une carte par jour avec les heures de New York en 24 h, une barre de couleur selon l'impact, les earnings regroupés et le thème de la semaine (« NFP week »…). Toucher un jour ouvre son éditeur, maintenant lisible sur téléphone. L'affiche avec le nom et le logo du profil n'est plus affichée sur téléphone ; sur ordinateur, rien ne change.

## [1.148.0] — 2026-12-08
### Ajouté
- **SMT entre deux actifs dans tes scripts Pine (page Graphique).** `request.security` peut maintenant lire un autre actif que celui du graphique : l'app charge ses bougies depuis le même flux (TopstepX, TradingView ou Forex Factory), à la même unité de temps, et les suit en direct comme en replay. Un indicateur comme « BL Toolkit » trace donc ses SMT NQ ↔ ES sur un seul graphique, au lieu de renvoyer « NaN ».
  - Écris le symbole comme sur TradingView ou comme dans l'app : `ES`, `ESZ26`, `ES1!`, `CME_MINI:ES1!` ou `TopstepX:ESZ26` donnent tous le contrat ES en cours, donc rien à changer au rollover. Même chose pour MES, MNQ, YM, RTY, GC, SI, 6E…
  - `syminfo.root` renvoie la racine du contrat (NQ, MNQ, ES…), aussi sur un graphique TradingView : les scripts qui choisissent l'actif corrélé automatiquement fonctionnent.
  - Jusqu'à 4 autres actifs par script. Pendant le chargement, ou si le symbole est inconnu, la légende de l'indicateur l'indique.

## [1.147.0] — 2026-12-08
### Modifié
- App Android : l'app se concentre sur quatre pages, avec une barre d'onglets en bas : **Calendrier**, **News** (FinancialJuice en plein écran), **Saisonnalité** et **Graphique**. Le menu latéral et les autres pages ne s'affichent plus sur le téléphone.
- Graphique sur téléphone, façon TradingView mobile : barre du haut réduite (symbole, unité de temps, type de graphique, indicateurs, menu ⋯ avec annuler / rétablir, alerte, replay, capture et paramètres) et graphique en plein écran. Un **bouton crayon** en bas à gauche ouvre une barre d'outils de dessin (curseur, tendance, ligne horizontale, rayon, verticale, rectangle, Fibonacci, position longue / courte, texte, pinceau, règle, aimant, annuler, supprimer). Rien ne change sur ordinateur.

## [1.146.1] — 2026-12-08
### Modifié
- Graphique et Backtesteur : quand un outil de dessin est choisi, un **clic droit sur le graphique désélectionne l'outil** (et annule le dessin commencé), comme sur TradingView, au lieu d'ouvrir le menu. Un second clic droit ouvre le menu habituel.

## [1.146.0] — 2026-12-08
### Ajouté
- **Alertes sur ton téléphone.** Dans Paramètres › Profil › Alertes sur le téléphone, choisis l'appli gratuite ntfy (iPhone et Android) ou un salon Discord. Tu reçois alors, même loin du PC (l'app doit rester ouverte) :
  - tes alertes du graphique, avec le prix (case « Téléphone » dans chaque alerte, cochée par défaut) ;
  - les news rouges quelques minutes avant (5 min par défaut, réglable), regroupées quand plusieurs tombent à la même heure ;
  - le début de tes killzones : celles choisies dans la Checklist du matin, sinon toutes, du lundi au vendredi.
  - Bouton « Générer » pour un sujet ntfy difficile à deviner, « Envoyer un test » pour vérifier, « Couper les alertes » à tout moment. Sur l'app Windows / Mac, le sujet ou l'adresse du webhook est chiffré sur ton PC et ne s'affiche plus ensuite.
- **Mode partage d'écran sur la page Graphique.** Le bouton « Partage d'écran » de la barre du bas (ou Alt+Maj+H) masque ton solde, ton P&L, tes positions et tes ordres : barre du compte du replay, panneaux Ordre, Trading et Paper Trading, lignes et étiquettes des positions et des ordres, marques d'exécution. Pratique pour un live, une vidéo ou une capture. Il reste actif au redémarrage ; un clic ou Alt+Maj+H pour tout réafficher.

## [1.145.0] — 2026-12-08
### Ajouté
- **Règles de prop firm en un clic dans le replay.** Dans « Créer une session » (onglet Prop firm) et dans la fenêtre Replay de la page Graphique, choisis un modèle : Topstep (Trading Combine, Static Combine), Apex (évaluation fin de journée ou intraday), MFFU (Rapid, Pro, Builder), Tradeify (Growth, Select) ou Phidias (Fundamental, Premium, Express to Live), de 25K à 150K. Le solde et toutes les règles se remplissent : objectif, perte max. (MLL), perte max. du jour (DLL), consistance et jours de trading minimum. Les règles ont été relevées sur les sites des prop firms le 08/12/2026 ; vérifie-les avant un vrai challenge. Tu peux toujours les modifier à la main.
  - La perte max. peut maintenant suivre ton plus haut solde de fin de journée, suivre ton plus haut en direct (positions ouvertes comprises, comme l'évaluation intraday d'Apex) ou rester fixe (statique). Tu choisis aussi où elle s'arrête : au solde de départ, à départ + 100 $ ou jamais.
  - DLL à 0 = pas de perte max. du jour. Consistance à 0 = pas de consistance.
  - Topstep garde la consistance de 50 % de l'app, comme tu l'as décidé (le site de Topstep indique 55 %).
- **Écran « Challenge échoué ».** Quand la perte max. est touchée, tout est fermé et un écran t'indique l'heure, l'équité et le seuil, avec « Recommencer » (compte neuf avec les mêmes règles, replay ramené au départ de la session) et « Voir l'analytique » (session). Avant de recommencer, la tentative est rangée dans Journal backtest : ses trades et tes notes restent dans Testing › Analytique.
- **Écran « Challenge réussi » avec un certificat.** Dès que l'objectif est atteint (relevé par la consistance si ton meilleur jour est trop gros) avec assez de jours de trading, une fois à plat, le replay s'arrête et un certificat image s'affiche : profit, objectif, jours de trading, meilleur jour, trades. Tu peux le télécharger ou le copier pour le partager. Il précise qu'il s'agit d'une simulation, pas d'un certificat de la prop firm.
- **Objectif dans la barre de compte du replay.** La puce OBJ montre ton profit et l'objectif à atteindre, avec une barre de progression ; elle passe à RÉUSSI ou ÉCHOUÉ. Un clic sur OBJ ou MLL ouvre « Règles du challenge » : chaque règle, sa limite, ta marge et ce qui reste à faire.
- Testing › Sessions : le modèle de règles et le statut « Challenge réussi » / « Challenge échoué » s'affichent sur chaque session.

### Corrigé
- Les notes, tags et checklists posés dans Testing › Trades sur les trades d'une session ne sont plus effacés quand tu reprends la session sur le graphique.

## [1.144.0] — 2026-12-08
### Ajouté
- **« Ça rame ? » dans Paramètres › Profil › Application.** Un bouton lance une mesure de 10 secondes : pendant ce temps, va sur la page qui rame et fais ce qui rame (glisser, zoomer, changer d'onglet…). Le rapport s'ouvre ensuite, prêt à copier dans la conversation avec Claude : images par seconde, blocages, processeur et mémoire de l'app, carte graphique et accélération graphique, graphiques et indicateurs ouverts, et le temps pris par chaque tâche, chaque graphique et chaque indicateur. Rien n'est envoyé.

### Amélioré
- **Indicateurs en direct : seule la fin est recalculée.** À chaque mise à jour du prix, un indicateur est recalculé sur ses 4 000 dernières bougies environ au lieu de toutes, puis l'app vérifie que les 1 000 bougies d'avant redonnent exactement les mêmes valeurs. Si ce n'est pas le cas (indicateur cumulé, dessins…), il est recalculé en entier, comme avant. 82 des 98 indicateurs intégrés en profitent, avec des valeurs identiques.
  - Sur ton onglet 15 / 5 / 3 / 1 min avec 1 an d'historique et 8 indicateurs : mise à jour des indicateurs d'un graphique de 11-30 ms à 5-7 ms, processeur au repos de 13 % à 10 %.

## [1.143.0] — 2026-12-07
### Corrigé
- **Graphique : plus de lag quand tu fais glisser, zoomes ou passes la souris.** Ce n'était pas le préchargement des onglets. À chaque mise à jour du prix (chaque seconde), la bibliothèque des graphiques retraitait toutes les bougies de chaque graphique et de chaque indicateur. Avec « 1 an d'historique » en 1 minute (environ 400 000 bougies), ce travail prenait plus d'une seconde à chaque seconde : l'app n'avait plus le temps de suivre la souris. Maintenant, seule la dernière bougie est retraitée.
  - Mesuré sur un onglet de 4 graphiques (15, 5, 3 et 1 min) avec 1 an d'historique et 8 indicateurs : le glisser se bloquait jusqu'à 9 s d'affilée, maintenant plus aucun blocage au-delà de 0,05 s. Processeur au repos : 100 % avant, 13 % maintenant.
- **Graphique : changement d'onglet avec 1 an d'historique.** Ouvrir un onglet de 4 graphiques avec indicateurs bloquait l'app plus de 30 s ; c'est moins de 2 s maintenant. Le graphique reçoit les 30 000 dernières bougies (environ 3 semaines en 1 min). Quand tu remontes vers la gauche ou utilises « Aller à », il s'agrandit tout seul, sans attendre : tout l'historique est déjà en mémoire. Les courbes d'indicateurs sont tracées sur les 20 000 dernières bougies et s'allongent aussi quand tu remontes. Avec l'historique normal, rien ne change.
- **Indicateurs.** Ils sont recalculés juste après ton glisser ou ton zoom, plus pendant. Quand ils sont lourds, ils sont recalculés un par un entre deux images, sans prendre plus d'un huitième du temps. Les bougies, elles, restent à jour chaque seconde.
  - Niveaux ICT 35 fois plus rapides (0,5 s → 13 ms en 1 min sur 1 an), Sessions ICT 8 fois plus rapides, Pivots aussi, et la variation « Jour » de la légende n'est plus recalculée sur tout l'historique à chaque mouvement de souris. Les résultats sont identiques (vérifié sur 132 cas).
- Faire glisser l'échelle de prix ne retraite plus toutes les bougies à chaque mouvement.
- Les historiques d'1 an ne sont plus préchargés ni gardés en mémoire pour les autres onglets, et le préchargement attend la fin de tes glisser et zoom.

## [1.142.0] — 2026-12-07
### Corrigé
- **L'app ne rame plus.** Plusieurs animations tournaient en permanence, même cachées, et faisaient travailler le processeur sans arrêt. C'était surtout visible dans le thème Ascension sur la page Graphique : environ 50 % du processeur avant, moins de 10 % maintenant (mesuré avec 4 graphiques en direct). Le préchargement des onglets n'y était pour rien.
  - Le halo de l'avatar d'Ascension ne s'anime plus quand le menu est caché.
  - Les anneaux du fond d'Ascension tournent grâce à la carte graphique, et le fond est retiré sous le Graphique, qui le cachait de toute façon.
  - La pluie de Matrix et les particules d'Ascension s'arrêtent vraiment sous le Graphique, le Backtesteur et Excalidraw.
  - Les étiquettes Vendre / Acheter des ordres ne sont plus recalculées 60 fois par seconde : 5 fois par seconde, et en continu seulement quand tu fais glisser ou zoomes.
  - Le dessin du Backtesteur s'arrête quand tu quittes son graphique (avant, une fois ouvert, il tournait sur toutes les pages).
- **Graphique** : une nouvelle bougie ne reconstruit plus toute la zone vide à droite (petits à-coups chaque minute en 1 min), et les heures des bougies se calculent plus vite au changement d'onglet.

## [1.141.2] — 2026-12-07
### Modifié
- **Graphique : clic sur une pastille de news à venir.** Le graphique s'élargit de tes dernières bougies jusqu'aux traits verticaux de cette news (par exemple le FOMC de mercredi). Le graphique ne peut pas défiler à plus d'un écran après la dernière bougie : sans élargir la vue, ces traits restaient hors de l'écran. Pour revenir à ta vue, utilise le bouton ⟲ en bas du graphique ou Alt + R.

## [1.141.1] — 2026-12-07
### Corrigé
- **Graphique : news de la semaine.** Les news à venir (FOMC, CPI, discours…) qui sont plus loin que le bord droit du graphique s'affichent en bas à droite, une pastille par jour (par exemple « mer. 14:00 › », rouge pour un impact fort, orange pour un impact moyen). Passe la souris dessus pour voir la liste du jour.
- Tu peux faire défiler le graphique vers la droite jusqu'aux news de la semaine, même en 1 et 5 minutes (avant, la zone vide à droite s'arrêtait trop tôt).
- En 4 h et en journalier, les news récentes et celles de la semaine s'affichent (avant, seules de vieilles news l'étaient).
- Quand le calendrier est mis à jour (relecture de Forex Factory, modification d'un jour), les news des graphiques suivent tout de suite, sans changer d'onglet.

## [1.141.0] — 2026-12-07
### Modifié
- **Graphique : changement d'onglet instantané.** Les graphiques de tous tes onglets restent prêts. Ils se chargent en arrière-plan dès le lancement de l'app, même avant d'ouvrir la page Graphique, une demande à la fois. Changer d'onglet les affiche tout de suite, sans « Chargement… ».
- **Graphique : toujours à jour.** Les graphiques affichés se mettent à jour chaque seconde, comme avant. Ceux des autres onglets sont relus doucement en arrière-plan (toutes les 30 s pour les unités de moins d'une heure, toutes les 1 à 3 min pour les grandes), puis rattrapés dès que tu ouvres l'onglet.
- **Graphique : moins de demandes à TopstepX.** Quand un même contrat est affiché en plusieurs unités (4 h, 1 h, 15 min, 5 min…), la bougie en cours des grandes unités suit le prix de la plus petite, sans demande en plus. Ces grandes unités ne sont relues elles-mêmes que toutes les 5 s, et tout de suite quand une nouvelle bougie commence. Un onglet de 4 graphiques d'un même contrat fait environ deux fois moins de demandes qu'avant.

## [1.140.0] — 2026-12-07
### Modifié
- **Menu de gauche (thèmes sombres : Noir, Ascension, Matrix, Wall Street, ICT)** : il reste caché et s'ouvre seulement quand tu gardes le curseur un instant contre le bord gauche. Il se referme dès que tu repars vers la droite, que tu sors de la fenêtre, que tu cliques ailleurs ou que tu appuies sur Échap. Avant, il pouvait rester affiché après un simple passage du curseur au bord. Un passage rapide vers un autre écran ne l'ouvre plus.
- **Menu de gauche** : les deux boutons du bas sont retirés. Le Profil s'ouvre en cliquant sur ton avatar en haut du menu (il s'allume quand tu es sur la page Profil), et le thème se choisit dans Paramètres › Profil › Apparence. Le point orange « mise à jour disponible » est maintenant sur l'avatar.
- **Journal de Neal › ⚙ Notion** : nouveau panneau de connexion à Notion, aussi dans la page Review. Il montre la connexion utilisée par l'app et vérifie page par page si elle a accès à Journal de Neal, Macro, What to focus on ? et Homework, avec un bouton pour ouvrir « Mon temple » dans Notion. Les étapes pour créer une connexion « Inner Circle Trader » et coller son jeton sont réécrites avec les mots actuels de Notion.
- Le message d'erreur de la synchro Notion dit maintenant quelle page manque et quelle connexion ajouter dans ••• → Connexions.

### Corrigé
- Windows ne demande plus d'autoriser « inner circle trader.exe » sur les réseaux publics et privés au lancement. Une page chargée en arrière-plan (Forex Factory) ouvrait un port pour WebRTC, dont l'app n'a pas besoin. Les données n'ont jamais eu besoin de cette autorisation : tu peux cliquer sur Annuler si la fenêtre réapparaît.
- **Marché** : quand les prix ne se chargent pas, la raison s'affiche sous le tableau (avant, seulement des « — »), avec un bouton Réessayer. Si Forex Factory demande une vérification anti-robot, un bouton « Passer la vérification » ouvre Forex Factory dans une fenêtre ; elle se ferme seule une fois la vérification passée et les prix se rechargent.
- **Marché et Calendrier** : Forex Factory est lu comme un Chrome normal, et les bougies passent par la même session que les pages (le cookie de la vérification est réutilisé). Nouvel essai automatique si Forex Factory ne répond pas.

## [1.139.0] — 2026-12-06
### Ajouté
- **Comptes › Bilan** : tous tes comptes prop firms au même endroit, avec ce que tu as payé et ce qu'on t'a versé.
  - **En haut** : frais payés, payouts reçus (et ceux en attente), résultat net, retour sur frais (ce que 1 € de frais t'a rapporté en payouts), coût moyen d'un compte funded et challenges réussis.
  - **Courbe** des frais et des payouts cumulés, mois par mois. Passe la souris, le doigt ou les flèches du clavier pour lire chaque mois.
  - **Compte par compte** : frais, payouts et net de chaque compte, avec « rentabilisé » quand ses payouts couvrent ses frais, et les frais qui ne sont rattachés à aucun compte. Aussi par prop firm, par mois et par type de frais (évaluations, activations, resets).
  - En euros au taux BCE du jour de chaque achat et de chaque payout, ou en dollars.
  - Bouton « Voir le bilan compte par compte » dans Mes comptes.
- **Comptes › Simulateur** : tes chances de passer un challenge, calculées sur tes vraies journées de trading.
  - Choisis le challenge : Topstep 50K, 100K ou 150K, Apex 50K EOD ou Intraday, MFFU Builder, Rapid ou Rapid EOD 50K, ou tes propres règles (objectif, perte max trailing fin de journée, intraday ou fixe, limite journalière, consistance, jours minimum et maximum). Règles lues sur les sites des prop firms le 6 décembre 2026.
  - Le simulateur rejoue des milliers de challenges en tirant au hasard tes journées TopstepX (tous tes comptes ou un seul, sur la période de ton choix), ou des journées faites à partir de tes chiffres (taux de réussite, gain moyen, perte moyenne, positions par jour).
  - Tu obtiens tes chances de passer, de cramer et de ne pas finir à temps, le nombre de jours pour passer, le nombre moyen de challenges à acheter (et leur coût si tu donnes le prix), avec 40 parcours simulés jour après jour.
  - **Et si…** : rejoue tes journées avec une autre taille, un maximum de positions par jour, un arrêt après 1, 2 ou 3 pertes, un stop journalier, un arrêt sur gain, ou seulement tes positions sans règle cassée ni erreur. Les idées les plus parlantes sont déjà testées et classées : un clic sur « Essayer » les applique.

### Corrigé
- Sur téléphone, le message « Calendrier mis à jour avec Forex Factory » ne cache plus les onglets du bas.

## [1.138.1] — 2026-12-06
### Corrigé
- Graphique : avec plusieurs dessins sélectionnés (arborescence, Ctrl + clic, Ctrl+A ou rectangle de sélection), la barre flottante change maintenant tous les dessins d'un coup : couleur de la ligne, du texte et du fond, épaisseur, style de ligne, verrou et modèles. Avant, seul le premier dessin cliqué changeait. Un seul Ctrl+Z annule le changement sur tous.
- La barre flottante reste affichée quand plusieurs dessins sont sélectionnés (elle disparaissait avec Ctrl + clic sur le graphique, Ctrl+A ou le rectangle de sélection).

## [1.138.0] — 2026-12-06
### Modifié
- **Replay : « Aller à » se personnalise.** Le bouton « Personnaliser… » du menu ↪ ouvre une fenêtre où tu peux :
  - ajouter un « aller à » (nom, heure de New York ou « prochaine séance ») ;
  - supprimer ceux qui existent, y compris ceux de départ ;
  - changer la lettre du raccourci, ou n'en mettre aucune.
- Les raccourcis de « Aller à » marchent **seulement quand le menu ↪ est ouvert**. Le reste du temps, taper une lettre ouvre la recherche de symbole, comme avant.
- **Molette plus lente** sur l'échelle des prix, l'échelle du temps et le zoom du graphique (Graphique et Backtesteur). Elle suit la force de la molette ou du trackpad au lieu d'avancer d'un cran fixe à chaque événement.
## [1.137.1] — 2026-12-06
### Modifié
- Calendrier Économique, vue semaine : les jours sont écrits en entier (MONDAY, TUESDAY…), en liste comme en Focus.
- Thème Ascension : la note manuscrite du jour (la 1re ligne du plan) est en rouge, comme l'annonce l'éditeur du jour.
### Corrigé
- Vue Focus : un résultat publié après la clôture a maintenant le symbole ☾ de la légende (il avait ○, qu'on confondait avec « Time TBD »), et un résultat dont l'heure n'est pas connue a ◌ sur les cartes grisées (il avait ✳, comme le pré-market).

## [1.137.0] — 2026-12-06
### Ajouté
- **Replay du Backtesteur : bouton du pas** (ex. « 5m ▾ ») dans la barre de replay, comme sur FX Replay :
  - **Synchro avec le graphique** : le pas suit l'unité du graphique actif. En 15m, chaque pas avance de 15 minutes.
  - **Afficher les heures de marché fermé** : les pas ne sautent plus les nuits et les week-ends sans bougie.
  - Liste des pas : 1s, 5s, 15s, 30s, 1m, 3m, 5m, 10m, 15m, 30m, 1h, 4h, 1D.
- **Replay : bouton ↪ « Aller à »**, avec ses raccourcis clavier :
  - Ouverture du jour suivant (18:00 NY) : **Y**.
  - Prochaine séance (Asie, Londres ou New York) : **Z**.
  - Début de la séance de New York (9:30) : **N**.
  - Début de la séance de Londres (2:00 NY) : **L**.
  - « Heures personnalisées… » : ajoute tes propres heures avec une touche (ex. « 08:30 C »).

### Corrigé
- Une session de backtest s'ouvre bien à sa date. Avant, le graphique restait parfois sur les bougies d'aujourd'hui.
- En replay, l'horloge du bas affiche l'heure du replay, avec le bon décalage (UTC−4 ou UTC−5 selon la date).
- Plusieurs graphiques (ex. NQ et ES) avancent ensemble. Un graphique d'un autre onglet se recale à l'heure du replay quand tu y reviens.
- Les notifications du graphique s'affichent en bas à gauche, alignées, sans doublon.
- **Breakeven** : un trade sorti au prix d'entrée compte comme BE, même si les frais le rendent légèrement négatif. Il n'entre plus dans le win rate : un BE puis un TP donnent 100 %, et non 50 %.

## [1.136.1] — 2026-12-06
### Ajouté
- App Windows / Mac : le Calendrier Économique lit aussi chez Forex Factory **les deux semaines suivantes**, deux fois par jour au plus. Tu vois les news à venir avant le dimanche, avec les mêmes règles que pour la semaine en cours.

## [1.136.0] — 2026-12-06
### Ajouté
- **Calendrier Économique : les news Forex Factory de la semaine sont relues chaque soir** (le dimanche soir, c'est la semaine qui commence). L'app les reprend toute seule, au lancement puis toutes les heures :
  - les news qui manquaient sont ajoutées (ex. « FOMC Member Waller Speaks » vendredi 11 déc. à 2:00 PM) ;
  - l'impact suit Forex Factory (ex. Unemployment Claims en Low cette semaine) ;
  - une news déplacée change d'heure, une news annulée disparaît ;
  - tes lignes regroupées restent comme elles sont (« FOMC Rate Decision · Statement · SEP », « CPI & Core CPI (m/m, y/y) »), tout comme les earnings et les news que tu as écrites toi-même dans un jour.
  - Un petit message te dit ce qui a changé. L'heure de la dernière relecture s'affiche au survol de « Sources » en bas du calendrier.

### Corrigé
- Calendrier, vue Par semaine : avec le thème **Ascension**, la 2e ligne de ton plan est maintenant **en blanc** (elle était presque invisible). Le sous-titre de la semaine (« Fed decision Wed · CPI Thu ») est lisible lui aussi.
- Même correction pour les autres thèmes sombres (Noir, Matrix, Wall Street, ICT) : la 2e ligne du plan est en clair.

## [1.135.0] — 2026-12-06
### Modifié
- **Backtesteur › Testing : onglets Sessions, Trades et Analytique refaits** sur le modèle de FX Replay.
  - **Sessions** : choix de la session en haut, avec Nouvelle session, Analytique, Renommer, Dupliquer et Supprimer. La **fiche de la session** : nom, stratégie, actifs, dates, jours restants, « Aller au chart ▶ » et le solde en grand. Une **description** modifiable (✎), les graphiques **Équité**, **Performance par mois** et **Performance par jour** (lundi → vendredi), 6 chiffres (P&L total, win rate, risk / reward, gain ou perte moyen par mois, par semaine et par jour de trading), les **trades récents** et un bouton **Journal** qui ouvre ses trades. La liste de toutes les sessions reste en dessous.
  - **Trades** : sens en pastilles (Achat vert, Vente rouge), type « Clôturé », résultat en pastille avec ↗ / ↙, **⤓ Exporter** les trades filtrés en CSV, ⟳ actualiser, et une **pagination** en bas (« « ‹ 1 2 3 › » ») avec 10 / 25 / 50 / 100 trades par page.
  - **Analytique** : filtres en pastilles, **filtres actifs en puces** (× pour en retirer un, « Effacer les filtres »), cartes Performance / Drawdown / Simulation restylées, et trois nouvelles parties : **Performance par mois** (tableau par année en % du solde de départ), **Calendrier de performance** (P&L et nombre de trades de chaque jour, mois par mois) et **Fréquence des trades** (par jour de trading, par semaine, par mois).

## [1.134.0] — 2026-12-06
### Ajouté
- Graphique : **Ctrl+A sélectionne tous les dessins** du graphique, ceux de l'arborescence d'objets (seulement ceux de la recherche si tu filtres). Ensuite Ctrl+C pour les copier, Suppr pour les retirer.

### Corrigé
- Graphique : **copier plusieurs dessins copie bien tous les dessins sélectionnés**, et Ctrl+V les colle tous d'un coup (avant, un seul était collé). Ça marche avec Ctrl+C, le bouton Copier de l'arborescence et le clic droit › Copier.
  - Collés dans un autre onglet ou une autre mise en page du même actif, ils restent exactement sur les mêmes bougies et aux mêmes prix, dans leur dossier (le même, ou un dossier du même nom créé pour l'occasion).
  - Collés sur le graphique d'où ils viennent, ils sont décalés de 3 bougies, comme avant, sans changer de prix.
  - Collés sur un autre actif (NQ → ES), ils sont replacés ensemble dans la vue, sans se déformer.

## [1.133.0] — 2026-12-06
### Modifié
- **Backtesteur › Testing › Tableau de bord refait**, sur le modèle de FX Replay, centré sur la page :
  - En haut : 3 boutons compacts **Session de backtesting**, **Session prop firm** et **Replay libre** (replay d'une date sans session), et à droite le badge de ta **série de jours** (🔥). Clique dessus pour le détail jour / semaine / année et ton objectif d'heures.
  - **Performance** : filtres en menus à droite (Toute l'activité / Backtesting / Prop firm, Depuis le début / Ce mois-ci / Cette semaine), 4 cases (**Temps investi** en j / h / min, **Temps historique rejoué** en ans / mois / jours, **Trades pris** avec la barre achats / ventes, **Win rate global** avec le P&L net), et les graphiques **Temps investi par mois**, **Win rate par mois** et **Trades par actif**. Sans donnée, un graphique grisé montre ce qui s'affichera.
  - **Sessions récentes** : recherche, tri, compteur, et une ligne par session avec ▶ pour la reprendre, jours rejoués, dates, solde et P&L, actifs, **jours restants** jusqu'à la date de fin, et les boutons supprimer, renommer, analytique, dupliquer et **Résumé** (fenêtre avec les chiffres de la session).

## [1.132.0] — 2026-12-06
### Modifié
- **Un seul backtesteur : le chart de la page Graphique.** « Créer la session », « Revenir au chart », « Backtesteur de base » et le bouton Chart du Backtesteur ouvrent le replay de la page Graphique. L'ancien chart du Backtesteur n'est plus ouvert.
- **Synchro avec les pages du Backtesteur** : une session jouée sur la page Graphique garde son compte (solde, règles MLL / DLL de la session, frais de ses actifs), reprend à l'heure où tu l'as laissée, et envoie ses trades et ton temps (temps passé sur le chart, temps de marché rejoué) au Backtesteur : Tableau de bord, Sessions, Trades et Analytique les comptent. Une session en mode strict interdit le retour arrière ; une session avec date de fin s'arrête à 17:00 New York ce jour-là.
- **Fenêtre « Créer une session »** refaite : Backtesting / Prop firm et presets en haut, menu à gauche (Essentiel, Plus d'options), champs en colonne, soldes en grandes cases, actifs dans une liste déroulante, bouton « Créer la session ».

### Ajouté
- Barre de replay : **appui long sur ▶|** = les bougies avancent toutes seules (à la vitesse choisie) tant que tu tiens le bouton ; appui court = un pas.

### Corrigé
- Les messages qui restent affichés (ex. « Daily Loss Limit atteinte ») se ferment avec leur ×.

## [1.131.2] — 2026-12-06
### Ajouté
- **Replay (page Graphique) : bouton 🎲 « Au hasard »** dans la fenêtre Replay. Il tire un jour de semaine au hasard dans tes données (de la 1re à la dernière bougie du symbole, avec des bougies ce jour-là) et garde l'heure choisie.

### Corrigé
- Fenêtre Replay : les champs MLL, DLL et frais tiennent dans la fenêtre (plus de barre de défilement horizontale).

## [1.131.1] — 2026-12-06
### Corrigé
- **Mise à jour depuis l'app** : si tu cliques pendant que la nouvelle version est en train d'être publiée (« téléchargement impossible (HTTP 404) »), l'app attend et réessaie toute seule (jusqu'à 4 fois, toutes les 45 s) au lieu d'échouer.

## [1.131.0] — 2026-12-06
### Ajouté
- **Page Graphique, Replay : panneau Order façon TopstepX** (ouvert tout seul au lancement du replay, icône en haut de la barre de droite) : Contract (MNQ, NQ, MES, ES), Order Type **Market / Limit / Stop** avec son prix, # of Contracts, Bid / Ask, position en cours avec son P&L, quantités rapides, **Position Bracket** (SL / TP en ticks, 40 / 80 par défaut), BUY / SELL, FLATTEN ALL, CANCEL ALL. Le SL et le TP se déplacent en glissant leurs lignes sur le chart.
- **Barre de compte du replay** en haut de la page : nom du compte, heure du replay, **BAL, MLL, RP&L, UP&L et DLL** (avec sa jauge), ↺ compte neuf, ⚑ terminer le replay.
- **Règles prop firm** (au choix au lancement du replay, avec la MLL, la DLL et les frais par contrat) : MLL trailing en fin de journée, DLL par séance CME (18:00 → 17:00 NY). Limite touchée : positions fermées, ordres annulés, nouveaux ordres refusés (jusqu'à la séance suivante pour la DLL).
- **Retour arrière qui annule** : reculer dans le replay (pas précédent, ⏮, « Aller à » une date passée) remet le compte comme il était à cette heure : trades, ordres et solde d'après sont annulés.

### Corrigé
- MNQ / MES avant leur lancement (mai 2019) : les bougies du NQ / ES sont utilisées au lieu d'un graphique vide.

## [1.130.0] — 2026-12-06
### Ajouté
- **Page Graphique, Replay : paper trading sur le replay.** Tout le trading de la page marche pendant le replay : panneau Trading (Market / Limite / Stop, TP / SL, plusieurs niveaux), boutons Vendre / Acheter, clic droit « Ajouter un ordre », positions longues / courtes transformées en ordres, TP / SL glissés sur le chart, breakeven au double-clic, panneau Paper Trading du bas.
  - Les ordres sont exécutés **bougie par bougie** pendant que le replay avance (minute par minute, ou seconde par seconde avec un pas en secondes et des données 1 s), au plus haut / plus bas de chaque bougie : rien n'est sauté, même en lecture rapide.
  - **Compte à part** : chaque nouveau replay ouvre un compte démo neuf (50 000 $ par défaut, solde au choix dans la fenêtre Replay). Ton compte démo habituel n'est pas touché et revient quand tu quittes le replay.
  - Les heures des ordres et des trades sont celles du replay.
- Reculer dans le replay ne retire pas encore les trades déjà faits : le retour arrière qui les annule arrive avec les sessions du Backtesteur (prochaine étape).

## [1.129.0] — 2026-12-06
### Ajouté
- **Page Graphique : mode Replay** (bouton **Replay** de la barre du haut). Choisis une date et une heure (New York) : les bougies s'arrêtent là, puis avancent avec la barre de replay. Tout le reste de la page marche pendant le replay : dessins, indicateurs, scripts Pine, plusieurs graphiques, onglets et mises en page.
  - **Barre de replay flottante** : lecture / pause, pas suivant, pas précédent, retour au départ, vitesse (de 0,5 à 60 pas par seconde), pas du replay (1 s → 4 h), « Aller à » en cliquant sur la date, ✕ pour revenir au direct. Déplace-la par sa poignée ⋮⋮ (double-clic : en bas au centre).
  - Raccourcis : **Maj+Espace** lecture / pause, **Maj+→** / **Maj+←** pas suivant / précédent.
  - La bougie en cours se forme minute par minute (seconde par seconde avec un pas en secondes et des données 1 s), sur toutes les unités jusqu'au mensuel. Les nuits et les week-ends sont sautés.
  - Les données viennent de tes fichiers de bougies (data_csv, Historique 2010+, synchro) : NQ, ES, MNQ et MES.
  - Pendant le replay, le direct, les alertes et le compte démo sont en pause. Les ordres démo sur le replay arrivent à la prochaine étape.

## [1.128.0] — 2026-12-06
### Modifié
- **Backtesteur, panneau Order épuré** : il garde le contrat, le type d'ordre (**Market, Limit, Stop** avec son prix), le nombre de contrats, Bid / Ask, la position, les quantités rapides, le Position Bracket et les boutons BUY / SELL / FLATTEN ALL / CANCEL ALL. Le bloc Risque %, Stop / Cible, Perte et Gain estimés, Breakeven auto, Tags, « Ouvrir le journal » et Presets est retiré : le SL et le TP se règlent en glissant leurs lignes sur le chart.
- **Barre de replay flottante** : elle se détache du bas et se pose où tu veux sur le chart. Attrape-la par sa poignée (⋮⋮) à gauche ; double-clic sur la poignée pour la remettre en bas au centre. L'épingle à droite la repose en bas comme avant, ou la détache à nouveau. Sa position est gardée.

## [1.127.1] — 2026-12-06
### Corrigé
- **Nouvelle session** : les dates de l'historique 2010+ apparaissent dès la fin du téléchargement, sans relancer l'app (les bornes des actifs restaient celles de l'ouverture de l'app).

## [1.127.0] — 2026-12-06
### Ajouté
- **Backtesteur : historique m1 depuis 2010.** Nouveau bouton **« Historique 2010+ »** dans la barre des données. Il télécharge les bougies 1 minute du CME pour **NQ et ES** (contrat front, prix bruts) chez **Databento**. Tu peux backtester bien avant juillet 2023.
  - Colle ta clé API Databento (elle est chiffrée sur ton ordinateur). **« Estimer le coût »** est gratuit et affiche le prix avant tout téléchargement ; **« Télécharger »** te redemande confirmation.
  - Les unités 5m, 15m, 1h, 4h et D sont recalculées depuis le m1 (W, M, 3M… suivent), en heure de New York : le contexte à gauche du replay remonte aussi jusqu'en 2010.
  - MNQ / MES sans fichier à eux reprennent les bougies du NQ / ES, comme avant.
  - En relançant plus tard, seule l'année en cours est retéléchargée.
  - Fichiers dans `Bureau\Inner Circle Trader\databento`. Tes fichiers `data_csv` restent prioritaires ; Databento passe avant la synchro TopstepX pour combler les trous.
- La fenêtre **Nouvelle session** propose les dates depuis 2010 une fois l'historique téléchargé.

## [1.126.0] — 2026-12-06
### Ajouté
- **Journal de trading : nouvel onglet « Performance »**, sur tes positions TopstepX, après frais.
  - **En haut** : net après frais (avec le brut et les frais), espérance par position en $ et en R, profit factor, drawdown max (le plus long et celui en cours), série en cours avec tes records, jours verts.
  - **« Ce que disent tes chiffres »** : ton seuil de rentabilité, ton meilleur et ton pire créneau, tes meilleures et pires heures d'entrée, tes résultats après une perte, selon l'avis du matin et les jours de news, et le poids de ton meilleur jour.
  - **Courbe d'équité** nette et brute (l'écart entre les deux, ce sont tes frais), avec le drawdown juste en dessous. Passe la souris, le doigt ou les flèches du clavier pour lire chaque position.
  - **Distribution des R** et **heure d'entrée** à New York, par tranches de 15 min, 30 min ou 1 h.
  - **Jour × killzone** : net, espérance, % de gagnants ou nombre de positions, pour chaque jour de la semaine et chaque killzone de ta Checklist.
  - **Contexte** : tes résultats selon l'avis du check-in du matin, les jours avec ou sans news rouge, et dans tes règles ou non.
  - **Séries** : ton % de gagnants après une perte, après deux pertes d'affilée et après un gain.
  - **Par setup** (Model, PDA HTF, PD Array M1, prise de liquidité, macro, note, sens, contrat) et **par compte**, avec le drawdown de chaque compte.
  - **Comparer deux périodes** : ce mois-ci et le mois dernier, cette semaine et la précédente, 30 ou 90 jours, ou tes propres dates. Les chiffres côte à côte avec l'écart, et les deux courbes.
  - Le R vient de tes tags « RR fait » ou « Risque », sinon de la fiche Notion liée, sinon du risque par trade de ton check-in.
- **Hexagone de performance** (Stats TopstepX) : un 6e axe, **Discipline**. C'est la part de tes positions sans règle du plan cassée, sans erreur taguée et avec le plan respecté (« Entre les deux » compte pour moitié).

### Corrigé
- Journal de trading sur téléphone : la barre d'onglets défile pour de bon et se place sur l'onglet ouvert.

## [1.125.0] — 2026-12-06
### Ajouté
- **Journal de trading : nouvel onglet « Discipline »**. Ton plan du matin est vérifié sur tes trades TopstepX, position par position.
  - **Règles vérifiées** : check-in fait avant le 1er trade, pas de trade un jour « Pas aujourd'hui », trades max par jour, taille max, entrée dans ta killzone, pas d'entrée autour d'une news rouge, pause après une perte, arrêt à la perte max du jour. Les valeurs viennent du check-in du matin, sinon des valeurs par défaut. Elles sont comptées par compte, à partir de ton premier check-in.
  - **En haut** : plan respecté (tag « Respect du plan ? »), positions dans tes règles, jours propres d'affilée avec ton record, coût de tes erreurs.
  - **« Ce que disent tes chiffres »** : ta plus grosse fuite, ce que donne le plan respecté contre le plan pas respecté, la règle la plus cassée, ta meilleure et ta pire note.
  - **Tableaux** :
    - tes règles (cassées, coût, % de gagnants dans chaque cas) ;
    - le coût de chaque erreur taguée, en $ et en R ;
    - tes résultats par note et par raison de sortie ;
    - tes 15 dernières journées, avec l'avis du matin et les règles cassées.
  - Filtres par compte et par période (30 jours, 90 jours, tout). Le bouton « Règles… » choisit les règles vérifiées, leurs alertes, la durée de la pause après une perte et les valeurs par défaut.
- **Alertes en direct** quand une règle est cassée, après chaque synchro TopstepX : une notification par règle et par trade de moins de 30 min, jamais deux fois la même. Aucune alerte avant d'atteindre une limite, et celle de la perte max est coupée par défaut.
- **Fiche du trade (Tags)** : deux nouveaux champs.
  - **Note** : S, A++, A+, A, B ou C. Elle s'affiche dans la colonne Tags.
  - **Raison de sortie** : objectif atteint, stop touché, stop au BE, partiels puis BE, sortie manuelle selon le plan, par peur, à cause d'une news, fin de la killzone.
  - Les deux champs sont aussi dans l'onglet 20/80.
- **Checklist : nouvel onglet « Après la session »**.
  - Ton plan du matin à côté de tes trades TopstepX du jour, avec les règles cassées sur chaque position.
  - Ta review du soir en 3 questions : ce que tu as bien fait, ce qui t'a coûté le plus, plan respecté ou non. Puis ton plan pour demain.
  - Le lendemain matin, ce plan s'affiche en haut du check-in.
  - Après 16h (heure de New York), la Checklist s'ouvre directement sur cet onglet.

### Modifié
- Journal de trading : sur téléphone, la barre d'onglets défile au lieu de couper le dernier onglet.

## [1.124.0] — 2026-12-06
### Ajouté
- **Checklist : nouvel onglet « Avant la session »**. La Checklist a maintenant deux onglets : « Avant la session » (nouveau) et « Avant le trade » (la checklist d'avant). Le check-in du matin pose une question à la fois :
  - **Ton état** : tête claire, sommeil, envie de te refaire de la veille, accepter de perdre ton risque du jour, attendre ton setup A+, review d'hier relue. Réponse au clic ou au clavier (O = oui, N = non).
  - **Les news** : les news rouges et orange du jour, reprises du Calendrier Économique, avec l'heure de New York et un compte à rebours. Le statut du jour s'affiche aussi : marché fermé, clôture anticipée, jour clé ou faible probabilité.
  - **Ton biais** : Weekly, Daily, et prix en premium, discount ou équilibre, avec une ligne pour dire pourquoi.
  - **La liquidité** : DOL visé (PDH, PDL, PWH, Asia high, NWOG…), IRL pour l'entrée (FVG, OB, BPR…) et niveaux tracés sur ton graphique.
  - **Ton plan** : killzone (London, Pre-Market, Macros AM, Open Range, Silver Bullet…), trades max, taille max, risque par trade (repris d'« Avant le trade ») et perte max du jour. Un point rouge et un message signalent une news rouge qui tombe dans la killzone choisie.
- **Un avis à la fin** : « Prêt », « Prêt, avec conditions » ou « Pas aujourd'hui », avec la raison de chaque point et le résumé de ton plan. Le biais daily et les niveaux tracés sont cochés tout seuls dans « Avant le trade ».
- **Verrou volontaire des ordres démo** : bloque les nouveaux ordres du compte démo de la page Graphique jusqu'à une heure de New York.
  - Heures proposées : la fin de ta killzone, 9h30, 11h10, 13h30, 16h00, la prochaine séance (lundi 7h00 un vendredi), ou une autre heure au choix.
  - « J'ai pris mon trade du jour » verrouille jusqu'à la prochaine séance.
  - Pendant le verrou, tu peux toujours fermer une position, annuler un ordre ou déplacer un stop. Le Trade copier et tes comptes réels ne sont jamais touchés.
  - Terminer un verrou plus tôt demande une confirmation (après 30 s par défaut). Un verrou ne se raccourcit pas en choisissant une heure plus tôt.
- **Réglages du check-in** : questions modifiables (ajout, ordre, jours de la semaine, réponse attendue, bloquante ou non, message), modèles Recommandé / Recommandé + routine / Minimal, étapes à garder, killzones, ton de l'avis (doux, direct ou juste la liste), heures du verrou, export et import en fichier.
- **Historique des check-ins** : les 20 derniers jours de bourse en couleurs et la liste de tes check-ins, pour comparer plus tard avec tes trades.
- **Paramètres › Apparence** : nouvelles options d'affichage.
  - **Couleurs des gains / pertes** : couleurs du thème, vert / rouge, bleu / orange, néon ou mono. Elles s'appliquent au Journal (montants, calendrier, graphiques), à la Review et aux Comptes.
  - **Chiffres en police mono** (activés par défaut) : les chiffres des KPI et de la Checklist s'alignent.
  - **Surfaces en verre** : cartes floutées, surtout visibles avec une image de fond ou un thème animé.
  - **Animations réduites** : fonds animés figés et transitions coupées.
- Journal de trading : **une phrase sous chaque KPI**. Par exemple « sur 37 trades et 12 jours de trading », « 3 jours verts sur 4 » ou « meilleur jour : $508.50 le 03/12 ».

### Modifié
- La Checklist suit maintenant les thèmes sombres (Noir, Matrix, Wall Street, ICT épuré) au lieu de rester blanche.

## [1.123.0] — 2026-12-05
### Ajouté
- Graphique : **modèles de fenêtre**. Une nouvelle icône à droite de la barre d'onglets, juste avant « Nouvelle fenêtre », ouvre la liste. Un clic sur un modèle ouvre une nouvelle fenêtre avec tous ses onglets, chacun avec sa mise en page et son titre.
  - **Matrix** : NWOG & NDOG Matrix, RTH ORG Matrix, 1st p.FVG et STDV Matrix. Chaque onglet porte le nom de sa mise en page.
  - **TopDown** :
    - NQ1! en 4 écrans (4h, 1h, 15m, 5m) ;
    - QMS | NQ1! HTF (Monthly, Weekly, Daily) et QMS | NQ1! LTF (1m, 1m, 1m), sur la mise en page Quarterly Market Shift ;
    - les mêmes trois onglets en ES1!.
  - **Autres** : Streaming, Review et Naked.
  - « Enregistrer cette fenêtre comme modèle… » garde les onglets de la fenêtre en cours tels quels. « Gérer et réordonner les modèles… » permet de renommer, réordonner ou supprimer. La suppression depuis le menu se fait en deux clics.
  - Chaque fenêtre reprend les indicateurs de la fenêtre de la mise en page qui a déjà la bonne unité de temps. Si une mise en page est introuvable, l'onglet est créé vide et un message la nomme.
  - Les modèles sont inclus dans l'export / import (fichier).

## [1.122.0] — 2026-12-05
### Ajouté
- **Nouveau thème « Ascension »** (Paramètres › Profil › Apparence) : une interface « système » holographique en bleu néon.
  - Fenêtres en verre bleu nuit avec des coins lumineux, titres qui brillent, boutons en dégradé bleu électrique.
  - Fond animé : particules bleues qui montent, grille en perspective, anneau de visée qui tourne lentement.
  - Petite animation à l'ouverture de chaque page.
- **Nouvelles icônes** dans le menu et dans la barre d'onglets du téléphone avec ce thème.
- Le thème habille toutes les pages, sur ordinateur et sur téléphone, y compris la Checklist pré-trade, Marché, Mes comptes et Saisonnalité. Le Backtesteur garde son look TopstepX, et le Graphique garde les couleurs que tu as choisies pour le graphique.
- Les animations se mettent en pause dans le Backtesteur, le Graphique et Excalidraw, et se coupent si Windows est réglé pour réduire les animations.

## [1.121.3] — 2026-12-05
### Corrigé
- Windows : la fenêtre de l'app **s'attache à son icône épinglée** dans la barre des tâches, au lieu d'apparaître à part sous une icône blanche. L'icône de l'app était enregistrée dans un format que la barre des tâches ne lisait pas, et l'icône épinglée n'avait pas la même identité que la fenêtre. Au lancement, l'app met maintenant à jour toute seule l'icône déjà épinglée.
- L'app s'appelle **Terminal ICT** dans le menu Démarrer et la recherche Windows (raccourci créé tout seul au lancement).
- Si l'ancienne icône épinglée affiche encore « USD economic calendar (New York time) », c'est un vieux raccourci : détache-la (clic droit › « Détacher de la barre des tâches »), puis épingle **Terminal ICT** depuis le menu Démarrer ou depuis l'icône de l'app ouverte. À faire une seule fois.

## [1.121.2] — 2026-12-04
### Corrigé
- Graphique : quand tu tiens un point d'un dessin avec la souris, ← / → déplacent **seulement ce point**, d'une bougie par appui (Maj = 10). ↑ / ↓ le déplacent d'un tick. Le graphique ne défile plus et le reste du dessin ne bouge pas : le début d'une ligne de tendance reste en place. Le décalage est gardé quand tu relâches, et si tu bouges encore la souris, le point la suit avec ce décalage.
- Si tu tiens le dessin entier, les flèches le déplacent en entier. Sans tenir le dessin, elles le déplacent d'une bougie, comme avant.

## [1.121.1] — 2026-12-04
### Modifié
- Graphique, sorties partielles des positions : chaque palier se règle maintenant **en contrats** (par pas de 0,1). Le pourcentage de la position s'affiche à côté, à 2 décimales, par exemple « 0,1 ct (16,67 %) ». Plus de quantités comme « 0,096 contrat ».
  - Le choix « % de la position » disparaît. Les paliers déjà réglés en % sont convertis en contrats, arrondis au 0,1.
  - Le récapitulatif et les étiquettes du graphique montrent aussi le pourcentage, par exemple « 2R · −0,1 (16,67 %) ».
### Corrigé
- Graphique : si tu tiens un point d'un dessin avec la souris et que tu appuies sur ← ou →, le graphique défile d'une bougie (Maj = 10). Le point tenu reste sous la souris et le reste du dessin ne bouge pas. Avant, tout le dessin se décalait, y compris son point de départ. ↑ et ↓ ne font rien pendant que tu tiens le dessin.

## [1.121.0] — 2026-12-04
### Ajouté
- Graphique, positions longues / courtes : **sorties partielles par paliers de R:R** (Paramètres en entrée › Sorties partielles).
  - Coche « Clôturer une partie de la position à des paliers de R:R », puis règle chaque palier : à quel R (ex. 1R, 2R) et combien clôturer. La quantité se donne en % de la position de départ ou en contrats (0,1 possible). Le reste se clôture à l'objectif ou au stop.
  - Option « Stop au prix d'entrée après le 1er palier ».
  - Sous les paliers, tu vois le prix de chaque palier, le gain de chaque clôture, ce qui reste à l'objectif et le total avec le R:R réel.
  - Sur le graphique, chaque palier a sa ligne (pointillée, puis pleine une fois atteinte) avec une étiquette comme « 1R · −1 ». Le résultat, le montant à l'objectif et le R:R tiennent compte des clôtures partielles, bougie par bougie.
  - « Envoyer en ordre (compte démo) » crée une sortie par palier. Le compte démo clôture chaque partie tout seul et, si l'option est cochée, remonte le stop au prix d'entrée après le 1er palier.

## [1.120.7] — 2026-12-04
### Amélioré
- Graphique, positions longues / courtes : les flèches des champs **Prix** (entrée, niveau de profit, niveau du stop) avancent d'**un tick** (ex. 26870,5 → 26870,75 ou 26870,25 sur NQ) au lieu d'un point entier. Les ticks liés se mettent à jour.
- Même chose dans l'onglet Coordonnées de tous les dessins.

## [1.120.6] — 2026-12-04
### Amélioré
- Graphique, positions longues / courtes : en Risque « Contrats », tu peux mettre de **0,1 à 0,9 contrat** (et plus, par pas de 0,1).
  - Les flèches du champ vont de 0,1 en 0,1 (1 → 0,9 → … → 0,1). Tu peux aussi taper 0,5 directement.
  - La quantité saisie est gardée telle quelle, même si « Précision QTY » est réglée sur 0.
  - En passant de USD ou % à Contrats, la quantité est arrondie au 0,1 inférieur.
  - Sur le graphique et sous le champ, la quantité s'affiche « 0,5 » au lieu de « 0,500 ».

## [1.120.5] — 2026-12-04
### Modifié
- Graphique : par défaut, chaque fenêtre garde **exactement** sa vue d'un onglet à l'autre : zoom, position et échelle de prix, même réglée à la main. C'est aussi le cas au redémarrage de l'app.
- Le réglage « Réinitialiser chaque fenêtre à chaque changement d'onglet (Alt + R) » est maintenant **décoché par défaut** (Réglages › Échelles et lignes). Coche-le seulement si tu veux revenir à Alt + R à chaque changement d'onglet.
### Corrigé
- Échelle de prix réglée à la main : elle se décalait un peu à chaque changement d'onglet. Elle revient maintenant au point près.
- Le zoom et la position n'étaient enregistrés qu'au changement d'onglet. Ils le sont maintenant dès qu'ils changent, et à la fermeture de l'app.

## [1.120.4] — 2026-12-04
### Modifié
- Graphique : le réglage d'onglet devient **« Réinitialiser chaque fenêtre à chaque changement d'onglet (Alt + R) »** (Réglages › Échelles et lignes, activé par défaut).
  - Quand tu ouvres un onglet, une mise en page ou l'app, chaque fenêtre revient sur les dernières bougies avec l'échelle de prix en auto, comme si tu faisais Alt + R dessus.
  - Décoché, chaque fenêtre garde son zoom et son échelle.
### Corrigé
- Graphique : à l'ouverture d'un onglet, des fenêtres pouvaient s'afficher très dézoomées, avec toutes les bougies tassées sur le bord droit (surtout avec « Autoriser le zoom arrière étendu »). La vue est maintenant posée une fois que la fenêtre a sa taille.

## [1.120.3] — 2026-12-04
### Ajouté
- Graphique : **Risque en contrats** dans les positions longues / courtes (Paramètres en entrée). La liste à côté de « Risque » propose maintenant **USD / % / Contrats**.
  - En Contrats, tu tapes directement le nombre de contrats (ex. 1 NQ). La ligne « Risque 0 = quantité fixe » disparaît.
  - Quand tu changes d'unité, la valeur est convertie pour garder la même quantité (ex. 225 USD → 0,4 contrat).
  - Sous le champ, la quantité et le risque réel s'affichent (ex. « Quantité : 1 contrat · risque 562,50 $ (1,13 % du compte) »).
- Réglages › Échelles et lignes : **« Échelle de prix en auto à chaque changement d'onglet »**, activé par défaut. Quand tu ouvres un onglet ou une mise en page, chaque fenêtre repasse en « auto ». Décoché, chaque fenêtre garde l'échelle de prix que tu lui avais donnée.
### Corrigé
- Graphique : au retour sur un onglet, une fenêtre pouvait être affichée en auto avec le bouton « auto » éteint. L'échelle log ou % était aussi perdue.
- Changement de ticker après avoir déplacé le graphique verticalement : l'échelle gardait les prix de l'ancien symbole (ex. NQ vers ES : graphique vide).
- « Envoyer en ordre (compte démo) » depuis une position : la quantité est celle du dessin. Un risque en USD était compté comme un pourcentage du compte, d'où une quantité bien trop grande.

## [1.120.2] — 2026-12-04
### Corrigé
- Graphique : un clic sur un dessin dans l'**arborescence des objets** ne la fait plus remonter tout en haut. Elle reste sur le dessin cliqué, y compris avec Ctrl / Maj + clic, le clic droit et le renommage par double-clic.
- Quand tu sélectionnes un dessin directement sur le graphique, l'arborescence défile jusqu'à lui s'il n'était pas visible.

## [1.120.1] — 2026-12-04
### Corrigé
- Graphique : les symboles **TradingView** (NQ1!, ES1!…) s'affichent de nouveau dans l'app. Depuis la v1.116.7, les graphiques restaient sur « Données indisponibles » avec l'erreur « ENOENT … chart.d.ts not found in app.asar ». L'app essayait de recopier des fichiers d'aide au développement qui ne sont pas dans l'exe ; elle ne recopie plus que les fichiers dont elle a besoin.
- Chaque nouvelle version est maintenant testée avant sa publication : si la bibliothèque TradingView ne se charge pas dans l'app construite, la version n'est pas publiée.

## [1.120.0] — 2026-12-04
### Ajouté
- Graphique : **54 indicateurs de plus**, ceux de la liste « Advanced Charts » de TopstepX / TradingView, dans Indicateurs (Ctrl+K / bouton Indicateurs) :
  - Tendance : ALMA, Double EMA, Triple EMA, moyenne lissée (SMMA), moindres carrés (LSMA), McGinley Dynamic, moyenne adaptative (KAMA), moyenne de Hamming, MA Cross, EMA Cross, MM avec croisement d'EMA, MM double, MM triple, Guppy (GMMA), canal de moyennes mobiles, canal de prix, courbe de régression linéaire, Alligator et Fractales de Williams, prix moyen / médian / typique.
  - Oscillateurs : ADX seul, Chande Momentum (CMO), Coppock, DPO, Fisher, Know Sure Thing, pente de régression linéaire, PPO, Relative Vigor Index, SMI Ergodic (indicateur + oscillateur), True Strength Index, TRIX, Ultimate Oscillator, Vortex, Connors RSI, Trend Strength Index.
  - Volatilité : bandes d'erreur standard, Chande Kroll Stop, volatilité de Chaikin, indice de masse, Relative Volatility Index, erreur standard, volatilité close-to-close et O-H-L-C.
  - Volume : Accumulation / Distribution, oscillateur de Chaikin, Ease of Movement, indice de force d'Elder, Klinger, volume net, Price Volume Trend, oscillateur de volume.

## [1.119.1] — 2026-12-04
### Ajouté
- Graphique : **chaque écran peut montrer les dessins d'une autre unité de temps**. Exemple : tes 3 écrans en 1m, qui montrent chacun ton analyse M, W ou D, sans rien copier-coller. Ce sont les mêmes dessins, pas des copies : une modif dans ton analyse se voit aussi sur les écrans en 1m.
  - Pour tout l'onglet : bouton de mise en page (les carrés) › **Dessins par écran** › « Garder les dessins de l'UT de chaque écran ». Active-le quand les écrans sont encore en M / W / D, puis passe leurs bougies en 1m.
  - Écran par écran : clic droit sur le graphique › **Dessins de l'unité de temps** › M, W, D… (« Celle des bougies » pour revenir comme avant).
  - Une pastille « Dessins M » dans la légende de l'écran rappelle le réglage. Clique dessus pour le changer.

## [1.119.0] — 2026-12-04
### Ajouté
- Graphique : **tous les actifs TradingView** dans la recherche de symbole — actions, futures, forex, crypto, indices, fonds, obligations, données économiques. Nouvelles catégories Actions, Futures, Fonds, Économie ; chaque catégorie lance la recherche TradingView du bon type. On peut aussi taper un symbole complet tel quel (ex. BINANCE:BTCUSDT, NASDAQ:AAPL).
- **Compte TradingView** (Réglages › Symbole) : « Se connecter à TradingView » ouvre la page de connexion TradingView ; une fois connecté, les symboles TradingView chargent l'historique de ton abonnement (sans compte, TradingView ne donne qu'environ 6 400 bougies, soit ~4 jours en 1 min). Les cookies restent dans la session TradingView de l'app.
### Corrigé
- Historique TradingView : arrivé au bout de ce que TradingView sert, le graphique s'arrête proprement au lieu d'attendre.

## [1.118.0] — 2026-12-04
### Ajouté
- Graphique : option « Autoriser le zoom arrière étendu » (Réglages › Échelles et lignes) pour dézoomer beaucoup plus loin, comme sur TradingView.
### Modifié
- Le texte d'un rectangle reste dans le rectangle : s'il ne tient plus (grande taille, gros dézoom), il est masqué jusqu'à ce qu'il retienne.
- Un dessin copié d'un actif et collé sur un autre (ex. NQ → ES) est replacé dans la partie visible du graphique, à la même place à l'écran (plus de rectangle collé à 27 000 sur l'ES à 7 000). Un dessin collé hors de la vue est aussi ramené dans la vue.
- Changer de symbole remet l'échelle de prix en auto, même si « auto » était coupé : on voit tout de suite le prix en cours.
### Corrigé
- Ctrl+C sur un dessin puis Ctrl+V colle bien le dessin, et plus une ancienne capture du graphique restée dans le presse-papiers.

## [1.117.0] — 2026-12-04
### Ajouté
- Nouvelle page **Checklist** (menu Laboratoire, sous Graphique) : checklist pré-trade ICT Kesik (contexte du jour, setup, risque) avec verdict GO / STOP / PAS ENCORE, heure de New York, macro en cours ou prochaine macro, calcul du risque max (10 % de la marge au-dessus du MLL), boutons « Nouveau trade » et « Nouvelle journée ». Les coches repartent à zéro chaque jour (heure NY).

## [1.116.8] — 2026-12-04
### Corrigé
- Windows : la fenêtre de l'app s'attache maintenant à **son icône épinglée** dans la barre des tâches, au lieu d'apparaître sous une icône générique séparée. Le nom affiché sur l'icône devient **Terminal ICT**.
- À faire une seule fois après la mise à jour : détache l'ancienne icône épinglée (clic droit › « Détacher de la barre des tâches »), lance l'app, puis clic droit sur son icône dans la barre des tâches › « Épingler à la barre des tâches ».

## [1.116.7] — 2026-12-04
### Corrigé
- Graphique : symboles TradingView (NQ1!, ES1!…) dans l'app Windows — fini l'erreur « ENOENT … MANIFEST.json » et la fenêtre « A JavaScript error occurred in the main process ». La bibliothèque TradingView est lue dans l'app puis recopiée (empreintes vérifiées) dans le dossier de l'app ; une erreur de chargement ne fait plus planter l'app.

## [1.116.6] — 2026-12-03
### Corrigé
- Écran 4K : l'app ne devrait plus clignoter **sans avoir à couper l'accélération graphique** (qui la rend très lente). Sur un écran 4K, l'app enlève automatiquement les effets de flou transparent, qui saturaient la mémoire graphique et faisaient sauter des morceaux de l'interface. Sur Mac, l'app réserve aussi plus de mémoire graphique. Réglage dans Paramètres › Profil › Application › « Effets allégés (écran 4K) » : Auto (par défaut), Toujours ou Jamais.
- Si tu avais coupé l'accélération graphique à cause du clignotement, réactive-la au même endroit et redémarre l'app.

## [1.116.5] — 2026-12-03
### Corrigé
- Graphique : en dézoomant beaucoup (molette ou pavé tactile), le graphique ne part plus vers la droite en laissant un grand vide après la dernière bougie. Comme sur TradingView, la dernière bougie reste à sa place à droite, et le dézoom s'arrête quand tout l'historique chargé est visible (l'historique plus ancien se charge alors tout seul s'il y en a).

## [1.116.4] — 2026-12-02
### Ajouté
- Graphique : **sélection de plusieurs dessins**, comme sur TopstepX. **Cmd + glisser** (Ctrl + glisser sur Windows) dans le vide trace un rectangle bleu : tous les dessins qu'il touche sont sélectionnés. **Cmd + clic** sur un dessin l'ajoute à la sélection ou l'en retire. Ensuite : glisser un des dessins déplace tout le groupe, Suppr les retire tous, et le clic droit applique l'action à tous. Un clic dans le vide désélectionne.

## [1.116.3] — 2026-12-02
### Modifié
- Graphique : faire défiler la molette ou le pavé tactile **sur l'échelle de prix** (la colonne des prix à droite) **resserre ou étire les prix** autour du curseur, en douceur, comme TradingView. Avant, ça zoomait le temps beaucoup trop vite. Double-clic sur l'échelle ou bouton « auto » pour revenir au réglage automatique.

## [1.116.2] — 2026-12-02
### Modifié
- Graphique : une **image collée suit maintenant le graphique** : elle grandit et rapetisse quand tu zoomes, comme un rectangle (ses coins sont accrochés à l'heure et au prix). Les images collées avant cette version gardent leur taille fixe.
- Graphique : **Texte** et **Texte ancré** s'écrivent directement sur le graphique, comme sur TradingView, avec la police, la taille et la couleur du texte. **Entrée** = nouvelle ligne, **Échap** ou un clic ailleurs = valider. Un texte vide est retiré.
- Graphique : le **zoom à la molette et au pavé tactile** va à la vitesse de TradingView, en suivant l'amplitude du geste. Avant, chaque petit mouvement du trackpad du Mac zoomait d'un cran entier. Sur l'échelle de prix, le zoom se fait autour du bord droit.

## [1.116.1] — 2026-12-02
### Modifié
- Graphique : boutons **Vendre / Acheter** ramenés à la taille de ceux de TradingView (plus compacts, case de quantité plus petite).

## [1.116.0] — 2026-12-02
### Ajouté
- Graphique : **recherche rapide** (**Cmd+K** sur Mac, Ctrl+K sur Windows), comme sur TradingView. Tape « fib », « 15m », « 4h », « NQ », « EMA », « masquer dessins », « paramètres trading »… puis Entrée : l'outil, l'unité de temps, le symbole, l'indicateur ou le réglage s'ouvre directement. Les flèches haut / bas choisissent, Échap ferme.
- Graphique : **coller une image** sur le graphique. Copie une capture (par exemple ton graphique H4) et fais **Cmd+V** sur le graphique : l'image se pose sous la souris. Tu la déplaces en la glissant et tu la redimensionnes par le coin bas-droit (proportions gardées). Aussi dans Annotations › **Image** pour choisir un fichier.
- Graphique : outil **Texte ancré** (Annotations) : un texte fixé à l'écran, qui ne bouge pas quand tu fais défiler ou zoomes le graphique. Tu peux le déplacer en le glissant.
- Graphique : nouvelles entrées dans le **clic droit** : « Ajouter un ordre @ prix… » (ouvre le ticket du compte démo à ce prix, en limite ou stop selon le côté), « Verrouiller la ligne verticale du curseur à cette heure » (une ligne pointillée reste à cette heure sur tous les graphiques) et « Coller le dessin » quand un dessin est copié.

## [1.115.2] — 2026-12-02
### Modifié
- Graphique : boutons **Vendre / Acheter** redessinés comme sur TradingView : plus grands, arrondis, prix en gros, écart au-dessus de la quantité. Ils sont placés **juste sous la ligne du symbole**, et la légende des indicateurs passe en dessous.

## [1.115.1] — 2026-12-02
### Corrigé
- Backtesteur : un fichier de bougies qui contient **plusieurs contrats** (colonne symbol / contract, par exemple MNQU6 et MNQZ6) ne mélange plus les deux. Chaque séance, seul le contrat le plus échangé est gardé, et les écarts de calendrier sont ignorés. Avant, les bougies des deux contrats (≈ 300 points d'écart) s'alternaient et le chart du replay était plein de « tirets ».

## [1.115.0] — 2026-12-02
### Ajouté
- Paper trading : **double-clic sur le SL** (son étiquette ou sa ligne) = stop déplacé à ton **prix d'entrée** (breakeven). Si le prix n'a pas encore dépassé ton entrée, l'app te le dit et ne bouge rien.
### Modifié
- Paper trading : quand tu tires un **TP ou un SL depuis ta position**, une **ligne suit la souris** pendant le glisser, avec le P&L calculé en direct. Avant, seule l'étiquette bougeait.
- Paper trading : sur **Mac**, le nombre de contrats va **de 1 en 1**, sans décimale. Sur Windows, on peut toujours mettre 0,1 contrat.

## [1.114.4] — 2026-12-02
### Ajouté
- Graphique : Paramètres du graphique › Trading › **Étiquettes d'exécution**, pour choisir ce qu'affichent les flèches d'exécution : **Flèche seule**, **Flèche + nombre de contrats** (par exemple « +20 ») ou **Tout** (« Achat 20 @ 27 451 »). Marche pour TopstepX et pour le paper trading.

## [1.114.3] — 2026-12-02
### Modifié
- Graphique : la signature « Inner Circle Trader · @Neal_ICT · date » n'apparaît plus en bas à gauche des **captures d'écran**. Pour la remettre : Paramètres du graphique › Trading › « Signature en bas à gauche des captures ».

## [1.114.2] — 2026-12-02
### Corrigé
- Graphique : le **texte des niveaux du Fibonacci** s'affiche de nouveau. Quand le texte et les étiquettes avaient la même position (par exemple Droite / Milieu), ils se superposaient et le texte était masqué. Il s'affiche maintenant à la suite de l'étiquette, par exemple « 0 · (27363.50) · zob ».

## [1.114.1] — 2026-12-02
### Corrigé
- Graphique : le texte posé **sur** une ligne verticale (par exemple « London Close ») n'a plus de fond. Avant, un rectangle de la couleur du graphique cachait les zones derrière. Maintenant la ligne s'arrête simplement sous le texte, que le texte soit horizontal ou vertical.

## [1.114.0] — 2026-12-01
### Modifié
- Paper trading : quand tu **sors une partie** de la position, ce sont **les derniers contrats ajoutés qui sortent en premier**. Exemple : tu ajoutes 20 contrats, ton prix moyen monte ; tu sors ces 20 contrats, ton prix moyen **revient à ton entrée de départ**. Le P&L de cette sortie est calculé sur le prix de ces 20 contrats. Le total gagné ou perdu une fois à plat ne change pas.
- Paramètres du compte démo › **Sortie partielle** : tu peux remettre l'ancienne règle « Prix moyen inchangé », celle de TradingView et TopstepX.

## [1.113.1] — 2026-12-01
### Corrigé
- Graphique : les **captures d'écran** (appareil photo) ont maintenant les **mêmes couleurs** qu'à l'écran. Les zones semi-transparentes (rectangles derrière le prix, boîtes des indicateurs Pine, oscillateurs) étaient peintes deux ou trois fois et sortaient beaucoup trop vives.

## [1.113.0] — 2026-12-01
### Modifié
- Graphique et Backtesteur : **maintenir Cmd** (Mac) ou **Ctrl** (Windows) **coupe l'aimant** tant que la touche est tenue, comme sur TradingView : tu poses ou déplaces un dessin librement, sans qu'il s'accroche aux bougies. Si l'aimant est coupé, la touche l'active (aimant fort). La mire suit tout de suite, sans devoir bouger la souris.

## [1.112.0] — 2026-12-01
### Ajouté
- Paramètres › Profil › Application : réglage **Accélération graphique**. Si l'app clignote ou affiche des zones blanches sur un écran 4K ou externe, clique sur « Couper et redémarrer » : l'affichage passe par le processeur, sans clignotement. « Réactiver et redémarrer » remet le réglage d'avant.
### Corrigé
- Graphique : les étiquettes des ordres et positions du compte démo (TP, SL, position) n'étaient plus recalculées 60 fois par seconde : elles ne bougent que si le prix, l'échelle ou la taille change. Ça allège beaucoup l'affichage sur les grands écrans (4K).

## [1.111.0] — 2026-12-01
### Ajouté
- Graphique : **texte vertical** sur la ligne verticale (onglet Texte › « Texte vertical »). Le texte se lit le long de la ligne : en haut, au milieu ou en bas, à gauche, sur la ligne ou à droite.
- Graphique : nouvelle fenêtre de réglages du **Fibonacci** (retracement et extension), comme sur TradingView : ligne de tendance (case, couleur, style), lignes des niveaux (épaisseur, style), Prolonger (pas / à gauche / à droite / des deux côtés), niveaux sur deux colonnes, **une seule couleur** pour tous les niveaux, fond avec son opacité, Inverser, Prix, Niveaux en valeurs ou en pourcentages, position des étiquettes et du texte, taille de police. Le texte par niveau, l'ajout et le retrait de niveaux sont gardés.
### Corrigé
- Graphique : avec « Graphique au premier plan », les **captures d'écran** montrent aussi les bougies devant les dessins (comme à l'écran).
- Graphique : sur le Fibonacci et les autres outils à niveaux, le style de ligne choisi dans les réglages change bien les lignes des niveaux.

## [1.110.0] — 2026-12-01
### Ajouté
- Graphique : clic droit sur le graphique › **Ordre de visualisation › Graphique au premier plan** : les bougies passent devant tous les dessins (« Dessins au premier plan » pour revenir). Un dessin peut quand même être remis devant avec son propre menu « Mettre au premier plan ».
- Graphique : réglages du Fibonacci (retracement et extension) : **style de la ligne de tendance** (plein, tirets, pointillés, longs tirets).
### Modifié
- Graphique : le texte d'une **ligne de tendance** (et d'un rayon) suit maintenant **la pente de la ligne**, au lieu de rester à l'horizontale.
- Graphique : le texte des lignes est **plus proche de la ligne**, sans la toucher.
- Graphique : changer la couleur de la ligne ou du fond d'un dessin depuis la barre flottante **garde son opacité** (elle n'est plus remise à 100 %) et l'opacité se règle dans le sélecteur. La bordure d'un nouveau rectangle est à **50 %** d'opacité.

## [1.109.5] — 2026-12-01
### Corrigé
- Graphique : les dessins des scripts Pine (gaps, boîtes, lignes…) ne glissent plus par rapport aux bougies quand tu fais défiler vers le passé et que l'historique se charge ; ils restent ancrés pendant le recalcul.

## [1.109.4] — 2026-11-30
### Corrigé
- Graphique : symboles TradingView (NQ1!, ES1!…) dans l'app Windows — la bibliothèque TradingView est recopiée (empreintes vérifiées) dans le dossier de l'app et chargée dès le démarrage : elle ne dépend plus du dossier temporaire de l'exe portable, qui pouvait disparaître (erreur « ENOENT »).
- Le message « Données indisponibles » s'affiche en entier (retour à la ligne, texte sélectionnable).

## [1.109.3] — 2026-11-30
### Corrigé
- Graphique : les symboles TradingView (NQ1!, ES1!…) affichaient « Données indisponibles — ENOENT » dans l'app Windows : la bibliothèque TradingView est maintenant lue hors de l'archive de l'app (au besoin recopiée une fois dans le dossier de l'app, avec contrôle des empreintes).

## [1.109.2] — 2026-11-29
### Modifié
- Graphique : barre du bas = heure | ETH | **SET** | **B-ADJ** sur un symbole TradingView.
- Un nouvel onglet (ou une nouvelle fenêtre de mise en page) s'ouvre sans l'indicateur Volume.
- La légende affiche « TopstepX » au lieu de « CME » pour les contrats TopstepX (ex. ESZ26 · W · TopstepX).

## [1.109.1] — 2026-11-29
### Corrigé
- Graphique : les boutons **B-ADJ** et **SET** apparaissent dès qu'on choisit un symbole TradingView (ex. NQ1!) dans la recherche ; avant, la barre du bas ne se mettait pas à jour.
### Modifié
- B-ADJ et SET sont placés comme sur TradingView : en bas à droite, juste après l'horloge.

## [1.109.0] — 2026-11-29
### Ajouté
- Graphique : nouvelle source **TradingView** (app Windows). Dans la recherche de symbole (catégorie « TradingView » ou en tapant NQ, ES, YM…), les contrats continus **NQ1!, ES1!, YM1!, RTY1!, GC1!, CL1!…** et les symboles Forex Factory en version TradingView ; d'autres symboles TradingView apparaissent en tapant leur nom.
- Boutons **set** (settlement comme clôture, daily et +, activé par défaut comme sur TradingView) et **B-ADJ** (ajustement des changements de contrat) dans la barre du bas quand le graphique est sur un symbole TradingView, réglés par graphique.
- Les dessins de NQ1! (TradingView) sont les mêmes que ceux de NQ (TopstepX), idem pour ES, YM, etc.
- Données lues par une copie figée et vérifiée chaque jour de la bibliothèque TradingView-API (accès anonyme, lecture seule) : si TradingView change quelque chose, un ticket s'ouvre sur GitHub.

## [1.108.3] — 2026-11-29
### Corrigé
- Paramètres d'un script Pine : un réglage sans titre (titre vide dans le script) n'affiche plus un libellé inventé (« ed 1 », « ce 1 »…), comme sur TradingView.

## [1.108.2] — 2026-11-29
### Modifié
- Graphique : texte des dessins rendu comme sur TradingView. Un texte ne coupe plus que la ligne qui le porte (la ligne s'arrête au texte) : fini le « cadre » vide découpé dans les lignes voisines quand les niveaux (Fibonacci…) sont serrés. Un texte au-dessus ou au-dessous d'une ligne ne la coupe plus. Vaut pour tous les dessins ; l'option « Fond du texte » est retirée (plus utile).

## [1.108.1] — 2026-11-29
### Modifié
- Graphique : « Fond du texte » (onglet Style des dessins) gère maintenant l'espace vide découpé autour du texte (les lignes coupées autour des étiquettes, ex. niveaux Fibonacci). Coché par défaut (comme avant) ; décoché, les lignes passent sous le texte sans trou. Le remplissage coloré de la v1.108.0 est retiré.

## [1.108.0] — 2026-11-29
### Ajouté
- Graphique : option « Fond du texte » (onglet Style de tous les dessins, sauf positions) avec sa couleur (par défaut le fond du graphique) : un fond est dessiné derrière chaque texte du dessin (étiquettes des niveaux Fibonacci, texte des lignes, rectangles…) pour qu'il reste lisible quand il passe sur d'autres lignes. Le fond couvre les dessins placés en dessous (clic droit › Ordre de visualisation pour le mettre au premier plan).

## [1.107.1] — 2026-11-29
### Corrigé
- Graphique : avec un outil de dessin et l'aimant, la mire reste collée à l'OHLC (ex. clôture de la bougie) quand la souris ne bouge plus. Avant, environ 0,5 s après, le rafraîchissement la renvoyait sur la position exacte de la souris et le prix affiché changeait.

## [1.107.0] — 2026-11-29
### Ajouté
- Graphique : la **règle** suit l'aimant (accroche OHLC, Ctrl = aimant fort). Option « Règle aimantée » dans Réglages › Toile (cochée par défaut).
- Arborescence des objets : **glisser-déposer des dossiers** pour changer leur ordre (sur un autre dossier, ou sur « Glisse ici… » pour le mettre en dernier).
- Sélection multiple (Ctrl / Maj + clic) puis clic droit › **Configurations… (n)** : les changements (visibilité par unité de temps, style…) s'appliquent à tous les dessins sélectionnés.
### Modifié
- Un clic sur un dessin dans l'arborescence le sélectionne seulement, sans déplacer le graphique (clic droit › Aller à pour y aller).
- Clic droit › **Créer un groupe de dessins (n)** met toute la sélection dans le nouveau dossier, plus seulement le dessin cliqué.
- Split screen : quand une fenêtre est en zoom, la barre de redimensionnement n'apparaît plus.

## [1.106.1] — 2026-11-29
### Corrigé
- Graphique : le choix **Ligne / Tirets / Pointillés** de la barre flottante marche maintenant sur le **Fibonacci** et les autres outils à niveaux (extension, canal, éventail, cercles, arcs, zones temporelles, Gann) : il change le style des lignes de niveaux.

## [1.106.0] — 2026-11-29
### Ajouté
- Saisonnalité : **historique long** (environ 25 ans de clôtures journalières, Yahoo Finance) pour NQ, ES, YM, RTY, l'or, le pétrole, le dollar, EUR/USD, le Bitcoin… plus de nouveaux choix (Nasdaq 100, S&P 500, Dow Jones, VIX, taux US, argent, gaz, cuivre) et 20 / 25 ans. Les données sont mises à jour chaque soir ; les tout derniers jours viennent des bougies de la page Graphique. La source est indiquée sous le tableau.
- Graphique : **mire aimantée** quand un outil de dessin est choisi (aimant activé) : la mire saute sur le point où l'outil sera posé, avant même de cliquer.
- Graphique : Paramètres › Ligne d'état › **Couleur du texte** de la légende (« ESZ26 · 1m · CME »). En automatique, le texte devient sombre sur un fond de graphique clair, pour rester lisible.
### Modifié
- Graphique : **clic molette sur un dessin = supprimé**, sans devoir le sélectionner avant. La touche **Suppr** (et Retour arrière) supprime aussi le dessin sélectionné : les deux marchent.
- Graphique : fenêtres de **réglages des dessins au style de TradingView** : titre avec crayon, onglets soulignés, champs arrondis, une case par ligne, boutons Annuler / OK. Onglet Texte : couleur, taille, **B** (gras) et ***I*** (italique) sur une ligne, puis le texte, puis « Alignement du texte ».
- Graphique : **icônes des outils** dans le style de TradingView (traits fins, points creux aux extrémités : Fibonacci, rectangle, rayon, chemin…), sauf Position longue / courte.
### Corrigé
- Graphique : **Ordre de visualisation** (clic droit sur un dessin) : « Mettre au Fond » place le dessin **derrière le prix** (les bougies passent devant, ex. un rectangle rempli), « Mettre au premier plan » le remet devant. « Mettre en avant » / « Mettre vers l'Arrière » avancent ou reculent d'un cran entre les dessins, et passent derrière / devant le prix aux extrémités.
- Graphique : un **rectangle prolongé** (vers la droite ou la gauche) tracé de droite à gauche est maintenant rempli depuis son bord gauche, au lieu de démarrer au point de départ.

## [1.105.0] — 2026-11-28
### Ajouté
- Graphique : la case « Étiquettes de prix sur l'échelle (toujours, à la couleur du dessin) » existe maintenant pour **tous les dessins** (onglet Style), plus seulement les positions. Rectangle, tendance, etc. : un prix par point, à la couleur de la ligne. Retracement / extension de Fibonacci : un prix par niveau coché, à la couleur du niveau. Quand le dessin est sélectionné, les étiquettes bleues habituelles reprennent la main. Désactivée par défaut.

## [1.104.0] — 2026-11-28
### Ajouté
- Graphique : renommer un dessin en cliquant sur le **titre de sa fenêtre de paramètres** (ex. « Retracement de Fibonacci » → « Wick Daily »). Le nouveau nom est aussi celui de l'arborescence des objets ; un titre vide remet le nom d'origine.
- Les **modèles de dessin** enregistrent le titre renommé : appliquer le modèle redonne ce titre au dessin.
### Corrigé
- Arborescence des objets : le double-clic sur le nom d'un dessin ouvre bien le renommage (le premier clic redessinait la liste et le double-clic se perdait).

## [1.103.0] — 2026-11-28
### Ajouté
- Graphique : dans les paramètres des dessins Position longue / courte, case « Étiquettes sur l'échelle de prix (toujours, à leurs couleurs) » : l'objectif (couleur de l'objectif), l'entrée et le stop (couleur du stop) restent affichés sur l'échelle de prix, même quand le dessin n'est pas sélectionné. Désactivée par défaut.

## [1.102.3] — 2026-11-27
### Modifié
- Graphique : plus d'ombrage sous la barre d'outils de dessin flottante ni sous la barre des favoris, remplacé par un fin contour.

## [1.102.2] — 2026-11-27
### Corrigé
- Scripts Pine en intraday : ils sont calculés sur au moins les **7 derniers jours** de bougies (ex. 1 min : 9 660 bougies), même si « Bougies calculées » est plus bas. En 1 min, les indicateurs jour par jour (1st p.FVG, NWOG / NDOG…) n'affichaient que le jour en cours ; ils montrent maintenant les mêmes jours qu'en 15 min.

## [1.102.1] — 2026-11-27
### Corrigé
- Scripts Pine en 1 min : les unités supérieures demandées par `request.security` (semaine, jour…) avaient un trou quand le graphique a plus de bougies que la limite des scripts. Les NWOG / NDOG de l'indicateur « NWOG & NDOG » étaient faux ou absents en 1 min ; ils sont maintenant les mêmes qu'en 15 min.

## [1.102.0] — 2026-11-27
### Modifié
- Graphique : la séance **ETH / RTH est propre à chaque fenêtre**. Le bouton ETH / RTH en bas (ou Alt+Maj+E) ne change que la fenêtre active ; le bouton affiche la séance de la fenêtre sélectionnée. Une fenêtre jamais réglée garde la séance de la mise en page.
- Réglages › Symbole › Séance : choix ETH (horaires de trading électronique) ou RTH (9:30 – 16:15 NY) pour la fenêtre active ; « Annuler » remet la séance d'avant.

## [1.101.1] — 2026-11-27
### Corrigé
- Graphique : sur **tous les dessins**, plus aucun trait (ligne du milieu pointillée d'un rectangle, bords, lignes des formes, etc.) ne passe sous le texte. Le trait s'interrompt derrière le texte pour qu'il reste lisible, quelle que soit sa position (avant, ce n'était le cas que pour les lignes avec le texte placé « sur » la ligne).

## [1.101.0] — 2026-11-27
### Ajouté
- Graphique : le compte démo (paper trading) accepte les **quantités fractionnées, de 0,1 à 0,9 contrat** (puis 1,1, 2,5…), par pas de 0,1 — ex. 0,1 NQ = 2 $ le point. Ticket d'ordre, boutons rapides Vendre / Acheter, niveaux de sortie et ordres depuis les outils Position longue / courte. P&L et frais au prorata ; en mode « Risque $ », la taille est arrondie au dixième inférieur (un risque de 200 $ avec un stop à 80 ticks NQ donne 0,5 contrat au lieu d'un refus).

## [1.100.5] — 2026-11-27
### Corrigé
- Ctrl+F : les flèches ↑ / ↓ font défiler jusqu'au mot trouvé, aussi dans l'éditeur Pine et dans les panneaux qui défilent (avant, le résultat était surligné mais restait hors de vue).

## [1.100.4] — 2026-11-27
### Corrigé
- Paramètres d'un script Pine : les champs de texte sur plusieurs lignes (`input.text_area`, ex. les listes de Times et de Macros) s'affichent en zone de texte et gardent leurs retours à la ligne. Avant, changer n'importe quel réglage collait toutes les lignes ensemble et l'indicateur n'affichait plus rien.

## [1.100.3] — 2026-11-27
### Corrigé
- Scripts Pine : le texte des étiquettes en **gras** / *italique* (`text_formatting`) s'affiche enfin comme demandé par le script.

## [1.100.2] — 2026-11-27
### Corrigé
- Scripts Pine : `last_bar_time` est reconnu. Les indicateurs qui s'en servent (ex. « Times & Macros », traits verticaux des heures clés) s'affichent enfin.

## [1.100.1] — 2026-11-27
### Modifié
- Graphique : les lignes des niveaux de **Fibonacci** (et de Gann) s'interrompent aussi derrière leur texte (ex. « 0.75 · FVG »), comme les autres dessins et les scripts Pine.

## [1.100.0] — 2026-11-27
### Ajouté
- Graphique : synchro **« dans des mises en page choisies »** (en plus d'aucune / la mise en page / globale), pour un dessin ou un **dossier** de l'arborescence (clic droit › Synchronisation).
- Réglages d'un dessin : onglet **Synchronisation** (à droite de Visibilité), enregistré dans les **modèles** (ex. un modèle qui crée ses dessins déjà en synchro globale).
- **Sélection multiple** (Ctrl / Maj + clic dans l'arborescence) : synchro, verrouiller, cacher, cloner, retirer s'appliquent à tous les dessins sélectionnés.
- **Écrans partagés redimensionnables** : glisser la séparation entre deux graphiques (gauche / droite, haut / bas) ; double-clic = parts égales ; gardé par mise en page.
- Position longue / courte cliquée avec le panneau Trading ouvert : l'**aperçu du ticket s'aligne** sur son entrée, son TP et son SL (et suit si on la déplace).
### Modifié
- **ETH / RTH** propre à chaque mise en page / onglet.
- La **position du compte démo** reste visible sur tous les graphiques de son symbole (plus seulement le graphique actif).
- Onglet **épinglé** : garde son titre.
- **Plus de croix** sur les onglets (fermer : clic droit › Fermer l'onglet, Ctrl+W ou clic molette).
- Texte **au milieu** d'une ligne (dessins et scripts Pine) : la ligne s'interrompt derrière le texte au lieu de passer dessous ; plus de fond ni de contour autour des textes.

## [1.99.0] — 2026-11-25
### Ajouté
- **Quoi de neuf** : après chaque mise à jour, une fenêtre montre une seule fois les nouveautés de la version installée. Elles restent à revoir dans Paramètres › Profil › Application (« Quoi de neuf dans la vX », avec les versions précédentes), sur l'app comme sur le web.

## [1.98.0] — 2026-11-25
### Ajouté
- Nouvelle page **Laboratoire › Saisonnalité** (comme les « Seasonals » de TradingView) : une courbe par année (variation depuis la clôture de l'année précédente), moyenne des années complètes, choix 3 / 5 / 10 / 15 ans, années masquables, info-bulle au survol, et tableau des **variations mensuelles** (moyenne, % de mois positifs). Bougies journalières de la page Graphique (CSV / TopstepX sur l'app, Forex Factory sur le web).
- Graphique : **position du texte** sur le rectangle, les lignes de tendance, rayons, lignes horizontales / verticales (Texte › Position du texte : Haut / Milieu / Bas et Gauche / Centre / Droite).
- Graphique : Paramètres › Trading › **Exécutions affichées** = TopstepX + Paper Trading, TopstepX seulement ou Paper Trading seulement (marques du compte de paper trading choisi sur le graphique).
### Modifié
- macOS : plus de fenêtre « Inner Circle Trader veut utiliser… Safe Storage » au lancement. Les secrets (token Notion, jeton TopstepX, clé Claude, config du copier) sont chiffrés avec une clé rangée une fois dans le trousseau (desktop/secret.js) ; la demande peut apparaître **une dernière fois** au premier lancement de cette version, et les connexions des sites intégrés (TopstepX, X…) peuvent être à refaire une fois.
- Graphique : la **bulle OHLC** n'apparaît qu'après un appui long sans bouger et disparaît dès que la souris bouge.
- Graphique : raccourcis des **lignes verticale (Alt+V), horizontale (Alt+H), rayon horizontal (Alt+J) et ligne croisée (Alt+C)** = la ligne est posée tout de suite sous la souris, sans clic.
- Graphique : textes des niveaux de **Fibonacci** sans rectangle couleur du fond derrière.

## [1.97.0] — 2026-11-24
### Ajouté
- Page Graphique : bouton **Paper Trading** à droite d'« Aller à » (barre du bas) = panneau façon TradingView : **plusieurs comptes de paper trading** (liste, Créer un compte…, changer de compte), P&L non réalisé / réalisé, Actif, Marge du compte, Fonds disponibles, Marge de sécurité, onglets Positions / Ordres / Historique, « Faites un trade pour commencer » avec Sell / Buy. **Paramètres du compte** : nom, effet de levier, commission par contrat, réinitialiser, supprimer. Aucun vrai ordre ; seul le compte choisi exécute ses ordres.
- **Heures à venir** sur l'échelle de temps, à droite de la dernière bougie (comme TradingView).
- **Trait des news : visibilité par unité de temps** (panneau Actualités › Visibilité…, ou Paramètres › Événements) : par exemple seulement en 1 minute.
- Paramètres › Toile : case pour **couper la bulle OHLC** du clic gauche maintenu.
### Modifié
- **Barre de droite** aux icônes de TradingView (liste, réveil, calques, calendrier) ; **Détails du symbole** et **Raccourcis clavier** en bas ; icône **Fenêtre de données** retirée (onglet de l'arborescence).
- Bouton **Graphique / TradingView** retiré : « Voir sur TradingView » ouvre le site à part.
- **Positions longue / courte** : la partie parcourue prend la couleur de sa zone (plus de voile gris) ; une zone objectif / stop à 0 % d'opacité repart sur les couleurs de TradingView, et choisir une couleur quand l'opacité est à 0 la remet à 25 %.
- **Dossiers de l'arborescence par mise en page** : un dossier créé dans une mise en page n'apparaît plus dans les autres (sauf s'il y contient des dessins synchronisés).
- **Changement d'onglet / de mise en page** : chaque graphique retrouve son zoom et sa position (plus de dézoom en revenant sur un onglet).
### Corrigé
- Étiquettes des niveaux de Fibonacci (« 0.5 · FVG »…) illisibles en dézoomé : celles qui se chevauchent ne sont plus dessinées les unes sur les autres (premier et dernier niveaux toujours affichés).

## [1.96.0] — 2026-11-24
### Ajouté
- Page Graphique : **arborescence façon TradingView** : onglets « Arborescence d'objets / Fenêtre de données », barre d'icônes (Créer un groupe de dessins, Cloner / Copier, Déplacer vers : groupe ou ordre de visualisation, Gérer les dessins de la mise en page), ligne du symbole, indicateurs, dessins et groupes-dossiers repliables ; œil / cadenas / corbeille au survol, éléments masqués grisés.
- **Gérer les dessins de la mise en page** : filtres Synchronisé globalement / dans la mise en page / Non synchronisé, dessins rangés par symbole avec leur date de création, suppression d'un dessin ou de tout un symbole.
- **Clic gauche maintenu** sur le graphique = bulle Ouverture / Haut / Bas / Fermeture de la bougie sous le curseur (sans les indicateurs).
### Modifié
- Réglages d'un dessin : plus besoin de cliquer OK, fermer la fenêtre (×, Échap, clic à côté) garde les changements ; seul « Annuler » les retire.

## [1.95.2] — 2026-11-24
### Corrigé
- Page Graphique **responsive** : la barre du haut ne se chevauche plus quand la fenêtre est étroite. Selon la largeur, les textes (Alerte, Replay, Indicateurs, nom de la mise en page, Graphique / TradingView) puis les boutons secondaires (annuler / rétablir, modèles, comparer, plein écran, unités au-delà de 4…) se retirent ; le panneau de droite passe par-dessus le graphique au lieu de l'écraser.

## [1.95.1] — 2026-11-24
### Ajouté
- Raccourcis clavier de la page Graphique : bouton **+** pour **ajouter** un raccourci à une action (plusieurs par action, ex. Suppr + clic molette) ; un clic sur un raccourci le **retire**. « Modifier » remplace toujours par un seul.

## [1.95.0] — 2026-11-24
### Ajouté
- Page Graphique : **intensité de l'aimant en %** (menu de l'aimant › « Intensité personnalisée… », 100 % = se colle toujours).
- Dessin sélectionné + **flèches du clavier** = le dessin bouge (↑ ↓ d'un tick, ← → d'une bougie, Maj = ×10) au lieu du graphique.
- **Position longue / courte façon TradingView** : onglet « Paramètres en entrée » (taille du compte, taille du lot, risque en USD ou %, prix d'entrée, effet de levier, profit et stop en ticks ou en prix, précision de la quantité) ; Style (lignes, couleurs du stop / de l'objectif, texte, étiquettes de prix, Stats, mode compact, toujours afficher les statistiques). Sans le curseur dessus, seules les zones s'affichent.
- **Visibilité de tous les dessins** comme TradingView : Ticks, Secondes, Minutes, Heures, Jours, Semaines, Mois (chacun avec une plage min / max à curseurs), Ranges.
- **Synchro en direct des dessins** entre deux fenêtres de l'app (même mise en page / onglet détaché).
- **Clic molette** utilisable comme raccourci (avec Ctrl / Alt / Maj) dans la fenêtre des raccourcis clavier.

## [1.94.7] — 2026-11-24
### Corrigé
- Page Graphique : la **ligne horizontale du curseur** disparaissait sur les bougies quand l'onglet avait un 2e graphique (même caché par l'agrandissement) : ce graphique recopiait son propre curseur sur celui sous la souris. Seul le graphique sous la souris recopie maintenant son curseur.
- Onglets : un graphique agrandi (Alt + clic) le reste quand on revient sur son onglet.

## [1.94.6] — 2026-11-24
### Modifié
- Page Graphique : la ligne de tendance (rayon, ligne étendue, ligne d'info…) se met à plat au même prix avec **Maj** maintenu (au lieu d'Alt), comme sur TradingView.

## [1.94.5] — 2026-11-24
### Ajouté
- Page Graphique : **Alt maintenu** pendant le tracé d'une ligne de tendance (ou rayon, ligne étendue, ligne d'info…) ou pendant le déplacement d'un de ses points = la ligne se met **à plat, au même prix** que l'autre point.

## [1.94.4] — 2026-11-24
### Corrigé
- Page Graphique : **Alt+R** (recentrer) et les autres raccourcis Alt remarchent. Un clic sur un graphique lui rend le clavier (l'éditeur Pine ou un champ ne le garde plus), et l'app Windows n'a plus de menu caché qui pouvait intercepter Alt+lettre (F12 ouvre toujours les outils de développement).

## [1.94.3] — 2026-11-24
### Ajouté
- Page Graphique : Paramètres › **Scripts Pine** : nombre de **bougies calculées** par indicateur (1 000 → 20 000, défaut 5 000) et **temps maximum** par calcul (8 s → 2 min, défaut **30 s** au lieu de 8 s ; le calcul se fait dans un fil à part, l'app ne gèle pas). `calc_bars_count` de `indicator()` est respecté. Le message « Script trop lent » dit comment régler.

## [1.94.2] — 2026-11-24
### Corrigé
- Page Graphique : souris immobile sur les bougies, la **ligne horizontale du curseur** (et son prix sur l'échelle) est remise toutes les 250 ms et après chaque rechargement des bougies : les mises à jour en direct ne l'effacent plus.

## [1.94.1] — 2026-11-24
### Ajouté
- Compte démo de la page Graphique : **thème des ordres** dans Paramètres › Trading : **TradingView** ou **TopstepX** (étiquettes « | ~ -$442.00 | 2 | × », position « | $426.00 | -2 | × », vert / rouge vifs, bordures noires, lignes TopstepX).
- Aperçu de l'ordre limite / stop du ticket : l'**entrée, le TP et le SL se glissent** sur le graphique (le ticket se met à jour ; une entrée glissée de l'autre côté du prix passe de limite à stop comme sur TradingView) ; bouton **×** au bout de l'étiquette = annuler l'aperçu (retour à un ordre au marché).
- Onglets : bouton **Nouvelle fenêtre** à droite de la barre (comme TradingView) ; dans une fenêtre secondaire, bouton **Fermer cette fenêtre** : un clic gauche ferme seulement cette fenêtre, l'app reste ouverte.
### Corrigé
- Ligne horizontale du curseur qui s'effaçait encore quand la souris était sur les bougies (mise à jour d'un panneau ou d'un script Pine).

## [1.94.0] — 2026-11-24
### Ajouté
- Page Graphique : **onglets façon TradingView** au-dessus de la barre d'outils. Bouton « + » = nouvel onglet (Maj + clic = nouvelle fenêtre), glisser-déposer pour réordonner, clic molette pour fermer. Clic droit : Nouvel onglet (Ctrl+T), Dupliquer (Ctrl+U), Recharger (Ctrl+R), Copier le lien (TradingView), Épingler / Désépingler, Détacher l'onglet (nouvelle fenêtre), Personnaliser le titre, Déplacer l'onglet › Créer un nouveau groupe, Fermer (Ctrl+W), **liaison** par couleur avec Symbole / Intervalle / Temps / Plage de dates. Ctrl+Tab / Ctrl+Maj+Tab = onglet suivant / précédent.
- **Groupes d'onglets colorés** : nom + couleur (7 couleurs rapides ou toute la palette avec code hexadécimal), clic pour replier / déplier, clic droit pour renommer, changer la couleur, dégrouper ou fermer le groupe.
- Dessins : **synchronisation** comme TradingView dans le clic droit : Pas de synchronisation (ce graphique), Synchroniser dans la mise en page (par défaut), Synchroniser globalement. Les nouveaux dessins restent dans leur mise en page / leur onglet et n'apparaissent plus dans les autres. Les anciens dessins restent globaux.
- Dessins : **Ancrer** (fixé à l'écran), menu « Modèle » (ex-« Espace de Travail »).
- Dessins : le **dernier style utilisé** de chaque outil (modèle appliqué ou réglages changés) est repris par le prochain dessin, même après avoir fermé l'app.
- **Double-clic sur un NWOG / NDOG** (boîte d'un script Pine) : Modifier / prolonger ce gap (rectangle modifiable à la même place), Activer les STDV (Fibonacci 0 = haut, 1 = bas, 0,5 = CE, projections 1 → 5 par pas de 0,5 des deux côtés), ou les deux.
- Compte démo : **P&L affiché pendant le glisser** du TP / SL ; TP / SL d'un ordre limite / stop pas encore exécuté = P&L depuis son entrée ; **aperçu** de l'ordre limite / stop du ticket avec ses TP / SL (option dans Paramètres › Trading).
### Modifié
- Ordres et positions aux couleurs de TradingView : achat bleu, vente rouge (position comprise), TP vert, SL rouge.
- Poignées des dessins toujours rondes.
- App Windows : plus de barre de menus avec Alt ; Ctrl+R / Ctrl+W ne rechargent / ferment plus la fenêtre sur la page Graphique (onglets). Ailleurs, Ctrl+R recharge toujours l'app.
### Corrigé
- Capture d'écran : les **dessins**, les dessins des scripts Pine et les étiquettes du compte démo sont maintenant dans l'image.
- La ligne horizontale de la mire ne disparaît plus au bout d'une seconde (mise à jour en direct).
- Changement d'onglet / de mise en page : le graphique n'est plus écrasé à droite (vue recentrée).

## [1.93.1] — 2026-11-23
### Corrigé
- Page Graphique et Backtesteur : la mire (étiquette de prix sur l'échelle) et les prix affichés avancent maintenant **de tick en tick** (0.25 sur NQ / ES / MNQ / MES : 25875.75 et plus 25875.66). Le format de prix arrondit au tick du symbole.

## [1.93.1] — 2026-11-23
### Ajouté
- Moteur Pine de la page Graphique : `request.security` vers une unité supérieure (W, D, 4 h…) a maintenant l'**historique d'avant le graphique** (bougies 1 h de l'app), comme sur TradingView. Ex. : en 1 min, `open[30]` du weekly est disponible alors que le graphique n'a que quelques jours.

## [1.93.0] — 2026-11-23
### Ajouté
- Moteur Pine de la page Graphique : **`request.security_lower_tf`** (bougies 1 min du même symbole, flux m1 partagé, recalcul quand de nouvelles bougies arrivent), avec les tuples (`[time, open, high, low, close]`). Un script peut ainsi garder les FVG / niveaux du 1 min sur un graphique 5 min, 15 min, 1 h…
### Corrigé
- `request.security` / `security_lower_tf` : `syminfo.tickerid` d'un CSV importé (`CSV:…`) est reconnu comme le symbole du graphique.

## [1.92.3] — 2026-11-23
### Ajouté
- Scripts Pine de la page Graphique : `chart.left_visible_bar_time` / `chart.right_visible_bar_time` donnent maintenant les vraies bougies au bord gauche / droit de l'écran (avant : première / dernière bougie chargée). Les scripts qui les lisent sont recalculés quand tu fais défiler le graphique (textes alignés sur le bord droit, comme sur TradingView).

## [1.92.2] — 2026-11-23
### Corrigé
- Scripts Pine (page Graphique et Backtesteur) : les étiquettes `label.style_label_lower_left / lower_right` s'affichent maintenant **au-dessus** du point et `upper_left / upper_right` **en dessous**, comme sur TradingView (c'était inversé).

## [1.92.1] — 2026-11-23
### Ajouté
- Fenêtre de paramètres d'un script Pine : les entrées dont le groupe commence par « Style » (ex. `group = "Style · Étiquettes"`) s'affichent dans l'onglet **Style**, sous leur nom sans le préfixe, comme les couleurs et les cases d'affichage sur TradingView.

## [1.92.0] — 2026-11-23
Page Graphique : indicateurs façon TradingView (légende, menu ⋯, paramètres, couleurs).
### Ajouté
- Légende d'un indicateur : bouton **Code source** `{}` entre l'œil et l'engrenage (ouvre le script dans l'Éditeur Pine ; grisé pour les indicateurs intégrés).
- Menu **⋯** comme TradingView : Ajouter une alerte pour …, Ajouter un indicateur/une stratégie à …, favoris, **Ordre de visualisation**, **Visibilité des intervalles**, **Déplacer vers** (panneau principal / nouveau panneau), **Épingler à l'échelle** (droite / gauche / sans échelle), Code source…, Copier (Ctrl+V pour coller sur un graphique), Dupliquer, Cacher, Retirer, Arborescence d'objets, Configurations….
- Fenêtre de paramètres façon TradingView : onglets **Paramètres en entrée** (groupes, entrées sur une même ligne, info-bulles ⓘ, liste des unités de temps), **Style** (couleur, épaisseur, type, **style du trait : Plein / Pointillés / Tirets**, valeurs dans la ligne d'état) et **Visibilité** (Ticks, Secondes, Minutes, Heures, Jours, Semaines, Mois, Ranges avec curseurs min / max).
- Bouton **Configurations** en bas de la fenêtre : modèles par indicateur (Enregistrer sous…, appliquer, supprimer), **Réinitialiser les paramètres**, **Sauvegarder comme Paramètres par Défaut** (appliqués à chaque nouvel ajout de l'indicateur), revenir aux paramètres d'origine. Annuler revient toujours à l'état d'avant l'ouverture.
- **Sélecteur de couleur TradingView** pour toutes les couleurs de la page Graphique (réglages, indicateurs, dessins) : palette, couleurs perso avec « + » (carré de couleur, teinte, champ hex, Ajouter ; clic droit pour en retirer une), opacité en %.
### Corrigé
- Le bouton « Par défaut » de l'ancienne fenêtre remettait les anciennes valeurs ; les styles des tracés Pine visaient le mauvais tracé quand un plot était masqué (`display.none`).

## [1.91.0] — 2026-11-22
Menus contextuels : plus jamais coupés à droite.
### Corrigé
- Page Graphique et Backtesteur : un menu ouvert près du bord droit (Arborescence des objets, liste de surveillance…) s'ouvre maintenant **à gauche du clic**, et ses sous-menus (Espace de Travail, Ordre de visualisation, Visibilité des intervalles…) s'ouvrent à gauche s'il n'y a pas la place à droite, sans barre de défilement horizontale.

## [1.90.0] — 2026-11-22
Arborescence des objets : clic droit = menu façon TradingView.
### Ajouté
- Backtesteur et page Graphique : un clic droit sur un dessin dans l'**Arborescence des objets** ouvre le même menu que sur le graphique (alerte, Espace de Travail, Ordre de visualisation, Visibilité des intervalles, groupe, cloner, copier, renommer, verrouiller, cacher, retirer, aller à, configurations), avec le même style.
- Clic droit sur un groupe : Renommer, Verrouiller, Cacher, Dégrouper, Retirer le groupe, dans le même style.

## [1.89.0] — 2026-11-22
Backtesteur : menu clic droit des dessins identique à TradingView.
### Ajouté
- Clic droit sur un dessin du Backtesteur : Ajouter une alerte pour … (alerte de prix au niveau du dessin), **Espace de Travail** (Sauvegarder Sous…, Appliquer paramètres par Défaut, tes modèles), **Ordre de visualisation** (premier plan, fond, en avant, vers l'arrière), **Visibilité des intervalles** (actuel et supérieur, actuel et inférieur, actuel uniquement, tous), Créer un groupe de dessins, Cloner, Copier, Renommer, Verrouiller, Cacher, Retirer, **Aller à …**, Configurations…, avec les icônes et sous-menus au survol comme TradingView (la page Graphique l'avait depuis la v1.80).

## [1.88.1] — 2026-11-22
### Corrigé
- Page Graphique : plus de trait horizontal sous la ligne d'état (nom du symbole, OHLC) en haut du graphique. Le style des lignes du menu « Disposition » (avec un séparateur) s'appliquait aussi à la ligne d'état.

## [1.88.0] — 2026-11-22
Page Graphique : onglet **Réglages › Trading** complété comme TopstepX (compte démo, aucun vrai ordre).
### Ajouté
- **Général** : Boutons Buy/sell sur le graphique, Trading en un clic (décoché = confirmation avant de passer, modifier, annuler un ordre ou fermer / retourner une position), Son d'exécution (volume + son : Mince, Clic, Cloche, Carillon, Caisse, bouton ▶ pour écouter), Afficher uniquement les notifications de rejet.
- **Apparence** : Positions et ordres (afficher / masquer les lignes et étiquettes du compte démo), Bouton de position inversée, Commandes de trading (Toujours visible / Visible avec déplacement de la souris / Masqué), Ordre de projet pour les ordres au marché (les boutons Buy/sell posent d'abord un ordre de projet sur le graphique, envoyé par son bouton Acheter / Vendre), Valeur des profits et pertes séparée Positions / Brackets (Argent, Ticks, Points, Pourcentage), Lignes de prix étendues sur toute la largeur du graphique, Alignement de l'ordre et de la position (Droite / Centre / Gauche), Ordres, exécutions et positions dans les captures de graphique.
### Modifié
- Les options « Boutons Vendre / Acheter » et « Confirmer chaque ordre » du menu ⚙ du panneau Trading utilisent maintenant ces réglages (anciens choix repris automatiquement).

## [1.87.1] — 2026-11-22
### Corrigé
- Page Graphique : on peut se balader librement sur le graphique — glisser vers le haut / le bas déplace aussi les prix (avant, l'échelle restait en automatique et seul le défilement horizontal marchait). Le bouton **auto** (en bas à droite) ou un double-clic sur l'échelle des prix remet l'échelle automatique.

## [1.87.0] — 2026-11-22
Données de marché : synchro corrigée, option « Écarter les données douteuses », réparation de l'historique.
### Corrigé
- Synchro des bougies m1 TopstepX : les dernières bougies renvoyées par l'API History pour chaque bloc de 15 jours étaient parfois fausses (prix d'autres contrats en « escalier » de -217 / -247 / -289 pts, une fois tous les 15 jours environ) ; les 15 dernières bougies de chaque bloc sont maintenant jetées et retéléchargées au début du bloc suivant, puis chaque bloc est nettoyé avant d'être écrit.
### Ajouté
- Option **« Écarter les données douteuses »** (activée par défaut ; Backtesteur : bouton « Données : nettoyées ✓ / brutes » de la barre des données ; page Graphique : menu des unités de temps). Appliquée à toutes les lectures m1 / 1 s (Graphique, Backtesteur, Backtest auto Pine) par `desktop/marketdata.js` (`cleanBars`, testée) : bougies hors séance CME (week-end), sauts aberrants qui reviennent (fins de bloc corrompues, contrat secondaire pendant un rollover), sauts impossibles (> 600 pts), séances clairsemées (< 600 bougies m1, sauf la première et la dernière lues). Les vrais gaps (réouvertures, changement de contrat) sont gardés. Réglage dans `userData/data-clean.json`.
- Bouton **« Réparer l'historique »** (Backtesteur) : retélécharge tout l'historique m1 NQ / ES depuis TopstepX avec la synchro corrigée ; les anciens fichiers sont gardés dans `data\\_avant_reparation_AAAA-MM-JJ`.

## [1.86.1] — 2026-11-22
### Modifié
- Page Graphique : boutons de navigation du graphique (−, +, ‹, ›, réinitialiser) en noir sur fond clair, plus lisibles.

## [1.86.0] — 2026-11-22
Page Graphique, compte démo : position et ordres façon TradingView sur le graphique.
### Ajouté
- Ligne de position : boutons **×** (fermer) et **⇅** (retourner), étiquette **qté | P&L en USD** en direct ; étiquettes **TP** et **SL** à **glisser depuis l'entrée** pour poser un take profit / stop loss (toute la position, TP et SL en OCO).
- Lignes d'ordres (TP vert, SL rouge, limites / stops) avec étiquette **qté | P&L au prix de l'ordre** à glisser pour déplacer l'ordre, et **×** pour l'annuler.
- **Clic droit** sur le graphique : « Vendre 1 MNQZ26 @ prix limite » / « Acheter … stop » au-dessus du prix, « Acheter … limite » / « Vendre … stop » en dessous.
### Modifié
- Boutons Vendre / Acheter du graphique plus petits.

## [1.85.0] — 2026-11-22
Page Graphique : **compte démo** (paper trading) façon TradingView — trader depuis le graphique sans argent réel.
### Ajouté
- Panneau de droite **Trading** (icône $) : bloc **Vendre / Acheter** avec Bid, Ask et écart ; onglets **Marché / Limite / Stop** ; prix saisi en prix ou en ticks (⇄, « Ask + 10 ») ; **Quantité** en contrats ou au **Risque $** (contrats calculés avec le stop loss) ; valeur du contrat, solde disponible, valeur du tick ; **Sorties** take profit / stop loss avec interrupteurs, en prix ou en ticks, **Risk / Reward**, **+ Ajouter un niveau** (plusieurs TP / SL avec leur quantité) ; **Réglages avancés** : durée de validité Jour (17:00 NY) / Semaine (vendredi 17:00 NY) / Jusqu'à annulation ; gros bouton « Acheter 1 NQZ26 @ prix LIMITE ».
- Compte démo : solde, P&L latent et réalisé, positions (Fermer), ordres en cours (modifier, annuler), **Tout fermer**, historique des trades ; menu ⚙ : boutons sur le graphique, confirmation, écart Bid / Ask (ticks), frais par contrat, **Réinitialiser le compte** (solde de départ au choix, 100 000 $ par défaut).
- Boutons **VENDRE / ACHETER** sur le graphique actif avec la quantité au milieu (un clic = ordre au marché), comme TradingView.
- Lignes de la position et des ordres (TP vert, SL rouge) sur le graphique ; **glisser une ligne** modifie le prix de l'ordre.
- Dessins **Position longue / courte** : menu du dessin › **Envoyer en ordre (compte démo)**.
- Moteur `grPaper` (pur, testé par `tools/check.js`) : exécution au Ask / Bid, limites et stops déclenchés par le prix en direct, sorties activées à l'exécution, TP / SL en OCO, position nette (moyenne, retournement), frais. Marche sur le site web et dans l'app ; aucun vrai ordre n'est envoyé. Données : localStorage `gr-paper` (compte) et `gr-trade` (ticket).

## [1.84.0] — 2026-11-22
Moteur Pine : plusieurs positions à la fois.
### Ajouté
- Stratégies Pine : `pyramiding` pris en compte — plusieurs entrées ouvertes en même temps (une par identifiant), chacune avec ses propres sorties `strategy.exit(from_entry=…)` (TP / SL calculés depuis son prix d'entrée) et son propre trade dans les stats ; plusieurs ordres peuvent être remplis dans la même bougie. Une entrée en sens inverse clôture d'abord les positions ouvertes (position nette, comme sur un compte futures). `strategy.opentrades`, `strategy.opentrades.entry_id(k)`, `entry_price(k)`, `entry_bar_index(k)`, `entry_time(k)`, `size(k)`, `profit(k)` et `strategy.openprofit` gèrent chaque position ouverte. Scripts à une seule position : résultats inchangés.

## [1.83.0] — 2026-11-22
Page Graphique : les stratégies Pine gardent le calcul m1 sur toutes les unités de temps.
### Ajouté
- Une stratégie Pine (`strategy()`) affichée en 2 min … 4 h est calculée sur les bougies **m1** du même contrat (mêmes trades, win rate, P&L qu'en 1 minute ; avant, en 15 min, TP et SL dans la même bougie faussaient tout), puis reportée sur les bougies du graphique : flèches d'entrée / sortie, lignes, labels, fonds, plots (dernière valeur de chaque bougie) et tableau. Les indicateurs (`indicator()`) restent calculés sur l'unité affichée. Désactivable : localStorage `gr-pine-m1` = `"0"`.

## [1.82.0] — 2026-11-22
Backtesteur : backtest automatique d'un script Pine `strategy()`.
### Ajouté
- Pages **Stratégies** et fiche d'une stratégie : bouton **🧪 Backtest auto Pine**. Choisis un script Pine de stratégie, l'actif (NQ / MNQ / ES / MES), la période et la fiche de stratégie : le script est rejoué bougie par bougie sur les bougies m1 des CSV (data_csv / data) dans le Web Worker Pine, avec les mêmes règles que la page Graphique. Résultats affichés (trades, win rate, P&L net, profit factor, drawdown, solde final), puis **Enregistrer dans le Journal backtest** : les trades (sens, quantité, entrée / sortie, frais, risque initial R, MAE / MFE, raison TP / SL) apparaissent dans Testing (Tableau de bord, Trades, Analytique) et dans la fiche de la stratégie. Réglages gardés (localStorage `bt-pineauto`).
- Bougies lues : toujours celles de NQ / ES (historique complet, mêmes prix que MNQ / MES), P&L à la valeur du contrat choisi (avant : le fichier MNQ, qui a des trous, était lu pour MNQ).
- Bougies isolées hors séance CME (quelques ticks le samedi / dimanche dans les données TopstepX) ignorées par ce backtest.
### Modifié
- Moteur Pine : chaque trade de stratégie garde sa quantité, ses frais, sa raison de sortie et son risque initial.

## [1.81.0] — 2026-11-22
Page Graphique : 1 an d'historique pour backtester les stratégies Pine.
### Ajouté
- Menu des unités de temps : **Historique chargé : 5 000 bougies / 1 an**. Sur « 1 an », les graphiques de 1 à 59 minutes chargent environ 400 jours depuis les CSV (`data_csv` / `data`) au lieu de 5 000 bougies (≈ 3,5 jours en 1 min) : une stratégie Pine voit toute l'année. Réglage gardé (localStorage `gr-hist-1y`).
### Corrigé
- Pine : une **stratégie** (`strategy()`) calcule maintenant sur tout l'historique chargé, plus seulement sur les 5 000 dernières bougies (un indicateur garde cette limite) ; délai de calcul porté à 120 s.
- Pine, moteur de stratégie : TP / SL de `strategy.exit(profit=, loss=)` calculés depuis le **prix d'entrée réel** (avant : depuis la clôture de la bougie précédente, d'où des pertes énormes) ; ordre limite / stop déjà dépassé à l'ouverture = rempli à l'ouverture ; sur la bougie d'entrée, pas de sortie au prix d'ouverture et, après une entrée en cours de bougie, SL d'abord puis TP seulement si la clôture est repassée du bon côté.
- Pine, moteur de stratégie : `default_qty_value`, `commission_type` / `commission_value` (frais aller-retour), `slippage` (sur le SL), `strategy.grossprofit`, `strategy.grossloss` et `strategy.max_drawdown` pris en compte (avant : toujours 0).
- Pine : `bgcolor` dessine un seul rectangle par plage de bougies de même couleur (plus de rayures au dézoom ; plages calculées une fois puis seules les plages visibles sont dessinées : déplacement du graphique fluide).
- Page Graphique, historique « 1 an » : plus de chargement automatique de bougies plus anciennes au bord gauche (chaque ajout redessinait ~600 000 bougies et relançait les stratégies, d'où le lag en allant vers la gauche).
- Page Graphique : les flèches d'entrée / sortie des stratégies Pine s'affichent aussi quand le calcul se termine en arrière-plan.

## [1.80.0] — 2026-11-21
Page Graphique : dessins et logos comme TradingView.
### Ajouté
- Menu du dessin (clic droit / ⋯) identique à TradingView : Ajouter une alerte pour … (Alt + A), **Espace de Travail** (Sauvegarder Sous…, Appliquer paramètres par Défaut, tes modèles), **Ordre de visualisation** (premier plan, fond, en avant, vers l'arrière), **Visibilité des intervalles** (actuel et supérieur, actuel et inférieur, actuel uniquement, tous), Créer un groupe de dessins, Cloner, Copier, Renommer, Verrouiller, Cacher, Retirer, **Aller à …**, Configurations….
- Barre flottante du dessin sélectionné au style TradingView : poignée, modèles, couleur de ligne (crayon), de fond (pot de peinture) et du texte (T) avec la couleur soulignée, épaisseur et style de ligne en menus visuels, configurations, alerte, verrou, retirer, plus.
- Logos des contrats comme TradingView : NQ / MNQ (Nasdaq 100) et ES / MES (S&P 500) dans la légende, la liste de surveillance et la recherche de symboles.
### Modifié
- Barre d'outils de gauche : la barre des favoris a une icône en étoile ; le bouton Arborescence (déjà dans le panneau de droite) est retiré.

## [1.79.0] — 2026-11-21
Page Graphique : dispositions et barre d'outils comme TradingView.
### Ajouté
- **Toutes les dispositions de TradingView, jusqu'à 16 graphiques** (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16), classées par nombre de graphiques avec les mêmes icônes, et la section « Synchroniser dans la mise en page » (Symbole, Intervalle, Mire, Heure, Plage de dates) avec interrupteurs et bulles d'info. Les anciennes dispositions enregistrées restent valables.
### Modifié
- Icônes de la barre d'outils de gauche redessinées à l'identique de TradingView (réticule, ligne de tendance, canal, Fibonacci, figures, rectangle, texte, règle, zoom, aimant, rester en mode dessin, verrou, œil, corbeille, barre des favoris, arborescence) ; les icônes des positions longue / courte sont gardées.

## [1.78.0] — 2026-11-21
Page Graphique : **Éditeur Pine refait comme celui de TradingView**.
### Ajouté
- Barre de titre « Editeur Pine » (agrandir / restaurer, fermer) et barre d'outils : replier, nom du script avec son menu, **Ajouter au Graphique** (devient « Mettre à jour sur le graphique » si le script y est déjà), **Sauvegarder** (bleu tant qu'il reste des modifications), **Publier le script** (copie le code pour le publier sur TradingView), menu **⋯** avec pastille rouge quand la console a un nouveau message.
- Menu du script : Sauvegarder (Ctrl + S), Créer une copie, Renommer, **Historique des versions** (30 dernières sauvegardes, aperçu et restauration), Déplacer le script vers le bas / vers la droite, Créer un nouveau (indicateur, stratégie, TypeScript), **Récemment utilisé**, Ouvrir le script (Ctrl + O, avec recherche).
- Éditeur : coloration syntaxique (types, mots-clés, fonctions, chaînes, nombres, true / false, commentaires, pastilles de couleur), numéros de ligne, ligne courante surlignée, **mini-carte** cliquable, barre d'état « Droite N, Col M · Pine Script® v6 », **console Pine** (compilation, erreurs, avertissements), ligne en erreur marquée en rouge.
- Clavier : Ctrl + / (commenter), Tab / Maj + Tab, Ctrl + D (dupliquer la ligne), Alt + ↑ / ↓ (déplacer la ligne), Ctrl + Entrée (ajouter au graphique), indentation automatique après if / for / => ; annuler / rétablir conservés.
- Menu ⋯ : taille du texte, mini-carte, importer / exporter un fichier .pine, raccourcis clavier, aide, supprimer le script.

## [1.77.0] — 2026-11-21
Indicateurs Pine : plus de saccades, et un indicateur masqué garde sa place.
### Modifié
- Les scripts Pine (moteur v5 / v6) sont calculés dans un **Web Worker** (`PineAsync`) : le graphique ne fige plus pendant le calcul, le dernier résultat reste affiché en attendant, et les mises à jour en direct sont fusionnées (un seul calcul à la fois par indicateur, toujours sur les dernières bougies).
- La liste des scripts n'est plus relue et re-parsée depuis le stockage à chaque dessin du graphique ou bougie du replay (≈ 330 Ko avec les scripts TradingView) : gardée en mémoire tant qu'elle ne change pas.
### Corrigé
- Page Graphique : masquer un indicateur Pine `overlay=true` (œil) l'envoyait dans un panneau séparé sous le graphique ; il reste maintenant sur le graphique, juste caché (l'option overlay est lue dans le script sans attendre le calcul).

## [1.76.0] — 2026-11-21
Indicateurs : **nouveau moteur Pine Script v5 / v6** (Backtesteur et page Graphique).
### Ajouté
- Vrai parseur Pine (lignes logiques, indentation, continuations, plusieurs instructions par ligne) traduit en JavaScript : `type` (UDT) et `method`, `enum`, `switch`, `if` / `switch` / `for` en expression, `for … in`, tuples, fonctions à paramètres typés et valeurs par défaut, arguments nommés, génériques (`array.new<float>()`), surcharges.
- Exécution fidèle à Pine : historique `x[n]` de toute variable (y compris dans les fonctions, par site d'appel), `var` / `varip`, état des `ta.*` propre à chaque appel de fonction, `request.security` sur le même symbole en unité supérieure (bougies reconstruites, lookahead on / off), `time()` / `time_close()` avec séances et fuseaux, `timestamp()`, `timeframe.change()`, `str.*`, `array.*`, `map.*`, couleurs.
- **Objets de dessin** rendus sur le graphique : `box`, `line`, `label`, `table`, `linefill`, `polyline`, `chart.point`, ainsi que `fill()` et `bgcolor()` (limites `max_*_count` comme TradingView).
- Stratégies : simulation simplifiée (ordres à l'ouverture de la bougie suivante, sorties stop / limite dans la bougie), flèches d'entrée / sortie et bilan dans la console de l'éditeur.
- Le script tourne sur les 5 000 dernières bougies au plus ; la console de l'éditeur indique le moteur, les dessins et le bilan de stratégie.
- `tools/check.js` teste le moteur (historique, var, fonctions, UDT / méthodes, tableaux, dessins, request.security).
### Limites
- `request.security` vers un autre symbole (FX, données économiques), bibliothèques `import`, `request.financial / economic` : non disponibles (valeur na, avertissement dans la console).
- Les scripts v4 et plus anciens restent sur l'ancien moteur.

## [1.75.0] — 2026-11-21
Indicateurs : import de **Mes scripts TradingView**.
### Ajouté
- Éditeur d'indicateurs (Backtesteur) : bouton **TV** pour importer l'export `tradingview-mes-scripts.json` (Pine Editor › Mes scripts : nom, code Pine, version, type indicateur / stratégie). Les scripts arrivent dans « Mes scripts » (Backtesteur et page Graphique), masqués par défaut, avec un badge **TV**.
- App Windows : le fichier posé dans `Bureau\Inner Circle Trader\` est importé tout seul au lancement s'il est plus récent que le dernier import. Un nouvel import met à jour le code sans toucher à l'affichage ni aux réglages.
- Les scripts restent sur le PC (localStorage), jamais dans le dépôt. Le moteur Pine de l'app est un sous-ensemble de v5 : les scripts v6 ou qui utilisent label / box / request.security peuvent ne pas s'afficher sur le chart, mais leur code est consultable et modifiable.

## [1.74.0] — 2026-11-21
Backtesteur et page Graphique.
### Ajouté
- **Rectangle** : 8 poignées comme TopstepX (4 coins ronds, 4 milieux carrés) pour l'étirer par un coin ou par un côté.
- **Molette sur l'échelle de prix** : étire / rétrécit les prix autour du curseur ; **molette sur l'échelle de temps** : étire / rétrécit le temps.
### Modifié
- Échelle de prix étirée (molette) ou glissée à la souris : le bouton **auto** s'éteint (noir) puisque l'échelle n'est plus automatique ; clic sur auto ou double-clic sur l'échelle = retour en automatique (bleu).

## [1.73.0] — 2026-11-21
Page Graphique : fenêtre **Réglages** refaite façon TradingView, avec les options qui manquaient et des modèles de graphique.
### Ajouté
- Menu à gauche : Symbole, Ligne d'état, Échelles et lignes, Toile, Trading, Alertes, Événements ; même mise en forme que TradingView (sections, cases, pastilles de couleur avec code hex, boutons Annuler / D'accord).
- **Symbole** : coloriser les barres selon la clôture précédente, cases Corps / Bordures / Mèche (haussier + baissier), séance (électronique / régulière), fond des heures de trading électronique.
- **Ligne d'état** : logo, Titre = Nom / Symbole / Symbole & nom, valeurs du changement du dernier jour, arrière-plan avec opacité.
- **Échelles et lignes** : modes d'échelle (%, log, auto) toujours visibles / au survol / masqués, placement des échelles, Symbole / Clôture du jour précédent / Haut et bas en Masqué / Valeur et ligne / Valeur / Ligne avec leur couleur, jour de la semaine sur les étiquettes, format de la date, heure 24 h / 12 h.
- **Toile** : couleur de chaque grille, couleur du filigrane, couleur des lignes d'échelle, boutons de navigation sur le graphique (zoom, défilement, retour au direct) toujours / au survol / masqués, marges en saisie libre.
- **Trading** : marques et étiquettes d'exécution de tes trades TopstepX, valeur des profits et pertes en argent / ticks / points (la page Graphique ne passe pas d'ordres).
- **Alertes** : lignes d'alerte (couleur), uniquement les alertes actives, masquer automatiquement les toasts (sinon ils restent jusqu'au clic).
- **Modèles de graphique** (bouton Modèle en bas à gauche) : enregistrer sous, appliquer, supprimer (poubelle), modèle par défaut, réinitialiser.
### Corrigé
- Entrée / Échap n'agissent plus que sur la fenêtre du dessus (une petite fenêtre de saisie ne ferme plus celle d'en dessous).

## [1.72.1] — 2026-11-21
### Corrigé
- Page Graphique : les boutons d'un indicateur dans la légende (œil, paramètres, ×, ⋯) ne disparaissent plus pendant le survol quand la légende se met à jour (bougie en direct), et restent 1,2 s après la sortie du curseur.

## [1.72.0] — 2026-11-21
### Ajouté
- Page Graphique : **Alt + clic gauche** dans un graphique l'agrandit seul (comme une disposition à 1 graphique) ; Alt + clic à nouveau remet la disposition d'avant. Alt + clic sur un dessin le duplique toujours. Alt + Entrée fait la même chose sur le graphique actif.

## [1.71.1] — 2026-11-21
### Modifié
- Menu des mises en page : un clic sur une mise en page l'ouvre directement ; icône poubelle au bout de la ligne pour la supprimer (2e clic pour confirmer). Même poubelle sur les modèles de dessins du menu Modèle.

## [1.71.0] — 2026-11-21
Page Graphique : arborescence des objets façon TopstepX, modèles et mises en page réordonnables, éditeur Pine à droite, trait des news.
### Ajouté
- **Arborescence des objets** : groupes (créer, renommer, replier, masquer, verrouiller, supprimer avec leurs dessins), glisser-déposer pour changer l'ordre d'affichage ou ranger dans un groupe, renommer un dessin (double-clic), sélection multiple (Ctrl / Maj) pour masquer, verrouiller, supprimer ou grouper, recherche, tout masquer / verrouiller, paramètres par ligne.
- **Modèles de dessins** : triés par numéro (1, 2 … 10, 11), et « Gérer et réordonner les modèles… » (glisser, renommer, supprimer, appliquer).
- **Mises en page** : « Gérer et réordonner les mises en page… » (glisser, renommer, supprimer, ouvrir) ; le menu suit cet ordre.
- **Fibonacci** : niveaux masqués des modèles TopstepX remis (à cocher), case Ligne de tendance, étiquettes Coefficients / Prix / Texte des niveaux / En %, position et taille, style des lignes, texte et couleur hex de chaque niveau.
- **Actualités · calendrier USD** : case « Trait sur le graphique à l'heure des news » (aussi dans Paramètres › Événements).
### Modifié
- **Éditeur Pine** à droite du graphique ; tirer son bord gauche pour l'agrandir, double-clic sur le bord = grand / normal (largeur gardée).
- Le bouton Disposition montre l'icône de la disposition en cours.

## [1.70.0] — 2026-11-20
Page Graphique : modèles de dessins et mises en page de TopstepX, avec les mêmes noms.
### Ajouté
- **102 modèles de dessins TopstepX** (rectangle, ligne de tendance, rayon horizontal, Fibonacci, positions longue / courte, courbe, ligne horizontale, ligne verticale, canal parallèle, extension de Fibonacci), ajoutés une seule fois au lancement, sans remplacer un modèle du même nom.
- **9 mises en page TopstepX** : NQ1!, ES1!, NWOG & 1st Matrix, RTH ORG Matrix, STDV Matrix, Naked H4 to m15, Premarket, Naked, First Hour of Trading (grille, symboles, unités, sessions, synchronisations). Les dessins ne sont pas repris.
- Mises en page › « Réimporter mes mises en page et modèles TopstepX » pour remettre ceux qui ont été supprimés.
- Barre de dessins favoris dans l'ordre de TopstepX ; tes autres favoris restent après.
### Modifié
- Rendu des dessins au niveau des réglages TopstepX : texte placé au début / milieu / fin et au-dessus / sur / sous la ligne (tendance, rayons, lignes, rectangle), couleur / épaisseur / style de la ligne médiane du rectangle, libellés Fibonacci avec coefficient, prix et texte de chaque niveau (taille, position, en % au besoin), ligne de tendance du Fibonacci masquable, flèche au début d'une ligne.
- Un modèle garde aussi le texte du dessin, et les modèles de position posent le stop et l'objectif à leurs distances en ticks.

## [1.69.0] — 2026-11-20
Page Graphique : couleurs en hexadécimal, barre de dessins favoris réordonnable, modèles de dessins accessibles partout.
### Ajouté
- **Couleurs en hexadécimal** : chaque pastille de couleur (Paramètres du graphique › Symbole, Apparence…, paramètres des dessins et des indicateurs) a un champ hex à côté (`#RRGGBB`, ou `#RRGGBBAA` pour régler aussi l'opacité, `#RGB` accepté). Le champ suit la pastille et l'inverse ; une valeur invalide est encadrée en rouge et ignorée.
- **Barre de dessins favoris** : glisser un outil pour changer sa place (ordre enregistré) ; clic droit sur un outil = déplacer à gauche / à droite, au début / à la fin, retirer des favoris.
- **Modèles de dessins** : bouton **Modèle** dans la barre flottante du dessin sélectionné et **Modèle ▾** en bas de la fenêtre Paramètres du dessin (en plus du clic droit) : appliquer, enregistrer sous, remplacer, renommer, supprimer un modèle, style par défaut de l'outil.

## [1.68.0] — 2026-11-20
Backtesteur, phase 1b de la salle blanche, livraison B (`docs/salle-blanche-fxreplay/REA-fxreplay.md`, module NAV : NAV-06, NAV-07, STR-01, JRN-07, JRN-08, TDB-01, TDB-02). Tout s'ajoute : chart, sessions, trades et données `bt-*` existantes inchangés ; les nouvelles clés (`bt-tags`, `bt-tpls`, `bt-goal`) ne s'écrivent qu'après une action, les images des documents vont dans IndexedDB (`ict-backtest`).
### Ajouté
- **Fiche stratégie complète** : bouton **▶ Tester** (fenêtre Nouvelle session avec la stratégie choisie) et onglets **Règles** (règles par catégorie : contexte, entrée, sortie, gestion du risque, réordonnables ; vide : invitation à en définir, avec un exemple ICT ; paramètres de la stratégie), **Docs** (notes et images : fichiers ou capture collée, agrandissement, sans limite ; images en IndexedDB) et **Trades** (trades des sessions reliées et trades ajoutés à la main depuis n'importe quelle session, filtre par session, compteur, actualiser, checklist et note de chaque trade). Les trades ajoutés comptent dans les chiffres, la courbe, Testing › Trades et l'analytique par stratégie. Dupliquer une stratégie copie ses règles, paramètres et documents (images comprises).
- **Note du trade** (✎ dans Testing › Trades et dans l'onglet Trades d'une stratégie) : détails, tags (groupes colorés, tag nouveau rangé dans un groupe à la volée), checklist (règles de la stratégie et checklists des modèles, cases enregistrées dans le trade), note avec insertion d'un modèle ; le modèle par défaut est proposé quand la note est vide. Écrite là où le trade est enregistré (session, compte de base, instantané ou session clôturée).
- **Testing › Trades** : cases à cocher et « Appliquer un modèle » à plusieurs trades (note ajoutée à la fin de chaque note, ou checklist posée), tags colorés par groupe, colonne note et checklist.
- **Paramètres › Journal** : groupes de tags colorés, réordonnables, recherche ; créer, renommer, supprimer un groupe ; ajouter, colorer, déplacer, renommer, retirer un tag ; tags libres déjà posés listés et rangés dans un groupe ; groupes de départ (setups ICT, séances, erreurs, état d'esprit). Les tags des trades ne sont jamais modifiés.
- **Paramètres › Modèles** : modèles de note et checklists, avec recherche, filtre, favoris, modèles intégrés (review de trade ICT, plan de séance, bilan de session, Silver Bullet, checklist d'entrée ICT, contrôle prop firm) à dupliquer pour les modifier, date de dernière modification, un modèle par défaut pour le journal backtest. Champs remplis avec les valeurs du trade : {contrat}, {sens}, {date}, {session}, {strategie}, {resultat}.
- **Tableau de bord** : filtre d'activité (toute l'activité, backtest, challenge = sessions prop firm), **série de jours d'entraînement** (au moins 5 minutes sur le chart, jour de New York ; série en cours et record) avec vues jour / semaine / année et **objectif d'heures** par jour ou par semaine modifiable sans toucher à la série, **win rate dans le temps** (cumulé et par jour) et **trades par actif**.
### Modifié
- Paramètres a cinq onglets : Backtesting, Spreads & commissions, Journal, Sessions supprimées, Modèles.
- Fiche stratégie : les sessions reliées proposent aussi Dupliquer (tout copier ou seulement les réglages) et Supprimer (corbeille).
- Ticket du chart : les tags des groupes sont proposés dans la liste des tags.
- « Jours d'entraînement » du tableau de bord : un jour compte à partir de 5 minutes sur le chart (comme la série).

## [1.67.1] — 2026-11-20
Backtesteur : décisions de l'arbitre du 20/11/2026 après la 1.67.0 (`docs/salle-blanche-fxreplay/REA-fxreplay.md`, module NAV, tableau « Décisions de l'arbitre »).
### Ajouté
- **Heures à droite de la dernière bougie** : l'échelle de temps du chart du Backtesteur affiche aussi les heures dans la zone vide à droite de la dernière bougie, comme sur TopstepX (et l'heure sous le réticule quand la souris y passe). Ce sont les créneaux des bougies à venir, calculés d'après l'unité de temps et les heures de marché (séance CME 18:00 → 17:00 New York, week-end sauté, séance régulière en mode RTH), sans aucun prix ni donnée future ; recalculés quand le replay avance, quand l'unité de temps change et au retour arrière. Le chart suit le replay comme avant. Aussi sur le 2e chart (NQ + ES).
- **Paramètres › Raccourcis** : les raccourcis clavier du chart se règlent dans un onglet des Paramètres, dans la fenêtre du chart (enregistrés avec OK, oubliés avec Annuler) et dans la page Paramètres › Backtesting (enregistrés à chaque changement), avec le même éditeur qu'avant (ajouter, retirer, raccourcis par défaut). Touches gardées dans `bt-keys` comme avant.
- **Dupliquer une session** (Testing › Sessions) propose deux choix : **tout copier** (compte, trades, dessins, heure du replay, comme en 1.67.0) ou **seulement les réglages** (nouvelle session vierge : même type, solde, règles, actifs, stratégie, période et coûts, sans trade ni dessin).
### Modifié
- **Supprimer une session depuis la fenêtre Sessions du chart** l'envoie dans la corbeille (Backtesteur › Paramètres › Sessions supprimées), comme depuis Testing › Sessions ; elle se restaure avec son compte, ses trades, ses dessins et l'heure du replay.
- **MNQ et MES utilisent leurs propres bougies** quand leurs fichiers existent (`data_csv`, cherché aussi comme `data_csv` d'un sous-dossier du dossier Inner Circle Trader, ex. `economic-calendar-main\data_csv`) : les trous d'un micro ne sont plus comblés avec les bougies du NQ / ES. Sans fichier du micro dans une résolution, ce sont celles de son sous-jacent (data_csv puis synchro), avec la mention « bougies du NQ / ES » dans la fenêtre Nouvelle session.
- Le bouton engrenage « Raccourcis clavier » de la barre du chart est retiré (les raccourcis sont dans les Paramètres), à la demande de Rudy.
- « Tout » (plages sous le chart) montre toutes les bougies et la marge de droite, sans les créneaux à venir au-delà.
- Commissions par défaut inchangées : celles du compte de base (2,80 $ par contrat, 0,74 $ en micro) et 1 tick de spread.

## [1.67.0] — 2026-11-20
Backtesteur, phase 1b de la salle blanche, livraison A (`docs/salle-blanche-fxreplay/REA-fxreplay.md`, module NAV : NAV-01 → 05, SES-04 / 05 / 09 / 10 / 11, TDB-03, JRN-04, STR-02 ; TDB-01, JRN-01, STR-01, NAV-06 et NAV-07 en partie). Tout s'ajoute : le chart (Backtesteur de base, sessions isolées, fenêtres du chart, raccourcis) marche comme en 1.66.0 et les données `bt-*` existantes ne sont ni renommées ni migrées.
### Ajouté
- **Pages du Backtesteur** avec leur propre menu à gauche dans la page : **Testing**, **Stratégies**, **Paramètres**, et un raccourci **Chart** (session ouverte ou Backtesteur de base). Le chart s'ouvre en plein écran ; le bouton **Pages** (en haut à gauche du chart) met le replay en pause, enregistre la session et ramène à la dernière page vue. Adresses : `#backtest` (tableau de bord), `#backtest/sessions`, `/trades`, `/analytique`, `#backtest/strategies[/<id>]`, `#backtest/parametres/<onglet>`, `#backtest/chart`.
- **Testing › Tableau de bord** : trois départs (session de backtesting, session prop firm, Backtesteur de base), reprise de la dernière session, progression (temps réel passé sur le chart, temps de marché rejoué, trades achats / ventes, win rate, P&L ; semaine, mois ou tout) et sessions récentes avec reprise en un clic.
- **Testing › Sessions** : recherche, filtres (type, stratégie), tri, reprendre, renommer, dupliquer (compte, trades, dessins et heure du replay copiés), analytique de la session, supprimer vers la corbeille ; les anciens instantanés restent à part avec leurs actions (Ouvrir, Écraser, Renommer, Supprimer).
- **Testing › Trades** : tous les trades backtest en lecture (sessions isolées, Backtesteur de base, instantanés, sessions clôturées, sans doublon), sessions choisies, tri par colonne, filtres de base (sens, résultat, contrat, stratégie, dates, texte), résultat en $, en % du solde de départ et en R.
- **Testing › Analytique** : l'analytique du chart dans la page, filtrable par session et par stratégie (export CSV ; la fenêtre du chart reste disponible).
- **Fenêtre « Nouvelle session »** : onglets Backtesting et Prop firm, étapes Essentiel (nom, solde, règles et mode strict en prop firm, stratégie choisie ou créée sur place, actifs, modèle de chart, dates) puis Options (commissions et spreads par actif activables, slippage aucun / léger / moyen / fixe, description), **presets de session** en tête. Les actifs proposés sont ceux qui ont des bougies m1 dans `data_csv` et `data`, avec leurs bornes (les micros sans fichier reprennent les bougies du NQ / ES) ; version web : aucun actif, message clair.
- **Stratégies** : une carte par stratégie (win rate, trades, drawdown max, R:R moyen, mini-courbe, alerte sans règle), recherche, filtre, nouvelle stratégie ; fiche avec auteur, description, Renommer / Dupliquer / Supprimer et onglet Vue d'ensemble (P&L net, win rate, R:R moyen, gagnants / perdants, breakeven, courbe d'équité, sessions reliées). Les stratégies sont reliées aux sessions par leur nom, sans modifier les sessions ; les noms déjà tapés sont proposés comme stratégies.
- **Paramètres** : Backtesting (les réglages du chart dans la page, même clé `bt-prefs`), Spreads & commissions (une ligne par actif des CSV, spread en ticks, commission par contrat, slippage par défaut, repris à chaque nouvelle session), Sessions supprimées (restaurer ou supprimer définitivement, pagination).
- App Windows : canal `data:assets` (actifs et bornes lus dans les CSV : liste des fichiers puis début et fin de chacun, jamais le fichier entier).
### Modifié
- **Cliquer sur Backtesteur** dans le menu de l'app ouvre Testing › Tableau de bord au lieu du chart (le compte démo des pages Comptes, le Replay de la page Graphique et « Ouvrir une nouvelle fenêtre » ouvrent toujours le chart).
- Sessions créées depuis la nouvelle fenêtre : commission et spread propres à chaque actif (`A.cfg.fees` / `A.cfg.spreads`) ; sans eux (Backtesteur de base, sessions d'avant), frais et exécution au marché (dernier prix ± 1 tick) inchangés. Une session clôturée garde sa stratégie dans le Journal backtest.
- Raccourcis du chart sans effet quand les pages sont affichées.

## [1.66.2] — 2026-11-20
### Modifié
- **Favori de connexion TopstepX** renommé « Synchro App & TopstepX » (au lieu de « → ICT ») dans l'app et sur la page `tsx-chrome.html`, qui prend le logo ICT (icône d'onglet, titre et bouton à glisser).

## [1.66.1] — 2026-11-19
### Corrigé
- **Graphique + TopstepX en même temps** : TopstepX n'accepte qu'une session à la fois, donc se connecter dans l'app déconnectait l'onglet TopstepX du navigateur (et inversement). L'écran « Connexion TopstepX requise » propose maintenant d'abord le favori **→ ICT** : cliqué sur l'onglet topstepx.com (Chrome, Brave…), il donne la session du navigateur à l'app, qui recharge le graphique tout seul sans rien déconnecter. La connexion dans l'app reste possible (avec l'avertissement). Recevoir une session par le favori passe aussi la connexion du Profil en mode « Chrome ».

## [1.66.0] — 2026-11-19
Backtesteur, phase 1 de la salle blanche (`docs/salle-blanche-fxreplay/REA-fxreplay.md` : REP-04 → 07, SES-01 / 02 / 03 / 12, PRO-02). Tout s'ajoute : sans ces nouveautés, le Backtesteur se comporte comme en 1.65.1 (compte `bt-acc`, dessins, raccourcis et sessions enregistrées inchangés).
### Ajouté
- **Rejouer depuis une bougie** : clic droit sur une bougie déjà rejouée › « Rejouer depuis ici », ou bouton ⤺ dans la barre de replay puis clic sur la bougie (Échap annule). Un avertissement liste les trades et ordres qui seront annulés, puis compte, ordres, solde et règles redeviennent exactement ceux de ce moment (bougie affichée, avant tes actions sur elle). Impossible avant le début du replay ou de la session.
- **Journal du replay** : chaque changement du compte (ordre posé, déplacé, annulé, exécuté, SL / TP déplacés, breakeven, début de séance) est noté avec un instantané ; revenir à un moment restaure le dernier instantané puis rejoue les bougies, d'où le même état qu'un replay direct (testé dans `tools/check.js` avec le vrai code du compte).
- **Sessions isolées** (Sessions de backtest › « ＋ Nouvelle session… ») : assistant avec nom, type (backtest libre ou challenge prop firm, case « mode strict »), solde de départ (10K / 50K / 100K / 250K / libre ; en challenge 50K / 100K / 150K avec les règles du type Prop, modifiables), stratégie, actifs (NQ, ES, MNQ, MES), départ choisi ou tiré au hasard parmi les jours disponibles (bornes des données affichées), fin automatique ou date (+1 jour / +1 semaine / +1 mois), frais et slippage repris du type de compte. Chaque session a son compte, ses ordres, ses trades, ses notes, ses dessins et son heure de replay ; elle est enregistrée en continu (toutes les 5 s, à chaque ordre, à la fermeture de l'app ou en changeant de session) et rouverte telle quelle au lancement. Badge de la session dans la barre du compte (× = enregistrer et revenir au Backtesteur de base). À la date de fin, le replay s'arrête avec un message.
- **Challenge strict** : dans une session créée en mode strict, aucun bouton ni raccourci ne recule (bougie précédente, curseur, Recommencer, Rejouer depuis ici, date antérieure) ; lecture, vitesse et sauts vers l'avant restent permis.
- **Paramètres › Replay › Autoriser le retour arrière** (activé par défaut).
- **Panneau Règles** dans le dock (onglet « Règles », Alt+U, raccourci libre) : objectif, DLL, MLL trailing et consistance du type de compte Prop, avec limite, valeur actuelle, marge restante et barre de progression, à jour à chaque bougie ; « Compte sans règles » en Classique.
### Modifié
- **Bougie précédente** (← / J) : s'il n'y a ni trade ni ordre après le point, elle recule comme avant ; sinon elle demande « Annuler ce qui suit » ou « Reculer l'affichage seul (comme avant) ».
- **Sessions de backtest** : les sessions isolées s'affichent au-dessus des instantanés, qui marchent comme avant (ouvrir un instantané enregistre d'abord la session isolée ouverte).

## [1.65.1] — 2026-11-19
### Corrigé
- **Excalidraw : l'app gelait** en cliquant sur Visualisation ou Partager sur X (plus d'une minute sur un grand tableau en mode sombre : le filtre sombre d'Excalidraw sur un très grand canvas). Mode sombre recalculé par blocs (même rendu, moins de 2 s, l'interface reste fluide), aperçu réduit (2 000 px), image pour X limitée à 4 096 px, export limité à 16 384 px / 40 Mpx (échelle réduite automatiquement et signalée), boutons bloqués pendant le rendu.

## [1.65.0] — 2026-11-18
### Amélioré
- **Excalidraw : Partager sur X** : l'image est maintenant **collée directement dans le post** (vrai collage, comme Ctrl+V) dès que la rédaction de X est prête, dans la fenêtre X de l'app et aussi avec « Ouvrir dans Chrome » (Windows : l'onglet X est mis au premier plan et l'image y est collée). Ajout par le champ fichier en secours.

## [1.64.1] — 2026-11-18
### Modifié
- **Review › Connecter Notion (Mac)** : instructions avec les pages Notion de Woods (« Mon journal de Trading - WoodsFx », « What to focus on ? », liens directs), capacités à cocher (Lire / Mettre à jour / Insérer), message d'accès adapté.

## [1.64.0] — 2026-11-18
### Amélioré
- **Excalidraw : Partager sur X** : le brouillon s'ouvre maintenant dans une fenêtre X de l'app avec le texte **et l'image déjà ajoutée** au post (connexion à X gardée après la 1re fois ; rien n'est publié sans toi). L'image est aussi copiée par le presse-papiers système (Ctrl+V de secours). Bouton « Dans Chrome (Ctrl+V) » pour passer par ton Chrome.

## [1.63.0] — 2026-11-18
### Ajouté
- **Excalidraw : dessins enregistrés dans un dossier** : dans l'app, chaque tableau est un fichier `.excalidraw` dans `Bureau\Inner Circle Trader\Excalidraw\` (s'ouvre aussi sur excalidraw.com). Bouton « 📁 Dossier » pour l'ouvrir ; un tableau supprimé part dans `Excalidraw\_supprimés` (jamais effacé). Les tableaux déjà dessinés sont recopiés dans le dossier à la première ouverture. Sur le site web, ils restent dans le navigateur.
- **Excalidraw : Exporter l'image avec Visualisation** : format PNG / SVG, échelle 1× à 4×, marge, arrière-plan, mode sombre, sélection uniquement, scène intégrée ; le bouton « 👁 Visualisation » montre le rendu exact (dimensions, poids) avant d'enregistrer (`Excalidraw\Exports\` dans l'app) ou de copier. Réglages gardés.
- **Excalidraw : Partager sur X (brouillon)** : texte du post + aperçu ; l'image est copiée dans le presse-papiers et la fenêtre de rédaction de X s'ouvre dans Chrome avec le texte : Ctrl+V pour ajouter l'image, puis enregistrer en brouillon ou publier.
### Corrigé
- **Excalidraw : Renommer** ne faisait rien dans l'app (Electron n'a pas de fenêtre `prompt`) : nouvelle fenêtre de saisie, aussi pour Nouveau et Dupliquer. Le bandeau des news NEW YORK ne cache plus le bas du tableau.

## [1.62.0] — 2026-11-18
### Ajouté
- **Bandeau des news « NEW YORK » sur tous les thèmes** (Classique, Noir, Matrix, Wall Street, ICT épuré) : prochaines news du calendrier sur 12 jours, couleurs adaptées à chaque thème, actualisé toutes les heures. Masqué dans le Backtesteur, la page Graphique et sur téléphone.

## [1.61.1] — 2026-11-18
### Corrigé
- **Menu latéral** : les pages enlevées restaient affichées avec le thème Noir (le style du menu passait par-dessus le masquage).

## [1.61.0] — 2026-11-18
### Ajouté
- **Menu latéral : enlever / remettre des pages** (Paramètres › Profil › Menu latéral) : bouton « Enlever » / « Remettre » sur chaque page, gardé avec l'ordre (`econcal-navorder.hidden`). Une section sans page visible disparaît du menu. Profil reste toujours visible.

## [1.60.0] — 2026-11-18
### Ajouté
- **Laboratoire › Excalidraw** : tableau blanc [Excalidraw](https://github.com/excalidraw/excalidraw) (SDK open source, MIT) intégré dans l'app, en français et en thème sombre. Plusieurs tableaux (Nouveau / Renommer / Dupliquer / Supprimer), sauvegarde automatique en local (IndexedDB, images comprises), export PNG / SVG / `.excalidraw` et import depuis le menu ☰. Bundle local dans `vendor/excalidraw` (chargé à la première ouverture, marche hors ligne dans l'exe) ; reconstruction : `cd tools/excalidraw && npm ci && npm run build`.

## [1.59.1] — 2026-11-18
### Corrigé
- **Mac : mise à jour** : le remplacement de l'app écrit son résultat dans `~/Library/Logs/Inner Circle Trader/mise-a-jour.log` ; un échec (macOS qui refuse de remplacer l'app, copie ratée) n'est plus silencieux : notification au lancement + message dans Paramètres › Profil › Application.

## [1.59.0] — 2026-11-18
### Ajouté
- **Mac : mise à jour automatique** (comme sur Windows) : l'app vérifie GitHub 2 min après le lancement puis toutes les 30 min, télécharge et prépare la nouvelle version en arrière-plan (taille + SHA-256 vérifiés), puis l'installe à la fermeture de l'app (sans relance) ou après 10 min d'inactivité du Mac (avec relance). Jamais pendant le Trade copier en réel. Le bouton « Mettre à jour » du Profil installe tout de suite la version déjà prête.

## [1.58.0] — 2026-11-18
### Ajouté
- Laboratoire : nouvelle page **Skill IA & Coach IA** (`#skillia`) — le Skill IA « Profil prop firm » et le coach IA quittent Paramètres › Profil.
- Paramètres › Profil : panneau **Menu latéral · ordre des pages** — glisser-déposer (ou ↑ / ↓) les pages dans leur section ou vers une autre section, puis « Enregistrer » : l'ordre est gardé au relancement (localStorage `econcal-navorder`). Bouton « Ordre par défaut ».
### Modifié
- Journal de trading : l'onglet **80/20 devient 20/80** et reçoit en haut les sections « Loi 80/20 · ce qui fait l'essentiel de tes gains et de tes pertes » et « Sortie : 2R ou 3R ? · simulé sur le MFE de chaque setup » (Journal de Neal, période Tout / jour / mois / année).
- Journal de Neal › Analyse : ces deux sections et le tableau « Macro · N setups » (déjà dans Statistiques) sont retirés ; la page garde la période et les KPIs.

## [1.57.3] — 2026-11-17
### Corrigé
- Journal de Neal : le **Status passe avant l'Entrée** pour choisir le trade lié. Notion arrondit les heures à la minute : une Entrée écrite à 9:49 (trade à BE) restait liée au mauvais trade alors que le setup est TP (trade de 10:04). Score : Status cohérent (TP = gagnant, SL = perdant, BE ≈ 0) > proximité de l'Entrée > fenêtre exacte. L'Entrée, la Sortie, le PnL, la MAE et la MFE sont réécrits quand l'Entrée pointe un autre trade.
- MAE / MFE : 1 R tiré du « RR fait » seulement si le résultat réel du trade est cohérent (≥ 1 pt, même sens) — plus de MFE à 512 R sur un trade à BE ; aucune valeur écrite si 1 R < 1 pt.

## [1.57.2] — 2026-11-17
### Corrigé
- Calendrier › Par semaine : revenir de « Focus jour » à « Liste » ne casse plus la mise en page (les colonnes du style Focus restaient appliquées).
- Menu latéral : plus de barre de défilement visible (le menu défile toujours à la molette).

## [1.57.1] — 2026-11-17
### Modifié
- Synchro TopstepX : chaque trade récupère les **vraies bougies 1 seconde** de TopstepX entre sa seconde d'entrée et sa seconde de sortie, et garde le plus haut / plus bas atteints pendant le trade (« Plus haut (trade) », « Plus bas (trade) », gardés d'une synchro à l'autre ; les comptes copiés du même instant partagent une requête ; 80 trades / 25 s max par synchro, les plus récents d'abord).
- Journal de Neal : la **MAE / MFE** utilise ces bougies 1 s (plus de bougies 1 min approximatives) ; si la synchro ne les a pas encore, l'app les demande à TopstepX (1 s, sinon 1 min en dernier recours). MAE toujours plafonnée à 1 R, 1 R = taille du SL.

## [1.57.0] — 2026-11-17
### Ajouté
- Calendrier › **Par semaine** : bouton de style **☰ Liste / ◧ Focus jour** (mémorisé, `econcal-wstyle`). « Focus jour » = 5 cartes, la journée en grand (news + My plan), les autres journées grisées ; clic sur une carte grisée = la mettre en focus, clic sur la carte en focus = l'éditer. Focus par défaut sur aujourd'hui (heure de New York).
- Éditeur du jour : champ **Comptes** (All accounts / Fewer accounts / No trading), affiché en pastille dans les deux styles.
### Modifié
- Semaine du 16 au 20 nov. : Fed Chairman Warsh Speaks (lun. 12:00 PM), FOMC Member Waller Speaks (ven. 8:25 AM), « My plan » de la Roadmap @corleone_trades et notes InnerDiscipline de la semaine (`data/innerdiscipline.txt`).

## [1.56.1] — 2026-11-17
### Modifié
- Hexagone de performance : l'axe **RR** = moyenne du **RR fait** des setups du Journal de Neal liés aux trades du compte (un setup compté une fois), au lieu de Avg Win / Avg Loss. « — » si aucun setup Notion lié ; l'infobulle donne le nombre de setups.
- Daily Account Balance : la courbe part du solde de départ **le jour de l'achat du compte** (« Date de début » TopstepX, sinon la date du compte dans Comptes › Topstep, sinon la veille du 1er jour tradé) : l'equity curve s'affiche dès le premier jour de trading.
- Journal de Neal : **un setup = un seul trade TopstepX**. Les entrées prises au même moment sur les comptes copiés (≤ 2 min d'écart) forment un trade ; deux entrées séparées (ex. 9:49 sortie à BE puis 10:04 au TP) sont deux trades différents et ne sont plus jamais liées au même setup (annule le regroupement des ré-entrées de la 1.55.1). Quand plusieurs trades tombent dans la fenêtre Time, le choix se fait par le Status (TP = gagnant, SL = perdant, BE ≈ 0), la fenêtre exacte, puis l'exclusivité entre setups du même jour. Une Entrée saisie à la main (à la minute) fixe le trade.
- Entrée / Sortie / PnL / MAE / MFE écrits par l'app (Entrée à la seconde) sont réécrits si le setup est relié à un autre trade.
- MAE / MFE : calculés sur les bougies 1 min strictement entre l'entrée et la sortie + prix d'entrée et de sortie réels (les minutes de bord contenaient des prix d'avant l'entrée / d'après la sortie) ; **MAE plafonnée à 1 R** (au-delà, le stop aurait sorti la position).
### Corrigé
- Journal de trading (responsive) : les cartes du haut passent sur 3 colonnes sous 1 800 px et ne débordent plus (Avg Win / Avg Loss, Profit Factor) ; les étiquettes de l'hexagone ne recouvrent plus les noms des axes.

## [1.56.0] — 2026-11-17
### Ajouté
- **Graphique** (menu Laboratoire, juste au-dessus de Backtesteur) : une page façon TradingView.
  - **Données en direct** : tous les contrats TopstepX (NQ, ES, MNQ, MES, YM, RTY, GC, CL, 6E, ZN, ZB…, contrat front calculé : NQZ26…) relus chaque seconde, historique des CSV `data_csv` / `data` pour NQ, ES, MNQ, MES, et Forex Factory pour le forex, les indices CFD, l'or, le DXY, le VIX et la crypto. Historique infini en reculant, import d'un CSV.
  - **Unités de temps** de 1 s à 12 mois (favoris étoilés, unités personnalisées, frappe directe « 5 », « 4h », « D » + Entrée), heure de New York (ou autre fuseau), séance RTH seule en option.
  - **15 types de graphique** : bougies, creuses, barres, colonnes, ligne (avec repères), en escalier, zone, HLC, ligne de base, haut-bas, Heikin Ashi, Renko, saut de ligne, barres de range.
  - **Plus de 80 outils de dessin** : lignes (tendance, rayon, info, étendue, angle, horizontale, verticale, croix), canaux, fourchette d'Andrews, Fibonacci (retracement avec OTE 0,705 et déviations STDV, extension, canal, zones de temps, éventail, cercles, arcs), Gann, figures harmoniques (XABCD, ABCD, tête-épaules, triangle, trois poussées, vagues d'Elliott), positions longue / courte (quantité, risque %, R:R, résultat), plages de prix / dates, VWAP ancré, profil de volume fixe, formes, pinceau, textes, notes, bulles, drapeaux, emojis, règle (Maj + clic). Aimant faible / fort, mode « rester en dessin », verrouiller / masquer / supprimer tout, barre flottante (couleur, épaisseur, style), réglages complets (style, texte, niveaux, coordonnées, visibilité par unité de temps), modèles, cloner (Alt + glisser), copier / coller, ordre (avant / arrière), arbre des objets, annuler / rétablir. Les dessins sont gardés par sous-jacent (MNQ = NQ) et suivent toutes les unités de temps.
  - **Indicateurs** (≈ 60) : moyennes (SMA, EMA, WMA, HMA, VWMA, ruban), Bollinger, Keltner, Donchian, enveloppes, VWAP (séance / semaine / mois + bandes), Ichimoku, SAR, Supertrend, pivots, ZigZag, volume, profil de volume de la plage visible, RSI, MACD, stochastique, Stoch RSI, CCI, ATR, DMI / ADX, momentum, ROC, Williams %R, OBV, MFI, CMF, Awesome, Aroon, volatilité historique, Choppiness… et le **pack ICT** : sessions & killzones (Asie, Londres, NY AM, London close, NY PM), niveaux (PDH / PDL, PWH / PWL, PMH / PML, Midnight Open, 8:30, 9:30, clôture RTH), gaps NWOG / NDOG / RTH avec CE, FVG. Paramètres et style de chaque indicateur, favoris, modèles d'indicateurs, panneaux redimensionnables, légende repliable façon TradingView. **Éditeur Pine / TS** intégré (mêmes scripts que le Backtesteur).
  - **Multi-graphiques** : 1 à 8 graphiques (10 dispositions), synchro du symbole, de l'unité, du réticule, de l'heure et de la plage, agrandir un graphique (Alt + Entrée), comparer des symboles (échelle %), mises en page enregistrées (export / import JSON).
  - **Panneaux de droite** : liste de surveillance (glisser pour trier), **alertes** (prix, dessins, croisements ; notification + son + journal), calendrier économique (news de la semaine), détails du symbole (performance, plage 52 semaines, échéance du contrat), arbre des objets, fenêtre de données.
  - Événements économiques et **trades du Journal** affichés sur le graphique, compte à rebours de la bougie, prix haut / bas, ligne de clôture précédente, filigrane, thème sombre / clair, échelles log / % / inversée / à gauche, capture d'écran (fichier ou presse-papiers), plein écran, **Replay** (ouvre le Backtesteur sur le symbole et la date), plus de 60 **raccourcis clavier TradingView** (personnalisables).
  - **Mode « TradingView »** : le vrai site tradingview.com dans la page (app Windows ; connexion à ton compte gardée dans la session `persist:tradingview`), ou le widget officiel sur le web.

## [1.55.1] — 2026-11-17
### Corrigé
- Journal de Neal : les trades TopstepX liés à un setup incluent maintenant les **ré-entrées** (ex. Macro 10h : entrée 9:49 sortie à BE, puis ré-entrée 10:05 au TP) — de l'Entrée (−2 min) jusqu'à la fin de la fenêtre Time du setup (ou jusqu'à la Sortie). Avant, une fois l'Entrée renseignée, seuls les trades des 3 minutes suivantes étaient liés.
- PnL = vérité TopstepX : s'il ne correspond plus aux trades liés (ré-entrée synchronisée plus tard), il est réécrit dans Notion, et la Sortie, la MAE et la MFE sont recalculées.
### Modifié
- MAE / MFE : **1 R = taille du SL** (2R = 2 × le SL…) — tag « Stop théorique » du trade dans le Journal (distance à « Entrée théorique », sinon au prix d'entrée réel). Sinon |sortie − entrée| / |RR fait|, sinon tag « Risque » ($).

## [1.55.0] — 2026-11-17
### Ajouté
- Journal de Neal (Review) : un setup pris est complété automatiquement depuis les trades TopstepX liés — **PnL** (P&L net total TopstepX du setup, tous les comptes liés : Master + Slaves, comme « P&L total TopstepX » de la fiche), Entrée, Sortie, **MAE (R)** et **MFE (R)** (compte Master). Se lance après chaque synchro TopstepX / Notion et dès l'ouverture de la fiche (la fiche se rafraîchit avec les valeurs écrites dans Notion). Seules les propriétés vides sont remplies.
- MAE / MFE des trades à BE : quand « RR fait » vaut ~0, 1 R = tag « Risque » ($) du trade / (valeur du point × taille). Sans RR fait ni tag Risque, MAE / MFE restent vides (pas de stop connu).
### Corrigé
- Mes comptes : un compte vu à la fois par le dashboard Topstep (EXPRESS-V2-…-29896215) et par TopstepX (« Topstep 0K …6215 ») n'apparaît plus en double. Une seule carte Topstep (prix payé, étape) avec le solde / P&L / statut en direct de TopstepX.

## [1.54.2] — 2026-11-17
### Corrigé
- Synchro TopstepX : fermer la fenêtre de connexion ne bloque plus le bouton sur « Synchronisation… » pendant 10 min. L'attente s'arrête, un message l'indique et « ⟳ Synchro TopstepX » rouvre la fenêtre.
- Fenêtre de connexion : TopstepX passe maintenant par login.topstep.com (même email / mot de passe que le dashboard Topstep). La fenêtre garde le titre « Connexion TopstepX » et revient toujours sur topstepx.com après la connexion (jamais sur le dashboard Topstep, où l'app ne trouve pas la session TopstepX). Les pages mot de passe oublié / inscription restent accessibles.

## [1.54.1] — 2026-11-17
### Ajouté
- **Paramètres › Profil › Connexion TopstepX** : choix du mode de connexion — fenêtre de connexion dans l'app (par défaut, comme avant) ou connexion Chrome (favori « → ICT »). Réglage gardé dans `localStorage "econcal-tsx-mode"`.
### Modifié
- Journal de trading : le bouton s'appelle **« ⟳ Synchro TopstepX »**, il est toujours visible et synchronise les comptes et les trades dans les deux modes. Mode app : la fenêtre de connexion s'ouvre si la session a expiré. Mode Chrome : synchro avec la session reçue de Chrome ; si elle a expiré, TopstepX s'ouvre dans Chrome et le favori « → ICT » relance la synchro. Message de confirmation avec le nombre de comptes / trades.
### Corrigé
- Un clic sur le bouton de synchro ne faisait plus qu'ouvrir Chrome (depuis la connexion Chrome) : plus aucune synchro sans le favori « → ICT ».

## [1.54.0] — 2026-11-17
### Ajouté
- Backtesteur : le bouton 🤖 Jarvis propose 3 protocoles — Jarvis ICT (inchangé), **Jarvis Fuck Model v1.2** et **Jarvis Fuck Model v4.0** (page Notion « Fuck Model »). Calcul sur les bougies déjà rejouées uniquement, aucun ordre passé.
  - v1.2 : PDH (Buy Stop) / PDL (Sell Stop) de la séance précédente, ordres posés à l'ouverture 18:00 NY, 1 NQ, TP 8,5 pts / SL 20 pts, frais 5,76 $ ; un PDH / PDL pris n'est jamais repris ; « TP loupé » quand le gap NWOG / NDOG dépasse le TP.
  - v4.0 : ordres posés le vendredi avant la clôture, déclenchés à la reprise du dimanche 18:00 ; NWOG + Daily High / Low des 2 derniers mois encore intacts et traversés par le gap = 1 trade chacun, SL 20 pts, sortie à la clôture de la 1re bougie m1.
  - **Backtest auto** sur l'historique m1 : win rate, P&L net, profit factor, max drawdown, pire série de pertes, P&L par mois, liste des trades (clic = rejouer la journée), export CSV. Réglages gardés (`localStorage "bt-fm-opts"`).
  - `fmCore` (fonctions pures entre `fmCore:start` / `fmCore:end`) testé par `tools/check.js`.

## [1.53.0] — 2026-11-13
### Ajouté
- **Paramètres › Profil › Application** : version de l'app (et n° de build), dernière version publiée sur GitHub et bouton **Mettre à jour maintenant** — téléchargement avec progression, vérification du fichier (taille + SHA-256), puis l'app se ferme, installe la nouvelle version et se relance toute seule (données gardées). Windows : même mécanisme que la mise à jour automatique ; Mac : l'app est remplacée dans Applications puis relancée. Bouton « Vérifier les mises à jour », nouveautés de la version (CHANGELOG) et message au redémarrage (« Mise à jour installée » ou échec).
- Pastille orange sur **Profil** dans le menu quand une mise à jour est disponible (vérification au lancement, puis toutes les 3 h).
- Une nouvelle build de la même version est aussi proposée : n° de build GitHub Actions dans l'app (`app/build.json`) et dans la release.
- Version web : version affichée + liens de téléchargement Windows / Mac / Android.
- Releases `latest` / `latest-mac` : version, n° de build, commit, taille et SHA-256 du fichier dans le corps (commentaire `ict-build`, lu par l'app).
### Modifié
- La mise à jour automatique reste active (fichier `Inner Circle Trader.update.exe` posé à côté de l'exe) ; si l'exe reste bloqué plus de 2 min, l'ancienne version est relancée au lieu de laisser l'app fermée, et le fichier de mise à jour est retiré.
### Corrigé
- Mise à jour en attente pendant que le Trade copier tourne en mode réel : une seule notification au lieu d'une toutes les 6 s.

## [1.52.2] — 2026-11-13
### Ajouté
- Backtesteur › Aller à : **les macros** dans le menu, à leur heure — Macro 2h (01:50 → 02:10) … Macro 15h (14:50 → 15:10), comme la propriété « Time » du Journal de Neal, plus Macro 15h15 (Last Ditch, 15:15 → 15:45). Les Silver Bullet affichent aussi la fin de leur fenêtre.
- **Prochaine macro** (Alt+9 par défaut, et Alt+Maj+M en raccourci fixe) : saute à la prochaine macro étoilée, quelle que soit l'heure ; le menu affiche l'heure de la prochaine macro et de la prochaine news.
- Réglages « Aller à » : boutons ★ toutes / ☆ aucune pour les macros (les macros étoilées sont celles du menu et de « Prochaine macro »), liste défilante.
### Modifié
- Raccourcis Alt+1 → Alt+0 réservés aux favoris hors macros, toujours dans l'ordre des heures (les macros passent par « Prochaine macro »). Le menu « Aller à » défile s'il ne tient pas à l'écran.

## [1.52.1] — 2026-11-13
### Ajouté
- Backtesteur › Aller à : **Opening Premarket** (7:00) et **Close Premarket** (9:00) ; Silver Bullet Londres (3:00) et Silver Bullet PM (14:00) en favoris.
### Modifié
- Menu et réglages « Aller à » triés par heure de New York ; raccourcis **Alt+1 → Alt+9** attribués aux favoris dans l'ordre des heures (02:00 Londres = Alt+1, 03:00 SB Londres = Alt+2, 07:00 = Alt+3…).
- Pas du replay : raccourcis déplacés sur **Alt+Maj+← / →** (et Alt+Maj+↓ = bougie du chart) pour libérer Alt+4 → Alt+6.

## [1.52.0] — 2026-11-13
### Ajouté
- **Marché** (menu, au-dessus du Calendrier Économique) : la page forexfactory.com/market/<instrument> dans l'app, en heure de New York — Instrument (prix), Performance (pips, mini-graphique et % sur 3 périodes au choix, 5 min → 48 h), Grand graphique / Graphique (1M → mensuel), Actualités (dernières et plus lues), Posts du forum, Événements à venir, Positions des traders, Cotations des brokers, Sessions (Sydney, Tokyo, Londres, New York), Scanners Forex / macro (clic = changer d'instrument), Taux directeurs.
- **Mises en page** comme sur Forex Factory : Forex / Macro / Event / System Focused, et mises en page personnalisées (lignes 1 ou 2 colonnes, blocs ajoutés, déplacés, retirés ; plusieurs enregistrables ; « ✎ » sur une mise en page de base = la personnaliser).
- App Windows : lecture en direct (bougies via l'API mds-api.forexfactory.com, reste de la page via une fenêtre cachée), actualisation toutes les 30 s. Web : `api/marche-<slug>.json` exporté toutes les 30 min par GitHub Actions (EUR/USD, GBP/USD, USD/JPY, XAU/USD).

## [1.51.0] — 2026-11-13
### Ajouté
- **Backtesteur › Aller à** (bouton du replay, Ctrl+Alt+G) : saut au prochain début de séance (Asie, Londres, New York 8:30, RTH 9:30, Globex 18:00), Silver Bullet (Londres, AM, PM), macro ICT, news du calendrier (rouges ou rouges + orange), prix touché ou date. Le replay s'arrête juste avant l'heure, les ordres s'exécutent pendant le saut. Réglages en heure de New York : favoris ★ (Alt+1 / Alt+2 / Alt+3), jours à sauter.
- **Pas du replay** indépendant de l'unité du chart (bougie du chart, ou 1m → 4h : la bougie H1 se forme minute par minute), Alt+4 / Alt+5 / Alt+6 ; **vitesse au curseur** (temps réel → 300×).
- **Panneau Order › Risque %** : taille calculée pour risquer X % du solde initial, du solde actuel ou de la marge avant MLL (stop, frais et slippage compris), stop / cible en points, perte et gain estimés, R:R, **breakeven auto** à X R, **tags** du trade, presets enregistrables, ouverture du journal après l'ordre (Alt+Q = risque on / off).
- **MAE / MFE et risque initial** enregistrés sur chaque trade du backtest (gardés dans le Journal backtest à la clôture).
- **Analytique du backtest** (Alt+Y) : filtres (source, sens, résultat, séance, tag), P&L, win rate, profit factor, espérance, R moyen, R idéal (MFE), perdants passés par +1 R, gagnants / perdants, courbe d'équité, résultats par séance NY, sens, jour, heure, mois et tag ; drawdown (max, moyen, récupération, histogramme MAE en R) ; simulateurs stop plus serré, cible fixe en R et Monte Carlo ; export CSV.
- **Dock Journal / News** à droite (Alt+K, Alt+N) : trades de la session avec R, MFE, tags et note par trade, notes de session, boutons Analytique et Clôturer ; news du jour jusqu'à l'heure du replay.
- **Sessions** : stratégie et description, filtre par stratégie, P&L et win rate dans la liste. **Type de compte** : frais par contrat (NQ / ES, micros) et slippage (marché et stops), modifiables sans remettre le compte à zéro.
- **Mise en page des charts** : 1 chart, 2 côte à côte ou l'un sous l'autre, synchro Symbole / Intervalle (2e chart avec sa propre unité) / Réticule / Heure / Plage de dates ; bouton ⋯ : nouvelle fenêtre (backtesteur) et plein écran.
### Modifié
- RTH = 9:30 → 16:14 NY (dernière bougie m1 : 16:14).
### Corrigé
- 2e chart : plus de plantage quand son historique traverse le passage à l'heure d'hiver.

## [1.50.0] — 2026-11-13
### Ajouté
- **Backtesteur › Indicateurs Pine Script / TypeScript** : section « Mes indicateurs » dans le menu ƒx (cocher = afficher sur le chart), onglet **Paramètres › Indicateurs** (activer, réglages des `input`, modifier, supprimer) et icône `</>` à côté de Paramètres qui ouvre un **éditeur de code** plein écran (liste, numéros de ligne, ▶ Tester, Enregistrer, Enregistrer + afficher, import / export `.pine` / `.ts`, JS généré, Ctrl+S / Ctrl+Entrée). Moteur exécuté bougie par bougie : sous-ensemble Pine v5 traduit en JS (`indicator`, `input.*`, `plot` ligne / escalier / histogramme / cercles / aire, `hline`, `plotshape`, `plotchar`, `var`, `:=`, `if` / `for` / `while`, fonctions `=>`, tuples, `x[n]`, `na` / `nz`, `color.*`, `math.*`, ~40 fonctions `ta.*`) ; TypeScript / JavaScript avec la même API (types retirés avant exécution). Indicateurs « sous le chart » (RSI…) dans une bande en bas. Exemples : EMA 20 / 50, RSI, VWAP de séance. `label`, `line`, `box`, `fill`, `bgcolor`, `request.security`, `strategy.*` ignorés avec avertissement.
- **Ordres en attente** : étiquette « Limit +1 · P&L · × » sur chaque ligne d'ordre ; la croix annule l'ordre, glisser l'étiquette le déplace.
- **Dessins Position longue / courte** : section Position dans les paramètres du dessin — contrat, taille de compte, taille de position en contrats fixes, risque en $ ou en % du compte (contrats calculés selon le stop, arrondis vers le bas) ; cible / stop affichés en $ et en % du compte.
- **Pavé numérique** : 1 / 2 / 3 / 5 / 15 = minutes, 60 = H1, 240 = H4, validé par Entrée ou tout seul après 1 s (avec ou sans Verr. Num) ; 1D / 1W / 4H / H4 reconnus au clavier.
### Modifié
- Icônes Jarvis (HUD cyan) et Alertes de prix (cloche orange) ; bouton « Préférences » renommé **Paramètres**.

## [1.49.0] — 2026-11-13
### Ajouté
- **Comptes › Tradeify** (sous My Funded Futures) : bouton « Synchroniser » qui récupère depuis le dashboard Tradeify (fenêtre de connexion gardée, lecture seule) les comptes (solde, limites, drawdown, éligibilité payout et règles : profit minimum, jours, consistance, microscalping), les trades du Journal Tradeify, les commandes payées (coupon compris) et les payouts. Page au format MFFU (courbe, jours, trades, achats liés). Avertissement si le Journal Tradeify ne contient pas tous les trades du compte.
- **Comptes › Phidias** (sous Tradeify) : synchro du tableau de bord Phidias (comptes en cours par catégorie) et de l'historique de paiement, en euros (montant réel payé, équivalent USD au taux BCE du jour).
- Tradeify et Phidias ajoutés dans Mes comptes, Payouts, Achats & reçus et « Synchroniser toutes les prop firms ».

## [1.48.0] — 2026-11-12
### Ajouté
- **Journal de Neal › Analyse › Sortie : 2R ou 3R ?** : à partir du MFE (R) de chaque setup Notion, compare un TP fixe à 2R, un TP fixe à 3R et « 50 % à 2R + BE, runner 3R », face au RR fait réel. Filtres Tous / Trades pris / Reviews, hypothèse si l'objectif n'est pas atteint (BE ou SL), valeur de 1R en $ (défaut 500 $). Liste des setups qui ont touché 2R sans atteindre 3R (coût du 3R) et des trades pris qui ont touché 2R puis fini sous 2R (gains rendus). Suit le filtre de période (jour / mois / année) et de type. Fonction pure `exitCalc` testée par `tools/check.js`.

## [1.47.0] — 2026-11-12
### Ajouté
- **Synchro TopstepX avec la connexion Chrome** : favori « → ICT » (page `tsx-chrome.html`) qui envoie la session TopstepX ouverte dans Chrome à l'app via le lien `innercircletrader://tsx` ; l'app la garde chiffrée (`tsx-token.bin`, safeStorage) et se synchronise aussitôt. Boutons « Utiliser ma connexion Chrome » et « Se reconnecter » → ouvre TopstepX dans Chrome (Maj+clic = ancienne fenêtre de connexion de l'app). L'app n'accepte plus qu'une instance à la fois.

## [1.46.1] — 2026-11-12
### Ajouté
- **Mes comptes › Profitabilité totale** : case « Gain en comptes Challenge » (P&L cumulé de tous les comptes challenge, en euros) avec le nombre de challenges passés sur le total (ex. 29/130). Ce P&L reste hors du résultat net (argent non retirable).

## [1.46.0] — 2026-11-12
### Ajouté
- **Comptes › Mes comptes** (au-dessus de Topstep) : vue d'ensemble de tous les comptes. **Compte All-data** (comptes actifs / inactifs, capital total, positions gagnantes / perdantes, winrate / taux BE, profit et perte moyens, rendement, bouton vers le Journal), liste des comptes Topstep / Apex / MFFU / TopstepX + compte démo du Backtesteur avec onglets **Tous / Actifs / Bientôt inactifs / Inactifs** (bientôt inactif = violation ou à moins de 25 % du seuil de perte), et par compte : renommer, voir le détail, synchroniser, masquer (rien n'est supprimé). Cartes « Ajouter un nouveau compte » (synchro de toutes les prop firms, import comptes.json en web) et « Créer un compte d'entraînement » (Backtesteur). **Profitabilité totale** en euros : dépenses prop firms, gain des comptes funded, réussite des challenges, gains retirés, résultat net, avec le rappel en USD.
### Corrigé
- Taux USD→EUR : une seule tentative par date et par session (évite une boucle de rendu hors ligne).

## [1.45.0] — 2026-11-12
### Ajouté
- **Paramètres › Affiliation** (sous Profil) : une carte par prop firm avec la réduction, le code promo (bouton Copier) et le lien d'affiliation (ouvert dans le navigateur) ; liens, codes et réductions modifiables dans le tableau (Topstep, Apex, My Funded Futures pré-remplis).

## [1.44.0] — 2026-11-12
### Ajouté
- **Profil** : carte de profil (logo, nom, handle, bio, stratégies, boutons des réseaux cliquables qui s'ouvrent dans le navigateur) ; champs **Bio**, **Stratégies de trading** (SMC/ICT, Orderflow, Indicateurs, EA/Bots, Chartisme, Price action, Scalping, Swing — clic pour activer) et **Réseaux sociaux** (X, Discord, YouTube, Twitch, Instagram, TikTok) avec lien « Ouvrir ↗ » ; liens vérifiés (http/https seulement, https ajouté si absent).

## [1.43.0] — 2026-11-12
### Ajouté
- **Profil › Skill IA › Coach IA** (app Windows / Mac) : Claude lit le rapport complet (score, critères, stratégie, payouts, comptes) et rend un plan — statut, 3 points faibles chiffrés, plan de la semaine, ce qu'il faut garder. Discipline, risque et process seulement, jamais de sens du marché. Clé API Claude chiffrée sur le PC (`safeStorage`, canaux `ai:*`) ; dernière analyse gardée. Version web : « Copier le rapport pour Claude ».
- **Prêt pour un payout ?** pour chaque compte financé actif, avec les règles de sa prop firm depuis le dernier payout : Apex PA (5 jours au profit minimum, consistance 50 %, solde minimum, 6 payouts max — règles renvoyées par Apex en priorité), Topstep XFA Standard (5 jours gagnants de 150 $+) ou Consistency (3 jours, 40 %), MFFU (5 jours de 150 $+, 500 $ sur le cycle, consistance Core 40 % / Builder 50 %). Affiche ce qu'il manque (jours, profit pour la consistance, solde).
- **Voir les trades concernés** sur les critères faibles (taille, risque, revenge, hors système) : liste, créneau NY et jour de la semaine qui reviennent le plus, tag le plus fréquent, bouton Tags.
- **Positions sans tags** : les 10 plus récentes avec un bouton « Taguer » (ouvre la fenêtre Tags du Journal).
- **Historique par critère** : score de chaque critère à la fin des 8 dernières semaines.
- **Backtests** : nouvel onglet qui note les sessions clôturées du Backtesteur avec les mêmes critères.
- **Alertes en direct** (On / Off) à chaque synchro TopstepX : revenge trade (position plus grosse < 15 min après une perte), taille > 1,5× l'habituelle, journée qui casse la consistance d'un compte financé.
### Corrigé / amélioré
- Consistance : règle propre à chaque compte (Apex 50 %, MFFU Core 40 %…) au lieu de 30 % pour tous.
- Tailles et risque par position ramenés à un compte 50K (un 150K n'est plus vu comme « 3× trop gros »).
- Revenge : les re-entrées à la même taille moins de 5 min après une perte comptent pour moitié.
- Journées « remplissage » : seuil relatif (10 % de la journée médiane, 25 $ minimum).

## [1.42.0] — 2026-11-12
### Ajouté
- **Apparence › 3 thèmes signature** (en plus de Classique et Noir), choisis avec des cartes d'aperçu :
  - **Matrix** : pluie de code animée (katakana, chiffres, ICT / NQ / ES / φ), vert phosphore, scanlines CRT, police Space Mono, titres en invite `> … █` qui clignote.
  - **Wall Street** : marine et or, rosaces guillochées façon billet de banque, titres en serif avec double filet, boutons or, **ticker « NEW YORK »** en bas qui fait défiler les news des 12 prochains jours du calendrier (pastille par impact).
  - **ICT épuré** : noir et blanc comme le logo, **spirale d'or** (rectangles φ) qui se dessine puis tourne lentement, **éclipse** à l'œil de la spirale avec couronne qui respire, niveaux de Fibonacci (0 → 1) en filigrane, angles nets, titres espacés, φ devant les titres.
- Animations en pause dans le Backtesteur et quand la fenêtre est cachée ; réduites si le système demande moins d'animations. Le bouton thème du menu bascule entre Classique et le dernier thème sombre choisi.

## [1.41.0] — 2026-11-12
### Corrigé
- **Profil › Skill IA** : tailles en équivalent mini (10 micros MNQ / MES = 1 NQ / ES) au lieu d'additionner micros et minis ; DLL propre à chaque compte (Topstep 1 000 / 3 000 $, MFFU…) au lieu de 1 000 $ pour tous ; comparaison « 20 derniers jours vs avant » sans le critère Payouts (non daté) et sans le parcours quand trop peu de comptes ; flèches masquées (≈) quand l'écart vient d'échantillons trop petits ; rapport pour Claude étendu à Apex, Topstep et MFFU.
### Amélioré
- Gestion du risque mesurée sur toutes les positions de toutes les prop firms (règle 500 $ par position) en plus de la règle des tranches du Journal et des journées sous la DLL.
- Survie des comptes financés : nombre de comptes cramés sur une seule grosse journée, conseil adapté (journée unique vs « à petit feu »).
- Tableau « Par prop firm » (score, statut, évals réussies, financés cramés, payouts, dépenses récupérées, P&L net) ; une ligne ouvre le détail de la prop firm.

## [1.40.0] — 2026-11-12
### Modifié
- **Backtesteur — interface TopstepX à l'identique** (couleurs relevées sur les captures de topstepx.com/trade) : accent orange `#df981c` (comme les tuiles aimant / favoris de TopstepX, remplace l'or de la 1.36.0), menus `#0c0e12`, survol `#22262f`, sélection de l'arborescence bleue `#142e61`.
- **Barre du haut** comme TopstepX : recherche du symbole, ⊕ Watchlist, unités 1s → 12M (D / W / M) + menu ⌄ de toutes les unités, type de graphique ⌄ (chandeliers / ligne), ƒx Indicateurs (news Forex Factory, fenêtre News, Jarvis, alertes, watchlist), disposition 1 / 2 charts, Préférences, alertes, Sessions, annuler / rétablir, panneau Order, Mise en page ⌄, Jarvis ⚡, raccourcis, plein écran, instantané 📷. Les libellés se replient en icônes quand la fenêtre est étroite.
- **Barre d'outils de dessin** : icônes refaites au style TopstepX (28 px, trait fin, poignées rondes) pour tous les outils ; sections Lignes, Canaux, Pitchforks, Fibonacci, Gann, Figures, Projection, Volume, Mesures, Pinceaux, Flèches, Formes, Texte et notes ; étoiles des favoris dorées comme TopstepX ; ordre du bas : favoris puis arborescence.
- **Barre du bas** : plages 1yr 3m 1m 5d 3d 1d + aller à une date, heure du chart `HH:MM:SS UTC-5` (UTC-4 en heure d'été), bouton ETH / RTH, %, log, auto, plein écran.
- **Logos des prop firms** dans le menu Comptes (Topstep, Apex, My Funded Futures), en vectoriel net à la taille des autres icônes (tirés de leurs sites).
### Ajouté
- Outils : Haut / bas plat, Canal disjoint, Pitchfork de Schiff, Pitchfork de Schiff modifié, Projection, Texte ancré (reste fixe à l'écran).
- **Aimant faible / fort** (menu › à côté de l'aimant) + « Accrocher aux indicateurs » (niveaux affichés : lignes horizontales, Jarvis, position, ordres, clôture de la veille).
- **Arborescence des objets** en fenêtre flottante déplaçable (style TopstepX) : ligne du symbole, ligne News Forex Factory, icône de chaque outil, verrou / œil / corbeille au survol ; clic droit : Renommer, Pas de synchro (visible seulement dans l'unité de temps du tracé), Synchro dans la mise en page, **Synchro globale** (le dessin apparaît dans toutes les mises en page du symbole), Verrouiller, Masquer, Supprimer, Paramètres….
- **Paramètres du chart** refaits comme la fenêtre Settings de TopstepX (Symbole, Ligne d'état, Échelles et lignes, Canevas + Replay) : couleur selon la clôture précédente, séance ETH / RTH, précision, titre (ticker / description), statut d'ouverture du marché, volume, modes d'échelle A et L, compte à rebours de clôture de la bougie, étiquette / ligne du symbole, clôture de la veille, plus haut / plus bas visibles, jour de la semaine et format 12 / 24 h, fond uni / dégradé, séparateurs de séance, style du réticule, filigrane, couleur des lignes d'échelle, boutons de navigation ; pied Modèle ⌄ / Appliquer à tous / Annuler / OK.
- **Instantané du graphique** (📷) : Télécharger l'image `Ctrl+Alt+S`, Copier l'image `Ctrl+Maj+S` (les 2 charts + dessins + légende).
- Boutons **A** (auto, = Alt+R) et **L** (logarithmique) en bas de l'échelle des prix ; compte à rebours sous l'étiquette du dernier prix ; boutons de navigation (zoom, défilement, recentrer).
- **Annuler / rétablir** les dessins (`Ctrl+Z` / `Ctrl+Y`).
- Bouton 🔗 de la barre d'outils : lier les 2 charts (curseur et défilement synchronisés).
### Corrigé
- La barre des favoris se déplace en la saisissant n'importe où (plus seulement par la petite poignée) ; la barre flottante d'un dessin ne s'affiche plus quand rien n'est sélectionné.

## [1.39.0] — 2026-11-12
### Modifié
- **Profil › Skill IA** : « Mon profil · toutes les prop firms » prend toutes les données de tous les comptes Apex, Topstep et MFFU (journées, trades détaillés de comptes.json, Journal TopstepX en priorité pour garder les tags, évaluations, comptes financés, payouts, achats). Filtres colorés Toutes / Apex / Topstep / MFFU.
- « Trades TopstepX détaillés » devient **« Trades détaillés »** : liste de tous les comptes possibles, avec recherche, par couleur de prop firm (Apex bleu, MFFU jaune, Topstep noir) ; un compte Apex est analysé sur ses journées (Apex ne donne pas le détail des trades).
- Trades Topstep de comptes.json reconstitués en positions (de plat à plat), trades MFFU repris tels quels.

## [1.36.0] — 2026-11-12
### Modifié
- **Backtesteur — thème TopstepX** : couleurs alignées sur le design system de TopstepX (tokens extraits de topstepx.com). Accent or `#ebbc4d` (au lieu de l'orange), gris neutres TopstepX à la place de la palette TradingView (menus, survols, bordures, champs), boutons principaux en or, Buy `#2d8337` / Sell `#bd3f3b`. Couleurs regroupées en variables `--tx-*` (`--tx-acc`, `--tx-buy`, `--tx-sell`, `--tx-profit`, `--tx-loss`…). Couleurs du graphique inchangées (préférences du chart).
### Corrigé
- Menus d'outils, clic droit et fenêtres du backtesteur (ajoutés à `<body>`) : la couleur d'accent ne s'y appliquait pas — variables `--tx-*` aussi déclarées sur `:root`.

## [1.34.0] — 2026-11-12
### Modifié
- **Profil › Skill IA** : l'analyse prend par défaut **tous les comptes Apex + Topstep** (pages Comptes / `comptes.json` : journées de chaque compte, évaluations, comptes financés, payouts, achats), complétés par le détail des trades TopstepX quand il existe (sans doublon). Filtre Apex + Topstep / Apex / Topstep ; l'ancienne vue reste dans « Trades TopstepX détaillés ».
- Windfall : règle des 30 % mesurée compte par compte sur les comptes financés (une évaluation se passe souvent en 1-2 jours).
### Ajouté
- Bloc « Ton parcours prop firm » : évaluations réussies, survie des comptes financés (cramés, jours tradés avant de cramer), payouts (par compte financé, part des dépenses récupérée).

## [1.33.0] — 2026-11-12
### Ajouté
- **Profil › Skill IA — Profil prop firm** : statut exact (Profil partenaire / En bonne voie / À consolider / Profil à risque) et score sur 100 face aux critères Apex, calculés sur les trades TopstepX, leurs tags et les fiches Notion liées. 10 critères en 4 blocs : système défini (règles exactes écrites, trades dans le système), constance (taille, jours tradés, gestion du risque avec la règle des tranches et la DLL), ce qu'Apex ne veut pas (windfall / chance avec le seuil de consistance 30 %, gambling / revenge / erratique, jours « remplissage »), partenariat (respect du plan, croissance régulière).
- Progression : score à la fin de chaque semaine (12 dernières), 20 derniers jours tradés vs avant (par critère), « Prochaines étapes » pour monter le score ; filtres compte et période (Tout / 90 j / 30 j).
- « Ta stratégie — règles exactes » (entrées, stops initiaux, take profits, trailing, sorties), enregistrée avec les données de l'app, et bouton « Copier le rapport pour Claude ».
- `tools/check.js` : tests de `profilCalc`.

## [1.30.0] — 2026-11-11
### Ajouté
- **App Android** (`android-app/`, Capacitor) : même `index.html`, APK construit par la CI (`.github/workflows/build-android.yml`) et publié dans la release `latest-android`.
- **Interface téléphone** (≤ 760 px) : barre d'onglets en bas (Calendrier, Journal, Review, Comptes, Plus), menu en tiroir, pages sur une colonne, calendrier en liste qui s'ouvre sur aujourd'hui, thème Noir par défaut.
- Manifeste web (`manifest.webmanifest`, icônes `pwa/`) : le site s'installe aussi sur l'écran d'accueil depuis Chrome.

## [1.29.0] — 2026-11-11
### Ajouté
- Backtesteur : dossier `data_csv` (un CSV par symbole et par unité de temps, NQ / ES / MNQ / MES) lu directement par l'app. Il est cherché dans `Bureau\Inner Circle Trader\data_csv`, puis dans le `data_csv` d'un dossier posé dans `Bureau\Inner Circle Trader` (ex. `economic-calendar-main\data_csv`). Il passe avant le dossier `data` ; les trous du m1 / 1s sont comblés par les bougies de la synchro TopstepX (celles du NQ / ES pour les micros).
- Backtesteur : unités de temps 1s, 5s, 15s, 30s, 3M, 6M et 12M dans la barre (clavier : `5S`, `30S`, `3M`, `6M`, `12M` puis Entrée). En secondes, le replay avance avec les bougies 1 s ; sans 1 s à cette date, avec le fichier de l'unité affichée (5s / 15s / 30s).
- Backtesteur : charts MNQZ26 et MESZ26 (leurs propres bougies), 2 charts MNQ + MES ; les dessins et les contrats sont partagés avec NQ / ES.
### Corrigé
- Journal : un compte verrouillé pour la journée (PDLL / DLL touchée) n'est plus affiché « cramé » : il reste « Actif ». Seul un compte que TopstepX déclare perdu (MLL) est cramé.
### Ajouté
- Journal : pastille « PDLL » (Personal Daily Loss Limit) entre « Marge avant MLL » et « DLL » ; elle passe en rouge avec « atteinte » quand la limite du jour a verrouillé le compte.
- Journal : liste des comptes — « Funded · en cours » en orange pour un funded actif (+ « PDLL atteinte » s'il est verrouillé), « challenge cramé » pour un challenge perdu.
### Modifié
- Backtesteur : chargement des bougies — à l'ouverture du Backtesteur, le m1 de la date puis, en arrière-plan, 5m → 12M ; les secondes, le 2m et le 3m ne sont lus qu'au clic sur l'unité de temps. Chaque CSV est lu une seule fois (en flux, sans bloquer l'app) puis gardé en mémoire : un fichier 1 s de 100 Mo se charge en 1 à 2 s au premier clic, puis instantanément.
- Backtesteur : 3M / 6M / 12M — la bougie en cours est construite avec les jours terminés (fichier D) puis le m1 du replay ; W / M / 3M / 6M / 12M absents du dossier sont recalculés depuis le D.
- Backtesteur : en lecture, seules les bougies nouvelles sont redessinées (chart 1 s fluide avec plus de 100 000 bougies).
- `marketdata.test.js` : tests du dossier `data_csv` (trous comblés, micros, unités recalculées).

## [1.28.0] — 2026-11-11
### Ajouté
- **Comptes** (nouveau menu) : pages Topstep et Apex (KPIs, courbe de capital par compte, jours de trading, tous les comptes), **Payouts** (ID/compte, n°, demandé le, montant, jours de trading, finalisé le, statut Active/Blown, preuve) et **Reçus** (achats, totaux par mois, abonnements). Données lues dans `Bureau/Inner Circle Trader/comptes/comptes.json` (IPC `comptes:read`) ou importées à la main.
- **Review → Analyses** : loi 80/20 (les valeurs qui font 80 % des gains / pertes par heure, PD Array, prise de liquidité, actif, sens), filtres Par jour / Par mois / Par année, KPIs pire drawdown, pire série de SL, % BE / TP / SL.

## [1.27.3] — 2026-11-11
### Modifié
- Thème Noir : menu plus petit et caché ; il apparaît quand la souris touche le bord gauche de l'écran et se cache dès qu'on en sort (ou après un clic). Les pages occupent toute la largeur.

## [1.27.2] — 2026-11-11
### Modifié
- App Mac : icône noire en verre (courbe blanche dans une plaque de verre), assortie au thème Noir.

## [1.27.1] — 2026-11-11
### Modifié
- Thème Noir : le menu devient une capsule de verre flottante, avec seulement les icônes (nom de la page au survol) et la page active dans un rond blanc.

## [1.27.0] — 2026-11-11
### Ajouté
- Thème « Noir » : fond noir fumé, panneaux en verre, menu et boutons en pilules (l'élément actif en blanc), grands titres, calendrier sombre. Par défaut sur la version Mac ; bouton ◐ en bas du menu ou Profil › Apparence pour passer de Noir à Classique.
- Profil › Apparence : image de fond personnelle pour le thème Noir (assombrie pour garder le texte lisible, enregistrée sur cet ordinateur).

## [1.26.0] — 2026-11-11
### Ajouté
- Hexagone de performance : l'axe « Risque » est calculé sur tous les trades, en % du vrai capital (MLL 2 000 $). Risque d'une position = tag « Risque », sinon |P&L net / RR fait| de la fiche Notion liée, sinon perte réalisée (trades perdants). L'infobulle donne le risque moyen en $ et le respect de la règle des tranches (500 $, 250 $ sous 1 500 $ de DD restant).
### Corrigé
- Review : la fenêtre « Open Range 2 » commence à 9h30 (au lieu de 10h00) pour lier les trades TopstepX pris dès l'ouverture.

## [1.25.0] — 2026-11-11
### Modifié
- Backtesteur : doublons retirés — plus de Buy / Sell / quantité ni de solde dans la barre de replay (panneau Order et BAL suffisent), plus de barre d'icônes à droite (Order, Watchlist, Alertes, Jarvis, News, Sessions, Préférences reviennent en boutons dans la barre du haut).
- Backtesteur : panneau Order sans champs SL / TP en ticks — le bracket pose le SL / TP à 40 / 80 ticks, ils se règlent en glissant leurs lignes sur le chart.
- Backtesteur : barre de dessin façon FX Replay — une vraie icône par groupe (plus de crayons), règle, zoom (cadre à glisser), mode « rester en dessin », bouton pour replier la barre.
### Ajouté
- Backtesteur : SL / TP déplaçables à la souris (zone de prise plus large) ; sans bracket, glisser la ligne de la position crée le SL (côté perte) ou le TP (côté gain).
- Guide « Comment dessiner » : zoom, rester en dessin, SL / TP à glisser.

## [1.24.0] — 2026-11-10
### Modifié
- Backtesteur : mise en page façon FX Replay. On garde la barre de compte (BAL / MLL / RP&L / UP&L / DLL) et le panneau Order de TopstepX ; le reste est réorganisé :
  - barre du haut : symbole + timeframes en pastilles (1m … 1D 1W 1M), mises en page, NQ+ES ;
  - sous le chart : plages 1D / 5D / 1M / 3M / 6M / 1Y / Tout, message, heure du replay, % / log / auto ;
  - nouvelle barre de replay en bas : Buy / Sell au marché + nombre de contrats (synchronisé avec le panneau Order), retour au départ, curseur de progression dans les séances chargées, bougie précédente / lecture / vitesse / bougie suivante, « Aller à une date » (date + heure + Charger), bouton Positions et solde ;
  - barre d'icônes à droite : Order, Objets, Watchlist, Alertes, News, Jarvis, Sessions, Guide, Préférences ;
  - tableau Positions / Orders / Trades replié par défaut (bouton Positions).

## [1.23.0] — 2026-11-10
### Modifié
- Backtesteur : nouveau cœur du replay façon FX Replay (`btCore`) — horloge du marché mesurée sur le temps réel, bus d'événements (bougie jouée → ordres, règles du compte, alertes → affichage).
- Backtesteur : buffer continu — la séance suivante est chargée 2 h avant la fin de la séance en cours, le replay enchaîne les jours (week-ends et jours fériés sautés) au lieu de s'arrêter à 17:00 ; message « Fin des données » quand il n'y a plus rien.
- Backtesteur : exécution des ordres plus réaliste — gap à l'ouverture (limite au meilleur prix, stop au pire), anti-lookahead (un ordre / SL / TP ne s'exécute jamais sur la bougie où il a été posé), SL avant TP dans la même bougie.
### Ajouté
- Backtesteur : guide « Comment dessiner » (bouton ? de la barre d'outils) avec les raccourcis réellement configurés.
- `tools/check.js` : tests du cœur du replay (déclenchement des ordres, gaps, anti-lookahead, horloge, buffer).

## [1.22.3] — 2026-11-10
### Modifié
- App Mac : icône style Liquid Glass (bulle de verre avec une courbe, dégradé vert / bleu / violet).

## [1.22.2] — 2026-11-10
### Modifié
- App Mac : icône plein cadre plus épurée (courbe verte sur fond bleu).

## [1.22.1] — 2026-11-10
### Modifié
- App Mac : nouvelle icône (fenêtre façon macOS avec une courbe de prix sur fond bleu).

## [1.22.0] — 2026-11-10
### Ajouté
- Calendrier : bouton « 📈 Earnings tracker » : résultats d'entreprises des 30 prochains jours, avec pour chaque société sa capitalisation et l'évolution de son cours sur 3 mois (widgets TradingView en direct, à l'ouverture de la ligne) et son impact : NQ + ES, NQ seul, ES seul ou faible (hors des deux indices).

## [1.21.0] — 2026-11-10
### Ajouté
- Backtesteur : bouton « 🤖 Jarvis » (Alt+Maj+J) : protocole de Rudy sur les bougies déjà rejouées (high / low Asia, London, Premarket, Midnight / 8h30 / 9h30 open, NDOG, NWOG le lundi, 1st P.FVG 7h et 9h30) dessiné sur le chart + rapport (niveaux pris / intacts, écart au prix, prochaines cibles, macro en cours). « Effacer les dessins Jarvis » ne retire que ses propres dessins.
- Backtesteur : Watchlist NQ / ES (Alt+W), alertes de prix (Alt+Maj+A : le replay se met en pause et sonne quand le prix touche), saisie directe du symbole (NQ, ES, MNQ, MES puis Entrée), curseur synchronisé entre NQ et ES.

## [1.20.0] — 2026-11-10
### Ajouté
- Calendrier : notes @InnerDiscipline de chaque jour (Pre-Market, AM Silver Bullet, Low probability…) affichées dans la case du jour quand il n'y a pas de note perso ; « Low probability » posé automatiquement si la note le dit.
- Calendrier : section « 📊 Stats — ce à quoi s'attendre chaque jour » sous le calendrier, avec le nouveau tableau « Quel jour tombe chaque news » (CPI, PPI, NFP, FOMC, Minutes, news rouges, fériés), par type de journée et par jour de la semaine.
- Données : `data/innerdiscipline.txt` (copie de la page Notion « Données stats InnerDiscipline (auto) »), relue au démarrage depuis GitHub ; mise à jour chaque dimanche par une tâche planifiée.

## [1.19.0] — 2026-11-10
### Ajouté
- Backtesteur (app desktop) : la bougie M1 se forme seconde par seconde avec les données 1 s du jour du replay (Préférences › Replay pour le désactiver) ; horloge à la seconde ; vitesses « Temps réel » et ¼× en plus.
- Backtesteur : toutes les unités de temps sont pré-chargées en arrière-plan après « Charger » ; changer d'UT ne relit plus les fichiers.
### Modifié
- → / L et ← / J avancent / reculent d'une bougie de l'unité de temps affichée.
- Lecture pilotée par l'horloge du marché (1× = 1 minute par seconde, les nuits et week-ends sont sautés).
- Replay environ 200 fois plus rapide à calculer (heures de New York mises en cache, agrégation incrémentale).

## [1.18.0] — 2026-11-10
### Ajouté
- Backtesteur : mode ETH / RTH (Alt+Maj+E : séance 9:30 - 16:00 NY, H1 / H4 alignées sur 9:30), graphique en ligne (Alt+Maj+L), échelle inversée (Alt+I), verrou de l'échelle des prix (clic droit sur l'axe), recherche d'outil (/), 2e chart NQ + ES par Alt+clic ou +, Tab / Maj+Tab entre les charts, Alt+Entrée pour agrandir le chart actif, premier plan / arrière-plan (Ctrl+Maj+↑ / ↓), curseurs Ctrl+Alt+C / A / D / E, fenêtre News (Alt+D).
- Échap : désélectionne, sinon annule le dernier ordre en attente.
- Préférences : « Enregistrer comme modèle par défaut » (le bouton « Par défaut » remet ensuite ces réglages).
### Modifié
- Afficher / masquer les news : Alt+Maj+N (Alt+Maj+E sert désormais à ETH / RTH).

## [1.17.0] — 2026-11-10
### Ajouté
- Backtesteur : bouton « ⌨ » (Raccourcis) pour personnaliser chaque raccourci clavier, avec les raccourcis FXReplay / TradingView par défaut (recentrer Alt+R, ordres Maj+B / Maj+S / Alt+B / Alt+S, Flatten Ctrl+Maj+C, rectangle Alt+E, vitesse ↑ / ↓, L / J, Go To Ctrl+G, plein écran, captures Ctrl+Alt+S / Alt+Maj+S…). Timeframe au clavier : 1, 5, 15, 60, 240, D, W ou M puis Entrée.
- Backtesteur : clic sur le rond bleu du menu Order = menu masqué ; « ● Order » passe à droite du bandeau du chart pour le réafficher (mémorisé).
- App Mac : build automatique (release `latest-mac`), journal « Journal de Woods » branché sur le Notion de Woods, icône propre.
- Journal de trading : bouton « ⟳ Synchroniser Notion » dans l'onglet du journal.
### Modifié
- Calendrier : les filtres High / Medium / Low / Earnings sont mémorisés à la fermeture ; les notes, le plan et le statut d'un jour (et le texte d'une semaine) sont enregistrés pendant la saisie (Annuler restaure l'état d'ouverture).
- Backtesteur : vitesse du replay ×1 par défaut ; clic sur une news = recentrage automatique (Alt+R) ; arborescence des objets uniquement dans le bandeau vertical.

## [1.16.0] — 2026-11-09
### Ajouté
- Calendrier : bascule « Par mois / Par semaine ». La vue semaine affiche une ligne par jour (Day · News (ET) · My plan), le bandeau « This week » et les flèches passent de semaine en semaine.
- Statut du jour : « Key day » (badge vert) et « Low probability » (badge rouge), plus un champ « Mon plan » (détail affiché dans la vue semaine).
### Modifié
- Bank holiday : même style que Closed (fond hachuré) avec le badge en gris au lieu du rouge.

## [1.14.3] — 2026-11-07
### Corrigé
- Synchro Notion : une ligne supprimée dans Notion (ex. un trade) disparaît de l'app en 30 s au plus (comparaison de la liste des lignes toutes les 30 s ; avant, une suppression n'était jamais détectée).
### Ajouté
- Tests de la détection des changements Notion (`desktop/notion.test.js`).

## [1.14.2] — 2026-11-07
### Modifié
- Review › Renommer une image : suggestions NQ / ES (H4, H1, m15, m1, NWOG & 1st m15 / m1, RTH ORG m15 / m1, STDV m1), Exécution théorique et Vraie Exécution ; H4 / H1 / m15 / m5 / m1 seuls retirés.

## [1.14.1] — 2026-11-07
### Modifié
- Synchro Notion → app : vérification des changements toutes les 5 s (au lieu de 45 s), une seule à la fois.
### Corrigé
- Synchro Notion : un trade créé ou modifié dans Notion dans la même minute que la dernière synchro n'était jamais détecté (dates Notion arrondies à la minute).

## [1.14.0] — 2026-11-07
### Modifié
- L'app s'ouvre toujours en fenêtre agrandie ; son nom au survol de l'icône est « Inner Circle Trader ».
- App Windows : boutons retirés car tout est automatique : « Synchroniser Notion » et « Synchro Notion : On/Off » (synchro Notion toujours active), « Synchroniser TopstepX » (n'apparaît que pour se reconnecter si la session a expiré), « Importer comptes.json / trades.json », « Exporter / Importer tags & images », « Journal Notion ». La version web garde ses imports.
### Corrigé
- Factures / abonnements (app Windows) : `app-data.json` n'est plus réécrit avant d'avoir été relu au démarrage (ni s'il est illisible), et toute sauvegarde qui contient moins de factures ou d'abonnements garde d'abord une copie horodatée de l'ancien fichier (`app-data-<date>.json`).

## [1.13.4] — 2026-11-07
### Modifié
- Journal de trading › Stats TopstepX › tableau Trades : colonnes « RR parfait », « Tags » et « Images » retirées.

## [1.13.3] — 2026-11-07
### Modifié
- `comptes.json` et `trades.json` sont toujours dans `Bureau\Inner Circle Trader\data` (hors du dépôt, à côté des bougies) : copie lisible et sauvegarde de la base du journal, réécrite à chaque synchro.

## [1.13.2] — 2026-11-07
### Modifié
- `comptes.json` et `trades.json` sont lus et fusionnés dans la base au démarrage, puis réécrits à jour après chaque synchro TopstepX et chaque import : les comptes passés ou fermés sont toujours là, même sans synchro.
- `.gitignore` : ces deux fichiers de compte ne partent jamais dans le dépôt.

## [1.13.1] — 2026-11-07
### Corrigé
- Journal TopstepX : une synchro ne supprime plus jamais un compte ni un trade déjà enregistré dans `journal-db.json` ; elle ajoute et met à jour (fusion par ID). Un compte que TopstepX ne renvoie plus (challenge passé, compte fermé) est archivé avec ses trades.
- App Windows : « Importer comptes.json / trades.json » est de nouveau disponible et **fusionne** le fichier dans la base locale (les données existantes restent prioritaires) au lieu de remplacer l'affichage.
### Ajouté
- Tests de la fusion (`desktop/topstepx.test.js`).

## [1.13.0] — 2026-11-07
### Ajouté
- Langue de l'interface : français (par défaut) ou anglais, dans **Profil › Langue / Language** (mémorisée, clé `econcal-lang`).
- Couvre l'interface visible : menu, profil, journal, Journal backtest, backtesteur (barre du haut, outils de dessin, fenêtres, messages), boîtes de confirmation. Dictionnaire FR→EN en fin d'`index.html`.

## [1.12.0] — 2026-11-07
### Ajouté
- Type de compte du backtest (bouton du compte en haut à gauche) : **Prop firm** (50K / 100K / 150K, MLL trailing, DLL, objectif, consistance, règle de payout réglables) ou **Classique** (sans règles, MLL / DLL masqués).
- Drapeau « Clôturer la session » : récapitulatif enregistré dans le nouvel onglet **Journal de trading › Journal backtest** (P&L, win rate, RR, profit factor, durée moyenne, jours, objectif atteint, consistance, payouts possibles avec leurs dates).
- Test automatique des stats du Journal backtest dans `tools/check.js`.

## [1.11.0] — 2026-11-07
### Ajouté
- 2 charts : réticule synchronisé (même heure sur les deux charts, prix de la bougie de l'autre symbole).
- Dessins sur le 2e chart, enregistrés à part (clé `bt-draw2-<mise en page>-<symbole>`) ; le chart cliqué devient le chart actif (outils, raccourcis, arborescence).

## [1.10.0] — 2026-11-07
### Ajouté
- Chaque mise en page a ses propres dessins ; sauvegarde automatique toutes les 5 s.
- Bouton « Arborescence des objets » dans la barre d'outils de gauche.
- README complet et ce CHANGELOG.
### Corrigé
- La barre du haut du backtesteur défile au lieu de couper ses boutons.

## [1.9.2] — 2026-11-07
### Corrigé
- Plus de boucle de relance quand `Inner Circle Trader.update.exe` est lancé directement.
- Plus de génération de CSV à chaque synchro ; lecture souple des CSV par unité de temps.

## [1.9.0] — 2026-11-07
### Ajouté
- Bougies natives par unité de temps (m2 … M) depuis des CSV, boutons W et M.

## [1.8.0] — 2026-11-07
### Ajouté
- 2 charts côte à côte (NQ + ES) synchronisés sur le replay.

## [1.7.0] — 2026-11-07
### Ajouté
- News Forex Factory : drapeaux sous les bougies, panneau News, Maj+W.

## [1.6.0] — 2026-11-07
### Ajouté
- Préférences du chart, sessions de backtest enregistrées, mises en page.

## [1.5.0] — 2026-11-07
### Ajouté
- Arborescence des objets : groupes, renommer, glisser-déposer, multi-sélection, clic droit.

## [1.4.0] — 2026-11-07
### Ajouté
- Moteur de dessin générique et ~70 nouveaux outils.

## [1.3.0] — 2026-11-07
### Ajouté
- Barre d'outils façon FXReplay, favoris, TP/SL glissables avec P&L.

## [1.2.0] — 2026-11-07
### Modifié
- L'app devient « Inner Circle Trader » ; données sur le Bureau ; sauvegardes quotidiennes.

## [1.0.0]
- Première version « Economic Calendar ».
