// node --test : contrats TopstepX (un contrat à la fois, bascule au rollover, repli sur le produit en continu)
const test = require("node:test");
const assert = require("node:assert");
const C = require("./contracts");

const ny = (s) => { // « AAAA-MM-JJ HH:MM » heure de New York -> secondes UTC
  const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/.exec(s); return C.nyUtc(+m[1], +m[2] - 1, +m[3], +m[4]) + +m[5] * 60;
};

test("nyUtc : heure d'hiver (UTC-5) et d'été (UTC-4)", () => {
  assert.strictEqual(C.nyUtc(2026, 11, 9, 18), Date.parse("2026-12-09T23:00:00Z") / 1000);
  assert.strictEqual(C.nyUtc(2026, 8, 9, 18), Date.parse("2026-09-09T22:00:00Z") / 1000);
});

test("contractAt (indices) : ESZ26 jusqu'au dimanche 13 décembre 18:00 New York (roll du CME le lundi 14), puis ESH27", () => {
  assert.strictEqual(C.contractAt("idx", ny("2026-12-09 18:00")).code, "Z26"); // l'ancienne règle (jeudi 8 jours avant) basculait ici, 4 jours trop tôt
  assert.strictEqual(C.contractAt("idx", ny("2026-12-10 06:14")).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-13 17:59")).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-13 18:00")).code, "H27"); // séance du lundi 14 = jour de roll du CME
  const z = C.contractAt("idx", ny("2026-11-02 10:00"));
  assert.strictEqual(z.code, "Z26");
  assert.strictEqual(z.start, ny("2026-09-13 18:00")); // 3e vendredi de septembre = 18, roll le lundi 14
  assert.strictEqual(z.end, ny("2026-12-13 18:00"));
  assert.strictEqual(C.contractAt("idx", ny("2027-03-14 18:00")).code, "M27"); // 3e vendredi de mars 2027 = 19, roll le lundi 15
  assert.strictEqual(C.contractAt("idx", ny("2027-03-14 17:00")).code, "H27");
  // dates du tableau du CME (Customary Roll Dates, U.S. Indexes) : roll = lundi de la semaine d'échéance
  for (const [y, m, d] of [[2026, 6, 15], [2026, 9, 14], [2027, 6, 14], [2027, 9, 13], [2027, 12, 13], [2028, 3, 13], [2028, 12, 11]]) {
    const r = C.nyUtc(y, m - 1, d - 1, 18); assert.strictEqual(C.contractAt("idx", r - 60).end, r, `${y}-${m}-${d}`); }
});

test("contractAt (Nikkei, devises) : NKD le lundi avant le 2e vendredi ; devises : règle d'avant (jeudi 8 jours avant le 3e vendredi)", () => {
  assert.strictEqual(C.contractAt("nk", ny("2026-12-06 17:59")).code, "Z26"); assert.strictEqual(C.contractAt("nk", ny("2026-12-06 18:00")).code, "H27"); // CME : 7 déc.
  assert.strictEqual(C.contractAt("fx", ny("2026-12-09 17:59")).code, "Z26"); assert.strictEqual(C.contractAt("fx", ny("2026-12-09 18:00")).code, "H27");
  assert.strictEqual(C.CAL.NQ, "idx"); assert.strictEqual(C.CAL.NKD, "nk"); assert.strictEqual(C.CAL["6E"], "fx");
});

test("ouvertures de séance : 18:00 New York du dimanche au jeudi", () => {
  assert.strictEqual(C.lastOpen(ny("2026-12-12 12:00")), ny("2026-12-10 18:00")); // samedi -> jeudi soir
  assert.strictEqual(C.nextOpen(ny("2026-12-11 12:00")), ny("2026-12-13 18:00")); // vendredi -> dimanche soir
  assert.strictEqual(C.nextOpen(ny("2026-12-14 18:00")), ny("2026-12-15 18:00")); // strictement après
  assert.strictEqual(C.lastOpen(ny("2026-12-14 18:00")), ny("2026-12-14 18:00"));
});

