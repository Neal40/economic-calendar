# Comptes prop firms

Tous tes comptes **Topstep, Apex, My Funded Futures, Tradeify et Phidias** au même endroit, avec ce que tu as payé et ce qu'on t'a versé.

## Synchroniser

Le bouton **Synchroniser** (ou « Synchroniser toutes les prop firms ») ouvre le site de chaque prop firm dans une fenêtre de l'app. Tu t'y connectes toi-même (2FA comprise) ; la connexion est gardée pour la fois suivante.

- L'app lit seulement ce que ton tableau de bord affiche : comptes, journées, trades, payouts, achats. Elle ne modifie rien chez la prop firm.
- Tout est fusionné dans `Bureau\Inner Circle Trader\comptes\comptes.json`. Rien n'est jamais supprimé ; les preuves (payouts, reçus) sont gardées.

## Les pages

| Page | Contenu |
|---|---|
| **Mes comptes** | vue d'ensemble : comptes actifs et inactifs, capital total, positions gagnantes / perdantes, profitabilité totale, positions en cours |
| **Topstep, Apex, MFFU, Tradeify, Phidias** | KPI, courbe de capital par compte, jours de trading, tous les comptes de la firm |
| **Payouts** | chaque demande : compte, montant, jours de trading, dates, statut, preuve |
| **Reçus** | tes achats (évaluations, activations, resets, abonnements), totaux par mois |
| **Bilan** | frais payés contre payouts reçus |
| **Simulateur** | tes chances de passer un challenge |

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

## Affiliation

**Paramètres › Affiliation** : une carte par prop firm avec la réduction, le code promo (bouton Copier) et le lien d'affiliation, modifiables.
