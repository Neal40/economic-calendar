/* Construit api/ff-calendar.json : les news USD de Forex Factory de la semaine en cours (et des suivantes si on peut les lire), à l'heure de New York.
   Lancé chaque soir par .github/workflows/calendrier.yml. L'app relit ce fichier et le fusionne dans son calendrier (ffMerge dans index.html) :
   news ajoutées, déplacées ou retirées, impact mis à jour, en gardant les noms regroupés de l'app (« CPI & Core CPI (m/m, y/y) »…).
   Sources : l'export officiel https://nfs.faireconomy.media/ff_calendar_thisweek.json (la semaine en cours, sans navigateur) ; les pages
   https://www.forexfactory.com/calendar?week=<dimanche> (semaines suivantes) seulement avec playwright (PW) et si Forex Factory les laisse lire :
   elles sont bloquées depuis les serveurs de GitHub, c'est l'app Windows / Mac qui lit les semaines suivantes (desktop/ffcal.js, IPC ff:weeks).
   Une semaine trop courte (page mal lue) n'est pas écrite : l'app retirerait des news. Une semaine à venir qui n'a pas pu être relue garde la version de la veille.
   Usage : node tools/export-calendrier.js   (PW = chemin de playwright, facultatif) */
const fs = require("fs"), path = require("path");
const { fromJson, fromStates, take, ny, sunday, ffWeek, addDay } = require("../desktop/ffcal");
const root = path.join(__dirname, "..");
const FILE = path.join(root, "api", "ff-calendar.json");
const JSON_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0 Safari/537.36";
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
module.exports = require("../desktop/ffcal"); // fonctions pures (tests)