test("v1.157.0 : bascule réelle de TopstepX (liste des contrats) avant le calendrier", () => {
  // TopstepX encore sur Z26 le lundi 14 à 10:00, après la date du CME : Z26 jusqu'à la prochaine ouverture au moins
  const ov = { code: "Z26", at: ny("2026-12-14 10:00"), n: 1, sw: null };
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 10:00"), ov).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 17:59"), ov).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 18:00"), ov).code, "H27"); // pas relue depuis : basculée au plus tôt à l'ouverture suivante
  assert.strictEqual(C.contractAt("idx", ny("2026-12-10 06:14"), ov).start, ny("2026-09-13 18:00")); // l'entrée dans Z26 reste celle du calendrier
  // bascule vue par l'app : Z26 lu lundi 12:00, H27 lu lundi 19:00 -> bascule à l'ouverture de lundi 18:00
  let tr = C.trackActive(null, { active: { NQ: "Z26" }, n: { NQ: 1 } }, ny("2026-12-14 12:00"));
  tr = C.trackActive(tr, { active: { NQ: "H27" }, n: { NQ: 1 } }, ny("2026-12-14 19:00"));
  assert.deepStrictEqual(tr.NQ.sw, { from: "Z26", to: "H27", t: ny("2026-12-14 18:00") });
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 17:59"), tr.NQ).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 18:00"), tr.NQ).code, "H27");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 17:59"), tr.NQ).end, ny("2026-12-14 18:00"));
  tr = C.trackActive(tr, { active: { NQ: "H27" }, n: { NQ: 1 } }, ny("2026-12-15 09:00")); assert.deepStrictEqual(tr.NQ.sw, { from: "Z26", to: "H27", t: ny("2026-12-14 18:00") }); // gardée
  // v1.168.0 : liste de TopstepX passée sur H27 avant le calendrier (vu jeudi 12:00 sur Z26, vendredi 10:00 sur H27) : leur graphique, lui, reste sur Z26
  // jusqu'à la date du CME (relevé le 15/12/2026) -> plus de bascule anticipée (avant : le jeudi 18:00, bougies de H27 à +285 pts les jeudi et vendredi)
  let t2 = C.trackActive({}, { active: { ES: "Z26" }, n: { ES: 1 } }, ny("2026-12-10 12:00"));
  t2 = C.trackActive(t2, { active: { ES: "H27" }, n: { ES: 1 } }, ny("2026-12-11 10:00"));
  assert.strictEqual(C.contractAt("idx", ny("2026-12-10 18:00"), t2.ES).code, "Z26"); assert.strictEqual(C.contractAt("idx", ny("2026-12-13 17:59"), t2.ES).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-13 18:00"), t2.ES).code, "H27");
  // l'app fermée du mercredi au lundi : bascule datée au mercredi 18:00 par trackActive -> ramenée à la date du CME
  let t3 = C.trackActive({}, { active: { NQ: "Z26" }, n: { NQ: 1 } }, ny("2026-12-09 10:00")); t3 = C.trackActive(t3, { active: { NQ: "H27" }, n: { NQ: 1 } }, ny("2026-12-14 08:00"));
  assert.strictEqual(t3.NQ.sw.t, ny("2026-12-09 18:00")); assert.strictEqual(C.contractAt("idx", ny("2026-12-11 16:45"), t3.NQ).code, "Z26"); assert.strictEqual(C.contractAt("idx", ny("2026-12-13 18:00"), t3.NQ).code, "H27");
  // jamais vu l'ancien : le calendrier
  assert.strictEqual(C.contractAt("idx", ny("2026-12-11 09:00"), { code: "H27", at: ny("2026-12-11 10:00"), n: 1 }).code, "Z26");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-15 09:00"), { code: "H27", at: ny("2026-12-15 10:00"), n: 1 }).start, ny("2026-12-13 18:00"));
  // liste ambiguë (deux contrats actifs) ou incohérente : calendrier
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 10:00"), { code: "Z26", at: ny("2026-12-14 10:00"), n: 2 }).code, "H27");
  assert.strictEqual(C.contractAt("idx", ny("2026-12-14 10:00"), { code: "U26", at: ny("2026-12-14 10:00"), n: 1 }).code, "H27");
  assert.strictEqual(C.trackActive({ NQ: { code: "Z26", at: 1, n: 1 } }, { active: { NQ: "H27" }, n: { NQ: 2 } }, ny("2026-12-14 19:00")).NQ.sw, null);
});

test("contractAt (taux) : bascule 7 jours avant le mois du contrat", () => {
  assert.strictEqual(C.contractAt("tsy", ny("2026-11-23 17:00")).code, "Z26");
  assert.strictEqual(C.contractAt("tsy", ny("2026-11-23 18:00")).code, "H27"); // séance du 24 novembre
  assert.strictEqual(C.contractAt("tsy", ny("2026-12-09 10:00")).code, "H27");
});

test("rootOf : nom du produit ou du contrat", () => {
  assert.strictEqual(C.rootOf("/ES", "ESZ26"), "ES");
  assert.strictEqual(C.rootOf("", "MNQZ6"), "MNQ");
  assert.strictEqual(C.rootOf(null, "6EZ26"), "6E");
  assert.strictEqual(C.rootOf(undefined, "M2KH27"), "M2K");
  assert.strictEqual(C.rootOf("F.US.GCE", "GCG27"), "GC");
  assert.strictEqual(C.rootOf("", "?"), null);
});

