# Comptes prop firms

Tous tes comptes **Topstep, Apex, My Funded Futures, Tradeify et Phidias** au même endroit, avec ce que tu as payé et ce qu'on t'a versé.

## Synchroniser

Le bouton **Synchroniser** ouvre le site de la prop firm dans une fenêtre de l'app. Tu t'y connectes toi-même (2FA comprise) ; la connexion est gardée pour la fois suivante.

- **Une seule prop firm à la fois** (v1.178.0) : sur la page Topstep, seul Topstep est demandé. La carte **+ Ajouter un nouveau compte** de Mes comptes demande quelle prop firm synchroniser (avant, elle ouvrait les 5 fenêtres de connexion d'affilée).
- Sur les pages Payouts et Reçus, **Synchroniser mes prop firms** ne prend que celles où tu as déjà des comptes, payouts ou achats. Pendant une synchro de plusieurs, **Arrêter après celle-ci** saute les suivantes.

- L'app lit seulement ce que ton tableau de bord affiche : comptes, journées, trades, payouts, achats. Elle ne modifie rien chez la prop firm.
- Tout est fusionné dans `Bureau\Inner Circle Trader\comptes\comptes.json`. Rien n'est jamais supprimé ; les preuves (payouts, reçus) sont gardées.

## Les pages

| Page | Contenu |
|---|---|
| **Mes comptes** | vue d'ensemble : comptes actifs et inactifs, capital total, positions gagnantes / perdantes, profitabilité totale, positions en cours |
| **Topstep, Apex, MFFU, Tradeify, Phidias** | KPI, courbe de capital par compte, jours de trading, tous les comptes de la firm |
| **Payouts** | en haut, **Où en sont tes comptes financés** : payout possible ou pas, et ce qu'il manque, pour chaque compte financé encore ouvert ; puis chaque demande : compte, montant, jours de trading, dates, statut, preuve |
| **Reçus** | tes achats (évaluations, activations, resets, abonnements), totaux par mois |
| **Bilan** | frais payés contre payouts reçus |
| **Simulateur** | tes chances de passer un challenge |

## Payout des comptes Topstep

Sur un compte Express Funded ou Live Funded, la page Topstep montre le panneau **Payout**, calculé par l'app avec la politique de payout de Topstep (help.topstep.com, lue le 11/12/2026) :

- **Express Funded Standard** : 5 jours gagnants de 150 $ ou plus depuis le dernier payout, et un profit depuis ce payout (pas pour le premier).
- **Express Funded Consistance** : 3 jours tradés, et ton meilleur jour au plus 40 % du profit du cycle. L'app dit combien de profit il manque.
- **Live Funded** : 5 jours gagnants de 150 $ ou plus par cycle ; le compteur des 30 jours gagnants en Live (payouts quotidiens) est affiché.
- **Montant** : 50 % du solde, plafonné en Express Funded (50K : 2 000 $ ou 3 000 $, 100K : 3 000 $ ou 4 000 $, 150K : 5 000 $ ou 6 000 $), 125 $ au moins. Le plafond est doublé si tu as ajouté la DLL à l'achat du Combine (offre limitée de Topstep) : l'app ne peut pas le savoir.
- Le jour de la demande ne compte pas pour le cycle suivant. Le parcours (Standard ou Consistance) se change dans le panneau s'il est mal deviné.

Apex, MFFU et Tradeify donnent eux-mêmes l'éligibilité sur leur tableau de bord : l'app reprend ce qu'ils indiquaient à la dernière synchro. Vérifie toujours sur le tableau de bord de la prop firm avant de demander un payout.

## Bilan

- **En haut** : frais payés, payouts reçus (et en attente), résultat net, retour sur frais, coût moyen d'un compte funded, challenges réussis.
- **Courbe** des frais et des payouts cumulés, mois par mois.
- **Compte par compte** (« rentabilisé » quand ses payouts couvrent ses frais), par prop firm, par mois et par type de frais.
- En **euros** au taux BCE du jour de chaque achat et de chaque payout, ou en dollars.

## Simulateur

Le simulateur rejoue des milliers de challenges en tirant au hasard **tes vraies journées** de trading TopstepX (tous tes comptes ou un seul, sur la période de ton choix), ou des journées faites à partir de tes chiffres.

- Challenges : Topstep, Apex, MFFU, ou tes propres règles (objectif, perte max fin de journée / intraday / fixe, limite journalière, consistance, jours minimum et maximum).
- Résultat : chances de passer, de cramer, de ne pas finir à temps, nombre de jours pour passer, nombre moyen de challenges à acheter (et leur coût), 40 parcours détaillés.
- **Et si…** : rejoue tes journées avec une autre taille, un maximum de positions, un arrêt après 1, 2 ou 3 pertes, un stop ou un objectif journalier, ou seulement tes positions sans règle cassée. Les idées les plus parlantes sont déjà testées et classées.

> Une simulation n'est pas une promesse : elle suppose que tes prochaines journées ressemblent aux anciennes.

### Montée en puissance

Onglet du Simulateur : ce que donnent plusieurs comptes funded copiés, une taille qui monte par paliers de profit, et une part des payouts remise dans de nouveaux comptes.

- Mêmes journées que « Passer un challenge », 1 000 parcours, comparés à « rester comme au départ » et à « doubler la taille tout de suite ».
- Tous les comptes prennent les mêmes trades : ils gagnent et crament ensemble.
- Modèle simplifié (Express Funded 50K Standard de Topstep au départ, tout est réglable) : sans limite de contrats par palier, ni DLL, ni creux pendant un trade.

## Comparateur

Les offres de 14 prop firms futures côte à côte : prix, activation, objectif, perte max, limite du jour, consistance, jours minimum et part des profits.

- **Tes chances** : part des essais réussis sur 1 000, avec les mêmes journées que le Simulateur (à partir de 20 journées de trades, sinon « Mes chiffres »).
- **Coût par réussite** : essais ratés, abonnement et activation compris, en moyenne.
- Un clic sur une offre donne le détail et le bouton **Tester dans le Simulateur**.
- « À vérifier » : la firme n'affiche pas l'information. Prix et règles sont relevés à la main, à la date écrite en haut de la page. Vérifie-les avant d'acheter.

## Affiliation

**Paramètres › Affiliation** : une carte par prop firm avec la réduction, le code promo (bouton Copier) et le lien d'affiliation, modifiables.
