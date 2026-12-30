const test = require("node:test"), assert = require("node:assert");
const { mergeDb, buildAccount, noLive } = require("./topstepx");

test("mergeDb : une synchro ne supprime jamais un compte ni un trade déjà enregistré", () => {
  const old = { comptes: [{ "ID TopstepX": "1", Nom: "A", Statut: "Actif" }, { "ID TopstepX": "2", Nom: "Passé", Statut: "Passé" }],
    trades: [{ ID: "10", "ID TopstepX": "1", "Net P&L": 5 }, { ID: "20", "ID TopstepX": "2", "Net P&L": 7 }], syncedAt: "2026-11-01T00:00:00Z" };
  const fresh = { comptes: [{ "ID TopstepX": "1", Nom: "A", Statut: "Actif", "Solde TopstepX": 1 }, { "ID TopstepX": "3", Nom: "Nouveau", Statut: "Actif" }],
    trades: [{ ID: "10", "ID TopstepX": "1", "Net P&L": 6 }, { ID: "30", "ID TopstepX": "3", "Net P&L": 1 }], syncedAt: "2026-11-07T00:00:00Z" };
  const m = mergeDb(old, fresh);
  assert.deepStrictEqual(m.comptes.map((c) => c["ID TopstepX"]).sort(), ["1", "2", "3"]);
  assert.strictEqual(m.comptes.find((c) => c["ID TopstepX"] === "2").Statut, "Passé");
  assert.strictEqual(m.comptes.find((c) => c["ID TopstepX"] === "1")["Solde TopstepX"], 1); // données fraîches prioritaires
  assert.deepStrictEqual(m.trades.map((t) => t.ID).sort(), ["10", "20", "30"]);
  assert.strictEqual(m.trades.find((t) => t.ID === "10")["Net P&L"], 6);
  assert.strictEqual(m.syncedAt, fresh.syncedAt);
});

test("mergeDb : un compte actif disparu de TopstepX est archivé", () => {
  const m = mergeDb({ comptes: [{ "ID TopstepX": "9", Statut: "Actif" }], trades: [] }, { comptes: [], trades: [], syncedAt: "x" });
  assert.strictEqual(m.comptes[0].Statut, "Archivé"); assert.strictEqual(m.comptes[0].Archivé, true);
});

test("buildAccount : statut et PDLL d'après TopstepX (verrouillé pour la journée = actif, ineligible = cramé)", () => {
  const xfa = { accountId: 1, accountName: "EXPRESS-V2-DLL-123", startingBalance: 0, balance: -512.92, highestBalance: 0, maximumLoss: -2000, dailyLoss: 1000, personalDailyLossLimit: 500, status: 1, ineligible: false };
  const st = (a) => { const c = buildAccount(a, [], "x"); return [c.Type, c.Statut, c["Verrouillé"], c.PDLL]; };
  assert.deepStrictEqual(st(xfa), ["Funded", "Actif", true, 500]);                                   // PDLL touchée : verrouillé, pas cramé
  assert.deepStrictEqual(st({ ...xfa, status: 0 }), ["Funded", "Actif", false, 500]);
  assert.deepStrictEqual(st({ ...xfa, status: 6, ineligible: true, balance: -2100 }), ["Funded", "Cramé", false, 500]);
  assert.deepStrictEqual(st({ ...xfa, status: 3, ineligible: undefined }), ["Funded", "Actif", false, 500]);   // status inconnu : funded au-dessus du plancher MLL
  assert.deepStrictEqual(st({ ...xfa, status: 3, ineligible: undefined, balance: -2000 }), ["Funded", "Cramé", false, 500]);
  const tc = { accountId: 2, accountName: "50KTC-SKU-V2-1", startingBalance: 50000, balance: 48078.16, maximumLoss: 48000, status: 6, ineligible: true };
  assert.deepStrictEqual(st(tc), ["Challenge", "Cramé", false, null]);
  assert.deepStrictEqual(st({ ...tc, status: 1, ineligible: false, balance: 49500 }), ["Challenge", "Actif", true, null]); // challenge verrouillé pour la journée
});

