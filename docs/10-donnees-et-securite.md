# Données et sécurité

## D'où viennent les données

| Donnée | Source | Ce qu'il faut |
|---|---|---|
| Calendrier économique | Forex Factory (relu chaque soir) et dates officielles (Fed, BLS, BEA, Census) | rien |
| Page Marché, bougies Forex Factory | Forex Factory | rien (parfois une vérification anti-robot à passer toi-même) |
| Bougies des contrats TopstepX | TopstepX, avec **ta** session, contrat par contrat | connexion TopstepX |
| Journal, comptes TopstepX | TopstepX, avec ta session | connexion TopstepX |
| Comptes prop firms | sites des prop firms, avec ta connexion, en lecture seule | connexion à chaque site |
| Review | API officielle de Notion | token d'intégration Notion |
| Bougies TradingView | TradingView (accès anonyme, ou ton compte) | rien, compte facultatif |
| Saisonnalité | TradingView (app Windows / Mac), Yahoo Finance pour les années plus anciennes, le web et le téléphone | rien |
| Historique 2010+ | Databento | ta clé Databento (payant à l'usage) |
| Coach IA | API Claude | ta clé API Claude |
| Trade copier | API Tradovate | tes identifiants Tradovate |
| Alertes sur le téléphone et Discord | ntfy et / ou Discord | un sujet ntfy et / ou un webhook Discord |

## Où sont rangées tes données

**Rien de ce qui t'appartient n'est dans le dépôt GitHub** : ni trades, ni identifiants, ni tokens.

| Où | Quoi |
|---|---|
| Dossier de l'app (`%APPDATA%\Inner Circle Trader` sur Windows) | réglages, journal, cache Notion, secrets chiffrés, réglages des graphiques et dessins |
| `Bureau\Inner Circle Trader\data` | bougies de la synchro du soir (1 minute, 1 seconde) |
| `Bureau\Inner Circle Trader\data_csv` | tes bougies téléchargées à la main |
| `Bureau\Inner Circle Trader\databento` | historique Databento |
| `Bureau\Inner Circle Trader\comptes\comptes.json` | tes comptes prop firms, payouts et achats |
| `Bureau\Inner Circle Trader\Excalidraw` | tes tableaux Excalidraw et leurs exports |
| `Bureau\Inner Circle Trader\Plans du jour` | les screens de ton Plan du jour, un dossier par mois (les textes sont dans le dossier de l'app) |
| `Bureau\Inner Circle Trader\backups` | sauvegardes quotidiennes |
| Version web | le stockage du navigateur (localStorage, IndexedDB) |

### Sauvegardes

À chaque démarrage, l'app Windows / Mac sauvegarde ses données du jour dans `backups\AAAA-MM-JJ`. Les 14 derniers jours sont gardés.

## Secrets

- Le token Notion, la configuration du Trade copier, la clé Claude, la clé Databento, ta session TopstepX venue de Chrome et la destination des alertes téléphone sont **chiffrés** sur ton PC : par Windows (safeStorage), ou par une clé rangée dans le trousseau sur Mac.
- Ils ne sont jamais écrits dans les journaux de l'app, et la page de l'app ne les voit pas : les appels qui en ont besoin partent du cœur de l'app (processus principal).
- L'app ne saisit jamais tes mots de passe à ta place : tu te connectes toi-même dans les fenêtres de connexion (2FA comprise).
- Ces fichiers (et l'état de la synchro des bougies) sont enregistrés d'un bloc : écrits à côté, puis mis à la place de l'ancien. Si le PC s'éteint pendant l'enregistrement, l'ancienne version reste entière.
- Les liens ouverts depuis l'app ne partent vers ton navigateur que si ce sont des liens web (http, https) ou une adresse e-mail. La fenêtre de l'app ne peut pas être remplacée par une autre page.
- **Journal des erreurs** (app Windows / Mac) : les erreurs de l'app sont notées dans un fichier sur ton PC (`logs\erreurs.log` dans le dossier de l'app). Tout ce qui ressemble à un mot de passe, une clé, un jeton ou un webhook y est masqué. Paramètres › Profil › Application › « Ouvrir le journal des erreurs ».
- **Stockage plein** : si le stockage de l'app est plein, un bandeau le dit tout de suite (avant, l'enregistrement échouait sans rien dire). Ce qui n'a pas pu être enregistré sera perdu à la fermeture ; tes sauvegardes du jour restent dans `Bureau\Inner Circle Trader\backups`.
- **Journal de trading** : si son fichier est abîmé (coupure en pleine écriture), l'app lit la copie de secours au lieu d'un journal vide, et cette copie n'est jamais remplacée par un fichier abîmé.

## Ce qui part de ton PC

- Les demandes aux services de la liste ci-dessus, avec tes propres connexions.
- Des lectures sur GitHub : mises à jour de l'app, nouveautés, news Forex Factory et données de saisonnalité préparées chaque soir.
- Rien d'autre : pas de statistiques d'utilisation, pas de serveur propre à l'app. Le rapport « Ça rame ? » ne part que si tu le copies toi-même.
- La version web publique (GitHub Pages) ne contient que le code et les données publiques (calendrier, saisonnalité, marché).
