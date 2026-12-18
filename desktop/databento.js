/* Historique m1 NQ / ES depuis 2010 (Databento, CME Globex MDP 3.0) -> CSV dans Bureau\Inner Circle Trader\databento
 * Bougies OHLCV 1 minute du contrat front (symbole continu « NQ.v.0 » : contrat le plus échangé, prix bruts, sans ajustement).
 * Fichiers : <SYM>_m1_<année UTC>.csv (colonnes time_ny,ts,open,high,low,close,volume, comme la synchro TopstepX),
 *            puis <SYM>_m5.csv, _m15.csv, _H1.csv, _H4.csv, _D.csv recalculés depuis le m1 (contexte des unités de temps du Backtesteur).
 * marketdata.js lit ce dossier : il comble les trous du m1 (data_csv d'abord, puis Databento, puis la synchro TopstepX)
 * et prolonge vers le passé les fichiers des unités de temps.
 * La clé API reste dans main.js (chiffrée) : ce module la reçoit en paramètre et ne la logue jamais.
 * API : https://hist.databento.com/v0/ (authentification HTTP Basic, clé = utilisateur, mot de passe vide). */
"use strict";
const fs = require("fs");
const SAFE = require("./safefs"); // v1.183.12
const path = require("path");

const HOST = "https://hist.databento.com/v0/";
const DATASET = "GLBX.MDP3";
const SCHEMA = "ohlcv-1m";
const SYMS = ["NQ", "ES"];
const CONT = (s) => s + ".v.0"; // continu, roll au volume
const HEADER = "time_ny,ts,open,high,low,close,volume\n";
const DERIVED = ["m5", "m15", "H1", "H4", "D"];

const fmtNY = (() => {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  return (ts) => { const o = {}; f.formatToParts(new Date(ts * 1000)).forEach((x) => (o[x.type] = x.value)); return `${o.year}-${o.month}-${o.day} ${o.hour}:${o.minute}:${o.second}`; };
})();
const isoDay = (ts) => new Date(ts * 1000).toISOString().slice(0, 10);
const yearStart = (y) => Date.UTC(y, 0, 1) / 1000;
// « 2010-06-06T00:00:00.000000000Z » (nanosecondes) -> secondes unix
const parseIso = (s) => { const m = /^(\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?)/.exec(String(s || "")); return m ? Math.floor(Date.parse(m[1] + (m[1].length === 16 ? ":00" : "") + "Z") / 1000) : NaN; };

/* ---------- lecture du CSV de Databento (pur, testé) ----------
 * En-tête : ts_event,rtype,publisher_id,instrument_id,open,high,low,close,volume[,symbol]
 * ts_event = nanosecondes unix (ou ISO si pretty_ts) ; prix décimaux (pretty_px) ou entiers à 1e-9. */
function csvParser() {
  let cols = null, rest = "";
  const tsOf = (v) => { if (/^\d+$/.test(v)) return v.length > 10 ? Number(v.slice(0, v.length - 9)) : Number(v); return parseIso(v); };
  const pxOf = (v) => { const n = Number(v); return /^-?\d{12,}$/.test(v) ? n / 1e9 : n; };
  function line(L, out) {
    if (!L) return;
    if (L.charCodeAt(L.length - 1) === 13) L = L.slice(0, -1);
    const f = L.split(",");
    if (!cols) { cols = {}; f.forEach((k, i) => (cols[k.trim().toLowerCase()] = i)); if (cols.ts_event === undefined || cols.open === undefined) throw new Error("CSV Databento inattendu : " + L.slice(0, 120)); return; }
    const t = tsOf(f[cols.ts_event]);
    const r = [t, pxOf(f[cols.open]), pxOf(f[cols.high]), pxOf(f[cols.low]), pxOf(f[cols.close]), Number(f[cols.volume]) || 0];
    if (isFinite(t) && r.slice(1, 5).every((x) => isFinite(x) && x > 0)) out.push(r);
  }
  return {
    push(text) { const out = [], lines = (rest + text).split("\n"); rest = lines.pop(); for (const L of lines) line(L, out); return out; },
    end() { const out = []; if (rest) line(rest, out); rest = ""; return out; },
  };
}