test("parseList : codes des produits et contrat actif, forme tolérée", () => {
  const L = C.parseList({ contracts: [
    { contractId: "CON.F.US.EP.Z26", contractName: "ESZ26", productName: "/ES", active: true },
    { contractId: "CON.F.US.EP.H27", contractName: "ESH27", productName: "/ES", active: true },
    { contractId: "CON.F.US.GCE.G27", contractName: "GCG27", productName: "/GC", active: true },
    { contractId: "CON.F.US.CLE.F27", contractName: "CLF27", productName: "/CL", active: false },
    { id: "CON.F.US.MGC.G27", name: "MGCG27", isActive: true },
    { contractId: "pas un contrat", productName: "/XX", active: true },
  ] });
  assert.deepStrictEqual(L.codes, { ES: "EP", GC: "GCE", CL: "CLE", MGC: "MGC" });
  assert.deepStrictEqual(L.active, { ES: "Z26", GC: "G27", MGC: "G27" }); // deux contrats actifs : le plus proche de l'échéance
  assert.deepStrictEqual(L.n, { ES: 2, GC: 1, MGC: 1 }); // v1.157.0 : deux contrats actifs = bascule de TopstepX non suivie (calendrier)
  assert.deepStrictEqual(C.parseList(null), { codes: {}, active: {}, n: {} });
  assert.deepStrictEqual(C.parseList([{ contractId: "CON.F.US.ENQ.Z26", productName: "/NQ", active: true }]).active, { NQ: "Z26" });
});

test("plan : ES sur une semaine = un seul contrat", () => {
  const now = ny("2026-12-09 07:46");
  assert.deepStrictEqual(C.plan("ES", ny("2026-12-02 18:00"), now, now), [{ sym: "CON.F.US.EP.Z26", from: ny("2026-12-02 18:00"), to: now, contract: "ESZ26" }]);
});

test("plan : à cheval sur le rollover = deux contrats, sans recouvrement", () => {
  const now = ny("2026-12-15 12:00"), a = ny("2026-12-10 18:00"), r = ny("2026-12-13 18:00");
  assert.deepStrictEqual(C.plan("NQ", a, now, now).map((s) => [s.sym, s.from, s.to]), [["CON.F.US.ENQ.Z26", a, r - 1], ["CON.F.US.ENQ.H27", r, now]]);
});

test("v1.157.0 : plan suit le contrat actif de TopstepX (encore Z26 après la date du CME, puis bascule vue à l'ouverture de lundi)", () => {
  const a = ny("2026-12-10 18:00"), mon = ny("2026-12-14 10:00");
  const still = { codes: { NQ: "ENQ" }, active: { NQ: "Z26" }, n: { NQ: 1 } };
  assert.deepStrictEqual(C.plan("NQ", a, mon, mon, still).map((s) => [s.sym, s.from, s.to]), [["CON.F.US.ENQ.Z26", a, mon]]); // pas de H27 tant que TopstepX est sur Z26
  let tr = C.trackActive(null, still, ny("2026-12-14 12:00")); tr = C.trackActive(tr, { active: { NQ: "H27" }, n: { NQ: 1 } }, ny("2026-12-14 19:00"));
  const now = ny("2026-12-15 09:00"), sw = ny("2026-12-14 18:00");
  assert.deepStrictEqual(C.plan("NQ", a, now, now, { codes: { NQ: "ENQ" }, active: { NQ: "H27" }, n: { NQ: 1 }, track: tr }).map((s) => [s.sym, s.from, s.to]),
    [["CON.F.US.ENQ.Z26", a, sw - 1], ["CON.F.US.ENQ.H27", sw, now]]);
  const two = { codes: { NQ: "ENQ" }, active: { NQ: "Z26" }, n: { NQ: 2 } }; // liste ambiguë : calendrier
  assert.deepStrictEqual(C.plan("NQ", a, mon, mon, two).map((s) => s.sym), ["CON.F.US.ENQ.Z26", "CON.F.US.ENQ.H27"]);
});

test("plan : au-delà d'un an, le produit en continu", () => {
  const now = ny("2026-12-09 12:00"), from = now - 500 * 86400, P = C.plan("MES", from, now, now);
  assert.strictEqual(P[0].sym, "/MES"); assert.strictEqual(P[0].from, from); assert.strictEqual(P[0].to, now - C.YEAR_BACK - 1);
  assert.ok(P.slice(1).every((s) => /^CON\.F\.US\.MES\.[HMUZ]\d\d$/.test(s.sym)));
  for (let i = 1; i < P.length; i++) assert.strictEqual(P[i].from, P[i - 1].to + 1); // périodes jointives
  assert.strictEqual(P[P.length - 1].to, now);
});

test("plan : produit sans calendrier = contrat actif de TopstepX sur 7 jours, continu avant", () => {
  const now = ny("2026-12-09 12:00"), from = now - 30 * 86400;
  assert.deepStrictEqual(C.plan("GC", from, now, now), [{ sym: "/GC", from, to: now, contract: null }]); // sans la liste : comme avant
  const P = C.plan("GC", from, now, now, { codes: { GC: "GCE" }, active: { GC: "G27" } });
  assert.deepStrictEqual(P.map((s) => [s.sym, s.from, s.to]), [["/GC", from, now - C.RECENT - 1], ["CON.F.US.GCE.G27", now - C.RECENT, now]]);
  assert.deepStrictEqual(C.plan("YM", from, now, now).map((s) => s.sym), ["/YM"]); // code inconnu sans la liste
  assert.strictEqual(C.plan("YM", from, now, now, { codes: { YM: "YM" } }).pop().sym, "CON.F.US.YM.Z26"); // code appris : calendrier des indices
});

