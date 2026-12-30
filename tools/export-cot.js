/* api/cot.json = positions nettes COT (CFTC, rapport « legacy », futures seuls) des marchés de la page Préparer, 5 ans.
   Mêmes marchés, même adresse et même lecture que l'app : prepCalc, extrait d'index.html. Lancé par .github/workflows/cot-earnings.yml. */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8"), m = /\/\* prepCalc:start[\s\S]*?\*\/\r?\n([\s\S]*?)\/\* prepCalc:end \*\//.exec(html);
const P = new Function(m[1] + "; return prepCalc;")(), FILE = path.join(root, "api", "cot.json");
(async () => {
  const from = new Date(Date.now() - 5 * 366 * 864e5).toISOString().slice(0, 10), r = await fetch(P.cotUrl(from), { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error("CFTC HTTP " + r.status);
  const mk = P.cotRows(await r.json()), miss = P.MK.filter((x) => (mk[x.k] || []).length < 100).map((x) => x.k); if (miss.length) throw new Error("trop peu de rapports : " + miss.join(", "));
  let old = null; try { old = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { /* premier export */ }
  if (old && JSON.stringify(old.mk) === JSON.stringify(mk)) { console.log("pas de nouveau rapport"); return; }
  fs.writeFileSync(FILE, JSON.stringify({ source: "CFTC, Commitments of Traders (legacy, futures seuls)", at: new Date().toISOString(), mk }));
  console.log("api/cot.json :", P.MK.map((x) => `${x.lab} ${mk[x.k].length} (${mk[x.k].at(-1)[0]})`).join(", "));
})().catch((e) => { console.error(e.message || e); process.exitCode = 1; });
