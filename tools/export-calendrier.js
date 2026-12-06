/* Construit api/ff-calendar.json : les news USD de Forex Factory, cette semaine et les deux suivantes, à l'heure de New York.
   Lancé chaque soir par .github/workflows/calendrier.yml. L'app relit ce fichier et le fusionne dans son calendrier (ffMerge dans index.html) :
   news ajoutées, déplacées ou retirées, impact mis à jour, en gardant les noms regroupés de l'app (« CPI & Core CPI (m/m, y/y) »…).
   Sources : l'export officiel https://nfs.faireconomy.media/ff_calendar_thisweek.json (cette semaine, sans navigateur)
   et les pages https://www.forexfactory.com/calendar?week=<dimanche> (semaines suivantes, avec playwright s'il est installé).
   Une semaine trop courte (page mal lue) n'est pas écrite : l'app retirerait des news. Une semaine à venir qui n'a pas pu être relue garde la version de la veille.
   Usage : node tools/export-calendrier.js   (PW = chemin de playwright, facultatif) */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const FILE = path.join(root, "api", "ff-calendar.json");
const JSON_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0 Safari/537.36";
const IMP = { high: "high", medium: "med", low: "low" }; // « holiday » et « non-economic » : ignorés (les fériés NYSE viennent de l'app)
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MIN_WEEK = 5; // en dessous, la semaine est jugée mal lue

const NYF = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "numeric", minute: "2-digit", hour12: true });
/** horodatage (ms) → { ymd: "2026-12-11", t: "2:00 PM" } à New York */
function ny(ms) { const p = {}; for (const x of NYF.formatToParts(new Date(ms))) p[x.type] = x.value; return { ymd: `${p.year}-${p.month}-${p.day}`, t: `${p.hour}:${p.minute} ${String(p.dayPeriod).toUpperCase()}` }; }
const addDay = (ymd, k) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + k)).toISOString().slice(0, 10); };
/** dimanche de la semaine Forex Factory (dimanche → samedi) qui contient ymd */
function sunday(ymd) { const [y, m, d] = ymd.split("-").map(Number); return addDay(ymd, -new Date(Date.UTC(y, m - 1, d)).getUTCDay()); }
/** paramètre week= de forexfactory.com/calendar (ex. « dec13.2026 ») */
const ffWeek = (sun) => { const [y, m, d] = sun.split("-").map(Number); return `${MONTHS[m - 1]}${d}.${y}`; };
const clean = (s) => String(s == null ? "" : s).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const mins = (t) => { const m = /^(\d+):(\d+) (AM|PM)$/.exec(t || ""); return m ? (+m[1] % 12 + (m[3] === "PM" ? 12 : 0)) * 60 + +m[2] : null; };
const push = (days, ymd, e) => { (days[ymd] = days[ymd] || []).push(e); };

/** export officiel ([{ title, country, date (ISO avec décalage), impact, forecast, previous }]) → { "YYYY-MM-DD": [{ t, n, i, f, p }] }, USD seulement */
function fromJson(list) {
  const days = {};
  for (const x of Array.isArray(list) ? list : []) {
    if (!x || x.country !== "USD") continue; const i = IMP[String(x.impact || "").toLowerCase()]; if (!i) continue;
    const ms = Date.parse(x.date); if (!isFinite(ms)) continue; const { ymd, t } = ny(ms);
    push(days, ymd, { t, n: clean(x.title), i, f: clean(x.forecast), p: clean(x.previous) });
  }
  return days;
}
/** window.calendarComponentStates[…].days de la page → même forme. dateline = horodatage absolu (secondes) : l'heure de New York
    ne dépend pas du fuseau affiché par le site. Sans heure (All Day, Tentative, « 13th-17th ») : le jour de la ligne. */
