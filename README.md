# Inner Circle Trader

Application de trading personnelle pour les futures **NQ / ES** et le trading en **prop firm** (TopstepX en tête) : calendrier économique USD en heure de New York, graphiques façon TradingView, replay et backtest, journal de trading, review dans Notion, suivi des comptes prop firms. En application **Windows**, **Mac** et **Android**, et en version **web**.

![Backtesteur](docs/backtesteur.png)

> L'app calcule et affiche ; elle ne décide d'aucun trade et ne donne aucun conseil d'investissement.

## Documentation

**[📖 La documentation complète est dans le dossier `docs`](docs/README.md)** : installation, chaque page de l'app, données et sécurité, questions fréquentes.

| Guide | |
|---|---|
| [Installer et démarrer](docs/01-installer-et-demarrer.md) | télécharger, se connecter à TopstepX et Notion, mettre à jour |
| [Calendrier, Marché et news](docs/02-calendrier-marche-news.md) | news USD en heure de New York, Forex Factory, FinancialJuice |
| [Graphique](docs/03-graphique.md) | données en direct, indicateurs, scripts Pine, dessins, alertes, trading démo |
| [Contrats et rollover](docs/04-contrats-et-rollover.md) | ESZ26, ESH27 : quel contrat l'app affiche, et pourquoi |
| [Backtesteur et replay](docs/05-backtesteur-et-replay.md) | rejouer le marché, sessions, stratégies, règles de prop firm |
| [Journal, Review et Checklist](docs/06-journal-review-checklist.md) | statistiques, discipline, performance, Notion, routine et plan du jour |
| [Comptes prop firms](docs/07-comptes-prop-firms.md) | comptes, payouts, reçus, bilan, simulateur de challenge |
| [Laboratoire](docs/08-laboratoire.md) | Prof, Saisonnalité, Skill IA et Coach IA, Excalidraw, Trade copier |
| [Paramètres](docs/09-parametres.md) | thèmes, mise à jour, alertes sur le téléphone |
| [Données et sécurité](docs/10-donnees-et-securite.md) | sources, stockage, secrets chiffrés |
| [Questions fréquentes](docs/11-questions-frequentes.md) | les soucis courants |
| [Développement](docs/developpement.md) | architecture, tests, publication |

## En bref

- **Calendrier Économique** : news USD à impact fort / moyen / faible, résultats d'entreprises, jours fériés, en heure de New York ; relu chaque soir sur Forex Factory.
- **Graphique** : contrats TopstepX en direct (contrat par contrat, comme TopstepX), Forex Factory, TradingView et tes CSV ; 1 à 8 graphiques, près d'une centaine d'indicateurs et le pack ICT, scripts Pine v5 / v6 (SMT entre deux actifs compris), plus de 80 outils de dessin, alertes jusque sur ton téléphone, trading démo.
- **Backtesteur et replay** : NQ / ES bougie par bougie (historique depuis 2010 possible), ordres façon TopstepX, règles de Topstep, Apex, MFFU, Tradeify et Phidias en un clic, sessions et stratégies.
- **Journal de trading** : tes trades TopstepX, discipline, performance, hexagone ; **Review** dans Notion ; **Checklist** du matin, avant chaque trade et du soir ; **Plan du jour**, un carnet à spirale d'une page par jour avec tes notes et tes screens, au style et aux parties de ton choix.
- **Comptes** : toutes tes prop firms, payouts, reçus, bilan frais / payouts et simulateur de challenge.
- **Laboratoire** : Saisonnalité, Skill IA et Coach IA, Excalidraw, Trade copier Tradovate (simulation par défaut).

## Télécharger

| Plateforme | Fichier |
|---|---|
| Windows | [`Inner.Circle.Trader.exe`](https://github.com/Neal40/economic-calendar/releases/latest), à renommer `Inner Circle Trader.exe` et à mettre dans `Bureau\Inner Circle Trader` (portable, rien à installer) ; ou `Inner.Circle.Trader.Setup.exe` (même version, en installeur) |
| Mac (Apple Silicon et Intel) | release `latest-mac` : le `.dmg` |
| Android | release `latest-android` : `Inner-Circle-Trader-android.apk` |
| Web | [neal40.github.io/economic-calendar](https://neal40.github.io/economic-calendar/) |

Les mises à jour se font depuis l'app : **Paramètres › Profil › Application › Mettre à jour maintenant** (un point sur ton avatar signale une nouvelle version). Détails dans [Installer et démarrer](docs/01-installer-et-demarrer.md).

## Données et confidentialité

Les données viennent de tes propres connexions (TopstepX, Notion, prop firms) et de sources publiques (Forex Factory, Yahoo Finance, TradingView). Tes identifiants et tokens sont chiffrés sur ton PC, et **aucune donnée de compte n'est dans ce dépôt**. Voir [Données et sécurité](docs/10-donnees-et-securite.md).

## Développer

```bash
git clone https://github.com/Neal40/economic-calendar.git
cd economic-calendar/desktop
npm ci
npm run ict              # build rapide de l'exe, copié sur le Bureau (Inner Circle Trader)
npm run dist             # build compressé, comme la release
node --test              # tests des modules de l'app
node ../tools/check.js   # vérification syntaxe, contrat IPC et fonctions pures
```

HTML / CSS / JavaScript sans framework ni bundler (un seul `index.html`), [Lightweight Charts](https://github.com/tradingview/lightweight-charts) et [d3](https://d3js.org), [Electron](https://www.electronjs.org) pour Windows / Mac, Capacitor pour Android, GitHub Actions pour les builds et les données publiées chaque soir. Tout est expliqué dans [Développement](docs/developpement.md).

## Versions

Le projet suit le [versionnage sémantique](https://semver.org/lang/fr/) (`MAJEUR.MINEUR.CORRECTIF`). La version est celle de `desktop/package.json`, et l'historique est dans le [CHANGELOG](CHANGELOG.md). Chaque push sur `main` qui touche l'app reconstruit les versions Windows, Mac et Android.
