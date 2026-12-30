# Laboratoire

Les pages d'analyse et d'outils : Graphique, Checklist et Backtesteur ont leur propre guide ([Graphique](03-graphique.md), [Checklist](06-journal-review-checklist.md#checklist), [Backtesteur](05-backtesteur-et-replay.md)). Voici les autres.

## Prof

Pour t'entraîner sur tes propres règles, avec des scénarios inventés (jamais le marché en direct, aucun ordre).

- **Exos** : une question à la fois, corrigée tout de suite. Un scénario donne l'heure, le setup, le DOL, le drawdown, la SMT, ES et les news : tu prends ou tu passes, puis tu donnes la raison, ou le risque et la sortie. Les faits sont rangés comme ta routine : news, biais et narrative, puis la checklist, puis ton compte. D'autres questions portent sur la gestion, le risque, le payout et les créneaux.
- **Contrôle** : 10 questions, 10 minutes, une note sur 20 et la correction à la fin.
- **Dictée** : la voix décrit une séquence, tu l'écris (abréviations acceptées) ou tu la remets dans l'ordre. **Mes séquences** ajoute les tiennes.
- **Ce que dit ton Journal de Neal** (en bas du Suivi) : tes trades réels avec ou sans SMT, par conditions, par type et par séquence. Il faut avoir synchronisé Notion dans Review.
- **Suivi** : moyenne des 12 dernières réponses par thème et notes des contrôles. Un thème raté revient plus souvent ; 20 réponses de suite à 85 % ou plus font monter d'un niveau (3 au total).
- **Règles** : les réglages qui servent à corriger. Les changer change les bonnes réponses. Tu peux aussi couper des thèmes, et mettre tes propres créneaux et tes propres models. Sur Mac, la page part de zéro : chacun ses règles.

Tout reste sur ton appareil. La voix est celle du système : sans voix, utilise **Lire le texte**.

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

## Excel

Tes données dans un classeur, un tableau par feuille : trades, journées, comptes, payouts, achats, calendrier, COT, saisonnalité.

- **App Windows / Mac** : `Bureau\Inner Circle Trader\Excel\Terminal ICT.xlsx`, réécrit après chaque synchro si « Garder le fichier à jour » est coché.
- Fais tes analyses dans **un autre classeur**, relié par Données › Obtenir des données › À partir d'un classeur Excel, puis Actualiser tout. L'app réécrit son fichier en entier.
- « Terminal ICT.xlsx » ouvert dans Excel ne peut pas être réécrit : ferme-le.
- Le sens est unique : de l'app vers Excel. Rien n'est envoyé sur Internet.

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
