// Contrôle de l'exe (v1.212.0) : touches « Afficher ou masquer » une autre app. Charge koffi.node depuis le VRAI app.asar construit, par le même chemin que l'app
// (desktop/winapps.js → copie vérifiée), lit la liste des fenêtres de Windows, puis montre et réduit une vraie fenêtre (Bloc-notes). Un échec bloque la publication : l'app chargerait un fichier absent ou refusé.
// Lancer avec l'exe qui vient d'être construit, en mode Node (lecture de app.asar) :
//   ELECTRON_RUN_AS_NODE=1 "dist/win-unpacked/Inner Circle Trader.exe" ../tools/check-winapps.js dist/win-unpacked/resources/app.asar
"use strict";
const path = require("path"), fs = require("fs"), os = require("os"), { spawn } = require("child_process");
const asar = path.resolve(process.argv[2] || "dist/win-unpacked/resources/app.asar"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (!process.versions.electron || process.platform !== "win32") { console.error("::error::à lancer sous Windows, avec Electron en mode Node (ELECTRON_RUN_AS_NODE=1)"); process.exit(1); }
(async () => {
  let p = null; const fail = (m) => { throw new Error(m); };
  try {
    const WA = require(path.join(asar, "winapps.js")), dir = fs.mkdtempSync(path.join(os.tmpdir(), "ict-check-winapps-")), api = WA.native(WA.extract(WA.KOFFI, dir)), L = api.list();
    if (!Array.isArray(L) || typeof api.front() !== "number") fail("liste des fenêtres illisible");
    console.log(`koffi chargé depuis l'exe, ${L.length} fenêtre(s) : ${L.map((x) => x.exe).join(", ")}`);
    WA.APPS.claude.exe = ["notepad.exe"]; const go = WA.make(api, async () => false), win = () => WA.pick(api.list(), WA.APPS.claude, 0); // le Bloc-notes joue le rôle de Claude
    p = spawn("notepad.exe", [], { stdio: "ignore" }); p.on("error", () => {}); for (let i = 0; i < 30 && !win(); i++) await wait(500);
    if (!win()) { console.log("::warning::pas de fenêtre du Bloc-notes sur cette machine : bascule non essayée"); return; }
    await wait(500); const R = []; for (let i = 0; i < 4; i++) { const r = await go("claude"); await wait(900); const w = win(); R.push(`${r.did}${r.ok ? "" : " (refusé : " + r.reason + ")"} → ${w.min ? "réduite" : "affichée"}${api.front() === w.id ? ", devant" : ""}`); if (!r.ok && r.did !== "show") fail(R.join(" | ")); if ((r.did === "hide") !== w.min) fail("la fenêtre ne suit pas : " + R.join(" | ")); }
    if (!R.some((x) => /^hide/.test(x)) || !R.some((x) => /^show/.test(x))) fail("la bascule ne change rien : " + R.join(" | ")); console.log("bascule du Bloc-notes : " + R.join(" | "));
  } catch (e) { console.error("::error::touches d'apps : " + (e && e.stack || e)); process.exitCode = 1; } finally { if (p) try { p.kill(); } catch (e) { /* déjà fermé */ } setTimeout(() => process.exit(), 200); }
})();
