# Journal, Review et Checklist

## Journal de trading

Tes trades **TopstepX**, relus au lancement puis toutes les 5 minutes (app Windows / Mac). Le bouton **⟳ Synchro TopstepX** relance la synchro.

### Stats TopstepX

- Les **KPI** (P&L net, taux de réussite, profit factor, gain moyen / perte moyenne…), chacun avec une phrase qui le résume (« 3 jours verts sur 4 »).
- **Comptes** : chaque compte TopstepX, son solde et ses chiffres.
- Graphiques (dont la courbe de capital) et **calendrier P&L**.
- **Tableau des trades**, avec tags et images (la fiche **Tags** de chaque trade : note de setup de S à C, raison de sortie, erreurs…).
- **MAE / MFE** : deux colonnes du tableau des trades, en points : jusqu'où le prix est allé contre toi (MAE) et en ta faveur (MFE) pendant le trade, avec les bougies de TopstepX (5 s, ou 1 min pour un trade de plus de 20 min) du contrat du trade. Au survol, le montant en dollars. Au-dessus du tableau, les moyennes des gagnants et des perdants, et la part du MFE que tu as gardée sur les gagnants. Calculés dans l'app Windows / Mac, une seule fois par trade.
- **Relire un trade** : bouton **Voir** au bout de la ligne du trade. La page Graphique s'ouvre sur l'actif du trade, à son heure, en 1 min (5 min si le trade a duré plus de 2 h), avec les marques d'entrée / sortie et les traits des news. Le TP et le SL ne sont pas dans les données de TopstepX, donc ils ne s'affichent pas.

### Discipline

Tes règles, vérifiées sur tes positions réelles : check-in du matin fait, stop respecté, nombre de trades, taille, trading dans tes killzones, news, pause après une perte, perte max.

- Coût des erreurs taguées, respect du plan, journées propres et séries.
- **Alertes en direct** (facultatives) quand une règle vient d'être cassée.

### Performance

Équité nette et brute, drawdown (max, le plus long, actuel), espérance en dollars et en R, profit factor, distribution des R, séries, résultats après une perte, par jour × killzone, par heure d'entrée, par contexte (avis du matin, jours de news, entrée à 15 min ou moins d'une news rouge), par compte, par tag. Deux périodes peuvent être comparées côte à côte.

### Autres onglets

- **20/80** : les valeurs qui font l'essentiel de tes gains et de tes pertes, et « sortie à 2R ou 3R ? » simulé sur le MFE de chaque setup.
- **Hexagone de performance** : six axes, dont la Discipline.
- **Journal backtest** : le récapitulatif de chaque session de backtest clôturée.

## Review

Ta review dans **Notion** : la page « What to focus on ? » et ton journal de trading Notion, lus dans l'app (et gardés en cache pour s'ouvrir vite).

- Vues de tes bases reproduites dans l'app, biais psychologiques, analyses (loi 80/20, pire drawdown, pire série de SL, % BE / TP / SL).
- **App Windows / Mac** : ajouter, modifier, supprimer des fiches Notion depuis l'app, glisser-déposer dans le calendrier.
- **MAE (R) / MFE (R)** remplis depuis les bougies TopstepX du trade, en R de ton stop : jusqu'où le prix est allé contre toi (MAE, plafonnée à 1 R) et en ta faveur (MFE) entre ton entrée et ta sortie, sur le compte Master.
  - **1 R** = le tag « Stop théorique » du trade (distance à l'« Entrée théorique », sinon au prix d'entrée), sinon |sortie − entrée| ÷ « RR fait », sinon le tag « Risque ».
  - **Contrat exact du trade** (v1.177.1) : les bougies 1 s de MNQH27 pour un trade sur MNQH27, ou 1 min quand TopstepX n'a plus les bougies 1 s (approché sur la minute d'entrée et de sortie). Jamais le produit en continu « /MNQ » : pendant la semaine du rollover, il mêle les bougies des deux contrats, ce qui donnait par exemple un MFE de 8,78 R sur un trade dont tout le mouvement faisait 4,12 R.
  - **Contrôle** : le prix d'entrée et de sortie doivent avoir coté dans ces bougies, sinon rien n'est écrit.
  - **Corrigés tout seuls** : les MAE / MFE déjà écrits avec ces mauvaises bougies sont réécrits, sauf si tu les as changés à la main dans Notion.
  - **Détail du calcul** dans la fiche du setup : le 1 R et sa source, le plus haut et le plus bas pendant le trade, les deux formules. Un MFE plus grand que ton « RR Parfait » est signalé.
