const test = require("node:test"), assert = require("node:assert"), E = require("./earnings");
const rep = (rows) => ({ data: { rows }, status: { rCode: 200 } });
test("parseDay : seulement les sociétés suivies, heure traduite, réponse illisible = null", () => {
  assert.deepStrictEqual(E.parseDay(rep([{ symbol: "GE", time: "time-pre-market" }, { symbol: "TSLA", time: "time-not-supplied" }, { symbol: "MSFT", time: "time-after-hours" }])), [{ s: "MSFT", k: "after" }, { s: "TSLA", k: "tbd" }]);
  assert.deepStrictEqual(E.parseDay(rep(null)), []); assert.strictEqual(E.parseDay({}), null); assert.strictEqual(E.parseDay({ data: null, status: { rCode: 400 } }), null);
});
test("days : week-ends sautés, jour en erreur absent, arrêt si la source est bloquée", async () => {
  const seen = []; const f = async (u) => { const d = u.slice(-10); seen.push(d); return { ok: d !== "2027-01-04", json: async () => rep([{ symbol: "JPM", time: "time-pre-market" }]) }; };
  const r = await E.days(f, "2027-01-01", 3, 0); assert.deepStrictEqual(seen, ["2027-01-01", "2027-01-04", "2027-01-05"]); assert.deepStrictEqual(Object.keys(r), ["2027-01-01", "2027-01-05"]);
  let n = 0; assert.deepStrictEqual(await E.days(async () => { n++; throw new Error("bloqué"); }, "2027-01-01", 30, 0), {}); assert.strictEqual(n, 4);
});