/* v1.177.1 : MAE / MFE sur les bougies du contrat exact (le produit en continu /MNQ mêle deux contrats au rollover) */
const { excursions, contractId, chartRoot, fits, rollWeek } = require("./topstepx");
const S = (iso) => Math.floor(Date.parse(iso) / 1000);
function fakeFetch(series, log) { // series(sym, res) -> [{ t, h, l }]
  return async (u) => { const q = new URL(u).searchParams, sym = q.get("Symbol"), res = q.get("Resolution"), a = +q.get("From"), b = +q.get("To"); log.push(sym + " " + res);
    const B = (series(sym, res) || []).filter((x) => x.t >= a - 60 && x.t <= b);
    return { ok: true, status: 200, json: async () => ({ s: "ok", t: B.map((x) => x.t), h: B.map((x) => x.h), l: B.map((x) => x.l) }) }; };
}
const sec = (from, to, f) => { const out = []; for (let t = from; t <= to; t++) out.push({ t, ...f(t) }); return out; };
// prix du short du 16/12 : monte de 30 pts en 1 min (MAE), descend jusqu'à 26 260 (MFE), finit à la sortie 26 301,50
const orPath = (d) => d <= 60 ? 26361.75 + d * 0.5 : d <= 400 ? 26391.75 - (d - 60) * (131.75 / 340) : 26260 + (d - 400) * (41.5 / 88);

test("contractId : contrat exact du trade (code TopstepX)", () => {
  assert.strictEqual(contractId({ Contract: "MNQH27", Symbol: "MNQ" }), "CON.F.US.MNQ.H27");
  assert.strictEqual(contractId({ Contract: "NQH27", Symbol: "ENQ" }), "CON.F.US.ENQ.H27");
  assert.strictEqual(contractId({ Contract: "ESZ6", Symbol: "ES", Entry: "2026-12-01T10:00:00Z" }), "CON.F.US.EP.Z26");
  assert.strictEqual(contractId({ "Contract ID": "CON.F.US.MES.H27", Contract: "x" }), "CON.F.US.MES.H27");
  assert.strictEqual(contractId({ Contract: "MNQ", Symbol: "MNQ" }), null);
});

test("fits : le prix d'entrée doit avoir coté dans ces bougies (l'autre contrat, ≈ 280 pts plus bas, est refusé)", () => {
  const B = sec(1000, 1010, () => ({ h: 26365, l: 26360 }));
  assert.ok(fits(B, 1002, 26361.75, 1));
  assert.ok(!fits(B.map((b) => ({ ...b, h: b.h - 290, l: b.l - 290 })), 1002, 26361.75, 1));
  assert.ok(fits(B, 5000, 1, 1), "aucune bougie près de ce moment : rien à comparer");
});

test("rollWeek : semaine du rollover de décembre 2026 (3e vendredi = 18/12)", () => {
  assert.ok(rollWeek(Date.parse("2026-12-14T14:00:00Z")) && rollWeek(Date.parse("2026-12-16T14:36:32Z")) && rollWeek(Date.parse("2026-12-06T12:00:00Z")));
  assert.ok(!rollWeek(Date.parse("2026-12-04T14:00:00Z")) && !rollWeek(Date.parse("2026-12-21T14:00:00Z")) && !rollWeek(Date.parse("2026-11-24T14:00:00Z")));
});

test("excursions : short MNQH27 du 16/12 (Open Range 2) mesuré sur MNQH27, pas sur /MNQ mêlé à MNQZ26", async () => {
  const e0 = S("2026-12-16T14:36:32Z"), e1 = S("2026-12-16T14:44:40Z"), log = [];
  const t = { ID: "1", "ID TopstepX": "A", Contract: "MNQH27", Symbol: "MNQ", Direction: "Short", Size: 5, Entry: "2026-12-16T14:36:32Z", Exit: "2026-12-16T14:44:40Z", "Entry Price": 26361.75, "Exit Price": 26301.5 };
  const h27 = sec(e0, e1, (x) => ({ h: orPath(x - e0) + 1, l: orPath(x - e0) - 1 }));
  const fetchFn = fakeFetch((sym, res) => sym === "CON.F.US.MNQ.H27" && res === "1S" ? h27 : sym === "/MNQ" ? h27.map((b, i) => (i % 3 ? b : { ...b, h: b.h - 290, l: b.l - 290 })) : [], log);
  await excursions("tok", fetchFn, [t], { now: (e1 + 3600) * 1000 });
  assert.deepStrictEqual(log, ["CON.F.US.MNQ.H27 1S"]);
  assert.strictEqual(t.Excursion, "1s-c");
  const lo = Math.min(...h27.map((b) => b.l)), hi = Math.max(...h27.map((b) => b.h));
  assert.strictEqual(t["Plus bas (trade)"], Math.min(lo, 26301.5)); assert.strictEqual(t["Plus haut (trade)"], hi);
  assert.ok(t["Plus bas (trade)"] > 26100, "plus de plus bas de MNQZ26 (≈ 26 035)");
});