/* ---------- unités de temps recalculées depuis le m1 (pur, testé) ----------
 * Bougie = 1re bougie m1 du créneau, heure posée au début du créneau (m5 / m15 / H1 / H4 : multiples UTC ; H4 et D : clé de New York).
 * D = séance CME (18:00 la veille -> 17:00 NY), heure = 1re bougie m1 de la séance. */
const nyParts = (() => {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
  const C = new Map();
  return (ts) => { const h = Math.floor(ts / 3600); let v = C.get(h); if (v === undefined) { const o = {}; f.formatToParts(new Date(h * 3600000)).forEach((x) => (o[x.type] = x.value)); v = { d: `${o.year}-${o.month}-${o.day}`, h: +o.hour }; if (C.size > 400000) C.clear(); C.set(h, v); } return v; };
})();
const KEYS = {
  m5: (t) => Math.floor(t / 300) * 300,
  m15: (t) => Math.floor(t / 900) * 900,
  H1: (t) => Math.floor(t / 3600) * 3600,
  H4: (t) => { const p = nyParts(t + 6 * 3600); return p.d + "|" + Math.floor(p.h / 4); }, // blocs de 4 h depuis 18:00 NY
  D: (t) => nyParts(t + 6 * 3600).d, // séance CME : 18:00 NY = minuit du jour suivant
};
function aggregator(tf) {
  const key = KEYS[tf], out = []; let cur = null, k = null;
  return {
    add(b) { const kk = key(b[0]); if (kk !== k) { if (cur) out.push(cur); k = kk; cur = [typeof kk === "number" ? kk : b[0], b[1], b[2], b[3], b[4], b[5]]; } else { if (b[2] > cur[2]) cur[2] = b[2]; if (b[3] < cur[3]) cur[3] = b[3]; cur[4] = b[4]; cur[5] += b[5]; } },
    take() { const o = out.splice(0); return o; },
    end() { if (cur) out.push(cur); cur = null; k = null; return out.splice(0); },
  };
}
const csvLine = (b) => `${fmtNY(b[0])},${b[0]},${b[1]},${b[2]},${b[3]},${b[4]},${b[5]}`;

