// node --test : lecture des CSV de bougies (doublons, heure de New York)
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const { create, csvDirsOf, parseCsv, parseNY, mergeRows, csvEdges, cleanBars, offSession } = require("./marketdata");

test("parseNY : date sans fuseau = heure de New York (hiver et été)", () => {
  assert.strictEqual(parseNY("2026-11-06 09:30:00"), Date.parse("2026-11-06T14:30:00Z") / 1000); // EST, UTC-5
  assert.strictEqual(parseNY("2026-07-06 09:30"), Date.parse("2026-07-06T13:30:00Z") / 1000);    // EDT, UTC-4
  assert.strictEqual(parseNY("2026-11-06T14:30:00Z"), Date.parse("2026-11-06T14:30:00Z") / 1000); // fuseau explicite gardé
});

test("parseCsv : colonne ts, tri et doublons retirés", () => {
  const rows = parseCsv("time_ny,ts,open,high,low,close,volume\nx,120,1,2,0,1,5\nx,60,1,2,0,1,5\nx,120,1,2,0,1,5\n");
  assert.deepStrictEqual(rows.map((r) => r[0]), [60, 120]);
});

test("read : ignore les bougies en double laissées par une synchro interrompue", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "md-"));
  try {
    const t = Date.parse("2026-11-06T14:30:00Z") / 1000, line = (s) => `x,${s},1,2,0,1,5`;
    fs.writeFileSync(path.join(dir, "NQ_m1_2026.csv"), ["time_ny,ts,open,high,low,close,volume", line(t), line(t + 60), line(t + 60), line(t + 120), ""].join("\n"));
    const got = (await create(dir).read("NQ", t, t + 120, "m1")).map((r) => r[0]);
    assert.deepStrictEqual(got, [t, t + 60, t + 120]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("mergeRows : data_csv gagne sur une même heure, la synchro comble les trous", () => {
  const got = mergeRows([[60, 1], [180, 1]], [[0, 2], [60, 2], [120, 2], [240, 2]]);
  assert.deepStrictEqual(got, [[0, 2], [60, 1], [120, 2], [180, 1], [240, 2]]);
  assert.deepStrictEqual(mergeRows(null, [[0, 2]]), [[0, 2]]);
  assert.deepStrictEqual(mergeRows([[0, 1]], []), [[0, 1]]);
});

test("dossier data_csv : un fichier par unité, trous du m1 comblés par la synchro, micros repliés sur NQ, 3M / 6M / 12M recalculés depuis le D", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "md-")), csv = path.join(dir, "data_csv"); fs.mkdirSync(csv);
  try {
    const H = "time_ny,ts,open,high,low,close,volume", t = Date.parse("2026-11-06T14:30:00Z") / 1000, line = (s, c = 1) => `x,${s},1,2,0,${c},5`;
    fs.writeFileSync(path.join(dir, "NQ_m1_2026.csv"), [H, line(t, 9), line(t + 60, 9), line(t + 120, 9), ""].join("\n"));          // synchro : 3 minutes
    fs.writeFileSync(path.join(csv, "NQ_m1.csv"), [H, line(t), line(t + 120), ""].join("\r\n"));                                    // data_csv : trou à t + 60
    fs.writeFileSync(path.join(csv, "NQ_5s.csv"), [H, line(t + 10), line(t + 5), line(t + 5), line(t), ""].join("\n"));               // pas trié + doublon
    fs.writeFileSync(path.join(csv, "NQ_D.csv"), [H, ...["2026-03-02", "2026-03-03", "2026-04-01", "2026-07-01"].map((d, i) => `${d} 09:30:00,${parseNY(d + " 09:30:00")},${10 + i},${20 + i},${5 + i},${15 + i},100`), ""].join("\n"));
    const S = create(dir, { csvDirs: [path.join(dir, "absent"), csv] });
    assert.strictEqual(S.csvDir(), csv);
    assert.deepStrictEqual((await S.read("NQ", t, t + 120, "m1")).map((r) => [r[0] - t, r[4]]), [[0, 1], [60, 9], [120, 1]]);
    assert.deepStrictEqual((await S.read("MNQ", t, t + 120, "m1")).map((r) => r[4]), [1, 9, 1]);                                       // MNQ sans fichier : bougies du NQ (data_csv + synchro), v1.67.1
    assert.deepStrictEqual((await S.readTf("NQ", "5s", 0, 2e9)).map((r) => r[0] - t), [0, 5, 10]);
    assert.deepStrictEqual((await S.readTf("NQ", "5s", t + 5, t + 5)).length, 1);
    assert.deepStrictEqual((await S.readTf("NQ", "3M", 0, 2e9)).map((r) => r.slice(1)), [[10, 21, 5, 16, 200], [12, 22, 7, 17, 100], [13, 23, 8, 18, 100]]);
    assert.deepStrictEqual((await S.readTf("NQ", "6M", 0, 2e9)).map((r) => r[5]), [300, 100]);
    assert.deepStrictEqual((await S.readTf("MNQ", "12M", 0, 2e9)).map((r) => r.slice(1)), [[10, 23, 5, 18, 400]]);                    // micro -> NQ
    assert.strictEqual(await S.readTf("NQ", "m15", 0, 2e9), null);
    assert.deepStrictEqual(await S.span("NQ", "5s"), [t, t + 10]);
    assert.deepStrictEqual(S.status().csv.syms.NQ.sort(), ["5s", "D", "m1"]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("v1.67 assets / csvEdges : actifs des dossiers data_csv et data avec leurs bornes, sans lire les fichiers en entier", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "md-")), csv = path.join(dir, "data_csv"); fs.mkdirSync(csv);
  try {
    const H = "time_ny,ts,open,high,low,close,volume", t = Date.parse("2026-11-06T14:30:00Z") / 1000, line = (s) => `x,${s},1,2,0,1,5`;
    // data_csv : NQ m1 (gros fichier : la fin est lue à part), ES 1 s ; un fichier d'une autre unité n'est pas un actif de replay
    const big = [H]; for (let i = 0; i < 6000; i++) big.push(line(t + i * 60)); big.push("");
    fs.writeFileSync(path.join(csv, "NQ_m1.csv"), big.join("\r\n"));
    fs.writeFileSync(path.join(csv, "ES_1s.csv"), [H, line(t), line(t + 1), ""].join("\n"));
    fs.writeFileSync(path.join(csv, "YM_D.csv"), [H, line(t), ""].join("\n"));
    // data (synchro) : NQ un fichier par an, ES m1 avec des heures en texte de New York ; fichiers vides ou sans colonne ts ignorés
    fs.writeFileSync(path.join(dir, "NQ_m1_2025.csv"), [H, line(t - 400 * 86400), line(t - 300 * 86400), ""].join("\n"));
    fs.writeFileSync(path.join(dir, "ES_m1_2026.csv"), ["time,open,high,low,close", "2026-11-05 09:30:00,1,2,0,1", "2026-11-05 09:31:00,1,2,0,1", ""].join("\n"));
    fs.writeFileSync(path.join(dir, "ES_1s_2026-11.csv"), "");
    fs.writeFileSync(path.join(dir, "MES_m1_2026.csv"), "date,open\n2026-11-05,1\n");
    const S = create(dir, { csvDirs: [csv] }), a = await S.assets();
    assert.strictEqual(a.csvDir, csv);
    assert.deepStrictEqual(Object.keys(a.syms).sort(), ["ES", "NQ"]);
    assert.deepStrictEqual(a.syms.NQ.m1, [t - 400 * 86400, t + 5999 * 60]);
    assert.deepStrictEqual(a.syms.NQ.src.sort(), ["data", "data_csv"]);
    assert.strictEqual(a.syms.NQ.s1, null);
    assert.deepStrictEqual(a.syms.ES.s1, [t, t + 1]);
    assert.deepStrictEqual(a.syms.ES.m1, [parseNY("2026-11-05 09:30:00"), parseNY("2026-11-05 09:31:00")]);
    assert.deepStrictEqual(await csvEdges(path.join(csv, "NQ_m1.csv"), 4096), [t, t + 5999 * 60]); // lecture par petits blocs : même résultat
    assert.strictEqual(await csvEdges(path.join(dir, "absent.csv")), null);
    assert.deepStrictEqual(await create(path.join(dir, "vide")).assets().then((x) => x.syms), {});
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("v1.67.1 micros : leurs propres bougies dans le data_csv d'un sous-dossier du dossier ICT ; sous-jacent seulement si le fichier du micro manque", async () => {
  const ict = fs.mkdtempSync(path.join(os.tmpdir(), "ict-"));
  try {
    const H = "time_ny,ts,open,high,low,close,volume", t = Date.parse("2026-11-06T14:30:00Z") / 1000, line = (s, c) => `x,${s},1,2,0,${c},5`;
    const csv = path.join(ict, "economic-calendar-main", "data_csv"), data = path.join(ict, "data");
    [csv, data, path.join(ict, "inner_circle_trader_main"), path.join(ict, "backups")].forEach((d) => fs.mkdirSync(d, { recursive: true }));
    const put = (f, rows) => fs.writeFileSync(path.join(csv, f), [H, ...rows, ""].join("\n"));
    put("NQ_m1.csv", [line(t, 1), line(t + 60, 1), line(t + 120, 1)]);
    put("MNQ_m1.csv", [line(t, 2), line(t + 120, 2)]);                          // pas de bougie MNQ à t + 60
    put("MNQ_1s.csv", [line(t, 22), line(t + 1, 22)]);
    put("ES_m1.csv", [line(t, 3)]); put("ES_1s.csv", [line(t, 33)]); put("ES_m5.csv", [line(t, 7)]);
    put("MES_m1.csv", [line(t, 4)]);                                            // MES : ni 1 s ni m5
    put("NQ_m5.csv", [line(t, 5)]); put("MNQ_m5.csv", [line(t, 6)]);
    fs.writeFileSync(path.join(data, "NQ_m1_2026.csv"), [H, line(t + 60, 9), line(t + 180, 9), ""].join("\n")); // synchro du NQ
    const dirs = csvDirsOf(ict, ["extra"]);
    assert.deepStrictEqual(dirs, [path.join(ict, "data_csv"), path.join(ict, "backups", "data_csv"), path.join(ict, "data", "data_csv"), csv, path.join(ict, "inner_circle_trader_main", "data_csv"), "extra"]);
    const S = create(data, { csvDirs: dirs });
    assert.strictEqual(S.csvDir(), csv);                                        // trouvé comme data_csv d'un sous-dossier
    const a = await S.assets();
    assert.deepStrictEqual(Object.keys(a.syms).sort(), ["ES", "MES", "MNQ", "NQ"]);
    assert.deepStrictEqual(a.syms.MNQ.m1, [t, t + 120]); assert.deepStrictEqual(a.syms.MNQ.src, ["data_csv"]); assert.deepStrictEqual(a.syms.MNQ.s1, [t, t + 1]);
    assert.strictEqual(a.syms.MES.s1, null);
    const px = async (sym, res, f = t, to = t + 180) => (await S.read(sym, f, to, res)).map((r) => [r[0] - t, r[4]]);
    assert.deepStrictEqual(await px("MNQ", "m1"), [[0, 2], [120, 2]]);          // seulement les bougies du MNQ : aucun trou comblé par le NQ
    assert.deepStrictEqual(await px("NQ", "m1"), [[0, 1], [60, 1], [120, 1], [180, 9]]);
    assert.deepStrictEqual(await px("MNQ", "1s", t, t + 1), [[0, 22], [1, 22]]);
    assert.deepStrictEqual(await px("MES", "m1"), [[0, 4]]);
    assert.deepStrictEqual(await px("MES", "1s", t, t + 1), [[0, 33]]);         // MES sans 1 s : bougies 1 s de l'ES
    assert.deepStrictEqual((await S.readTf("MNQ", "m5", 0, 2e9)).map((r) => r[4]), [6]);
    assert.deepStrictEqual((await S.readTf("MES", "m5", 0, 2e9)).map((r) => r[4]), [7]); // MES sans m5 : m5 de l'ES
  } finally { fs.rmSync(ict, { recursive: true, force: true }); }
});

test("cleanBars : escalier de fin de bloc retiré, vrai gap gardé, week-end retiré", () => {
  const t0 = Date.parse("2025-09-02T23:50:00Z") / 1000; // mardi 19:50 NY
  const px = [24620, 24622, 24625, 24384, 24136, 23919, 23629, 24620, 24624, 24630];
  const rows = px.map((p, i) => [t0 + i * 60, p, p + 1, p - 1, p]);
  const r = cleanBars(rows);
  assert.deepStrictEqual(r.rows.map((x) => x[1]), [24620, 24622, 24625, 24620, 24624, 24630]);
  assert.strictEqual(r.removed.spikes, 4);
  const gap = [24620, 24622, 24900, 24905, 24910].map((p, i) => [t0 + i * 60, p, p + 1, p - 1, p]);
  assert.strictEqual(cleanBars(gap).rows.length, 5); // le prix ne revient pas : vrai gap gardé
  const sat = Date.parse("2025-09-06T15:00:00Z") / 1000; // samedi
  assert.strictEqual(offSession(sat), true);
  assert.strictEqual(offSession(Date.parse("2025-09-07T21:59:00Z") / 1000), true);  // dimanche 17:59 NY
  assert.strictEqual(offSession(Date.parse("2025-09-07T22:00:00Z") / 1000), false); // dimanche 18:00 NY
  assert.strictEqual(cleanBars([[sat, 1, 1, 1, 1]]).rows.length, 0);
});

test("cleanBars : contrat secondaire pendant un rollover (alternance) retiré", () => {
  const t0 = Date.parse("2026-03-13T07:40:00Z") / 1000;
  const px = [25300, 25520, 25298, 25515, 25295, 25290];
  const r = cleanBars(px.map((p, i) => [t0 + i * 60, p, p + 2, p - 2, p]));
  assert.deepStrictEqual(r.rows.map((x) => x[1]), [25300, 25298, 25295, 25290]);
});

test("cleanBars : escalier juste avant la fermeture du vendredi retiré", () => {
  const t0 = Date.parse("2024-09-06T20:50:00Z") / 1000; // vendredi 16:50 NY
  const fri = [19400, 19402, 19171, 18876, 18670].map((p, i) => [t0 + i * 60, p, p + 1, p - 1, p]);
  const sun = [[Date.parse("2024-09-08T22:00:00Z") / 1000, 19450, 19451, 19449, 19450]];
  const r = cleanBars(fri.concat(sun));
  assert.deepStrictEqual(r.rows.map((x) => x[1]), [19400, 19402, 19450]);
});

test("cleanBars : séance clairsemée retirée, première et dernière séances gardées", () => {
  const day = (iso, n) => Array.from({ length: n }, (_, i) => { const t = Date.parse(iso) / 1000 + i * 60; return [t, 100, 101, 99, 100]; });
  const rows = day("2025-09-08T22:00:00Z", 50).concat(day("2025-09-09T22:00:00Z", 1300), day("2025-09-10T22:00:00Z", 300), day("2025-09-11T22:00:00Z", 1300), day("2025-09-14T22:00:00Z", 40));
  const r = cleanBars(rows);
  assert.strictEqual(r.rows.length, 50 + 1300 + 1300 + 40);
  assert.strictEqual(r.removed.thinSessions, 1);
});

test("v1.115 : fichier à plusieurs contrats (colonne symbol) : le contrat le plus échangé de la séance gagne, écarts de calendrier ignorés", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "md-")), csv = path.join(dir, "data_csv"); fs.mkdirSync(csv);
  try {
    const t = Date.parse("2026-07-24T14:30:00Z") / 1000, H = "ts,symbol,open,high,low,close,volume";
    const L = (s, sym, c, v) => `${s},${sym},${c},${c + 1},${c - 1},${c},${v}`;
    fs.writeFileSync(path.join(csv, "MNQ_m1.csv"), [H,
      L(t, "MNQZ6", 29100, 2), L(t, "MNQU6", 28800, 500), L(t, "MNQU6-MNQZ6", -300, 9),
      L(t + 60, "MNQU6", 28805, 400),
      L(t + 120, "MNQZ6", 29110, 1),                       // minute où seul le contrat secondaire a échangé : retirée
      L(t + 180, "MNQU6", 28810, 450), L(t + 180, "MNQZ6", 29112, 3), ""].join("\n"));
    const S = create(dir, { csvDirs: [csv] });
    assert.deepStrictEqual((await S.read("MNQ", t, t + 180, "m1")).map((r) => [r[0] - t, r[4]]), [[0, 28800], [60, 28805], [180, 28810]]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// ---------- v1.150.0 : rollover (deux contrats mêlés), seuils par sous-jacent, synchro contrat par contrat ----------
const md150 = require("./marketdata");
const minuteRows = (t0, n, px, bad) => Array.from({ length: n }, (_, i) => { const p = bad && bad(i) ? px + 65 : px + (i % 5) * 0.25; return [t0 + i * 60, p, p + 0.5, p - 0.5, p, 10]; });

test("cleanBars + seuils de l'ES : bougies du contrat suivant (~65 points plus haut) écartées ; sur le NQ, un tel écart reste", () => {
  const t0 = Date.parse("2026-12-09T05:00:00Z") / 1000, rows = minuteRows(t0, 120, 7230, (i) => i % 9 === 4);
  const es = md150.cleanBars(rows, Object.assign({ minBars: 0 }, md150.thOf("ES")));
  assert.strictEqual(es.removed.spikes, rows.filter((r, i) => i % 9 === 4).length);
  assert.ok(es.rows.every((r) => r[4] < 7240));
  assert.deepStrictEqual(md150.thOf("MES"), md150.thOf("ES")); // micro = seuils du sous-jacent
  const nq = md150.cleanBars(rows, Object.assign({ minBars: 0 }, md150.thOf("NQ")));
  assert.strictEqual(nq.removed.spikes, 0); // 65 points sur le NQ : écart normal, rien d'écarté
});

test("trimFile : garde les bougies d'avant la coupure, renvoie la dernière", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "md-")), f = path.join(dir, "ES_m1_2026.csv");
  try {
    fs.writeFileSync(f, "time_ny,ts,open,high,low,close,volume\nx,60,1,2,0,1.5,5\nx,120,1,2,0,1.75,5\nx,180,9,9,9,9,5\n");
    assert.deepStrictEqual(await md150.trimFile(f, 180), { t: 120, c: 1.75 });
    assert.strictEqual(fs.readFileSync(f, "utf8"), "time_ny,ts,open,high,low,close,volume\nx,60,1,2,0,1.5,5\nx,120,1,2,0,1.75,5\n");
    assert.strictEqual(await md150.trimFile(path.join(dir, "absent.csv"), 0), null);
    assert.ok(!fs.existsSync(f + ".part"));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("sync avec bars (contrat par contrat) : les 21 derniers jours mêlés sont retéléchargés une fois", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "md-"));
  try {
    const now = Math.floor(Date.now() / 1000), y = new Date(now * 1000).getUTCFullYear();
    const old = Math.floor((now - 30 * 86400) / 60) * 60;
    let recent = 0; for (let k = 2; k < 9 && !recent; k++) { const d = new Date((now - k * 86400) * 1000); if (d.getUTCDay() >= 1 && d.getUTCDay() <= 4) recent = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 15) / 1000; } // un lundi → jeudi, 10:00 New York
    const line = (t, px) => `x,${t},${px},${px + 0.5},${px - 0.5},${px},10`;
    fs.writeFileSync(path.join(dir, `ES_m1_${y}.csv`), ["time_ny,ts,open,high,low,close,volume", line(old, 7000), line(old + 60, 7000.25), line(recent, 7297), line(recent + 60, 7230), ""].join("\n"));
    fs.writeFileSync(path.join(dir, "data-state.json"), JSON.stringify({ ES: { m1Last: recent + 60, m1LastClose: 7230 }, NQ: { m1Last: now - 120 } }));
    const asked = [], st0 = () => JSON.parse(fs.readFileSync(path.join(dir, "data-state.json"), "utf8"));
    const bars = async (token, sym, res, from, to) => { asked.push([sym, res, from]); if (sym !== "ES" || res !== "1") return [];
      const out = []; for (let t = Math.max(Math.ceil(from / 60) * 60, recent - 60); t <= Math.min(to, recent + 3600); t += 60) out.push([t, 7230, 7230.5, 7229.5, 7230, 10]); return out; }; // une heure après « recent » : les 15 dernières (TAIL) sont jetées
    const store = md150.create(dir, { bars });
    const r = await store.sync("tok", async () => { throw new Error("fetch direct interdit"); });
    assert.ok(r.ok, r.reason);
    const st = st0();
    assert.strictEqual(st.ES.ctV, 2); // v1.168.0 : 2 = retéléchargés depuis la série du graphique de TopstepX
    const esFirst = asked.find((a) => a[0] === "ES" && a[1] === "1");
    assert.ok(esFirst[2] <= now - 21 * 86400 + 60 && esFirst[2] > old + 60); // repris juste après la dernière bougie gardée (avant la coupure)
    const rows = await store.read("ES", now - 40 * 86400, now, "m1");
    assert.ok(rows.some((x) => x[0] === old) && rows.every((x) => x[4] !== 7297)); // ancien gardé, bougie mêlée remplacée
    assert.ok(rows.some((x) => x[0] === recent && x[4] === 7230));
    // deuxième synchro : pas de nouveau nettoyage
    asked.length = 0; await store.sync("tok", async () => { throw new Error("x"); });
    assert.ok(!asked.some((a) => a[0] === "ES" && a[1] === "1" && a[2] < recent));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
