// Garde-fou CI (aucune dépendance) : syntaxe JS de desktop/ + tools/, scripts inline de index.html,
// et contrat IPC preload.js <-> main.js. Usage : node tools/check.js  (code de sortie 1 si erreur)
const fs = require("fs"), path = require("path"), vm = require("vm"), { spawnSync } = require("child_process");
const root = path.join(__dirname, ".."), errors = [];
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

for (const dir of ["desktop", "tools"])
  for (const f of fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".js"))) {
    const r = spawnSync(process.execPath, ["--check", path.join(root, dir, f)], { encoding: "utf8" });
    if (r.status !== 0) errors.push(`${dir}/${f} : ${r.stderr.trim().split("\n").slice(0, 4).join(" | ")}`);
  }

const html = read("index.html");
for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
  const line = html.slice(0, m.index).split("\n").length;
  try { new vm.Script(m[1], { filename: `index.html (script ligne ${line})` }); } catch (e) { errors.push(`index.html script ligne ${line} : ${e.message}`); }
  // v1.198.0 : deux fonctions du même nom au même niveau : la seconde remplace la première sans erreur (un « tvSpec » en double cassait tous les symboles TradingView)
  const seen = new Set(); for (const f of m[1].matchAll(/^(?:async )?function\s*\*?\s+([\w$]+)\s*\(/gm)) { if (seen.has(f[1])) errors.push(`index.html script ligne ${line} : fonction « ${f[1]} » définie deux fois`); seen.add(f[1]); }
}

// stats du Journal backtest (btStats, fonction pure extraite d'index.html)
try {
  const src = /\/\* btStats:start[^\n]*\n([\s\S]*?)\/\* btStats:end \*\//.exec(html)[1], btStats = new Function(src + "; return btStats;")();
  const cfg = { type: "prop", target: 300, cons: 50, payDays: 2, payMin: 100 }, d = (day, pnl) => ({ day, pnl, dur: 60 });
  const st = btStats([d("2026-01-05", 200), d("2026-01-05", -50), d("2026-01-06", 120), d("2026-01-07", 150)], cfg);
  const ok = st.n === 4 && st.wins === 3 && st.pnl === 420 && st.days === 3 && st.targetDay === "2026-01-07" && st.payouts.length === 1 && st.payouts[0].day === "2026-01-06" && Math.abs(st.rr - 470 / 3 / 50) < 1e-9;
  if (!ok) errors.push("btStats : résultat inattendu " + JSON.stringify(st));
  if (btStats([d("2026-01-05", 500)], cfg).targetDay !== null) errors.push("btStats : consistance ignorée");
  if (btStats([], { type: "classic" }).n !== 0) errors.push("btStats : liste vide");
} catch (e) { errors.push("btStats : " + e.message); }

