# Graphique

Une page façon **TradingView** : plusieurs graphiques, indicateurs, scripts Pine, outils de dessin, alertes, trading démo et replay.

## Les données

| Source | Symboles | Remarque |
|---|---|---|
| **TopstepX** | NQ, ES, YM, RTY et leurs micros, or, pétrole, devises, taux, agricoles, crypto… | En direct (relu chaque seconde), contrat par contrat : voir [Contrats et rollover](04-contrats-et-rollover.md). Demande la connexion TopstepX. |
| **Forex Factory** | EUR/USD, GBP/USD, USD/JPY…, S&P 500, Nikkei, DXY, VIX, or et pétrole spot, Bitcoin, Ether | Prix indicatifs, sans volume. |
| **TradingView** (app Windows / Mac) | n'importe quel symbole de TradingView, dont les continus `NQ1!`, `ES1!` | Options SET (règlement comme clôture) et B-ADJ (ajustement au rollover) dans la barre du bas. Un compte TradingView facultatif donne plus d'historique. |
| **Fichiers CSV** | tes propres bougies, importées | Gardées dans l'app. |

Pour NQ, ES, MNQ et MES, l'historique ancien vient aussi de tes fichiers de bougies (dossier `data_csv`, synchro du soir, historique Databento) ; les 21 derniers jours viennent toujours de TopstepX.

**Historique chargé** (menu des unités de temps) : 5 000 bougies par défaut, ou **1 an** pour les unités de 1 à 59 minutes (utile pour les stratégies Pine).

## Unités de temps

De **1 seconde à 12 mois**, avec tes favorites dans la barre du haut. Une unité absente chez TopstepX est recalculée à partir d'une plus fine. Les bougies sont alignées sur l'heure de New York (séance de 18:00 à 17:00).

## Plusieurs graphiques, onglets et fenêtres

- **1 à 8 graphiques** par mise en page, avec symbole, mire, heure ou dessins synchronisés au choix.
- **Onglets** (comme un navigateur), groupés et liés entre eux, et **fenêtres détachées**.
- **Mises en page** enregistrées, et **modèles de fenêtre** (ex. un top-down M / W / D / H4 en un clic).
- **Recherche rapide** : Ctrl+K (Cmd+K sur Mac).

## Indicateurs

- Près d'une centaine d'indicateurs classiques (moyennes, RSI, MACD, bandes, volume, ATR…), avec leurs réglages, modèles et configurations.
- **Pack ICT** : sessions et killzones, niveaux (PDH / PDL, ouvertures), NWOG / NDOG, gaps et FVG.
- Indicateurs en direct : seule la fin est recalculée, pour rester fluide même avec un an d'historique.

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
