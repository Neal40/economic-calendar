# Copie figée de TradingView-API

Source : paquet npm **`@mathieuc/tradingview` 4.1.2** (Mathieu2301/TradingView-API, licence ISC) et **`ws` 8.23.1** (licence MIT, dans `ws/`).
Empreintes des archives d'origine (npm pack) :

- `mathieuc-tradingview-4.1.2.tgz` — `d43b674b3302df2afc7893c31b2dc1b73a1e924346ba4d49a64b057a9c6994bb`
- `ws-8.23.1.tgz` — `86236e8c3cc4fd2d136d413670efb5b105ebddfbda975f1143b8b0429d584ade`

On ne dépend pas de npm : l'app charge `lib/` (le dossier `dist/` du paquet) directement. Rien ne change tant qu'on ne remplace pas ces fichiers.

## Ce qui a été modifié par rapport à l'original

1. **Retiré** : `quick-start.js` / `.d.ts` (outil en ligne de commande du paquet, lance des programmes et ouvre un lien publicitaire ; la lib ne l'utilise pas) et le dossier `bin/`.
2. `lib/client/transport.js` : `import WebSocket from 'ws'` → `../../ws/wrapper.mjs` (copie locale de ws).
3. **[ICT patch 1] SET** — `lib/chart/chart-session.js`, `lib/data/history.js` (+ `.d.ts`) : option `settlementAsClose` → clé `settlement-as-close` envoyée à TradingView (bouton « set »). `backAdjustment` (bouton « B-ADJ ») existait déjà.

## Vérification

- `node tools/tv-check.mjs` : intégrité (chaque fichier = son empreinte dans `MANIFEST.json`) + tests en direct (recherche, infos, bougies NQ1! brut / SET / B-ADJ, 1 min, ES1!).
- GitHub Actions `TradingView-API (vérification)` lance ce test chaque jour et ouvre un ticket si TradingView a changé quelque chose.

## Mettre à jour la copie (quand le test échoue)

1. `npm pack @mathieuc/tradingview@<version>` (nom exact, attention aux copies au nom proche), vérifier le contenu (pas de script d'installation, pas d'`eval`, domaines TradingView seulement).
2. Remplacer `lib/` par le `dist/` du paquet, refaire les modifications 1 à 3 ci-dessus, noter la version et l'empreinte ici.
3. `node tools/tv-check.mjs --manifest` puis `node tools/tv-check.mjs` : tout doit être ✅.
