/* Saisonnalité : clôtures journalières longues (≈ 25 ans) depuis Yahoo Finance → api/saison-<slug>.json
 * Lancé chaque jour par .github/workflows/saison.yml (et à la main : node tools/export-saison.js).
 * Format : { slug, yahoo, name, src, at, rows: [["AAAA-MM-JJ", clôture], …] } — dates de séance (fuseau de la bourse, donné par Yahoo).
 * Données publiques, aucune donnée de compte. Le code affiche, il ne décide rien. */
const fs = require("fs"), path = require("path");

// slug → symbole Yahoo (garder la même table que SEASON_SRC dans index.html)
const LIST = {
  nq: ["NQ=F", "Nasdaq 100 (futures)"], es: ["ES=F", "S&P 500 (futures)"], ym: ["YM=F", "Dow Jones (futures)"], rty: ["RTY=F", "Russell 2000 (futures)"],
  gc: ["GC=F", "Or (futures)"], si: ["SI=F", "Argent (futures)"], cl: ["CL=F", "Pétrole WTI (futures)"], ng: ["NG=F", "Gaz naturel (futures)"], hg: ["HG=F", "Cuivre (futures)"],
  zn: ["ZN=F", "T-Note 10 ans (futures)"], zb: ["ZB=F", "T-Bond 30 ans (futures)"],
  ndx: ["^NDX", "Nasdaq 100 (indice)"], spx: ["^GSPC", "S&P 500 (indice)"], dji: ["^DJI", "Dow Jones (indice)"], vix: ["^VIX", "VIX"],
  dxy: ["DX-Y.NYB", "Dollar Index"], eurusd: ["EURUSD=X", "EUR/USD"], gbpusd: ["GBPUSD=X", "GBP/USD"], usdjpy: ["JPY=X", "USD/JPY"], btc: ["BTC-USD", "Bitcoin"],
};

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** réponse « chart » de Yahoo → [[jour, clôture]] (jour de séance dans le fuseau de la bourse) */
function rowsOf(j) {
  const r = j && j.chart && j.chart.result && j.chart.result[0]; if (!r || !r.timestamp) throw new Error("réponse vide");
  const off = (r.meta && r.meta.gmtoffset) || 0, ts = r.timestamp, q = (r.indicators.adjclose && r.indicators.adjclose[0] && r.indicators.adjclose[0].adjclose) || r.indicators.quote[0].close;
  const m = new Map();
  for (let i = 0; i < ts.length; i++) { const c = q[i]; if (!(c > 0)) continue; const d = new Date((ts[i] + off) * 1000).toISOString().slice(0, 10); m.set(d, +(+c).toPrecision(8)); }
  return [...m.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

async function get(sym) {
  const now = Math.floor(Date.now() / 1000), from = now - 27 * 366 * 86400;
  for (const host of ["query2", "query1"]) {
    for (let k = 0; k < 3; k++) {
      try {
        const u = `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${from}&period2=${now}&interval=1d&events=div%2Csplit&includeAdjustedClose=true`;
        const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json" } });
        if (r.status === 429) { await sleep(3000 * (k + 1)); continue; }
        if (!r.ok) throw new Error("HTTP " + r.status);
        return rowsOf(await r.json());
      } catch (e) { if (k === 2) console.warn(sym, host, e.message); await sleep(1500); }
    }
  }
  throw new Error("indisponible");
}

(async () => {
  const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LIST), out = path.join(__dirname, "..", "api");
  fs.mkdirSync(out, { recursive: true }); let ok = 0;
  for (const slug of want) {
    const [yahoo, name] = LIST[slug] || []; if (!yahoo) { console.warn("inconnu", slug); continue; }
    try {
      const rows = await get(yahoo); if (rows.length < 200) throw new Error("trop peu de jours : " + rows.length);
      fs.writeFileSync(path.join(out, `saison-${slug}.json`), JSON.stringify({ slug, yahoo, name, src: "Yahoo Finance", at: new Date().toISOString(), rows }));
      console.log(`✓ ${slug} (${yahoo}) : ${rows.length} jours, ${rows[0][0]} → ${rows[rows.length - 1][0]}`); ok++;
    } catch (e) { console.warn(`✗ ${slug} (${yahoo}) : ${e.message}`); }
    await sleep(800);
  }
  if (!ok) process.exit(1);
})();
