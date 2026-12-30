// Données TradingView pour la page Graphique (v1.109) : contrats continus (NQ1!, ES1!…) avec les options
// SET (settlement comme clôture, daily et +) et B-ADJ (ajustement des changements de contrat).
// Passe par la copie figée de TradingView-API dans vendor/tradingview (voir vendor/tradingview/VENDOR.md,
// vérifiée chaque jour par tools/tv-check.mjs). Accès anonyme : pas d'identifiants stockés ni envoyés.
// API non officielle : ne sert qu'à lire des bougies, jamais à passer d'ordre.
"use strict";
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const SYM_RE = /^[A-Z0-9_]{1,24}:[A-Z0-9_.!&-]{1,32}$/; // EXCHANGE:SYMBOL (ex. CME_MINI:NQ1!)
const TF_RE = /^(\d{1,3}S|\d{1,4}|\d{0,2}[DWM])$/;       // 1S, 5S, 1, 5, 60, 240, D, W, M, 3M, 12M…

// Dans l'exe : vendor/tradingview est lu dans app.asar puis recopié une fois dans userData (contrôle des empreintes de MANIFEST.json),
// pour ne dépendre ni du dossier temporaire de l'exe portable ni de app.asar.unpacked.
function libDir() {
  const v = path.join(__dirname, "vendor", "tradingview"), d = path.join(v, "lib");
  if (!/app\.asar([\\/]|$)/.test(__dirname)) return d;
  // exe portable : les fichiers de l'app vivent dans un dossier temporaire qui peut disparaître pendant que l'app tourne
  // (erreur ENOENT vue en v1.109.2) → copie vérifiée et stable dans userData, sinon la copie sortie de l'archive
  return path.join(extract(v), "lib"); // v1.116.7 : plus d'asarUnpack (le dossier app.asar.unpacked manquait dans l'exe portable) : lecture dans app.asar puis copie vérifiée
}
// v1.120.1 : seuls les fichiers que Node charge sont copiés et vérifiés. electron-builder retire les .d.ts (types TypeScript) de app.asar :
// exiger tout MANIFEST.json faisait échouer la copie (« ENOENT … lib/backtest/chart.d.ts not found in app.asar ») → TradingView indisponible dans l'exe depuis la v1.116.7
const RUNTIME = /\.(m?js|cjs|json)$/i;
const runtimeFiles = (man) => Object.fromEntries(Object.entries(man || {}).filter(([f]) => RUNTIME.test(f) && !/\.d\.ts$/i.test(f)));
function extract(src) {
  const { app } = require("electron"), crypto = require("crypto");
  const man = runtimeFiles(JSON.parse(fs.readFileSync(path.join(src, "MANIFEST.json"), "utf8")).files);
  const tag = crypto.createHash("sha256").update(JSON.stringify(man)).digest("hex").slice(0, 12);
  const root = path.join(app.getPath("userData"), "tradingview-lib"), dst = path.join(root, tag);
  const ok = () => Object.entries(man).every(([f, h]) => { try { return crypto.createHash("sha256").update(fs.readFileSync(path.join(dst, f))).digest("hex") === h; } catch (e) { return false; } });
  if (fs.existsSync(path.join(dst, ".ok")) && ok()) return dst;
  for (const f of Object.keys(man)) { const to = path.join(dst, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, fs.readFileSync(path.join(src, f))); }
  if (!ok()) throw new Error("copie de la bibliothèque TradingView invalide (empreintes)");
  fs.writeFileSync(path.join(dst, ".ok"), tag);
  try { for (const d of fs.readdirSync(root)) if (d !== tag) fs.rmSync(path.join(root, d), { recursive: true, force: true }); } catch (e) { /* anciennes copies (ou copie ratée) : ménage facultatif */ }
  return dst;
}
let modP = null;
const lib = () => modP || (modP = (async () => import(pathToFileURL(path.join(libDir(), "data", "index.js")).href))().catch((e) => { modP = null; throw e; })); // erreurs toujours rendues à l'appelant, jamais une exception non gérée dans le process principal

