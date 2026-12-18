// v1.183.12 : liens externes et navigation de la fenêtre de l'app
const test = require("node:test"), assert = require("node:assert"), { EventEmitter } = require("events");
const { extOk, sameDoc, guard } = require("./navguard");
const APP = "file:///C:/Users/rudyd/Desktop/Inner%20Circle%20Trader/resources/app.asar/app/index.html";

test("extOk : liens web et mailto seulement", () => {
  for (const u of ["https://www.notion.so/x", "http://forexfactory.com/news/1", "mailto:a@b.fr", "HTTPS://X.COM/i?q=a&b=c"]) assert.ok(extOk(u), u);
  for (const u of ["file:///C:/Windows/System32/calc.exe", "javascript:alert(1)", "ms-msdt:/id PCWDiagnostic", "search-ms:query=x", "vbscript:x", "", null, "pas une url", "data:text/html,<b>"]) assert.ok(!extOk(u), String(u));
});

test("sameDoc : même index.html (rechargement, #vue), sinon non", () => {
  assert.ok(sameDoc(APP + "#graphique", APP)); assert.ok(sameDoc(APP + "#graphique", APP + "#backtest/chart")); assert.ok(sameDoc(APP, APP + "?x=1#a"));
  assert.ok(!sameDoc(APP, "file:///C:/Users/rudyd/Downloads/page.html")); assert.ok(!sameDoc(APP, "https://evil.example/index.html"));
  assert.ok(!sameDoc("about:blank", "about:blank")); assert.ok(!sameDoc(APP, "pas une url"));
});

test("guard : fenêtres refusées, liens web ouverts dehors, navigation hors de l'app bloquée", () => {
  const opened = [], shell = { openExternal: (u) => opened.push(u) };
  const wc = Object.assign(new EventEmitter(), { getURL: () => APP + "#calendrier", setWindowOpenHandler(fn) { this.woh = fn; } });
  guard(wc, shell, APP);
  assert.deepStrictEqual(wc.woh({ url: "https://www.financialjuice.com/News/1" }), { action: "deny" });
  assert.deepStrictEqual(wc.woh({ url: "file:///C:/Windows/System32/calc.exe" }), { action: "deny" });
  assert.deepStrictEqual(wc.woh({ url: "ms-msdt:/id x" }), { action: "deny" });
  assert.deepStrictEqual(opened, ["https://www.financialjuice.com/News/1"]);
  const nav = (url) => { let blocked = false; wc.emit("will-navigate", { preventDefault: () => (blocked = true) }, url); return blocked; };
  assert.strictEqual(nav(APP + "#calendrier"), false, "rechargement permis");
  assert.strictEqual(nav(APP + "#graphique"), false, "autre vue permise");
  assert.strictEqual(nav("file:///C:/Users/rudyd/Downloads/page.html"), true, "fichier lâché sur la fenêtre : bloqué");
  assert.strictEqual(nav("https://x.com/home"), true, "lien sans target : bloqué dans l'app…");
  assert.deepStrictEqual(opened.slice(-1), ["https://x.com/home"], "… et ouvert dans le navigateur");
  assert.strictEqual(nav("javascript:alert(1)"), true); assert.strictEqual(opened.length, 2);
  // Electron récent : l'adresse arrive dans l'évènement (details.url)
  let blocked = false; wc.emit("will-navigate", { url: "file:///C:/x.html", preventDefault: () => (blocked = true) }); assert.strictEqual(blocked, true);
  blocked = false; wc.emit("will-navigate", { url: APP + "#journal", preventDefault: () => (blocked = true) }); assert.strictEqual(blocked, false);
});
