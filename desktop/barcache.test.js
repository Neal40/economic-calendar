// v1.171.0 : cache disque des bougies TopstepX (barcache.js) : seules la fin et les périodes jamais lues sont redemandées, mêmes bougies qu'une lecture directe
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path");
const B = require("./barcache"), C = require("./contracts");

const DATA0 = Date.UTC(2025, 9, 20) / 1000; // début de l'historique de TopstepX (relevé le 16/12/2026)
/** faux History v2 : bougies 1 min (ou 1 s / 1 j) en séance CME depuis DATA0, la bougie en formation change à chaque appel */
function fakeTsx(res, clock) {
  const sec = res === "1S" ? 1 : res === "1D" ? 86400 : 60, calls = []; let n = 0;
  const px = (t) => 26000 + Math.round(200 * Math.sin(t / 7200) + 50 * Math.sin(t / 911)) / 4;
  const fetch = async (x, y, cnt) => { calls.push([x, y, cnt]); n++;
    const now = clock(), out = [], top = Math.min(y, now);
    for (let t = Math.max(DATA0, Math.ceil(x / sec) * sec); t <= top; t += sec) { if (sec < 86400 && !C.cmeOpen(t)) continue; if (res === "1S" && t % 3 === 1) continue; // secondes sans transaction
      const forming = t + sec > now, c = forming ? px(t) + n : px(t + sec); out.push([t, px(t), Math.max(px(t), c) + 1, Math.min(px(t), c) - 1, c, forming ? n : 100 + (t % 97)]); }
    return out; };
  /** ce que TopstepX renverrait sans cache, à cet instant, sans changer le compteur */
  const truth = (a, b) => { const now = clock(), out = []; for (let t = Math.max(DATA0, Math.ceil(a / sec) * sec); t <= Math.min(b, now); t += sec) { if (sec < 86400 && !C.cmeOpen(t)) continue; if (res === "1S" && t % 3 === 1) continue; out.push(t); } return out; };
  return { fetch, calls, truth };
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "barcache-"));
const T0 = Date.UTC(2026, 11, 16, 15, 0, 0) / 1000; // mercredi 16/12/2026 10:00 New York

test("v1.171.0 : 2e lecture = seulement la fin chez TopstepX ; mêmes bougies qu'une lecture directe ; bougie en formation jamais gardée", async () => {
  let now = T0; const dir = tmp(), K = B.create({ dir, now: () => now }), F = fakeTsx("1", () => now);
  const a = now - 7 * 86400, b = now + 60;
  const r1 = await K.get("NQ", "1", a, b, F.fetch); await K.idle();
  assert.strictEqual(F.calls.length, 1); assert.deepStrictEqual(r1.map((x) => x[0]), F.truth(a, b));
  const fin = B.finalUpTo("1", now), meta = JSON.parse(fs.readFileSync(path.join(dir, "v1", "NQ", "1", "meta.json"), "utf8"));
  assert.ok(meta.ranges.length === 1 && meta.ranges[0][0] === a && meta.ranges[0][1] === fin, JSON.stringify(meta.ranges)); // jamais au-delà de la dernière bougie terminée
  now += 30; const r2 = await K.get("NQ", "1", a, now + 60, F.fetch); await K.idle();
  assert.strictEqual(F.calls.length, 2); assert.ok(F.calls[1][0] > fin - 1 && F.calls[1][0] <= fin + 1, "fin seulement : " + JSON.stringify(F.calls[1]));
  assert.deepStrictEqual(r2.map((x) => x[0]), F.truth(a, now + 60));
  const last1 = r1[r1.length - 1], last2 = r2[r2.length - 1]; assert.strictEqual(last1[0], last2[0]); assert.notStrictEqual(last1[4], last2[4]); // bougie en formation relue
  // mêmes valeurs que la lecture directe, bougie par bougie
  const D = await F.fetch(a, now + 60, 99999), byT = new Map(D.map((x) => [x[0], x]));
  for (const x of r2.slice(0, -1)) assert.deepStrictEqual(x, byT.get(x[0]));
  fs.rmSync(dir, { recursive: true, force: true });
});