// compte TradingView (facultatif) : cookies de la session « persist:tradingview », fournis par main.js (jamais stockés ici)
let credsFn = async () => null, credsKey = "";
function setCreds(fn) { credsFn = fn || (async () => null); }
async function creds() { let c = null; try { c = await credsFn(); } catch (e) { c = null; } const k = c ? c.session : ""; if (k !== credsKey) { credsKey = k; stopAll(); } return c || undefined; }

// file d'attente : 2 demandes d'historique à la fois au plus (chaque demande ouvre une connexion)
let busy = 0; const waitQ = [];
async function slot(fn) { if (busy >= 2) await new Promise((r) => waitQ.push(r)); busy++; try { return await fn(); } finally { busy--; const n = waitQ.shift(); if (n) n(); } }

/** code d'unité de l'app (1S, 1, 60, 1D, 1W, 1M, 3M, 12M) -> code TradingView (D, W, M, 3M, 12M) */
function tfOf(iv) { const s = String(iv || "").toUpperCase(); if (s === "1D") return "D"; if (s === "1W") return "W"; if (s === "1M") return "M"; return s; }
function check(o) {
  const symbol = String((o && o.symbol) || "").toUpperCase(), tf = tfOf(o && o.iv);
  if (!SYM_RE.test(symbol)) throw new Error("symbole invalide");
  if (!TF_RE.test(tf)) throw new Error("unité invalide");
  // v1.183.14 : « settlement comme clôture » = série EOD de TradingView (CME_MINI_EOD:NQ1!), servie en jour et plus seulement :
  // en intrajournalier (240, 60…) TradingView répondait « unsupported resolution » → toujours le dernier prix (LTP) sous le jour
  const daily = /^\d{0,2}[DWM]$/.test(tf);
  return { symbol, tf, set: daily && o.set !== false, badj: !!o.badj };
}
const toBars = (c) => (c || []).filter((b) => b && Number.isFinite(b.time) && Number.isFinite(b.close)).map((b) => [b.time, +b.open, +b.high, +b.low, +b.close, +b.volume || 0]);

const TYPES = ["", "stock", "futures", "forex", "crypto", "index", "fund", "bond", "economic", "cfd", "dr", "structured"];
async function search(o) { // o = texte, ou { q, type, offset } (type TradingView : stock, futures, forex, crypto, index…)
  const x = typeof o === "object" && o ? o : { q: o }, q = String(x.q || "").trim().slice(0, 40); if (!q) return [];
  const type = TYPES.includes(x.type) ? x.type : "", offset = Math.max(0, Math.min(2000, Math.floor(+x.offset) || 0));
  const tv = await lib(); const r = await tv.searchMarkets(q, { type, offset });
  return (r || []).slice(0, 60).map((m) => ({ id: String(m.id || ""), sym: String(m.symbol || ""), desc: String(m.description || ""), exch: String(m.exchange || ""), type: String(m.type || ""), cur: String(m.currency || "") }))
    .filter((m) => SYM_RE.test(m.id.toUpperCase()));
}

async function candles(o) {
  const { symbol, tf, set, badj } = check(o), count = Math.max(1, Math.min(20000, Math.floor(+o.count) || 500)), to = Math.floor(+o.to) || undefined;
  const tv = await lib(), credentials = await creds();
  try { return await slot(async () => toBars(await tv.getCandles({ symbol, timeframe: tf, count, to, settlementAsClose: set, backAdjustment: badj, credentials, timeoutMs: count > 6000 ? 90000 : 45000 }))); }
  catch (e) { const m = String((e && (e.code || e.message)) || e);
    if (to && /TIMEOUT|timed out|no_such|NO_DATA/i.test(m)) return []; // plus ancien que ce que TradingView sert à ce compte = fin de l'historique
    if (!to && count > 2000 && /TIMEOUT|timed out/i.test(m)) return candles(Object.assign({}, o, { count: 2000 })); // compte gratuit / anonyme : demande plus petite
    throw e; } // plus ancien que ce que TradingView sert à ce compte = fin de l'historique
}

