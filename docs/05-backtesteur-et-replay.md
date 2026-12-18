# Backtesteur et replay

Rejouer le marché bougie par bougie, trader dessus comme en direct, et suivre tes résultats par session et par stratégie.

Depuis la v1.132.0, il n'y a plus qu'un seul chart de backtest : **le replay de la page Graphique**. Les pages du Backtesteur servent à préparer et analyser tes sessions.

## Lancer un replay

1. Page **Graphique**, bouton **Replay** (barre du haut).
2. Choisis une date et une heure (New York), ou **🎲 Au hasard**.
3. Choisis le compte : solde, et au besoin des **règles de prop firm** en un clic (voir plus bas).

Les bougies s'arrêtent à l'heure choisie, puis avancent avec la **barre de replay** :

| Commande | Effet |
|---|---|
| ▶ / ⏸ (Maj+Espace) | lecture / pause |
| ▶\| (Maj+→) | pas suivant ; appui long = avance continue |
| \|◀ (Maj+←) | pas précédent |
| ⏮ | retour au départ |
| Vitesse | de 0,5 à 60 pas par seconde |
| Pas | de 1 seconde à 4 heures |
| ↪ Aller à | une date, une news, une macro… (liste personnalisable) |
| ✕ | revenir au direct |

- La bougie en cours se forme minute par minute (seconde par seconde avec un pas en secondes et des données 1 s), sur toutes les unités jusqu'au mensuel. Les nuits et les week-ends sont sautés.
- Tout le reste de la page marche pendant le replay : dessins, indicateurs, scripts Pine, plusieurs graphiques, onglets.
- Le direct, les alertes et ton compte démo habituel sont en pause pendant le replay.

## Trader sur le replay

- **Nom du contrat** (v1.185.2) : il suit la date du replay, avec le même calendrier que la page Graphique (roll du CME le lundi avant le 3e vendredi, bascule la veille à 18:00 New York). Un replay du vendredi 11/12/2026 affiche **NQZ26**, celui du lundi 14/12/2026 **NQH27**. Liste des symboles, liste Contract, titre et filigrane du graphique, liste de surveillance : tout suit. Un trade du journal garde le contrat de son heure d'entrée. Seul le nom change : les bougies lues restent les mêmes.
- Panneau **Order** façon TopstepX (ouvert au lancement) : contrat (MNQ, NQ, MES, ES), Market / Limit / Stop, nombre de contrats, Bid / Ask, **Position Bracket** (SL / TP en ticks), BUY / SELL, FLATTEN ALL, CANCEL ALL.
- Tout le trading de la page Graphique marche aussi : panneau Trading, boutons Vendre / Acheter, clic droit, TP / SL glissés, breakeven au double-clic.
- Les ordres sont exécutés **bougie par bougie**, au plus haut / plus bas de chaque bougie : rien n'est sauté, même en lecture rapide.
- **Barre de compte** en haut : nom du compte, heure du replay, BAL, MLL, RP&L, UP&L, DLL (avec sa jauge), objectif, ↺ compte neuf, ⚑ terminer.
- **Retour arrière** : reculer dans le replay remet le compte comme il était à cette heure ; les trades d'après sont annulés.

## Règles de prop firm

Au lancement du replay ou à la création d'une session, choisis un modèle : **Topstep** (Trading Combine, Static), **Apex** (EOD, Intraday), **My Funded Futures** (Rapid, Pro, Builder), **Tradeify** (Growth, Select), **Phidias** (Fundamental, Premium, Express to Live), de 25K à 150K selon la firm.

- Objectif, perte max (MLL) en fin de journée, intraday ou fixe, limite journalière (DLL), consistance et jours minimum sont remplis tout seuls. Les règles ont été relevées sur les sites des prop firms ; vérifie-les avant de t'y fier.
- **MLL ou DLL touchée** : positions fermées, ordres annulés, nouveaux ordres refusés (jusqu'à la séance suivante pour la DLL).
- **Challenge échoué** ou **réussi** : un écran le dit, avec un certificat (mention « simulation ») en cas de réussite. « Recommencer » ouvre un compte neuf au départ de la session.

## Les pages du Backtesteur

| Page | Contenu |
|---|---|
| **Testing › Tableau de bord** | activité, série de jours, objectif de temps, taux de réussite, résultats par actif |
| **Testing › Sessions** | tes sessions : reprendre, dupliquer, mettre à la corbeille |
| **Testing › Trades** | tous les trades de backtest, filtrables, avec notes, tags et checklists |
| **Testing › Analytique** | statistiques détaillées d'une session ou d'une sélection, et **Par setup** : trades, win rate (hors breakeven), R moyen et P&L de chaque tag, sur toutes les sessions ou celles des filtres (un trade à plusieurs tags compte dans chacun) |
| **Stratégies** | une fiche par stratégie : règles par catégorie, paramètres, documents avec images, trades liés, bouton « Tester », et **🧪 Backtest auto Pine** (un script Pine de stratégie rejoué bougie par bougie sur tes bougies 1 minute de NQ, MNQ, ES ou MES) |
| **Paramètres** | préférences du backtest, spreads et commissions par actif, tags du journal, modèles de notes et de checklists, corbeille |

### Créer une session

**Créer une session** : type Backtesting ou Prop firm, nom, solde, règles (et mode strict), stratégie, actifs, dates, puis les options (commissions, spreads, glissement…).

- Une session garde son compte, reprend à l'heure où tu l'as laissée et envoie ses trades et ton temps (temps passé, temps de marché rejoué) aux pages du Backtesteur.
- **Mode strict** : pas de retour arrière.
- Une session avec une **date de fin** s'arrête à 17:00 (New York) ce jour-là.

## Les données du backtest

**Depuis la v1.169.0**, le replay d'un symbole TopstepX lit **une seule source** :

- le replay (ou la session) commence dans l'historique de TopstepX (≈ 14 mois) : **les bougies de TopstepX**, les mêmes que leur graphique (en secondes, seulement les jours que TopstepX garde en 1 s) ;
- il commence avant : **tes bougies enregistrées**, pour tout le replay.

Les bougies enregistrées de NQ, ES, MNQ et MES sont lues dans cet ordre :

1. **`data_csv`** : bougies téléchargées à la main, toutes unités de temps.
2. **Historique 2010+** (Databento) : bougies 1 minute depuis 2010, avec ta clé Databento (bouton du Backtesteur ; une estimation gratuite du coût est faite avant).
3. **Synchro du soir** : bougies 1 minute depuis juillet 2023 et 1 seconde des derniers jours, téléchargées de TopstepX chaque soir à 23:01, contrat par contrat.

Les micros (MNQ, MES) utilisent leurs propres bougies si elles existent, sinon celles du NQ / ES.

- **Écarter les données douteuses** (activé par défaut) : retire les bougies hors séance et les sauts aberrants qui reviennent (dont les bougies d'un autre contrat pendant un rollover).
- **Réparer** : retélécharge tout l'historique de la synchro (les anciens fichiers sont gardés à côté).

Voir aussi [Contrats et rollover](04-contrats-et-rollover.md#les-bougies-enregistrées-sur-ton-pc).
