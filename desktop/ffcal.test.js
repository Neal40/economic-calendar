const test = require("node:test");
const assert = require("node:assert");
const f = require("./ffcal");

/** n news USD dans la semaine en cours (heure de New York), au format de l'export officiel */
function weekJson(n) {
  const sun = f.sunday(f.ny(Date.now()).ymd), out = [];
  for (let k = 0; k < n; k++) out.push({ title: "News " + k, country: "USD", date: `${f.addDay(sun, 1 + (k % 5))}T08:30:00-05:00`, impact: k ? "Low" : "High", forecast: "", previous: "" });
  out.push({ title: "Cash Rate", country: "AUD", date: `${f.addDay(sun, 2)}T22:30:00-05:00`, impact: "High" });
  return { sun, list: out };
}

test("read : semaine en cours par l'export officiel, sans fenêtre", async () => {
  const { sun, list } = weekJson(6);
  const calls = [];
  const r = await f.read(async (u) => { calls.push(u); return { ok: true, json: async () => list }; }, null, [sun, "2026-02-03", "pas une date"]);
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0], f.JSON_URL);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(Object.keys(r.weeks), [sun]);
  assert.strictEqual(r.weeks[sun], "json");
  assert.strictEqual(Object.keys(r.days).length, 7, "les 7 jours de la semaine sont écrits, même vides");
  assert.strictEqual(Object.values(r.days).reduce((a, d) => a + d.length, 0), 6, "seulement les news USD");
});

test("read : semaine trop courte ou export en erreur = rien d'écrit", async () => {
  const { sun, list } = weekJson(3);
  const r1 = await f.read(async () => ({ ok: true, json: async () => list }), null, [sun]);
  assert.strictEqual(r1.ok, false);
  const r2 = await f.read(async () => ({ ok: false, status: 503 }), null, [sun]);
  assert.strictEqual(r2.ok, false);
  assert.match(r2.reason, /503/);
  const r3 = await f.read(null, null, []);
  assert.strictEqual(r3.ok, false);
});

test("ffWeek / sunday", () => {
  assert.strictEqual(f.ffWeek("2026-12-13"), "dec13.2026");
  assert.strictEqual(f.sunday("2026-12-12"), "2026-12-06");
  assert.strictEqual(f.sunday("2026-12-13"), "2026-12-13");
});

test("weeks / read : semaines suivantes lues dans une fenêtre cachée (simulée)", async () => {
  const sun0 = f.sunday(f.ny(Date.now()).ymd), sun1 = f.addDay(sun0, 7), sun2 = f.addDay(sun0, 14), loaded = [];
  const at = (sun, k, hhmm) => Math.floor(Date.parse(`${f.addDay(sun, k)}T${hhmm}:00-05:00`) / 1000);
  const page = (sun) => [{ dateline: at(sun, 0, "00:00"), events: [0, 1, 2, 3, 4, 5].map((k) => ({ currency: "USD", impactName: k ? "low" : "high", name: "News " + k, timeLabel: "8:30am", timeMasked: false, dateline: at(sun, 1 + (k % 5), "08:30") })) }];
  class FakeWin {
    constructor(o) { assert.strictEqual(o.show, false); assert.strictEqual(o.webPreferences.contextIsolation, true); assert.strictEqual(o.webPreferences.sandbox, true); this.url = ""; const self = this;
      this.webContents = { executeJavaScript: async () => { const m = /week=([a-z]+)(\d+)\.(\d+)/.exec(self.url); const sun = m && [sun1, sun2].find((s) => f.ffWeek(s) === m[1] + m[2] + "." + m[3]); return sun === sun2 ? null : JSON.stringify(page(sun)); } }; }
    async loadURL(u) { this.url = u; loaded.push(u); }
    destroy() { this.dead = true; }
  }
  const { list } = weekJson(6);
  const r = await f.read(async () => ({ ok: true, json: async () => list }), FakeWin, [sun0, sun1]);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.weeks, { [sun0]: "json", [sun1]: "app" });
  assert.strictEqual(loaded.length, 1, "la semaine en cours vient de l'export, pas de la page");
  assert.strictEqual(r.days[f.addDay(sun1, 1)][0].t, "8:30 AM");
}, { timeout: 30000 });