function create(dir, opts = {}) {
  const fetchFn = opts.fetch || ((u, o) => fetch(u, o));
  const stateFile = path.join(dir, "databento-state.json");
  const readState = () => { try { return JSON.parse(fs.readFileSync(stateFile, "utf8")); } catch (e) { return {}; } };
  const writeState = (s) => { fs.mkdirSync(dir, { recursive: true }); SAFE.writeAtomic(stateFile, JSON.stringify(s, null, 2)); }; // v1.183.12 : écriture sûre
  const auth = (key) => ({ Authorization: "Basic " + Buffer.from(String(key) + ":").toString("base64") });
  let running = false;

  async function call(key, method, params, raw) {
    const q = new URLSearchParams(params).toString(), get = /^metadata\./.test(method); // métadonnées en GET, données en POST (formulaire)
    const r = await fetchFn(HOST + method + (get ? "?" + q : ""), get ? { method: "GET", headers: { ...auth(key), Accept: "application/json" } } : { method: "POST", headers: { ...auth(key), "Content-Type": "application/x-www-form-urlencoded", Accept: raw ? "text/csv" : "application/json" }, body: q });
    if (!r.ok) {
      let detail = ""; try { const j = await r.json(); detail = (j && (j.detail && (j.detail.message || j.detail) || j.message)) || ""; } catch (e) { /* corps vide */ }
      const err = new Error(r.status === 401 ? "clé API refusée" : r.status === 402 ? "crédits Databento insuffisants" : `Databento ${r.status}${detail ? " : " + (typeof detail === "string" ? detail : JSON.stringify(detail)) : ""}`);
      err.status = r.status; throw err;
    }
    return raw ? r : r.json();
  }
  // plage disponible du jeu de données (fin = dernière donnée publiée)
  async function range(key) {
    const j = await call(key, "metadata.get_dataset_range", { dataset: DATASET });
    const sc = (j.schema && j.schema[SCHEMA]) || {}; // plage propre au schéma ohlcv-1m si l'API la donne (fin exclusive)
    const s = parseIso(sc.start || j.start || j.start_date), e = parseIso(sc.end || j.end || j.end_date);
    if (!isFinite(s) || !isFinite(e)) throw new Error("plage Databento illisible");
    return { start: s, end: e };
  }
  // années à télécharger : les années complètes déjà enregistrées sont sautées, l'année en cours est toujours reprise
  function plan(sym, rg, st) {
    const done = (st[sym] && st[sym].done) || {}, out = [];
    for (let y = new Date(rg.start * 1000).getUTCFullYear(); y <= new Date(rg.end * 1000).getUTCFullYear(); y++) {
      const a = Math.max(rg.start, yearStart(y)), z = Math.min(rg.end, yearStart(y + 1));
      if (z <= a) continue;
      const full = z === yearStart(y + 1);
      if (full && done[y] && fs.existsSync(path.join(dir, `${sym}_m1_${y}.csv`))) continue;
      out.push({ y, a, z, full });
    }
    return out;
  }
  async function costOf(key, syms, a, z) {
    const c = await call(key, "metadata.get_cost", { dataset: DATASET, symbols: syms.map(CONT).join(","), stype_in: "continuous", schema: SCHEMA, start: isoDay(a), end: new Date(z * 1000).toISOString().slice(0, 19) + "Z", mode: "historical-streaming" });
    return Number(c) || 0;
  }
  // estimation (gratuite) de ce que coûterait le téléchargement manquant
  async function estimate(key) {
    const rg = await range(key), st = readState();
    let usd = 0; const parts = [];
    for (const sym of SYMS) {
      const p = plan(sym, rg, st);
      if (!p.length) { parts.push({ sym, years: 0 }); continue; }
      const c = await costOf(key, [sym], p[0].a, p[p.length - 1].z);
      usd += c; parts.push({ sym, years: p.length, from: isoDay(p[0].a), to: isoDay(p[p.length - 1].z), usd: c });
    }
    return { usd, parts, start: isoDay(rg.start), end: isoDay(rg.end) };
  }
  // une année d'un symbole : flux CSV de Databento -> fichier .part -> renommé à la fin
  async function year(key, sym, job, onProgress) {
    const file = path.join(dir, `${sym}_m1_${job.y}.csv`), part = file + ".part";
    const r = await call(key, "timeseries.get_range", { dataset: DATASET, symbols: CONT(sym), stype_in: "continuous", schema: SCHEMA, start: new Date(job.a * 1000).toISOString().slice(0, 19) + "Z", end: new Date(job.z * 1000).toISOString().slice(0, 19) + "Z", encoding: "csv", pretty_px: "true", pretty_ts: "false", map_symbols: "false", compression: "none" }, true);
    const P = csvParser(), dec = new TextDecoder(), fd = fs.openSync(part, "w");
    let n = 0, last = -Infinity, first = null;
    const write = (rows) => { const ok = rows.filter((b) => b[0] > last); if (!ok.length) return; if (first === null) first = ok[0][0]; last = ok[ok.length - 1][0]; n += ok.length; fs.writeSync(fd, ok.map(csvLine).join("\n") + "\n"); };
    try {
      fs.writeSync(fd, HEADER);
      if (r.body && typeof r.body[Symbol.asyncIterator] === "function") { for await (const ch of r.body) write(P.push(dec.decode(ch, { stream: true }))); }
      else if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; write(P.push(dec.decode(value, { stream: true }))); } }
      else write(P.push(await r.text()));
      write(P.push(dec.decode())); write(P.end());
    } finally { fs.closeSync(fd); }
    fs.renameSync(part, file);
    onProgress({ sym, year: job.y, bars: n });
    return { n, first, last };
  }
  // m5 / m15 / H1 / H4 / D recalculés depuis tous les fichiers m1 du symbole (lecture en flux, année par année)
  async function derive(sym) {
    const files = fs.readdirSync(dir).filter((f) => new RegExp(`^${sym}_m1_\\d{4}\\.csv$`).test(f)).sort();
    const A = Object.fromEntries(DERIVED.map((tf) => [tf, aggregator(tf)])), fds = {}, counts = {};
    for (const tf of DERIVED) { fds[tf] = fs.openSync(path.join(dir, `${sym}_${tf}.csv.part`), "w"); fs.writeSync(fds[tf], HEADER); counts[tf] = 0; }
    const flush = (tf, rows) => { if (rows.length) { counts[tf] += rows.length; fs.writeSync(fds[tf], rows.map(csvLine).join("\n") + "\n"); } };
    try {
      for (const f of files) {
        const text = fs.readFileSync(path.join(dir, f), "utf8"); let i = text.indexOf("\n") + 1;
        while (i > 0 && i < text.length) {
          let j = text.indexOf("\n", i); if (j < 0) j = text.length;
          const a = text.slice(i, j).split(","); i = j + 1;
          if (a.length < 7) continue;
          const b = [+a[1], +a[2], +a[3], +a[4], +a[5], +a[6]];
          for (const tf of DERIVED) A[tf].add(b);
        }
        for (const tf of DERIVED) flush(tf, A[tf].take());
      }
      for (const tf of DERIVED) flush(tf, A[tf].end());
    } finally { for (const tf of DERIVED) fs.closeSync(fds[tf]); }
    for (const tf of DERIVED) fs.renameSync(path.join(dir, `${sym}_${tf}.csv.part`), path.join(dir, `${sym}_${tf}.csv`));
    return counts;
  }
  async function download(key, onProgress = () => {}) {
    if (running) return { ok: false, reason: "busy" };
    running = true;
    try {
      fs.mkdirSync(dir, { recursive: true });
      const rg = await range(key), summary = {};
      for (const sym of SYMS) {
        const st = readState(), jobs = plan(sym, rg, st); let bars = 0;
        for (const job of jobs) {
          onProgress({ sym, year: job.y, phase: "download" });
          const r = await year(key, sym, job, onProgress); bars += r.n;
          const s2 = readState(); s2[sym] = s2[sym] || { done: {} }; if (job.full) s2[sym].done[job.y] = r.n; s2[sym].updated = new Date().toISOString(); writeState(s2);
        }
        onProgress({ sym, phase: "derive" });
        summary[sym] = { years: jobs.length, bars, tf: await derive(sym) };
      }
      const s3 = readState(); s3.end = isoDay(rg.end); s3.start = isoDay(rg.start); writeState(s3);
      return { ok: true, summary, start: isoDay(rg.start), end: isoDay(rg.end), dir };
    } catch (e) { return { ok: false, reason: String(e.message || e), status: e.status }; }
    finally { running = false; }
  }
  function status() {
    const st = readState(), out = { dir, start: st.start || null, end: st.end || null, syms: {} };
    for (const sym of SYMS) { let files = []; try { files = fs.readdirSync(dir).filter((f) => new RegExp(`^${sym}_m1_\\d{4}\\.csv$`).test(f)).sort(); } catch (e) { /* dossier absent */ } out.syms[sym] = files.length ? { years: files.length, from: files[0].slice(sym.length + 4, sym.length + 8), to: files[files.length - 1].slice(sym.length + 4, sym.length + 8) } : null; }
    return out;
  }
  return { estimate, download, status, plan, isRunning: () => running };
}

module.exports = { create, csvParser, aggregator, parseIso, SYMS, DERIVED, CONT };
