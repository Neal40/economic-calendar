const test = require("node:test");
const assert = require("node:assert");
const m = require("./marche");

test("slugOf / cleanInstrument", () => {
  assert.strictEqual(m.slugOf("EUR/USD"), "eurusd");
  assert.strictEqual(m.cleanInstrument(" Gold/USD "), "Gold/USD");
  assert.throws(() => m.cleanInstrument("<script>"));
});

test("parseBars : tri chronologique, doublons retirés", () => {
  const j = { data: [{ timestamp: 300, open: 1, high: 2, low: 0.5, close: 1.5 }, { timestamp: 100, open: 1, high: 1, low: 1, close: 1 }, { timestamp: 100, open: 1, high: 1, low: 1, close: 1 }, { timestamp: "x" }] };
  assert.deepStrictEqual(m.parseBars(j).map((b) => b.time), [100, 300]);
  assert.deepStrictEqual(m.parseBars(null), []);
});

test("bars : pagination par 200 avec to", async () => {
  const calls = [];
  const fake = async (url) => { calls.push(url); const to = +(new URL(url).searchParams.get("to") || 1000); const per = +new URL(url).searchParams.get("per_page");
    const data = []; for (let k = 0; k < per; k++) data.push({ timestamp: to - k, open: 1, high: 1, low: 1, close: 1 });
    return { ok: true, json: async () => ({ data }) }; };
  const b = await m.bars(fake, "EUR/USD", "M5", 450);
  assert.strictEqual(b.length, 450); assert.strictEqual(calls.length, 3);
  assert.ok(b.every((x, i) => i === 0 || x.time > b[i - 1].time));
  await assert.rejects(m.bars(fake, "EUR/USD", "X9", 10));
});

test("EXTRACT compile", () => { assert.doesNotThrow(() => new Function("return " + m.EXTRACT)); });

test("getJSON : nouvel essai sur 429 / 5xx / réseau, pas sur 403 ; messages lisibles (v1.140.0)", async () => {
  const noWait = async () => {};
  let n = 0; const flaky = async () => (++n === 1 ? { ok: false, status: 503 } : { ok: true, json: async () => ({ data: [1] }) });
  assert.deepStrictEqual(await m.getJSON(flaky, "u", 2, noWait), { data: [1] }); assert.strictEqual(n, 2);
  n = 0; const net = async () => { if (++n === 1) throw new Error("ERR_CONNECTION_RESET"); return { ok: true, json: async () => ({ ok: 1 }) }; };
  assert.deepStrictEqual(await m.getJSON(net, "u", 2, noWait), { ok: 1 });
  n = 0; const blocked = async () => { n++; return { ok: false, status: 403 }; };
  await assert.rejects(m.getJSON(blocked, "u", 2, noWait), /vérification anti-robot/); assert.strictEqual(n, 1);
  n = 0; const busy = async () => { n++; return { ok: false, status: 429 }; };
  await assert.rejects(m.getJSON(busy, "u", 2, noWait), /HTTP 429/); assert.strictEqual(n, 2);
  assert.match(m.httpReason(404), /HTTP 404/);
});

test("bars : l'erreur de Forex Factory remonte telle quelle", async () => {
  const blocked = async () => ({ ok: false, status: 403 });
  await assert.rejects(m.bars(blocked, "EUR/USD", "H1", 30), /HTTP 403/);
});

test("CHALLENGE compile ; verify exporté", () => {
  assert.doesNotThrow(() => new Function("return " + m.CHALLENGE));
  assert.strictEqual(typeof m.verify, "function");
});
