/* v1.178.0 : headlines FinancialJuice pour les alertes de l'app (page FinancialJuice › Alerte news rouges).
 * Lit le widget public de FinancialJuice (le même que la page FinancialJuice de l'app) : la liste des dernières headlines est dans le HTML ;
 * une news rouge (fort impact) a la classe « active » ou « active-critical » sur .feedWrap (feuille custom-dark.css du widget, relevé le 16/12/2026).
 * Lecture seule, pas de connexion. parse() est pur et testé (fjnews.test.js). */
"use strict";
const URL_FJ = "https://feed.financialjuice.com/widgets/headlines.aspx?wtype=news&mode=Dark&container=fjBox&width=900px&height=900px&backC=0e1116&fontC=e6e6e6&affurl=";
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const dec = (s) => String(s || "").replace(/<[^>]*>/g, "")
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => { if (e[0] !== "#") return ENT[e.toLowerCase()] ?? m; const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m; })
  .replace(/\s+/g, " ").trim();
/** HTML du widget -> [{ id, title, time, red, labels, url }], la plus récente d'abord */
function parse(html) {
  const out = [], seen = new Set();
  for (const p of String(html || "").split('data-headlineid="').slice(1)) {
    const id = +(/^(\d+)"/.exec(p) || [])[1]; if (!id || seen.has(id)) continue;
    const cls = (/class="media feedWrap([^"]*)"/.exec(p) || [])[1] || "";
    const title = dec((/class="headline-title-nolink">([\s\S]*?)<\/span>/.exec(p) || /class="headline-title">([\s\S]*?)<\/p>/.exec(p) || [])[1]); if (!title) continue;
    const time = dec((/<p class="time">([\s\S]*?)<\/p>/.exec(p) || [])[1]), labels = [...p.matchAll(/class="news-label">([\s\S]*?)<\/span>/g)].map((m) => dec(m[1])).filter(Boolean);
    const link = dec((/data-link="([^"]+)"/.exec(p) || [])[1]);
    seen.add(id); out.push({ id, title: title.slice(0, 400), time: time.slice(0, 40), red: /(^|\s)active(-critical)?(\s|$)/.test(cls), labels: labels.slice(0, 8), url: /^https:\/\/www\.financialjuice\.com\/News\/\d+\//.test(link) ? link : "" });
  }
  return out.sort((a, b) => b.id - a.id);
}
async function read(fetchFn) {
  const r = await fetchFn(URL_FJ, { headers: { Accept: "text/html" } });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return parse(await r.text());
}
module.exports = { URL_FJ, parse, read };
