const test = require("node:test"), assert = require("node:assert");
const { create, LOCAL } = require("./shot");

/** fausse fenêtre Electron : la page répond à tsxEcran / tsxCadres, le débogueur rend des images */
function fake({ mute = false } = {}) {
  const log = [], ses = { webRequest: { onBeforeRequest: (f) => (ses.req = f) }, setPermissionRequestHandler: (f) => (ses.ask = f), setPermissionCheckHandler: (f) => (ses.chk = f) };
  class BrowserWindow { constructor(o) { this.o = o; BrowserWindow.last = this; const w = this; let done = null;
      this.webContents = { setAudioMuted() {}, setWindowOpenHandler: (f) => (w.open = f), on() {}, once: (e, f) => (done = f), reload: () => setImmediate(() => done()), setFrameRate() {}, setZoomFactor: (z) => log.push("zoom " + z),
        capturePage: async (r) => { log.push("capturePage " + r.width); return { isEmpty: () => false, toPNG: () => Buffer.from("PNG"), toJPEG: () => Buffer.from("JPG") }; },
        executeJavaScript: async (c) => { if (c.startsWith("window.tsxEcranBase(")) w.base = JSON.parse(c.slice(20, -1)); if (c.startsWith("window.tsxEcran(")) return c.includes('"vide"') ? null : { h: 3000, R: [{ x: 1, y: 2, width: 10, height: 5 }] }; if (c.startsWith("window.tsxCadres(")) return { h: 3000, R: [{ x: 1, y: 2, width: 10, height: 5 }, { x: 1, y: 9, width: 10, height: 5 }] }; return true; },
        debugger: { attach() {}, detach: () => log.push("detach"), sendCommand: async (m, p) => { log.push(m + (p.height ? " " + p.height : "") + (p.format ? " " + p.format : "")); if (m === "Page.captureScreenshot") { if (mute) throw new Error("pas de réponse"); return { data: p.format === "png" && p.clip.y === 9 ? "A".repeat(7e6) : "QUJD" }; } } } }; }
    async loadFile(f, o) { log.push("load " + f + "#" + o.hash); } setContentSize(w, h) { log.push("taille " + w + "x" + h); } isDestroyed() { return !!this.dead; } destroy() { this.dead = true; } }
  return { log, ses, BrowserWindow, S: create({ BrowserWindow, session: { fromPartition: (n) => { ses.name = n; return ses; } }, file: "app/index.html" }) };
}

test("shot : fenêtre isolée (pas de préchargement, réseau coupé, session en mémoire, aucune permission)", async () => {
  const F = fake(); await F.S.open({ trades: [1], reg: { "econcal-ui": "{}" } }); const w = F.BrowserWindow.last, p = w.o.webPreferences;
  assert.deepStrictEqual([p.preload, p.contextIsolation, p.sandbox, p.nodeIntegration, w.o.show, F.ses.name.startsWith("persist:")], [undefined, true, true, false, false, false]);
  const cut = (url) => { let r; F.ses.req({ url }, (x) => (r = x.cancel)); return r; };
  assert.deepStrictEqual(["https://api.notion.com/v1", "wss://x", "http://localhost/", "file:///app/index.html", "data:image/png;base64,x"].map(cut), [true, true, true, false, false]);
  let ok = null; F.ses.ask(null, "notifications", (v) => (ok = v)); assert.deepStrictEqual([ok, F.ses.chk(), w.open()], [false, false, { action: "deny" }]);
  assert.deepStrictEqual(w.base, { trades: [1] }); assert.ok(LOCAL.test("blob:x") && !LOCAL.test("https://file:")); F.S.close(); assert.strictEqual(w.dead, true); assert.strictEqual(F.S.isOpen(), false);
});

test("shot : page agrandie à sa hauteur avant la capture, image trop lourde en JPEG, compte sans trade = aucune image", async () => {
  const F = fake(); await F.S.open({}); const im = await F.S.take("2026-12-14", "31");
  assert.deepStrictEqual(im.map((x) => [x.name, x.data.slice(0, 22)]), [["stats-topstepx-2026-12-14-1.png", "data:image/png;base64,Q"], ["stats-topstepx-2026-12-14-2.jpg", "data:image/jpeg;base64,"]].map(([n, d]) => [n, d.slice(0, 22)]));
  assert.ok(F.log.includes("Emulation.setDeviceMetricsOverride 3000")); assert.deepStrictEqual(await F.S.take("2026-12-14", "vide"), []);
  await assert.rejects(F.S.take("2026-12-14');alert(1", "31"), /jour invalide/); F.S.close(); await assert.rejects(F.S.take("2026-12-14", "31"), /fermée/);
});

test("shot : débogueur muet -> capturePage, page zoomée ×2", async () => {
  const F = fake({ mute: true }); await F.S.open({}); const im = await F.S.take("2026-12-14", "31");
  assert.strictEqual(im.length, 2); assert.ok(F.log.includes("taille 4190x6000") && F.log.includes("zoom 2") && F.log.includes("capturePage 20")); F.S.close();
});