// v1.183.11 : Backtesteur, décalage de New York gardé par heure UTC : juste aussi après le changement d'heure (1/11/2026, 14/3/2027),
// quel que soit l'ordre des appels (avant : gardé par jour UTC, -4 h au lieu de -5 h le soir du 1/11 si le matin était lu d'abord)
try {
  const m = /(const offFmt = new Intl\.DateTimeFormat\("en-US", \{ timeZone: "America\/New_York", timeZoneName: "shortOffset" \}\), \w+ = new Map\(\);)\r?\n(\s*const nyOff = \(t\) => \{[^\r\n]*)\r?\n/.exec(html); // \r? : extraction Windows en CRLF (CI)
  if (!m) errors.push("Backtesteur nyOff : définition introuvable (offFmt)");
  else {
    const mk = () => new Function(m[1] + "\n" + m[2] + "\nreturn nyOff;")(), U = (s) => Date.parse(s) / 1000, h = (v) => v / 3600, bad = [];
    for (const [a, b, wa, wb] of [["2026-11-01T04:00:00Z", "2026-11-01T23:00:00Z", -4, -5], ["2026-11-01T23:00:00Z", "2026-11-01T04:00:00Z", -5, -4],
      ["2027-03-14T05:00:00Z", "2027-03-14T22:00:00Z", -5, -4], ["2027-03-14T22:00:00Z", "2027-03-14T05:00:00Z", -4, -5], ["2026-11-01T05:59:59Z", "2026-11-01T06:00:00Z", -4, -5]]) {
      const f = mk(), ga = h(f(U(a))), gb = h(f(U(b))); if (ga !== wa || gb !== wb) bad.push(`${a} -> ${ga} (attendu ${wa}), ${b} -> ${gb} (attendu ${wb})`); }
    if (bad.length) errors.push("Backtesteur nyOff (changement d'heure) : " + bad.join(" ; "));
  }
} catch (e) { errors.push("Backtesteur nyOff : " + e.message); }

// v1.207.0 : direct du Graphique : retirer les bougies relues à l'identique (trimSame) ne change jamais le résultat de la fusion, et une relecture normale ne touche que la dernière bougie
try { const h = read("index.html"), cut = (n) => { const i = h.indexOf("\nfunction " + n + "("); if (i < 0) throw new Error(n + " introuvable"); return h.slice(i, h.indexOf("\n}", i) + 2); };
  const F = new Function("keyFn", cut("mergeTail") + cut("trimSame") + "\nreturn { mergeTail, trimSame };")(() => ({ key: (t) => Math.floor(t / 60) }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, bar = (t) => [t, ...Array.from({ length: 5 }, () => Math.round(rnd() * 40))], bad = [];
  for (let k = 0; k < 4000 && !bad.length; k++) { const n = 1 + Math.floor(rnd() * 12), old = Array.from({ length: n }, (_, i) => bar(i * 60)), m = 1 + Math.floor(rnd() * 6), i0 = Math.max(0, n - Math.floor(rnd() * (m + 2)));
    const neu = Array.from({ length: m }, (_, i) => (old[i0 + i] && rnd() < 0.8 ? old[i0 + i].slice() : bar((i0 + i) * 60))), A = old.map((b) => b.slice()), B = old.map((b) => b.slice()), t = F.trimSame(B, neu); F.mergeTail(A, neu); const at = F.mergeTail(B, t);
    if (JSON.stringify(A) !== JSON.stringify(B) || !t.length || (at >= 0 && at < Math.min(n - 1, i0 + neu.findIndex((b, i) => JSON.stringify(b) !== JSON.stringify(old[i0 + i]) || i === m - 1)))) bad.push(JSON.stringify([old, neu, t, at])); }
  if (bad.length) errors.push("Graphique trimSame : " + bad[0].slice(0, 300));
} catch (e) { errors.push("Graphique trimSame : " + e.message); }

// v1.183.12 : aucun lien ouvert vers Windows sans contrôle (desktop/navguard.js : http, https, mailto seulement)
{ const mj = read("desktop/main.js");
  if (/setWindowOpenHandler\(\(\{ url(?::\s*\w+)? \}\) => \{\s*shell\.openExternal\(/.test(mj)) errors.push("main.js : setWindowOpenHandler passe un lien à shell.openExternal sans contrôle (utiliser NAV.guard ou tester http/https)");
  if ((mj.match(/NAV\.guard\(/g) || []).length < 2) errors.push("main.js : la fenêtre principale et « Ouvrir une nouvelle fenêtre » doivent passer par NAV.guard"); }

// v1.207.0 : la page TopstepX de l'app (session persist:topstepx) n'ouvre aucune connexion en direct : sinon TopstepX met en pause la plateforme du navigateur
{ const mj = read("desktop/main.js"), w = /\nfunction tsxWindow\(show\) \{([\s\S]*?)\n\}/.exec(mj), i = w ? w[1].indexOf("topstepx.noLive(session.fromPartition(PART))") : -1;
  if (!w || i < 0 || i > w[1].indexOf("new BrowserWindow(")) errors.push("main.js : tsxWindow doit appeler topstepx.noLive(session.fromPartition(PART)) avant de créer la fenêtre");
  if ((mj.match(/partition: PART\b/g) || []).length !== 1) errors.push("main.js : une seule fenêtre peut utiliser la session TopstepX (tsxWindow)"); }

// v1.185.1 : bougies TopstepX demandées avec un délai maximum (tfetch = 30 s), journal des erreurs branché (app:logErr / app:openLog)
{ const mj = read("desktop/main.js");
  if (!/createFetcher\(\{ fetchFn: tfetch\b/.test(mj)) errors.push("main.js : contracts.createFetcher doit recevoir tfetch (demandes coupées à 30 s)");
  if (!/const tfetch = \(url, opts\) => sfetch\(url, withTimeout\(opts, \d+\)\)/.test(mj)) errors.push("main.js : tfetch (délai maximum) introuvable"); }

// v1.183.11 : la poignée de l'Éditeur Pine (pineGrip) n'appelle pas peMini directement (définie dans renderPine : « peMini is not defined »)
{ const m = /\r?\nfunction pineGrip\(P\) \{\r?\n([\s\S]*?)\r?\n\}\r?\n/.exec(html);
  if (!m) errors.push("pineGrip : fonction introuvable"); else if (/(^|[^.\w])peMini\(/.test(m[1])) errors.push("pineGrip : appelle peMini() hors de renderPine (utiliser peMiniOf(P))"); }

// moteur Pine Script v5 / v6 (pineEngine, extrait d'index.html) : syntaxe v6, historique, var, fonctions, UDT / méthodes, tableaux, dessins, request.security
try {
  const src = /\/\* pineEngine:start[^\n]*\n([\s\S]*?)\/\* pineEngine:end \*\//.exec(html)[1], win = {};
  const { PineEngine: PE } = new Function("window", src + "; return { PineEngine, PineDraw };")(win);
  const bars = []; const t0 = Date.UTC(2026, 10, 2, 14, 30) / 1000; for (let i = 0; i < 300; i++) { const o = 100 + i; bars.push([t0 + i * 300, o, o + 2, o - 1, o + 1, 10]); }
  const run = (code) => { const c = PE.compile(code); if (c.error) throw new Error(c.error); const r = PE.run(c, bars, { ny: (t) => t - 5 * 3600, tfSec: 300, sym: "NQ" }); if (r.error) throw new Error(r.error); return r; };
  const last = (code, k = 0) => run(code).plots[k].data[bars.length - 1];
  const T = [
    ["historique", "//@version=5\nindicator(\"x\")\nplot(close[3])", 397],
    ["var", "//@version=5\nindicator(\"x\")\nvar c = 0\nif bar_index % 2 == 0\n    c += 1\nplot(c[1])", 150],
    ["ta dans une fonction (état par appel)", "//@version=5\nindicator(\"x\")\nf(x) => ta.sma(x, 2)\nplot(f(close) - f(open))", 1],
    ["switch + if expression", "//@version=6\nindicator(\"x\")\ns = \"b\"\nv = switch s\n    \"a\" => 1\n    \"b\" => 2\n    => 3\nw = if close > 1000\n    10\nelse\n    20\nplot(v + w)", 22],
    ["type + method", "//@version=6\nindicator(\"x\")\ntype P\n    float a = 1\n    float b\nmethod tot(P this, float k = 2) =>\n    this.a + nz(this.b) * k\np = P.new(b = 5)\nplot(p.tot(k = 3))", 16],
    ["tableaux + for in", "//@version=6\nindicator(\"x\")\nvar a = array.new<float>()\na.push(close)\nif a.size() > 3\n    a.shift()\ns = 0.0\nfor v in a\n    s += v\nplot(s)", 400 + 399 + 398],
    ["déclarations multiples", "//@version=5\nindicator(\"x\")\na = 1, b = 2\nvar float x = 0.0, y = 1.0\nplot(a + b + x + y)", 4],
  ];
  for (const [name, code, exp] of T) { const v = last(code); if (Math.abs(v - exp) > 1e-9) errors.push(`pineEngine ${name} : ${v} au lieu de ${exp}`); }
  const d = run("//@version=5\nindicator(\"x\", overlay=true, max_lines_count=10)\nline.new(bar_index, close, bar_index + 1, close)\nif barstate.islast\n    label.new(bar_index, high, \"hi \" + str.tostring(close, \"#.00\"))\n    box.new(bar_index - 5, high, bar_index, low)\nplot(close)").draw;
  if (d.lines.length !== 10 || d.labels.length !== 1 || d.labels[0].text !== "hi 400.00" || d.boxes.length !== 1) errors.push("pineEngine dessins : " + JSON.stringify({ l: d.lines.length, lb: d.labels.map((x) => x.text), b: d.boxes.length }));
  const s = run("//@version=5\nindicator(\"x\")\nplot(request.security(syminfo.tickerid, \"60\", close[1], lookahead = barmerge.lookahead_on))").plots[0].data;
  if (!Number.isFinite(s[bars.length - 1])) errors.push("pineEngine request.security : valeur na");
  if (!PE.compile("//@version=4\nstudy(\"x\")\nplot(close)").error) errors.push("pineEngine : un script v4 doit être renvoyé vers l'ancien moteur");
  // v1.148.0 : request.security vers un autre symbole (SMT NQ / ES) : bougies de l'autre actif fournies par l'app (o.ext), alignées sur l'heure du graphique
  const ES = []; for (let i = 0; i < 300; i++) { if (i === 13) continue; const o = 50 + 0.5 * i; ES.push([t0 + i * 300, o, o + 1 + (i % 4 === 2 ? 5 : 0), o - 1, o + 0.25, 5]); }
  const runX = (code, o) => { const c = PE.compile(code); if (c.error) throw new Error(c.error); const r = PE.run(c, bars, { ny: (t) => t - 5 * 3600, tfSec: 300, sym: "NQ", ...o }); if (r.error) throw new Error(r.error); return r; };
  const ext = { ext: { ES }, extOk: true, extSec: 300 }, P = (code, o = ext, k = 0) => runX("//@version=5\nindicator(\"x\")\n" + code, o).plots[k].data, eqv = (a, b) => (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) < 1e-9;
  const cl = P("plot(request.security(\"ES\", timeframe.period, close))"), gp = P("plot(request.security(\"CME_MINI:ES1!\", \"\", close, gaps = barmerge.gaps_on))", { ...ext, ext: { "CME_MINI:ES1!": ES } });
  if (!(eqv(cl[0], 50.25) && eqv(cl[12], 56.25) && eqv(cl[13], 56.25) && eqv(cl[14], 57.25) && eqv(cl[299], 199.75) && Number.isNaN(gp[13]) && eqv(gp[14], 57.25))) errors.push("pineEngine request.security autre symbole (même unité, trou) : " + [cl[0], cl[12], cl[13], cl[14], cl[299], gp[13], gp[14]].join(" / "));
  const pv = P("plot(request.security(\"ES\", timeframe.period, ta.pivothigh(high, 1, 1)))"); // pivots calculés sur la série de l'ES (bougie 13 absente)
  if (!(eqv(pv[3], 57) && Number.isNaN(pv[4]) && eqv(pv[7], 59) && Number.isNaN(pv[13]) && Number.isNaN(pv[14]) && eqv(pv[15], 63))) errors.push("pineEngine request.security autre symbole (pivots) : " + [pv[3], pv[4], pv[7], pv[13], pv[14], pv[15]].join(" / "));
  const h0 = P("plot(request.security(\"ESZ26\", \"60\", close))", { ...ext, ext: { ESZ26: ES } }), h1 = P("plot(request.security(\"ESZ26\", \"60\", close, lookahead = barmerge.lookahead_on))", { ...ext, ext: { ESZ26: ES } });
  if (!(Number.isNaN(h0[5]) && eqv(h0[6], 52.75) && eqv(h0[12], 52.75) && eqv(h1[12], 56.25))) errors.push("pineEngine request.security autre symbole (unité supérieure) : " + [h0[5], h0[6], h0[12], h1[12]].join(" / "));
  const tu = runX("//@version=5\nindicator(\"x\")\n[h, l] = request.security(\"ES\", timeframe.period, [high, low])\nplot(h)\nplot(l)", ext).plots;
  if (!(eqv(tu[0].data[299], 200.5) && eqv(tu[1].data[299], 198.5))) errors.push("pineEngine request.security autre symbole (tuple) : " + tu[0].data[299] + " / " + tu[1].data[299]);
  const nd = runX("//@version=5\nindicator(\"x\")\nplot(request.security(\"ES\", timeframe.period, close))", { extOk: true }), bd = runX("//@version=5\nindicator(\"x\")\nplot(request.security(\"ES\", timeframe.period, close))", { extOk: true, extBad: { ES: "test" } });
  if (!(nd.need.join() === "ES" && nd.warns.some((w) => w.includes("chargement")) && !bd.need.length && bd.warns.some((w) => w.includes("indisponible (test)")) && !runX("//@version=5\nindicator(\"x\")\nplot(request.security(\"ES\", \"\", close))", {}).need.length)) errors.push("pineEngine request.security : symboles à charger " + JSON.stringify({ need: nd.need, w: nd.warns, bad: bd.warns }));
  const rt2 = runX("//@version=5\nindicator(\"x\")\nplot(syminfo.root == \"NQ\" ? 1 : 0)\nplot(request.security(\"CME_MINI:NQ1!\", \"\", close))", { sym: "TV:CME_MINI:NQ1!", root: "NQ", extOk: true });
  if (!(rt2.plots[0].data[0] === 1 && eqv(rt2.plots[1].data[299], 400) && !rt2.need.length)) errors.push("pineEngine syminfo.root / même actif écrit autrement : " + [rt2.plots[0].data[0], rt2.plots[1].data[299], rt2.need].join(" / "));
} catch (e) { errors.push("pineEngine : " + e.message); }

// risque par position du Journal (riskCalc, fonction pure extraite d'index.html)
try {
  const src = /\/\* riskCalc:start[\s\S]*?\*\/\r?\n([\s\S]*?)\/\* riskCalc:end \*\//.exec(html)[1], riskCalc = new Function(src + "; return riskCalc;")();
  const f = (ID, Day, a, b, net, Direction) => ({ ID, Day, Entry: Day + "T" + a + ":00Z", Exit: Day + "T" + b + ":00Z", "Net P&L": net, Direction: Direction || "Long" });
  const F = [f("a", "2026-01-05", "15:00", "15:05", -400), f("b1", "2026-01-05", "15:10", "15:20", -150), f("b2", "2026-01-05", "15:11", "15:20", -150), f("c", "2026-01-05", "15:30", "15:40", 600),
    f("d", "2026-01-06", "15:00", "15:10", 1500), f("e", "2026-01-07", "15:00", "15:10", 100)];
  const r = riskCalc(F, 50000, { rrOf: (id) => ({ c: 3, d: 3 }[id]) });
  const ok = r.rows.length === 5 && r.n === 4 && r.avg === 350 && r.pct === 17.5 && r.ok === 4 && r.est === 2 && r.rows[2].dd === 1300 && r.rows[2].allowed === 250 && r.rows[3].dd === 1900 && r.rows[4].dd === 2000 && r.rows[4].risk === null;
  if (!ok) errors.push("riskCalc : résultat inattendu " + JSON.stringify(r));
  const k = riskCalc([f("x", "2026-01-05", "15:00", "15:05", 900)], 49000 + 1000, { tagRisk: () => 600 });
  if (k.ok !== 0 || k.pct !== 30) errors.push("riskCalc : tag Risque / règle des tranches");
  if (riskCalc([], 50000).n !== 0) errors.push("riskCalc : liste vide");
} catch (e) { errors.push("riskCalc : " + e.message); }

// Sortie 2R ou 3R ? du Journal de Neal (exitCalc, fonction pure extraite d'index.html)
try {
  const src = /\/\* exitCalc:start[\s\S]*?\*\/\r?\n([\s\S]*?)\/\* exitCalc:end \*\//.exec(html)[1], exitCalc = new Function(src + "; return exitCalc;")();
  const R = [{ Status: ["Pas pris (TP)"], "MFE (R)": 2.5, "RR fait": 2.5 }, { Status: ["TP"], "MFE (R)": 4, "RR fait": 4 }, { Status: ["BE (SL)"], "MFE (R)": 2.2, "RR fait": 0 },
    { Status: ["SL"], "MFE (R)": 1.2, "RR fait": -1 }, { Status: ["Pas pris (TP)"], "RR fait": 2 }];
  const x = exitCalc(R);
  const ok = x.n === 4 && x.taken === 3 && x.r2 === 5 && x.r3 === 2 && x.rp === 3.5 && x.real === 3 && x.between.length === 2 && x.missR === 4 && x.gave.length === 1 && x.gaveR === 2 && x.best === "r2";
  if (!ok) errors.push("exitCalc : résultat inattendu " + JSON.stringify({ ...x, between: x.between.length, gave: x.gave.length }));
  if (exitCalc(R, { miss: -1 }).r3 !== 1) errors.push("exitCalc : hypothèse SL si 3R non atteint");
  if (exitCalc([]).n !== 0) errors.push("exitCalc : liste vide");
} catch (e) { errors.push("exitCalc : " + e.message); }

// Skill IA du Profil (profilCalc, fonction pure extraite d'index.html)
try {
  const src = /\/\* profilCalc:start[\s\S]*?\*\/\r?\n([\s\S]*?)\/\* profilCalc:end \*\//.exec(html)[1], profilCalc = new Function(src + "; return profilCalc;")();
  const f = (ID, Day, h, net, Size, acc) => ({ ID, "ID TopstepX": acc || "A", Day, Entry: Day + "T" + h + ":00Z", Exit: Day + "T" + h.slice(0, 3) + "59:00Z", Direction: "Long", Size: Size || 2, "Net P&L": net });
  const days = ["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09", "2026-01-12", "2026-01-13", "2026-01-14", "2026-01-15", "2026-01-16"];
  const steady = days.map((d, i) => f("s" + i, d, "15:00", i % 4 === 3 ? -100 : 150));
  const rules = { entries: "1st P.FVG M1 en macro", stops: "sous le swing, 500 $ max", tp: "50 % à 2RR puis BE", trail: "BE après 2RR puis FVG", exits: "fin de macro ou 2 SL" };
  const a = profilCalc(steady, { rules, risk: { n: 10, ok: 10 }, meta: () => ({ time: true, pda: true, plan: 1, err: [] }) });
  const by = (r, id) => r.criteria.find((c) => c.id === id).score;
  if (!(a.n === 10 && a.days === 10 && a.score >= 80 && a.status.k === "ok" && by(a, "rules") === 1 && by(a, "size") === 1)) errors.push("profilCalc : profil régulier mal noté " + JSON.stringify({ s: a.score, c: a.criteria.map((c) => [c.id, c.score]) }));
  // windfall + revenge (taille doublée juste après une perte) + taille erratique
  const wild = [...days.slice(0, 9).map((d, i) => f("w" + i, d, "15:00", 20)), f("big", days[9], "15:00", 3000, 10), f("l1", days[2], "16:00", -400), f("l2", days[2], "16:10", -600, 6)];
  const b = profilCalc(wild, { meta: () => ({ time: false, pda: false, plan: 0, err: ["Gambling"] }) });
  if (!(b.score < a.score && by(b, "windfall") === 0 && by(b, "erratic") < 0.5 && by(b, "size") < 1 && by(b, "rules") === 0 && b.status.k !== "ok")) errors.push("profilCalc : profil erratique mal noté " + JSON.stringify({ s: b.score, c: b.criteria.map((c) => [c.id, c.score]) }));
  if (profilCalc([], {}).score !== 0 || profilCalc([], {}).n !== 0) errors.push("profilCalc : liste vide");
  // tous les comptes Apex + Topstep (journées comptes.json) : dédoublonnage avec les trades détaillés, parcours prop firm
  const ext = [{ acc: "A", day: days[0], pnl: 999, n: 1, c: 2 }, { acc: "APEX-1", day: days[0], pnl: -1200, n: 3 }, { acc: "APEX-1", day: days[1], pnl: 300, n: 1 }];
  const accs = [{ id: "E1", firm: "Apex", kind: "eval", res: "passed", days: 2 }, { id: "E2", firm: "Apex", kind: "eval", res: "failed", days: 2 }, { id: "E3", firm: "Topstep", kind: "eval", res: "failed", days: 3 },
    { id: "F1", firm: "Apex", kind: "funded", res: "failed", days: 10 }, { id: "F2", firm: "Topstep", kind: "funded", res: "active", days: 4 }];
  const c = profilCalc(steady, { rules, days: ext, accounts: accs, money: { paid: 500, spent: 1000, payouts: 1 } });
  if (!(c.accDays === 12 && c.nAcc === 5 && c.net === a.net - 900 && Math.abs(by(c, "evals") - (1 / 3) / 0.6) < 0.01 && by(c, "funded") === 0.2 && by(c, "payouts") === 0.5 && by(c, "risk") < 1))
    errors.push("profilCalc : comptes Apex + Topstep " + JSON.stringify({ d: c.accDays, n: c.nAcc, net: c.net, c: c.criteria.map((x) => [x.id, x.score]) }));
  // v1.43 : tailles et risque ramenés à un compte 50K, consistance par compte, trades concernés, positions sans tags
  const big = days.map((d, i) => f("k" + i, d, "15:00", i % 4 === 3 ? -900 : 300, 6, "K150"));
  const k1 = profilCalc(big, { accounts: [{ id: "K150", firm: "Apex", kind: "funded", res: "active", size: 150000, cons: 0.5 }], meta: () => null });
  if (!(by(k1, "risk") === 1 && k1.pos[0].size === 2 && k1.pos[0].raw === 6 && k1.untagged.length === 10)) errors.push("profilCalc : taille / risque 150K " + JSON.stringify({ r: by(k1, "risk"), p: k1.pos[0], u: k1.untagged.length }));
  const rv = [f("r1", days[0], "15:00", -300, 2), { ...f("r2", days[0], "15:05", -200, 4), Entry: days[0] + "T15:05:00Z", Exit: days[0] + "T15:08:00Z" }];
  rv[0].Exit = days[0] + "T15:02:00Z";
  const k2 = profilCalc(rv.concat(steady.slice(1)), {}), er = k2.criteria.find((c) => c.id === "erratic");
  if (!(er.ids && er.ids[0] === "r2")) errors.push("profilCalc : revenge non repéré " + JSON.stringify(er));
  const wd = (t) => profilCalc(days.slice(0, 4).map((d, i) => f("c" + i, d, "15:00", i === 0 ? 450 : 200, 2, "W")), { accounts: [{ id: "W", firm: "MFFU", kind: "funded", res: "active", cons: t }] }).criteria.find((c) => c.id === "windfall").score;
  if (!(wd(0.5) === 1 && wd(0.3) < 1)) errors.push("profilCalc : consistance par compte " + JSON.stringify([wd(0.5), wd(0.3)]));
} catch (e) { errors.push("profilCalc : " + e.message); }

// « Prêt pour un payout ? » (payoutCalc, fonction pure extraite d'index.html)
try {
  const src = /\/\* payoutCalc:start[\s\S]*?\*\/\r?\n([\s\S]*?)\/\* payoutCalc:end \*\//.exec(html)[1], payoutCalc = new Function(src + "; return payoutCalc;")();
  const D = (L) => L.map((pnl, i) => ({ d: "2026-11-0" + (i + 1), pnl }));
  const ap = payoutCalc({ type: "50k Tradovate EOD Trail", startBalance: 50000, balance: 53000, requirements: { minDays: 5, minDailyProfit: 250, consistency: 50 }, summary: { minPayout: 52600 }, days: D([300, 300, 300, 300, 1800]) }, "apex", []);
  if (!(!ap.ok && ap.qual === 5 && ap.items.find((x) => x.k === "cons").ok === false && /consistance/.test(ap.need.join(" ")))) errors.push("payoutCalc : Apex consistance " + JSON.stringify(ap));
  const ap2 = payoutCalc({ type: "50k Tradovate EOD Trail", startBalance: 50000, balance: 53000, requirements: { minDays: 5, minDailyProfit: 250, consistency: 50 }, summary: { minPayout: 52600 }, days: D([-500, 600, 600, 600, 600, 600]) }, "apex", [{ requested: "2026-11-01" }]);
  if (!(ap2.ok && ap2.since === "2026-11-01" && ap2.qual === 5)) errors.push("payoutCalc : Apex depuis le dernier payout " + JSON.stringify(ap2));
  const ts = payoutCalc({ type: "50K Buying Power DLL", stage: "Express Funded", startBalance: 0, balance: 700, days: D([150, 160, 100, 200, 151]) }, "topstep", []);
  if (!(!ts.ok && ts.qual === 4 && !ts.items.some((x) => x.k === "cons"))) errors.push("payoutCalc : Topstep XFA " + JSON.stringify(ts));
  const mf = payoutCalc({ type: "Core", days: D([150, 150, 150, 150, 400]) }, "mffu", []);
  if (!(!mf.ok && mf.items.find((x) => x.k === "cons").label === "Consistance 40 %" && mf.items.find((x) => x.k === "cycle").ok)) errors.push("payoutCalc : MFFU Core " + JSON.stringify(mf));
} catch (e) { errors.push("payoutCalc : " + e.message); }

// cœur du replay (btCore : horloge, buffer, exécution des ordres), extrait d'index.html
try {
  const src = /\/\* btCore:start[^\n]*\n([\s\S]*?)\/\* btCore:end \*\//.exec(html)[1], C = new Function(src + "; return btCore;")();
  const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) errors.push(`btCore.${name} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };
  const bar = (t, o, h, l, c) => [t, o, h, l, c, 0], T = 0.25;
  // limites et stops touchés par le high / low
  eq("trigger limit achat", C.trigger({ type: "Limit", qty: 1, px: 100 }, bar(60, 102, 103, 99.5, 101), T), 100);
  eq("trigger limit achat pas touché", C.trigger({ type: "Limit", qty: 1, px: 100 }, bar(60, 102, 103, 100.25, 101), T), null);
  eq("trigger limit vente", C.trigger({ type: "Limit", qty: -1, px: 105 }, bar(60, 102, 105, 101, 104), T), 105);
  eq("trigger stop achat", C.trigger({ type: "Stop", qty: 1, px: 103 }, bar(60, 102, 103.5, 101, 103), T), 103);
  eq("trigger stop vente", C.trigger({ type: "Stop", qty: -1, px: 100 }, bar(60, 102, 103, 99, 100), T), 100);
  // gaps : limite exécutée à l'ouverture (meilleur prix), stop à l'ouverture (pire prix)
  eq("gap limit achat", C.trigger({ type: "Limit", qty: 1, px: 100 }, bar(60, 98, 99, 97, 98), T), 98);
  eq("gap stop vente", C.trigger({ type: "Stop", qty: -1, px: 100 }, bar(60, 97, 98, 96, 97), T), 97);
  eq("slippage stop achat", C.trigger({ type: "Stop", qty: 1, px: 103, slip: 2 }, bar(60, 102, 104, 101, 103), T), 103.5);
  // anti-lookahead : jamais sur la bougie de pose
  eq("anti-lookahead bougie de pose", C.trigger({ type: "Stop", qty: -1, px: 100, at: 60 }, bar(60, 102, 103, 99, 100), T), null);
  eq("anti-lookahead bougie suivante", C.trigger({ type: "Stop", qty: -1, px: 100, at: 60 }, bar(61, 102, 103, 99, 100), T), 100);
  // SL avant TP dans la même bougie
  eq("evalOrder SL d'abord", C.evalOrder([{ id: 1, bracket: "TP" }, { id: 2 }, { id: 3, bracket: "SL" }]).map((o) => o.id), [3, 1, 2]);
  // horloge : 1× = 60 s de marché par seconde, saut des fermetures
  eq("clockAdvance 1×", C.clockAdvance(1000, 1, 100, 1100), 1006);
  eq("clockAdvance 10×", C.clockAdvance(1000, 10, 1000, 1650), 1600);
  eq("clockAdvance marché fermé", C.clockAdvance(1000, 1, 100, 90000), 90000);
  const raw = [bar(0), bar(60), bar(120), bar(180)];
  eq("cursorAt", C.cursorAt(raw, 0, 130), 2);
  eq("needsMore", [C.needsMore(raw, 0, 100), C.needsMore(raw, 0, 200)], [false, true]);
  // buffer : ajout sur place des seules bougies plus récentes
  const buf = [bar(0), bar(60)]; eq("append", [C.append(buf, [bar(60), bar(120), bar(90), bar(180)]), buf.map((b) => b[0])], [2, [0, 60, 120, 180]]);
  const s1 = Array.from({ length: 120 }, (_, i) => bar(120 + i)); eq("merge1s", C.merge1s([bar(0), bar(60), bar(120)], s1).length, 2 + 120);
  eq("merge1s trop court", C.merge1s([bar(0)], [bar(1)]).length, 1);
  // bus d'événements
  const B = C.bus(), seen = []; const off = B.on("bar", (b) => seen.push(b)); B.emit("bar", 1); off(); B.emit("bar", 2); eq("bus", seen, [1]);
} catch (e) { errors.push("btCore : " + e.message); }

// Fuck Model v1.2 / v4.0 (fmCore, fonctions pures extraites d'index.html)
try {
  const src = /\/\* fmCore:start[^\n]*\n([\s\S]*?)\/\* fmCore:end \*\//.exec(html)[1], F = new Function(src + "; return fmCore;")();
  const sk = (t) => String(Math.floor(t / 86400)), day = (d, rows) => rows.map((r, i) => [d * 86400 + 60 * i, ...r]);
  const bars = [...day(0, [[100, 110, 95, 100], [100, 105, 90, 100]]),
    ...day(1, [[100, 101, 99, 100], [100, 111, 100, 110.5], [110.5, 119, 110, 118], [118, 118, 108, 109], [109, 111, 89, 89.5], [89.5, 90, 80, 81]]),
    ...day(2, [[130, 131, 129, 130]])];
  const sum = (o) => F.v12(bars, sk, o).trades.map((x) => [x.status, x.entry, x.exit, x.pnl.toFixed(2)].join("/")).join(" ");
  const eq = (name, got, want) => { if (got !== want) errors.push(`fmCore.${name} : ${got} au lieu de ${want}`); };
  // 1 trade par niveau : buy stop PDH 110 -> TP 118,5 ; sell stop PDL 90 -> TP 81,5 ; gap au-delà du TP le lendemain = TP loupé
  eq("v12", sum({}), "TP/110/118.5/164.24 TP/90/81.5/164.24 TP (loupé)/130/130/0.00");
  // un niveau pris (TP ou SL) n'est jamais repris : la remontée au-dessus du PDH après le TP ne redéclenche rien
  // (option rearm gardée pour les tests du moteur)
  // réarmement : retour sous le PDH, 2e buy stop stoppé dans la même bougie (baissière : O -> H -> L), puis le sell stop dans la foulée
  eq("v12 réarmement", sum({ rearm: true }), "TP/110/118.5/164.24 SL/110/90/-405.76 TP/90/81.5/164.24 TP (loupé)/130/130/0.00");
  eq("v12 prudent", sum({ rearm: true, path: "prudent" }), "TP/110/118.5/164.24 SL/110/90/-405.76 TP/89.5/81/164.24 TP (loupé)/130/130/0.00");
  const s12 = F.stats(F.v12(bars, sk, { rearm: true }).trades); if (s12.n !== 3 || s12.wins !== 2 || s12.loupe !== 1 || s12.maxRun !== 1) errors.push("fmCore.stats : " + JSON.stringify(s12));
  if (Math.abs(F.beWr(F.D12) - 71.186) > 0.01) errors.push("fmCore.beWr : " + F.beWr(F.D12));
  // v4.0 : gap haussier 100 -> 106 qui traverse 3 Daily High intacts, sortie à la clôture de la 1re bougie m1 (107)
  const w = [...day(7, [[100, 105, 95, 100]]), ...day(8, [[100, 104, 96, 100]]), ...day(9, [[100, 103, 97, 100]]), ...day(12, [[106, 108, 105.5, 107], [107, 107, 90, 91]])];
  eq("v40", F.v40(w, sk, {}).trades.map((x) => x.lvl + ":" + x.pts).join(","), "103:4,104:3,105:2");
  eq("v40 entrée à l'ouverture", F.v40(w, sk, { entry: "open", slip: 2 }).trades.map((x) => x.entry + ":" + x.pts).join(","), "106.5:0.5,106.5:0.5,106.5:0.5");
  // 2 mois max : un Daily High de plus de 60 jours, même intact et traversé, est ignoré
  const old = [...day(1, [[100, 105.5, 95, 100]]), ...w.filter((b) => b[0] >= 7 * 86400)];
  eq("v40 2 mois max", F.v40(old.map((b) => [b[0] < 2 * 86400 ? b[0] : b[0] + 60 * 86400, ...b.slice(1)]), sk, {}).trades.map((x) => x.lvl).join(","), "103,104,105");
  eq("v40 dans les 2 mois", F.v40(old, sk, {}).trades.map((x) => x.lvl).join(","), "103,104,105,105.5");
  eq("v40 sans niveau traversé", String(F.v40([...day(9, [[100, 103, 97, 100]]), ...day(12, [[100.5, 101, 100, 100.5]])], sk, {}).trades.length), "0");
} catch (e) { errors.push("fmCore : " + e.message); }

// v1.66 · Phase 1 salle blanche : retour arrière déterministe (btRewind + vrai code du compte btAcc / btPro + btCore), règles du challenge (btRules), période de session (btSes)
const grab = (k) => { const m = new RegExp(`\\/\\* ${k}:start[\\s\\S]*?\\*\\/\\r?\\n([\\s\\S]*?)\\/\\* ${k}:end \\*\\/`).exec(html); if (!m) throw new Error(`marqueurs ${k}:start / ${k}:end introuvables`); return m[1]; };
const NYP = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const nyT = (d, h, m) => { const [Y, M, Dd] = d.split("-").map(Number), want = Date.UTC(Y, M - 1, Dd, h, m); let g = want; for (let i = 0; i < 3; i++) { const o = {}; NYP.formatToParts(new Date(g)).forEach((x) => (o[x.type] = x.value)); g += want - Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute); } return Math.floor(g / 1000); };
try {
  const core = new Function(grab("btCore") + "; return btCore;")(), RW = new Function(grab("btRewind") + "; return btRewind;")(), accSrc = grab("btAcc"), proSrc = grab("btPro");
  const T0 = nyT("2026-01-05", 9, 0); // 9:00 New York, bougies m1 ; la séance change à 18:00 (clé de séance = jour de NY à +6 h)
  const bars = Array.from({ length: 720 }, (_, i) => { const t = T0 + i * 60, p = (k) => 20000 + 30 * Math.sin(k / 17) + 9 * Math.sin(k / 5) + 0.04 * k, o = p(i - 1), c = p(i); return [t, +o.toFixed(2), +(Math.max(o, c) + 1.5).toFixed(2), +(Math.min(o, c) - 1.5).toFixed(2), +c.toFixed(2), 1]; });
  const sk = (t) => { const o = {}; NYP.formatToParts(new Date((t + 6 * 3600) * 1000)).forEach((x) => (o[x.type] = x.value)); return `${o.year}-${o.month}-${o.day}`; };
  const fresh = () => ({ cfg: { type: "prop", size: 50000, target: 3000, mll: 2000, dll: 1000, cons: 50, payDays: 5, payMin: 150 }, bal: 50000, mll: 48000, eodHigh: 50000, day: null, rpDay: 0, dllHit: false, blown: false, pos: null, orders: [], trades: [], seq: 1 });
  // un « moteur » = le code du compte de index.html (fill, processBar, newDay, proTrack…) exécuté tel quel avec un environnement minimal
  const engine = (beOn) => {
    const ctx = { A: fresh(), S: { raw: bars, cur: 0 }, P: { beOn, beR: 1 }, TICK: 0.25, btCore: core, curSes: null, msg: () => {}, saveAcc: () => {}, sessionKey: sk, slipT: () => 0, curTags: () => [],
      CTR: { NQ: { pv: 20, und: "NQ", fee: 2.8, name: "NQZ26" }, MNQ: { pv: 2, und: "NQ", fee: 0.74, name: "MNQZ26" } }, rnd: (p) => Math.round(p / 0.25) * 0.25,
      isProp: () => ctx.A.cfg.type === "prop", last: () => ctx.S.raw[ctx.S.cur][4], feeOf: (c) => ctx.CTR[c].fee, dom: { oBr: { value: "1" }, oSl: { value: "24" }, oTp: { value: "60" } }, $: (id) => ctx.dom[id] || { value: "" } };
    const api = new Function("ctx", `with (ctx) {\n${accSrc}\n${proSrc}\nreturn { fill, processBar, flatten, syncBrackets, M: () => markers, setM: (v) => { markers = v; } }; }`)(ctx);
    const J = { evs: [], seq: 0 };
    return { ctx, api, J, start(i) { ctx.S.cur = i; RW.start(J, ctx.A, 0, bars[i][0], 0, "origine"); }, commit(t, src) { return RW.commit(J, ctx.A, api.M().length, t, src, 0); } };
  };
  // actions de l'utilisateur, faites après la bougie i (comme dans l'app : on regarde la bougie, puis on agit)
  const pend = (E, type, qty, px) => { const A = E.ctx.A; A.orders.push({ id: A.seq++, ctr: "NQ", type, qty, px: E.ctx.rnd(px), at: bars[E.ctx.S.cur][0] }); };
  const mv = (E, br, d) => { const o = E.ctx.A.orders.find((x) => x.bracket === br); if (o && E.ctx.A.pos) o.px = E.ctx.rnd(o.px + d * Math.sign(E.ctx.A.pos.qty)); }; // glisser le SL / TP (d > 0 = vers le gain)
  const SCRIPT = {
    30: (E) => { E.api.fill("NQ", 2, E.ctx.last() + 0.25, bars[30][0], "Market"); E.api.syncBrackets(); },
    32: (E) => mv(E, "TP", -3),
    120: (E) => pend(E, "Limit", 1, E.ctx.last() - 6),
    180: (E) => pend(E, "Stop", -1, E.ctx.last() - 12),
    260: (E) => { E.ctx.A.orders = E.ctx.A.orders.filter((o) => o.bracket || o.type !== "Stop"); },
    330: (E) => { E.api.fill("NQ", -1, E.ctx.last() - 0.25, bars[330][0], "Market"); E.api.syncBrackets(); },
    331: (E) => mv(E, "SL", -2),
    470: (E) => pend(E, "Limit", 2, E.ctx.last() - 4),
    528: (E) => { if (!E.ctx.A.pos) { E.api.fill("MNQ", 3, E.ctx.last() + 0.25, bars[528][0], "Market"); E.api.syncBrackets(); } },
    529: (E) => { mv(E, "SL", -25); mv(E, "TP", 25); },
    640: (E) => { if (E.ctx.A.pos) E.api.flatten("Flatten"); },
  };
  const run = (E, from, to, skipLast) => { for (let i = from + 1; i <= to; i++) { E.ctx.S.cur = i; E.api.processBar(bars[i]); E.commit(bars[i][0], "bar"); if (SCRIPT[i] && !(skipLast && i === to)) { SCRIPT[i](E); E.commit(bars[i][0], "user"); } } };
  const rewind = (E, i0) => { const t = bars[i0][0], r = RW.back(E.J, t, E.ctx.A); if (!r) return null; E.ctx.A = r.acc; E.api.setM(E.api.M().slice(0, r.nM)); const be = E.ctx.P.beOn; E.ctx.P.beOn = false;
    try { RW.resim(bars, r.from, t, (b, i) => { E.ctx.S.cur = i; E.api.processBar(b); E.commit(b[0], "bar"); }); } finally { E.ctx.P.beOn = be; } E.ctx.S.cur = i0; return r; };
  const state = (E) => JSON.stringify({ a: (({ bal, mll, eodHigh, day, rpDay, dllHit, blown, pos, orders, trades, seq }) => ({ bal, mll, eodHigh, day, rpDay, dllHit, blown, pos, orders, trades, seq }))(E.ctx.A), m: E.api.M() });
  const S0 = 10, I1 = 700, direct = engine(true); direct.start(S0); run(direct, S0, I1);
  const D = JSON.parse(state(direct)).a;
  if (!(D.trades.length >= 3 && D.trades.some((t) => t.be) && direct.J.evs.some((e) => e.type === "seance") && direct.J.evs.some((e) => e.src === "user"))) errors.push("btRewind : scénario de test trop pauvre " + JSON.stringify({ n: D.trades.length, be: D.trades.map((t) => t.be), types: [...new Set(direct.J.evs.map((e) => e.type))] }));
  for (const i0 of [S0, 11, 30, 31, 32, 90, 151, 200, 330, 331, 515, 529, 535, 540, 541, 650, I1]) {
    const E = engine(true); E.start(S0); run(E, S0, I1);
    const ref = engine(true); ref.start(S0); run(ref, S0, i0, true); // replay direct jusqu'à t0 (sans l'action faite sur la bougie t0)
    if (!rewind(E, i0)) { errors.push(`btRewind : retour à la bougie ${i0} refusé`); continue; }
    if (state(E) !== state(ref)) errors.push(`btRewind : revenir à t0 (bougie ${i0}) ≠ replay direct jusqu'à t0`);
    if (E.J.evs.some((e) => e.t > bars[i0][0] || (e.t === bars[i0][0] && e.src === "user"))) errors.push(`btRewind : événements après t0 (bougie ${i0}) non supprimés`);
    if (SCRIPT[i0]) { SCRIPT[i0](E); E.commit(bars[i0][0], "user"); } // l'utilisateur refait son action sur t0, puis rejoue jusqu'à t1
    run(E, i0, I1);
    if (state(E) !== state(direct)) errors.push(`btRewind : rejouer jusqu'à t1, revenir à t0 (bougie ${i0}), rejouer jusqu'à t1 ≠ replay direct ` + JSON.stringify({ got: JSON.parse(state(E)).a.bal, want: D.bal }));
  }
  // breakeven auto activé après coup : la reprise ne l'invente pas (il aurait été un événement du journal)
  for (const i0 of [35, 37, 40, 300, 532, 536]) {
    const E2 = engine(false); E2.start(S0); run(E2, S0, I1); E2.ctx.P.beOn = true; rewind(E2, i0);
    const R2 = engine(false); R2.start(S0); run(R2, S0, i0, true);
    if (state(E2) !== state(R2)) { errors.push(`btRewind : la reprise (bougie ${i0}) a appliqué un breakeven qui n'avait pas eu lieu`); break; }
  }
  // avant le début du journal : refusé ; aperçu de ce qui sera annulé ; plafond du stockage
  const E3 = engine(true); E3.start(100); run(E3, 100, 400);
  if (RW.back(E3.J, bars[50][0], E3.ctx.A) !== null || RW.pick(E3.J.evs, bars[99][0]) !== -1) errors.push("btRewind : retour avant le début du journal accepté");
  const k3 = RW.pick(E3.J.evs, bars[130][0]), d3 = RW.diff(E3.ctx.A, RW.restore(E3.J.evs, k3, E3.ctx.A));
  if (!(d3.n > 0 && d3.trades.length === E3.ctx.A.trades.length - RW.restore(E3.J.evs, k3, E3.ctx.A).trades.length)) errors.push("btRewind.diff : " + JSON.stringify({ n: d3.n, t: d3.trades.length }));
  const J4 = JSON.parse(JSON.stringify(E3.J)), n4 = J4.evs.length; RW.cap(J4, 5);
  if (!(J4.evs.length === 5 && J4.evs[0].src === "origin" && RW.cfgAt(J4.evs, 0) && n4 > 5)) errors.push("btRewind.cap : " + JSON.stringify({ n: J4.evs.length, src: J4.evs[0] && J4.evs[0].src }));
} catch (e) { errors.push("btRewind : " + e.message); }

try {
  const rules = new Function(grab("btRules") + "; return btRules;")(), near = (a, b) => Math.abs(a - b) < 1e-9;
  const cfg = { type: "prop", size: 50000, target: 3000, mll: 2000, dll: 1000, cons: 50 };
  const acc = { cfg, bal: 51500, mll: 48500, rpDay: -200, dllHit: false, blown: false, trades: [{ day: "a", pnl: 1000 }, { day: "b", pnl: 700 }, { day: "c", pnl: -200 }] };
  const R = rules(acc, -300, "c"), by = (id) => R.rows.find((r) => r.id === id);
  // équité 51 200, cumul 1 200, jour −500 ; meilleur jour 1 000 = 83 % du cumul (> 50 %) : il manque 800 $ de profit
  if (!(R.prop && near(R.eq, 51200) && near(by("target").value, 1200) && near(by("target").margin, 1800) && near(by("target").prog, 0.4) && by("target").st === "run")) errors.push("btRules objectif : " + JSON.stringify(by("target")));
  if (!(near(by("dll").value, -500) && near(by("dll").margin, 500) && near(by("dll").prog, 0.5) && by("dll").st === "run")) errors.push("btRules DLL : " + JSON.stringify(by("dll")));
  if (!(near(by("mll").margin, 2700) && by("mll").prog === 0 && by("mll").st === "run")) errors.push("btRules MLL : " + JSON.stringify(by("mll")));
  if (!(by("cons").st === "warn" && near(by("cons").value, 1000 / 1200 * 100) && near(by("cons").need, 800) && near(by("cons").margin, 600 - 1000) && by("cons").prog === 1 && !R.pass)) errors.push("btRules consistance : " + JSON.stringify(by("cons")));
  const R2 = rules({ ...acc, bal: 49000, mll: 48500, rpDay: -900 }, -150, "c"), m2 = R2.rows.find((r) => r.id === "mll"), d2 = R2.rows.find((r) => r.id === "dll");
  if (!(near(m2.margin, 350) && near(m2.prog, 1650 / 2000) && m2.st === "warn" && d2.st === "ko" && near(d2.margin, -50))) errors.push("btRules MLL / DLL proches : " + JSON.stringify({ m2, d2 }));
  const R3 = rules({ cfg, bal: 53400, mll: 50000, rpDay: 0, trades: [{ day: "a", pnl: 1200 }, { day: "b", pnl: 1100 }, { day: "c", pnl: 1100 }] }, 0, "d");
  if (!(R3.pass && R3.rows.every((r) => r.st !== "ko") && R3.rows.find((r) => r.id === "cons").st === "ok" && near(R3.rows.find((r) => r.id === "cons").margin, 1700 - 1200))) errors.push("btRules réussite : " + JSON.stringify(R3));
  if (rules({ ...acc, blown: true }, 0, "c").rows.find((r) => r.id === "mll").st !== "ko") errors.push("btRules : compte cramé non signalé");
  const C = rules({ ...acc, cfg: { ...cfg, type: "classic" } }, 0, "c"); if (C.prop || C.rows.length) errors.push("btRules : compte classique avec des règles");
  // v1.145.0 : DLL 0 et consistance 0 = règles absentes, jours minimum, nom de la MLL statique
  const R4 = rules({ cfg: { ...cfg, dll: 0, cons: 0, minDays: 3, mllType: "static" }, bal: 53400, mll: 48000, rpDay: 0, trades: [{ day: "a", pnl: 3000 }, { day: "b", pnl: 400 }] }, 0, "c");
  if (!(R4.rows.map((r) => r.id).join() === "target,mll,days" && R4.rows[1].name.includes("statique") && !R4.pass && R4.rows[2].margin === 1)) errors.push("btRules sans DLL ni consistance : " + JSON.stringify(R4.rows.map((r) => [r.id, r.st, r.margin])));
  if (!rules({ cfg: { ...cfg, dll: 0, cons: 0, minDays: 2 }, bal: 53400, mll: 48000, rpDay: 0, trades: [{ day: "a", pnl: 3000 }, { day: "b", pnl: 400 }] }, 0, "c").pass) errors.push("btRules : réussite sans consistance refusée");
} catch (e) { errors.push("btRules : " + e.message); }

// v1.145.0 · modèles de règles prop firm (PFR) : seuils fin de journée / intraday / statique, arrêt du trailing, objectif relevé par la consistance, jours minimum
try {
  const PF = new Function(grab("pfRules") + "; return PFR;")(), near = (a, b) => Math.abs(a - b) < 1e-9;
  const ts = PF.rules("ts-tc", 50000); if (!(ts.target === 3000 && ts.mll === 2000 && ts.dll === 1000 && ts.mllType === "eod" && ts.lock === 0 && ts.cons === 50 && ts.minDays === 2)) errors.push("PFR Topstep 50K : " + JSON.stringify(ts));
  if (PF.fit("ph-fund", 25000) !== 50000 || PF.fit("ts-static", 150000) !== 50000 || PF.name("mf-rapid", 25000) !== "MFFU · Rapid 25K") errors.push("PFR tailles : fit / name");
  if (!PF.T.every((t) => Object.values(t.s).every((v) => v.length === 3 && v[0] > 0 && v[1] > 0 && v[2] >= 0) && ["eod", "intraday", "static"].includes(t.mll))) errors.push("PFR : modèle mal formé");
  if (!PF.same("ap-intra", 50000, { ...PF.rules("ap-intra", 50000) }) || PF.same("ap-intra", 50000, { ...PF.rules("ap-intra", 50000), lock: 0 }) || PF.same("ts-tc", 50000, { ...PF.rules("ts-tc", 50000), dll: 0 })) errors.push("PFR.same");
  // fin de journée, arrêt au départ : 50 000 → 51 500 → 52 400 : seuil 48 000 → 49 500 → 50 000 (arrêté), puis ne redescend pas
  const c1 = { mll: 2000, mllType: "eod", lock: 0 }, R1 = { eodHigh: 50000, mll: 48000 };
  PF.eod(c1, R1, 50000, 51500); const m1 = R1.mll; PF.eod(c1, R1, 50000, 52400); const m2 = R1.mll; PF.eod(c1, R1, 50000, 49000);
  if (!(m1 === 49500 && m2 === 50000 && R1.mll === 50000)) errors.push(`PFR fin de journée : ${m1} / ${m2} / ${R1.mll}`);
  // arrêt à départ + 100 (MFFU, Tradeify Select) et sans arrêt (Apex, Phidias)
  const R2 = { eodHigh: 50000, mll: 48000 }; PF.eod({ ...c1, lock: 100 }, R2, 50000, 53000); const R3 = { eodHigh: 50000, mll: 48000 }; PF.eod({ ...c1, lock: null }, R3, 50000, 53000);
  if (!(R2.mll === 50100 && R3.mll === 51000)) errors.push(`PFR arrêt du trailing : ${R2.mll} / ${R3.mll}`);
  // statique : jamais bougé ; intraday : suit le plus haut de l'équité, pas la clôture ; fin de journée : intra sans effet
  const R5 = { eodHigh: 50000, mll: 48000, peak: 50000 }; PF.eod({ ...c1, mllType: "static" }, R5, 50000, 55000); PF.intra({ ...c1, mllType: "static" }, R5, 50000, 55000);
  const R6 = { eodHigh: 50000, mll: 48000, peak: 50000 }, ci = { mll: 2000, mllType: "intraday", lock: null }; PF.intra(ci, R6, 50000, 50800); PF.intra(ci, R6, 50000, 50300); PF.eod(ci, R6, 50000, 52000);
  const R7 = { eodHigh: 50000, mll: 48000, peak: 50000 }; PF.intra(c1, R7, 50000, 51000);
  if (!(R5.mll === 48000 && R6.mll === 48800 && R6.peak === 50800 && R7.mll === 48000)) errors.push(`PFR statique / intraday : ${R5.mll} / ${R6.mll} / ${R7.mll}`);
  // réussite : objectif 3 000, consistance 50 % → meilleur jour 2 200 relève l'objectif à 4 400 ; 2 jours min.
  const cs = { target: 3000, cons: 50, minDays: 2 };
  const E1 = PF.evaluate(cs, { start: 50000, bal: 53100, days: { a: 2200, b: 900 } }), E2 = PF.evaluate(cs, { start: 50000, bal: 54500, days: { a: 2200, b: 900, c: 1400 } });
  const E3 = PF.evaluate(cs, { start: 50000, bal: 53200, days: { a: 3200 } }), E4 = PF.evaluate({ target: 3000, cons: 0, minDays: 1 }, { start: 50000, bal: 53200, days: { a: 3200 } }), E5 = PF.evaluate({ target: 0 }, { start: 50000, bal: 60000, days: { a: 10000 } });
  if (!(near(E1.need, 4400) && !E1.pass && !E1.consOk && E2.pass && E2.consOk && E2.nDays === 3 && !E3.pass && E4.pass && near(E4.need, 3000) && !E5.pass)) errors.push("PFR réussite : " + JSON.stringify({ E1, E2, E3, E4, E5 }));
  if (!(PF.mllTxt({ mllType: "eod", lock: 100 }).includes("+ 100") && PF.mllTxt({ mllType: "intraday", lock: null }).includes("sans arrêt") && PF.mllTxt({ mllType: "static" }) === "statique")) errors.push("PFR.mllTxt");
} catch (e) { errors.push("PFR : " + e.message); }

try {
  const SS = new Function(grab("btSes") + "; return btSes;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`btSes.${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  eq("+1 jour", SS.addPeriod("2026-01-05", "d"), "2026-01-06"); eq("+1 semaine", SS.addPeriod("2026-01-05", "w"), "2026-01-12"); eq("+1 mois", SS.addPeriod("2026-12-15", "m"), "2027-01-15");
  eq("+1 mois fin de mois", SS.addPeriod("2026-01-31", "m"), "2026-02-28"); eq("+1 mois bissextile", SS.addPeriod("2028-01-31", "m"), "2028-02-29"); eq("date invalide", SS.addPeriod("x", "d"), null);
  eq("fin automatique", SS.period({ start: "2026-01-05", auto: true, end: "2026-01-09" }), { ok: true, start: "2026-01-05", end: null });
  eq("fin datée", SS.period({ start: "2026-01-05", end: "2026-02-05" }), { ok: true, start: "2026-01-05", end: "2026-02-05" });
  eq("fin avant le départ", SS.period({ start: "2026-01-05", end: "2026-01-02" }).ok, false);
  eq("départ hors des données", SS.period({ start: "2023-01-05", min: "2023-07-03", max: "2026-11-18", auto: true }).ok, false);
  const days = SS.weekdays("2026-01-01", "2026-01-31");
  eq("jours ouvrés", [days.length, days[0], days[1], days[days.length - 1]], [22, "2026-01-01", "2026-01-02", "2026-01-30"]);
  eq("tirage borne basse", SS.pickDay(days, "2026-01-10", "2026-01-20", () => 0), "2026-01-12"); eq("tirage borne haute", SS.pickDay(days, "2026-01-10", "2026-01-20", () => 0.9999999), "2026-01-20");
  eq("tirage sans jour", SS.pickDay(days, "2026-02-01", null, Math.random), null);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), drawn = new Set();
  for (let i = 0; i < 300; i++) { const d = SS.pickDay(days, "2026-01-08", "2026-01-23", rnd); drawn.add(d); if (!(d >= "2026-01-08" && d <= "2026-01-23" && days.includes(d))) { errors.push("btSes.pickDay hors bornes : " + d); break; } }
  if (drawn.size !== 12) errors.push("btSes.pickDay : tous les jours des bornes devraient sortir (" + drawn.size + " / 12)");
  eq("fin de session (17:00 NY)", [SS.endT("2026-01-06", nyT) === nyT("2026-01-06", 17, 0), SS.over(nyT("2026-01-06", 16, 59), "2026-01-06", nyT), SS.over(nyT("2026-01-06", 18, 0), "2026-01-06", nyT), SS.over(nyT("2026-03-01", 9, 0), null, nyT), SS.endT(null, nyT)], [true, false, true, false, null]);
} catch (e) { errors.push("btSes : " + e.message); }

// v1.67 · Phase 1b salle blanche (pages du Backtesteur) : actifs des CSV, coûts par défaut, corbeille, trades backtest, chiffres d'une stratégie, temps passé, presets, routage
try {
  const N = new Function(grab("btNav") + "; return btNav;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`btNav.${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const day = (t) => new Date(t * 1000).toISOString().slice(0, 10), U = { MNQ: "NQ", MES: "ES" }, und = (k) => U[k] || k, ORD = ["NQ", "ES", "MNQ", "MES"];
  // 1. actifs : seulement ceux qui ont des bougies m1 ; micro sans fichier = bougies du sous-jacent ; autres symboles signalés à part
  const t0 = Date.UTC(2023, 6, 3, 13) / 1000, t1 = Date.UTC(2026, 10, 18, 21) / 1000, s1 = [t1 - 4 * 86400, t1];
  const A1 = N.assets({ syms: { NQ: { m1: [t0, t1], s1: null }, ES: { m1: [t0 + 86400, t1], s1 }, MES: { m1: null, s1 }, YM: { m1: [t0, t1] }, CL: { m1: null, s1 } } }, ORD, und, day);
  eq("assets", A1.list.map((a) => [a.sym, a.min, a.max, a.via]), [["NQ", "2023-07-03", "2026-11-18", null], ["ES", "2023-07-04", "2026-11-18", null], ["MNQ", "2023-07-03", "2026-11-18", "NQ"], ["MES", "2023-07-04", "2026-11-18", "ES"]]);
  eq("assets 1 s", [A1.list[1].s1, A1.list[3].s1, A1.list[0].s1], [{ min: "2026-11-14", max: "2026-11-18" }, { min: "2026-11-14", max: "2026-11-18" }, null]);
  eq("assets autres symboles", A1.other, ["YM"]); eq("assets vides", [N.assets(null, ORD, und, day).list, N.assets({ syms: { ES: { s1 } } }, ORD, und, day).list], [[], []]);
  // 2. coûts : lignes proposées (actifs des CSV, frais par défaut, 1 tick), enregistrées (nettoyées), coûts de la session (désactivés = prix brut)
  const def = (k) => ({ NQ: 2.8, ES: 2.8, MNQ: 0.74, MES: 0.74 })[k];
  eq("costRows proposées", N.costRows(null, ["NQ", "MES"], def), [{ sym: "NQ", spread: 1, fee: 2.8 }, { sym: "MES", spread: 1, fee: 0.74 }]);
  eq("costRows enregistrées", N.costRows({ rows: [{ sym: "NQ", spread: 2, fee: 4 }, { sym: "ES", spread: -1, fee: "" }, null, { spread: 1 }] }, ["NQ"], def), [{ sym: "NQ", spread: 2, fee: 4 }, { sym: "ES", spread: 0, fee: 2.8 }]);
  const R1 = [{ sym: "NQ", spread: 2, fee: 4 }, { sym: "MNQ", spread: 1, fee: 1.5 }];
  eq("costCfg", N.costCfg(R1, ["NQ", "ES", "MNQ"], { slip: 2.6, def }), { fees: { NQ: 4, ES: 2.8, MNQ: 1.5 }, spreads: { NQ: 2, ES: 1, MNQ: 1 }, slip: 3, feeBig: 4, feeMic: 1.5 });
  eq("costCfg prix brut", N.costCfg(R1, ["ES"], { fee: false, spread: false, def }), { fees: { ES: 0 }, spreads: { ES: 0 }, slip: 0, feeBig: 0, feeMic: 0 });
  eq("costCfg micro absent", N.costCfg(R1, ["ES"], { def }).feeMic, 0.74);
  eq("slippage", [N.slipOf("0"), N.slipOf("2"), N.slipOf("fix", 3.4), N.slipOf("fix", -2), N.slipLvl(1), N.slipLvl(4)], [0, 2, 3, 0, { lvl: "1", n: 1 }, { lvl: "fix", n: 4 }]);
  // 3. corbeille : supprimer = déplacer (date gardée), restaurer à sa place, purger ; clés exactes de la session (x1 ≠ x12), copie de clés, pages
  const L0 = [{ id: "x3", name: "c", created: "2026-11-03" }, { id: "x1", name: "a", created: "2026-11-01" }], d1 = N.trash.del(L0, [], "x3", "2026-11-19T10:00:00Z");
  eq("trash.del", [d1.list.map((r) => r.id), d1.bin.map((r) => [r.id, r.deletedAt])], [["x1"], [["x3", "2026-11-19T10:00:00Z"]]]);
  const r1 = N.trash.restore([{ id: "x4", created: "2026-11-04" }, ...d1.list], d1.bin, "x3");
  eq("trash.restore", [r1.list.map((r) => r.id), r1.bin.length, "deletedAt" in r1.list[1]], [["x4", "x3", "x1"], 0, false]);
  eq("trash.del inconnu", N.trash.del(L0, [], "zz", ""), null); eq("trash.purge", N.trash.purge(d1.bin, "x3"), []);
  const K = ["bt-ses", "bt-ses-x1", "bt-ses-x1-ev", "bt-ses-x12", "bt-ses-x12-ev", "bt-draw-ses-x1-NQ", "bt-draw-ses-x1-NQ-f", "bt-draw2-ses-x1-ES", "bt-draw-ses-x12-NQ", "bt-ses-cur", "bt-acc"];
  eq("trash.keys", N.trash.keys("x1", K), ["bt-ses-x1", "bt-ses-x1-ev", "bt-draw-ses-x1-NQ", "bt-draw-ses-x1-NQ-f", "bt-draw2-ses-x1-ES"]);
  eq("trash.rekey", N.trash.keys("x1", K).map((k) => N.trash.rekey(k, "x1", "y9")), ["bt-ses-y9", "bt-ses-y9-ev", "bt-draw-ses-y9-NQ", "bt-draw-ses-y9-NQ-f", "bt-draw2-ses-y9-ES"]);
  const B25 = Array.from({ length: 25 }, (_, i) => ({ id: "b" + i, deletedAt: "2026-11-" + String(i + 1).padStart(2, "0") })), pg2 = N.trash.page(B25, 9, 20);
  eq("trash.page", [pg2.page, pg2.pages, pg2.total, pg2.rows.length, pg2.rows[0].id, N.trash.page(B25, 0, 20).rows[0].id, N.trash.page([], 3, 20).pages], [1, 2, 25, 5, "b4", "b24", 1]);
  // 4. trades backtest : doublons (copie d'un compte) gardés une fois dans la 1re source, $ / % / R, filtres, tri
  const CT = { NQ: { pv: 20 }, MNQ: { pv: 2 } }, tr = (id, side, entry, exit, tIn, pnl, r0, extra) => ({ id, ctr: "NQ", side, qty: 1, entry, exit, tIn, tOut: tIn + 600, pnl, r0, tags: [], ...(extra || {}) });
  const ta = tr(1, "Long", 100, 110, 1e9, 197.2, 10), tb = tr(2, "Short", 120, 125, 1e9 + 3600, -102.8, 5, { tags: ["FVG"], note: "trop tôt" }), tc = tr(3, "Long", 130, 130.25, 1e9 + 7200, 2.2, null);
  const SRC = [{ type: "ses", id: "x1", name: "Session A", strat: "SB AM", start: 50000, trades: [ta, tb] }, { type: "base", id: "base", name: "Base", strat: "", start: 100000, trades: [tc, { ...ta, id: 9 }] },
    { type: "snap", id: "s1", name: "Snap", strat: "NWOG", start: 50000, trades: [{ ...tc, id: 7 }, { tOut: null }] }, { type: "rec", id: "j1", name: "Rec", start: 50000, trades: [{ ...tb, id: undefined, pnl: -102.8 }] }];
  const T = N.collect(SRC, CT);
  eq("collect doublons", T.map((t) => t.key), ["ses:x1:1", "ses:x1:2", "base:base:3"]);
  eq("collect $ % R", [T[0].R, T[0].pct, T[1].R, T[2].R, T[2].pct], [197.2 / 200, 197.2 / 50000, -102.8 / 100, null, 2.2 / 100000]);
  eq("outcome", T.map((t) => N.outcome(t)), ["w", "l", "w"]); eq("outcome sans stop", N.outcome({ R: null, pnl: 0.5 }), "be"); eq("outcome breakeven R", N.outcome({ R: 0.08, pnl: 16 }), "be");
  { const be = tr(20, "Long", 100, 100, 1e9, -2.8, 10), tp = tr(21, "Long", 100, 110, 1e9 + 900, 197.2, 10); // v1.137 : sortie au prix d'entrée = BE (même négatif à cause des frais) ; BE + 1 TP = 100 % de win rate
    eq("outcome BE frais", N.outcome(be), "be"); const sb = N.stats(N.collect([{ type: "ses", id: "z", name: "Z", start: 50000, trades: [be, tp] }], CT)); eq("stats BE + TP", [sb.wins, sb.losses, sb.be, sb.wr], [1, 0, 1, 1]); }
  const f = (o) => N.filter(T, { dayOf: day, ...o }).map((t) => t.key.split(":")[2]);
  eq("filter", [f({}), f({ src: [] }), f({ src: ["base:base"] }), f({ side: "Short" }), f({ res: "w" }), f({ strat: ["sb am"] }), f({ q: "TROP" }), f({ q: "fvg" }), f({ from: day(1e9 + 7800), to: day(1e9 + 7800) })],
    [["1", "2", "3"], [], ["3"], ["2"], ["1", "3"], ["1", "2"], ["2"], ["2"], ["1", "2", "3"]]);
  eq("sort", [N.sort(T, "pnl", "desc").map((t) => t.pnl), N.sort(T, "R", "asc").map((t) => t.R === null ? null : +t.R.toFixed(3)), N.sort(T, "date", "asc").map((t) => t.tIn - 1e9)], [[197.2, 2.2, -102.8], [null, -1.028, 0.986], [0, 3600, 7200]]);
  // 5. chiffres d'une stratégie : win rate hors breakeven, R:R moyen, drawdown max du P&L cumulé
  const tz = (pnl, k, R) => ({ pnl, tIn: k, tOut: k + 1, R: R === undefined ? pnl / 100 : R, side: pnl > 0 ? "Long" : "Short" });
  const S5 = N.stats([tz(300, 1), tz(-100, 2), tz(-200, 3), tz(5, 4), tz(400, 5), tz(-100, 6)]);
  eq("stats", [S5.n, S5.wins, S5.losses, S5.be, S5.wr, S5.pnl, S5.avgW, S5.avgL, +S5.rr.toFixed(4), S5.mdd, S5.curve, S5.buys, S5.sells], [6, 2, 3, 1, 0.4, 305, 350, 400 / 3, 2.625, 300, [0, 300, 200, 0, 5, 405, 305], 3, 3]);
  eq("stats vides", [N.stats([]).wr, N.stats([]).rr, N.stats([tz(50, 1)]).rr, N.stats([tz(-50, 1)]).mdd], [null, null, Infinity, 50]);
  // 6. stratégies : fiches + noms tapés dans les sessions (reliés par le nom, alias après renommage, noms retirés)
  const ST = N.strategies({ list: [{ id: "st1", name: "SB AM", alias: ["Silver Bullet"], rules: ["1st FVG"] }], hide: ["vieux modèle"] }, [{ name: "silver  bullet", n: 2 }, { name: "NWOG", n: 1 }, { name: "Vieux modèle", n: 3 }, { name: "  ", n: 1 }, { name: "nwog", n: 1 }]);
  eq("strategies", ST.map((s) => [s.id, s.name, s.saved, s.n, s.names]), [["st1", "SB AM", true, 2, ["sb am", "silver bullet"]], ["n" + N.hash("nwog"), "NWOG", false, 2, ["nwog"]]]);
  eq("linked", [N.linked(ST[0], "Silver Bullet"), N.linked(ST[0], "SB  AM"), N.linked(ST[0], ""), N.linked(ST[1], "SB AM")], [true, true, false, false]);
  eq("uniqueName", [N.uniqueName("A (copie)", ["a (copie)", "A (copie) 2"]), N.uniqueName("B", ["A"]), N.uniqueName("", [])], ["A (copie) 3", "B", "Stratégie"]);
  // 7. progression : semaine depuis le lundi, mois depuis le 1er (jours de New York) ; trades d'avant le suivi seulement dans « Tout »
  eq("since", [N.since("week", "2026-11-19"), N.since("week", "2026-11-16"), N.since("week", "2026-11-22"), N.since("month", "2026-11-19"), N.since("all", "2026-11-19")], ["2026-11-16", "2026-11-16", "2026-11-16", "2026-11-01", null]);
  const log = { d: {} }; N.addTime(log, "2026-11-10", "base", 600, 1200); N.addTime(log, "2026-11-17", "x1", 300, 3600); N.addTime(log, "2026-11-17", "x1", 60, 0); N.addTime(log, "2026-11-18", "base", 0, 60);
  const TT = [{ ...T[0] }, { ...T[1] }, { ...T[2] }];
  eq("markTrades", [N.markTrades(log, [ta], "2026-11-17"), N.markTrades(log, [ta, tb], "2026-11-18"), N.markTrades(log, [{ ...ta, id: 99 }], "2026-11-19")], [1, 1, 0]);
  const pw = N.progress(log, TT, "week", "2026-11-19"), pm = N.progress(log, TT, "month", "2026-11-19"), pa = N.progress(log, TT, "all", "2026-11-19");
  eq("progress", [[pw.real, pw.market, pw.days, pw.n, pw.buys, pw.sells], [pm.real, pm.market, pm.days, pm.n], [pa.real, pa.n, pa.wr]], [[360, 3660, 1, 2, 1, 1], [960, 4860, 2, 2], [960, 3, 2 / 3]]);
  eq("marketStep", [N.marketStep(null, 60), N.marketStep(60, 120), N.marketStep(60, 61), N.marketStep(60, 86400), N.marketStep(120, 60)], [0, 60, 1, 60, 0]);
  // v1.68 (livraison B) · TDB-01 / 02 : filtre d'activité, jours d'entraînement (au moins 5 min), série, objectif, win rate dans le temps, trades par actif
  const ck = (c) => (c === "base" ? "backtest" : c === "x1" ? "challenge" : null), TK = TT.map((t, i) => ({ ...t, kind: i === 1 ? "challenge" : "backtest" }));
  const pk = N.progress(log, TK, "all", "2026-11-19", { kind: "challenge", ctxKind: ck }), pb = N.progress(log, TK, "all", "2026-11-19", { kind: "backtest", ctxKind: ck });
  eq("progress activité", [[pk.real, pk.market, pk.days, pk.n], [pb.real, pb.market, pb.days, pb.n]], [[360, 3600, 1, 1], [600, 1260, 1, 2]]);
  eq("kindOf", [N.kindOf("challenge"), N.kindOf("free"), N.kindOf(undefined), N.kindOf(null)], ["challenge", "backtest", "backtest", "backtest"]);
  eq("dayAdd", [N.dayAdd("2026-11-30", 1), N.dayAdd("2026-03-01", -1), N.dayAdd("2026-11-08", 7)], ["2026-12-01", "2026-02-28", "2026-11-15"]);
  eq("daily", N.daily(log, "2026-11-16", "2026-11-19").map((x) => [x.day.slice(8), x.real, x.market]), [["16", 0, 0], ["17", 360, 3600], ["18", 0, 60], ["19", 0, 0]]);
  const lg = { d: {} }; ["2026-11-10", "2026-11-11", "2026-11-12", "2026-11-16", "2026-11-17", "2026-11-18"].forEach((d) => N.addTime(lg, d, "base", 400, 0)); N.addTime(lg, "2026-11-13", "base", 120, 0); N.addTime(lg, "2026-11-19", "x1", 900, 0);
  const sk = (today, o) => { const r = N.streak(lg, today, o); return [r.cur, r.best, r.today]; };
  eq("streak", [sk("2026-11-19"), sk("2026-11-20"), sk("2026-11-21"), sk("2026-11-18"), sk("2026-11-19", { kind: "backtest", ctxKind: ck })], [[4, 4, true], [4, 4, false], [0, 4, false], [3, 3, true], [3, 3, false]]);
  const gd = N.goal(lg, { mode: "day", h: 0.5 }, "2026-11-19"), gw = N.goal(lg, { mode: "week", h: 1 }, "2026-11-19"), g0 = N.goal(lg, null, "2026-11-19");
  eq("goal", [[gd.mode, gd.done, gd.target, +gd.pct.toFixed(3)], [gw.mode, gw.from, gw.done, gw.target, +gw.pct.toFixed(3)], [g0.mode, g0.target, g0.pct]], [["day", 900, 1800, 0.5], ["week", "2026-11-16", 2100, 3600, 0.583], ["day", 0, 0]]);
  eq("goal sans effet sur la série", [N.streak(lg, "2026-11-19").cur], [4]);
  const W3 = [{ ...TK[0], tk: "a" }, { ...TK[1], tk: "b" }, { ...TK[2], tk: "c" }, { ...TK[0], tk: "d" }];
  eq("wrSeries", N.wrSeries(W3, { a: "2026-11-17", b: "2026-11-17", c: "2026-11-18" }, null, "2026-11-19").map((x) => [x.day.slice(8), x.n, x.w, x.l, x.wr, x.cum]), [["17", 2, 1, 1, 0.5, 0.5], ["18", 1, 1, 0, 1, 2 / 3]]);
  eq("wrSeries période", N.wrSeries(W3, { a: "2026-11-17", c: "2026-11-18" }, "2026-11-18", "2026-11-19").map((x) => x.day), ["2026-11-18"]);
  const BA = N.byAsset([{ ...TK[0], ctr: "ES" }, TK[1], TK[2], { ...TK[2], ctr: "YM" }, { ...TK[0], ctr: "MNQ" }], ["NQ", "ES", "MNQ", "MES"]);
  eq("byAsset", BA.map((x) => [x.ctr, x.n, x.wins, x.losses, x.wr]), [["NQ", 2, 1, 1, 0.5], ["ES", 1, 1, 0, 1], ["MNQ", 1, 1, 0, 1], ["YM", 1, 1, 0, 1]]);
  // STR-01 : trades d'une stratégie (nom de la session ou ajout à la main), checklist des règles
  const sA = N.strategies({ list: [{ id: "st1", name: "SB AM", manual: [T[2].tk] }] }, [])[0];
  eq("stratTrades", N.stratTrades(T, sA).map((t) => [t.key, t.via]), [["ses:x1:1", "nom"], ["ses:x1:2", "nom"], ["base:base:3", "ajout"]]);
  eq("checks", [N.checks({ checks: { r1: true, r3: true, rx: true } }, [{ id: "r1" }, { id: "r2" }, { id: "r3" }]), N.checks({}, []), N.checks(null, [{ id: "r1" }])], [{ done: 2, total: 3 }, { done: 0, total: 0 }, { done: 0, total: 1 }]);
  eq("rulesBy", N.rulesBy([{ id: "a", cat: "sortie", text: "TP" }, { id: "b", cat: "entree", text: "FVG" }, { id: "c", cat: "zz", text: "?" }, { id: "d", cat: "entree", text: "MSS" }]).map((g) => [g.k, g.rules.map((r) => r.id)]), [["entree", ["b", "d"]], ["sortie", ["a"]], ["autre", ["c"]]]);
  // JRN-08 : groupes de tags, tags libres, recherche, ordre
  const TG = [{ id: "g1", name: "Setups", color: "#2962ff", tags: [{ name: "FVG" }, { name: "OB", color: "#ff9800" }] }, { id: "g2", name: "Erreurs", color: "#ef5350", tags: [{ name: "Trop tôt" }, { name: "fvg" }] }];
  const TM = N.tagMap(TG); eq("tagMap", [TM.get("fvg"), TM.get("ob").color, TM.get("trop tôt").group, TM.has("x")], [{ name: "FVG", color: "#2962ff", group: "g1" }, "#ff9800", "g2", false]);
  eq("tagsFree", N.tagsFree(["fvg", "News ", "news", "A+", "OB"], TG), ["A+", "News"]);
  eq("tagFind", [N.tagFind(TG, "err").map((g) => [g.id, g.tags.length]), N.tagFind(TG, "fv").map((g) => [g.id, g.tags.map((t) => t.name)]), N.tagFind(TG, "").length, N.tagFind(TG, "zz")], [[["g2", 2]], [["g1", ["FVG"]], ["g2", ["fvg"]]], 2, []]);
  eq("move", [N.move([1, 2, 3], 0, 1), N.move([1, 2, 3], 2, -1), N.move([1, 2, 3], 0, -1), N.move([1, 2, 3], 2, 1)], [[2, 1, 3], [1, 3, 2], [1, 2, 3], [1, 2, 3]]);
  // JRN-07 : modèles (champs remplacés, ajout à la note), checklists posées sur un trade, liste filtrée
  eq("tplFill", N.tplFill("{contrat} {sens} {date} {session} {strategie} {resultat} {autre}", { contrat: "NQZ26", sens: "Long", date: "17/11/2026 09:31", session: "S1", strategie: "SB", resultat: "+$100.00" }), "NQZ26 Long 17/11/2026 09:31 S1 SB +$100.00 {autre}");
  eq("noteApply", [N.noteApply("", "B"), N.noteApply("A  \n", "B"), N.noteApply("A", ""), N.noteApply(null, null)], ["B", "A\n\nB", "A", ""]);
  const LA = N.listAdd([{ id: "c1", name: "X", items: [{ t: "a", ok: true }] }], { id: "c2", name: "Contrôle", items: ["DLL ok", " ", "Taille ok"] });
  eq("listAdd", [LA.map((x) => [x.id, x.items.length]), N.listAdd(LA, { id: "c2", items: ["z"] }).length, N.listAdd(null, null)], [[["c1", 1], ["c2", 2]], 2, []]);
  eq("listCount", [N.listCount(LA), N.listCount(null)], [{ done: 1, total: 3 }, { done: 0, total: 0 }]);
  const TP = [{ id: "b1", name: "Review", type: "note", content: "Plan respecté", fav: false }, { id: "b2", name: "Contrôle prop", type: "checklist", items: ["DLL"], fav: true }, { id: "u1", name: "Ma note", type: "note", content: "x", fav: false }];
  eq("tplList", [N.tplList(TP, {}).map((t) => t.id), N.tplList(TP, { q: "dll" }).map((t) => t.id), N.tplList(TP, { fav: true }).map((t) => t.id), N.tplList(TP, { type: "note" }).map((t) => t.id), N.tplList(TP, { q: "PLAN" }).map((t) => t.id)], [["b2", "u1", "b1"], ["b2"], ["b2"], ["u1", "b1"], ["b1"]]);
  // 8. presets de session : sans le nom ni la date de départ ; appliqués sur le brouillon
  const pv = N.presetOf({ kind: "prop", name: "X", from: "2026-01-05", size: 100000, rules: { target: 6000 }, assets: ["NQ"], fee: false, slipLvl: "fix", slipN: 3, err: "!" });
  eq("presetOf", pv, { kind: "prop", size: 100000, rules: { target: 6000 }, assets: ["NQ"], fee: false, slipLvl: "fix", slipN: 3 });
  const dr = N.presetApply({ kind: "bt", name: "Ma session", from: "2026-11-17", assets: ["ES"], fee: true }, pv); pv.rules.target = 1;
  eq("presetApply", [dr.kind, dr.name, dr.from, dr.assets, dr.fee, dr.rules.target], ["prop", "Ma session", "2026-11-17", ["NQ"], false, 6000]);
  // 9. routage
  eq("route", ["", "sessions", "trades", "analytique", "strategies", "strategies/st1", "parametres", "parametres/spreads", "parametres/zz", "chart", "zz"].map((p) => N.path(N.route(p))), ["", "sessions", "trades", "analytique", "strategies", "strategies/st1", "parametres/backtesting", "parametres/spreads", "parametres/backtesting", "chart", ""]);
  eq("route v1.68", ["strategies/st1/regles", "strategies/st1/docs", "strategies/st1/trades", "strategies/st1/zz", "parametres/journal", "parametres/modeles"].map((p) => N.path(N.route(p))), ["strategies/st1/regles", "strategies/st1/docs", "strategies/st1/trades", "strategies/st1", "parametres/journal", "parametres/modeles"]);
} catch (e) { errors.push("btNav : " + e.message); }

// v1.67.1 : heures à droite de la dernière bougie (btFut) — créneaux des bougies à venir, marché CME fermé sauté, aucune donnée
try {
  const F = new Function(grab("btFut") + "; return btFut;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`btFut.${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const at = (d0) => (n, h, m) => `+${n}j ${h}:${String(m).padStart(2, "0")}`; // heure absolue lisible pour les tests de reopen
  eq("reopen CME", [[1, 10, 0], [1, 17, 30], [5, 16, 59], [5, 17, 0], [6, 12, 0], [0, 10, 0], [0, 18, 0], [4, 17, 0]].map(([wd, h, mi]) => F.reopen({ wd, h, mi }, false, at())), [null, "+0j 18:00", null, "+2j 18:00", "+1j 18:00", "+0j 18:00", null, "+0j 18:00"]);
  eq("reopen RTH", [[1, 9, 0], [1, 9, 30], [1, 16, 14], [1, 16, 15], [5, 16, 20], [6, 10, 0], [0, 20, 0], [3, 12, 0]].map(([wd, h, mi]) => F.reopen({ wd, h, mi }, true, at())), ["+0j 9:30", null, null, "+1j 9:30", "+3j 9:30", "+2j 9:30", "+1j 9:30", null]);
  // calendrier réel (heure de New York) construit comme futCal : m1, H4 aligné sur 18:00, séances quotidiennes ; marché fermé sauté d'un coup
  const nyo = (t) => { const o = {}; NYP.formatToParts(new Date(t * 1000)).forEach((x) => (o[x.type] = x.value)); const d = `${o.year}-${o.month}-${o.day}`; return { d, wd: new Date(d + "T12:00:00Z").getUTCDay(), h: +o.hour, mi: +o.minute }; };
  const addD = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const reo = (rth) => (t) => { const o = nyo(t), r = F.reopen(o, rth, (n, h, mi) => nyT(addD(o.d, n), h, mi)); return r == null ? t : r; };
  const cal = (s, bk, rth) => { const R = reo(rth), open = (b) => R(b) < b + s; return { open, next: (b) => { let nb = bk(b + s); if (nb <= b) nb = bk(b + 2 * s); if (!open(nb)) nb = bk(R(nb)); return nb; } }; };
  const lbl = (t) => { const o = nyo(t); return `${o.d} ${String(o.h).padStart(2, "0")}:${String(o.mi).padStart(2, "0")}`; };
  const m1 = cal(60, (t) => Math.floor(t / 60) * 60, false);
  eq("slots m1 vendredi soir", F.slots(nyT("2026-11-20", 16, 58), 3, m1.next, m1.open).map(lbl), ["2026-11-20 16:59", "2026-11-22 18:00", "2026-11-22 18:01"]);
  eq("slots m1 pause de 17:00", F.slots(nyT("2026-11-18", 16, 59), 2, m1.next, m1.open).map(lbl), ["2026-11-18 18:00", "2026-11-18 18:01"]);
  const h4b = (t) => { const o = nyo(t), loc = Date.UTC(+o.d.slice(0, 4), +o.d.slice(5, 7) - 1, +o.d.slice(8, 10), o.h, o.mi) / 1000, off = loc - t, a = (18 * 3600) % 14400; return Math.floor((loc - a) / 14400) * 14400 + a - off; };
  const h4 = cal(14400, h4b, false);
  eq("slots H4 (alignées sur 18:00, week-end sauté)", F.slots(nyT("2026-11-20", 10, 0), 4, h4.next, h4.open).map(lbl), ["2026-11-20 14:00", "2026-11-22 18:00", "2026-11-22 22:00", "2026-11-23 02:00"]);
  const m5r = cal(300, (t) => Math.floor(t / 300) * 300, true);
  eq("slots m5 RTH", F.slots(nyT("2026-11-20", 16, 5), 3, m5r.next, m5r.open).map(lbl), ["2026-11-20 16:10", "2026-11-23 09:30", "2026-11-23 09:35"]);
  const s1 = cal(1, (t) => t, false), t0 = Date.now();
  eq("slots 1 s (week-end sauté sans tout parcourir)", F.slots(nyT("2026-11-20", 16, 59) + 58, 3, s1.next, s1.open).map((t) => lbl(t) + ":" + String(t % 60).padStart(2, "0")), ["2026-11-20 16:59:59", "2026-11-22 18:00:00", "2026-11-22 18:00:01"]);
  if (Date.now() - t0 > 500) errors.push("btFut.slots 1 s : trop lent");
  eq("slots : rien après la fin du calendrier", F.slots(10, 5, (b) => (b < 30 ? b + 10 : b), () => true), [20, 30]);
  eq("step", [F.step([60, 120, 180], []), F.step([60, 120, 180], [60]), F.step([60, 120, 180], [60, 120]), F.step([60, 120, 180], [120]), F.step([60], [60, 120])], [{ op: "same", k: 0 }, { op: "shift", k: 1 }, { op: "shift", k: 2 }, { op: "rebuild", k: 0 }, { op: "rebuild", k: 0 }]);
  eq("pairs (heures strictement croissantes, après la dernière bougie)", F.pairs([1, 2, 3, 4], (s) => [0, 10, 20, 20, 30][s], 5), [[1, 10], [2, 20], [4, 30]]);
} catch (e) { errors.push("btFut : " + e.message); }

// v1.85 : compte démo (paper trading) de la page Graphique (grPaper) — ordres, sorties OCO, position nette, P&L
try {
  const G = new Function(grab("grPaper") + "; return grPaper;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`grPaper.${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const S = { tick: 0.25, pv: 2 }, px = { bid: 100, ask: 100.25 };
  let A = G.fresh(10000);
  // achat au marché au Ask avec TP / SL : sorties activées
  let r = G.place(A, { sym: "MNQ", side: "buy", type: "market", qty: 2, exits: [{ qty: 2, tp: 110, sl: 95 }] }, px, S, 1);
  eq("marché ok", r.ok, true); eq("position", A.pos.MNQ, { q: 2, avg: 100.25, t: 1, lots: [{ q: 2, px: 100.25 }] });
  eq("sorties actives", G.live(A, "MNQ").map((o) => [o.kind, o.side, o.type, o.st]), [["tp", "sell", "limit", "working"], ["sl", "sell", "stop", "working"]]);
  // le TP est touché (Bid monte à 110) : P&L = (110 - 100.25) x 2 x 2 $ ; SL annulé (OCO), position à 0
  const f = G.tick(A, "MNQ", 105, 110, 0.25, 2, S);
  eq("TP exécuté", f.map((o) => o.kind), ["tp"]); eq("plus de position", A.pos.MNQ, undefined); eq("solde", A.bal, 10039);
  eq("SL annulé", G.live(A).length, 0); eq("trade", [A.trades[0].side, A.trades[0].qty, A.trades[0].pnl], ["long", 2, 39]);
  // refus : limite d'achat au-dessus du Ask, SL du mauvais côté, sorties > quantité
  eq("limite au-delà du prix = exécutée au Ask", (() => { const B = G.fresh(1000); G.place(B, { sym: "X", side: "buy", type: "limit", qty: 1, price: 101 }, px, S, 1); return B.pos.X; })(), { q: 1, avg: 100.25, t: 1, lots: [{ q: 1, px: 100.25 }] });
  // v1.114 : sortie partielle « dernier entré, premier sorti » (défaut) : +1 à 100, +2 à 110, -2 à 120 → prix moyen revenu à 100, P&L sur les lots à 110 ; règle « avg » = prix moyen inchangé
  { const S2 = { tick: 0.25, pv: 1 }, L = G.fresh(1000); L.fee = 0; G.place(L, { sym: "X", side: "buy", type: "market", qty: 1 }, { bid: 100, ask: 100 }, S2, 1); G.place(L, { sym: "X", side: "buy", type: "market", qty: 2 }, { bid: 110, ask: 110 }, S2, 2);
    eq("lifo prix moyen après ajout", L.pos.X.avg, 106.666667); G.place(L, { sym: "X", side: "sell", type: "market", qty: 2 }, { bid: 120, ask: 120 }, S2, 3);
    eq("lifo prix moyen après sortie", [L.pos.X.q, L.pos.X.avg], [1, 100]); eq("lifo P&L de la sortie", [L.trades[0].entry, L.trades[0].pnl], [110, 20]);
    G.place(L, { sym: "X", side: "sell", type: "market", qty: 1 }, { bid: 120, ask: 120 }, S2, 4); eq("lifo à plat", [L.pos.X, L.bal], [undefined, 1040]);
    const V = G.fresh(1000); V.fee = 0; V.exit = "avg"; G.place(V, { sym: "X", side: "buy", type: "market", qty: 1 }, { bid: 100, ask: 100 }, S2, 1); G.place(V, { sym: "X", side: "buy", type: "market", qty: 2 }, { bid: 110, ask: 110 }, S2, 2); G.place(V, { sym: "X", side: "sell", type: "market", qty: 2 }, { bid: 120, ask: 120 }, S2, 3);
    eq("avg prix moyen inchangé", [V.pos.X.q, V.pos.X.avg], [1, 106.666667]); G.place(V, { sym: "X", side: "sell", type: "market", qty: 1 }, { bid: 120, ask: 120 }, S2, 4); eq("avg à plat", Math.round(V.bal * 100) / 100, 1040); }
  eq("refus stop", /au-dessus du prix Ask/.test(G.check({ sym: "X", side: "buy", type: "stop", qty: 1, stop: 100 }, px)), true);
  eq("refus SL", /sous l'entrée/.test(G.check({ sym: "X", side: "buy", type: "market", qty: 1, exits: [{ qty: 1, sl: 101 }] }, px)), true);
  eq("refus niveaux", /dépassent/.test(G.check({ sym: "X", side: "sell", type: "market", qty: 1, exits: [{ qty: 1, tp: 90 }, { qty: 1, tp: 80 }] }, px)), true);
  eq("refus quantité", /0,1/.test(G.check({ sym: "X", side: "sell", type: "market", qty: 0 }, px)), true);
  eq("refus quantité 0,15", /0,1/.test(G.check({ sym: "X", side: "sell", type: "market", qty: 0.15 }, px)), true);
  // v1.101 : quantités fractionnées (0,1 NQ) — 0,1 + 0,2 puis vente 0,3 = position à 0 (pas de 0,30000000004), P&L au prorata
  eq("0,1 NQ", (() => { const B = G.fresh(1000), N = { tick: 0.25, pv: 20 }; G.place(B, { sym: "NQ", side: "buy", type: "market", qty: 0.1 }, px, N, 1); G.place(B, { sym: "NQ", side: "buy", type: "market", qty: 0.2 }, px, N, 2);
    const q = B.pos.NQ.q; G.place(B, { sym: "NQ", side: "sell", type: "market", qty: 0.3, exits: [] }, { bid: 110.25, ask: 110.5 }, N, 3); return [q, B.pos.NQ, B.trades[0].qty, B.trades[0].pnl, B.bal]; })(), [0.3, undefined, 0.3, 60, 1060]);
  eq("0,5 NQ avec TP / SL", (() => { const B = G.fresh(1000), N = { tick: 0.25, pv: 20 }; G.place(B, { sym: "NQ", side: "buy", type: "market", qty: 0.5, exits: [{ qty: 0.5, tp: 110, sl: 95 }] }, px, N, 1);
    G.tick(B, "NQ", 94, 99, 0.25, 2, N); return [B.pos.NQ, B.trades[0].qty, B.trades[0].pnl, G.live(B).length]; })(), [undefined, 0.5, -52.5, 0]);
  // vente stop en attente : déclenchée quand le Bid passe sous le stop ; sorties en attente jusque-là
  A = G.fresh(10000);
  r = G.place(A, { sym: "MES", side: "sell", type: "stop", qty: 1, stop: 98, exits: [{ qty: 1, sl: 99 }] }, px, { tick: 0.25, pv: 5 }, 1);
  eq("stop en attente", G.live(A).map((o) => o.st), ["working", "pending"]);
  G.tick(A, "MES", 99, 100, 0.25, 2, { tick: 0.25, pv: 5 }); eq("pas encore", A.pos.MES, undefined);
  G.tick(A, "MES", 97.5, 99, 0.25, 3, { tick: 0.25, pv: 5 }); eq("short ouvert", A.pos.MES && [A.pos.MES.q, A.pos.MES.avg], [-1, 98]);
  // SL d'achat (Ask) touché : perte de 1 point x 5 $
  G.tick(A, "MES", 98.75, 98.75, 0.25, 4, { tick: 0.25, pv: 5 }); eq("SL", [A.pos.MES, A.bal], [undefined, 9995]);
  // position nette : achat 1 puis vente 3 = retournement short 2 ; frais par contrat
  A = G.fresh(10000); A.fee = 1;
  G.place(A, { sym: "NQ", side: "buy", type: "market", qty: 1 }, px, { tick: 0.25, pv: 20 }, 1);
  G.place(A, { sym: "NQ", side: "sell", type: "market", qty: 3 }, { bid: 101, ask: 101.25 }, { tick: 0.25, pv: 20 }, 2);
  eq("retournement", [A.pos.NQ.q, A.pos.NQ.avg], [-2, 101]); eq("solde avec frais", A.bal, 10000 - 1 - 3 + 0.75 * 20);
  // tout fermer + expiration + modifier / annuler
  eq("flatten", G.flatten(A, null, () => ({ bid: 100, ask: 100.25 }), 3, () => ({ tick: 0.25, pv: 20 })), ["NQ"]); eq("flatten position", A.pos, {});
  r = G.place(A, { sym: "NQ", side: "buy", type: "limit", qty: 1, price: 95, exp: 10 }, px, S, 4);
  eq("modifier", G.modify(A, r.id, { price: 96 }), true); eq("prix modifié", A.orders.find((o) => o.id === r.id).price, 96);
  G.tick(A, "NQ", 99, 100, 0.25, 10, S); eq("expiré", A.orders.find((o) => o.id === r.id).st, "expired");
  r = G.place(A, { sym: "NQ", side: "buy", type: "limit", qty: 1, price: 95, exits: [{ qty: 1, tp: 97 }] }, px, S, 11);
  eq("annuler (avec sorties)", G.cancel(A, r.id), 2);
  eq("TP glissé depuis l'entrée", (() => { const B = G.fresh(1000); G.place(B, { sym: "MNQ", side: "buy", type: "market", qty: 2 }, px, S, 1); G.addExit(B, "MNQ", "tp", 102, 2); G.addExit(B, "MNQ", "sl", 99, 2); G.addExit(B, "MNQ", "sl", 99.5, 3);
    const l = G.live(B).map((o) => [o.kind, o.qty, o.price || o.stop]); G.tick(B, "MNQ", 99.5, 100, 0.25, 4, S); return [l, B.pos.MNQ, G.live(B).length, B.trades[0].pnl]; })(), [[["tp", 2, 102], ["sl", 2, 99.5]], undefined, 0, -3]);
  // v1.198.0 : TP / SL tirés depuis un ordre en attente ; ordre expiré = ses TP / SL aussi (avant : lignes « en attente » pour toujours)
  eq("TP / SL tirés sur un ordre en attente", (() => { const B = G.fresh(10000), o = G.place(B, { sym: "MNQ", side: "buy", type: "limit", qty: 3, price: 98 }, px, S, 1), bad = [G.addChild(B, o.id, "tp", 97, 2), G.addChild(B, o.id, "sl", 98, 2), G.addChild(B, 999, "sl", 90, 2)];
    G.addChild(B, o.id, "tp", 104, 2); G.addChild(B, o.id, "sl", 96, 3); G.addChild(B, o.id, "sl", 95, 4); const a = G.live(B, "MNQ").map((x) => [x.kind || "ordre", x.st, x.qty, x.price || x.stop]), oc = new Set(G.live(B).filter((x) => x.kind).map((x) => x.oco)).size;
    G.tick(B, "MNQ", 97, 99, 0.25, 5, S); const c = G.live(B, "MNQ").map((x) => [x.kind, x.st]); G.tick(B, "MNQ", 103, 104.5, 0.25, 6, S); return [bad, a, oc, c, B.pos.MNQ || null, G.live(B).length, B.trades[0].pnl]; })(),
  [[null, null, null], [["ordre", "working", 3, 98], ["tp", "pending", 3, 104], ["sl", "pending", 3, 95]], 1, [["tp", "working"], ["sl", "working"]], null, 0, 36]);
  eq("SL tiré sur un ordre à 2 TP : un stop par niveau", (() => { const B = G.fresh(10000), o = G.place(B, { sym: "MNQ", side: "sell", type: "stop", qty: 3, stop: 98, exits: [{ qty: 1, tp: 96 }, { qty: 1, tp: 94 }] }, px, S, 1); G.addChild(B, o.id, "sl", 101, 2);
    const L = G.live(B).filter((x) => x.kind); return [L.filter((x) => x.kind === "sl").map((x) => [x.side, x.qty, x.stop]), L.filter((x) => x.kind === "tp").every((t) => L.some((x) => x.kind === "sl" && x.oco === t.oco))]; })(), [[["buy", 1, 101], ["buy", 1, 101], ["buy", 1, 101]], true]);
  eq("ordre expiré : ses TP / SL aussi", (() => { const B = G.fresh(10000); G.place(B, { sym: "MNQ", side: "buy", type: "limit", qty: 1, price: 90, exp: 5, exits: [{ qty: 1, tp: 104, sl: 88 }] }, px, S, 1); const n = G.live(B).length; G.tick(B, "MNQ", 99, 100, 0.25, 6, S); return [n, G.live(B).length]; })(), [3, 0]);
  eq("anciens TP / SL orphelins retirés à l'enregistrement", (() => { const B = G.fresh(10000), o = G.place(B, { sym: "MNQ", side: "buy", type: "limit", qty: 1, price: 90, exits: [{ qty: 1, tp: 104, sl: 88 }] }, px, S, 1); B.orders.find((x) => x.id === o.id).st = "expired"; const n = G.live(B).length; G.prune(B); return [n, G.live(B).length]; })(), [2, 0]);
  eq("position retournée : ses anciens TP / SL sont retirés", (() => { const B = G.fresh(10000); G.place(B, { sym: "MNQ", side: "buy", type: "market", qty: 2, exits: [{ qty: 2, tp: 104, sl: 96 }] }, px, S, 1); G.place(B, { sym: "MNQ", side: "sell", type: "market", qty: 4 }, px, S, 2); const n = G.live(B).length; G.tick(B, "MNQ", 95, 105, 0.25, 3, S); return [B.pos.MNQ.q, n, B.pos.MNQ.q]; })(), [-2, 0, -2]);
  eq("position retournée par un ordre qui a ses TP / SL : les siens restent", (() => { const B = G.fresh(10000); G.place(B, { sym: "MNQ", side: "buy", type: "market", qty: 1, exits: [{ qty: 1, tp: 104, sl: 96 }] }, px, S, 1); G.place(B, { sym: "MNQ", side: "sell", type: "market", qty: 3, exits: [{ qty: 2, tp: 97, sl: 103 }] }, px, S, 2); return [B.pos.MNQ.q, G.live(B).map((o) => [o.kind, o.side, o.qty])]; })(), [-2, [["tp", "buy", 2], ["sl", "buy", 2]]]);
  eq("ordre en attente qui finit par réduire une position : pas de TP / SL dans le mauvais sens", (() => { const B = G.fresh(10000); G.place(B, { sym: "MNQ", side: "buy", type: "limit", qty: 2, price: 98, exits: [{ qty: 2, tp: 104, sl: 96 }] }, px, S, 1); G.place(B, { sym: "MNQ", side: "sell", type: "market", qty: 5 }, px, S, 2); G.tick(B, "MNQ", 97, 99, 0.25, 3, S); return [B.pos.MNQ.q, G.live(B).length]; })(), [-3, 0]);
  // v1.121.0 : sorties partielles depuis un dessin de position : 3 sorties, stop au prix d'entrée après la 1re (be)
  eq("paliers + stop à l'entrée", (() => { const B = G.fresh(10000); G.place(B, { sym: "MNQ", side: "buy", type: "market", qty: 3, be: true, exits: [{ qty: 1, tp: 101.25, sl: 99 }, { qty: 1, tp: 102.25, sl: 99 }, { qty: 1, tp: 103.25, sl: 99 }] }, px, S, 1);
    const f1 = G.tick(B, "MNQ", 100.5, 101.5, 0.25, 2, S).map((o) => o.kind), stops = G.live(B, "MNQ").filter((o) => o.kind === "sl").map((o) => o.stop);
    const f2 = G.tick(B, "MNQ", 100, 100.75, 0.25, 3, S).map((o) => o.kind); return [f1, stops, f2, B.pos.MNQ, B.trades.map((x) => x.pnl), G.live(B).length]; })(), [["tp"], [100.25, 100.25], ["sl", "sl"], undefined, [0, 0, 2], 0]);
  eq("paliers sans stop à l'entrée", (() => { const B = G.fresh(10000); G.place(B, { sym: "MNQ", side: "buy", type: "market", qty: 2, exits: [{ qty: 1, tp: 101.25, sl: 99 }, { qty: 1, tp: 102.25, sl: 99 }] }, px, S, 1);
    G.tick(B, "MNQ", 100.5, 101.5, 0.25, 2, S); return G.live(B, "MNQ").filter((o) => o.kind === "sl").map((o) => o.stop); })(), [99]);
  eq("P&L latent", (() => { const B = G.fresh(1000); G.place(B, { sym: "MNQ", side: "buy", type: "market", qty: 1 }, px, S, 1); return G.upnl(B, "MNQ", { bid: 101.25, ask: 101.5 }, S); })(), 2);
  // v1.158.0 : réduction (sorties de la position ramenées à la nouvelle taille, TP / SL du ticket ignorés) et ajouts fusionnés dans les TP / SL de la position
  { const P2 = { bid: 26047.5, ask: 26047.75 }, L = (A) => G.live(A, "MNQ").map((o) => [o.kind, o.qty]).sort(), ex = [{ qty: 15, tp: 26001.75, sl: 26067.25 }];
    let A2 = G.fresh(50000); G.place(A2, { sym: "MNQ", side: "sell", type: "market", qty: 15, exits: ex }, P2, S, 1);
    let r2 = G.place(A2, { sym: "MNQ", side: "buy", type: "market", qty: 2, exits: ex }, P2, S, 2); // TP / SL du ticket faux pour un achat : ignorés, c'est une réduction
    eq("réduction ok", [r2.ok, r2.reduce, A2.pos.MNQ.q], [true, true, -13]); eq("sorties ramenées à 13", L(A2), [["sl", 13], ["tp", 13]]);
    G.place(A2, { sym: "MNQ", side: "sell", type: "market", qty: 2, exits: [{ qty: 2, tp: 26001.75, sl: 26063.25 }] }, P2, S, 3);
    eq("ajout fusionné (par défaut)", [A2.pos.MNQ.q, L(A2)], [-15, [["sl", 15], ["tp", 15]]]);
    let A3 = G.fresh(50000); A3.join = false; G.place(A3, { sym: "MNQ", side: "sell", type: "market", qty: 15, exits: ex }, P2, S, 1);
    G.place(A3, { sym: "MNQ", side: "sell", type: "market", qty: 2, exits: [{ qty: 2, tp: 26001.75, sl: 26063.25 }] }, P2, S, 2);
    eq("ajout séparé (option décochée)", L(A3), [["sl", 15], ["sl", 2], ["tp", 15], ["tp", 2]]);
    G.place(A3, { sym: "MNQ", side: "buy", type: "market", qty: 2 }, P2, S, 3); eq("réduction : la dernière paire posée part d'abord", [A3.pos.MNQ.q, L(A3)], [-15, [["sl", 15], ["tp", 15]]]);
    let A4 = G.fresh(50000); G.place(A4, { sym: "MNQ", side: "buy", type: "market", qty: 3 }, P2, S, 1); G.place(A4, { sym: "MNQ", side: "buy", type: "market", qty: 2, exits: [{ qty: 2, tp: 26100, sl: 26000 }] }, P2, S, 2);
    eq("ajout sans sorties existantes : ses TP / SL", L(A4), [["sl", 2], ["tp", 2]]); }
} catch (e) { errors.push("grPaper : " + e.message); }

// v1.120.3 : quantité des dessins Position longue / courte (Graphique) : risque en USD, en % du compte ou en contrats
try {
  const Q = new Function(grab("posQty") + "; return posQty;")(), eq = (n, a, b) => { if (a !== b) errors.push(`posQty ${n} : ${a} au lieu de ${b}`); };
  const ES = (o) => Q(Object.assign({ qty: 1, lot: 1, acc: 50000, qp: "def" }, o), 11.25, 50); // ES : stop à 11,25 points (45 ticks), 50 $ le point
  eq("225 USD", ES({ risk: 225, riskU: "usd" }), 0.4);
  eq("0,45 %", ES({ risk: 0.45, riskU: "pct" }), 0.4);
  eq("2 contrats", ES({ risk: 0, riskU: "qty", qty: 2 }), 2);
  eq("contrats (risque ignoré)", ES({ risk: 225, riskU: "qty", qty: 3 }), 3);
  eq("risque 0 = quantité fixe", ES({ risk: 0, riskU: "pct", qty: 2 }), 2);
  eq("0,5 contrat", ES({ risk: 0, riskU: "qty", qty: 0.5 }), 0.5);
  eq("taille du lot 2", ES({ risk: 225, riskU: "usd", lot: 2 }), 0.2);
  eq("précision 0 (au moins 1)", ES({ risk: 225, riskU: "usd", qp: "0" }), 1);
  eq("0,1 contrat", ES({ risk: 0, riskU: "qty", qty: 0.1 }), 0.1);
  eq("0,9 contrat", ES({ risk: 0, riskU: "qty", qty: 0.9 }), 0.9);
  eq("0,5 contrat malgré précision 0", ES({ risk: 0, riskU: "qty", qty: 0.5, qp: "0" }), 0.5);
} catch (e) { errors.push("posQty : " + e.message); }

// v1.121.0 : sorties partielles des positions (paliers de R:R) : lecture, plan, résultat bougie par bougie
try {
  const P = new Function(grab("posPlan") + "; return { posLevels, posPlan, posSim, ptCt, posFill };")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`posPlan ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  eq("lecture", P.posLevels("2:25;1:50;x;0:10;1.5:"), [{ r: 1, q: 50 }, { r: 2, q: 25 }]);
  const S = (o) => Object.assign({ pt: true, ptL: "1:1;2:1", ptU: "qty" }, o);
  eq("paliers en contrats", P.posPlan(S(), 3, 100, 103, 99, 1), [{ r: 1, p: 101, q: 1 }, { r: 2, p: 102, q: 1 }]);
  eq("paliers en %", P.posPlan(S({ ptL: "1:50;2:25", ptU: "pct" }), 4, 100, 103, 99, 1).map((l) => l.q), [2, 1]);
  eq("0,5 contrat à 1R", P.posPlan(S({ ptL: "1:0.5" }), 1, 100, 103, 99, 1).map((l) => l.q), [0.5]);
  eq("contrats par pas de 0,1 (0,6 → 0,1 + reste 0,5)", P.posPlan(S({ ptL: "2:0.1" }), 0.6, 100, 106, 99, 1).map((l) => l.q), [0.1]);
  eq("ancien palier en % → contrats arrondis (16 % de 0,6 = 0,1 et non 0,096)", P.posPlan(S({ ptL: "2:16", ptU: "pct" }), 0.6, 100, 106, 99, 1).map((l) => l.q), [0.1]);
  eq("palier à l'objectif ou au-delà ignoré", P.posPlan(S({ ptL: "1:1;3:1;4:1" }), 3, 100, 103, 99, 1).map((l) => l.r), [1]);
  eq("quantité plafonnée au reste", P.posPlan(S({ ptL: "1:2;2:2" }), 3, 100, 103, 99, 1).map((l) => l.q), [2, 1]);
  eq("désactivé", P.posPlan(S({ pt: false }), 3, 100, 103, 99, 1), []);
  eq("position courte", P.posPlan(S(), 3, 100, 97, 101, -1).map((l) => l.p), [99, 98]);
  const plan = P.posPlan(S(), 3, 100, 103, 99, 1), bar = (h, l) => [0, l, h, l, h]; // bougie [t, o, h, l, c]
  const r1 = P.posSim([bar(100.5, 99.5), bar(101.2, 100.2), bar(102.1, 101), bar(103.5, 102)], 0, 9, 1, 100, 103, 99, 3, plan, false);
  eq("1R, 2R puis objectif", [r1.real, r1.left, r1.hits.length, r1.exit.kind], [6, 0, 2, "tp"]);
  const r2 = P.posSim([bar(101.2, 100.2), bar(100.8, 99.9)], 0, 9, 1, 100, 103, 99, 3, plan, true);
  eq("stop à l'entrée après 1R", [r2.real, r2.left, r2.exit.kind, r2.exit.p], [1, 0, "be", 100]);
  const r3 = P.posSim([bar(101.2, 100.2), bar(100.8, 99.9)], 0, 9, 1, 100, 103, 99, 3, plan, false);
  eq("sans stop à l'entrée : reste ouvert", [r3.real, r3.left, r3.exit], [1, 2, null]);
  eq("stop et palier dans la même bougie : stop d'abord", (({ real, exit }) => [real, exit.kind])(P.posSim([bar(101.5, 98.5)], 0, 9, 1, 100, 103, 99, 3, plan, false)), [-3, "sl"]);
  eq("paliers soldant la position", (({ real, exit }) => [real, exit.kind, exit.p])(P.posSim([bar(102.5, 100.5)], 0, 9, 1, 100, 103, 99, 3, P.posPlan(S({ ptL: "1:2;2:1" }), 3, 100, 103, 99, 1), false)), [4, "pt", 102]);
  eq("courte : 1er palier", (({ real, left, hits }) => [real, left, hits.length])(P.posSim([bar(100.5, 98.9)], 0, 9, -1, 100, 97, 101, 3, P.posPlan(S(), 3, 100, 97, 101, -1), false)), [1, 2, 1]);
  { const b5 = (o, h, l, c) => [0, o, h, l, c]; // v1.164.0 : départ de la position à la bougie qui touche l'entrée (comme TradingView)
    eq("entrée touchée plus tard", P.posFill([b5(105, 106, 104, 105), b5(105, 105.5, 103, 103.5), b5(103, 103.2, 99.75, 100.5), b5(100.5, 101, 99, 99.5)], 0, 9, 100), 2);
    eq("entrée jamais touchée", P.posFill([b5(105, 106, 104, 105), b5(105, 105.5, 101, 101.5)], 0, 9, 100), -1);
    eq("entrée franchie en gap", P.posFill([b5(95, 96, 94, 95), b5(102, 103, 101, 102)], 1, 9, 100), 1);
    eq("entrée touchée après la fin de l'outil", P.posFill([b5(105, 106, 104, 105), b5(105, 105, 104, 104), b5(104, 104, 99, 99)], 0, 1, 100), -1);
    eq("entrée sur la 1re bougie", P.posFill([b5(100.5, 101, 99.5, 100)], 0, 9, 100), 0); }
  eq("sans palier = comme avant (objectif)", (({ real, exit }) => [real, exit.kind])(P.posSim([bar(100.5, 99.5), bar(103.2, 101)], 0, 9, 1, 100, 103, 99, 2, [], false)), [6, "tp"]);
} catch (e) { errors.push("posPlan : " + e.message); }

// v1.167.0 : Kagi (épaisseur yang / yin) et point et figure (cases, retournement de 3 cases), sur les clôtures
try {
  const X = new Function("const atrLast = () => 0;\n" + grab("chartXf") + "; return { kagi, pnf };")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const mk = (cl) => cl.map((c, i) => [1000 + i * 60, c, c, c, c, 1]), T = (i) => 1000 + i * 60;
  eq("pnf : X, retournement de 3 cases, X", X.pnf(mk([100.3, 101.2, 103.5, 102, 100.4, 99.9, 98, 100.9, 101]), 1, 3, 0.25), [[T(1), 101, 103, 101, 103, 5, 1, 1], [T(5), 102, 102, 98, 98, 3, -1, 1], [T(8), 99, 101, 99, 101, 1, 1, 1]]);
  eq("pnf : pas de retournement à 2 cases", X.pnf(mk([100, 101, 104, 102.1, 101.9, 104.5]), 1, 3, 0.25).length, 1);
  eq("pnf : départ en O", X.pnf(mk([100.6, 99.4, 97.2]), 1, 3, 0.25), [[T(1), 100, 100, 98, 98, 3, -1, 1]]);
  eq("pnf : case de 2,5 points (8 points de baisse = 3 cases)", X.pnf(mk([26600, 26605.25, 26597]), 2.5, 3, 0.25), [[T(1), 26602.5, 26605, 26602.5, 26605, 2, 1, 2.5], [T(2), 26602.5, 26602.5, 26597.5, 26597.5, 1, -1, 2.5]]);
  eq("pnf : 7 points de baisse = pas de retournement", X.pnf(mk([26600, 26605.25, 26598.1]), 2.5, 3, 0.25).length, 1);
  eq("kagi : yin puis yang au-dessus de l'épaule", X.kagi(mk([100, 99, 98, 100.5, 101, 99, 102]), 2, 0.25), [[T(1), 100, 100, 98, 98, 3, NaN, 0, 0], [T(3), 98, 101, 98, 101, 2, NaN, 0, 0], [T(5), 101, 101, 99, 99, 1, NaN, 0, 0], [T(6), 99, 102, 99, 102, 1, 101, 0, 1]]);
  eq("kagi : yang puis yin sous la taille", X.kagi(mk([100, 101, 103, 101.5, 100.5, 99, 102, 104, 101, 98]), 2, 0.25), [[T(1), 100, 103, 100, 103, 4, NaN, 1, 1], [T(4), 103, 103, 99, 99, 2, NaN, 1, 1], [T(6), 99, 104, 99, 104, 2, NaN, 1, 1], [T(8), 104, 104, 98, 98, 2, 99, 1, 0]]);
  eq("kagi : rien sans mouvement", X.kagi(mk([100, 100, 100]), 2, 0.25), []);
} catch (e) { errors.push("kagi / pnf : " + e.message); }

// Prof (profCalc, extrait d'index.html) : créneaux, jugement des scénarios, tirage, correction, suivi, dictées
try {
  const P = new Function(grab("profCalc") + "; return profCalc;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`profCalc ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  eq("créneaux", [462, 475, 555, 585, 602, 643, 660, 125, 200, 700, 745, 800, 146].map(P.slot), ["Premarket", "Macro 8h", null, "Open Range 2", "Macro 10h", "Silver Bullet NY AM", "Macro 11h", "Macro 2h", "Silver Bullet London", null, "Lunch", "NY PM", "Mini macro 2h30"]);
  const s = { t: 602, type: "rev", up: true, bias: 1, smt: true, big: false, q: false, hr: false, esDone: false, rr: 3.4, news: null, missed: false, dd: 1900, days: 2 };
  eq("reversal propre", P.judge(s, {}), { take: true, why: [], risk: 500, tp: 3 });
  eq("DD sous le seuil = ÷ 2 (1 500 pile = normal)", [P.judge({ ...s, dd: 1499 }, {}).risk, P.judge({ ...s, dd: 1500 }, {}).risk], [250, 500]);
  eq("news dans 4 min / 15 min / 16 min / passée", [596, 585, 584, 601].map((t) => P.judge({ ...s, t, news: { n: "ISM", at: 600 } }, {}).why.join()), ["news", "news", "", ""]);
  eq("taux : 30 min d'attente", [846, 869, 870].map((t) => P.judge({ ...s, t, news: { n: "FOMC", at: 840, rate: 1 } }, {}).why.join()), ["news", "news", ""]);
  eq("reversal sans SMT : grosse prise, puis option quadrant / niveau", [{}, { align: true }].map((c) => [[true, false], [false, true], [true, true]].map(([big, q]) => P.judge({ ...s, smt: false, big, q }, c).take)), [[true, false, true], [false, false, true]]);
  eq("biais", [P.judge({ ...s, bias: -1 }, {}).why, P.judge({ ...s, bias: 0 }, {}).why, P.judge({ ...s, up: false, bias: -1 }, {}).why, P.judge({ ...s, bias: -1, big: true }, { contra: true }).why, P.judge({ ...s, bias: -1 }, { contra: true }).why], [["bias"], [], [], [], ["bias"]]);
  eq("limites du jour", [P.judge({ ...s, tp: true }, {}).why, P.judge({ ...s, tp: true }, { oneTp: false }).why, P.judge({ ...s, loss: 250 }, {}).why, P.judge({ ...s, loss: 250, dd: 1400 }, {}).why, P.judge({ ...s, loss: 300, dd: 1400 }, {}).why], [["day"], [], ["day"], [], ["day"]]);
  eq("sortie défensive", [P.judge({ ...s, hr: true, q: true }, {}).tp, P.judge({ ...s, dd: 1480 }, {}).tp, P.judge({ ...s, dd: 1480, hr: true }, { def: false }).tp, P.judge({ ...s, type: "cont" }, {}).tp], [2, 2, 3, 2]);
  eq("pas A+ : les trois points faibles à la fois", [[true, false, false], [true, true, false], [true, false, true], [false, false, false]].map(([hr, big, q]) => P.judge({ ...s, hr, big, q }, {}).why.join()).concat(P.judge({ ...s, hr: true }, { aplus: false }).why.join(), P.judge({ ...s, hr: true, type: "cont" }, {}).why.join()), ["aplus", "", "", "", "", ""]);
  eq("continuation, ES déjà servi", P.judge({ ...s, type: "cont", smt: false, esDone: true }, {}).why, ["es"]);
  eq("entrée ratée, 2e entrée permise ou non", [P.judge({ ...s, missed: true, conf: true }, {}).why, P.judge({ ...s, missed: true, conf: true }, { second: true }).why, P.judge({ ...s, missed: true, conf: true, rr: 1.6 }, { second: true }).why], [["rate"], [], ["rate", "rr"]]);
  eq("gestion", [["cont", 1.2], ["cont", 1.5], ["cont", 2], ["rev", 2], ["rev", 3]].map(([type, r]) => P.manage({ type, r }, {})), ["hold", "be", "out", "be", "out"]);
  eq("gestion, ES sur un PD array opposé", [P.manage({ type: "cont", r: 1.2, pda: true }, {}), P.manage({ type: "cont", r: 1.2, pda: true }, { esBe: 1.2 })], ["hold", "be"]);
  eq("payout", [[3000, 4], [3000, 5], [5000, 5], [200, 5]].map(([b, d]) => P.payout(b, d)), [0, 1500, 2000, 0]);
  eq("réglages abîmés", P.fix({ off: ["smt", "zz"].slice(1), models: [null, { n: "x" }, "a"], slots: [{ n: "x", a: 600, b: 500 }, { n: "", a: 1, b: 2 }], base: "abc", be: "1,2", esBe: 9, newsMin: null }), { ...P.DEF, be: 1.2, esBe: 1.2 });
  const OWNC = { aplus: false, models: [{ n: "Mon <b>MMBM</b>", type: "rev", x: "TS du low, MSS haussier, retour dans la BISI au-dessus", pd: "BISI" }, { n: "Trend", type: "cont", x: "TS du STL, PB haussier", pd: "PB" }], slots: [{ n: "London Open", a: 120, b: 300 }, { n: "NY", a: 480, b: 660 }] };
  eq("séquence retournée", [P.flip("TS du low, MSS haussier, retour dans la BISI au-dessus du PDL"), P.flip("Asian High et flow"), P.flip(P.flip("Low STL haussière buy-side"))], ["TS du high, MSS baissier, retour dans la SIBI en dessous du PDH", "Asian Low et flow", "Low STL haussière buy-side"]);
  eq("créneaux personnels", [130, 300, 485, 700].map((t) => P.slotOf(t, P.fix(OWNC))), ["London Open", null, "NY", null]);
  eq("thèmes coupés", [P.judge({ ...s, smt: false }, { off: ["smt"] }).take, P.themes({ off: P.OFFABLE }), P.themes({ aplus: false }).includes("aplus"), P.exam(rng(5), [], 2, { off: P.OFFABLE }).length], [true, ["aplus", "gest", "dd"], false, 10]);
  { const R = rng(11), M = P.fix(OWNC); let own = 0; for (let i = 0; i < 1500; i++) { const q = P.make(R, 1 + i % 3, P.themes(OWNC)[i % 11], OWNC); if (q.kind !== "trade") continue; own++; const g = q.s, ok = M.models.some((m) => [m.x, P.flip(m.x)][g.up ? 0 : 1] === g.seq); if (!ok || (q.ans === "yes" && !P.slotOf(g.t, M)) || (g.type === "rev" && !/BISI|SIBI/.test(g.pd))) { errors.push("profCalc models personnels : " + JSON.stringify(g)); break; } } if (own < 500) errors.push("profCalc models personnels : " + own + " setups"); }
  // 21 000 questions : une seule bonne réponse proposée, la bonne branche donne 100 %, la mauvaise 0, chaque piège annoncé est réel
  for (const cfg of [{}, { second: true, esBe: 1.2, base: 250 }, { rrMin: 3, tpR: 2, newsMin: 0 }, { align: true, contra: true, def: false, oneTp: false, aplus: false, dayMax: 1500 }, OWNC, { ...OWNC, models: OWNC.models.slice(0, 1), off: ["smt", "bias", "es", "payout"] }, { slots: [{ n: "Tout", a: 0, b: 1440 }], off: P.OFFABLE }]) { const R = rng(7), seen = {};
    for (let i = 0; i < 3000; i++) { const lvl = 1 + Math.floor(i / 12) % 3, th = Object.keys(P.TH)[i % 12], q = P.make(R, lvl, th, cfg), vals = q.opts.map((o) => o.v); seen[q.kind + q.ans] = 1;
      if (new Set(vals).size !== vals.length || !vals.includes(q.ans) || vals.length < 2) { errors.push(`profCalc question ${th} : choix ${JSON.stringify(vals)}, réponse ${q.ans}`); break; }
      if (q.why.some((w) => !w || /undefined|NaN|null/.test(w)) || /undefined|NaN/.test(JSON.stringify(q.facts))) { errors.push(`profCalc texte ${th} : ${JSON.stringify([q.why, q.facts])}`); break; }
      if (q.kind === "trade" && ((/TS du (STL|low)/.test(q.s.seq) && !q.s.up) || (/TS du (STH|high)/.test(q.s.seq) && q.s.up) || (/High|PDH|REQH|STH/.test(q.s.liq) && q.s.up) || (/Low|PDL|REQL|STL/.test(q.s.liq) && !q.s.up) || (/Low|PDL|REQL/.test(q.s.dol) && q.s.up) || !q.facts.some((f) => f[0] === "Biais Daily"))) { errors.push("profCalc sens incohérent : " + JSON.stringify(q.s)); break; }
      const S = q.kind === "trade" ? q[q.ans] : [], more = S.map((x) => x.ans[0]); if (S.some((x) => !x.ans.every((a) => x.opts.some((o) => o.v === a)))) { errors.push(`profCalc ${th} : bonne réponse absente ${JSON.stringify(S)}`); break; }
      if (P.grade(q, { v: q.ans, more }).ok !== 1 || P.grade(q, { v: vals.find((v) => v !== q.ans), more: [] }).ok !== 0) { errors.push(`profCalc correction ${th}`); break; }
      if (q.kind === "trade") { const O = q.no[0].opts.map((x) => x.v); if (O.filter((v) => v === "none").length !== 1 || q.no[0].ans.includes("none") !== (q.ans === "yes") || (cfg.aplus === false && O.includes("aplus")) || P.grade(q, { v: "no", more: ["none"] }).ok !== (q.ans === "yes" ? 0.5 : 0)) { errors.push(`profCalc « Rien ne bloque » ${th} : ${JSON.stringify([q.ans, q.no])}`); break; } if (q.th === "aplus") seen["aplus" + q.ans] = 1; } }
    if (cfg.aplus !== false && !cfg.off && !(seen.aplusyes && seen.aplusno)) errors.push("profCalc : thème Setup A+ jamais tiré dans les deux sens");
    if (!(cfg.off && cfg.off.length > 4) && (!seen.tradeyes || !seen.tradeno)) errors.push("profCalc : toujours la même réponse"); }
  const h = (th, ok, n) => Array.from({ length: n }, (_, i) => ({ at: i + 1, th, ok }));
  eq("points faibles", P.weak([...h("news", 0, 4), ...h("rr", 1, 5), ...h("smt", 0.5, 3), ...h("es", 0, 2)]).map((x) => x.k), ["news", "smt"]);
  { const R = rng(3), H = [...h("news", 0, 6), ...["bias", "day", "rate", "smt", "aplus", "es", "rr", "fen", "gest", "dd", "payout"].flatMap((k) => h(k, 1, 6))]; let n = 0; for (let i = 0; i < 1000; i++) n += P.choose(R, H) === "news"; if (n < 350 || n > 650) errors.push("profCalc : point faible tiré " + n + " fois sur 1000"); }
  eq("niveaux", [P.level(1, h("news", 1, 19)), P.level(1, h("news", 1, 20)), P.level(3, h("news", 1, 20)), P.level(2, h("news", 0, 20)), P.level(1, h("news", 1, 20), 5)], [1, 2, 3, 1, 1]);
  eq("contrôle : 10 questions, note sur 20", [P.exam(rng(5), [], 2, {}).length, P.note20([{ ok: 1 }, { ok: 0.5 }, { ok: 0 }, { ok: 1 }])], [10, 12.5]);
  eq("série (week-end neutre)", [P.streak({ "2026-12-30": 1, "2026-12-29": 2, "2026-12-28": 1, "2026-12-25": 1 }, "2026-12-30"), P.streak({ "2026-12-29": 1 }, "2026-12-30"), P.streak({ "2026-12-28": 1 }, "2026-12-30"), P.streak({}, "2026-12-30")], [4, 1, 0, 0]);
  { const row = (v, st, liq, x) => ({ "RR fait": v, Status: [st], "Prise de liquidité": liq, ...x }), J = P.jstats([row(2, "TP", ["SMT"], { "Séquences": ["A"], Conditions: ["HLRL"] }), row(2.8, "SL", ["Grosse prise de liquidités"], { "Séquences": ["A"] }), row(-1, "SL", ["Petite prise de liquidités"], { Compte: ["Paper"] }), row(3, "Pas pris (TP)", ["SMT"]), row(0, "BE (SL)", ["Petite prise de liquidités", "TS"], { Compte: ["Funded"] }), { Status: ["TP"] }]);
    eq("journal", [J.n, J.liq, J.co, J.seq], [3, [{ n: "Avec SMT", c: 1, w: 1, l: 0, r: 2 }, { n: "Sans SMT, grosse prise de liquidité", c: 1, w: 0, l: 1, r: -1 }, { n: "Sans SMT, petite prise", c: 1, w: 0, l: 0, r: 0 }], [{ n: "HRLR", c: 1, w: 1, l: 0, r: 2 }], [{ n: "A", c: 2, w: 1, l: 1, r: 1 }]]); eq("journal vide", P.jstats(null).n, 0); }
  const m22 = P.SEQS.find((x) => x.id === "m22");
  eq("dictée écrite", [P.gradeText("TS\nMSS\nFVG\nentrée\nDOL", m22).ok, P.gradeText("ts → fvg → mss → entree → dol", m22).ok, P.gradeText("mss", m22).got, P.gradeText("", m22).ok], [1, 0.8, [false, true, false, false, false], 0]);
  P.SEQS.forEach((q) => { if (P.gradeText(q.steps.map((x) => x.t).join("\n"), q).ok !== 1) errors.push("profCalc : la solution de « " + q.n + " » n'a pas 20 / 20"); });
  eq("dictée perso sans mots-clés", P.gradeText("pdh pris\nsmt es", { steps: [{ t: "PDH pris" }, { t: "SMT avec ES" }] }).ok, 1);
  eq("dictée remise dans l'ordre", P.gradeOrder(["TS", "FVG", "MSS avec displacement", "Retour dans la FVG = entrée", "DOL opposé"], m22).ok, 0.6);
} catch (e) { errors.push("profCalc : " + e.message); }

// Checklist › Avant la session (sessCalc, extrait d'index.html) : heure de NY, news × killzones, avis, heures de fin du verrou, historique
try {
  const C = new Function(grab("sessCalc") + "; return sessCalc;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`sessCalc ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  eq("ny hiver", C.ny(Date.UTC(2026, 11, 7, 12, 42)), { ymd: "2026-12-07", min: 462, wd: 1 });
  eq("ny été", C.ny(Date.UTC(2026, 6, 7, 12, 42)), { ymd: "2026-07-07", min: 522, wd: 2 });
  eq("nyMs hiver / été / changement d'heure", [C.nyMs("2026-12-07", 570), C.nyMs("2026-07-07", 570), C.nyMs("2026-03-08", 420)], [Date.UTC(2026, 11, 7, 14, 30), Date.UTC(2026, 6, 7, 13, 30), Date.UTC(2026, 2, 8, 11, 0)]);
  eq("toMin", [C.toMin("09:30"), C.toMin("9h30"), C.toMin("24:00"), C.toMin("7:5"), C.toMin("")], [570, 570, null, null, null]);
  eq("evMin", [C.evMin("8:30 AM"), C.evMin("2:00 PM"), C.evMin("12:00 PM"), C.evMin("12:15 AM"), C.evMin("All day"), C.evMin("Tentative")], [510, 840, 720, 15, -1, null]);
  eq("hm / isoWeek", [C.hm(470), C.hm(-5), C.isoWeek("2026-12-07"), C.isoWeek("2027-01-01")], ["7h50", "0h00", 50, 53]);
  eq("qsFor (jours, inactives, vides)", C.qsFor([{ id: "a", t: "A ?" }, { id: "b", t: "B ?", on: false }, { id: "c", t: "C ?", days: [1, 3] }, { id: "d", t: " " }], 2).map((q) => q.id), ["a"]);
  const news = [{ n: "CPI", i: "high", m: 510 }, { n: "ISM", i: "med", m: 600 }, { n: "FOMC", i: "high", m: 840 }, { n: "Élections", i: "high", m: -1 }];
  const KZ = [{ id: "macros", n: "Macros AM", a: 470, b: 670 }, { id: "sbpm", n: "Silver Bullet PM", a: 840, b: 900 }, { id: "or", n: "Open Range", a: 570, b: 600 }];
  eq("kzNews", C.kzNews(news, KZ, 15).map((c) => c.n + "@" + c.kz), ["CPI@Macros AM", "FOMC@Silver Bullet PM"]);
  eq("kzNews bords du créneau", [C.kzNews([{ n: "X", i: "high", m: 570 }], [KZ[2]], 0).length, C.kzNews([{ n: "X", i: "high", m: 600 }], [KZ[2]], 0).length, C.kzNews([{ n: "X", i: "high", m: 556 }], [KZ[2]], 15).length], [1, 0, 1]);
  const cfg = { qs: [{ id: "clair", t: "Tête claire ?", need: "yes", block: true, msg: "Tête pas claire." }, { id: "som", t: "Dormi ?", need: "yes", block: false, msg: "Fatigué." }, { id: "rev", t: "Revanche ?", need: "no", block: true, msg: "" }, { id: "ref", t: "Review ?", need: "ref" }], steps: { news: true, bias: true, liq: true, plan: true }, kz: KZ, newsPad: 15 };
  const base = { qs: ["clair", "som", "rev", "ref"], ans: { clair: true, som: true, rev: false, ref: false }, bias: { w: "Haussier", d: "Haussier" }, liq: { dol: "PDH" }, plan: { kz: ["or"] } };
  eq("avis prêt", C.verdict(base, cfg, { news }), { lvl: "ready", reasons: [] });
  eq("réponse non bloquante → conditions", C.verdict({ ...base, ans: { ...base.ans, som: false } }, cfg, { news }).lvl, "cond");
  eq("réponse bloquante → pas aujourd'hui (texte par défaut)", C.verdict({ ...base, ans: { ...base.ans, rev: true } }, cfg, { news }), { lvl: "stop", reasons: [{ sev: "stop", t: "« Revanche ? » : oui." }] });
  eq("réflexion sans effet", C.verdict({ ...base, ans: { ...base.ans, ref: true } }, cfg, { news }).lvl, "ready");
  eq("news rouge dans la killzone", C.verdict({ ...base, plan: { kz: ["macros"] } }, cfg, { news }).reasons.map((r) => r.t), ["CPI à 8h30 pendant Macros AM : pas de trade de 8h15 à 8h45."]);
  eq("plan vide", C.verdict({ qs: [], ans: {} }, cfg, {}).reasons.map((r) => r.t), ["Biais HTF pas défini.", "Pas de DOL défini.", "Pas de killzone choisie."]);
  eq("étapes désactivées", C.verdict({ qs: [], ans: {} }, { ...cfg, steps: { news: false, bias: false, liq: false, plan: false } }, {}).lvl, "ready");
  eq("biais opposés = info", C.verdict({ ...base, bias: { w: "Haussier", d: "Baissier" } }, cfg, { news }).lvl, "ready");
  eq("marché fermé", C.verdict(base, cfg, { news, day: { st: "closed", name: "Christmas" } }).reasons[0], { sev: "stop", t: "Marché fermé aujourd'hui (Christmas)." });
  const now = C.nyMs("2026-12-07", 620), lc = { times: ["09:30", "11:10", "13:30", "16:00"], open: "07:00" }, fri = C.nyMs("2026-12-11", 620);
  eq("heures de verrou", C.lockOpts(now, lc, 670).map((o) => o.label), ["Fin de ta killzone (11h10)", "13h30", "16h00", "Demain 7h00"]);
  eq("verrou en cours : jamais plus court", C.lockOpts(now, lc, 670, C.nyMs("2026-12-07", 840)).map((o) => o.label), ["16h00", "Demain 7h00"]);
  eq("prochaine séance un vendredi = lundi 7h00", [C.lockOpts(fri, lc, null).map((o) => o.label).pop(), C.ny(C.nextOpen(fri, lc))], ["Lundi 7h00", { ymd: "2026-12-14", min: 420, wd: 1 }]);
  eq("heure saisie : aujourd'hui ou demain", [C.untilTxt(C.atNext(now, "14:45"), now), C.untilTxt(C.atNext(now, "08:00"), now), C.untilTxt(C.nyMs("2026-12-10", 420), now)], ["14h45", "demain 8h00", "jeudi 7h00"]);
  const st = C.stats({ "2026-12-07": { fin: 1, lvl: "ready" }, "2026-12-04": { fin: 1, lvl: "stop" }, "2026-12-03": { fin: 0, lvl: "cond" }, "2026-12-05": { fin: 1, lvl: "cond" } }, "2026-12-07", 5);
  eq("historique (jours de bourse, check-ins terminés)", [st.list.map((x) => x.lvl), st.done, st.ready, st.stop], [[null, null, null, "stop", "ready"], 2, 1, 1]);
} catch (e) { errors.push("sessCalc : " + e.message); }

// Statistiques › filtre par stratégie (stratCalc, extrait d'index.html) : trade relié à une fiche = strat, le reste = hors strat, signaux et comptes cramés
try {
  const S = new Function(grab("stratCalc") + "; return stratCalc;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`stratCalc ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const T = (id, acc, e, x, dir, size, pl, c = "MNQH27") => ({ ID: id, "ID TopstepX": acc, Entry: `2026-12-14T${e}Z`, Exit: `2026-12-14T${x}Z`, Direction: dir, Size: size, Contract: c, "P&L": pl, Fees: 1, Commissions: 1, Day: "2026-12-14" });
  const F = [T("m1", "1", "15:02:00", "15:10:00", "Long", 2, 102), T("m2", "1", "15:05:00", "15:10:00", "Long", 2, 52), T("h1", "1", "15:12:00", "15:13:30", "Short", 2, -98), T("h2", "2", "15:20:00", "15:20:30", "Long", 1, -498, "NQH27"), T("h3", "2", "17:30:00", "17:40:00", "Long", 1, 12)];
  const R = S(F, new Map([["m1", { k: "macro" }]]), [{ "ID TopstepX": "1", Statut: "Actif" }, { "ID TopstepX": "2", Statut: "Cramé" }, { "ID TopstepX": "3", Statut: "Cramé" }]), sg = (id) => R.byId.get(id).sig.map((x) => x.s);
  eq("fiche liée à toute la position", [R.byId.get("m2").k, R.kinds.macro.n, R.kinds.macro.trades, R.kinds.macro.net], ["macro", 1, 2, 150]);
  eq("hors strat", [R.kinds.hors.n, R.kinds.hors.net], [3, -590]);
  eq("signaux (après un gain, mini = 10 micros, revenge d'un autre compte, hors fenêtre)", [sg("h1"), sg("h2"), sg("h3")], [[], ["revenge", "taille", "scalp", "gambling"], ["fenetre"]]);
  eq("comptes", R.accs.map((a) => [a.id, a.burned, a.hors.net, a.strat.net]), [["1", false, -100, 150], ["2", true, -490, 0]]);
  // journées Apex (_day) : hors strat un jour sans fiche, « nc » un jour avec fiche, classées à la main si tu veux ; ni signal, ni position, ni revenge pour les autres
  const J = (id, d, pl) => ({ ID: id, _day: true, _n: 4, "ID TopstepX": "9", Entry: d + "T21:00:00Z", Exit: d + "T21:00:00Z", Direction: "", Size: 0, Contract: "", "P&L": pl, Fees: 0, Commissions: 0, Day: d }), DD = [J("a", "2026-11-30", -5), J("b", "2026-12-11", -300), J("c", "2026-12-14", 700), J("d", "2026-12-15", 40), J("e", "2026-12-15", 60)];
  const A = S([...F, ...DD], new Map([["m1", { k: "macro" }], ["d", { k: "macro", man: true }], ["e", { k: "hors", man: true }]]), [{ "ID TopstepX": "9", Statut: "Cramé" }], { from: "2026-12-01", jours: new Set(["2026-12-14", "2026-12-15"]) });
  eq("journées Apex classées", DD.map((t) => A.byId.get(t.ID).k), ["avant", "hors", "nc", "macro", "hors"]);
  eq("journées Apex : comptées dans le net, pas dans les positions", [[A.kinds.hors.n, A.kinds.hors.jours, A.kinds.hors.net], [A.kinds.nc.n, A.kinds.nc.jours, A.kinds.nc.net, A.kinds.nc.wr], [A.kinds.macro.n, A.kinds.macro.jours, A.kinds.macro.net]], [[3, 2, -830], [0, 1, 700, 1], [1, 1, 190]]);
  eq("signaux inchangés", ["h1", "h2", "h3", "b"].map((i) => A.byId.get(i).sig.map((x) => x.s)), [[], ["revenge", "taille", "scalp", "gambling"], ["fenetre"], []]);
} catch (e) { errors.push("stratCalc : " + e.message); }
// Statistiques › tous les comptes des pages Comptes (histFills, extrait d'index.html) : exécutions Topstep → positions, heure de Chicago été / hiver, journées Apex, comptes sans détail, comptes déjà synchronisés et Practice écartés
try {
  const H = new Function(grab("histFills") + "; return histFills;")(), S = new Function(grab("stratCalc") + "; return stratCalc;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`histFills ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const f = (id, t, side, size, price, pl) => ({ id, t, day: t.slice(0, 10), side, size, prod: "MNQH6", price, fees: 1, pl }), acc = (id, name, o) => ({ id, name, kind: "Challenge", status: "Closed", startBalance: "50000", balance: "47900", mll: "2000", start: "2026-02-01", ...o });
  const C = { topstep: { accounts: [acc("1", "50KTC-1", { trades: [f("a3", "2026-02-03 09:06:00", "Sell", 3, 103, 20), f("a1", "2026-02-03 09:05:00", "Buy", 1, 100, 0), f("a2", "2026-02-03 09:05:30", "Buy", 2, 101.5, 0), f("b1", "2026-07-03 09:05:00", "Sell", 1, 100, 0), f("b2", "2026-07-03 09:06:00", "Buy", 1, 90, 20)] }), acc("2", "50KTC-SYNC", { trades: [f("c1", "2026-02-03 09:05:00", "Buy", 1, 1, 0)] }), acc("3", "PRAC-1", { kind: "Practice", trades: [f("d1", "2026-02-03 09:05:00", "Buy", 1, 1, 0)] })] },
    mffu: { accounts: [acc("m1abcdefg", "MFFU1", { status: "Passed", trades: [{ open: Date.UTC(2026, 0, 5, 15, 2), close: Date.UTC(2026, 0, 5, 15, 3), side: "SHORT", asset: "NQH6", qty: 1, entry: 10, exit: 9, gross: 20, fees: 4, net: 16, day: "2026-01-05" }] })] } };
  const R = H(C, new Set(["50KTC-SYNC"]));
  eq("positions", R.trades.map((t) => [t.ID, t.Entry, t.Direction, t.Size, t["Entry Price"], t["Exit Price"], t["Net P&L"], t.Symbol]), [["ha1", "2026-02-03T15:05:00Z", "Long", 3, 101, 103, 17, "MNQ"], ["hb1", "2026-07-03T14:05:00Z", "Short", 1, 100, 90, 18, "MNQ"], ["hm1abcdef-" + Date.UTC(2026, 0, 5, 15, 2), "2026-01-05T15:02:00Z", "Short", 1, 10, 9, 16, "NQ"]]);
  eq("comptes", R.comptes.map((c) => [c.Nom, c.Statut, c.Type]), [["Topstep 50K …TC-1", "Cramé", "Challenge"], ["MFFU 50K …FFU1", "Passé", "Challenge"]]);
  eq("avant la première fiche", S(R.trades, new Map([["hb1", { k: "or1" }]]), R.comptes, { from: "2026-02-01" }).pos.map((g) => g.k), ["avant", "hors", "or1"]);
  const X = H({ updated: "2026-12-16T17:44:58Z", apex: { accounts: [{ id: "PA-APEX-1-14", name: "PA-APEX-1-14", kind: "Funded", stage: "PA (Performance Account)", status: "Blown", startBalance: 50000, balance: 49400, summary: { liquidation: null }, sessions: [{ d: "2026-09-01", bal: 50000, pnl: 0, fills: 0 }, { d: "2026-09-02", bal: 51000.5, pnl: 1000.5, fills: 3 }, { d: "2026-09-03", bal: 49400, pnl: -100.5, fills: 6 }] }, { id: "APEX-1-03", name: "APEX-1-03", kind: "Challenge", status: "Passed", startBalance: 50000, balance: 53092.8, sessions: [], days: [], purchases: [{ date: "2025-05-28" }] }] }, phidias: { accounts: [{ id: "PP-77", name: "PP-77", kind: "Challenge", status: "Active", startBalance: null, balance: null }] } }, new Set());
  eq("Apex : une ligne par journée tradée, solde du soir gardé", X.trades.map((t) => [t.ID, t["ID TopstepX"], t.Day, t._day, t._n, t["Net P&L"], t["Solde fin de journée"], t.Size]), [["apex:PA-APEX-1-14-2026-09-02", "PA-APEX-1-14", "2026-09-02", true, 3, 1000.5, 51000.5, 0], ["apex:PA-APEX-1-14-2026-09-03", "PA-APEX-1-14", "2026-09-03", true, 6, -100.5, 49400, 0]]);
  eq("Apex et comptes sans détail", X.comptes.map((c) => [c.Nom, c._firm, !!c._jo, !!c._vide, c.Type, c.Statut, c["Plus haut solde"] ?? null, c["Total P&L"] ?? null, c["Date de début"], c["Dernière synchro"]]), [["Apex 50K …PA-1-14", "apex", true, false, "Funded", "Cramé", 51000.5, null, "2026-09-02", "2026-12-16T17:44:58Z"], ["Apex 50K …1-03", "apex", true, true, "Challenge", "Passé", null, 3092.8, "2025-05-28", "2026-12-16T17:44:58Z"], ["Phidias 0K …P-77", "phidias", false, true, "Challenge", "Actif", null, null, null, "2026-12-16T17:44:58Z"]]);
} catch (e) { errors.push("histFills : " + e.message); }
// Statistiques › compteurs réussis : ratés (scoreCalc, extrait d'index.html) : challenges, funded (payout), resets, un compte vu deux fois compté une fois, statut TopstepX prioritaire, Practice écartés
try {
  const S = new Function(grab("scoreCalc") + "; return scoreCalc;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`scoreCalc ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); }, A = (id, name, kind, status) => ({ id, name, kind, status });
  const C = { updated: "u", topstep: { accounts: [A("1", "50KTC-100001", "Challenge", "Passed"), A("2", "50KTC-100002", "Challenge", "Closed (abonnement annulé)"), A("3", "50KTC-100003", "Challenge", "Active"), A("4", "EXPRESS-V2-100004", "Funded", "Active"), A("5", "PRAC-100005", "Practice", "Closed")], purchases: [{ type: "Reset", account: "50KTC-100001" }, { type: "Reset 50K Buying Power - No Fee Reset Credit", account: "50KTC-100003" }, { type: "Activation-Fee", account: "EXPRESS-V2-100004" }] },
    apex: { accounts: [A("PA-1", "PA-1", "Funded", "Blown"), A("PA-2", "PA-2", "Funded", "Blown"), A("AP-3", "AP-3", "Challenge", "Passed")], payouts: [{ account: "PA-1", amount: 1500, paid: 1500, requestStatus: "Paid" }, { account: "PA-1", amount: 1500, paid: 1500, requestStatus: "Paid" }, { account: "PA-2", amount: 500, paid: null, requestStatus: "Rejected" }] },
    mffu: { accounts: [A("m1", "MF1", "Funded", "Closed"), A("m2", "MF2", "Challenge", "Failed")], purchases: [{ type: "Core30dLive (reset)", account: "MF1" }, { type: "Core Normal (reset)", account: "MF2" }, { type: "Core Normal (reset)", account: "INCONNU" }], payouts: [{ account: "MF1", amount: 1000, paid: 800, requestStatus: "Processed" }] } };
  const T = [{ _all: true, "ID TopstepX": "ALL" }, { "ID TopstepX": "31", "Nom TopstepX": "50KTC-100003", Type: "Challenge", Statut: "Cramé" }, { "ID TopstepX": "32", "Nom TopstepX": "50KTC-SKU-V2-100001", Type: "Challenge", Statut: "Archivé" }, { "ID TopstepX": "33", "Nom TopstepX": "50KTC-100009", Type: "Challenge", Statut: "Actif" }, { "ID TopstepX": "34", "Nom TopstepX": "PRAC-9", Type: "Paper", Statut: "Actif" }], R = S(C, T), v = (o) => [o.ok, o.ko, o.run];
  eq("challenges", [v(R.ch), v(R.ch.by.topstep), v(R.ch.by.apex), v(R.ch.by.mffu)], [[2, 3, 1], [1, 2, 1], [1, 0, 0], [0, 1, 0]]);
  eq("funded : un payout versé suffit, une demande refusée ne compte pas", [v(R.fu), v(R.fu.by.apex), v(R.fu.by.mffu), v(R.fu.by.topstep)], [[2, 1, 1], [1, 1, 0], [1, 0, 0], [0, 0, 1]]);
  eq("resets : résultat du compte rouvert", [v(R.rs), v(R.rs.by.topstep), v(R.rs.by.mffu), R.firms, R.n], [[2, 2, 0], [1, 1, 0], [1, 1, 0], ["topstep", "apex", "mffu"], 10]);
  eq("sans comptes.json : TopstepX seul", [v(S(null, T).ch), S(null, []).n], [[0, 2, 1], 0]);
} catch (e) { errors.push("scoreCalc : " + e.message); }
// Statistiques → Notion (tsxNotion, extrait d'index.html) : pas de doublon, rien d'écrit par-dessus la main, comptes créés / mis à jour
try {
  const S = new Function(grab("stratCalc") + "; return stratCalc;")(), N = new Function(grab("tsxNotion") + "; return tsxNotion;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`tsxNotion ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const T = (id, acc, e, x, size, pl, bal) => ({ ID: id, "ID TopstepX": acc, Entry: `2026-12-14T${e}Z`, Exit: `2026-12-14T${x}Z`, Direction: "Long", Size: size, Contract: "MNQH27", Symbol: "MNQ", "Entry Price": 100, "Exit Price": 101, "P&L": pl, Fees: 1, Commissions: 1, Day: "2026-12-14", ...(bal != null ? { "Solde fin de journée": bal } : {}) });
  const C = [{ "ID TopstepX": "30000001", Nom: "A", Type: "Funded", Statut: "Actif", "Solde de départ": 0, "Total P&L": 5 }, { "ID TopstepX": "30000002", Nom: "B", Type: "Challenge", Statut: "Cramé", "Solde de départ": 50000, "Total P&L": -9 }];
  const F = [T("1000001", "30000001", "15:02:00", "15:10:00", 2, 102), T("1000002", "30000001", "15:12:00", "15:12:30", 9, -98, 2), T("1000003", "30000002", "15:12:02", "15:12:30", 9, -98, 49900), T("1000004", "30000001", "18:00:00", "18:10:00", 1, 12), T("1000005", "30000001", "19:00:00", "19:10:00", 1, 12)];
  const L = new Map([["1000001", { k: "macro", name: "Macro 10h" }]]), P = [{ _id: "x4", Name: "Import TopstepX – à journaler", "ID TopstepX": "1000004", Commentaire: "", Erreur: [], Status: ["SL"], Time: [] }, { _id: "x5", Name: "Mon trade", "ID TopstepX": "1000005", Commentaire: "à moi", Erreur: [] }], R = N(S(F, L, C), C, P, [{ _id: "c2", "ID TopstepX": "30000002", Statut: "Payout", "Total P&L": 3 }]);
  eq("lignes à créer", R.add.map((x) => [x.g.id, x.props.Name, x.props["Respect du plan ?"], x.props.Time, x.twin]), [["1000001", "Macro 10h", [], ["9:50 to 10:10"], null], ["1000002", "Hors strat · Scalping", ["Non"], ["Silver Bullet NY AM"], null], ["1000003", "Hors strat · Scalping", ["Non"], ["Silver Bullet NY AM"], "1000002"]].map((x, i) => (i ? [x[0], "Hors strat · Gambling", ...x.slice(2)] : x)));
  eq("solde de fin de journée", R.add.map((x) => [x.props["Solde fin de journée"], x.props["PNL cumulé fin de journée"]]), [[undefined, undefined], [2, 2], [49900, -100]]);
  eq("champs vides seulement, ligne à la main intacte", R.upd.map((u) => [u.id, u.props]), [["x4", { Erreur: ["Hors macro"], "Respect du plan ?": ["Non"], "Règles respectées": "Non", Time: ["12:50 to 13:10"] }]]);
  eq("comptes", R.accs.map((a) => [a.id, a.props.Nom || null, a.props.Statut || null, a.props["Total P&L"]]), [[null, "A", "Actif", 5], ["c2", null, null, -9]]);
  const AX = [{ _hist: true, "ID TopstepX": "PA-APEX-1-14", "Nom TopstepX": "PA-APEX-1-14", Nom: "Apex 50K …PA-1-14", Type: "Funded", Statut: "Cramé", "Solde de départ": 50000 }, { _hist: true, "ID TopstepX": "h9", "Nom TopstepX": "OLD", Nom: "Topstep 50K …9", Type: "Challenge", Statut: "Cramé", "Solde de départ": 50000 }], day = (d, pnl) => ({ acc: "PA-APEX-1-14", day: d, pnl, n: 3 });
  const Q = N(S([], new Map(), []), AX, [{ Date: "2026-12-03", PNL: -500, "ID TopstepX": "" }, { Date: "2026-12-04", "ID TopstepX": "apex:PA-APEX-1-14-2026-12-04" }], [], { from: "2026-12-01", ficheDays: new Set(["2026-12-02"]), days: [day("2026-11-30", -1), day("2026-12-01", -90), day("2026-12-02", 5), day("2026-12-03", -502), day("2026-12-04", 7)] });
  eq("Apex : journée sans fiche, pas de doublon, compte créé seulement s'il sert", [Q.add.map((x) => [x.g.id, x.props.PNL]), Q.apexSkip, Q.accs.map((a) => [a.props.Nom, a.props["Prop firm"], a.icon])], [[["apex:PA-APEX-1-14-2026-12-01", -90]], 1, [["Apex 50K …PA-1-14", "Apex", "🔴"]]]);
  const k = (d, pnl, c) => ({ ...day(d, pnl), k: c }), Q2 = N(S([{ ID: "apex:PA-APEX-1-14-2026-12-01", _day: true, "ID TopstepX": "PA-APEX-1-14", Entry: "2026-12-01T21:00:00Z", Exit: "2026-12-01T21:00:00Z", Day: "2026-12-01", "P&L": -90 }], new Map(), []), AX, [], [], { days: [k("2026-12-01", -90, "hors"), k("2026-12-02", 5, "nc"), k("2026-12-03", 8, "macro"), k("2025-12-03", 9, "avant")] });
  eq("ancien compte créé aussi quand il a une fiche « Comptes tradés par jour », jamais en double", [N(S([], new Map(), []), AX, [], [], { need: new Set(["h9"]) }).accs.map((a) => [a.id, a.props.Nom, a.props["ID TopstepX"], a.props["Prop firm"], a.props.Type, a.icon]), N(S([], new Map(), []), AX, [], [{ _id: "c9", "ID TopstepX": "OLD", Statut: "Cramé" }], { need: new Set(["h9"]) }).accs.length], [[[null, "Topstep 50K …9", "OLD", "Topstep", "Challenge", "🔴"]], 0]);
  eq("Apex : classement de Statistiques, une journée n'est jamais écrite comme un trade", [Q2.add.map((x) => [x.g.id, x.props.Name]), Q2.apexSkip], [[["apex:PA-APEX-1-14-2026-12-01", "Hors strat · Journée Apex"]], 2]);
  eq("hors strat seulement", N(S(F, L, C), C, [], [], { horsOnly: true }).add.map((x) => x.g.id), ["1000002", "1000003", "1000004", "1000005"]);
  eq("jours passés seulement", N(S(F, L, C), C, [], [], { before: "2026-12-14" }).add.length, 0);
} catch (e) { errors.push("tsxNotion : " + e.message); }
// Statistiques au soir d'un jour (tsxSoir, extrait d'index.html) : solde, plus haut et plancher MLL de ce soir-là, compte fini = dernière fiche, historique coupé au même jour
try {
  const E = new Function(grab("tsxSoir") + "; return tsxSoir;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`tsxSoir ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const T = (id, acc, d, net) => ({ ID: id, "ID TopstepX": acc, Day: d, Entry: d + "T15:00:00Z", Exit: d + "T15:05:00Z", Direction: "Long", Size: 2, Symbol: "MNQ", "Entry Price": 100, "Exit Price": 101, "P&L": net + 2, Fees: 1, Commissions: 1 });
  const C = [{ "ID TopstepX": "1", "Nom TopstepX": "TC-1", Nom: "A", Statut: "Passé", Archivé: true, "Archivé le": "x", "Solde de départ": 50000, "Solde TopstepX": 53000, "Plus haut solde": 53000, "Plancher MLL": 49500, "Dernière synchro": "s" }, { "ID TopstepX": "2", Nom: "B", Type: "Funded", Statut: "Cramé", "Solde de départ": 0, "Solde TopstepX": -936, "Plus haut solde": 1064, "Plancher MLL": -936, "Dernière synchro": "s" }];
  const F = [T("a", "1", "2026-12-01", 1500), T("b", "1", "2026-12-02", -700), T("c", "1", "2026-12-02", 200), T("d", "1", "2026-12-03", 2000), T("e", "2", "2026-12-02", 1064), T("f", "2", "2026-12-04", -2000)];
  const H = { topstep: { accounts: [{ id: "9", name: "OLD", startBalance: 50000, balance: 48000, status: "Closed", trades: [{ day: "2026-12-01", pl: 100, fees: 2 }, { day: "2026-12-05", pl: -2098, fees: 0 }] }, { id: "1", name: "TC-1", trades: [{ day: "2026-12-01" }] }, { id: "8", name: "LATE", trades: [{ day: "2026-12-05" }] }] }, apex: { accounts: [{}] } };
  const see = (d) => E(C, F, H, d, (L) => ({ "Total Trades": L.length })).comptes.map((c) => [c.Nom, c.Statut, c["Solde TopstepX"], c["Plus haut solde"], c["Plancher MLL"], c["Total Trades"] ?? null, "Archivé" in c, c["Dernière synchro"]]);
  eq("premier soir", see("2026-12-01"), [["A", "Actif", 51500, 50000, 48000, 1, false, null]]);
  eq("deuxième soir (plus haut = clôture de la veille ; funded à 0 $)", see("2026-12-02"), [["A", "Actif", 51000, 51500, 49500, 3, false, null], ["B", "Actif", 1064, 0, -2000, 1, false, null]]);
  eq("dernier soir d'un compte : sa dernière fiche, sans l'heure de synchro d'aujourd'hui", see("2026-12-03")[0], ["A", "Passé", 53000, 53000, 49500, null, true, null]);
  eq("aujourd'hui : rien ne change", E(C, F, H, "2026-12-05", () => ({})).comptes, C);
  eq("meilleur et pire trade", (({ comptes: [c] }) => [c["Best Trade · détail"], c["Worst Trade · détail"]])(E(C, F, H, "2026-12-02")), ["Long 2 /MNQ @ 100 · Exited @ 101 · 12/01/2026 16:00:00", "Long 2 /MNQ @ 100 · Exited @ 101 · 12/02/2026 16:00:00"]);
  const Q = E(C, F, H, "2026-12-02"); eq("trades et historique coupés au même jour, comptes synchronisés écartés", [Q.trades.map((t) => t.ID), Q.C.topstep.accounts.map((a) => [a.name, a.trades.length, a.status, a.balance]), Q.C.mffu.accounts, Q.C.apex.accounts], [["a", "b", "c", "e"], [["OLD", 1, "Active", 50098]], [], []]);
  const AP = { apex: { accounts: [{ id: "PA-1", status: "Blown", startBalance: 50000, balance: 48000, sessions: [{ d: "2026-12-01", bal: 50900, pnl: 900, fills: 2 }, { d: "2026-12-03", bal: 48000, pnl: -2900, fills: 5 }], days: [{ d: "2026-12-01", pnl: 900 }, { d: "2026-12-03", pnl: -2900 }] }, { id: "PA-2", sessions: [], days: [] }] } }, ap = (d) => E(C, F, AP, d).C.apex.accounts.map((a) => [a.id, a.status, a.balance, a.sessions.length, a.days.length]);
  eq("Apex au soir du jour : solde de ce soir-là, compte pas encore ouvert ou sans journée écarté", [ap("2026-11-30"), ap("2026-12-02"), ap("2026-12-03")], [[], [["PA-1", "Active", 50900, 1, 1]], [["PA-1", "Blown", 48000, 2, 2]]]);
} catch (e) { errors.push("tsxSoir : " + e.message); }
// Private Journal › Comptes tradés par jour (tsxJours, extrait d'index.html) : une fiche par compte et par jour, pas de doublon, chiffres corrigés, screens manquants ou à refaire
try {
  const S = new Function(grab("stratCalc") + "; return stratCalc;")(), J = new Function(grab("tsxJours") + "; return tsxJours;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`tsxJours ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const T = (id, acc, d, h, net) => ({ ID: id, "ID TopstepX": acc, Day: d, Entry: `${d}T${h}:00Z`, Exit: `${d}T${h}:30Z`, Direction: "Long", Size: 1, Contract: "MNQH27", "P&L": net + 2, Fees: 1, Commissions: 1 });
  const C = [{ _all: true, "ID TopstepX": "ALL" }, { "ID TopstepX": "31", Nom: "Topstep 50K …0031 « Test »", Type: "Challenge" }, { "ID TopstepX": "h7", "Nom TopstepX": "MFFU-7", Nom: "MFFU 50K …FU-7", Type: "Funded", _hist: true }, { "ID TopstepX": "44", Nom: "Topstep 150K …0044", Type: "Paper" }, { "ID TopstepX": "PA-1", "Nom TopstepX": "PA-1", Nom: "Apex 50K …PA-1", Type: "Funded", _hist: true }];
  const X = S([T("m", "31", "2026-12-14", "15:00", 300), T("h", "31", "2026-12-14", "18:00", -120.5), T("i", "31", "2026-12-14", "19:00", -50), T("j", "31", "2026-12-15", "15:00", -10), T("k", "h7", "2026-12-14", "15:00", 40), T("p", "44", "2026-12-14", "15:00", 9)], new Map([["m", { k: "macro" }]]), C), R = J(X, C, [], {});
  eq("fiches à créer, la plus récente d'abord", R.add.map((x) => [x.props.Name, x.props.Date, x.props["ID TopstepX"], x.props.Time, x.props["Hors strat"], x.props["Trades Time"], x.props["Trades hors strat"], x.shot]), [["15/12/26 · …0031 « Test » Challenge", "2026-12-15", "31", 0, -10, 0, 1, true], ["14/12/26 · …0031 « Test » Challenge", "2026-12-14", "31", 300, -170.5, 1, 2, true], ["14/12/26 · MFFU …FU-7 Funded", "2026-12-14", "MFFU-7", 0, 40, 0, 1, true]]);
  const row = (id, d, i, o) => ({ _id: id, Date: d, "ID TopstepX": i, Time: 0, "Hors strat": -10, "Trades Time": 0, "Trades hors strat": 1, ...o });
  const Q = J(X, C, [row("a", "2026-12-15", "31", { Screens: 3 }), row("b", "2026-12-14", "31", { Time: 0, "Hors strat": 129.44, "Trades hors strat": 3, Screens: 5 }), row("c", "2026-12-14", "MFFU-7", { "Hors strat": 40, Screens: null })], {});
  eq("à jour, corrigée (screens à refaire) et sans screen", [Q.add.length, Q.upd, Q.shots], [0, [{ id: "b", props: { Time: 300, "Hors strat": -170.5, "Trades Time": 1, "Trades hors strat": 2 } }], [{ id: "b", acc: "31", day: "2026-12-14", redo: true }, { id: "c", acc: "h7", day: "2026-12-14", redo: false }]]);
  const K = J(X, C, [row("a", "2026-12-15", "31", { Screens: 3, _rel: { Compte: 0 } }), row("b", "2026-12-14", "31", { Time: 0, "Hors strat": 129.44, "Trades hors strat": 3, Screens: 5, _rel: { Compte: 0 } }), row("c", "2026-12-14", "MFFU-7", { "Hors strat": 40, Screens: 2, _rel: { Compte: 1 } })], {});
  eq("fiche pas encore reliée à son compte : reliée, sans refaire ses screens", [K.upd, K.shots.map((x) => x.id), [...K.accs]], [[{ id: "a", props: {}, acc: "31", lier: true }, { id: "b", props: { Time: 300, "Hors strat": -170.5, "Trades Time": 1, "Trades hors strat": 2 }, acc: "31", lier: true }], ["b"], ["31", "h7"]]);
  eq("bornes de dates", [J(X, C, [], { before: "2026-12-15" }).add.length, J(X, C, [], { since: "2026-12-15" }).add.length], [2, 1]);
  eq("Apex : journée sans fiche = hors strat, avec une fiche = non classé", (({ add, shots }) => [add.map((x) => [x.props.Name, x.props.Time ?? null, x.props["Hors strat"] ?? null, x.props["Non classé"] ?? null, x.shot]), shots])(J(S([], new Map(), []), C, [], { days: [{ acc: "PA-1", day: "2026-12-14", pnl: -90 }, { acc: "PA-1", day: "2026-12-11", pnl: 55 }], ficheDays: new Set(["2026-12-11"]) })), [[["14/12/26 · Apex …PA-1 Funded", 0, -90, null, true], ["11/12/26 · Apex …PA-1 Funded", null, null, 55, true]], []]);
  const V = J(S([], new Map(), []), C, [{ _id: "u", Date: "2026-12-11", "ID TopstepX": "PA-1", "Non classé": 55, Screens: 3 }, { _id: "v", Date: "2026-12-14", "ID TopstepX": "PA-1", Time: 0, "Hors strat": -90 }], { days: [{ acc: "PA-1", day: "2026-12-14", pnl: -90, k: "hors" }, { acc: "PA-1", day: "2026-12-11", pnl: 55, k: "macro" }] });
  eq("Apex : journée classée à la main dans Statistiques (ancien champ vidé, screens refaits), fiche sans screen", [V.add, V.upd, V.shots], [[], [{ id: "u", props: { Time: 55, "Hors strat": 0, "Non classé": null } }], [{ id: "v", acc: "PA-1", day: "2026-12-14", redo: false }, { id: "u", acc: "PA-1", day: "2026-12-11", redo: true }]]);
} catch (e) { errors.push("tsxJours : " + e.message); }
// Journal › Discipline (discCalc, extrait d'index.html) : positions par compte, règles du plan du matin, coût des erreurs, discipline, notes, séries de jours propres
try {
  const D = new Function(grab("discCalc") + "; return discCalc;")(), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`discCalc ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const T = (id, acc, e, x, dir, size, net) => ({ ID: id, "ID TopstepX": acc, Entry: e, Exit: x, Direction: dir, Size: size, "Net P&L": net, Day: e.slice(0, 10) }), ms = (v) => Date.parse(v);
  const fills = [T("a1", "1", "2026-12-08T15:00:00Z", "2026-12-08T15:10:00Z", "Long", 1, 150), T("b1", "1", "2026-12-09T15:00:00Z", "2026-12-09T15:10:00Z", "Long", 1, 120),
    T("c0", "1", "2026-12-10T13:35:00Z", "2026-12-10T13:40:00Z", "Long", 1, 50), T("c1", "1", "2026-12-10T14:55:00Z", "2026-12-10T15:05:00Z", "Long", 1, -200), T("c1b", "1", "2026-12-10T14:57:00Z", "2026-12-10T15:04:00Z", "Long", 1, -50),
    T("c2", "1", "2026-12-10T15:10:00Z", "2026-12-10T15:20:00Z", "Short", 2, -400), T("c3", "1", "2026-12-10T18:00:00Z", "2026-12-10T18:10:00Z", "Long", 1, 80), T("k1", "2", "2026-12-10T14:55:00Z", "2026-12-10T15:05:00Z", "Long", 1, -100)];
  const tags = { c1: { Note: "A+", "Respect du plan ?": ["Oui"], "RR fait": -1 }, c2: { Note: "B", "Respect du plan ?": ["Non"], Erreur: ["Revenge trade", "FOMO"], Risque: 200 }, c3: { Erreur: ["Overtrading", "N/A"], "Raison de sortie": "Sortie manuelle : peur" }, a1: { Note: "A+", "Respect du plan ?": ["Oui"], "RR fait": 1.5 } };
  const plans = { "2026-12-09": { fin: ms("2026-12-09T12:00:00Z"), lvl: "ready", trades: 2 }, "2026-12-10": { fin: ms("2026-12-10T13:00:00Z"), lvl: "cond", trades: 3, size: "1", risk: "250", loss: "", kz: [{ n: "Macros AM", a: 470, b: 670 }] } };
  const news = (d) => (d === "2026-12-10" ? [{ n: "CPI", i: "high", m: 510 }] : []), O = { tags: (id) => tags[id], plans, news, since: "2026-12-09", cool: 15, newsPad: 15 };
  const R = D(fills, O), P = R.pos.filter((p) => p.acc === "1" && p.day === "2026-12-10");
  eq("positions (fills qui se chevauchent regroupés, heure NY)", P.map((p) => [p.id, p.ids.length, p.size, p.net, p.min]), [["c0", 1, 1, 50, 515], ["c1", 2, 2, -250, 595], ["c2", 1, 2, -400, 610], ["c3", 1, 1, 80, 780]]);
  eq("règles cassées (news, taille, pause, trades max, killzone)", P.map((p) => p.broken.map((b) => b.r)), [["news"], ["size"], ["size", "cool"], ["trades", "kz"]]);
  eq("perte max du plan atteinte", D(fills, Object.assign({}, O, { plans: Object.assign({}, plans, { "2026-12-10": Object.assign({}, plans["2026-12-10"], { loss: "500" }) }) })).pos.find((p) => p.id === "c3").broken.map((b) => b.t), ["4e trade du jour (max 3)", "Entrée à 13h00, hors de Macros AM", "Déjà 600 $ perdus (max 500 $)"]);
  eq("autre compte compté à part", R.pos.filter((p) => p.acc === "2").map((p) => p.broken.length), [0]);
  eq("tags : note, plan, erreurs, R", P.map((p) => [p.grade, p.plan, p.errs, p.r, p.exitWhy]), [[null, null, [], null, null], ["A+", 1, [], -1, null], ["B", 0, ["Revenge trade", "FOMO"], -2, null], [null, null, ["Overtrading"], null, "Sortie manuelle : peur"]]);
  eq("règles agrégées", Object.fromEntries(Object.entries(R.rules).map(([k, v]) => [k, [v.applied, v.broken, v.cost]])), { trades: [6, 1, 80], size: [5, 2, -650], kz: [5, 1, 80], news: [5, 1, 50], cool: [2, 1, -400], loss: [5, 0, 0], checkin: [6, 0, 0], stop: [0, 0, 0] });
  eq("coût des erreurs", R.errors.map((x) => [x.k, x.n, x.net, x.avgR]), [["Revenge trade", 1, -400, -2], ["FOMO", 1, -400, -2], ["Overtrading", 1, 80, null]]);
  eq("respect du plan", [R.disc.n, R.disc.yes, R.disc.no, R.disc.wrYes, R.disc.netYes, R.disc.netNo], [3, 2, 1, 0.5, -100, -400]);
  eq("notes", R.grades.map((g) => [g.k, g.n, g.net, g.avgR]), [["A+", 2, -100, 0.25], ["B", 1, -400, -2]]);
  eq("journées et séries", [R.days.map((d) => [d.day, d.n, d.clean]), R.streak], [[["2026-12-08", 1, true], ["2026-12-09", 1, true], ["2026-12-10", 5, false]], { cur: 0, best: 2 }]);
  const one = (o) => D([T("e1", "1", "2026-12-14T15:00:00Z", "2026-12-14T15:05:00Z", "Long", 1, 10)], o).pos[0].broken.map((b) => b.r);
  eq("check-in manquant / fait après le trade / avis « Pas aujourd'hui »", [one({ since: "2026-12-09" }), one({ since: "2026-12-09", plans: { "2026-12-14": { fin: ms("2026-12-14T16:00:00Z"), lvl: "ready" } } }), one({ plans: { "2026-12-14": { fin: ms("2026-12-14T12:00:00Z"), lvl: "stop" } } })], [["checkin"], ["checkin"], ["stop"]]);
  eq("règles coupées", D(fills, Object.assign({}, O, { on: { size: false, kz: false, news: false, cool: false, trades: false } })).total.broken, 0);
  eq("totaux", [R.total.n, R.total.net, R.total.broken, R.total.brokenNet, R.total.tagged, R.total.errN, R.total.errNet], [7, -350, 4, -520, 4, 2, -320]);
} catch (e) { errors.push("discCalc : " + e.message); }

// Journal › Performance (perfCalc, extrait d'index.html) : équité nette / brute, drawdown, espérance, R, séries, jour × killzone, heure d'entrée, contexte, comptes, tags
try {
  const D = new Function(grab("discCalc") + "; return discCalc;")(), PC = new Function(grab("perfCalc") + "; return perfCalc;")();
  const eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`perfCalc ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  const ny = (ms) => { const d = new Date(ms - 5 * 3600e3); return { ymd: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() }; };
  const T = (id, acc, e, x, dir, size, pnl, fee) => ({ ID: id, "ID TopstepX": acc, Entry: e, Exit: x, Direction: dir, Size: size, "P&L": pnl, "Net P&L": pnl - fee });
  const F = [T("a", "1", "2026-12-07T14:00:00Z", "2026-12-07T14:10:00Z", "Long", 1, 300, 4), T("b", "1", "2026-12-07T14:30:00Z", "2026-12-07T14:40:00Z", "Long", 1, -200, 4),
    T("c", "1", "2026-12-07T15:00:00Z", "2026-12-07T15:05:00Z", "Short", 1, -100, 4), T("d", "1", "2026-12-07T15:20:00Z", "2026-12-07T15:30:00Z", "Short", 1, 500, 4),
    T("e", "2", "2026-12-08T13:00:00Z", "2026-12-08T13:20:00Z", "Long", 2, -400, 8), T("f", "2", "2026-12-08T19:00:00Z", "2026-12-08T19:10:00Z", "Long", 1, 100, 4)];
  const tags = { a: { "RR fait": 1.5, "PDA HTF": ["FVG", "OB"] }, b: { Risque: 200 }, d: { "RR fait": 2.5 }, e: { "RR fait": -1 } };
  const pos = D(F, { tags: (id) => tags[id] || null, ny, on: {} }).pos;
  const R = PC(pos, { kz: [{ id: "macros", n: "Macros AM", a: 470, b: 670 }, { id: "sbam", n: "SB AM", a: 600, b: 660 }], verdict: (d) => (d === "2026-12-07" ? "ready" : d === "2026-12-08" ? "none" : null),
    news: (d) => d === "2026-12-08", dim: (g) => (tags[g.id] || {})["PDA HTF"], bucket: 30 }), s = R.sum;
  eq("net / brut / frais", [s.n, s.net, s.gross, s.fees], [6, 172, 200, 28]);
  eq("gagnants, PF, espérance, R", [s.wins, s.losses, s.pf, s.exp, s.rn, s.expR, s.payoff], [3, 3, 1.24, 28.67, 4, 0.5, 1.24]);
  eq("équité nette (ordre des sorties)", R.eq.map((e) => e.cum), [296, 92, -12, 484, 76, 172]);
  eq("drawdown max, plus long, actuel", [R.dd.max, R.dd.maxAt, R.dd.peakAt, R.dd.recAt, R.dd.long.n, R.dd.long.rec, R.dd.cur, R.dd.curN], [408, 4, 3, null, 2, true, 312, 2]);
  eq("séries et résultat juste avant l'entrée (même jour)", [R.streak.win, R.streak.loss, R.streak.cur.k, R.streak.after.loss.n, R.streak.after.loss.wins, R.streak.after.loss2.n, R.streak.after.win.n], [1, 2, "win", 3, 2, 1, 1]);
  eq("journées", [R.days.n, R.days.green, R.days.best.net, R.days.worst.net], [2, 1, 484, -312]);
  eq("distribution des R (cases de 0,5 R)", R.hist.filter((h) => h.n).map((h) => [h.c, h.n]), [[-1, 2], [1.5, 1], [2.5, 1]]);
  eq("jour × killzone (chevauchement compté dans chaque killzone)", [R.grid.cols.map((c) => c.id), R.grid.rows.slice(0, 2).map((r) => r.cells.map((c) => c.n)), R.grid.rows.length], [["macros", "sbam", "_out"], [[4, 2, 0], [1, 0, 1]], 5]);
  eq("heures d'entrée (tranches vides comprises)", R.hours.slice(0, 5).map((h) => [h.a, h.n]), [[480, 1], [510, 0], [540, 1], [570, 1], [600, 2]]);
  eq("contexte (avis du matin, news)", [R.ctx.verdict.list.map((x) => [x.k, x.n]), R.ctx.news.list.map((x) => [x.k, x.n])], [[["ready", 4], ["none", 2]], [["yes", 2], ["no", 4]]]);
  eq("par compte (drawdown de chaque compte)", R.accounts.map((a) => [a.k, a.net, a.dd]), [["1", 484, 308], ["2", -312, 408]]);
  eq("par tag (plusieurs valeurs, sans tag à part)", [R.dims.list.map((x) => [x.k, x.n]), R.dims.none.n], [[["FVG", 1], ["OB", 1]], 5]);
  eq("R par le plan du matin (rOf)", PC(pos, { rOf: (g) => (g.r != null ? g.r : Math.round((g.net / 200) * 100) / 100) }).sum.rn, 6);
  eq("période vide", [PC([], {}).n, PC([], {}).dd.max, PC([], {}).sum.wr, PC([], {}).hours.length], [0, 0, null, 0]);
} catch (e) { errors.push("perfCalc : " + e.message); }
// Comptes › Bilan (propBilan) et Simulateur (propSim, propWhatIf, propDays, propSynth), extraits d'index.html
try {
  const PB = new Function(grab("propBilan") + "; return propBilan;")();
  const S = new Function(grab("propSim") + "; return { propSim, propWhatIf, propDays, propSynth };")();
  const eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`prop ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  // ---- bilan : frais contre payouts
  const C = {
    topstep: { accounts: [{ id: "S1", name: "50KTC-1", stage: "Trading Combine", status: "Passed", start: "2026-08-02" }, { id: "X1", name: "EXPRESS-1", stage: "Express Funded", status: "Active", start: "2026-08-20" }],
      purchases: [{ date: "2026-08-01T10:00", amount: 49, type: "Trading Combine 50K", account: "50KTC-1" }, { date: "2026-08-15", amount: 149, type: "Activation fee", account: "X1" }, { date: "2026-09-01", amount: 49, type: "Monthly subscription" }],
      payouts: [{ account: "EXPRESS-1", requested: "2026-09-20", finalized: "2026-09-22", amount: 1000, paid: 900 }, { account: "EXPRESS-1", requested: "2026-10-05", amount: 500, paid: null }, { account: "EXPRESS-1", requested: "2026-10-01", amount: 300, paid: null, requestStatus: "Denied" }] },
    apex: { accounts: [{ id: "APX-1", name: "APX-1", stage: "Evaluation", status: "Blown", start: "2026-07-10" }], purchases: [{ date: "2026-07-09", amount: 39, type: "Evaluation 50K", account: "APX-1" }, { date: "2026-07-20", amount: 80, type: "Reset", account: "APX-1" }], payouts: [] },
    phidias: { accounts: [], purchases: [{ date: "2026-09-10", amount: 100, cur: "EUR", type: "Challenge 50K" }], payouts: [] } };
  const B = PB(C, { fx: { "2026-09-10": 0.8 }, today: "2026-11-15", names: { topstep: "Topstep", apex: "Apex", phidias: "Phidias" } });
  eq("frais / payouts", [B.total.spent, B.total.paid, B.total.net, B.total.pending, B.total.nBuy, B.total.nPay, B.total.nPend], [491, 900, 409, 500, 6, 1, 1]);
  eq("mois", B.byMonth.map((m) => [m.m, m.spent, m.paid, m.cumNet]), [["2026-07", 119, 0, -119], ["2026-08", 198, 0, -317], ["2026-09", 174, 900, 409], ["2026-10", 0, 0, 409], ["2026-11", 0, 0, 409]]);
  const x1 = B.accounts.find((a) => a.id === "X1");
  eq("compte funded", [x1.kind, x1.cost, x1.paid, x1.nPay, x1.pending, x1.net], ["Funded", 149, 900, 1, 500, 751]);
  eq("compte challenge", B.accounts.filter((a) => a.kind === "Challenge").map((a) => [a.id, a.st, a.cost, a.nBuy]), [["S1", "Passed", 49, 1], ["APX-1", "Blown", 119, 2]]);
  eq("sans compte", [B.loose.spent, B.loose.n], [174, 2]);
  eq("par type", B.byType.map((t) => [t.t, t.v, t.n]), [["eval", 262, 4], ["activation", 149, 1], ["reset", 80, 1]]);
  eq("par prop firm", B.byFirm.map((f) => [f.k, f.spent, f.paid, f.net, f.challenges, f.passed, f.blown, f.funded]), [["topstep", 247, 900, 653, 1, 1, 0, 1], ["apex", 119, 0, -119, 1, 0, 1, 0], ["phidias", 125, 0, -125, 0, 0, 0, 0]]);
  eq("réussite, coût par funded", [B.total.passRate, B.total.costPerFunded, B.total.paidBack], [0.5, 491, 1]);
  const BE = PB(C, { ccy: "EUR", fx: { "2026-08-01": 0.9, "2026-09-22": 0.85, "2026-09-10": 0.8 }, fxLast: 0.86 });
  eq("euros (taux du jour, sinon dernier taux)", [BE.total.spent, BE.total.paid, BE.est, BE.miss], [Math.round((49 * 0.9 + 149 * 0.86 + 49 * 0.86 + 39 * 0.86 + 80 * 0.86 + 100) * 100) / 100, 765, 5, 0]);
  eq("bilan vide", [PB({}, {}).total.spent, PB(null).byMonth.length, PB({}).accounts.length], [0, 0, 0]);
  // ---- et si
  const W = S.propWhatIf;
  eq("et si : arrêt après 2 pertes", W([[-100, -100, 300]], { stopLosses: 2 }), [[-100, -100]]);
  eq("et si : max 1 position", W([[-100, -100, 300]], { maxTrades: 1 }), [[-100]]);
  eq("et si : stop journalier", W([[-100, -100, 300]], { dayStop: 150 }), [[-100, -100]]);
  eq("et si : arrêt sur gain", W([[200, -50, 80]], { dayTarget: 150 }), [[200]]);
  eq("et si : taille", W([[100.5, -40]], { size: 2 }), [[201, -80]]);
  eq("et si : règles respectées", W([[{ net: -100, bad: true }, { net: 50, bad: false }], [{ net: -30, bad: true }]], { rulesOnly: true }), [[50]]);
  // ---- journées réelles : par compte et par jour, dans l'ordre des entrées
  const P = [{ acc: "1", day: "2026-12-07", ms: 3, net: 50 }, { acc: "1", day: "2026-12-07", ms: 1, net: -20, broken: [{ r: "kz" }] }, { acc: "2", day: "2026-12-07", ms: 2, net: 10 }, { acc: "1", day: "2026-12-08", ms: 5, net: 5, errs: ["FOMO"] }];
  eq("journées", S.propDays(P), [[{ net: -20, bad: true }, { net: 50, bad: false }], [{ net: 10, bad: false }], [{ net: 5, bad: true }]]);
  eq("journées d'un compte et d'une période", S.propDays(P, { acc: "1", from: "2026-12-08" }), [[{ net: 5, bad: true }]]);
  // ---- simulation : Topstep 50K (objectif 3 000, MLL 2 000 fin de journée bloquée au départ, consistance 55 %, 2 jours mini)
  const TS = { start: 50000, target: 3000, mll: 2000, type: "eod", lock: true, cons: 55, minDays: 2 };
  let r = S.propSim([[1000]], TS, { runs: 50 });
  eq("toujours +1 000 : passé en 3 jours", [r.pass, r.fail, r.passDays.p50, r.stats.days, r.stats.avg], [1, 0, 3, 1, 1000]);
  r = S.propSim([[-700]], TS, { runs: 50 });
  eq("toujours −700 : cramé au 3e jour", [r.fail, r.failDays.p50, r.why.mll], [1, 3, 50]);
  r = S.propSim([[2000]], TS, { runs: 5 }); eq("consistance 55 % : 2 000 / 0,55 → 2 jours", r.passDays.p50, 2);
  r = S.propSim([[2000]], Object.assign({}, TS, { cons: 30 }), { runs: 5 }); eq("consistance 30 % : 4 jours", r.passDays.p50, 4);
  r = S.propSim([[2000]], Object.assign({}, TS, { cons: 0, minDays: 0 }), { runs: 5 }); eq("sans consistance ni minimum : 2 jours", r.passDays.p50, 2);
  r = S.propSim([[4000]], Object.assign({}, TS, { cons: 0, minDays: 0 }), { runs: 5 }); eq("objectif en 1 jour", r.passDays.p50, 1);
  r = S.propSim([[4000]], Object.assign({}, TS, { cons: 0, minDays: 2 }), { runs: 5 }); eq("2 jours minimum", r.passDays.p50, 2);
  // limite journalière : pause à la limite, ou échec
  const DL = Object.assign({}, TS, { dll: 1000, target: 100000 });
  r = S.propSim([[-600, -600]], DL, { runs: 3, paths: 1 }); eq("DLL en pause : coupée à −1 000, cramé au 2e jour", [r.fail, r.failDays.p50, r.paths[0].pts], [1, 2, [50000, 49000, 48000]]);
  r = S.propSim([[-600, -600]], Object.assign({}, DL, { dllMode: "fail" }), { runs: 3 }); eq("DLL en échec", [r.fail, r.failDays.p50, r.why.dll], [1, 1, 3]);
  // plancher bloqué au solde de départ ou non (ordre imposé : +3 000 puis −2 500)
  const LK = Object.assign({}, TS, { target: 100000, cons: 0, maxDays: 2 });
  r = S.propSim([[3000], [-2500]], LK, { runs: 1, seq: [0, 1] }); eq("plancher bloqué à 50 000", [r.nTime, r.nFail], [1, 0]);
  r = S.propSim([[3000], [-2500]], Object.assign({}, LK, { lock: false }), { runs: 1, seq: [0, 1] }); eq("plancher qui suit (51 000)", [r.nFail, r.failDays.p50], [1, 2]);
  // intraday : le plancher suit le plus haut de la journée ; fin de journée : non
  const IN = { start: 50000, target: 100000, mll: 2000, lock: false, maxDays: 1 };
  r = S.propSim([[1500, -2100]], Object.assign({ type: "intraday" }, IN), { runs: 1 }); eq("intraday : cramé", r.nFail, 1);
  r = S.propSim([[1500, -2100]], Object.assign({ type: "eod" }, IN), { runs: 1 }); eq("fin de journée : pas cramé", [r.nFail, r.nTime], [0, 1]);
  r = S.propSim([[1500, -2100]], Object.assign({ type: "static" }, IN), { runs: 1 }); eq("plancher fixe : pas cramé", r.nFail, 0);
  r = S.propSim([[100]], Object.assign({}, TS, { maxDays: 5 }), { runs: 4 }); eq("délai dépassé", [r.time, r.nTime], [1, 4]);
  // tirage au hasard reproductible, proportions cohérentes
  const mix = [[400], [-300], [250, -100], [-500], [600]], a1 = S.propSim(mix, TS, { runs: 3000, seed: 7 }), a2 = S.propSim(mix, TS, { runs: 3000, seed: 7 });
  eq("même graine, même résultat", [a1.nPass, a1.nFail, a1.nTime], [a2.nPass, a2.nFail, a2.nTime]);
  if (Math.abs(a1.pass + a1.fail + a1.time - 1) > 1e-9 || a1.pass < 0.3 || a1.pass > 0.95) errors.push(`prop sim mélange : pass ${a1.pass} fail ${a1.fail}`);
  if (!(a1.passDays.p25 <= a1.passDays.p50 && a1.passDays.p50 <= a1.passDays.p75)) errors.push("prop sim quartiles : " + JSON.stringify(a1.passDays));
  eq("parcours gardés", [a1.paths.length, a1.paths[0].pts[0]], [40, 50000]);
  eq("aucune journée", [S.propSim([], TS).ok, S.propSim([[]], TS).reason], [false, "nodays"]);
  // « mes chiffres »
  const syn = S.propSynth({ wr: 100, avgW: 300, avgL: 200, perDay: 2 }, 50, 3);
  eq("mes chiffres", [syn.length, syn.every((d) => d.length === 2 && d.every((p) => p.net >= 180 && p.net <= 420))], [50, true]);
  const syn2 = S.propSynth({ wr: 0, avgW: 300, avgL: 200, perDay: 1.5 }, 400, 3), sz = syn2.map((d) => d.length);
  eq("mes chiffres : pertes, 1 ou 2 positions", [syn2.every((d) => d.every((p) => p.net < 0)), Math.min(...sz), Math.max(...sz)], [true, 1, 2]);
} catch (e) { errors.push("propBilan / propSim : " + e.message); }

// Calendrier : news Forex Factory du soir (tools/export-calendrier.js → api/ff-calendar.json) et fusion dans l'app (ffMerge, extrait d'index.html)
try {
  const X = require("./export-calendrier.js"), eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) errors.push(`calendrier ${n} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };
  eq("ny (hiver / été)", [X.ny(Date.parse("2026-12-11T19:00:00Z")), X.ny(Date.parse("2027-07-02T12:30:00Z"))], [{ ymd: "2026-12-11", t: "2:00 PM" }, { ymd: "2027-07-02", t: "8:30 AM" }]);
  eq("dimanche et paramètre week=", [X.sunday("2026-12-09"), X.sunday("2026-12-06"), X.ffWeek("2026-12-13")], ["2026-12-06", "2026-12-06", "dec13.2026"]);
  const J = X.fromJson([{ title: "FOMC Member Waller Speaks", country: "USD", date: "2026-12-11T14:00:00-05:00", impact: "Medium", forecast: "", previous: "" },
    { title: "Unemployment Claims", country: "USD", date: "2026-12-10T08:30:00-05:00", impact: "Low", forecast: "193K", previous: "181K" },
    { title: "Cash Rate", country: "AUD", date: "2026-12-07T22:30:00-05:00", impact: "High" }, { title: "Bank Holiday", country: "USD", date: "2026-12-25T00:00:00-05:00", impact: "Holiday" }]);
  eq("export officiel (USD, impact, heure NY)", J, { "2026-12-11": [{ t: "2:00 PM", n: "FOMC Member Waller Speaks", i: "med", f: "", p: "" }], "2026-12-10": [{ t: "8:30 AM", n: "Unemployment Claims", i: "low", f: "193K", p: "181K" }] });
  const P = X.fromStates([{ dateline: 1797141600, events: [{ currency: "USD", impactName: "high", name: "CPI m/m", timeLabel: "7:30am", timeMasked: false, dateline: 1797514200, forecast: "0.2%", previous: "0.3%", actual: "" },
    { currency: "USD", impactName: "low", name: "Treasury Currency Report", timeLabel: "Tentative", timeMasked: true, dateline: 1797141600 }, { currency: "EUR", impactName: "high", name: "ECB Press Conference", timeLabel: "8:45am", dateline: 1797514200 },
    { currency: "USD", impactName: "non-economic", name: "Daylight Saving", timeLabel: "All Day", dateline: 1797141600 }] }]);
  eq("pages (heure d'après dateline, sans heure = Tentative)", P, { "2026-12-17": [{ t: "8:30 AM", n: "CPI m/m", i: "high", f: "0.2%", p: "0.3%", a: "" }], "2026-12-13": [{ t: "Tentative", n: "Treasury Currency Report", i: "low", f: "", p: "", a: "" }] });
  eq("doublons à 5 min près", X.dedupe([{ t: "8:16 AM", n: "ADP Weekly Employment Change", i: "low" }, { t: "8:15 AM", n: "ADP Weekly Employment Change", i: "low" }, { t: "8:30 AM", n: "Trade Balance", i: "low" }]).map((e) => e.t), ["8:16 AM", "8:30 AM"]);
  const o = { weeks: {}, days: {} }; eq("semaine trop courte refusée", [X.take(o, "2026-12-06", { "2026-12-07": [{ t: "3:00 PM", n: "Consumer Credit m/m", i: "low" }] }, "json"), Object.keys(o.days).length], [false, 0]);

  const M = new Function(grab("ffMerge") + "; return ffMerge;")();
  const app = [{ t: "2:00 PM", n: "FOMC Rate Decision · Statement · SEP", i: "high", k: "ev" }, { t: "2:30 PM", n: "FOMC Press Conference", i: "high", k: "ev" }, { n: "ORCL · ADBE earnings", k: "after" }];
  const r1 = M(app, [{ t: "2:00 PM", n: "Federal Funds Rate", i: "high" }, { t: "2:00 PM", n: "FOMC Economic Projections", i: "high" }, { t: "2:00 PM", n: "FOMC Statement", i: "high" }, { t: "2:30 PM", n: "FOMC Press Conference", i: "high" }, { t: "10:00 AM", n: "Existing Home Sales", i: "low" }]);
  eq("FOMC : lignes regroupées gardées, news ajoutée, earnings intacts", [r1.events.map((e) => e.t + " " + e.n + " " + (e.i || "")), r1.added, r1.removed, r1.changed],
    [["10:00 AM Existing Home Sales low", "2:00 PM FOMC Rate Decision · Statement · SEP high", "2:30 PM FOMC Press Conference high", "undefined ORCL · ADBE earnings "], 1, 0, 0]);
  const r2 = M([{ t: "8:30 AM", n: "CPI & Core CPI (m/m, y/y)", i: "high", k: "ev" }, { t: "8:30 AM", n: "Unemployment Claims", i: "med", k: "ev" }],
    [{ t: "8:30 AM", n: "Core CPI m/m", i: "high" }, { t: "8:30 AM", n: "CPI y/y", i: "high" }, { t: "8:30 AM", n: "Unemployment Claims", i: "low" }]);
  eq("CPI regroupé, impact des Claims selon Forex Factory", [r2.events.map((e) => e.n + ":" + e.i), r2.added, r2.changed], [["CPI & Core CPI (m/m, y/y):high", "Unemployment Claims:low"], 0, 1]);
  const r3 = M([{ t: "10:00 AM", n: "ISM Services PMI (est.)", i: "med", k: "ev" }, { t: "9:45 AM", n: "Old Event", i: "low", k: "ev" }, { t: "All day", n: "Congressional Elections", i: "high", k: "ev" }, { t: "1:00 PM", n: "Ma news", i: "high", k: "ev", u: 1 }],
    [{ t: "10:00 AM", n: "ISM Services PMI", i: "high" }, { t: "2:00 PM", n: "FOMC Member Waller Speaks", i: "med" }, { t: "1:00 PM", n: "Ma news", i: "low" }]);
  eq("(est.) renommé, news disparue retirée, sans heure et saisie à la main gardées, Waller ajouté", [r3.events.map((e) => e.t + " " + e.n + ":" + e.i + (e.u ? " (main)" : "") + (e.ff ? " (FF)" : "")), r3.added, r3.removed],
    [["All day Congressional Elections:high", "10:00 AM ISM Services PMI:high", "1:00 PM Ma news:high (main)", "2:00 PM FOMC Member Waller Speaks:med (FF)"], 1, 1]);
  eq("jour vide côté Forex Factory : les news datées partent", M([{ t: "8:30 AM", n: "Retail Sales", i: "high", k: "ev" }], []).events.length, 0);
  eq("personnes différentes à la même heure", M([{ t: "2:00 PM", n: "Fed Chair Powell Speaks", i: "high", k: "ev" }], [{ t: "2:00 PM", n: "FOMC Member Waller Speaks", i: "med" }]).events.map((e) => e.n), ["FOMC Member Waller Speaks"]);
} catch (e) { errors.push("calendrier Forex Factory : " + e.message); }

// v1.193.0 : polices des modèles du calendrier : chacune dans le lien Google Fonts (web) et dans desktop/prepare.js (app hors ligne)
try {
  const m = /const TPL_FONTS=\{([\s\S]*?)\n?\s*\};/.exec(html), names = [...m[1].matchAll(/"([^"]+)":\[/g)].map((x) => x[1]), prep = read("desktop/prepare.js"), link = /fonts\.googleapis\.com\/css2[^"]*/.exec(html)[0], deps = JSON.parse(read("desktop/package.json"));
  if (names.length < 10) errors.push("TPL_FONTS : liste des polices illisible");
  for (const n of names) { const id = n.toLowerCase().replace(/ /g, "-");
    if (!link.includes("family=" + n.replace(/ /g, "+"))) errors.push(`police « ${n} » absente du lien Google Fonts`);
    if (!prep.includes(`["${n}","${id}"`)) errors.push(`police « ${n} » absente de desktop/prepare.js`);
    if (!JSON.stringify(deps).includes(`"@fontsource/${id}"`)) errors.push(`@fontsource/${id} absent de desktop/package.json`); }
} catch (e) { errors.push("polices des modèles : " + e.message); }

// v1.192.0 : plan du jour écrit d'après les news (planAuto) : note = décision, plan = pourquoi et quand
try {
  const P = new Function(grab("planAuto") + "; return planAuto;")(), e = (t, n, i) => ({ t, n, i, k: "ev" });
  const eq = (n, o, note, re, st) => { const r = P(o); if (r.note !== note || !re.test(r.plan) || (r.st || "") !== (st || "")) errors.push(`planAuto ${n} : ${JSON.stringify(r)}`); };
  const cpi = [e("8:30 AM", "CPI & Core CPI (m/m, y/y)", "high")], fomc = [e("2:00 PM", "FOMC Rate Decision · Statement · SEP", "high")], low = [e("8:30 AM", "Goods Trade Balance", "low")];
  eq("lundi sans news", { dow: 1, evs: low, next: [] }, "No news, so I'm waiting for macro timings.", /New York Open/);
  eq("mardi sans news", { dow: 2, evs: low, next: [e("2:00 PM", "FOMC Meeting Minutes", "high")] }, "Normal trading.", /^No important news/);
  eq("FOMC Minutes (pas une décision)", { dow: 3, evs: [e("2:00 PM", "FOMC Meeting Minutes", "high")], next: [] }, "Normal trading.", /only in the PM \(FOMC Meeting Minutes, 2:00 PM\)/);
  eq("31 décembre", { dow: 4, last: true, evs: [e("8:30 AM", "Unemployment Claims", "med")], next: [] }, "Normal trading.", /Unemployment Claims at 8:30 AM[\s\S]*Year-end/);
  eq("férié", { dow: 5, st: "closed", evs: [], next: [] }, "", /^No trading\.$/);
  eq("FOMC", { dow: 3, evs: fomc, next: cpi }, "No trading.", /2:00 PM/, "key");
  eq("CPI", { dow: 4, evs: cpi, next: [] }, "Normal trading after release.", /before CPI \(8:30 AM\)/, "key");
  eq("veille de CPI", { dow: 1, evs: [], next: cpi }, "Low probability day.", /^Day before CPI/, "low");
  eq("veille de NFP", { dow: 4, evs: [e("8:30 AM", "Unemployment Claims", "med")], next: [e("8:30 AM", "NFP · Unemployment Rate · AHE", "high")] }, "Low probability day.", /NFP/, "low");
  eq("ADP n'est pas NFP", { dow: 2, evs: [], next: [e("8:15 AM", "ADP Non-Farm Employment Change", "high")] }, "Normal trading.", /No important/);
  eq("PCE", { dow: 3, evs: [e("8:30 AM", "Core PCE · Final GDP", "high")], next: [] }, "Normal trading.", /30 minutes after/);
} catch (e) { errors.push("planAuto : " + e.message); }

const invoked =new Set([...read("desktop/preload.js").matchAll(/ipcRenderer\.invoke\("([^"]+)"/g)].map((m) => m[1]));
const handled = new Set([...read("desktop/main.js").matchAll(/ipcMain\.handle\("([^"]+)"/g)].map((m) => m[1]));
// v1.185.6 : actions GitHub épinglées par l'empreinte de leur commit (40 caractères), jamais par une étiquette (v5…) qui peut être déplacée
try {
  const wf = path.join(root, ".github", "workflows");
  for (const f of fs.existsSync(wf) ? fs.readdirSync(wf).filter((x) => /\.ya?ml$/.test(x)) : [])
    for (const m of read(".github/workflows/" + f).matchAll(/^\s*-?\s*uses:\s*(\S+)/gm))
      if (!/^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/.test(m[1]) && !/^\.\//.test(m[1])) errors.push(`${f} : action non épinglée par SHA (${m[1]}) : mets l'empreinte du commit + « # vX.Y.Z » en commentaire`);
} catch (e) { errors.push("actions épinglées : " + e.message); }
// relance automatique du build Mac : elle suit le build par son nom ; renommé d'un seul côté, elle ne partirait plus, sans rien dire
try {
  const nom = (/^name:\s*(.+?)\s*$/m.exec(read(".github/workflows/build-mac.yml")) || [])[1], suivi = (/^\s*workflows:\s*\["([^"]+)"\]/m.exec(read(".github/workflows/relance-mac.yml")) || [])[1];
  if (!nom || nom !== suivi) errors.push(`relance-mac.yml suit « ${suivi} » mais build-mac.yml s'appelle « ${nom} »`);
} catch (e) { errors.push("relance du build Mac : " + e.message); }

// v1.157.0 : calendrier des contrats et bascule réelle de TopstepX : index.html (rollCal) = desktop/contracts.js (contractAt), mêmes dates
try {
  const RC = new Function(grab("rollCal") + "; return rollCal;")(), CT = require("../desktop/contracts");
  const nyc = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/.exec(s); return CT.nyUtc(+m[1], +m[2] - 1, +m[3], +m[4]) + +m[5] * 60; };
  const OVS = [null, { code: "Z26", at: nyc("2026-12-14 10:00"), n: 1 }, { code: "H27", at: nyc("2026-12-11 10:00"), n: 1 },
    { code: "H27", at: nyc("2026-12-15 09:00"), n: 1, sw: { from: "Z26", to: "H27", t: nyc("2026-12-14 18:00") } }, { code: "Z26", at: nyc("2026-12-14 10:00"), n: 2 }];
  const same = (r, t, ov) => { const a = RC.frontAt(r, t, ov), b = CT.contractAt(CT.CAL[r], t, ov);
    if (!a || !b || a.code !== b.code || a.start !== b.start || a.end !== b.end) throw new Error(`${r} ${new Date(t * 1000).toISOString()} (${ov ? ov.code + " lu " + new Date(ov.at * 1000).toISOString() : "calendrier"}) : index.html ${a && a.code} ≠ contracts.js ${b && b.code}`); };
  for (const r of ["NQ", "NKD", "6E", "ZN"]) for (const ov of OVS) for (let t = nyc("2026-01-01 00:00"); t < nyc("2027-12-31 00:00"); t += 11 * 3600 + 13 * 60) same(r, t, ov);
  for (const ov of OVS) for (let t = nyc("2026-12-04 00:00"); t < nyc("2026-12-21 00:00"); t += 1800) same("NQ", t, ov); // autour de la bascule de décembre 2026
  const eqc = (label, got, want) => { if (got !== want) throw new Error(`${label} : ${got} au lieu de ${want}`); };
  eqc("NQ jeudi 10/12/2026 06:14", RC.frontAt("NQ", nyc("2026-12-10 06:14")).code, "Z26");
  eqc("NQ dimanche 13/12 17:59", RC.frontAt("NQ", nyc("2026-12-13 17:59")).code, "Z26");
  eqc("NQ dimanche 13/12 18:00 (roll du CME lundi 14)", RC.frontAt("NQ", nyc("2026-12-13 18:00")).code, "H27");
  eqc("TopstepX encore sur Z26 lundi 12:00", RC.frontAt("NQ", nyc("2026-12-14 12:00"), OVS[1]).code, "Z26");
  eqc("en attente de TopstepX", RC.frontAt("NQ", nyc("2026-12-14 12:00"), OVS[1]).late, true);
  eqc("bascule vue lundi 18:00", RC.frontAt("NQ", nyc("2026-12-14 17:59"), OVS[3]).code + RC.frontAt("NQ", nyc("2026-12-14 18:00"), OVS[3]).code, "Z26H27");
  // v1.185.2 : Backtesteur : nom du contrat (NQZ26 / NQH27…) d'après la date du replay ; son repli local donne les mêmes contrats que rollCal
  const BL = new Function(grab("btCtr") + "; return ctrCodeLocal;")();
  const blSame = (t) => { const a = RC.frontAt("NQ", t).code, b = BL(t); if (a !== b) throw new Error(`Backtesteur ${new Date(t * 1000).toISOString()} : ${b} au lieu de ${a}`); };
  for (let t = nyc("2025-01-01 00:00"); t < nyc("2030-01-01 00:00"); t += 3 * 3600 + 17 * 60) blSame(t);
  for (let y = 2025; y <= 2029; y++) for (const qm of [2, 5, 8, 11]) { const r = RC.rollTime("idx", y, qm); for (let t = r - 2 * 86400; t < r + 2 * 86400; t += 1800) blSame(t); blSame(r - 1); blSame(r); }
  eqc("Backtesteur dimanche 13/12/2026 17:59 puis 18:00", BL(nyc("2026-12-13 17:59")) + BL(nyc("2026-12-13 18:00")), "Z26H27");
  eqc("Backtesteur heure d'été : dimanche 14/03/2027 17:59 puis 18:00", BL(nyc("2027-03-14 17:59")) + BL(nyc("2027-03-14 18:00")), "H27M27");
  if (/const CTR = \{[^\n]*Z26|const SYMNAME = \{[^\n]*Z26/.test(html)) throw new Error("Backtesteur : contrat écrit en dur (Z26) dans CTR ou SYMNAME");
} catch (e) { errors.push("rollCal : " + e.message); }

// v1.179.0 : alertes ntfy / Discord : index.html (pushCore, version web) = desktop/push.js (app), mêmes réglages, requêtes et résultats
try {
  const PC = new Function(grab("pushCore") + "; return pushCore;")(), PJ = require("../desktop/push");
  const HOOK = "https://discord.com/api/webhooks/123456/abcDEF-xyz_123", NT = { topic: "ict-abcdef", server: "https://ntfy.sh" };
  const J = (x) => JSON.stringify(x), eqj = (label, a, b) => { if (J(a) !== J(b)) throw new Error(`${label} : index.html ${J(a)} ≠ push.js ${J(b)}`); };
  for (const c of [null, {}, { via: "ntfy", topic: "ict-abcdef", server: "https://ntfy.sh/" }, { via: "discord", url: HOOK }, { ntfy: NT, discord: { url: HOOK } }, { discord: { url: "https://example.com/x" } }]) {
    eqj("norm " + J(c), PC.norm(c), PJ.norm(c)); eqj("status " + J(c), PC.status(PC.norm(c)), PJ.status(PJ.norm(c))); }
  for (const x of [{ via: "discord", url: " " + HOOK }, { via: "discord", url: "https://discord.com/api/webhooks/x/y" }, { via: "ntfy", topic: "ict-abcdef", server: "" }, { via: "ntfy", topic: "a b" }, { via: "x" }]) eqj("check " + J(x), PC.check(x), PJ.check(x));
  for (const m of [{ kind: "fj", title: "*BREAKING*", body: "# titre\n- liste\nS&P_500 ||x|| @everyone", prio: "high", tag: "rotating_light" }, { kind: "chart", title: "Alerte · NQH27", body: "OB H1\nPrix : 26312.25" }, { kind: "kz", title: "Killzone" }, { kind: "rappel", title: "Opening Bell · 9h30 New York (15h30 chez toi)", body: "Maintenant : Wall Street ouvre.", prio: "high", tag: "bell" }, { kind: "news", title: "News rouge dans 5 min", body: "08:30 (New York) : CPI m/m", prio: "high" }, { kind: "test", title: "Test", body: "ok" }, { kind: "close", title: "Clôture TopstepX à 16h10 (New York)", body: "Dans 10 min : ferme tes positions.", prio: "high" }, { kind: "autre", title: "x".repeat(300), body: "y".repeat(3000) }, {}])
    for (const [v, c] of [["ntfy", NT], ["discord", { url: HOOK }]]) eqj("request " + v + " " + J(m).slice(0, 40), PC.request(v, c, m), PJ.request(v, c, m));
  for (const r of [[], [{ via: "ntfy", ok: true }], [{ via: "ntfy", ok: true }, { via: "discord", ok: false, reason: "HTTP 404" }]]) eqj("summary " + J(r), PC.summary(r), PJ.summary(r));
} catch (e) { errors.push("pushCore : " + e.message); }

// v1.202.0 : page Préparer (prepCalc : COT, saisonnalité, earnMerge), Montée en puissance (scaleSim), classeur Excel (xlsxMake)
try {
  const J = JSON.stringify, eq = (n, a, b) => { if (J(a) !== J(b)) errors.push(`v1.202 ${n} : ${J(a)} au lieu de ${J(b)}`); }, near = (n, a, b) => { if (!(Math.abs(a - b) < 0.05)) errors.push(`v1.202 ${n} : ${a} au lieu de ${b}`); };
  const { P, earnMerge } = new Function(grab("prepCalc") + "; return { P: prepCalc, earnMerge };")(), S = new Function(grab("scaleSim") + "; return scaleSim;")(), X = new Function(grab("xlsxMake") + "; return xlsxMake;")();
  // semaine à préparer, mois en arrière, échéance
  eq("weekFor", ["2026-12-30", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"].map(P.weekFor), ["2026-12-28", "2026-12-28", "2027-01-04", "2027-01-04", "2027-01-04"]);
  eq("monthsBack", [P.monthsBack("2026-08-31", 6), P.monthsBack("2026-12-21", 12)], ["2026-02-28", "2025-12-21"]); eq("expiry", [P.expiry("2026-12-14", "2026-12-21"), P.expiry("2026-12-18", "2026-12-25"), P.expiry("2026-11-10", "2026-11-24")], ["2026-12-18", null, null]);
  // COT : lignes de la CFTC, doublon, code inconnu ; variation contre le rapport d'au moins 6 jours plus tôt ; indice 0-100
  const raw = (d, c, s) => ({ k: "20974+", d: d + "T00:00:00.000", cl: String(c), cs: "0", nl: "0", ns: String(-s), pl: "1", ps: "0" });
  const R = P.cotRows([raw("2026-12-21", 40, 5), raw("2026-12-14", 10, 7), raw("2026-12-16", 90, 9), raw("2026-12-01", 0, 1), raw("2026-05-01", -500, 0), { k: "x", d: "2026-12-21" }]).nq, c = P.cotStat(R, 6);
  eq("cotRows", R.map((r) => r.slice(0, 3)), [["2026-05-01", -500, 0], ["2026-12-01", 0, 1], ["2026-12-14", 10, 7], ["2026-12-16", 90, 9], ["2026-12-21", 40, 5]]); eq("cotStat", [c.prev, c.comm.net, c.comm.chg, c.spec.chg, c.exp, c.n], ["2026-12-14", 40, 30, -2, "2026-12-18", 4]); near("indice", c.comm.idx, 40 / 90 * 100); near("indice spec", c.spec.idx, 50);
  eq("cotKnown", [P.cotKnown(R, "2026-12-14", "2026-12-28").length, P.cotKnown(R, "2026-12-28", "2026-12-28").length], [2, 5]);
  // vraies données : chiffres vérifiés sur la CFTC et Yahoo le 30/12/2026 (ES : semaine du 28 déc. sur 15 ans, une semaine quelconque)
  const W = P.weekly(JSON.parse(read("api/saison-spx.json")).rows), s = P.seasonWeek(W, "2026-12-28", 15); eq("saison ES", [s.wk.n, s.wk.up, s.list[14].mon], [15, 5, "2025-12-29"]); near("saison ES moyenne", s.wk.avg, 0.15); near("saison ES médiane", s.wk.med, -0.36); near("saison ES quelconque", s.any.avg, 0.24);
  // earnings : ajout, remplacement à la relecture, société déjà écrite à la main, rien à faire
  const cur = [{ t: "8:30 AM", n: "CPI", i: "high", k: "ev" }, { n: "NVDA earnings", k: "after" }], e1 = earnMerge(cur, [{ s: "NVDA", k: "tbd" }, { s: "MSFT", k: "tbd" }, { s: "META", k: "tbd" }]);
  eq("earnMerge", e1.events.slice(2), [{ n: "MSFT · META earnings", k: "tbd", er: 1 }]); eq("earnMerge relu", [earnMerge(e1.events, [{ s: "MSFT", k: "tbd" }, { s: "META", k: "tbd" }]).changed, earnMerge(e1.events, []).events.length], [false, 2]);
  // montée en puissance : calculs faits à la main
  const B = { accts: 1, maxAccts: 1, mll: 2000, payWins: 5, winMin: 150, payPct: 50, payCap: 2000, payMin: 125, split: 90, cost: 100, months: 1, perMonth: 20, levels: [{ at: 0, x: 1 }] };
  let r = S([[200]], B, { runs: 2 }); eq("scaleSim +200 $ par jour", [r.net.p50, r.pays, r.blown], [2656.25, 4, 0]); r = S([[-700]], B, { runs: 2 }); eq("scaleSim cramé", [r.net.p50, r.blown, r.alive, r.loss], [-100, 1, 0, 1]);
  r = S([[500], [-1200]], { ...B, payWins: 99, months: 1, perMonth: 2 }, { runs: 1, seq: [0, 1] }); eq("scaleSim plancher suit le plus haut", r.blown, 0); r = S([[500], [-1200]], { ...B, payWins: 99, perMonth: 2, levels: [{ at: 0, x: 1 }, { at: 500, x: 2 }] }, { runs: 1, seq: [0, 1] }); eq("scaleSim palier ×2", r.blown, 1);
  r = S([[1000]], { ...B, maxAccts: 3, reinvest: 100, delay: 2, perMonth: 10 }, { runs: 1 }); eq("scaleSim rachat", [r.bought, r.byMonth[1].acc], [2, 3]); eq("scaleSim vide", S([], B).ok, false);
  // classeur : signature zip, entrées, caractères interdits retirés, date en numéro de série
  const u = X([{ name: "A", table: "T_A", cols: [{ h: "J", t: "d" }, { h: "N" }], rows: [["2026-12-30", "a<b\u0001"]] }]), txt = Buffer.from(u).toString("utf8"); eq("xlsx", [Buffer.from(u).readUInt32LE(0), /<v>46386<\/v>/.test(txt), txt.includes("a&lt;b</t>"), Buffer.from(u).readUInt16LE(u.length - 12)], [0x04034b50, true, true, 8]);
  // v1.203.1 : Préparer et Excel ont leurs propres couleurs (partagées avec Prof, elles disparaissaient quand Prof changeait : texte noir sur fond noir)
  const css = /\n:is\(#v-prepa,#v-excel,#v-pfmatch\)\{([^}]*)\}/.exec(html); for (const v of ["bg", "ink", "mute", "line", "card", "go", "stop", "warn", "sel", "onsel", "field"]) if (!css || !css[1].includes(`--ck-${v}:`)) errors.push(`Préparer / Excel : couleur --ck-${v} absente`);
  for (const f of ["api/cot.json"]) { const j = JSON.parse(read(f)); for (const m of P.MK) if (!(j.mk[m.k] || []).length) errors.push(`${f} : ${m.k} vide`); }
} catch (e) { errors.push("v1.202 : " + e.message); }

// v1.205.0 : Comparateur de prop firms (pfMatch) et saisonnalité TradingView (seasonRows, seasonMerge)
try {
  const J = JSON.stringify, eq = (n, a, b) => { if (J(a) !== J(b)) errors.push(`v1.205 ${n} : ${J(a)} au lieu de ${J(b)}`); }, M = new Function(grab("pfMatch") + "; return pfMatch;")(), S = new Function(grab("seasonMerge") + "; return { seasonRows, seasonMerge };")();
  if (new Set(M.L.map((x) => x.id)).size !== M.L.length) errors.push("pfMatch : offre en double");
  for (const x of M.L) { if (!M.F[x.f]) errors.push("pfMatch : firme inconnue " + x.f); if (!(x.mll > 0 && x.mll < x.size) || !["eod", "intraday", "static"].includes(x.t) || (x.promo != null && !(x.promo < x.price)) || (!x.i && !(x.target > 0)) || !(x.cons >= 0 && x.cons < 100)) errors.push("pfMatch : ligne incohérente " + x.id); if (x.s && !M.F[x.f].pfm) errors.push("pfMatch : fiche Prop Firm Match absente " + x.id); }
  // mêmes règles que les modèles du Backtesteur (PFR) quand l'offre existe des deux côtés ; consistance du Trading Combine à part : 55 % sur le site, 50 % voulu par Rudy dans PFR
  const PF = new Function(grab("pfRules") + "; return PFR;")(); for (const [a, b] of [["topstep|Trading Combine", "ts-tc"], ["apex|Évaluation EOD", "ap-eod"], ["apex|Évaluation intraday", "ap-intra"], ["mffu|Rapid", "mf-rapid"], ["mffu|Pro", "mf-pro"], ["mffu|Builder", "mf-builder"], ["tradeify|Growth", "tf-growth"], ["tradeify|Select", "tf-select"], ["phidias|Fundamental", "ph-fund"], ["phidias|Premium", "ph-prem"], ["phidias|Express to Live", "ph-express"]])
    for (const x of M.L.filter((z) => z.id.startsWith(a + "|"))) { const p = PF.rules(b, x.size); eq(x.id, [x.target, x.mll, x.t], [p.target, p.mll, p.mllType]); if (b !== "ts-tc") eq(x.id + " limites", [x.dll, x.cons], [p.dll, p.cons]); }
  for (const [k, f] of Object.entries(M.F)) if (!["US", "GB", "AE", "CZ", "GI"].includes(f.c) || !(f.an > 2000 && f.an <= 2026) || !(f.stop || (f.note > 0 && f.note <= 5 && f.avis > 0))) errors.push("pfMatch : fiche incomplète " + k);
  eq("trust", [M.trust({ note: 5, avis: 20000, an: 2010 }), M.trust({ note: 2.5, avis: 1, an: 2026 }), M.trust({ avis: 9, an: 2020, stop: 1 }), M.age({ an: 2021 })], [100, 0, null, 5]);
  const x = { size: 5e4, price: 100, promo: 50, act: 20, m: 1 }, r = { ok: true, pass: 0.5, passDays: { mean: 30 }, failDays: { p50: 5 } }; eq("cost", [M.cost(x, r, false), M.cost(x, r, true), M.cost({ ...x, act: null }, r, true), M.cost(x, { ok: true, pass: 0 }, true)], [320, 170, null, null]);
  eq("filter", [M.filter({ size: 5e4, kind: "inst" }).map((z) => z.plan), M.filter({ q: "évaluation eod" }).length, M.filter({ note: 4.9 }).every((z) => z.f === "mffu")], [["Lightning"], 4, true]); eq("sort", M.sort([{ v: null }, { v: 1 }, { v: 3 }], (z) => z.v, true).map((z) => z.v), [3, 1, null]);
  const at = (z) => Date.parse(z) / 1000; eq("seasonRows", S.seasonRows([[at("2026-12-27T23:00:00Z"), 0, 0, 0, 5], [at("2026-12-28T22:00:00Z"), 0, 0, 0, 6], [at("2026-12-30T14:30:00Z"), 0, 0, 0, 7]]), [["2026-12-28", 5], ["2026-12-29", 6], ["2026-12-30", 7]]);
  eq("seasonMerge", S.seasonMerge([["2020-01-02", 200], ["2020-01-03", 210]], [["2019-12-31", 90], ["2020-01-02", 100], ["2020-01-03", 104]]), [["2019-12-31", 180], ["2020-01-02", 200], ["2020-01-03", 210]]); eq("seasonMerge vide", [S.seasonMerge(null, [["a", 1]]), S.seasonMerge([["a", 1]], null)], [[["a", 1]], [["a", 1]]]);
} catch (e) { errors.push("v1.205 : " + e.message); }

// v1.209.0 : page Plan du jour (planCalc), icône « Mes écrans » (mêmes places et même choix d'écran que desktop/winplace.js), plusieurs fenêtres ouvertes (ictLead)
try {
  const J = JSON.stringify, eq = (n, a, b) => { if (J(a) !== J(b)) errors.push(`v1.209 ${n} : ${J(a)} au lieu de ${J(b)}`); }, P = new Function(grab("planCalc") + "; return planCalc;")(), IX = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  eq("near", ["2026-12-30", "2027-01-02", "2027-01-03"].map(P.near), ["2026-12-30", "2027-01-04", "2027-01-04"]); eq("monday", ["2026-12-30", "2027-01-03"].map(P.monday), ["2026-12-28", "2027-01-04"]);
  eq("step", [P.step("2027-01-01", 1), P.step("2027-01-04", -1), P.step("2026-12-30", 5), P.step("2026-12-30", 0)], ["2027-01-04", "2027-01-01", "2027-01-06", "2026-12-30"]);
  eq("fix vide", P.fix(null).blocks.map((b) => b.t), ["Pre-Market", "Open"]); eq("blank", [P.blank(P.fix(null)), P.filled(P.fix(null))], [true, false]);
  const F = P.fix({ bias: "Moyen", blocks: [{ id: "a b", t: "x".repeat(99), txt: "- ", imgs: [{ k: "2026-12/z.png", t: "NQ m1", w: "1700", h: -3 }, { t: "sans clé" }] }, { id: "ab", t: "y" }, 7] });
  eq("fix", [F.bias === undefined, F.blocks.length, F.blocks.map((b) => b.id), F.blocks[0].t.length, F.blocks[0].imgs], [true, 2, ["ab", "abx"], 80, [{ k: "2026-12/z.png", t: "NQ m1", w: 1700, h: 0 }]]);
  eq("filled", [P.filled({ blocks: [{ txt: "- \n-", imgs: [] }] }), P.filled({ blocks: [{ txt: "-Premium H4", imgs: [] }] }), P.filled({ bias: "Neutral", blocks: [] })], [false, true, true]);
  eq("dash", [P.dash("-abc", 4), P.dash("-abc\n-", 6), P.dash("abc", 3)], [{ from: 4, to: 4, ins: "\n-" }, { from: 5, to: 6, ins: "" }, null]);
  // page d'Excalidraw comme celles de Rudy : date, biais, news et note du calendrier reconnus, un cadre = une partie
  const T = (x, y, text) => ({ type: "text", x, y, width: 200, height: 30, text }), R = (x, y) => ({ type: "rectangle", x, y, width: 900, height: 600 }), I = (x, y, id, w = 500, h = 300) => ({ type: "image", x, y, width: w, height: h, fileId: id }), D = { dataURL: "data:image/png;base64,AA==" };
  const X = P.exd({ type: "excalidraw/clipboard", elements: [T(0, 0, "30/12/2026"), T(0, 50, "Daily Bias: Neutral"), T(0, 100, "News:"), I(220, 95, "ff", 600, 40), T(0, 160, "Normal Trading"), R(0, 300), T(20, 320, "Pre-Market:"), T(20, 370, "-Premium H4\n-Stop Hunt"), I(300, 400, "a"), R(0, 1000), T(20, 1020, "Open:\n-RB Daily"), I(300, 1100, "b")], files: { ff: D, a: D, b: D } }, "Normal trading. No big news");
  eq("exd", [X.bias, X.blocks.map((b) => [b.t, b.txt, b.imgs.map((m) => m.id)]), X.txt, X.imgs], ["Neutral", [["Pre-Market", "-Premium H4\n-Stop Hunt", ["a"]], ["Open", "-RB Daily", ["b"]]], "", []]); eq("exd autre chose", [P.exd({ type: "x" }), P.exd(null), P.exd({ type: "excalidraw/clipboard", elements: [] })], [null, null, null]);
  { const f = (/url\(["']?(vendor\/excalidraw\/fonts\/Nunito\/[^"')]+)/.exec(IX) || [])[1]; if (!f || !fs.existsSync(path.join(__dirname, "..", f))) errors.push("Plan du jour : police introuvable (" + f + ")"); }
  // « Mes écrans » : la fenêtre de choix dessine les mêmes places et vise le même écran que desktop/winplace.js
  const WP = require("../desktop/winplace"), PL = new Function(/^const WS_PLACES = .*$/m.exec(IX)[0] + " return WS_PLACES;")(), ix = new Function(/^const wsScrIdx = .*$/m.exec(IX)[0] + " return wsScrIdx;")(), wa = { x: 0, y: 0, width: 1000, height: 800 };
  eq("places", PL.map((q) => q[0]), WP.PLACES); for (const [k, , x, y, w, h] of PL) eq("place " + k, WP.rect(wa, k), { x: x * 1000, y: y * 800, width: w * 1000, height: h * 800 });
  const S3 = [5, 6, 7].map((id, i) => ({ id, bounds: { x: i * 100, y: 0, width: 100, height: 100 } })); for (const s of [{ id: 6, i: 0 }, { id: 99, i: 1 }, { i: 9 }, { i: -1 }, {}, { i: "x" }]) eq("écran " + J(s), S3[ix(S3, { scr: s })].id, WP.pick(S3, s).id);
  // une seule fenêtre pour les tâches de fond : principale d'abord, visible avant cachée, une autre prend la suite
  const src = IX.slice(IX.indexOf("window.ictLead=(()=>{"), IX.indexOf("  return beat; })();")) + "return beat; })();", ST = new Map(); let now = 1e12, full = false;
  const ls = { getItem: (k) => (ST.has(k) ? ST.get(k) : null), setItem: (k, v) => { if (full) throw new Error("plein"); ST.set(k, v); }, removeItem: (k) => ST.delete(k) }, fen = (search) => { const w = {}, d = { hidden: false, addEventListener: () => {} }, on = {}; new Function("window", "document", "location", "localStorage", "Date", "setInterval", "addEventListener", src)(w, d, { search }, ls, { now: () => now }, () => 0, (k, f) => { (on[k] = on[k] || []).push(f); }); return { l: w.ictLead, d, close: () => on.pagehide.forEach((f) => f()) }; };
  const a1 = fen("?win=ws-aaaa"), a0 = fen(""), a2 = fen("?sub=1"), all = () => { now += 3000; return [a0, a1, a2].map((w) => w.l()); }; eq("ictLead principale", all(), [true, false, false]); a0.d.hidden = true; all(); eq("ictLead principale cachée", all(), [false, true, false]); a0.d.hidden = false; eq("ictLead principale revenue", [a0.l(), a1.l(), a2.l()], [true, false, false]);
  a0.close(); eq("ictLead principale fermée", [a1.l(), a2.l()], [true, false]); now += 20000; eq("ictLead fenêtre muette", [a2.l(), a1.l()], [true, false]); full = true; now += 20000; eq("ictLead stockage plein", a1.l(), true); full = false;
  for (const [n, re] of [["ffSync", /if\(ffBusy\|\|\(!force&&!ictLead\(\)\)\)/], ["planWeek", /if\(!autoOn\(\)\|\|!ictLead\(\)/], ["earnSync", /async function earnSync\(\) \{\s+if \(!ictLead\(\)\) return;/], ["Notion", /if \(!ictLead\(\) && !document\.querySelector\("#v-review/], ["MAE / MFE", /if \(afRun \|\| !ictLead\(\)/], ["Remplir Notion", /if \(busy \|\| !ictLead\(\)/], ["clôture", /if \(!C\.on \|\| !ictLead\(\)\) return;/], ["rappels", /if \(!ictLead\(\)\) return; now = now \|\| Date\.now\(\)/], ["téléphone", /!st\.ok \|\| !ictLead\(\)/], ["FinancialJuice", /const one = ictLead\(\)/]]) if (!re.test(IX)) errors.push("tâche de fond « " + n + " » : plus réservée à une seule fenêtre (ictLead), elle partirait en double avec plusieurs fenêtres");
} catch (e) { errors.push("v1.209 : " + e.message); }

// v1.210.0 : raccourcis globaux (touches G) : seulement « Mes écrans », ses onglets et (v1.212.0) « afficher ou masquer » une app de desktop/winapps.js, jamais un ordre ; touches de départ acceptées par desktop/hotkeys.js, chacune une seule fois
try {
  const IX = read("index.html"), HK = require("../desktop/hotkeys"), a = IX.indexOf("\nconst KDEF = [", IX.indexOf("function pasteDraws")), body = IX.slice(a, IX.indexOf("\nlet KEYS = LS.get(", a)); if (a < 0 || body.length < 5000) throw new Error("KDEF introuvable");
  const val = new Function("WSK", "const f = () => {}, " + ["resetChart", "toggleRTH", "openGoto", "toggleLockAll", "toggleHideAll", "toggleMax", "toggleFull", "openIndicators", "deleteSel", "selectAllD", "tabReload", "openKeys"].map((n) => n + " = f").join(", ") + ";" + body + "\nreturn KDEF;"), K = val(true), glob = K.filter((k) => k[4]).map((k) => k[0]);
  if (JSON.stringify(glob) !== '["screens"]') errors.push("raccourcis globaux : seule « Mes écrans » peut l'être dans KDEF (5e élément) : " + JSON.stringify(glob));
  const seen = new Map(); K.forEach((k) => k[2].forEach((c) => { const l = c.toLowerCase(); if (seen.has(l)) errors.push(`raccourci de départ « ${c} » en double : ${seen.get(l)} et ${k[0]}`); seen.set(l, k[0]); }));
  if (val(false).find((k) => k[0] === "screens")[2].length) errors.push("touches G : aucune au départ hors de l'app Windows (sur Mac, F14 et F15 règlent la luminosité)");
  const APK = new Function("WSK", "D", "toast", /const APPK = [^\n]*\nconst appKeyDefs = [^\n]*/.exec(IX)[0] + "\nreturn appKeyDefs();"), called = [], AK = APK(true, { toggleApp: async (id) => { called.push(id); return { ok: true }; } }, () => {}), WAP = Object.entries(require("../desktop/winapps").APPS);
  AK.forEach((k) => k[3](true)); if (called.join() !== WAP.map((x) => x[0]).join() || AK.some((k, i) => k[0] !== "app:" + WAP[i][0] || k[1] !== "Afficher ou masquer " + WAP[i][1].name || k[4].app !== WAP[i][0])) errors.push("raccourcis « afficher ou masquer » : différents de desktop/winapps.js : " + JSON.stringify(AK.map((k) => k.slice(0, 2))));
  if (APK(false, { toggleApp: () => {} }).length || APK(true, {}).length) errors.push("raccourcis « afficher ou masquer » : seulement dans l'app Windows");
  if (!/function hkFire\(x\) \{\s+const other = \/\^app:/.test(read("desktop/main.js"))) errors.push("touches « afficher ou masquer » : main.js doit les traiter en premier dans hkFire");
  const dep = [...K.find((k) => k[0] === "screens")[2], ...[.../WSK_DEF = WSK \? \{([^}]*)\}/.exec(IX)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]), ...AK.flatMap((k) => k[2])];
  if (dep.join() !== "F13,F14,F15,F16,F17,F18" || dep.some((c) => HK.accel(c, "win32") !== c)) errors.push("touches G de départ : " + dep.join());
  const tab = /out\.push\(\[id, `Onglet [^\n]*?\]\);/.exec(IX); if (!tab || !/\(\) => wsKeyGo\(\{ win: r\.id, name: n \}, true\), \{ win: r\.id \}\]\);$/.test(tab[0])) errors.push("raccourcis des onglets : action inattendue");
} catch (e) { errors.push("v1.210 : " + e.message); }

// v1.211.0 : Plan du jour, trois choses séparées : le contenu (pages), le modèle (parties d'une page vide, par jour de la semaine) et le style (classes CSS). Changer de modèle ou de style ne doit jamais perdre une note
try {
  const J = JSON.stringify, eq = (n, a, b) => { if (J(a) !== J(b)) errors.push(`v1.211 ${n} : ${J(a)} au lieu de ${J(b)}`); }, P = new Function(grab("planCalc") + "; return planCalc;")(), IX = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const B = (id, t, txt = "", imgs = []) => ({ id, t, txt, imgs }), T0 = P.tpl0(), W = (T, w) => P.partsFor(T, w).map((p) => p.t), full = { ...T0, cur: "full" }, a5 = P.partsFor(T0, 5), f5 = P.partsFor(full, 5);
  // page écrite avant la v1.211 : relue à l'identique, quel que soit le modèle ; page vide : le modèle de son jour
  const old = { bias: "Neutral", blocks: [B("pre", "Pre-Market", "-Premium", [{ k: "2026-12-30_080512-ab12.png", t: "NQ m1", w: 1700, h: 1020 }]), B("open", "Open", "-RB")], at: 5 }; for (const T of [T0, full]) eq("ancienne page", P.fix(old, P.partsFor(T, 5)), { blocks: old.blocks, bias: "Neutral" });
  eq("modèle du jour", [W(T0, 5), W(full, 1), W(full, 3), W(full, 5)], [["Pre-Market", "Open"], ["Weekly Bias", "Pre-Market", "Open", "Silver Bullet", "NY PM", "Review"], ["Pre-Market", "Open", "Silver Bullet", "NY PM", "Review"], ["Pre-Market", "Open", "Silver Bullet", "NY PM", "TGIF", "Review"]]);
  eq("page vide", [P.blank(P.fix(null, f5), f5), P.blank(P.fix(null, a5), f5), P.fix(null, f5).blocks.length], [true, false, 6]);
  // TGIF le vendredi, ajouté depuis une page
  const pg = [B("pre", "Pre-Market"), B("open", "Open"), B("pabc", "TGIF", "-range")], T1 = P.repeat(T0, pg, 2, [5]), b5 = P.partsFor(T1, 5); eq("TGIF le vendredi", [1, 2, 3, 4, 5].map((w) => W(T1, w).length), [2, 2, 2, 2, 3]); eq("répéter", [P.repOf(T1, pg[2]), P.repOf(T1, pg[0]), P.repOf(T1, B("x", " tgif ")), P.repOf(T1, B("x", "Autre")), P.model(P.repeat(T1, pg, 2, null)).parts.length, J(T0) === J(P.tpl0())], [[5], [], [5], null, 2, true]);
  const r = P.fix({ blocks: [B("pre", "Pre-Market", "-écrit"), B("open", "Open")] }, a5); eq("nouvelle partie vide, le reste intact", P.merge(r, a5, b5).blocks, [...r.blocks, B("pabc", "TGIF")]); eq("autre jour : rien", P.merge(r, P.partsFor(T0, 3), P.partsFor(T1, 3)), r);
  const r2 = P.merge(r, a5, f5); r2.blocks.find((x) => x.t === "TGIF").txt = "-25 %"; eq("retour à Simple : ce qui est écrit reste", P.merge(r2, f5, a5).blocks.map((x) => x.t), ["Pre-Market", "Open", "TGIF"]); eq("partie vide ajoutée à la main : gardée", P.merge(P.fix({ blocks: [B("p1", "")] }), a5, []).blocks.map((x) => x.id), ["p1"]); eq("partie retirée à la main : ne revient pas", P.merge(P.fix({ blocks: [B("pre", "Pre-Market", "-x")] }), a5, b5).blocks.map((x) => x.t), ["Pre-Market", "TGIF"]);
  const c5 = P.partsFor(P.edit(T1, (L) => { L[2].t = "TGIF NQ"; }), 5); eq("titre du modèle suivi, sauf si changé sur la page", ["TGIF", "Mon TGIF"].map((t) => P.merge(P.fix({ blocks: [B("pabc", t, "-x")] }), b5, c5).blocks[0].t), ["TGIF NQ", "Mon TGIF"]);
  // 20 000 changements de modèle au hasard : jamais une note, un screen ou un titre perdu, ordre gardé, aller-retour compris
  { let seed = 7, lost = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, NM = ["Pre-Market", "Open", "TGIF", "Silver Bullet", "Lunch", "Review"], fu = (x) => P.noted(x.txt) || x.imgs.length, sig = (R) => J(R.blocks.filter(fu).map((x) => [x.id, x.t, x.txt, x.imgs]));
    for (let k = 0; k < 20000; k++) { const ps = () => NM.map((t, i) => ({ id: "i" + i, t })).filter(() => rnd() < 0.5).sort(() => rnd() - 0.5), a = ps(), b = ps(), R = P.fix({ blocks: a.filter(() => rnd() < 0.85).map((p) => B(p.id, rnd() < 0.1 ? p.t + " perso" : p.t, rnd() < 0.4 ? "-note " + k : rnd() < 0.2 ? "- " : "", rnd() < 0.2 ? [{ k: "s.png", t: "", w: 1, h: 1 }] : [])).concat(rnd() < 0.3 ? [B("p" + k, "TGIF", rnd() < 0.5 ? "-à moi" : "")] : []) }), M = P.merge(R, a, b); if (sig(M) !== sig(R) || sig(P.merge(M, b, a)) !== sig(R) || new Set(M.blocks.map((x) => x.id)).size !== M.blocks.length) lost++; }
    eq("changements de modèle au hasard : pages abîmées", lost, 0); }
  // contenus illisibles ou bizarres : bornés
  eq("fixTpl vide", [null, { list: "x" }, { list: [] }, { list: [{ parts: 3 }] }].every((x) => J(P.fixTpl(x)) === J(T0)), true); eq("fixTpl", P.fixTpl({ cur: "zz", list: [{ id: "a b", name: " ", parts: [{ id: "x", t: "A", d: [5, "1", 9, 5] }, { id: "x", t: "B", d: [1, 2, 3, 4, 5] }, { t: " " }, null] }] }), { v: 1, cur: "ab", list: [{ id: "ab", name: "Modèle 1", parts: [{ id: "x", t: "A", d: [1, 5] }, { id: "xx", t: "B" }] }] });
  eq("daysTxt", [[], [5], [1, 5], [1, 3, 5]].map(P.daysTxt), ["tous les jours", "chaque vendredi", "le lundi et le vendredi", "le lundi, le mercredi et le vendredi"]); eq("fixLook", [P.fixLook(null).look, P.fixLook({ look: "excali", excali: { col: "black", paper: "zz" } }).excali, P.fixLook({ look: "toString" }).look], ["carnet", { paper: "plain", col: "black", pen: "print" }, "carnet"]);
  // chaque papier, couleur et écriture proposés a ses styles, les polices sont livrées avec l'app
  for (const [v, n] of [...P.PAPER.map(([v, n]) => [`.nb.p-${v} .pj-sheet{`, n]), ...P.COL.slice(1).flatMap(([v, n]) => [[`.pj-page.c-${v}{`, n], [`.pj-page.nb.c-${v}{`, n]]), [".pj-page.w-hand{", P.PEN[0][1]]]) if (!IX.includes(v)) errors.push(`Plan du jour : « ${n} » est proposé sans son style CSS (${v}…)`);
  for (const f of ["Nunito", "Excalifont"]) { const u = (new RegExp(`url\\(["']?(vendor/excalidraw/fonts/${f}/[^"')]+)`).exec(IX) || [])[1]; if (!u || !fs.existsSync(path.join(__dirname, "..", u))) errors.push(`Plan du jour : police ${f} introuvable (${u})`); }
} catch (e) { errors.push("v1.211 : " + e.message); }

// v1.171.0 : tout module local chargé par main.js (et par ses modules) doit être dans build.files de desktop/package.json, sinon l'exe ne démarre pas
try {
  const DK = path.join(__dirname, "..", "desktop"), files = JSON.parse(fs.readFileSync(path.join(DK, "package.json"), "utf8")).build.files;
  const inFiles = (rel) => files.some((g) => g === rel || (g.endsWith("/**/*") && rel.startsWith(g.slice(0, -4))));
  const seen = new Set(), todo = ["main.js"];
  while (todo.length) { const f = todo.pop(); if (seen.has(f)) continue; seen.add(f); let src = ""; try { src = fs.readFileSync(path.join(DK, f), "utf8"); } catch (e) { errors.push(`desktop : ${f} introuvable`); continue; }
    for (const m of src.matchAll(/require\(\s*["']\.\/([^"']+)["']\s*\)/g)) { let rel = m[1]; if (!/\.(js|json)$/.test(rel)) rel += ".js"; if (!inFiles(rel)) errors.push(`desktop : « ${rel} » (chargé par ${f}) manque dans build.files de desktop/package.json : l'exe ne démarrerait pas`); else if (!rel.startsWith("vendor/") && !rel.startsWith("app/")) todo.push(rel); } }
} catch (e) { errors.push("build.files : " + e.message); }

for (const c of invoked) if (!handled.has(c)) errors.push(`IPC : preload appelle "${c}" sans ipcMain.handle dans main.js`);
for (const c of handled) if (!invoked.has(c)) errors.push(`IPC : main.js gère "${c}" mais preload.js ne l'expose pas`);

if (errors.length) { console.error("✗ " + errors.join("\n✗ ")); process.exit(1); }
console.log(`✓ syntaxe OK, ${invoked.size} canaux IPC alignés`);