test("udfBars : no_data = vide, error = erreur", () => {
  assert.deepStrictEqual(C.udfBars({ s: "no_data", nextTime: 1 }), []);
  assert.throws(() => C.udfBars({ s: "error", errmsg: "unknown symbol" }), /unknown symbol/);
  assert.deepStrictEqual(C.udfBars({ s: "error" }, false), []); // produit en continu : comme avant, aucune bougie
  assert.deepStrictEqual(C.udfBars({ s: "ok", t: [120, 60], o: [2, 1], h: [3, 2], l: [1, 0], c: [2, 1], v: [5, 4] }), [[60, 1, 2, 0, 1, 4], [120, 2, 3, 1, 2, 5]]);
});

// faux chartapi : réponses par symbole, et journal des demandes
function fakeApi(handler) {
  const calls = [];
  const fetchFn = async (url) => {
    const u = new URL(url), q = Object.fromEntries(u.searchParams), sym = q.Symbol;
    calls.push(sym); const r = handler(sym, +q.From, +q.To, +q.Countback);
    if (typeof r === "number") return { ok: false, status: r, json: async () => ({}) };
    const t = r.map((b) => b[0]); return { ok: true, status: 200, json: async () => (t.length ? { s: "ok", t, o: r.map((b) => b[1]), h: r.map((b) => b[1] + 1), l: r.map((b) => b[1] - 1), c: r.map((b) => b[1]), v: r.map(() => 1) } : { s: "no_data" }) };
  };
  return { fetchFn, calls };
}
const series = (from, to, px) => { const out = []; for (let t = Math.ceil(from / 60) * 60; t <= to; t += 60) out.push([t, px]); return out; };

test("createFetcher : ES pendant le rollover = bougies de ESZ26 seulement (plus de bougies de mars mêlées)", async () => {
  const now = ny("2026-12-09 07:46"), from = ny("2026-12-08 17:00");
  const api = fakeApi((sym, a, b) => sym === "CON.F.US.EP.Z26" ? series(a, b, 7230) : sym === "/ES" ? series(a, b, 7230).map((x, i) => (i % 7 === 3 ? [x[0], 7297] : x)) : []);
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  const B = await bars("tok", "ES", "1", from, now, 5000);
  assert.deepStrictEqual(api.calls, ["CON.F.US.EP.Z26"]);
  assert.ok(B.length > 800 && B.every((x) => x[4] === 7230));
  assert.ok(B[0][0] >= from && B[B.length - 1][0] <= now);
});

test("createFetcher : deux contrats autour de la bascule, les plus récentes d'abord dans la limite demandée", async () => {
  const now = ny("2026-12-14 10:00"), r = ny("2026-12-13 18:00"), from = ny("2026-12-11 12:00");
  const api = fakeApi((sym, a, b) => sym === "CON.F.US.EP.Z26" ? series(a, b, 7230) : sym === "CON.F.US.EP.H27" ? series(a, b, 7297) : 500);
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  const all = await bars("tok", "ES", "1", from, now, 25000);
  assert.deepStrictEqual(api.calls, ["CON.F.US.EP.H27", "CON.F.US.EP.Z26"]);
  assert.ok(all.filter((x) => x[0] < r).every((x) => x[4] === 7230) && all.filter((x) => x[0] >= r).every((x) => x[4] === 7297));
  for (let i = 1; i < all.length; i++) assert.ok(all[i][0] > all[i - 1][0]);
  const few = await bars("tok", "ES", "1", from, now, 100); // limite : seulement les 100 dernières, prises dans H27
  assert.strictEqual(few.length, 100); assert.ok(few.every((x) => x[4] === 7297));
});

test("createFetcher : contrat refusé par TopstepX = produit en continu, puis plus redemandé", async () => {
  const now = ny("2026-12-09 07:46"), from = now - 3600;
  const api = fakeApi((sym, a, b) => sym.startsWith("CON.") ? 400 : series(a, b, 7230));
  const logs = [], bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now, log: (m) => logs.push(m) });
  assert.strictEqual((await bars("tok", "ES", "1", from, now, 500)).length, 61); // de 06:46 à 07:46 compris
  assert.strictEqual((await bars("tok", "ES", "1", from, now, 500)).length, 61);
  assert.deepStrictEqual(api.calls, ["CON.F.US.EP.Z26", "/ES", "/ES"]);
  assert.match(logs[0], /refusé/);
});

