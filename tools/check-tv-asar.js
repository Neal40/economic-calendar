// Contrôle de l'exe (v1.120.1) : charge la bibliothèque TradingView depuis le VRAI app.asar construit, par le même chemin que l'app
// (desktop/tradingview.js → copie vérifiée dans userData → import de lib/data/index.js). Attrape un fichier manquant dans l'archive
// (ex. v1.116.7 → v1.120.0 : « ENOENT … chart.d.ts not found in app.asar », graphiques TradingView « Données indisponibles »).
// Lancer avec Electron en mode Node (lecture de app.asar), par exemple l'exe qui vient d'être construit :
//   ELECTRON_RUN_AS_NODE=1 "dist/win-unpacked/Inner Circle Trader.exe" ../tools/check-tv-asar.js dist/win-unpacked/resources/app.asar
"use strict";
const Module = require("module");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { pathToFileURL } = require("url");

const asar = path.resolve(process.argv[2] || "dist/win-unpacked/resources/app.asar");
const userData = path.join(os.tmpdir(), "ict-check-tv-asar");
if (!process.versions.electron) { console.error("::error::à lancer avec Electron en mode Node (ELECTRON_RUN_AS_NODE=1), pour lire app.asar"); process.exit(1); }
fs.rmSync(userData, { recursive: true, force: true }); fs.mkdirSync(userData, { recursive: true });
// « electron » réduit à app.getPath("userData") : c'est tout ce que tradingview.js utilise pour la copie
const stub = path.join(userData, "electron-stub.js");
fs.writeFileSync(stub, `module.exports = { app: { getPath: () => ${JSON.stringify(path.join(userData, "data"))} } };`);
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (req, ...a) { return req === "electron" ? stub : resolve0.call(this, req, ...a); };

(async () => {
  try {
    const tv = require(path.join(asar, "tradingview.js"));
    const man = JSON.parse(fs.readFileSync(path.join(asar, "vendor", "tradingview", "MANIFEST.json"), "utf8")).files;
    const dir = tv._libDir();
    const m = await import(pathToFileURL(path.join(dir, "data", "index.js")).href);
    const miss = ["searchMarkets", "getCandles", "watchCandles"].filter((k) => typeof m[k] !== "function");
    if (miss.length) throw new Error("fonctions absentes de la bibliothèque : " + miss.join(", "));
    console.log(`TradingView dans app.asar : OK (${Object.keys(tv._runtimeFiles(man)).length} fichiers chargés sur ${Object.keys(man).length} du MANIFEST, copie vérifiée et import réussi)`);
  } catch (e) {
    console.error("::error::bibliothèque TradingView inutilisable dans l'exe : " + ((e && (e.message || e.code)) || e));
    process.exitCode = 1;
  } finally { fs.rmSync(userData, { recursive: true, force: true }); }
})();
