// essai réel des touches d'apps avec de petites fenêtres : node essai.js <dossier desktop> <dossier des exe d'essai>
const path = require("path"), os = require("os"), fs = require("fs"), { spawn } = require("child_process");
const [,, DIR, FEN] = process.argv, WA = require(path.join(path.resolve(DIR), "winapps.js"));
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let bad = 0; const ok = (n, a, b = true) => { const g = JSON.stringify(a) === JSON.stringify(b); if (!g) bad++; console.log((g ? "OK   " : "RATE ") + n + (g ? "" : " : " + JSON.stringify(a) + " au lieu de " + JSON.stringify(b))); };
const P = []; const open = async (exe, ...a) => { const p = spawn(path.join(FEN, exe + ".exe"), a.map(String), { stdio: "ignore" }); P.push(p); p.on("error", (e) => console.log("lancement", exe, e.message)); await wait(900); return p; };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "winapps-")), t0 = process.hrtime.bigint(), f = WA.extract(WA.KOFFI, dir), A = WA.native(f); console.log("koffi chargé en", Number(process.hrtime.bigint() - t0) / 1e6 | 0, "ms :", path.basename(f));
  ok("2e extraction : même fichier", WA.extract(WA.KOFFI, dir), f);
  const t1 = process.hrtime.bigint(); let L = A.list(); console.log("liste :", L.length, "fenêtres en", (Number(process.hrtime.bigint() - t1) / 1e6).toFixed(1), "ms");
  await open("Matrix", "Matrix", 0, 0, 1900, 1000); await open("Notion", "Journal de Neal", 100, 80, 1500, 850); await open("Notion Calendar", "Notion Calendar", 200, 100, 900, 600);
  await open("brave", "Actualités - Brave", 1950, 40, 1500, 900); await open("brave", "TopstepX", 1920, 0, 1900, 1000); await open("Claude", "Claude", 1980, 30, 1700, 950); await open("Matrix", "Matrix", 0, 0, 1900, 1000); await open("Topdown", "Topdown", 1920, 0, 1900, 1000);
  L = A.list(); console.log(L.filter((x) => /exe$/.test(x.exe)).map((x) => `${x.exe} « ${x.title} » ${x.w}x${x.h}${x.min ? " réduite" : ""} style:${x.box ? "min" : "-"}${x.tool ? " outil" : ""}${x.cloaked ? " masquée" : ""}`).join("\n"));
  const T = (id) => (A.list().find((x) => x.id === id) || {}).title, fr = () => T(A.front()), st = (exe, re) => A.list().find((x) => x.exe === exe.toLowerCase() && re.test(x.title)), go = WA.make(A, async () => false);
  const tsx = () => st("brave.exe", /^TopstepX$/), cl = () => st("claude.exe", /./), no = () => st("notion.exe", /./);
  ok("au départ : Topdown devant", fr(), "Topdown"); ok("TopstepX cachée derrière", A.seen(tsx().id), false);
  let r = await go("topstepx"); await wait(300); ok("G4 : montre TopstepX", [r.did, r.ok, fr(), A.seen(tsx().id)], ["show", true, "TopstepX", true]);
  r = await go("topstepx"); await wait(500); ok("G4 encore : réduite, Topdown revient", [r.did, tsx().min, fr()], ["hide", true, "Topdown"]);
  r = await go("topstepx"); await wait(500); ok("G4 depuis réduite : revient", [r.did, r.ok, tsx().min, fr()], ["show", true, false, "TopstepX"]);
  r = await go("claude"); await wait(400); ok("G5 par-dessus : Claude", [r.did, fr()], ["show", "Claude"]);
  r = await go("claude"); await wait(500); ok("G5 encore : retour à TopstepX", [r.did, cl().min, fr()], ["hide", true, "TopstepX"]);
  r = await go("topstepx"); await wait(500); ok("G4 : retour à Topdown", [r.did, fr()], ["hide", "Topdown"]);
  r = await go("notion"); await wait(400); ok("G6 : Notion (pas Notion Calendar)", [r.did, fr(), T(WA.pick(A.list(), WA.APPS.notion, 0).id)], ["show", "Journal de Neal", "Journal de Neal"]);
  A.show(A.list().find((x) => x.title === "Topdown").id, false); await wait(500); ok("clic sur Topdown (autre écran)", fr(), "Topdown"); r = await go("notion"); await wait(500); ok("G6 : Notion encore visible à gauche → réduite, le clavier reste sur Topdown", [r.did, no().min, fr()], ["hide", true, "Topdown"]);
  r = await go("claude"); await wait(400); const td = P.find((p) => /Topdown/.test(p.spawnfile)); td.kill(); await wait(600); r = await go("claude"); await wait(600); ok("fenêtre d'avant fermée entre-temps : Claude se réduit quand même", [r.did, cl().min, fr() !== "Claude"], ["hide", true, true]);
  P.filter((p) => /Notion\.exe$/.test(p.spawnfile)).forEach((p) => p.kill()); await wait(500); r = await go("notion"); ok("Notion fermée et introuvable", r, { ok: false, reason: "absent", name: "Notion" });
  const N = 200, t2 = process.hrtime.bigint(); for (let i = 0; i < N; i++) { const l = A.list(); l.forEach((x) => A.seen(x.id)); } console.log("200 listes + visibilité :", (Number(process.hrtime.bigint() - t2) / 1e6 / N).toFixed(2), "ms chacune");
  P.forEach((p) => { try { p.kill(); } catch (e) {} }); console.log("ÉCHECS :", bad); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log("ERREUR", e.stack); P.forEach((p) => { try { p.kill(); } catch (x) {} }); process.exit(2); });