test("createFetcher : contrat vide jamais servi = vérifié avec le continu ; contrat déjà servi et vide = pas de bougie", async () => {
  const now = ny("2026-12-09 07:46");
  let empty = true;
  const api = fakeApi((sym, a, b) => sym === "CON.F.US.ENQ.Z26" ? (empty ? [] : series(a, b, 26700)) : series(a, b, 26690));
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  assert.ok((await bars("tok", "NQ", "1", now - 600, now, 50)).every((x) => x[4] === 26690)); // jamais servi : continu
  assert.deepStrictEqual(api.calls, ["CON.F.US.ENQ.Z26", "/NQ"]);
  // un autre contrat déjà servi puis vide (minute sans échange) : on ne retombe pas sur le continu
  const api2 = fakeApi((sym, a, b) => (sym === "CON.F.US.MNQ.Z26" && !empty ? series(a, b, 26700) : sym === "CON.F.US.MNQ.Z26" ? [] : series(a, b, 26690)));
  const bars2 = C.createFetcher({ fetchFn: api2.fetchFn, now: () => now });
  empty = false; await bars2("tok", "MNQ", "1", now - 600, now, 50);
  empty = true; assert.deepStrictEqual(await bars2("tok", "MNQ", "1", now - 60, now, 5), []);
  assert.deepStrictEqual(api2.calls, ["CON.F.US.MNQ.Z26", "CON.F.US.MNQ.Z26"]);
});

test("createFetcher : connexion expirée = erreur login (pas de repli)", async () => {
  const now = ny("2026-12-09 07:46"), api = fakeApi(() => 401), bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  await assert.rejects(bars("tok", "ES", "1", now - 600, now, 50), (e) => e.code === "login");
});

test("createFetcher : liste de TopstepX = codes appris et contrat actif (or)", async () => {
  const now = ny("2026-12-09 12:00");
  const api = fakeApi((sym, a, b) => sym === "CON.F.US.GCE.G27" ? series(a, b, 4200) : series(a, b, 4100));
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now, list: async () => ({ codes: { GC: "GCE" }, active: { GC: "G27" } }) });
  const B = await bars("tok", "GC", "1", now - 3600, now, 1000);
  assert.deepStrictEqual(api.calls, ["CON.F.US.GCE.G27"]); assert.ok(B.every((x) => x[4] === 4200));
});

test("createListCache : liste lente = pas d'attente au-delà de waitMs, réponse gardée pour la suite ; échec = nouvel essai plus tard", async () => {
  let now = 0, calls = 0, release;
  const slow = new Promise((r) => (release = r));
  const fetchFn = async () => { calls++; await slow; return { ok: true, json: async () => [{ contractId: "CON.F.US.GCE.G27", productName: "/GC", active: true }] }; };
  const list = C.createListCache({ fetchFn, waitMs: 20, clock: () => now });
  const t0 = Date.now(); assert.strictEqual(await list("tok"), null); assert.ok(Date.now() - t0 < 500); // la liste n'est pas arrivée : on continue sans
  assert.strictEqual(await list("tok"), null); assert.strictEqual(calls, 1); // une seule demande en cours
  release(); await new Promise((r) => setTimeout(r, 10));
  const got = await list("tok"); assert.deepStrictEqual([got.codes, got.active, got.n], [{ GC: "GCE" }, { GC: "G27" }, { GC: 1 }]);
  assert.deepStrictEqual(got.track.GC, { code: "G27", at: 0, n: 1, sw: null }); // v1.157.0 : suivi du contrat actif
  now += 3600e3; await list("tok"); assert.strictEqual(calls, 1); // gardée 2 h
  const bad = C.createListCache({ fetchFn: async () => { calls++; throw new Error("réseau"); }, waitMs: 20, clock: () => now });
  assert.strictEqual(await bad("tok"), null); const c0 = calls;
  await bad("tok"); assert.strictEqual(calls, c0); // pas de nouvel essai tout de suite
  now += 600e3; await bad("tok"); assert.strictEqual(calls, c0 + 1); // 10 min après un échec
});

test("ticks (100T) : nombre demandé non borné par la durée de la fenêtre, plusieurs bougies par seconde gardées dans l'ordre de TopstepX", async () => {
  assert.strictEqual(C.resSec("100T"), 0); assert.strictEqual(C.resSec("5"), 300); assert.strictEqual(C.resSec("1S"), 1);
  const now = ny("2026-12-09 07:46"), from = now - 60, cnts = [];
  const api = fakeApi((sym, a, b, n) => { cnts.push(n); const out = []; for (let t = a; t <= b && out.length < n; t++) for (let k = 0; k < 3; k++) out.push([t, 26700 + k]); return out; });
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  const all = await bars("tok", "NQ", "100T", from, now, 5000);
  assert.deepStrictEqual(api.calls, ["CON.F.US.ENQ.Z26"]);
  assert.deepStrictEqual(cnts, [5000]); // pas 65 (= durée de la fenêtre en secondes)
  assert.strictEqual(all.length, 61 * 3);
  assert.deepStrictEqual(all.slice(0, 6).map((b) => b[1]), [26700, 26701, 26702, 26700, 26701, 26702]);
});

