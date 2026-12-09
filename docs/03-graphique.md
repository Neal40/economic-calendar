# Graphique

Une page façon **TradingView** : plusieurs graphiques, indicateurs, scripts Pine, outils de dessin, alertes, trading démo et replay.

## Les données

| Source | Symboles | Remarque |
|---|---|---|
| **TopstepX** | NQ, ES, YM, RTY et leurs micros, or, pétrole, devises, taux, agricoles, crypto… | En direct (relu chaque seconde), contrat par contrat : voir [Contrats et rollover](04-contrats-et-rollover.md). Aussi en ticks. Demande la connexion TopstepX. |
| **Forex Factory** | EUR/USD, GBP/USD, USD/JPY…, S&P 500, Nikkei, DXY, VIX, or et pétrole spot, Bitcoin, Ether | Prix indicatifs, sans volume. |
| **TradingView** (app Windows / Mac) | n'importe quel symbole de TradingView, dont les continus `NQ1!`, `ES1!` | Options SET (règlement comme clôture) et B-ADJ (ajustement au rollover) dans la barre du bas. Un compte TradingView facultatif donne plus d'historique. |
| **Fichiers CSV** | tes propres bougies, importées | Gardées dans l'app. |

Pour NQ, ES, MNQ et MES, l'historique ancien vient aussi de tes fichiers de bougies (dossier `data_csv`, synchro du soir, historique Databento) ; les 21 derniers jours viennent toujours de TopstepX.

**Historique chargé** (menu des unités de temps) : 5 000 bougies par défaut, ou **1 an** pour les unités de 1 à 59 minutes (utile pour les stratégies Pine).

## Unités de temps

De **1 seconde à 12 mois**, avec tes favorites dans la barre du haut. Une unité absente chez TopstepX est recalculée à partir d'une plus fine. Les bougies sont alignées sur l'heure de New York (séance de 18:00 à 17:00).

### Graphiques en ticks

Une bougie en ticks se ferme après un **nombre de transactions**, pas après une durée : 100 ticks = une bougie toutes les 100 transactions. Quand le marché accélère, les bougies se resserrent ; quand il est calme, elles s'espacent.

- **Section Ticks** en haut du menu des unités : 100, 500, 1 000, 2 000 et 5 000 ticks, comme sur TopstepX. Étoile pour les mettre dans la barre du haut.
- **Nombre personnalisé** : tape par exemple `600T` (ou `600 ticks`) dans le champ « Personnalisé » du menu. Si TopstepX ne sert pas ce nombre tel quel, l'app regroupe des bougies qu'il sert (600 = 6 × 100 ticks), en recomptant depuis le début de chaque séance (18:00 New York).
- **Contrats TopstepX seulement** (NQ, ES, MNQ, MES, or…), dans l'app Windows / Mac. TopstepX garde environ **un mois** de ticks : on ne remonte pas plus loin.
- En direct comme les autres unités (relu chaque seconde). Plusieurs bougies peuvent commencer dans la même seconde : elles restent dans l'ordre des transactions.
- Pas de compte à rebours ni de replay en ticks (le replay rejoue des secondes et des minutes).

Si un graphique en ticks affiche « Données indisponibles » ou « Aucune bougie », passe en 1 minute puis reviens : si le message reste, TopstepX n'a pas renvoyé de bougies en ticks pour ce symbole (voir [Questions fréquentes](11-questions-frequentes.md)).

## Plusieurs graphiques, onglets et fenêtres

- **1 à 8 graphiques** par mise en page, avec symbole, mire, heure ou dessins synchronisés au choix.
- **Onglets** (comme un navigateur), groupés et liés entre eux, et **fenêtres détachées**.
- **Mises en page** enregistrées, et **modèles de fenêtre** (ex. un top-down M / W / D / H4 en un clic).
- **Recherche rapide** : Ctrl+K (Cmd+K sur Mac).

## Indicateurs

- Près d'une centaine d'indicateurs classiques (moyennes, RSI, MACD, bandes, volume, ATR…), avec leurs réglages, modèles et configurations.
- **Pack ICT** : sessions et killzones, niveaux (PDH / PDL, ouvertures), NWOG / NDOG, gaps et FVG.
- Indicateurs en direct : seule la fin est recalculée, pour rester fluide même avec un an d'historique.

