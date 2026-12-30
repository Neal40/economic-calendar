# Documentation d'Inner Circle Trader

Inner Circle Trader est une application de trading personnelle pour les futures (NQ, ES et leurs micros en tête), pensée pour le trading en prop firm sur TopstepX : calendrier économique en heure de New York, graphiques façon TradingView, replay et backtest, journal, review dans Notion, suivi des comptes prop firms.

Elle existe en **application Windows et Mac** (toutes les fonctions), en **application Android** (quatre pages) et en **version web** (sans les fonctions qui demandent un compte ou des fichiers sur le PC).

> L'app calcule et affiche. Elle ne prend aucune décision de trade et ne donne aucun conseil d'investissement. Le seul module qui peut passer de vrais ordres est le Trade copier, réglé en simulation par défaut.

## Par où commencer

1. [Installer et démarrer](01-installer-et-demarrer.md) : télécharger l'app, se connecter à TopstepX et à Notion, mettre à jour.
2. [Le tour des pages](#les-pages) : chaque page en quelques minutes.
3. [Questions fréquentes](11-questions-frequentes.md) si quelque chose coince.

## Les pages

```mermaid
flowchart TB
    subgraph MP [Menu principal]
        direction LR
        M[Marché] --- C[Calendrier Économique] --- F[FinancialJuice] --- J[Journal de trading] --- R[Review]
    end
    subgraph LAB [Laboratoire]
        direction LR
        G[Graphique] --- K[Checklist] --- PJ[Plan du jour] --- PR[Prof] --- B[Backtesteur] --- S[Saisonnalité] --- T[Trade copier] --- I["Skill IA et Coach IA"] --- E[Excalidraw]
    end
    subgraph CPT [Comptes]
        direction LR
        MC[Mes comptes] --- PF["Topstep, Apex, MFFU, Tradeify, Phidias"] --- P[Payouts et Reçus] --- BI[Bilan] --- SI[Simulateur]
    end
    MP ~~~ LAB ~~~ CPT
```

| Guide | Ce que tu y trouves |
|---|---|
| [Calendrier, Marché et news](02-calendrier-marche-news.md) | Les news USD en heure de New York, la page Marché de Forex Factory, FinancialJuice |
| [Graphique](03-graphique.md) | Le graphique façon TradingView : données, indicateurs, scripts Pine, dessins, alertes, trading démo |
| [Contrats et rollover](04-contrats-et-rollover.md) | Comment l'app choisit le contrat affiché (ESZ26, ESH27…) et pourquoi |
| [Backtesteur et replay](05-backtesteur-et-replay.md) | Rejouer le marché bougie par bougie, sessions, stratégies, règles de prop firm |
| [Journal, Review et Checklist](06-journal-review-checklist.md) | Statistiques de tes trades TopstepX, discipline, performance, review Notion, routine du jour, plan du jour |
| [Comptes prop firms](07-comptes-prop-firms.md) | Tous tes comptes, payouts, reçus, bilan frais / payouts, simulateur de challenge |
| [Laboratoire](08-laboratoire.md) | Prof, Saisonnalité, Skill IA et Coach IA, Excalidraw, Trade copier |
| [Paramètres](09-parametres.md) | Thèmes, apparence, mise à jour, alertes sur le téléphone, ordre du menu |
| [Données et sécurité](10-donnees-et-securite.md) | D'où viennent les données, où elles sont rangées, ce qui reste sur ton PC |
| [Questions fréquentes](11-questions-frequentes.md) | Les soucis courants et leur solution |
| [Développement](developpement.md) | Architecture du code, tests, build et publication |

## Conventions

- **Heure** : tout est affiché en **heure de New York** (ET), quel que soit le fuseau du PC. Une séance de futures va de 18:00 à 17:00 le lendemain ; elle porte la date du jour où elle se termine.
- **Nouveautés** : chaque version est décrite dans le [CHANGELOG](../CHANGELOG.md), et l'app affiche « Quoi de neuf » après une mise à jour.