test("udfBars en ticks : heure précise tickTime (ms) gardée si plausible, ignorée sinon ou hors ticks", () => {
  const t0 = 1765300000, j = { s: "ok", t: [t0, t0, t0 + 1], tickTime: [t0 * 1000 + 250, t0 * 1000 + 900, t0 * 1000 + 1100], o: [1, 2, 3], h: [1, 2, 3], l: [1, 2, 3], c: [1, 2, 3], v: [1, 1, 1] };
  assert.deepStrictEqual(C.udfBars(j, true, true).map((b) => b[0]), [t0 + 0.25, t0 + 0.9, t0 + 1.1]);
  assert.deepStrictEqual(C.udfBars(j, true, false).map((b) => b[0]), [t0, t0, t0 + 1]); // bougies en temps : jamais
  assert.deepStrictEqual(C.udfBars({ ...j, tickTime: [0, 1, 2] }, true, true).map((b) => b[0]), [t0, t0, t0 + 1]); // pas une heure : ignorée
});

test("status : ce que TopstepX a servi pour chaque contrat (contrat, ou produit en continu et pourquoi)", async () => {
  const now = ny("2026-12-09 07:46"), from = now - 3600;
  let refuse = true;
  const api = fakeApi((sym, a, b) => sym.startsWith("CON.") ? (refuse ? 400 : series(a, b, 7230)) : series(a, b, 7290));
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  await bars("tok", "ES", "1", from, now, 500);
  assert.deepStrictEqual(bars.status("es").map((x) => [x.c, x.sym, x.ok, x.why]), [["ESZ26", "CON.F.US.EP.Z26", false, "HTTP 400"]]);
  const b2 = C.createFetcher({ fetchFn: fakeApi((sym, a, b) => series(a, b, sym.startsWith("CON.") ? 7230 : 7290)).fetchFn, now: () => now });
  assert.ok((await b2("tok", "ES", "1", from, now, 500)).every((x) => x[4] === 7230));
  assert.deepStrictEqual(b2.status("ES").map((x) => [x.c, x.ok, x.why]), [["ESZ26", true, null]]);
  assert.deepStrictEqual(b2.status("NQ"), []);
});

test("force : un contrat précis sur toute la plage (écart au rollover), sans repli", async () => {
  const now = ny("2026-12-09 19:00"), r = ny("2026-12-09 18:00");
  const api = fakeApi((sym, a, b) => sym === "CON.F.US.ENQ.Z26" ? series(a, b, 26600) : sym === "CON.F.US.ENQ.H27" ? series(a, b, 26785) : 500);
  const bars = C.createFetcher({ fetchFn: api.fetchFn, now: () => now });
  const z = await bars("tok", "NQ", "1", r - 3 * 3600, r - 3600, 500, "Z26"), h = await bars("tok", "NQ", "1", r - 3 * 3600, r - 3600, 500, "H27");
  assert.deepStrictEqual(api.calls, ["CON.F.US.ENQ.Z26", "CON.F.US.ENQ.H27"]); // le calendrier aurait pris Z26 pour les deux
  assert.strictEqual(z.length, 121); assert.ok(z.every((x) => x[4] === 26600) && h.every((x) => x[4] === 26785));
  const refused = C.createFetcher({ fetchFn: fakeApi(() => 400).fetchFn, now: () => now });
  await assert.rejects(() => refused("tok", "NQ", "1", r - 3600, r, 50, "H27"), /HTTP 400/); // pas de repli sur /NQ
  await assert.rejects(() => bars("tok", "NQ", "1", r - 3600, r, 50, "Q2"), /contrat inconnu/);
});

test("v1.157.0 : createListCache relue à chaque nouvelle séance, suivi gardé dans le fichier (store) d'un lancement à l'autre", async () => {
  let now = ny("2026-12-14 12:00") * 1000, code = "Z26", calls = 0, saved = null;
  const fetchFn = async () => { calls++; return { ok: true, json: async () => [{ contractId: `CON.F.US.ENQ.${code}`, productName: "/NQ", active: true }] }; };
  const store = { get: () => saved, set: (o) => { saved = JSON.parse(JSON.stringify(o)); } };
  const list = C.createListCache({ fetchFn, waitMs: 50, clock: () => now, store });
  await list("tok"); await new Promise((r) => setTimeout(r, 5)); assert.strictEqual((await list("tok")).track.NQ.code, "Z26"); assert.strictEqual(calls, 1);
  now = ny("2026-12-14 13:30") * 1000; await list("tok"); assert.strictEqual(calls, 1); // même séance, moins de 2 h
  code = "H27"; now = ny("2026-12-14 18:01") * 1000; await list("tok"); await new Promise((r) => setTimeout(r, 5)); // nouvelle séance : relue tout de suite
  const d = await list("tok"); assert.strictEqual(calls, 2); assert.deepStrictEqual(d.track.NQ.sw, { from: "Z26", to: "H27", t: ny("2026-12-14 18:00") });
  assert.deepStrictEqual(saved.NQ.sw, d.track.NQ.sw); // écrit dans le fichier
  const again = C.createListCache({ fetchFn, waitMs: 50, clock: () => now, store }); await again("tok"); await new Promise((r) => setTimeout(r, 5));
  assert.deepStrictEqual((await again("tok")).track.NQ.sw, { from: "Z26", to: "H27", t: ny("2026-12-14 18:00") }); // relancée : bascule retrouvée
});