### Bandes VWAP

Le VWAP (prix moyen pondéré par le volume) avec **trois bandes d'écart-type** de chaque côté : VWAP en blanc, bandes 1 et 2 en violet, bande 3 en rose pointillé, fonds violets de plus en plus marqués vers l'extérieur.

- **Période d'ancrage** : Séance (depuis 18:00 New York, comme le CME), **RTH** (depuis 9:30 New York), Semaine ou Mois.
- **Écarts** : 1, 2 et 3 écarts-types par défaut, chacun réglable ; la bande 3 se coupe.
- Couleurs, épaisseurs et styles de trait dans l'onglet Style des réglages.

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

- Plus de 80 outils : lignes, rayons, canaux, Fibonacci, Gann, figures harmoniques, Elliott, positions longue / courte, mesures, formes, texte, texte ancré, images, pinceau…
- **Aimant** faible, fort ou à intensité personnalisée (en %) ; Cmd (Mac) ou Ctrl (Windows) maintenu l'inverse le temps du geste.
- **Arborescence des objets** : groupes, renommer, masquer, verrouiller, glisser-déposer, sélection multiple.
- **Synchro** de chaque dessin : ce graphique seulement, la mise en page, plusieurs mises en page, ou partout.
- **Visibilité par unité de temps**, modèles de style, copier / coller entre graphiques et actifs.
- Rangés **par actif** (NQ et MNQ ensemble), pas par contrat : un rollover n'en efface aucun, et l'app propose de les décaler de l'écart entre les deux contrats (voir [Tes dessins au rollover](04-contrats-et-rollover.md#tes-dessins-au-rollover)).
- **Raccourcis** de TradingView (personnalisables), clic molette réglable.

## Alertes

Sur un prix, un dessin ou un croisement (clic droit sur un dessin › Ajouter une alerte, ou Alt+A). Une alerte déclenchée sonne, s'affiche, s'inscrit dans le journal des alertes et part sur **ton téléphone** si tu l'as activé (case « Téléphone » de chaque alerte). Voir [Paramètres](09-parametres.md#alertes-sur-le-téléphone).

## Trading démo (paper trading)

Aucun vrai ordre n'est passé depuis cette page.

- Panneau **Trading** : marché, limite, stop, quantité en contrats ou au risque en dollars, TP / SL sur plusieurs niveaux.
- Boutons **Vendre / Acheter** sur le graphique, ordres au clic droit, TP / SL glissés sur le graphique, **breakeven au double-clic** sur le SL.
- Plusieurs **comptes démo**, et le panneau **Paper Trading** en bas (positions et ordres).
- La **Checklist** peut verrouiller les nouveaux ordres démo pour la journée (verrou volontaire).

## Replay

Le bouton **Replay** rejoue le marché bougie par bougie, avec ordres, règles de prop firm et sessions de backtest : voir [Backtesteur et replay](05-backtesteur-et-replay.md).

## Panneaux de droite

Liste de surveillance, alertes, arborescence, Actualités, Trading, Pine, fenêtre de données, et **Détails** du symbole : prix, plage sur 52 semaines, performance, **contrat en cours et date de la prochaine bascule** (avec le lien « Pourquoi ? » vers l'explication du rollover).

## Mode partage d'écran

Le bouton **Partage d'écran** de la barre du bas (ou **Alt+Maj+H**) masque ton solde, ton P&L, tes positions, tes ordres et tes marques d'exécution. Pratique pour un live, une vidéo ou une capture. Il reste actif au redémarrage.

## Si ça rame

**Paramètres › Profil › Application › Ça rame ?** mesure pendant 10 secondes ce qui ralentit l'app pendant que tu fais ce qui rame (images par seconde, blocages, processeur, mémoire, carte graphique, temps pris par chaque graphique et chaque indicateur). Le rapport est prêt à copier, par exemple dans une conversation avec Claude. Voir aussi [Questions fréquentes](11-questions-frequentes.md).
