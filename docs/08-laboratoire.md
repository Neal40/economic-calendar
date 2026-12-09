# Laboratoire

Les pages d'analyse et d'outils : Graphique, Checklist et Backtesteur ont leur propre guide ([Graphique](03-graphique.md), [Checklist](06-journal-review-checklist.md#checklist), [Backtesteur](05-backtesteur-et-replay.md)). Voici les autres.

## Saisonnalité

Comme les « Seasonals » de TradingView : comment un marché se comporte d'habitude au fil de l'année.

- **Une courbe par année** (variation depuis la clôture de l'année précédente) et la **moyenne** des années complètes, sur 3 à 25 ans.
- Années masquables, valeurs au survol.
- **Variations mensuelles** : moyenne de chaque mois et part des années où il a été positif.
- Marchés : NQ, ES, YM, RTY, Nasdaq 100, S&P 500, Dow Jones, VIX, or, argent, pétrole, gaz, cuivre, dollar, EUR/USD, taux US, Bitcoin…
- Données : environ 25 ans de clôtures journalières (Yahoo Finance), mises à jour chaque soir, complétées par les jours les plus récents de la page Graphique.

## Skill IA & Coach IA

### Profil prop firm

Un score sur 100 et un statut (**Profil partenaire**, **En bonne voie**, **À consolider**, **Profil à risque**) face aux critères d'Apex, calculés sur tes trades, leurs tags, tes fiches Notion et tes comptes prop firms. Dix critères en quatre blocs :

| Bloc | Ce qui est regardé |
|---|---|
| Système défini | règles exactes écrites, trades pris dans ton système |
| Constance | taille, jours tradés, gestion du risque (tranches, limite journalière) |
| Ce qu'Apex ne veut pas | gain de chance (seuil de consistance), gambling, revenge, trading erratique, jours « remplissage » |
| Partenariat | respect du plan, croissance régulière |

- Critère par critère : ce qui va, ce qui manque, et les trades concernés.
- **Prêt pour un payout** : où tu en es pour chaque compte.
- Alertes en direct (facultatives) quand un critère se dégrade.

### Coach IA (app Windows / Mac)

Claude lit ton rapport complet (score, critères, stratégie, payouts, comptes) et te rend un plan : ton statut, tes trois points faibles chiffrés, le plan de la semaine et ce qu'il faut garder.

- Il parle **discipline, risque et process** seulement, jamais du sens du marché.
- Il faut ta propre clé API Claude, chiffrée sur ton PC ; elle ne quitte jamais l'app autrement que pour appeler Claude.

## Excalidraw

Un tableau blanc ([Excalidraw](https://github.com/excalidraw/excalidraw)) dans l'app, en français.

- Plusieurs tableaux (nouveau, renommer, dupliquer, supprimer), sauvegarde automatique.
- App Windows / Mac : un fichier `.excalidraw` par tableau dans `Bureau\Inner Circle Trader\Excalidraw`.
- **Exporter** en PNG ou SVG (échelle, marge, fond, mode sombre, sélection seule), avec un aperçu exact avant d'enregistrer ou de copier.
- **Partager sur X** en brouillon : texte du post et image prête à coller.

## Trade copier

Copie les ordres d'un compte **Tradovate** « leader » vers des comptes « followers ».

> ⚠️ En mode réel, le Trade copier passe de **vrais ordres** sur tes comptes. Il démarre en **simulation** par défaut : teste toujours en simulation avant de passer en réel.

- Tes identifiants Tradovate sont chiffrés sur ton PC.
- La Checklist et son verrou ne touchent jamais au Trade copier ni à tes comptes réels.
