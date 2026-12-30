#!/usr/bin/env node
/**
 * Vérification de la copie de TradingView-API (desktop/vendor/tradingview).
 *
 *   node tools/tv-check.mjs              intégrité des fichiers + tests en direct sur TradingView
 *   node tools/tv-check.mjs --offline    intégrité seulement
 *   node tools/tv-check.mjs --manifest   (re)calcule MANIFEST.json après une mise à jour volontaire de la copie
 *
 * Intégrité : chaque fichier copié doit avoir l'empreinte SHA-256 notée dans MANIFEST.json
 * (personne n'a modifié la lib en douce). En direct : on demande à TradingView ce que l'app utilise
 * (recherche de symbole, infos, bougies NQ1! avec et sans SET / B-ADJ, 1 min) et on vérifie la forme
 * des réponses. Si TradingView change son protocole, un test échoue et le rapport dit lequel.
 * Identifiants facultatifs (données de ton compte) : variables TV_SESSION et TV_SIGNATURE
 * (cookies sessionid / sessionid_sign) — jamais dans le code.
 * Code de sortie : 0 = OK (avertissements possibles), 1 = quelque chose a changé / cassé.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, appendFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR = join(ROOT, 'desktop', 'vendor', 'tradingview');
const MANIFEST = join(VENDOR, 'MANIFEST.json');
const args = new Set(process.argv.slice(2));
const lines = [], fails = [], warns = [];
const ok = (m) => lines.push(`- ✅ ${m}`), ko = (m) => { fails.push(m); lines.push(`- ❌ ${m}`); }, warn = (m) => { warns.push(m); lines.push(`- ⚠️ ${m}`); };

function files(dir) { return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [p]; }); }
function hashes() { const out = {}; for (const f of files(VENDOR).sort()) { const r = relative(VENDOR, f).split('\\').join('/'); if (r === 'MANIFEST.json') continue; out[r] = createHash('sha256').update(readFileSync(f)).digest('hex'); } return out; }

if (args.has('--manifest')) { const h = hashes(); writeFileSync(MANIFEST, JSON.stringify({ note: 'Empreintes SHA-256 de la copie. Recalculer avec node tools/tv-check.mjs --manifest après une mise à jour volontaire (voir VENDOR.md).', files: h }, null, 1) + '\n'); console.log(`MANIFEST.json : ${Object.keys(h).length} fichiers`); process.exit(0); }

// 1. Intégrité
lines.push('### Intégrité de la copie');
{ const want = JSON.parse(readFileSync(MANIFEST, 'utf8')).files, have = hashes(); let bad = 0;
  for (const [f, h] of Object.entries(want)) { if (!have[f]) { ko(`fichier manquant : ${f}`); bad++; } else if (have[f] !== h) { ko(`fichier modifié : ${f}`); bad++; } }
  for (const f of Object.keys(have)) if (!want[f]) { ko(`fichier en trop : ${f}`); bad++; }
  if (!bad) ok(`${Object.keys(want).length} fichiers identiques à MANIFEST.json`); }

// 2. En direct
if (!args.has('--offline')) {
  lines.push('', '### Tests en direct (TradingView)');
  const tv = await import(pathToFileURL(join(VENDOR, 'lib', 'data', 'index.js')).href);
  const credentials = process.env.TV_SESSION ? { session: process.env.TV_SESSION, signature: process.env.TV_SIGNATURE || '' } : undefined;
  const base = { credentials, timeoutMs: 45_000 }, SYM = 'CME_MINI:NQ1!';
  lines.push(`- Accès : ${credentials ? 'compte (TV_SESSION)' : 'anonyme'}`);
  const step = async (name, fn) => { try { return await fn(); } catch (e) { ko(`${name} : ${e && (e.code || '')} ${e && e.message ? e.message : e}`.trim()); return null; } };
  const validCandles = (name, c, min) => {
    if (!Array.isArray(c) || c.length < min) { ko(`${name} : ${c ? c.length : 0} bougies (attendu ≥ ${min})`); return false; }
    const badF = c.find((b) => !['time', 'open', 'high', 'low', 'close'].every((k) => typeof b[k] === 'number' && Number.isFinite(b[k])));
    if (badF) { ko(`${name} : bougie mal formée ${JSON.stringify(badF).slice(0, 120)}`); return false; }
    for (let i = 1; i < c.length; i++) if (c[i].time <= c[i - 1].time) { ko(`${name} : heures pas dans l'ordre (index ${i})`); return false; }
    const incoh = c.filter((b) => b.high < Math.max(b.open, b.close) - 1e-6 || b.low > Math.min(b.open, b.close) + 1e-6).length;
    if (incoh > c.length * 0.02) warn(`${name} : ${incoh} bougies avec high/low incohérents`);
    ok(`${name} : ${c.length} bougies, dernière ${new Date(c.at(-1).time * 1000).toISOString().slice(0, 10)} close ${c.at(-1).close}`); return true; };

  await step('Recherche « NQ »', async () => { const r = await tv.searchMarkets('NQ'); const hit = (r || []).find((m) => /^CME[A-Z_]*:NQ/i.test(m.id || '') && /nasdaq/i.test(m.description || '')); // la recherche renvoie la racine (CME_MINI:NQ…), le continu NQ1! s'ouvre ensuite par son nom
    if (hit) ok(`Recherche : ${hit.id} (${hit.description || ''}) — ${r.length} résultats`); else ko(`Recherche : aucun E-mini Nasdaq CME (${(r || []).slice(0, 5).map((m) => m.id).join(', ')})`); });
  await step('Infos symbole', async () => { const i = await tv.getSymbolInfo({ symbol: SYM, ...base }); const need = ['pricescale', 'timezone']; const miss = need.filter((k) => i && i[k] === undefined && !(i.raw && i.raw[k] !== undefined));
    if (!i) ko('Infos symbole : vide'); else if (miss.length) warn(`Infos symbole : champs absents ${miss.join(', ')} (clés : ${Object.keys(i).slice(0, 15).join(', ')})`); else ok(`Infos symbole : ${i.description || i.name || SYM}`); });

  // v1.207.0 : délai annoncé (badge « 10 min de délai » de la page Graphique) : champ « update_mode » des cotations, lu par desktop/tradingview.js (status)
  await step('Délai annoncé', async () => { const { createRequire } = await import('node:module'), { modeOf } = createRequire(import.meta.url)(join(ROOT, 'desktop', 'tradingview.js')), r = {};
    for (const s of [SYM, 'SP:SPX', 'BINANCE:BTCUSDT']) r[s] = (await tv.getQuote({ symbol: s, fields: ['update_mode'], ...base })).update_mode; const L = Object.entries(r).map(([s, v]) => `${s} ${v}`).join(', ');
    if (Object.values(r).every((v) => modeOf(v).mode) && modeOf(r['BINANCE:BTCUSDT']).mode === 'live') ok(`Délai annoncé : ${L}`); else warn(`Délai annoncé : valeur inconnue (${L}) → badge « … de délai » à revoir (modeOf de desktop/tradingview.js)`); });

  const D = {}; const q = (b, s) => ({ symbol: SYM, timeframe: 'D', count: 400, backAdjustment: b, settlementAsClose: s, ...base });
  for (const [k, b, s] of [['brut', false, false], ['set', false, true], ['badj', true, false], ['set+badj', true, true]]) D[k] = await step(`Daily ${k}`, () => tv.getCandles(q(b, s)));
  const okD = Object.entries(D).every(([k, c]) => validCandles(`Daily NQ1! ${k.toUpperCase()}`, c, 200));
  if (okD) {
    const byT = (c) => new Map(c.map((b) => [b.time, b]));
    const diff = (a, b, f) => { const B = byT(b); let n = 0, tot = 0; for (const x of a) { const y = B.get(x.time); if (!y) continue; tot++; if (Math.abs(f(x) - f(y)) > 1e-6) n++; } return { n, tot }; };
    const s1 = diff(D.brut, D.set, (b) => b.close);
    if (s1.n > 0) ok(`SET : ${s1.n}/${s1.tot} clôtures daily différentes entre « last » et « settlement » → l'option est prise en compte`);
    else warn('SET : aucune différence de clôture entre settlement et last — TradingView ignore peut-être la clé « settlement-as-close » (patch 1 à revoir)');
    const old = D.brut.slice(0, 60), b1 = diff(old, D.badj, (b) => b.close);
    const lastSame = Math.abs(D.brut.at(-1).close - D.badj.at(-1).close) < 1e-6;
    if (b1.n > 0) ok(`B-ADJ : ${b1.n}/${b1.tot} anciennes clôtures décalées (ajustement des rolls)${lastSame ? ', dernière bougie identique' : ''}`);
    else warn('B-ADJ : aucune différence sur les anciennes bougies — ajustement non appliqué ?');
    if (!lastSame) warn('B-ADJ : la dernière bougie diffère entre brut et ajusté (inattendu)');
  }
  // v1.185.9 : depuis le 18/12/2026, TradingView ne sert plus l'intraday des futures CME sans compte connecté (« unsupported resolution: CME_MINI_EOD:NQ1!, 1 »,
  // journalier seulement). En anonyme : avertissement, et le même appel est vérifié sur un symbole que TradingView sert sans compte, pour tester la copie de la lib.
  const ALT = 'BINANCE:BTCUSDT', isEOD = (e) => /unsupported resolution: [A-Z_]+_EOD:/i.test(String((e && e.message) || e));
  const intra = async (name, fn, sym = SYM) => { try { return await fn(sym); } catch (e) { if (credentials || !isEOD(e)) { ko(`${name} : ${e && (e.code || '')} ${e && e.message ? e.message : e}`.trim()); return null; }
      warn(`${name} : TradingView ne sert plus l'intraday des futures CME sans compte connecté (journalier seulement) ; même appel vérifié sur ${ALT}`); return step(`${name} (${ALT})`, () => fn(ALT)); } };
  const m1 = await intra('1 min', (s) => tv.getCandles({ symbol: s, timeframe: '1', count: 120, ...base }));
  if (m1) validCandles('1 min', m1, 50);
  // module de l'app (desktop/tradingview.js) : mêmes appels que la page Graphique
  { const { createRequire } = await import('node:module'); const app = createRequire(import.meta.url)(join(ROOT, 'desktop', 'tradingview.js'));
    const a = await step('App : historique', () => app.candles({ symbol: SYM, iv: '1D', count: 50, set: true, badj: false })); if (a && a.length >= 40 && Array.isArray(a[0]) && a[0].length === 6) ok(`App : historique ${a.length} bougies [t, o, h, l, c, v]`); else if (a) ko('App : historique mal formé');
    const live = async (s) => { await app.live({ symbol: s, iv: '1', set: true }).catch(() => []); let l = []; for (let k = 0; k < 20 && !l.length; k++) { await new Promise((r) => setTimeout(r, 1000)); l = await app.live({ symbol: s, iv: '1', set: true }); } return l; };
    const l = await intra('App : direct', live); app.stopAll();
    if (l) { if (l.length) ok(`App : direct ${l.length} bougies, dernière ${new Date(l.at(-1)[0] * 1000).toISOString().slice(0, 16)}`); else ko('App : direct sans données après 20 s'); } }
  // profondeur de l'historique 1 min (pages successives avec « to »), pour info
  await step('Historique 1 min', async () => { let to, first = null, tot = 0, pages = 0;
    // au-delà de la limite du compte, TradingView ne répond plus : c'est la fin de l'historique, pas une panne
    for (let k = 0; k < 6; k++) { let c; try { c = await tv.getCandles({ symbol: SYM, timeframe: '1', count: 2000, to, ...base }); } catch (e) { lines.push(`  - page ${k + 1} : fin de l'historique servi (${e.code || e.message})`); break; }
      lines.push(`  - page ${k + 1} : ${c ? c.length : 0} bougies${c && c.length ? ', du ' + new Date(c[0].time * 1000).toISOString().slice(0, 16) + ' au ' + new Date(c.at(-1).time * 1000).toISOString().slice(0, 16) : ''}`); pages++; if (!c || !c.length) break; tot += c.length;
      if (first !== null && c[0].time >= first) { warn(`Historique 1 min : la page ${pages} ne recule pas (bloqué à ${new Date(first * 1000).toISOString().slice(0, 16)})`); break; }
      first = c[0].time; to = first - 1; }
    ok(`Historique 1 min : ${tot} bougies en ${pages} page(s), jusqu'au ${first ? new Date(first * 1000).toISOString().slice(0, 16) : '?'} (${credentials ? 'compte' : 'anonyme'})`); });
  const es = await intra('ES1! 15 min', (s) => tv.getCandles({ symbol: s, timeframe: '15', count: 100, ...base }), 'CME_MINI:ES1!');
  if (es) validCandles('15 min', es, 50);
}

const head = fails.length ? `## ❌ TradingView-API : ${fails.length} problème(s)` : `## ✅ TradingView-API : OK${warns.length ? ` (${warns.length} avertissement(s))` : ''}`;
const report = [head, '', `Copie : @mathieuc/tradingview 4.1.2 + ws 8.23.1 (desktop/vendor/tradingview) · ${new Date().toISOString()}`, '', ...lines, '', fails.length ? 'À faire : voir desktop/vendor/tradingview/VENDOR.md (mettre à jour la copie, puis relancer ce test).' : ''].join('\n');
console.log(report);
try { writeFileSync(join(ROOT, 'tv-check-report.md'), report + '\n'); } catch { /* */ }
if (process.env.GITHUB_STEP_SUMMARY) try { appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n'); } catch { /* */ }
process.exit(fails.length ? 1 : 0);