function fromStates(list) {
  const days = {};
  for (const d of Array.isArray(list) ? list : []) for (const e of (d && d.events) || []) {
    if (!e || e.currency !== "USD") continue; const i = IMP[String(e.impactName || "").toLowerCase()]; if (!i) continue;
    const lab = clean(e.timeLabel), timed = !e.timeMasked && /^\d{1,2}:\d{2}\s*[ap]m$/i.test(lab);
    let ymd, t;
    if (timed && +e.dateline) ({ ymd, t } = ny(+e.dateline * 1000));
    else { const base = +d.dateline || +e.dateline; if (!base) continue; ymd = ny(base * 1000 + 12 * 3600e3).ymd; t = /all day/i.test(lab) ? "All Day" : "Tentative"; }
    push(days, ymd, { t, n: clean(e.name), i, f: clean(e.forecast), p: clean(e.previous), a: clean(e.actual) });
  }
  return days;
}
/** doublons de Forex Factory (même nom le même jour, à 5 min près) : on garde le premier */
function dedupe(list) {
  const out = [];
  for (const e of list || []) { const m = mins(e.t); if (out.some((x) => x.n === e.n && (x.t === e.t || (m != null && mins(x.t) != null && Math.abs(mins(x.t) - m) <= 5)))) continue; out.push(e); }
  return out.sort((a, b) => (mins(a.t) == null ? (a.t === "All Day" ? -1 : 9999) : mins(a.t)) - (mins(b.t) == null ? (b.t === "All Day" ? -1 : 9999) : mins(b.t)));
}
/** ajoute la semaine (dimanche → samedi) à out si elle compte assez de news ; sinon false */
function take(out, sun, days, src) {
  let n = 0; for (let k = 0; k < 7; k++) n += (days[addDay(sun, k)] || []).length;
  if (n < MIN_WEEK) return false;
  for (let k = 0; k < 7; k++) { const d = addDay(sun, k); out.days[d] = dedupe(days[d] || []); }
  out.weeks[sun] = src; return true;
}

async function main() {
  const out = { source: "Forex Factory", urls: [JSON_URL, "https://www.forexfactory.com/calendar"], currency: "USD", timezone: "America/New_York", generated_at: new Date().toISOString(), weeks: {}, days: {} };
  const sun0 = sunday(ny(Date.now()).ymd), wanted = [sun0, addDay(sun0, 7), addDay(sun0, 14)];
  // 1) cette semaine : l'export officiel
  try {
    const r = await fetch(JSON_URL, { headers: { "User-Agent": UA, Accept: "application/json" } }); if (!r.ok) throw new Error("HTTP " + r.status);
    if (!take(out, sun0, fromJson(await r.json()), "json")) console.warn("export officiel : semaine trop courte");
  } catch (e) { console.warn("export officiel :", e.message); }
  // 2) les semaines suivantes (et celle-ci si l'export a échoué) : les pages du calendrier
  let browser = null;
  try { const { chromium } = require(process.env.PW || "playwright"); browser = await chromium.launch(); } catch (e) { console.warn("playwright absent : semaines suivantes non lues"); }
  if (browser) {
    for (const sun of wanted) {
      if (out.weeks[sun]) continue;
      try {
        const p = await browser.newPage({ userAgent: UA, timezoneId: "America/New_York" });
        await p.goto("https://www.forexfactory.com/calendar?week=" + ffWeek(sun), { waitUntil: "domcontentloaded", timeout: 60000 });
        await p.waitForFunction(() => window.calendarComponentStates && Object.values(window.calendarComponentStates).some((s) => s && Array.isArray(s.days)), null, { timeout: 30000 });
        const days = await p.evaluate(() => { const s = Object.values(window.calendarComponentStates).find((x) => x && Array.isArray(x.days)); return JSON.parse(JSON.stringify(s.days)); });
        await p.close();
        if (!take(out, sun, fromStates(days), "page")) console.warn(sun, "page : semaine trop courte");
      } catch (e) { console.warn(sun, "page :", e.message); }
    }
    await browser.close();
  }
  // 3) une semaine à venir qui n'a pas pu être relue ce soir garde la version de la veille
  let old = null; try { old = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { /* premier export */ }
  if (old && old.weeks && old.days) for (const sun of wanted) {
    if (out.weeks[sun] || !old.weeks[sun]) continue;
    out.weeks[sun] = String(old.weeks[sun]).replace(/ \(veille\)$/, "") + " (veille)";
    for (let k = 0; k < 7; k++) { const d = addDay(sun, k); out.days[d] = old.days[d] || []; }
  }
  if (!Object.keys(out.weeks).length) { console.error("aucune semaine lue : fichier inchangé"); process.exitCode = 1; return; }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(out));
  console.log(path.relative(root, FILE), Object.entries(out.weeks).map(([k, v]) => `${k} (${v})`).join(", "), "·", Object.values(out.days).reduce((a, d) => a + d.length, 0), "news USD");
}

if (require.main === module) main().catch((e) => { console.error(e); process.exitCode = 1; });
module.exports = { fromJson, fromStates, dedupe, take, ny, sunday, ffWeek, addDay };
