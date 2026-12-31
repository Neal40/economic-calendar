"use strict";
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const W = require("./winapps");

/** faux Windows : fenêtres de la plus haute à la plus basse, chacune sur un écran (g = gauche, d = droite) qu'elle couvre en entier */
function pc(...L) {
  let z = L.map((x, i) => ({ id: i + 1, exe: "x.exe", cls: "Chrome_WidgetWin_1", ec: "d", min: false, w: 1900, h: 1000, owner: 0, tool: false, ghost: false, cloaked: 0, box: true, ...x })), fg = (z.find((x) => !x.min) || {}).id || 0; const log = [];
  const g = (id) => z.find((x) => x.id === id), top = (id) => { const w = g(id); z = [w, ...z.filter((x) => x !== w)]; fg = id; };
  return { log, get titre() { return (g(fg) || {}).title; }, t: (t) => z.find((x) => x.title === t), clic: (t) => top(z.find((x) => x.title === t).id), ferme: (t) => { z = z.filter((x) => x.title !== t); }, ajoute: (x, devant) => { const w = { id: 100 + z.length, cls: "", ec: "d", min: false, w: 900, h: 700, owner: 0, tool: false, ghost: false, cloaked: 0, box: true, ...x }; z = devant ? [w, ...z] : [...z, w]; if (devant) fg = w.id; }, focus: (id) => { fg = id; },
    voir: (ec) => (z.find((x) => !x.min && x.ec === ec) || {}).title,
    api: { list: () => z.map((x) => ({ ...x })), front: () => fg, alive: (id) => !!g(id) && !g(id).min, seen: (id) => { const w = g(id); return z.find((x) => !x.min && !x.ghost && x.ec === w.ec) === w; },
      show: async (id) => { g(id).min = false; top(id); return true; }, hide: (id, back) => { if (back) top(back); g(id).min = true; log.push(["hide", id, back]); } } };
}
const depart = () => pc({ title: "Topdown", exe: "inner circle trader.exe" }, { title: "Matrix", exe: "inner circle trader.exe", ec: "g" }, { title: "TopstepX", exe: "brave.exe" }, { title: "Claude", exe: "claude.exe" }, { title: "Journal de Neal", exe: "notion.exe", min: true });

