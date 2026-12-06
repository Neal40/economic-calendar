/* Calendrier Économique : news USD de Forex Factory, à l'heure de New York (lecture seule).
   - fromJson : export officiel https://nfs.faireconomy.media/ff_calendar_thisweek.json (la semaine en cours, du dimanche au samedi)
   - fromStates : window.calendarComponentStates d'une page https://www.forexfactory.com/calendar?week=<dimanche> (n'importe quelle semaine)
   - weeks(BrowserWindow, dimanches) : app Windows / Mac, fenêtre cachée (session « persist:forexfactory », comme la section Marché)
     qui lit les semaines suivantes ; les serveurs de GitHub, eux, sont bloqués par Forex Factory sur ces pages.
   Utilisé par main.js (IPC ff:weeks) et tools/export-calendrier.js (workflow calendrier.yml → api/ff-calendar.json). Testé par tools/check.js. */
const IMP = { high: "high", medium: "med", low: "low" }; // « holiday » et « non-economic » : ignorés (les fériés NYSE viennent de l'app)
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MIN_WEEK = 5; // en dessous, la semaine est jugée mal lue (l'app retirerait des news)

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

/** app : lit les semaines demandées (dimanches, 4 au plus) dans une fenêtre cachée ; { ok, weeks: { dimanche: "app" }, days, errors } */
async function weeks(BrowserWindow, suns, opts = {}) {
  suns = [...new Set(Array.isArray(suns) ? suns : [])].filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && sunday(s) === s).slice(0, 4);
  if (!suns.length) return { ok: false, reason: "aucune semaine demandée" };
  const out = { weeks: {}, days: {} }, errors = [], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const w = new BrowserWindow({ width: 1300, height: 900, show: false, paintWhenInitiallyHidden: true,
    webPreferences: { partition: opts.partition || "persist:forexfactory", contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  try {
    for (const sun of suns) {
      try {
        await w.loadURL("https://www.forexfactory.com/calendar?week=" + ffWeek(sun), { userAgent: opts.userAgent });
        let raw = null;
        for (let k = 0; k < 40 && !raw; k++) { // Cloudflare / page en cours de chargement : 20 s au plus
          raw = await w.webContents.executeJavaScript("(() => { const S = window.calendarComponentStates, s = S && Object.values(S).find((x) => x && Array.isArray(x.days)); return s ? JSON.stringify(s.days) : null; })()").catch(() => null);
          if (!raw) await sleep(500);
        }
        if (!raw) { errors.push(sun + " : page illisible"); continue; }
        if (!take(out, sun, fromStates(JSON.parse(raw)), "app")) errors.push(sun + " : semaine trop courte");
      } catch (e) { errors.push(sun + " : " + String((e && e.message) || e)); }
    }
  } finally { try { w.destroy(); } catch (e) { /* déjà fermée */ } }
  return Object.keys(out.weeks).length ? Object.assign({ ok: true, errors }, out) : { ok: false, reason: errors.join(" · ") || "rien lu" };
}

const JSON_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
/** app : la semaine en cours par l'export officiel (fetchFn = net.fetch), les autres semaines demandées par la fenêtre cachée.
    { ok, weeks: { dimanche: "json" | "app" }, days: { AAAA-MM-JJ: [{ t, n, i, f, p }] }, errors } */
async function read(fetchFn, BrowserWindow, suns, opts = {}) {
  suns = [...new Set(Array.isArray(suns) ? suns : [])].filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && sunday(s) === s).slice(0, 4);
  if (!suns.length) return { ok: false, reason: "aucune semaine demandée" };
  const out = { weeks: {}, days: {} }, errors = [], sun0 = sunday(ny(Date.now()).ymd);
  if (fetchFn && suns.includes(sun0)) {
    try { const r = await fetchFn(JSON_URL, { headers: { Accept: "application/json" } }); if (!r.ok) throw new Error("HTTP " + r.status);
      if (!take(out, sun0, fromJson(await r.json()), "json")) errors.push(sun0 + " : semaine trop courte"); }
    catch (e) { errors.push("export officiel : " + String((e && e.message) || e)); }
  }
  const rest = suns.filter((s) => !out.weeks[s]);
  if (rest.length && BrowserWindow) { const r = await weeks(BrowserWindow, rest, opts); if (r.ok) { Object.assign(out.weeks, r.weeks); Object.assign(out.days, r.days); errors.push(...r.errors); } else errors.push(r.reason); }
  return Object.keys(out.weeks).length ? Object.assign({ ok: true, errors }, out) : { ok: false, reason: errors.join(" · ") || "rien lu" };
}

module.exports = { MIN_WEEK, JSON_URL, fromJson, fromStates, dedupe, take, ny, sunday, ffWeek, addDay, weeks, read };
