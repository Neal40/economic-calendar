# Développement

## Architecture

```mermaid
flowchart TB
    H["index.html<br/>(toute l'interface : HTML, CSS, JS, données embarquées)"]
    subgraph Web
        GP[GitHub Pages]
    end
    subgraph "App Windows / Mac (Electron)"
        PR[preload.js<br/>window.desktop] --> MA[main.js<br/>IPC, fenêtres, mises à jour]
        MA --> MOD["modules : topstepx, contracts, marketdata, databento,<br/>notion, propsync, ffcal, marche, tradingview,<br/>copier, backup, updater, secret…"]
    end
    subgraph "App Android (Capacitor)"
        AN[android-app]
    end
    H --> GP
    H --> PR
    H --> AN
```

- **Un seul `index.html`** pour toutes les cibles, sans framework ni bundler. Le code teste `window.desktop` (exposé par `desktop/preload.js`) : sans lui, il passe en mode web (imports manuels, données publiques).
- **`desktop/`** : l'app Electron. `main.js` porte les fenêtres et les canaux IPC, un module par service. `contextIsolation` et `sandbox` restent activés : une nouvelle capacité = un `ipcMain.handle` dans `main.js` + une entrée dans `preload.js`.
- **`android-app/`** : même `index.html`, emballé avec Capacitor.
- **`api/`** : fichiers JSON publics produits chaque soir par les workflows (calendrier Forex Factory, page Marché, saisonnalité).
- **`tools/`** : vérifications et exports (`check.js`, `export-*.js`, `tv-check.mjs`…).
- **`CLAUDE.md`** : la carte détaillée du code (sections de `index.html`, rôle de chaque module, clés de stockage), tenue à jour à chaque version.

## Lancer en local

```bash
git clone https://github.com/Neal40/economic-calendar.git
cd economic-calendar/desktop
npm ci
npm run ict        # build rapide de l'exe, copié dans Bureau\Inner Circle Trader
npm run dist       # build compressé, comme la release
```

La version web s'ouvre directement : `index.html` dans un navigateur.

## Tester

```bash
node tools/check.js        # syntaxe, contrat IPC, fonctions pures de index.html
cd desktop && node --test  # modules du processus principal (contrats, données, copier, sauvegardes…)
```

- `tools/check.js` extrait et teste les fonctions pures de `index.html` (statistiques, moteur du replay, règles de prop firm, compte démo, moteur Pine…).
- Les modules de `desktop/` ont chacun leur `*.test.js` (`node --test`), avec des API simulées : aucun test n'appelle un vrai service.
- Avant de livrer : ouvrir la page modifiée dans un navigateur et vérifier la console, en mode web comme en mode app.

## Publier

| Workflow | Quand | Produit |
|---|---|---|
| `build-exe.yml` | push sur `main` touchant `index.html`, `vendor/**` ou `desktop/**` | release `latest` (Windows) |
| `build-mac.yml` | idem | release `latest-mac` |
| `build-android.yml` | push touchant `index.html`, `vendor/**`, `android-app/**` ou la version | release `latest-android` |
| `calendrier.yml` | chaque soir | `api/ff-calendar.json` |
| `marche.yml` | toutes les 30 min, du dimanche au vendredi | `api/marche-*.json` |
| `saison.yml` | chaque soir de semaine | `api/saison-*.json` |
| `cot-earnings.yml` | chaque soir de semaine | `api/cot.json`, `api/earnings.json` |
| `tv-check.yml` | chaque jour | ticket si TradingView change |

Règles :

- **Un push = une release** : ne jamais pousser du code cassé.
- Monter la version dans `desktop/package.json` (versionnage sémantique) et écrire l'entrée du [CHANGELOG](../CHANGELOG.md) **pour l'utilisateur** : l'app l'affiche telle quelle dans « Quoi de neuf ».
- Garder `CLAUDE.md` à jour avec ce qui change dans le code.

## Règles à ne pas casser

- **Heure** : toujours celle de New York, via `Intl.DateTimeFormat` et `timeZone: "America/New_York"`.
- **Aucune donnée de compte dans le dépôt.**
- **Secrets** chiffrés par `desktop/secret.js`, jamais renvoyés à la page au-delà de ce que fait `preload.js`, jamais écrits dans les journaux.
- **`desktop/copier.js` passe de vrais ordres** : garder la simulation par défaut, ne jamais tester en réel.
- **Bougies TopstepX** : demander un contrat précis (`desktop/contracts.js`), pas le produit en continu, qui mélange deux contrats pendant les rollovers. Le calendrier des bascules de `contracts.js` et celui de `frontInfo` dans `index.html` doivent rester identiques.
- **Bougies en ticks** (`100T`…) : plusieurs bougies peuvent commencer dans la même seconde. Ne jamais les passer par `cleanBars` / `mergeBars` (qui gardent une bougie par heure) : elles ont leur propre chemin (`Feed.tickLoad` / `tickMore` / `tickPoll`, `tickBuild`), avec une heure d'affichage décalée de 1 ms pour rester unique et l'heure réelle en `b[6]`.
- Pas de conseil d'investissement : le code calcule et affiche, il ne décide pas de trades.
