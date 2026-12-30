// v1.183.14 : options des bougies TradingView (la clôture « settlement » n'existe qu'en jour et plus)
const test = require("node:test"), assert = require("node:assert");
const { check, modeOf, status, stopAll, setCreds, _setLib } = require("./tradingview");
test("settlement comme clôture : jour et plus seulement", () => {
  for (const iv of ["240", "60", "15", "1", "1S", "30S"]) { const r = check({ symbol: "CME_MINI:NQ1!", iv, set: true }); assert.strictEqual(r.set, false, iv); } // erreur TradingView « unsupported resolution: CME_MINI_EOD:NQ1!, 240 »
  for (const iv of ["1D", "1W", "1M", "3M", "12M"]) { assert.strictEqual(check({ symbol: "CME_MINI:NQ1!", iv }).set, true, iv); assert.strictEqual(check({ symbol: "CME_MINI:NQ1!", iv, set: false }).set, false, iv); }
  assert.deepStrictEqual(check({ symbol: "cme_mini:nq1!", iv: "240", badj: true }), { symbol: "CME_MINI:NQ1!", tf: "240", set: false, badj: true });
  assert.throws(() => check({ symbol: "pas un symbole", iv: "240" }), /symbole invalide/);
});
// v1.207.0 : délai annoncé par TradingView (badge « 10 min de délai »), valeurs relevées sur leurs serveurs le 30/12/2026
test("délai annoncé : direct, retard en secondes, fin de journée, inconnu", () => {
  assert.deepStrictEqual(modeOf("streaming"), { mode: "live", sec: 0 }); assert.deepStrictEqual(modeOf("delayed_streaming_600"), { mode: "late", sec: 600 }); assert.deepStrictEqual(modeOf("delayed_streaming_900"), { mode: "late", sec: 900 });
  assert.deepStrictEqual(modeOf("endofday"), { mode: "eod", sec: 0 }); assert.deepStrictEqual(modeOf("delayed_streaming"), { mode: "late", sec: 0 });
  for (const v of ["", null, undefined, "loading", "delayed_streaming_abc", "autre"]) assert.deepStrictEqual(modeOf(v), { mode: "", sec: 0 }, String(v));
});
test("délai annoncé : une seule demande à la fois, réponse gardée, oubliée au changement de compte, jamais d'erreur", async () => {
  const log = []; let rep = "delayed_streaming_600"; _setLib({ getQuote: async (o) => { log.push([o.symbol, o.fields.join(), o.credentials ? "compte" : "sans"]); await new Promise((r) => setTimeout(r, 5)); if (rep === "panne") throw new Error("TIMEOUT"); return { update_mode: rep }; } });
  setCreds(async () => ({ session: "a", signature: "b" })); stopAll();
  const [a, b] = await Promise.all([status("CME_MINI:NQ1!"), status("cme_mini:nq1!")]); assert.deepStrictEqual(a, { mode: "late", sec: 600, acc: true }); assert.deepStrictEqual(b, a); await status("CME_MINI:NQ1!");
  assert.deepStrictEqual(log, [["CME_MINI:NQ1!", "update_mode", "compte"]], "une seule demande");
  setCreds(async () => null); rep = "endofday"; assert.deepStrictEqual(await status("CME_MINI:NQ1!"), { mode: "eod", sec: 0, acc: false }, "déconnecté : redemandé"); assert.strictEqual(log.length, 2);
  rep = "panne"; assert.deepStrictEqual(await status("SP:SPX"), { mode: "", sec: 0, acc: false }, "TradingView injoignable : inconnu, pas d'erreur"); await status("SP:SPX"); assert.strictEqual(log.length, 3, "pas redemandé tout de suite");
  await assert.rejects(status("pas un symbole"), /symbole invalide/); stopAll();
});