// direct : un « watcher » par symbole + unité + options, gardé tant que la page le relit (arrêté après 60 s sans lecture)
const W = new Map();
async function live(o) {
  const { symbol, tf, set, badj } = check(o), key = [symbol, tf, set ? 1 : 0, badj ? 1 : 0].join("|");
  let w = W.get(key);
  if (!w) {
    w = { last: [], at: Date.now(), err: "", stop: null, starting: true }; W.set(key, w);
    (async () => {
      try { const tv = await lib(), credentials = await creds();
        const watcher = await tv.watchCandles({ symbol, timeframe: tf, count: 5, settlementAsClose: set, backAdjustment: badj, credentials, timeoutMs: 45000 }, {
          onData(c) { w.last = toBars(c); w.err = ""; }, onError(e) { w.err = String((e && e.message) || e); } });
        w.stop = () => watcher.stop().catch(() => {}); w.starting = false;
        watcher.closed.then(() => { if (W.get(key) === w) W.delete(key); }).catch(() => { if (W.get(key) === w) W.delete(key); });
        if (w.dead) w.stop();
      } catch (e) { w.err = String((e && e.message) || e); w.starting = false; if (W.get(key) === w) setTimeout(() => { if (W.get(key) === w) W.delete(key); }, 10000); }
    })();
  }
  w.at = Date.now();
  if (w.err && !w.last.length) throw new Error(w.err);
  return w.last;
}
setInterval(() => { const now = Date.now(); for (const [k, w] of W) if (now - w.at > 60000) { w.dead = true; if (w.stop) w.stop(); W.delete(k); } }, 15000).unref();
function stopAll() { for (const w of W.values()) { w.dead = true; if (w.stop) w.stop(); } W.clear(); ST.clear(); }

/* v1.207.0 : délai annoncé par TradingView pour un actif, vu du compte connecté (ou sans compte) : champ « update_mode » de ses cotations, celui du badge
   « 10 min de délai » de leur site. Relevé le 30/12/2026 : « streaming » (direct), « delayed_streaming_600 » / « _900 » (secondes de retard : NQ1!, SPX / DAX, VIX),
   « endofday » (séances terminées seulement : contrats du CME sans compte connecté). */
function modeOf(v) { const s = String(v || "").toLowerCase(), m = /^delayed(?:_streaming)?(?:_(\d{1,6}))?$/.exec(s);
  return m ? { mode: "late", sec: +m[1] || 0 } : s === "endofday" ? { mode: "eod", sec: 0 } : s === "streaming" ? { mode: "live", sec: 0 } : { mode: "", sec: 0 }; } // autre valeur : inconnu, rien d'affiché
const ST = new Map(); // actif -> { at, v, p } : réponse gardée 30 min (2 min si elle est inconnue), une seule demande à la fois par actif
async function status(sym) {
  const symbol = String(sym || "").toUpperCase(); if (!SYM_RE.test(symbol)) throw new Error("symbole invalide");
  const credentials = await creds(), acc = !!credentials, old = ST.get(symbol);
  if (old && (old.p || Date.now() - old.at < (old.v.mode ? 30 : 2) * 60e3)) return old.p || old.v;
  const x = { at: Date.now(), v: null, p: null }; ST.set(symbol, x);
  return (x.p = slot(async () => { const tv = await lib(), q = await tv.getQuote({ symbol, fields: ["update_mode"], credentials, timeoutMs: 20000 }); return modeOf(q && q.update_mode); })
    .catch(() => modeOf("")).then((v) => { x.v = Object.assign(v, { acc }); x.at = Date.now(); x.p = null; return x.v; }));
}

/** chargée tôt (au démarrage) : modules en mémoire, plus de lecture de fichiers au premier graphique TradingView */
function preload() { setTimeout(() => { lib().catch(() => {}); }, 4000); }
module.exports = { search, candles, live, status, modeOf, stopAll, preload, setCreds, tfOf, check, _libDir: libDir, _runtimeFiles: runtimeFiles, _setLib: (l) => { modP = Promise.resolve(l); } }; // _setLib : tests