test("v1.171.0 : après un redémarrage (nouveau cache sur le même dossier) : seulement ce qui manque depuis la dernière fois", async () => {
  let now = T0; const dir = tmp(), F = fakeTsx("1", () => now);
  const K1 = B.create({ dir, now: () => now }); await K1.get("NQ", "1", now - 5 * 86400, now + 60, F.fetch); await K1.idle();
  const fin1 = B.finalUpTo("1", now); now += 3600; // une heure plus tard, app relancée
  const K2 = B.create({ dir, now: () => now }), r = await K2.get("NQ", "1", now - 5 * 86400, now + 60, F.fetch); await K2.idle();
  assert.strictEqual(F.calls.length, 2); assert.ok(F.calls[1][0] >= fin1 && F.calls[1][0] <= fin1 + 1, JSON.stringify(F.calls[1]));
  assert.deepStrictEqual(r.map((x) => x[0]), F.truth(now - 5 * 86400, now + 60));
  // fenêtre plus ancienne jamais lue : demandée une fois, puis plus jamais
  const r3 = await K2.get("NQ", "1", now - 12 * 86400, now - 6 * 86400, F.fetch); await K2.idle(); assert.strictEqual(F.calls.length, 3);
  const r4 = await K2.get("NQ", "1", now - 12 * 86400, now - 6 * 86400, F.fetch); assert.strictEqual(F.calls.length, 3); assert.deepStrictEqual(r4, r3);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("v1.171.0 : avant l'historique de TopstepX (code 1 = rien) : su, plus redemandé ; petites demandes du direct jamais écrites", async () => {
  let now = T0; const dir = tmp(), K = B.create({ dir, now: () => now }), F = fakeTsx("1", () => now);
  const a = DATA0 - 40 * 86400, b = DATA0 + 2 * 86400;
  const r1 = await K.get("NQ", "1", a, b, F.fetch); await K.idle(); assert.strictEqual(F.calls.length, 1); assert.ok(r1.length > 1000 && r1[0][0] >= DATA0);
  const r2 = await K.get("NQ", "1", a, b, F.fetch); assert.strictEqual(F.calls.length, 1); assert.deepStrictEqual(r2, r1);
  const files = fs.readdirSync(path.join(dir, "v1", "NQ", "1")).filter((n) => n.endsWith(".bin")); assert.deepStrictEqual(files.sort(), ["2025-10.bin"]); // aucun fichier vide pour les mois sans bougie
  // direct : 10 dernières minutes, chaque seconde
  const m0 = fs.readFileSync(path.join(dir, "v1", "NQ", "1", "meta.json"), "utf8");
  for (let k = 0; k < 3; k++) { now += 1; await K.get("NQ", "1", now - 600, now + 120, F.fetch); } await K.idle();
  assert.strictEqual(fs.readFileSync(path.join(dir, "v1", "NQ", "1", "meta.json"), "utf8"), m0);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("v1.171.0 : morceau abîmé = relu chez TopstepX ; taille bornée (les moins utilisés partent, avec leur couverture) ; vider ; erreur TopstepX = erreur", async () => {
  let now = T0; const dir = tmp(), K = B.create({ dir, now: () => now }), F = fakeTsx("1", () => now);
  const a = now - 20 * 86400, b = now - 12 * 86400;
  await K.get("NQ", "1", a, b, F.fetch); await K.idle(); const n1 = F.calls.length;
  const file = path.join(dir, "v1", "NQ", "1", "2026-11.bin"); assert.ok(fs.existsSync(file));
  const K2 = B.create({ dir, now: () => now }); fs.writeFileSync(file, Buffer.from("pas du deflate")); // abîmé sur le disque
  const r = await K2.get("NQ", "1", a, b, F.fetch); await K2.idle(); assert.ok(F.calls.length > n1); assert.deepStrictEqual(r.map((x) => x[0]), F.truth(a, b));
  const n2 = F.calls.length, r2 = await K2.get("NQ", "1", a, b, F.fetch); assert.strictEqual(F.calls.length, n2); assert.deepStrictEqual(r2, r); // réparé
  // taille bornée
  const dir2 = tmp(), S = B.create({ dir: dir2, now: () => now, maxBytes: 60 * 1024 }), G = fakeTsx("1", () => now);
  for (let k = 0; k < 4; k++) { await S.get("NQ", "1", now - (40 - 9 * k) * 86400, now - (32 - 9 * k) * 86400, G.fetch); await S.idle(); }
  const st = await S.stats(); assert.ok(st.bytes <= 60 * 1024, JSON.stringify(st));
  const c0 = G.calls.length, rr = await S.get("NQ", "1", now - 40 * 86400, now - 32 * 86400, G.fetch); await S.idle();
  assert.ok(G.calls.length > c0, "fenêtre retirée du cache : relue"); assert.deepStrictEqual(rr.map((x) => x[0]), G.truth(now - 40 * 86400, now - 32 * 86400));
  // vider
  await S.clear(); assert.strictEqual((await S.stats()).bytes, 0);
  const c1 = G.calls.length; await S.get("NQ", "1", now - 40 * 86400, now - 32 * 86400, G.fetch); assert.strictEqual(G.calls.length, c1 + 1);
  // erreur de TopstepX : rien à la place
  await assert.rejects(() => K2.get("NQ", "1", now - 86400, now + 60, async () => { const e = new Error("HTTP 500"); e.code = "http"; throw e; }), /HTTP 500/);
  for (const d of [dir, dir2]) fs.rmSync(d, { recursive: true, force: true });
});

test("v1.171.0 : secondes (morceaux par jour) et journalier (par année) ; ticks jamais en cache", async () => {
  let now = T0; const dir = tmp(), K = B.create({ dir, now: () => now });
  const S = fakeTsx("1S", () => now), a = now - 5 * 3600;
  const r1 = await K.get("NQ", "1S", a, now + 120, S.fetch); await K.idle(); assert.deepStrictEqual(r1.map((x) => x[0]), S.truth(a, now + 120));
  now += 20; const r2 = await K.get("NQ", "1S", a, now + 120, S.fetch); assert.strictEqual(S.calls.length, 2); assert.ok(S.calls[1][0] >= B.finalUpTo("1S", now - 20)); assert.deepStrictEqual(r2.map((x) => x[0]), S.truth(a, now + 120));
  assert.ok(fs.readdirSync(path.join(dir, "v1", "NQ", "1S")).some((n) => n === "2026-12-16.bin"));
  const D = fakeTsx("1D", () => now), d1 = await K.get("NQ", "1D", 0, now + 60, D.fetch); await K.idle(); assert.ok(d1.length > 300);
  const d2 = await K.get("NQ", "1D", 0, now + 60, D.fetch); assert.strictEqual(D.calls.length, 2); assert.ok(D.calls[1][0] > now - 3 * 86400, "2 derniers jours seulement");
  assert.deepStrictEqual(d2.map((x) => x[0]), d1.map((x) => x[0]));
  assert.deepStrictEqual(fs.readdirSync(path.join(dir, "v1", "NQ", "1D")).filter((n) => n.endsWith(".bin")).sort(), ["2025.bin", "2026.bin"]);
  let tk = 0; await K.get("NQ", "100T", now - 3600, now, async () => { tk++; return []; }); await K.get("NQ", "100T", now - 3600, now, async () => { tk++; return []; }); assert.strictEqual(tk, 2);
  assert.ok(!fs.existsSync(path.join(dir, "v1", "NQ", "100T")));
  fs.rmSync(dir, { recursive: true, force: true });
});

test("v1.171.0 : bars.chart avec le cache = mêmes bougies qu'avant, une seule demande à TopstepX pour la fin", async () => {
  let now = T0; const dir = tmp(), calls = [];
  const fetchFn = async (url) => { const u = new URL(url), q = Object.fromEntries(u.searchParams); calls.push([+q.From, +q.To, +q.Countback]);
    const bars = []; for (let t = Math.floor(Math.min(+q.To, now) / 60) * 60; t >= Math.max(+q.From, DATA0); t -= 60) if (C.cmeOpen(t)) bars.push({ t: t * 1000, o: 1, h: 2, l: 0, c: 1 + (t % 7), v: 10 });
    return { ok: true, status: 200, json: async () => (bars.length ? { code: 0, bars } : { code: 1, bars: [] }) }; };
  const K = B.create({ dir, now: () => now }), plain = C.createFetcher({ fetchFn, now: () => now }), cached = C.createFetcher({ fetchFn, now: () => now, cache: K });
  const a = now - 6 * 86400, A = await plain.chart("tok", "NQ", "1", a, now + 60, 5000), X = await cached.chart("tok", "NQ", "1", a, now + 60, 5000);
  assert.deepStrictEqual(X, A); assert.strictEqual(A.length, 5000);
  await K.idle(); calls.length = 0; now += 60; // écriture du cache finie (en arrière-plan : plus lente sur la CI Windows)
  const A2 = await plain.chart("tok", "NQ", "1", a, now + 60, 5000); calls.length = 0;
  const X2 = await cached.chart("tok", "NQ", "1", a, now + 60, 5000);
  assert.deepStrictEqual(X2, A2); assert.strictEqual(calls.length, 1); assert.ok(calls[0][0] > now - 600, "fin seulement");
  fs.rmSync(dir, { recursive: true, force: true });
});

// v1.185.18 : jour, semaine, mois : TopstepX renvoie une bougie partielle quand la demande commence en cours de période (relevé le 21/12/2026 : semaine du
// 7 décembre en 4 bougies dans un cache : lundi + mercredi, jeudi, vendredi partiels) -> demande alignée sur le début de la période, une bougie par période.
const U = (s) => Date.parse(s) / 1000, WK = (d, o, h, l, c, v) => [U(d + "T06:00:00Z"), o, h, l, c, v]; // TopstepX : 00:00 Chicago = 06:00 UTC l'hiver
test("v1.185.18 : alignStart et periodKey (D, W, M ; intraday inchangé)", () => {
  assert.strictEqual(B.alignStart("1W", U("2026-12-09T19:00:00Z")), U("2026-12-07T04:00:00Z")); // mercredi -> dimanche 23:00 New York
  assert.strictEqual(B.alignStart("1M", U("2026-12-15T19:00:00Z")), U("2026-12-01T04:00:00Z")); // 15 décembre -> 30 novembre 23:00 New York
  assert.strictEqual(B.alignStart("1D", U("2026-12-09T19:00:00Z")), U("2026-12-09T04:00:00Z")); // en séance -> la veille 23:00 New York
  assert.strictEqual(B.alignStart("1W", U("2026-07-08T19:00:00Z")), U("2026-07-06T03:00:00Z")); // heure d'été
  assert.strictEqual(B.alignStart("5", 1797170882), 1797170882); assert.strictEqual(B.alignStart("1S", 1797170882), 1797170882);
  const k = (d) => B.periodKey("1W", U(d));
  assert.strictEqual(k("2026-12-07T06:00:00Z"), "2026-12-07"); assert.strictEqual(k("2026-12-09T06:00:00Z"), "2026-12-07"); assert.strictEqual(k("2026-12-11T06:00:00Z"), "2026-12-07");
  assert.strictEqual(k("2026-12-14T06:00:00Z"), "2026-12-14"); assert.strictEqual(k("2026-12-13T23:30:00Z"), "2026-12-14"); // dimanche 18:30 New York = séance du lundi
  assert.strictEqual(B.periodKey("1M", U("2026-12-21T06:00:00Z")), "2026-12"); assert.strictEqual(B.periodKey("5", U("2026-12-21T06:00:00Z")), null);
});
test("v1.185.18 : cache W avec des semaines partielles (avant) : une bougie par semaine, la complète ; demande depuis le lundi ; le disque est nettoyé", async () => {
  const dir = tmp(), d = path.join(dir, "v1", "NQ", "1W"), zlib = require("zlib"); fs.mkdirSync(d, { recursive: true });
  const old = [WK("2026-11-30", 27109.25, 28077.25, 27052.75, 27209.5, 3725900), WK("2026-12-07", 27209.5, 27404.5, 25922.75, 26633, 3488907),
    WK("2026-12-09", 26977.25, 27342.5, 25922.75, 26633, 2195511), WK("2026-12-10", 27299, 27342.5, 25922.75, 26633, 1468585), WK("2026-12-11", 26226.5, 26805.25, 25922.75, 26633, 681916)];
  fs.writeFileSync(path.join(d, "2026.bin"), zlib.deflateRawSync(Buffer.from(B.pack(old).buffer)));
  fs.writeFileSync(path.join(d, "meta.json"), JSON.stringify({ v: 1, ranges: [[DATA0, U("2026-12-13T14:08:02Z")]], files: ["2026"] }));
  const disk = () => { const raw = zlib.inflateRawSync(fs.readFileSync(path.join(d, "2026.bin"))), f = new Float64Array(raw.buffer, raw.byteOffset, raw.length / 8), o = []; for (let i = 0; i < f.length; i += 6) o.push(f[i + 5]); return o; };
  const NOW = U("2026-12-21T14:16:00Z"), calls = [], c = B.create({ dir, now: () => NOW }), wk = (L) => L.map((r) => [new Date(r[0] * 1000).toISOString().slice(0, 10), r[5]]);
  const fresh = [WK("2026-12-07", 27209.5, 27404.5, 25922.75, 26633, 3488907), WK("2026-12-14", 26633, 28120, 26520, 28126, 3300000), WK("2026-12-21", 28126, 28342.25, 27988.75, 28221.75, 900000)];
  const fetch = async (x, y) => { calls.push(x); return fresh.filter((r) => r[0] >= x && r[0] <= y); };
  const out = await c.get("NQ", "1W", DATA0, NOW, fetch); await c.idle();
  assert.deepStrictEqual(calls, [U("2026-12-07T04:00:00Z")], "demande depuis le dimanche 6 décembre 23:00 New York, pas en cours de semaine");
  assert.deepStrictEqual(wk(out), [["2026-11-30", 3725900], ["2026-12-07", 3488907], ["2026-12-14", 3300000], ["2026-12-21", 900000]]);
  assert.deepStrictEqual(disk(), [3725900, 3488907], "partielles retirées du fichier");
  // relance de l'app : réponse vide de TopstepX pour la fin, la semaine du 7 décembre reste lue sur le disque
  const again = await B.create({ dir, now: () => NOW }).get("NQ", "1W", DATA0, NOW, async () => []);
  assert.deepStrictEqual(wk(again), [["2026-11-30", 3725900], ["2026-12-07", 3488907]]);
});
test("v1.185.18 : partielles d'un ancien cache ignorées à la lecture, même sans réécriture du fichier", async () => {
  const dir = tmp(), d = path.join(dir, "v1", "NQ", "1W"), zlib = require("zlib"); fs.mkdirSync(d, { recursive: true });
  const old = [WK("2026-11-30", 1, 2, 0, 1, 3725900), WK("2026-12-07", 1, 2, 0, 1, 3488907), WK("2026-12-09", 1, 2, 0, 1, 2195511), WK("2026-12-10", 1, 2, 0, 1, 1468585), WK("2026-12-11", 1, 2, 0, 1, 681916)];
  fs.writeFileSync(path.join(d, "2026.bin"), zlib.deflateRawSync(Buffer.from(B.pack(old).buffer)));
  fs.writeFileSync(path.join(d, "meta.json"), JSON.stringify({ v: 1, ranges: [[DATA0, U("2026-12-13T14:08:02Z")]], files: ["2026"] }));
  const NOW = U("2026-12-21T14:16:00Z"), out = await B.create({ dir, now: () => NOW }).get("NQ", "1W", U("2026-11-20T00:00:00Z"), U("2026-12-13T00:00:00Z"), async () => []);
  assert.deepStrictEqual(out.map((r) => r[5]), [3725900, 3488907]);
});
test("v1.185.18 : intraday : pas d'alignement ni de tri par période", async () => {
  const dir = tmp(), clk = () => T0, f = fakeTsx("5", clk), c = B.create({ dir, now: clk });
  const a = T0 - 3 * 3600, out = await c.get("NQ", "5", a, T0, f.fetch); await c.idle();
  assert.strictEqual(f.calls[0][0], a, "demande intraday telle quelle");
  assert.ok(out.length >= 170 && out.every((r, i) => i === 0 || r[0] - out[i - 1][0] === 60), "toutes les bougies 1 min, aucune regroupée");
});