test("1er appui : l'app passe devant ; 2e : elle se réduit et la fenêtre d'avant revient", async () => {
  const p = depart(), go = W.make(p.api, async () => false);
  assert.deepEqual(await go("topstepx"), { ok: true, did: "show", name: "TopstepX" }); assert.equal(p.titre, "TopstepX"); assert.equal(p.voir("d"), "TopstepX");
  assert.equal((await go("topstepx")).did, "hide"); assert.equal(p.titre, "Topdown"); assert.equal(p.t("TopstepX").min, true); assert.equal(p.voir("g"), "Matrix");
  assert.equal((await go("notion")).did, "show"); assert.equal(p.titre, "Journal de Neal"); assert.equal(p.t("Journal de Neal").min, false);
  assert.equal((await go("notion")).did, "hide"); assert.equal(p.titre, "Topdown");
});
test("l'une par-dessus l'autre : chaque 2e appui rend celle d'avant", async () => {
  const p = depart(), go = W.make(p.api, async () => false); await go("topstepx"); await go("claude"); assert.equal(p.titre, "Claude");
  await go("claude"); assert.equal(p.titre, "TopstepX"); await go("topstepx"); assert.equal(p.titre, "Topdown");
  await go("topstepx"); await go("claude"); await go("topstepx"); assert.equal(p.titre, "TopstepX", "cachée par Claude : elle repasse devant"); await go("topstepx"); assert.equal(p.titre, "Claude");
});
test("visible sur l'autre écran, sans le clavier : un seul appui la réduit, le clavier ne bouge pas", async () => {
  const p = depart(), go = W.make(p.api, async () => false); await go("claude"); p.clic("Matrix"); assert.equal((await go("claude")).did, "hide"); assert.equal(p.titre, "Matrix"); assert.equal(p.voir("d"), "Topdown"); assert.deepEqual(p.log.at(-1)[2], 0);
});
test("fenêtre d'avant fermée ou réduite entre-temps : la suivante prend le clavier", async () => {
  for (const f of [(p) => p.ferme("Topdown"), (p) => { p.t("Topdown").min = true; }]) { const p = depart(), go = W.make(p.api, async () => false); await go("claude"); f(p); assert.equal((await go("claude")).did, "hide"); assert.equal(p.titre, "Matrix"); }
});
test("déjà devant avant le 1er appui : elle se réduit", async () => { const p = depart(); p.clic("Claude"); const go = W.make(p.api, async () => false); assert.equal((await go("claude")).did, "hide"); assert.equal(p.titre, "Topdown"); });
test("menu Démarrer ou barre des tâches devant : ce n'est pas la fenêtre à rendre", async () => {
  const p = depart(); p.ajoute({ title: "Recherche", cls: "Windows.UI.Core.CoreWindow", exe: "searchhost.exe" }, true); const go = W.make(p.api, async () => false); await go("claude"); await go("claude"); assert.equal(p.titre, "Topdown");
  const q = depart(); q.focus(0); const g2 = W.make(q.api, async () => false); await g2("claude"); await g2("claude"); assert.equal(q.titre, "Topdown");
});
test("app fermée : lancée une seule fois, puis le 2e appui la réduit et rend la fenêtre d'avant", async () => {
  const p = depart(); p.ferme("Claude"); let n = 0, t = 1000; const go = W.make(p.api, async (id, a) => { n++; assert.equal(id + a.lnk, "claudeClaude"); return true; }, () => t);
  assert.equal((await go("claude")).did, "launch"); t += 2000; assert.equal((await go("claude")).did, "wait"); assert.equal(n, 1); p.ajoute({ title: "Claude", exe: "claude.exe" }, true); assert.equal((await go("claude")).did, "hide"); assert.equal(p.titre, "Topdown");
  p.ferme("Claude"); assert.equal((await go("claude")).did, "launch", "fermée de nouveau : relancée sans attendre"); t += 13000; assert.equal((await go("claude")).did, "launch"); assert.equal(n, 3);
  const q = W.make(p.api, async () => false); assert.deepEqual(await q("claude"), { ok: false, reason: "absent", name: "Claude" });
});
test("app lancée derrière les autres : ramenée devant ; déjà passé à autre chose : laissée où elle est", async () => {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)); for (const [ailleurs, devant] of [[false, "Claude"], [true, "Matrix"]]) {
    const p = depart(); p.ferme("Claude"); const go = W.make(p.api, async () => true, null, 5); assert.equal((await go("claude")).did, "launch"); await nap(15); if (ailleurs) p.clic("Matrix"); p.ajoute({ title: "Claude", exe: "claude.exe" }); await nap(30); assert.equal(p.titre, devant);
    assert.equal((await go("claude")).did, ailleurs ? "show" : "hide"); assert.equal(p.titre, ailleurs ? "Claude" : "Topdown"); }
});
test("appuis très rapprochés : l'un après l'autre ; une erreur ne bloque pas la suite", async () => {
  const p = depart(), show = p.api.show; p.api.show = async (id, m) => { await new Promise((r) => setTimeout(r, 20)); return show(id, m); }; const go = W.make(p.api, async () => false);
  assert.deepEqual((await Promise.all([go("topstepx"), go("claude"), go("claude"), go("topstepx")])).map((r) => r.did), ["show", "show", "hide", "hide"]); assert.equal(p.titre, "Topdown");
  const l = p.api.list; p.api.list = () => { throw new Error("refusé"); }; assert.deepEqual(await go("claude"), { ok: false, reason: "refusé" }); p.api.list = l; assert.equal((await go("claude")).ok, true);
});
test("nom hors de la liste : refusé", async () => { const go = W.make(depart().api, async () => true); for (const x of ["", "calc", "__proto__", "constructor", "../x"]) assert.deepEqual(await go(x), { ok: false, reason: "app" }); });
test("la bonne fenêtre : app TopstepX avant un onglet, jamais Notion Calendar, un terminal, un menu ou une surcouche", () => {
  const w = (o) => ({ id: o.id, exe: "", cls: "", min: false, w: 1500, h: 900, owner: 0, tool: false, ghost: false, cloaked: 0, box: true, title: "x", ...o }), A = W.APPS;
  assert.equal(W.pick([w({ id: 1, exe: "chrome.exe", title: "TopstepX - Google Chrome" }), w({ id: 2, exe: "brave.exe", title: "TopstepX", min: true })], A.topstepx).id, 2);
  assert.equal(W.pick([w({ id: 1, exe: "chrome.exe", title: "TopstepX - Google Chrome" }), w({ id: 3, exe: "chrome.exe", title: "Gmail - Google Chrome" })], A.topstepx).id, 1);
  assert.equal(W.pick([w({ id: 1, exe: "inner circle trader.exe", title: "TopstepX" }), w({ id: 2, exe: "brave.exe", title: "Actualités - Brave" })], A.topstepx), null);
  assert.equal(W.pick([w({ id: 1, exe: "notion calendar.exe" }), w({ id: 2, exe: "notion.exe", title: "Menu", w: 200, h: 80 }), w({ id: 3, exe: "notion.exe", owner: 9 }), w({ id: 4, exe: "notion.exe", box: false }), w({ id: 5, exe: "notion.exe" })], A.notion).id, 5);
  assert.equal(W.pick([w({ id: 1, exe: "claude.exe", cls: "ConsoleWindowClass" }), w({ id: 2, exe: "claude.exe", ghost: true, w: 1920, h: 1080 }), w({ id: 3, exe: "claude.exe", cloaked: 2 }), w({ id: 4, exe: "claude.exe", tool: true })], A.claude), null);
  assert.equal(W.pick([w({ id: 1, exe: "autre.exe", pkg: "microsoft.todos" }), w({ id: 2, exe: "appli.exe", pkg: "com.notion.app.desktop.notion" })], A.notion).id, 2, "app du Store : reconnue par son paquet"); assert.equal(W.pick([w({ id: 1, exe: "x.exe", pkg: "" })], A.topstepx), null);
  const two = [w({ id: 7, exe: "notion.exe" }), w({ id: 8, exe: "notion.exe" })]; assert.equal(W.pick(two, A.notion).id, 7); assert.equal(W.pick(two, A.notion, 8).id, 8, "deux fenêtres : toujours la même");
});
test("touches demandées à Windows : codes exacts, sans répétition", () => {
  const N = 0x4000; assert.deepEqual(["F13", "F16", "F24", "F1"].map(W.hot), [{ m: N, vk: 0x7c }, { m: N, vk: 0x7f }, { m: N, vk: 0x87 }, { m: N, vk: 0x70 }]);
  assert.deepEqual(W.hot("Ctrl+Alt+Shift+K"), { m: N + 7, vk: 0x4b }); assert.deepEqual(W.hot("Ctrl+Alt+Shift+ArrowUp"), { m: N + 7, vk: 0x26 }); assert.deepEqual(W.hot("Ctrl+F16"), { m: N + 2, vk: 0x7f }); assert.deepEqual(W.hot("Alt+Shift+7"), { m: N + 5, vk: 0x37 });
  for (const x of ["", null, "F25", "k", "Clic molette", "Ctrl+", "constructor", "Ctrl+Alt+Shift+Clic molette"]) assert.equal(W.hot(x), null, String(x));
  const H = require("./hotkeys"); for (const c of ["F13", "F18", "Ctrl+Alt+Shift+Enter", "Ctrl+Alt+Shift+PageDown", "Ctrl+Alt+Shift+Space"]) assert.ok(H.accel(c, "win32") && W.hot(c), c);
});
test("koffi : empreinte connue, copie vérifiée et refaite si elle est abîmée", () => {
  const h = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"), d = fs.mkdtempSync(path.join(os.tmpdir(), "koffi-")); assert.equal(h(W.KOFFI), W.SHA);
  const f = W.extract(W.KOFFI, d); assert.equal(h(f), W.SHA); fs.writeFileSync(f, "x"); fs.writeFileSync(path.join(d, "koffi-ancien.node"), "x"); assert.equal(W.extract(W.KOFFI, d), f); assert.equal(h(f), W.SHA); assert.deepEqual(fs.readdirSync(d), [path.basename(f)]);
  const faux = path.join(d, "faux.bin"); fs.writeFileSync(faux, "x"); assert.throws(() => W.extract(faux, d), /empreinte/); fs.rmSync(d, { recursive: true });
});
test("app installée en paquet : lancée par son identifiant, seulement si elle est là", () => {
  const seen = [], arg = (a, there) => W.pkgArg(a, { LOCALAPPDATA: "C:\\L" }, (p) => { seen.push(p); return there; }); assert.equal(arg(W.APPS.claude, true), "shell:AppsFolder\\Claude_pzs8sxrjxfjjc!Claude"); assert.equal(arg(W.APPS.claude, false), ""); assert.equal(arg(W.APPS.topstepx, true), ""); assert.equal(W.pkgArg(W.APPS.notion, {}), "");
  assert.ok(seen.every((p) => /Packages.Claude_pzs8sxrjxfjjc$/.test(p)));
});
test("raccourci de l'app : barre des tâches, puis menu Démarrer", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "lnk-")), a = path.join(d, "a"), b = path.join(d, "b"); fs.mkdirSync(path.join(b, "Applications Brave", "x", "y", "z"), { recursive: true }); fs.mkdirSync(a);
  fs.writeFileSync(path.join(b, "Applications Brave", "topstepx.lnk"), ""); fs.writeFileSync(path.join(b, "Applications Brave", "x", "y", "z", "Notion.lnk"), ""); const D = [[a, 0], [b, 3]];
  assert.equal(W.findLnk("TopstepX", {}, D), path.join(b, "Applications Brave", "topstepx.lnk")); assert.equal(W.findLnk("Claude", {}, D), ""); assert.equal(W.findLnk("Notion", {}, D), "", "trop profond"); fs.writeFileSync(path.join(a, "TopstepX.lnk"), ""); assert.equal(W.findLnk("TopstepX", {}, D), path.join(a, "TopstepX.lnk")); assert.equal(W.findLnk("TopstepX", {}), ""); fs.rmSync(d, { recursive: true });
});
