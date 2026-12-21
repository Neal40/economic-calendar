"use strict";
/**
 * v1.171.0 : cache disque des bougies TopstepX (série du graphique, History/v2), propre à ce PC.
 *
 * Une bougie terminée (finie depuis plus de 2 minutes ; jour, semaine, mois : période close) ne change plus chez TopstepX : elle est gardée ici,
 * et une demande ne va chez TopstepX que pour ce qui manque (la fin, un historique jamais lu). Mêmes bougies, même série : rien d'autre que TopstepX.
 * Mesuré le 16/12/2026 : 0,26 à 0,55 s par demande chez TopstepX ; un graphique 1 min « 1 an » en faisait une vingtaine (≈ 35 Mo) à chaque ouverture.
 *
 * Fichiers : <dir>/v1/<racine>/<résolution>/<morceau>.bin = Float64 [t, o, h, l, c, v] × n compressés (deflate) ; morceau = jour (secondes),
 * mois (minutes, heures), année (jour, semaine, mois). meta.json = { ranges : plages de temps déjà lues en entier chez TopstepX, bougies ou pas
 * (avant le début de leur historique : rien, et c'est su), files : morceaux écrits }. Les petites demandes (direct, moins de 50 bougies) ne sont
 * jamais écrites. Taille bornée (maxBytes) : les morceaux les moins utilisés partent d'abord, avec leur couverture. Toute erreur du cache (disque,
 * fichier abîmé) = lecture directe chez TopstepX, jamais une erreur pour l'app.
 */
const fsp = require("fs").promises, path = require("path"), zlib = require("zlib"), { promisify } = require("util");
const deflate = promisify(zlib.deflateRaw), inflate = promisify(zlib.inflateRaw);
const DAY = 86400, LAG = 120, V = 1, SMALL = 50;

const parseRes = (res) => { const m = /^(\d{0,4})([SDWM]?)$/.exec(String(res)); return m && (m[1] || m[2]) ? { n: +(m[1] || 1), u: m[2] } : null; };
/** résolution gardée en cache : secondes, minutes, heures, jour, semaine, mois (pas les ticks) */
const cacheable = (res) => !!parseRes(res);
/** durée d'une bougie (s), avec la marge des périodes de longueur variable (séance du jour, semaine, mois de 31 jours) */
function spanSec(res) { const p = parseRes(res); if (!p) return 60; const { n, u } = p; return u === "S" ? n : u === "D" ? (n + 1) * DAY : u === "W" ? (7 * n + 1) * DAY : u === "M" ? (31 * n + 1) * DAY : n * 60; }
/** dernière heure de début d'une bougie terminée (finie depuis plus de LAG secondes) */
const finalUpTo = (res, now) => now - LAG - spanSec(res);
/** pas moyen entre deux bougies pour compter les bougies d'une période (jour et au-delà : un jour) */
const stepSec = (res) => Math.max(1, Math.min(spanSec(res), DAY));
/** morceau de fichier d'une heure t : jour (secondes), mois (minutes / heures), année (jour, semaine, mois) -> { id, a, b } (b exclu) */
function chunkOf(res, t) {
  const u = parseRes(res).u, d = new Date(t * 1000), y = d.getUTCFullYear(), m = d.getUTCMonth();
  if (u === "S") { const a = Date.UTC(y, m, d.getUTCDate()) / 1000; return { id: new Date(a * 1000).toISOString().slice(0, 10), a, b: a + DAY }; }
  if (u === "") { const a = Date.UTC(y, m, 1) / 1000; return { id: `${y}-${String(m + 1).padStart(2, "0")}`, a, b: Date.UTC(y, m + 1, 1) / 1000 }; }
  const a = Date.UTC(y, 0, 1) / 1000; return { id: String(y), a, b: Date.UTC(y + 1, 0, 1) / 1000 };
}
/* v1.185.18 : jour, semaine, mois. TopstepX (History/v2) date ces bougies de 00:00 heure de Chicago du jour de séance (01:00 à New York), et une demande
   qui commence en cours de période renvoie une bougie partielle, datée du 1er jour demandé (relevé sur le PC de Rudy le 21/12/2026 : en W, la semaine du
   7 décembre en 4 bougies : lundi + mercredi, jeudi et vendredi partiels, gardées par le cache = 3 bougies en trop). Donc : toute demande D / W / M part du début
   de sa période (alignStart), et la réponse garde une seule bougie par période, la plus complète (le plus de volume : une partielle en est un morceau). */
