// node --test : historique Databento (lecture du CSV, unités recalculées, téléchargement avec une API simulée, lecture par marketdata)
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const { create, csvParser, aggregator, parseIso } = require("./databento");
const marketdata = require("./marketdata");

const T0 = Date.parse("2015-03-10T13:30:00Z") / 1000; // 09:30 NY (heure d'été)

test("parseIso : nanosecondes et secondes absentes", () => {
  assert.strictEqual(parseIso("2010-06-06T00:00:00.000000000Z"), Date.parse("2010-06-06T00:00:00Z") / 1000);
  assert.strictEqual(parseIso("2026-12-05T22:00Z"), Date.parse("2026-12-05T22:00:00Z") / 1000);
  assert.ok(Number.isNaN(parseIso("")));
});

test("csvParser : ts en nanosecondes, prix décimaux ou entiers 1e-9, lignes coupées entre deux paquets", () => {
  const P = csvParser();
  const ns = (t) => String(t) + "000000000";
  const text = `ts_event,rtype,publisher_id,instrument_id,open,high,low,close,volume\n${ns(T0)},33,1,42,4300.25,4302.5,4299,4301.75,120\n${ns(T0 + 60)},33,1,42,4301750000000,4303000000000,4301000000000,4302000000000,80\n`;
  const rows = [...P.push(text.slice(0, 120)), ...P.push(text.slice(120)), ...P.end()];
  assert.deepStrictEqual(rows, [[T0, 4300.25, 4302.5, 4299, 4301.75, 120], [T0 + 60, 4301.75, 4303, 4301, 4302, 80]]);
  assert.throws(() => csvParser().push("a,b\n1,2\n"), /inattendu/);
});

test("aggregator : m5 aligné, D = séance CME 18:00 → 17:00 New York", () => {
  const m5 = aggregator("m5");
  [[T0, 10, 12, 9, 11, 1], [T0 + 60, 11, 15, 10, 14, 2], [T0 + 300, 14, 14, 13, 13, 3]].forEach((b) => m5.add(b));
  assert.deepStrictEqual(m5.end(), [[T0, 10, 15, 9, 14, 3], [T0 + 300, 14, 14, 13, 13, 3]]);
  const D = aggregator("D"), eve = Date.parse("2015-03-09T22:00:00Z") / 1000; // 18:00 NY la veille = même séance que T0
  [[eve, 1, 2, 1, 2, 1], [T0, 2, 5, 0.5, 4, 1], [Date.parse("2015-03-10T22:00:00Z") / 1000, 4, 4, 3, 3, 1]].forEach((b) => D.add(b));
  const d = D.end();
  assert.strictEqual(d.length, 2);
  assert.deepStrictEqual(d[0], [eve, 1, 5, 0.5, 4, 2]);
});