test("excursions : anciennes mesures (produit en continu) gardées hors rollover, remesurées pendant, ExcOld noté si elles changent", async () => {
  const log = [], e0 = S("2026-12-16T14:36:32Z"), e1 = S("2026-12-16T14:44:40Z");
  const old = { ID: "2", "ID TopstepX": "A", Contract: "MNQZ26", Symbol: "MNQ", Direction: "Long", Size: 1, Entry: "2026-11-24T14:00:00Z", Exit: "2026-11-24T14:05:00Z", "Entry Price": 26292.5, "Exit Price": 26321.75, "Plus haut (trade)": 26344, "Plus bas (trade)": 26290, Excursion: "1s" };
  const roll = { ID: "3", "ID TopstepX": "A", Contract: "MNQH27", Symbol: "MNQ", Direction: "Short", Size: 5, Entry: "2026-12-16T14:36:32Z", Exit: "2026-12-16T14:44:40Z", "Entry Price": 26361.75, "Exit Price": 26301.5, "Plus haut (trade)": 26394.5, "Plus bas (trade)": 26035.25, Excursion: "1s" };
  const h27 = sec(e0, e1, (x) => ({ h: orPath(x - e0) + 1, l: orPath(x - e0) - 1 }));
  await excursions("tok", fakeFetch((sym, res) => sym === "CON.F.US.MNQ.H27" && res === "1S" ? h27 : [], log), [old, roll], { now: (e1 + 3600) * 1000 });
  assert.strictEqual(old.Excursion, "1s-c"); assert.strictEqual(old["Plus bas (trade)"], 26290, "hors rollover : rien redemandé, valeur gardée");
  assert.deepStrictEqual(log, ["CON.F.US.MNQ.H27 1S"]);
  assert.strictEqual(roll.Excursion, "1s-c"); assert.deepStrictEqual(roll.ExcOld, [26394.5, 26035.25]); assert.strictEqual(roll["Plus bas (trade)"], 26259); assert.strictEqual(roll["Plus haut (trade)"], 26392.75);
});

test("excursions : semaine du rollover trop ancienne pour les bougies 1 s : contrôle sur les bougies 1 min du bon contrat", async () => {
  const log = [], e0 = S("2026-12-14T14:38:12Z"), e1 = S("2026-12-14T14:41:00Z");
  const good = { ID: "4", Contract: "MNQH27", Symbol: "MNQ", Direction: "Short", Entry: "2026-12-14T14:38:12Z", Exit: "2026-12-14T14:41:00Z", "Entry Price": 26880.25, "Exit Price": 26905, "Plus haut (trade)": 26905, "Plus bas (trade)": 26878, Excursion: "1s" };
  const bad = { ...good, ID: "5", Entry: "2026-12-14T14:38:13Z", "Plus bas (trade)": 26597.25 };
  const m1 = [0, 60, 120, 180].map((d) => ({ t: Math.floor(e0 / 60) * 60 + d, h: 26906, l: 26877 }));
  await excursions("tok", fakeFetch((sym, res) => sym === "CON.F.US.MNQ.H27" && res === "1" ? m1 : [], log), [good, bad], { now: (e1 + 10 * 86400) * 1000 });
  assert.ok(log.every((x) => x.endsWith(" 1")), "pas de bougies 1 s demandées (plus gardées chez TopstepX)");
  assert.strictEqual(good.Excursion, "1s-c"); assert.strictEqual(good["Plus bas (trade)"], 26878); assert.strictEqual(good.ExcOld, undefined);
  assert.strictEqual(bad.Excursion, "1m-c"); assert.deepStrictEqual(bad.ExcOld, [26905, 26597.25]); assert.strictEqual(bad["Plus bas (trade)"], 26877);
});