const nyP = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short" });
const nyParts = (t) => { const q = {}; nyP.formatToParts(new Date(t * 1000)).forEach((x) => (q[x.type] = x.value)); return q; };
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const perRes = (res) => { const p = parseRes(res); return p && p.n === 1 && /^[DWM]$/.test(p.u) ? p.u : null; };
/** début de la période (jour, semaine du lundi, mois) qui contient t, à 00:00 New York moins 1 h (avant la bougie de 00:00 Chicago, après celle de la veille) */
function alignStart(res, t) { const u = perRes(res); if (!u) return t; const q = nyParts(t), tod = (+q.hour % 24) * 3600 + +q.minute * 60 + +q.second;
  const back = u === "D" ? 0 : u === "W" ? Math.max(0, WD.indexOf(q.weekday)) : +q.day - 1; return Math.max(0, t - tod - back * DAY - 3600); }
const SKC = new Map();
/** période d'une bougie D / W / M : jour de séance CME (New York, séance ouverte à 18:00 la veille), son lundi, ou son mois ; null ailleurs */
function periodKey(res, t) { const u = perRes(res); if (!u) return null; const k = Math.floor((t + 6 * 3600) / 3600); let d = SKC.get(k);
  if (d === undefined) { const q = nyParts(k * 3600); d = `${q.year}-${q.month}-${q.day}`; if (SKC.size > 100000) SKC.clear(); SKC.set(k, d); }
  if (u === "D") return d; if (u === "M") return d.slice(0, 7); const x = new Date(d + "T12:00:00Z"), w = (x.getUTCDay() + 6) % 7; return new Date(x.getTime() - w * DAY * 1000).toISOString().slice(0, 10); }
/** une seule bougie par période D / W / M (triées par heure) : celle qui a le plus de volume ; à égalité, la dernière lue */
function onePerPeriod(res, rows) { if (!perRes(res) || rows.length < 2) return rows; const out = []; let pk = null;
  for (const r of rows) { const k = periodKey(res, r[0]), p = out[out.length - 1]; if (p && k === pk) { if ((+r[5] || 0) >= (+p[5] || 0)) out[out.length - 1] = r; } else { out.push(r); pk = k; } }
  return out; }

/** morceau d'après son nom */
function chunkById(res, id) { const t = /^\d{4}-\d{2}-\d{2}$/.test(id) ? Date.parse(id + "T00:00:00Z") : /^\d{4}-\d{2}$/.test(id) ? Date.parse(id + "-01T00:00:00Z") : /^\d{4}$/.test(id) ? Date.parse(id + "-01-01T00:00:00Z") : NaN;
  return isFinite(t) ? chunkOf(res, t / 1000) : null; }

/* plages fermées [a, b] (secondes), triées, fusionnées si elles se touchent */
function addRange(R, a, b) { if (!(b >= a)) return R.slice(); const out = []; let x = a, y = b;
  for (const [p, q] of R) { if (q + 1 < x || p > y + 1) out.push([p, q]); else { x = Math.min(x, p); y = Math.max(y, q); } }
  out.push([x, y]); return out.sort((u, v) => u[0] - v[0]); }
function subRange(R, a, b) { const out = []; for (const [p, q] of R) { if (q < a || p > b) { out.push([p, q]); continue; } if (p < a) out.push([p, a - 1]); if (q > b) out.push([b + 1, q]); } return out; }
/** parties de [a, b] absentes de R (R triée, fusionnée) */
function missing(R, a, b) { const out = []; let x = a; for (const [p, q] of R) { if (q < x) continue; if (p > b) break; if (p > x) out.push([x, Math.min(b, p - 1)]); x = Math.max(x, q + 1); if (x > b) break; } if (x <= b) out.push([x, b]); return out; }

