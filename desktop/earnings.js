// Résultats d'entreprises (earnings) qui comptent pour NQ / ES : calendrier public du Nasdaq, un jour par demande (lecture seule).
// Utilisé par tools/export-earnings.js (GitHub, chaque soir → api/earnings.json) et par l'app Windows / Mac en secours (IPC earn:days).
// Le Nasdaq donne aussi des dates estimées : heure absente = « tbd » (◌ heure à confirmer dans le calendrier).
const WATCH = ["AAPL", "NVDA", "MSFT", "AMZN", "META", "GOOGL", "AVGO", "TSLA", "NFLX", "AMD", "INTC", "MU", "QCOM", "PLTR", "ADBE", "CRM", "ORCL", "CRWD", "MRVL", "COST", "WMT", "JPM", "ACN", "DELL", "SNOW", "BABA"];
const KIND = { "time-after-hours": "after", "time-pre-market": "pre" };
const URL_DAY = (d) => "https://api.nasdaq.com/api/calendar/earnings?date=" + d;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0 Safari/537.36";
const addDay = (ymd, n) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
/** réponse du Nasdaq → [{ s, k }] dans l'ordre de WATCH ; null = réponse illisible (≠ journée sans résultat) */
function parseDay(j) {
  if (!j || !j.data || !j.status || +j.status.rCode !== 200) return null;
  const R = Array.isArray(j.data.rows) ? j.data.rows : [], out = [];
  for (const s of WATCH) { const r = R.find((x) => x && String(x.symbol).toUpperCase() === s); if (r) out.push({ s, k: KIND[r.time] || "tbd" }); }
  return out;
}
/** n jours de semaine à partir de `from` ; un jour illisible n'est pas dans le résultat (l'app garde alors ce qu'elle avait) */
async function days(fetchFn, from, n, wait = 350) {
  const out = {}; let d = from, bad = 0;
  for (let i = 0; i < n; d = addDay(d, 1)) {
    const wd = new Date(d + "T12:00:00Z").getUTCDay(); if (wd === 0 || wd === 6) continue; i++;
    try { const r = await fetchFn(URL_DAY(d), { headers: { "User-Agent": UA, Accept: "application/json, text/plain, */*" }, signal: AbortSignal.timeout(15000) });
      const L = r.ok ? parseDay(await r.json()) : null; if (L) { out[d] = L; bad = 0; } else bad++; } catch (e) { bad++; }
    if (bad >= 4) break; // source bloquée : inutile d'insister
    if (wait) await new Promise((ok) => setTimeout(ok, wait));
  }
  return out;
}
module.exports = { WATCH, parseDay, days, addDay };