// API Databento simulée : plage du 2014-12-31 au 2015-03-11, une bougie par jour à 14:30 UTC
function fakeApi(calls) {
  const start = Date.parse("2014-12-31T00:00:00Z") / 1000, end = Date.parse("2015-03-11T00:00:00Z") / 1000;
  return async (url, o) => {
    const [m0, qs] = url.split("/").pop().split("?"), method = m0, p = new URLSearchParams(o.method === "GET" ? qs : o.body);
    if (/^metadata\./.test(method) !== (o.method === "GET")) return { ok: false, status: 405, json: async () => ({}) };
    calls.push({ method, p: Object.fromEntries(p), auth: o.headers.Authorization });
    const json = (j) => ({ ok: true, status: 200, json: async () => j });
    if (method === "metadata.get_dataset_range") return json({ start: "2010-06-06T00:00:00.000000000Z", end: "2026-12-06T00:00:00.000000000Z", schema: { "ohlcv-1m": { start: "2014-12-31T00:00:00.000000000Z", end: "2015-03-11T00:00:00.000000000Z" } } });
    if (method === "metadata.get_cost") return json(0.42);
    if (method === "timeseries.get_range") {
      const a = parseIso(p.get("start")), z = parseIso(p.get("end")), sym = p.get("symbols"), base = sym.startsWith("NQ") ? 4000 : 2000;
      let csv = "ts_event,rtype,publisher_id,instrument_id,open,high,low,close,volume\n";
      for (let t = start + 52200; t < end; t += 86400) if (t >= a && t < z) csv += `${t}000000000,33,1,7,${base},${base + 2},${base - 1},${base + 1},10\n`;
      const buf = Buffer.from(csv);
      return { ok: true, status: 200, body: (async function* () { yield buf.subarray(0, 50); yield buf.subarray(50); })() };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test("download : un fichier par année, unités recalculées, années complètes non retéléchargées, clé jamais dans l'URL", async () => {
  const ict = fs.mkdtempSync(path.join(os.tmpdir(), "db-")), dir = path.join(ict, "databento"), calls = [];
  try {
    const D = create(dir, { fetch: fakeApi(calls) });
    const est = await D.estimate("db-TESTKEY000000000000000000");
    assert.strictEqual(est.usd, 0.84);
    assert.ok(calls.some((c) => c.method === "metadata.get_cost" && c.p.symbols === "NQ.v.0" && c.p.stype_in === "continuous" && c.p.schema === "ohlcv-1m"));
    const r = await D.download("db-TESTKEY000000000000000000");
    assert.ok(r.ok, r.reason);
    for (const f of ["NQ_m1_2014.csv", "NQ_m1_2015.csv", "ES_m1_2015.csv", "NQ_D.csv", "NQ_H1.csv", "ES_m5.csv"]) assert.ok(fs.existsSync(path.join(dir, f)), f);
    assert.ok(!fs.readdirSync(dir).some((f) => f.endsWith(".part")));
    const nq15 = fs.readFileSync(path.join(dir, "NQ_m1_2015.csv"), "utf8").trim().split("\n");
    assert.strictEqual(nq15[0], "time_ny,ts,open,high,low,close,volume");
    assert.match(nq15[1], /^2015-01-01 09:30:00,\d+,4000,4002,3999,4001,10$/);
    assert.ok(calls.every((c) => /^Basic /.test(c.auth) && !JSON.stringify(c.p).includes("TESTKEY")));
    // 2e passage : 2014 (complète) sautée, 2015 (en cours) reprise
    calls.length = 0; await D.download("db-TESTKEY000000000000000000");
    const years = calls.filter((c) => c.method === "timeseries.get_range").map((c) => c.p.start.slice(0, 4));
    assert.deepStrictEqual(years, ["2015", "2015"]);
    assert.deepStrictEqual(D.status().syms.NQ, { years: 2, from: "2014", to: "2015" });

    // marketdata lit ce dossier : m1 de 2015, actifs avec leurs bornes, D prolongé vers le passé
    const md = marketdata.create(path.join(ict, "data"), { csvDirs: [path.join(ict, "data_csv")], dbDir: dir });
    const t = Date.parse("2015-03-10T14:30:00Z") / 1000;
    const m1 = await md.read("NQ", t - 86400 * 3, t + 60, "m1");
    assert.strictEqual(m1.length, 4); assert.strictEqual(m1[3][4], 4001);
    const mnq = await md.read("MNQ", t - 60, t + 60, "m1"); // micro sans fichier : bougies du NQ
    assert.strictEqual(mnq.length, 1);
    const as = await md.assets();
    assert.ok(as.syms.NQ && as.syms.NQ.src.includes("databento"));
    const H = "time_ny,ts,open,high,low,close,volume\n";
    fs.writeFileSync(path.join(ict, "data", "NQ_D.csv"), H + `x,${Date.parse("2015-03-10T00:00:00Z") / 1000},9,9,9,9,1\nx,${Date.parse("2015-03-11T00:00:00Z") / 1000},9,9,9,9,1\n`);
    const d = await md.readTf("NQ", "D", 0, Infinity);
    assert.ok(d.length > 60, "D prolongé : " + d.length);
    assert.deepStrictEqual(d.slice(-2).map((b) => b[1]), [9, 9]); // le fichier existant gagne sur sa plage
    assert.ok(d.slice(0, -2).every((b) => b[0] < Date.parse("2015-03-09T00:00:00Z") / 1000 + 1)); // pas de doublon de séance à la jonction
  } finally { fs.rmSync(ict, { recursive: true, force: true }); }
});

test("download : erreur claire si la clé est refusée", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "db-"));
  try {
    const D = create(dir, { fetch: async () => ({ ok: false, status: 401, json: async () => ({ detail: "bad" }) }) });
    const r = await D.download("db-BAD0000000000000000000000");
    assert.strictEqual(r.ok, false); assert.match(r.reason, /clé API refusée/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("marketdata.read : data_csv > Databento > synchro TopstepX à la même minute", async () => {
  const ict = fs.mkdtempSync(path.join(os.tmpdir(), "md-")), H = "time_ny,ts,open,high,low,close,volume\n", t = Date.parse("2026-11-06T14:30:00Z") / 1000;
  try {
    const data = path.join(ict, "data"), csv = path.join(ict, "data_csv"), db = path.join(ict, "databento");
    [data, csv, db].forEach((d) => fs.mkdirSync(d));
    const L = (s, c) => `x,${s},1,2,0,${c},5`;
    fs.writeFileSync(path.join(data, "NQ_m1_2026.csv"), H + [L(t, 3), L(t + 60, 3), L(t + 120, 3), L(t + 180, 3)].join("\n") + "\n");
    fs.writeFileSync(path.join(db, "NQ_m1_2026.csv"), H + [L(t, 2), L(t + 60, 2), L(t + 120, 2)].join("\n") + "\n");
    fs.writeFileSync(path.join(csv, "NQ_m1.csv"), H + L(t, 1) + "\n");
    const md = marketdata.create(data, { csvDirs: [csv], dbDir: db });
    assert.deepStrictEqual((await md.read("NQ", t, t + 180, "m1")).map((b) => b[4]), [1, 2, 2, 3]);
  } finally { fs.rmSync(ict, { recursive: true, force: true }); }
});