test("excursions : bougies qui ne contiennent pas le prix du trade refusées (rien d'écrit, 5 essais au plus) ; trade tout juste fermé : attendu", async () => {
  const log = [], e0 = S("2026-12-16T14:36:32Z"), e1 = S("2026-12-16T14:44:40Z");
  const t = { ID: "6", Contract: "MNQH27", Symbol: "MNQ", Direction: "Short", Entry: "2026-12-16T14:36:32Z", Exit: "2026-12-16T14:44:40Z", "Entry Price": 26361.75, "Exit Price": 26301.5 };
  const z26 = sec(e0, e1, () => ({ h: 26080, l: 26030 }));
  await excursions("tok", fakeFetch(() => z26, log), [t], { now: (e1 + 3600) * 1000 });
  assert.strictEqual(t.Excursion, undefined); assert.strictEqual(t["Plus bas (trade)"], undefined); assert.strictEqual(t.ExcTry, 1);
  const fresh = { ...t, ID: "7", ExcTry: undefined }; log.length = 0;
  await excursions("tok", fakeFetch(() => z26, log), [fresh], { now: (e1 + 30) * 1000 });
  assert.deepStrictEqual(log, []); assert.strictEqual(fresh.ExcTry, undefined);
});

test("mergeDb : la mesure (Excursion, ExcOld, ExcTry) est gardée d'une synchro à l'autre", () => {
  const o = { "ID TopstepX": "A", ID: "1", Entry: "x", "Plus haut (trade)": 2, "Plus bas (trade)": 1, Excursion: "1s-c", ExcOld: [3, 0] }, o2 = { "ID TopstepX": "A", ID: "2", ExcTry: 2 };
  const m = mergeDb({ comptes: [], trades: [o, o2] }, { comptes: [], trades: [{ "ID TopstepX": "A", ID: "1", Entry: "x" }, { "ID TopstepX": "A", ID: "2" }] });
  const a = m.trades.find((t) => t.ID === "1"), b = m.trades.find((t) => t.ID === "2");
  assert.deepStrictEqual([a.Excursion, a.ExcOld, a["Plus bas (trade)"]], ["1s-c", [3, 0], 1]); assert.strictEqual(b.ExcTry, 2);
});

/* v1.178.0 : statut des comptes archivés (challenges à 50 $ : départ 0 $, MLL −200 $) */
const { archStatut, targetOf, startGuess } = require("./topstepx");
test("archStatut : challenge fini sur la MLL = cramé, même 0,60 $ au-dessus ; +502,08 $ = réussi", () => {
  const ch = (bal, peak) => archStatut({ Type: "Challenge", Statut: "Passé", "Plancher MLL": -200 }, bal, peak, 0);
  assert.strictEqual(ch(-229.7, 0), "Cramé"); assert.strictEqual(ch(-199.4, 335.3), "Cramé"); assert.strictEqual(ch(-201.6, 86.52), "Cramé");
  assert.strictEqual(ch(502.08, 502.08), "Passé");
  assert.strictEqual(ch(-120, 120), "Archivé", "ni MLL ni objectif");
  assert.strictEqual(archStatut({ Type: "Challenge", Statut: "Passé", "Plancher MLL": 48000 }, 53040.1, 53040.1, 50000), "Passé");
  assert.strictEqual(archStatut({ Type: "Funded", Statut: "Archivé", "Plancher MLL": -1956.02 }, -2006.26, 43.98, 0), "Cramé");
  assert.strictEqual(targetOf(0, -200), 300); assert.strictEqual(targetOf(50000, 48000), 53000); assert.strictEqual(startGuess({ "Solde de départ": 0, Nom: "Topstep 50K" }), 0);
});
test("mergeDb : un challenge archivé « réussi » fini sur sa MLL repasse cramé dès la lecture de la base", () => {
  const c = (id, bal, st) => ({ "ID TopstepX": id, Nom: "Topstep 0K …" + id, Type: "Challenge", Statut: st, Archivé: true, "Solde de départ": 0, "Solde TopstepX": bal, "Plancher MLL": -200, "Plus haut solde": Math.max(0, bal) });
  const m = mergeDb({ comptes: [c("2172", -229.7, "Passé"), c("6663", -199.4, "Passé"), c("4982", 502.08, "Passé")], trades: [] }, { comptes: [], trades: [] });
  assert.deepStrictEqual(m.comptes.map((x) => x.Statut), ["Cramé", "Cramé", "Passé"]);
});

