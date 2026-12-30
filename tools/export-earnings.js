/* api/earnings.json = résultats d'entreprises (NQ / ES) des 45 prochains jours de semaine, calendrier public du Nasdaq (desktop/earnings.js).
   Lancé chaque soir par .github/workflows/cot-earnings.yml. Un jour illisible garde la version de la veille. */
const fs = require("fs"), path = require("path"), E = require("../desktop/earnings");
const FILE = path.join(__dirname, "..", "api", "earnings.json");
(async () => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date()), got = await E.days(fetch, today, 45);
  if (!Object.keys(got).length) { console.error("Nasdaq illisible : fichier inchangé"); process.exitCode = 1; return; }
  let old = {}; try { old = JSON.parse(fs.readFileSync(FILE, "utf8")).days || {}; } catch (e) { /* premier export */ }
  const days = {}; for (const k of [...new Set([...Object.keys(old).filter((k) => k >= today), ...Object.keys(got)])].sort()) days[k] = got[k] || old[k];
  fs.writeFileSync(FILE, JSON.stringify({ source: "Nasdaq", generated_at: new Date().toISOString(), days }));
  console.log("api/earnings.json :", Object.keys(got).length, "jours lus ·", Object.entries(days).filter(([, L]) => L.length).map(([k, L]) => k.slice(5) + " " + L.map((x) => x.s).join("/")).join(" · "));
})().catch((e) => { console.error(e); process.exitCode = 1; });