test("v1.160.0 : deMix sépare deux contrats mêlés minute par minute dans le produit en continu", () => {
  const t0 = Date.UTC(2026, 11, 11, 15, 0) / 1000, rows = [];
  for (let i = 0; i < 120; i++) { const z = 7100 + Math.sin(i / 7) * 4, h = z + 60, isH = (i % 5 === 1 || i % 5 === 3), p = isH ? h : z; // ~40 % des minutes viennent de H27
    rows.push([t0 + i * 60, p, p + 1, p - 1, p + 0.25, isH ? 20 : 100]); }
  const out = C.deMix(rows);
  assert.ok(out.length >= 70 && out.length <= 72, "garde la série Z26 (" + out.length + ")"); assert.ok(out.every((b) => b[1] < 7130));
  // un vrai saut (news) qui ne revient pas : rien n'est retiré
  const jump = []; for (let i = 0; i < 100; i++) { const p = i < 50 ? 7100 + (i % 3) : 7160 + (i % 3); jump.push([t0 + i * 60, p, p + 1, p - 1, p, 50]); }
  assert.strictEqual(C.deMix(jump).length, 100);
  // marché calme normal : intact
  const calm = []; for (let i = 0; i < 300; i++) { const p = 25000 + Math.sin(i / 10) * 40; calm.push([t0 + i * 60, p, p + 5, p - 5, p + 2, 10]); }
  assert.strictEqual(C.deMix(calm).length, 300);
});
test("v1.165.0 : deMix garde le contrat voulu d'après son niveau de prix (même choix sur toute la séance et sur les 4 dernières heures)", () => {
  const t0 = Date.UTC(2026, 11, 14, 11, 0) / 1000, rows = [];
  for (let i = 0; i < 240; i++) { const z = 26380 + Math.sin(i / 9) * 6, h = z + 270, isH = i % 3 !== 0, p = isH ? h : z; // H27 de plus en plus échangé
    rows.push([t0 + i * 60, p, p + 1, p - 1, p + 0.25, isH ? (i < 120 ? 5 : 80) : 60]); }
  const hi = C.deMix(rows, { want: "hi" }), lo = C.deMix(rows, { want: "lo" }), last = C.deMix(rows.slice(-60), { want: "hi" });
  assert.ok(hi.length > 150 && hi.every((b) => b[1] > 26600), "série H27 (" + hi.length + ")");
  assert.ok(lo.length > 70 && lo.every((b) => b[1] < 26400), "série Z26 (" + lo.length + ")");
  assert.ok(last.every((b) => b[1] > 26600), "4 dernières heures : même série");
  const vol = C.deMix(rows); assert.ok(vol.length > 0); // sans want : la plus échangée, comme avant
});