// v1.185.7 : série du graphique de TopstepX (History/v2 sur /MNQ) d'abord : la source « contrat » (chartapi /History « CON.F.US.MNQ.H27 ») est refusée
// depuis la mi-décembre 2026 (trades.json du 19/12 : aucun trade mesuré du 7 au 18/12, ExcTry = 5 partout, MAE / MFE vides dans Notion)
const chartFake = (series, log) => async (tok, root, res, a, b) => { log.push("chart " + root + " " + res); return (series(root, res) || []).filter((x) => x.t >= a && x.t <= b).map((x) => [x.t, x.l, x.h, x.l, x.h, 1]); };
const s18 = { ID: "3448378713", "ID TopstepX": "30971693", Contract: "MNQH27", "Contract ID": "CON.F.US.MNQ.H27", Symbol: "MNQ", Direction: "Short", Size: 6,
  Entry: "2026-12-18T15:02:15Z", Exit: "2026-12-18T15:24:18Z", "Entry Price": 27646, "Exit Price": 27755.5 };
const p18 = (d) => (d <= 300 ? 27646 - d * 0.1 : 27616 + (d - 300) * (142 / 1023)); // descend de 30 pts (MFE), puis monte jusqu'au stop 27 758
test("chartRoot : symbole du graphique de TopstepX pour le contrat du trade", () => {
  assert.strictEqual(chartRoot("CON.F.US.MNQ.H27"), "MNQ"); assert.strictEqual(chartRoot("CON.F.US.ENQ.H27"), "NQ"); assert.strictEqual(chartRoot("CON.F.US.EP.Z26"), "ES");
  assert.strictEqual(chartRoot("CON.F.US.MES.H27"), "MES"); assert.strictEqual(chartRoot("x"), null); assert.strictEqual(chartRoot(null), null);
});
test("excursions : short MNQH27 du 18/12 mesuré sur la série du graphique (/MNQ), sans demander le contrat seul", async () => {
  const e0 = S(s18.Entry), e1 = S(s18.Exit), log = [], t = { ...s18 }, B = sec(e0, e1, (x) => ({ h: p18(x - e0) + 0.5, l: p18(x - e0) - 0.5 }));
  await excursions("tok", fakeFetch(() => [], log), [t], { now: (e1 + 3600) * 1000, chart: chartFake((root, res) => (root === "MNQ" && res === "1S" ? B : []), log) });
  assert.deepStrictEqual(log, ["chart MNQ 1S"]);
  assert.strictEqual(t.Excursion, "1s-c"); assert.strictEqual(t["Plus bas (trade)"], Math.min(...B.map((b) => b.l))); assert.strictEqual(t["Plus haut (trade)"], Math.max(27755.5, ...B.map((b) => b.h)));
});
test("excursions : série du graphique sur l'autre contrat (≈ 280 pts plus bas) refusée, puis contrat seul ; rien ne convient = 1 essai", async () => {
  const e0 = S(s18.Entry), e1 = S(s18.Exit), log = [], t = { ...s18 }, B = sec(e0, e1, (x) => ({ h: p18(x - e0) + 0.5, l: p18(x - e0) - 0.5 })), Z = B.map((b) => ({ ...b, h: b.h - 280, l: b.l - 280 }));
  await excursions("tok", fakeFetch((sym, res) => (sym === "CON.F.US.MNQ.H27" && res === "1S" ? B : []), log), [t], { now: (e1 + 3600) * 1000, chart: chartFake(() => Z, log) });
  assert.deepStrictEqual(log, ["chart MNQ 1S", "CON.F.US.MNQ.H27 1S"]); assert.strictEqual(t.Excursion, "1s-c"); assert.strictEqual(t["Plus bas (trade)"], Math.min(...B.map((b) => b.l)));
  const u = { ...s18, ID: "9" }; log.length = 0;
  await excursions("tok", fakeFetch(() => Z, log), [u], { now: (e1 + 3600) * 1000, chart: chartFake(() => Z, log) });
  assert.strictEqual(u.Excursion, undefined); assert.strictEqual(u["Plus bas (trade)"], undefined); assert.strictEqual(u.ExcTry, 1);
  assert.deepStrictEqual(log, ["chart MNQ 1S", "CON.F.US.MNQ.H27 1S", "chart MNQ 1", "CON.F.US.MNQ.H27 1"]);
});
test("excursions : trades abandonnés (ExcTry 5) retentés une seule fois avec la série du graphique ; sans elle, rien n'est redemandé", async () => {
  const e0 = S(s18.Entry), e1 = S(s18.Exit), log = [], B = sec(e0, e1, (x) => ({ h: p18(x - e0) + 0.5, l: p18(x - e0) - 0.5 }));
  const a = { ...s18, Excursion: null, ExcTry: 5, "Plus haut (trade)": null, "Plus bas (trade)": null }, b = { ...a, ID: "10" };
  await excursions("tok", fakeFetch(() => B, log), [a], { now: (e1 + 3600) * 1000 });
  assert.deepStrictEqual(log, []); assert.strictEqual(a.ExcTry, 5);
  await excursions("tok", fakeFetch(() => [], log), [a], { now: (e1 + 3600) * 1000, chart: chartFake(() => B, log) });
  assert.strictEqual(a.Excursion, "1s-c"); assert.strictEqual(a.ExcSrc, 2); assert.strictEqual(a.ExcTry, undefined);
  for (let k = 0; k < 6; k++) await excursions("tok", fakeFetch(() => [], log), [b], { now: (e1 + 86400) * 1000, chart: chartFake(() => [], log) });
  assert.strictEqual(b.ExcTry, 5); assert.strictEqual(b.ExcSrc, 2); assert.strictEqual(b.Excursion, null, "5 nouveaux essais au plus, pas de boucle");
});
test("mergeDb : la marque du nouvel essai (ExcSrc) est gardée d'une synchro à l'autre, même avant le 1er essai", () => {
  const old = { comptes: [], trades: [{ ...s18, Excursion: null, ExcTry: 0, ExcSrc: 2 }] }, fresh = { comptes: [], trades: [{ ...s18 }] };
  const m = mergeDb(old, fresh); assert.strictEqual(m.trades[0].ExcSrc, 2); assert.strictEqual(m.trades[0].ExcTry, 0);
});
test("excursions : TopstepX demande une reconnexion pendant la mesure (série du graphique) : erreur remontée, rien d'écrit", async () => {
  const e1 = S(s18.Exit), t = { ...s18 }, log = [];
  const chart = async () => { const e = new Error("login"); e.code = "login"; throw e; };
  await assert.rejects(excursions("tok", fakeFetch(() => [], log), [t], { now: (e1 + 3600) * 1000, chart }), (e) => e.code === "login");
  assert.strictEqual(t.Excursion, undefined); assert.strictEqual(t.ExcTry, undefined);
});
test("page TopstepX de l'app : ses connexions en direct sont refusées (le direct reste au navigateur), le reste passe", () => {
  let f = null, cb = null, r = null; noLive({ webRequest: { onBeforeRequest: (a, b) => { f = a; cb = b; } } });
  const rx = (p) => { const m = /^(\w+):\/\/(\*\.)?([^/]+)(\/.*)$/.exec(p); return new RegExp("^" + m[1] + "://" + (m[2] ? "([^/]+\\.)?" : "") + m[3].replace(/\./g, "\\.") + m[4].replace(/\*/g, ".*") + "$"); };
  const hit = (u) => f.urls.some((p) => rx(p).test(u));
  for (const u of ["wss://chartapi.topstepx.com/hubs/chart?access_token=x", "wss://userapi.topstepx.com/hubs/account?access_token=x", "wss://rtc.topstepx.com/hubs/market"]) assert.ok(hit(u), u);
  for (const u of ["https://www.topstepx.com/trade", "https://chartapi.topstepx.com/History/v2?Symbol=/NQ", "https://userapi.topstepx.com/TradingAccount", "https://login.topstep.com/", "wss://autre-site.com/x"]) assert.ok(!hit(u), u);
  cb({ url: "wss://chartapi.topstepx.com/hubs/chart" }, (x) => (r = x)); assert.deepStrictEqual(r, { cancel: true });
});
