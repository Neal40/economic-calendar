// v1.183.14 : options des bougies TradingView (la clôture « settlement » n'existe qu'en jour et plus)
const test = require("node:test"), assert = require("node:assert");
const { check } = require("./tradingview");
test("settlement comme clôture : jour et plus seulement", () => {
  for (const iv of ["240", "60", "15", "1", "1S", "30S"]) { const r = check({ symbol: "CME_MINI:NQ1!", iv, set: true }); assert.strictEqual(r.set, false, iv); } // erreur TradingView « unsupported resolution: CME_MINI_EOD:NQ1!, 240 »
  for (const iv of ["1D", "1W", "1M", "3M", "12M"]) { assert.strictEqual(check({ symbol: "CME_MINI:NQ1!", iv }).set, true, iv); assert.strictEqual(check({ symbol: "CME_MINI:NQ1!", iv, set: false }).set, false, iv); }
  assert.deepStrictEqual(check({ symbol: "cme_mini:nq1!", iv: "240", badj: true }), { symbol: "CME_MINI:NQ1!", tf: "240", set: false, badj: true });
  assert.throws(() => check({ symbol: "pas un symbole", iv: "240" }), /symbole invalide/);
});