- **Connexion Notion** : voir [Installer et démarrer](01-installer-et-demarrer.md#notion-review). Le panneau dit quelles pages l'app voit et lesquelles il faut partager.

## Checklist

Ta routine du jour en trois onglets (page **Laboratoire › Checklist**).

### Avant la session

Un **check-in** une question à la fois : questions du jour, news (celles du Calendrier, croisées avec tes killzones), biais, liquidité, plan. À la fin, un avis : **prêt**, **sous conditions** ou **stop**, et un résumé.

- **Verrou volontaire** : bloque les nouveaux ordres démo de la page Graphique jusqu'à une heure de New York (fin de ta killzone, 9h30, 11h10…), ou jusqu'à la prochaine séance avec « J'ai pris mon trade du jour ». Fermer une position, annuler un ordre ou déplacer un stop reste possible ; le Trade copier et tes comptes réels ne sont jamais touchés.
- Réglages des questions, historique des check-ins, export / import.
- **Ton biais** (v1.173.0) : le « Pourquoi » s'écrit sur plusieurs lignes (ce que tu vois), avec tes **captures**. Colle-les avec Ctrl+V, glisse-les dans la case ou choisis-les avec « + Image » (12 au plus). Un clic sur une capture l'agrandit, et × la retire.
- **Ta cible** : **REQH** et **REQL** en plus des autres cibles (et « REQH / REQL » dans les niveaux tracés). Une fois la cible choisie, précise si elle est sur **NQ** ou sur **ES**. Le résumé, l'historique et la review du soir l'affichent, par exemple « REQH sur NQ ».
- **What to focus on ?** (app Windows / Mac, Notion connecté) : à la fin du check-in, ton analyse part dans ta page Notion « What to focus on ? ». Elle y forme un bloc dépliant daté avec le biais, le pourquoi, la cible et son actif, l'IRL, les niveaux, la killzone, l'avis et tes captures. Elle est donc visible aussi dans Review › What to focus on.
  - **Modifier mes réponses :** le bloc est remplacé, sans doublon.
  - **Si l'envoi échoue :** le résumé dit pourquoi et propose « Réessayer ».
  - **Pour couper l'envoi :** Réglages du check-in › Mon avis.

### Avant le trade

Contexte (gardé d'un trade à l'autre), setup et risque, avec un verdict **GO / STOP / PAS ENCORE**, l'horloge de New York et les macros (xxh50 → xxh10).

**Le risque** (v1.174.0) : risque max = **ton %** de la marge avant MLL (solde − plancher MLL). Le % se change dans la ligne « Risque max = … % » (10 % par défaut).
- **Compte :** choisis un de tes comptes TopstepX actifs. Son solde et son plancher MLL sont alors repris de TopstepX et relus à chaque synchro (toutes les 5 minutes) : le risque suit ton drawdown en cours.
- **Le plus serré de mes comptes actifs :** le calcul prend le compte qui a la plus petite marge. C'est utile avec le Trade copier, où la même position part sur plusieurs comptes.
- **Saisie manuelle :** tu tapes le solde et le plancher, comme avant.
- Le risque par trade proposé dans le check-in du matin (« Ton plan ») fait le même calcul.

### Après la session

Ton plan du matin, tes trades TopstepX du jour, une review en trois questions et le plan du lendemain, repris le matin suivant.

> La Checklist calcule et affiche. Elle ne passe aucun ordre et ne décide d'aucun trade.