test("v1.168.0 : v2Bars = la série du graphique de TopstepX (la plus ancienne d'abord, doublons et bougies hors séance retirés)", () => {
  const ms = (s) => ny(s) * 1000, b = (s, c, v) => ({ t: ms(s), o: c, h: c + 1, l: c - 1, c, v, tv: v });
  const j = { code: 0, bars: [b("2026-12-13 18:00", 26749.25, 1513), b("2026-12-12 06:45", 26633, 6), b("2026-12-11 17:15", 26633, 2), b("2026-12-11 16:45", 26633, 1515), b("2026-12-11 16:45", 26845, 3), b("2026-12-11 16:30", 26626.5, 1662)] };
  const B = C.v2Bars(j, "15");
  assert.deepStrictEqual(B.map((x) => [x[0], x[4], x[5]]), [[ny("2026-12-11 16:30"), 26626.5, 1662], [ny("2026-12-11 16:45"), 26633, 1515], [ny("2026-12-13 18:00"), 26749.25, 1513]]);
  const D = C.v2Bars({ code: 0, bars: [b("2025-10-27 01:00", 27338.5, 421302), b("2025-10-27 01:00", 26845, 3), b("2025-10-24 01:00", 26845, 459114)] }, "1D");
  assert.deepStrictEqual(D.map((x) => [x[4], x[5]]), [[26845, 459114], [27338.5, 421302]]); // journalier : doublon retiré, rien d'autre
  assert.throws(() => C.v2Bars({ code: 3, errorMessage: "bad symbol" }, "1"), /History v2 : bad symbol/);
  const T = C.v2Bars({ code: 0, bars: [{ t: ms("2026-12-15 10:00"), tickTime: ms("2026-12-15 10:00") + 400, o: 1, h: 1, l: 1, c: 2, v: 100 }, { t: ms("2026-12-15 10:00"), tickTime: ms("2026-12-15 10:00") + 100, o: 1, h: 1, l: 1, c: 1, v: 100 }] }, "100T");
  assert.deepStrictEqual(T.map((x) => x[4]), [1, 2]); assert.ok(Math.abs(T[0][0] - (ny("2026-12-15 10:00") + 0.1)) < 1e-6); // ticks : heure de la 1re transaction, ordre gardé
});
test("v1.170.1 : History v2 code 1 = rien sur cette période (pas une erreur) ; résolution non servie (bougies d'1 minute) refusée", () => {
  // relevé le 16/12/2026 : du 01/01/1970 au 09/03/1972 en 1D -> { code: 1, bars: [] } ; 45 min -> bougies d'1 minute, code 0
  assert.deepStrictEqual(C.v2Bars({ code: 1, bars: [] }, "1D"), []);
  assert.deepStrictEqual(C.v2Bars({ code: 1 }, "1W"), []);
  assert.throws(() => C.v2Bars({ code: 1, errorMessage: "x", bars: [{ t: 1, o: 1, h: 1, l: 1, c: 1, v: 1 }] }, "1"), /History v2 : x/); // code 1 avec des bougies : erreur, comme avant
  const t0 = ny("2026-12-15 09:00") * 1000, one = (k) => ({ t: t0 + k * 60000, o: 1, h: 2, l: 0, c: 1, v: 10 }), M = Array.from({ length: 120 }, (_, k) => one(k));
  assert.throws(() => C.v2Bars({ code: 0, bars: M }, "45"), /résolution 45 non servie/);
  assert.throws(() => C.v2Bars({ code: 0, bars: M }, "120"), /résolution 120 non servie/);
  assert.strictEqual(C.v2Bars({ code: 0, bars: M }, "1").length, 120); // 1 min : ce sont bien ses bougies
  const Q = Array.from({ length: 60 }, (_, k) => ({ t: t0 + k * 900000, o: 1, h: 2, l: 0, c: 1, v: 10 })).filter((x) => C.cmeOpen(x.t / 1000));
  assert.ok(C.v2Bars({ code: 0, bars: Q }, "15").length >= 30); // 15 min servies : gardées
});
test("v1.168.0 : bars.chart lit History/v2 sur le produit (une seule série) ; v1.169.0 : jamais d'autre source à la place", async () => {
  const now = ny("2026-12-15 12:00"), from = ny("2026-12-10 00:00"), calls = [];
  let fail = false;
  const fetchFn = async (url) => { const u = new URL(url), q = Object.fromEntries(u.searchParams); calls.push(u.pathname + " " + q.Symbol + (q.SessionId ? " " + q.SessionId + " " + q.Live : ""));
    if (u.pathname === "/History/v2") { if (fail) return { ok: false, status: fail, json: async () => ({}) }; const bars = []; for (let t = +q.To - (+q.To % 900); t >= +q.From; t -= 900) bars.push({ t: t * 1000, o: 26600, h: 26601, l: 26599, c: 26600, v: 10 }); return { ok: true, status: 200, json: async () => ({ code: 0, bars }) }; }
    const t = [], o = []; for (let x = Math.ceil(+q.From / 900) * 900; x <= +q.To; x += 900) { t.push(x); o.push(26880); }
    return { ok: true, status: 200, json: async () => (t.length ? { s: "ok", t, o, h: o, l: o, c: o, v: o.map(() => 1) } : { s: "no_data" }) }; };
  const bars = C.createFetcher({ fetchFn, now: () => now });
  const B = await bars.chart("tok", "NQ", "15", from, now, 5000);
  assert.deepStrictEqual(calls, ["/History/v2 /NQ extended false"]); assert.ok(B.length > 300 && B.every((x) => x[4] === 26600));
  for (let i = 1; i < B.length; i++) assert.ok(B[i][0] > B[i - 1][0]);
  assert.ok(B.every((x) => C.cmeOpen(x[0])), "aucune bougie hors séance"); assert.strictEqual(bars.chartStatus("NQ").ok, true);
  assert.strictEqual((await bars.chart("tok", "NQ", "15", from, now, 10)).length, 10); // les plus récentes dans la limite demandée
  fail = 500; calls.length = 0; await assert.rejects(() => bars.chart("tok", "NQ", "15", from, now, 5000), /HTTP 500/);
  assert.deepStrictEqual(calls, ["/History/v2 /NQ extended false"], "aucune autre demande (pas de contrat par contrat mêlé)"); assert.strictEqual(bars.chartStatus("NQ").ok, false);
  fail = 401; await assert.rejects(() => bars.chart("tok", "NQ", "15", from, now, 5), /login/);
  fail = 0; calls.length = 0; assert.ok((await bars.chart("tok", "NQ", "15", now - 3600, now, 5)).length > 0); assert.deepStrictEqual(calls, ["/History/v2 /NQ extended false"]); // relue tout de suite
});