/** [[t, o, h, l, c, v], ...] -> Float64Array à plat, et retour */
function pack(rows) { const f = new Float64Array(rows.length * 6); for (let i = 0; i < rows.length; i++) { const r = rows[i]; for (let k = 0; k < 6; k++) f[i * 6 + k] = +r[k] || 0; } return f; }
function lowerT(f, t) { let lo = 0, hi = f.length / 6; while (lo < hi) { const m = (lo + hi) >> 1; if (f[m * 6] < t) lo = m + 1; else hi = m; } return lo; }
function rowsOf(f, a, b, out = []) { for (let i = lowerT(f, a), n = f.length / 6; i < n; i++) { const t = f[i * 6]; if (t > b) break; out.push([t, f[i * 6 + 1], f[i * 6 + 2], f[i * 6 + 3], f[i * 6 + 4], f[i * 6 + 5]]); } return out; }

function create({ dir, now = () => Math.floor(Date.now() / 1000), maxBytes = 150 * 1024 * 1024, memBytes = 48 * 1024 * 1024, log = () => {} }) {
  const base = path.join(dir, "v" + V), metas = new Map(), locks = new Map(), mem = new Map(); let memSize = 0, sizes = null, off = false, clock = 0;
  const kdir = (root, res) => path.join(base, root, res);
  const lock = (k, fn) => { const p = (locks.get(k) || Promise.resolve()).then(fn); locks.set(k, p.then(() => {}, () => {})); return p; };
  async function writeAtomic(file, data) { await fsp.mkdir(path.dirname(file), { recursive: true }); const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
    await fsp.writeFile(tmp, data); try { await fsp.rename(tmp, file); } catch (e) { await fsp.unlink(tmp).catch(() => {}); throw e; } }
  async function meta(root, res) { const k = root + "/" + res; let m = metas.get(k); if (m) return m;
    m = { ranges: [], files: new Set() };
    try { const j = JSON.parse(await fsp.readFile(path.join(kdir(root, res), "meta.json"), "utf8"));
      if (j && j.v === V && Array.isArray(j.ranges)) { m.ranges = j.ranges.filter((r) => Array.isArray(r) && r[1] >= r[0]).reduce((R, r) => addRange(R, r[0], r[1]), []); m.files = new Set(Array.isArray(j.files) ? j.files.filter((x) => typeof x === "string") : []); } }
    catch (e) { /* pas encore de cache pour cette série */ }
    metas.set(k, m); return m; }
  const saveMeta = (root, res, m) => writeAtomic(path.join(kdir(root, res), "meta.json"), JSON.stringify({ v: V, ranges: m.ranges, files: [...m.files].sort() }));
  const touch = (file) => { if (sizes && sizes.has(file)) sizes.get(file).use = ++clock + 1e12; };
  function memPut(file, f) { const old = mem.get(file); if (old) { memSize -= old.byteLength; mem.delete(file); } mem.set(file, f); memSize += f.byteLength;
    for (const [k, v] of mem) { if (memSize <= memBytes) break; mem.delete(k); memSize -= v.byteLength; } }
  function memDrop(file) { const old = mem.get(file); if (old) { memSize -= old.byteLength; mem.delete(file); } }
  async function readChunk(file) { touch(file); const m = mem.get(file); if (m) { mem.delete(file); mem.set(file, m); return m; } // le plus récent en dernier
    const raw = await inflate(await fsp.readFile(file)); if (raw.length % 48) throw new Error("morceau abîmé " + path.basename(file));
    const f = new Float64Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)); memPut(file, f); return f; }
  /** bougies terminées de [lo, hi] lues chez TopstepX -> remplacent celles du cache sur [lo, hi], morceau par morceau (morceau vide = supprimé) */
  async function upsert(root, res, m, lo, hi, rows) {
    for (let t = lo, k = 0; t <= hi && k < 60000; k++) { const c = chunkOf(res, t); t = c.b;
      const a = Math.max(lo, c.a), b = Math.min(hi, c.b - 1), file = path.join(kdir(root, res), c.id + ".bin"), mine = rows.filter((r) => r[0] >= a && r[0] <= b);
      if (!mine.length && !m.files.has(c.id)) continue;
      const keep = []; let old = null; if (m.files.has(c.id)) { try { old = await readChunk(file); } catch (e) { await forget(m, c, file); } }
      if (old) for (let i = 0, n = old.length / 6; i < n; i++) { const x = old[i * 6]; if (x < a || x > b) keep.push([x, old[i * 6 + 1], old[i * 6 + 2], old[i * 6 + 3], old[i * 6 + 4], old[i * 6 + 5]]); }
      for (const r of mine) keep.push(r);
      if (!keep.length) { await fsp.unlink(file).catch(() => {}); m.files.delete(c.id); memDrop(file); if (sizes) sizes.delete(file); continue; }
      keep.sort((u, v) => u[0] - v[0]); const kept = onePerPeriod(res, keep), f = pack(kept), data = await deflate(Buffer.from(f.buffer), { level: 3 });
      await writeAtomic(file, data); m.files.add(c.id); memPut(file, f); if (sizes) sizes.set(file, { bytes: data.length, root, res, id: c.id, use: ++clock + 1e12 }); } }
  /** morceau abîmé : oublié en entier (fichier, mémoire, couverture de toute sa période) */
  async function forget(m, c, file) { m.ranges = subRange(m.ranges, c.a, c.b - 1); m.files.delete(c.id); memDrop(file); if (sizes) sizes.delete(file); await fsp.unlink(file).catch(() => {}); }
  async function scanSizes() { if (sizes) return sizes; const S = new Map();
    let roots = []; try { roots = await fsp.readdir(base, { withFileTypes: true }); } catch (e) { sizes = S; return S; }
    for (const r of roots) { if (!r.isDirectory()) continue; let L = []; try { L = await fsp.readdir(path.join(base, r.name), { withFileTypes: true }); } catch (e) { continue; }
      for (const s of L) { if (!s.isDirectory()) continue; const d = path.join(base, r.name, s.name); let F = []; try { F = await fsp.readdir(d); } catch (e) { continue; }
        for (const n of F) { const p = path.join(d, n); if (n.endsWith(".tmp")) { fsp.unlink(p).catch(() => {}); continue; } if (!n.endsWith(".bin")) continue;
          try { const st = await fsp.stat(p); S.set(p, { bytes: st.size, root: r.name, res: s.name, id: n.slice(0, -4), use: st.mtimeMs }); } catch (e) { /* */ } } } }
    if (!sizes) sizes = S; return sizes; }
  /** au-delà de maxBytes : morceaux les moins utilisés retirés (avec leur couverture) jusqu'à 90 % */
  const trim = () => lock("~trim", async () => { const S = await scanSizes(); let tot = 0; for (const v of S.values()) tot += v.bytes; if (tot <= maxBytes) return;
    const L = [...S.entries()].sort((p, q) => p[1].use - q[1].use);
    for (const [file, v] of L) { if (tot <= maxBytes * 0.9) break; const c = chunkById(v.res, v.id);
      await lock(v.root + "/" + v.res, async () => { const m = await meta(v.root, v.res); if (c) m.ranges = subRange(m.ranges, c.a, c.b - 1); m.files.delete(v.id); await saveMeta(v.root, v.res, m); await fsp.unlink(file).catch(() => {}); }).catch(() => {});
      S.delete(file); memDrop(file); tot -= v.bytes; } });

  /**
   * bougies de [a, b] (b compris) pour root / res : celles du cache + celles demandées à TopstepX par fetch(x, y, cnt) pour ce qui manque
   * (la fin, toujours) ; les bougies terminées lues sont gardées. Erreur de fetch = erreur (rien d'autre à la place) ; erreur du cache = fetch direct.
   */
  async function get(root, res, a, b, fetch, again) {
    root = String(root).toUpperCase(); res = String(res); a = Math.max(0, Math.floor(a)); b = Math.floor(b);
    const a0 = alignStart(res, a), direct = async () => onePerPeriod(res, (await fetch(a0, b, null)).filter((x) => x[0] >= a0 && x[0] < b + 1)); // v1.185.18
    if (off || !cacheable(res) || !(b >= a)) return direct();
    const sec = stepSec(res), small = b - a < SMALL * sec;
    let m, fin, gaps;
    try { m = await meta(root, res); fin = finalUpTo(res, now()); gaps = missing(m.ranges.map((r) => [r[0], Math.min(r[1], fin)]).filter((r) => r[1] >= r[0]), a, b); }
    catch (e) { log("cache illisible (" + e.message + ") : lecture directe"); return direct(); }
    const req = []; for (const g of gaps) { const p = req[req.length - 1]; if (p && g[0] - p[1] <= 500 * sec) p[1] = g[1]; else req.push(g.slice()); } // trous rapprochés : une seule demande
    for (const r of req) { r[2] = r[0]; r[0] = Math.min(r[0], alignStart(res, r[0])); } // v1.185.18 : D / W / M : la demande part du début de la période (sinon TopstepX renvoie une bougie partielle) ; r[2] = début du vrai trou
    const got = [];
    for (const [x, y, x0] of req) { const cnt = Math.min(25000, Math.ceil((y - x) / sec) + 5), rows = (await fetch(x, y, cnt)).filter((r) => r[0] >= x && r[0] < y + 1); got.push({ x, y, x0, cnt, rows }); }
    // bougies terminées gardées, en arrière-plan (réponse sans attendre le disque) ; demande coupée à cnt = couverture depuis sa 1re bougie
    if (!small) { const keep = got.map((g) => { const hi = Math.min(g.y, fin), lo = g.rows.length >= g.cnt - 1 ? (g.rows.length ? g.rows[0][0] : hi + 1) : g.rows.length ? g.x : g.x0; return { lo, hi, rows: g.rows.filter((r) => r[0] >= lo && r[0] <= hi) }; }).filter((k) => k.hi >= k.lo);
      if (keep.length) lock(root + "/" + res, async () => { const mm = await meta(root, res); for (const k of keep) { await upsert(root, res, mm, k.lo, k.hi, k.rows); mm.ranges = addRange(mm.ranges, k.lo, k.hi); } await saveMeta(root, res, mm); })
        .then(trim).catch((e) => log("cache : écriture refusée (" + e.message + ")")); }
    // réponse : cache hors des parties lues + parties lues
    const out = [], fresh = got.reduce((R, g) => addRange(R, g.rows.length ? g.x : g.x0, g.y), []), cached = missing(fresh, a, Math.min(b, fin)), broken = [];
    if (cached.length) { const lo = cached[0][0], hi = cached[cached.length - 1][1];
      for (const id of [...m.files].sort()) { const c = chunkById(res, id); if (!c || c.b <= lo || c.a > hi) continue; const file = path.join(kdir(root, res), id + ".bin"); let f;
        try { f = await readChunk(file); } catch (e) { broken.push([c, file]); log("cache : morceau illisible (" + e.message + ") : relu chez TopstepX"); continue; }
        for (const [x, y] of cached) if (y >= c.a && x < c.b) rowsOf(f, Math.max(x, c.a), Math.min(y, c.b - 1), out); } }
    if (broken.length) { await lock(root + "/" + res, async () => { const mm = await meta(root, res); for (const [c, file] of broken) await forget(mm, c, file); await saveMeta(root, res, mm); }).catch(() => {});
      return again ? direct() : get(root, res, a, b, fetch, true); }
    for (const g of got) for (const r of g.rows) out.push(r);
    out.sort((u, v) => u[0] - v[0]); const res2 = []; for (const r of out) { const p = res2[res2.length - 1]; if (p && p[0] === r[0]) res2[res2.length - 1] = r; else res2.push(r); }
    return onePerPeriod(res, res2); // v1.185.18 : partielles déjà gardées (avant cette version) ignorées
  }
  /** attend la fin des écritures en cours (tests, fermeture) */
  const idle = async () => { for (let k = 0; k < 20; k++) { const L = [...locks.values()]; await Promise.all(L); if (L.length === locks.size && [...locks.values()].every((p, i) => p === L[i])) return; } };
  async function clear() { await idle(); metas.clear(); mem.clear(); memSize = 0; sizes = null; await fsp.rm(base, { recursive: true, force: true }); }
  async function stats() { await idle(); const S = await scanSizes(); let bytes = 0; for (const v of S.values()) bytes += v.bytes; return { bytes, files: S.size, max: maxBytes }; }
  return { get, clear, stats, idle, cacheable, set off(v) { off = !!v; } };
}

module.exports = { create, cacheable, spanSec, finalUpTo, stepSec, chunkOf, chunkById, addRange, subRange, missing, pack, rowsOf, LAG, alignStart, periodKey, onePerPeriod };
