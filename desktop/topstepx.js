// TopstepX → local journal database (comptes + trades), used by the Electron main process.
// Reads the user's own TopstepX session (userapi.topstepx.com) and rebuilds the stats per account.
"use strict";

const API = "https://userapi.topstepx.com";
/* v1.207.0 : la page TopstepX de l'app (fenêtre « Connexion TopstepX », cachée une fois connecté) ne sert qu'à garder la session : jeton lu dans la page,
   renouvelé par elle au chargement puis toutes les heures avec de simples demandes HTTP. TopstepX ne donne le direct qu'à un appareil à la fois, le dernier
   connecté (wss://chartapi…/hubs/chart) : à chaque lancement, cette page le prenait au navigateur (« Market data is live on another device »).
   Ses connexions en direct sont donc toutes refusées ici, dans l'app ; les bougies et les trades passent par sfetch (HTTP), rien ne change pour eux. */
const LIVE = { urls: ["wss://*.topstepx.com/*", "ws://*.topstepx.com/*"] };
function noLive(ses) { ses.webRequest.onBeforeRequest(LIVE, (d, cb) => cb({ cancel: true })); }
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const r2 = (v) => Math.round(v * 100) / 100;
const r6 = (v) => Math.round(v * 1e6) / 1e6;

function durTxt(s) { s = Math.round(s || 0); return `${Math.floor(s / 60)} min ${s % 60} sec`; }
function parisStamp(iso) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
    .formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.month}/${p.day}/${p.year} ${p.hour === "24" ? "00" : p.hour}:${p.minute}:${p.second}`;
}
function acctName(a) {
  const k = Math.round((a.startingBalance || 0) / 1000);
  const last4 = String(a.accountName || a.accountId).slice(-4);
  return `Topstep ${k}K …${last4}` + (a.nickname ? ` « ${a.nickname} »` : "");
}

/** Account type from the TopstepX account name (PRAC = practice, EXPRESS/XFA = funded, otherwise Trading Combine). */
function acctType(a) { const n = String(a.accountName || ""); if (/PRAC/i.test(n)) return "Paper"; if (/EXPRESS|XFA|FUNDED|LIVE|\bEFA/i.test(n)) return "Funded"; return "Challenge"; }

/** Statut d'un compte renvoyé par TopstepX (GET /TradingAccount, relevé le 11/11/2026) :
 *  status 0 = actif · status 1 = verrouillé pour la journée (PDLL / DLL touchée, retradable à la séance suivante) -> toujours « Actif »
 *  status 6 + ineligible:true = compte perdu (MLL) -> « Cramé ». Autre status inconnu : un funded reste actif tant que son solde est au-dessus du plancher MLL. */
const acctLocked = (a) => a.status === 1 && a.ineligible !== true;
function acctStatut(a) {
  if (a.ineligible === true) return "Cramé";
  if (a.status === 0 || a.status === 1) return "Actif";
  return acctType(a) === "Funded" && a.maximumLoss != null && Number(a.balance) > Number(a.maximumLoss) ? "Actif" : "Cramé";
}

/** API trade → journal row (one per entry). positionSize is the closing side: negative = long position. */
function toRow(t) {
  const entry = new Date(t.createdAt), exit = new Date(t.exitedAt);
  const net = r2((t.pnL || 0) - (t.fees || 0) - (t.commissions || 0));
  return {
    ID: String(t.id), "ID TopstepX": String(t.accountId), Day: String(t.tradeDay || t.createdAt).slice(0, 10),
    Contract: t.contractDisplayName || String(t.contractId || "").split(".").pop(),
    ...(RX_CID.test(String(t.contractId || "")) ? { "Contract ID": String(t.contractId) } : {}), // v1.177.1 : contrat exact (bougies de la MAE / MFE)
    Symbol: String(t.symbolId || "").split(".").pop(),
    Direction: (t.positionSize || 0) < 0 ? "Long" : "Short", Size: Math.abs(t.positionSize || 0),
    Entry: entry.toISOString().replace(/\.\d+Z$/, "Z"), Exit: exit.toISOString().replace(/\.\d+Z$/, "Z"),
    "Duration (s)": Math.max(0, Math.round((exit - entry) / 1000)),
    "Entry Price": t.entryPrice, "Exit Price": t.exitPrice, "P&L": t.pnL, Fees: t.fees, Commissions: t.commissions, "Net P&L": net,
  };
}

/** Account + its rows → stats row (same fields as the Statistiques page). Also sets end-of-day balance on rows. */
function buildAccount(a, rows, syncedAt) {
  rows.sort((x, y) => x.Entry.localeCompare(y.Entry));
  let bal = a.startingBalance || 0;
  rows.forEach((t, i) => { bal = r2(bal + t["Net P&L"]); if (!rows[i + 1] || rows[i + 1].Day !== t.Day) t["Solde fin de journée"] = bal; });
  const n = rows.length, wins = rows.filter((t) => t["Net P&L"] > 0), losses = rows.filter((t) => t["Net P&L"] <= 0);
  const sum = (arr, k) => arr.reduce((s, t) => s + (typeof k === "function" ? k(t) : t[k]), 0);
  const gains = sum(wins, "Net P&L"), lossSum = sum(losses, "Net P&L"), total = r2(sum(rows, "Net P&L"));
  const byDay = new Map(); rows.forEach((t) => byDay.set(t.Day, (byDay.get(t.Day) || 0) + t["Net P&L"]));
  const lastDay = [...byDay.keys()].sort().pop(), lastRows = rows.filter((t) => t.Day === lastDay);
  const wd = new Map(); // weekday → {days:Set, n, pnl}
  rows.forEach((t) => { const d = DAYS[new Date(t.Day + "T12:00:00Z").getUTCDay()]; const o = wd.get(d) || { days: new Set(), n: 0, pnl: 0 }; o.days.add(t.Day); o.n++; o.pnl += t["Net P&L"]; wd.set(d, o); });
  const wds = [...wd.entries()];
  const active = wds.sort((x, y) => y[1].n - x[1].n)[0], best = [...wds].sort((x, y) => y[1].pnl - x[1].pnl)[0], worst = [...wds].sort((x, y) => x[1].pnl - y[1].pnl)[0];
  const bestT = [...rows].sort((x, y) => y["Net P&L"] - x["Net P&L"])[0], worstT = [...rows].sort((x, y) => x["Net P&L"] - y["Net P&L"])[0];
  const det = (t) => t ? `${t.Direction} ${t.Size} /${t.Symbol || t.Contract} @ ${t["Entry Price"]} · Exited @ ${t["Exit Price"]} · ${parisStamp(t.Entry)}` : "";
  const avgDur = (arr) => (arr.length ? sum(arr, "Duration (s)") / arr.length : 0);
  const bestDay = byDay.size ? Math.max(...byDay.values()) : 0;
  return {
    Nom: acctName(a), "ID TopstepX": String(a.accountId), "Nom TopstepX": String(a.accountName || ""), Type: acctType(a), Statut: acctStatut(a),
    "Solde de départ": a.startingBalance, "Date de début": a.startDate ? String(a.startDate).slice(0, 10) : null, "Solde TopstepX": r2(a.balance), "Plus haut solde": r2(a.highestBalance ?? a.balance),
    "Plancher MLL": r2(a.maximumLoss ?? 0), DLL: a.dailyLoss ?? null, PDLL: a.personalDailyLossLimit ?? null, "Verrouillé": acctLocked(a), "Dernière synchro": syncedAt, // PDLL = Personal Daily Loss Limit ; Verrouillé = limite du jour touchée
    "Total P&L": total, "Trade Win %": n ? r6(wins.length / n) : 0,
    "Day Win %": lastRows.length ? r6(lastRows.filter((t) => t["Net P&L"] > 0).length / lastRows.length) : 0,
    "Avg Winning Trade": wins.length ? r2(gains / wins.length) : 0, "Avg Losing Trade": losses.length ? r2(lossSum / losses.length) : 0,
    "Avg Win / Avg Loss": wins.length && losses.length && lossSum ? r2((gains / wins.length) / Math.abs(lossSum / losses.length)) : 0,
    "Profit Factor": lossSum ? r2(gains / Math.abs(lossSum)) : 0,
    "Best Day % of Total Profit": total ? r6(bestDay / total) : 0,
    "Most Active Day": active ? `${active[0]} · ${active[1].days.size} jour(s) actif(s) · ${active[1].n} trades` : "",
    "Most Profitable Day": best ? `${best[0]} · ${r2(best[1].pnl)} $` : "", "Least Profitable Day": worst ? `${worst[0]} · ${r2(worst[1].pnl)} $` : "",
    "Total Trades": n, "Total Lots": sum(rows, "Size"),
    "Avg Trade Duration": durTxt(avgDur(rows)), "Avg Win Duration": durTxt(avgDur(rows.filter((t) => t["P&L"] > 0))), "Avg Loss Duration": durTxt(avgDur(rows.filter((t) => t["P&L"] < 0))),
    "Trade Direction % (Long)": n ? r6(rows.filter((t) => t.Direction === "Long").length / n) : 0,
    "Best Trade": bestT ? bestT["Net P&L"] : 0, "Best Trade · détail": det(bestT), "Worst Trade": worstT ? worstT["Net P&L"] : 0, "Worst Trade · détail": det(worstT),
    "Total Commissions": r2(sum(rows, "Commissions")), "Total Fees": r2(sum(rows, "Fees")),
  };
}

const TARGET = { 50000: 3000, 100000: 6000, 150000: 9000 };
/** objectif d'un challenge : table Topstep ; v1.178.0 : autre taille (ex. challenge à 50 $ qui part de 0 $ avec une MLL de 200 $) : 1,5 × l'écart à la MLL
 *  quand on le connaît (avant : 6 % de 0 $ = 0 $, donc tout challenge archivé passait pour réussi), sinon 6 % du solde de départ */
const targetOf = (start, mll) => start + (TARGET[start] || (Number.isFinite(mll) && mll < start ? Math.round((start - mll) * 1.5) : Math.round(start * 0.06)));
const startGuess = (c) => { const v = c["Solde de départ"]; if (v !== "" && v != null && Number.isFinite(Number(v))) return Number(v); // 0 $ compris (v1.178.0)
  const m = /(\d+)K/i.exec(String(c.Nom || c["Nom TopstepX"] || "")); return m ? Number(m[1]) * 1000 : 50000; };
/** v1.178.0 : statut d'un compte archivé (disparu de TopstepX) : cramé s'il a fini sur sa MLL (à 2 % de l'écart près, 5 $ au moins : la liquidation
 *  peut sortir un peu au-dessus), réussi si c'est un challenge dont le plus haut solde a atteint l'objectif, sinon archivé. Pur, testé. */
function archStatut(c, bal, peak, start) {
  if (c.Statut === "Cramé") return "Cramé";
  const mll = Number(c["Plancher MLL"]), st = Number(start), fin = (v) => typeof v === "number" && Number.isFinite(v);
  if (fin(mll) && fin(bal) && fin(st) && mll < st && bal <= mll + Math.max(5, (st - mll) * 0.02)) return "Cramé";
  return c.Type !== "Funded" && c.Type !== "Paper" && fin(peak) && fin(st) && peak >= targetOf(st, fin(mll) ? mll : NaN) ? "Passé" : "Archivé";
}

/** Full sync with a TopstepX token. fetchFn = (url, opts) => Promise<Response>.
 *  known = accounts already in the local database (+ ids added by hand): an account that TopstepX no longer lists
 *  (challenge passed, funded account closed, blown…) is NEVER dropped — its trades are fetched by id and it is archived. */
async function sync(token, fetchFn, known = []) {
  const H = { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/json" };
  const ra = await fetchFn(API + "/TradingAccount", { headers: H });
  if (ra.status === 401 || ra.status === 403) { const e = new Error("auth"); e.code = "AUTH"; throw e; }
  if (!ra.ok) throw new Error("TradingAccount " + ra.status);
  const accounts = await ra.json();
  const syncedAt = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const end = new Date(Date.now() + 2 * 864e5).toISOString();
  const comptes = [], trades = [], keepIds = [];
  const range = async (id, start) => { const rt = await fetchFn(API + "/Trade/range", { method: "POST", headers: H, body: JSON.stringify({ tradingAccountId: id, start, end }) });
    if (!rt.ok) { const e = new Error("Trade/range " + rt.status); e.status = rt.status; throw e; } return ((await rt.json()) || []).filter((t) => !t.voided && t.exitedAt).map(toRow); };
  const seen = new Set();
  for (const a of accounts) {
    seen.add(String(a.accountId));
    const start = new Date(new Date(a.startDate || Date.now() - 365 * 864e5).getTime() - 864e5).toISOString();
    const rows = await range(a.accountId, start);
    const acc = buildAccount(a, rows, syncedAt);
    comptes.push(acc); trades.push(...rows);
  }
  for (const k of known) {
    const id = String(k.id || (k.compte && k.compte["ID TopstepX"]) || "").trim(); if (!id || seen.has(id) || id === "ALL") continue; seen.add(id);
    const c = k.compte || {};
    let rows = null;
    try { rows = await range(Number(id), new Date(Date.now() - 400 * 864e5).toISOString()); } catch (e) { rows = null; }
    if (!rows || (!rows.length && c.Nom)) { if (c.Nom) { comptes.push({ ...c, Statut: c.Statut === "Actif" ? "Archivé" : c.Statut, Archivé: true }); keepIds.push(id); } continue; }
    if (!rows.length) continue; // unknown id with no trade: ignore
    const st = startGuess(c); let bal = st, peak = st; rows.sort((x, y) => x.Entry.localeCompare(y.Entry)).forEach((t) => { bal += t["Net P&L"]; peak = Math.max(peak, bal); });
    let nm = c["Nom TopstepX"] || "";
    if (!nm) { try { const rn = await fetchFn(API + "/Statistics/getAccountName?tradingAccountId=" + encodeURIComponent(id), { headers: H }); if (rn.ok) { const v = await rn.json(); if (typeof v === "string" && !/unknown/i.test(v)) nm = v; } } catch (e) {} }
    const a = { accountId: id, accountName: nm, startingBalance: st, balance: bal, highestBalance: peak, maximumLoss: c["Plancher MLL"] ?? null, dailyLoss: c.DLL ?? null, status: -1 };
    const acc = buildAccount(a, rows, syncedAt);
    if (c.Nom) acc.Nom = c.Nom; if (c.Type) acc.Type = c.Type;
    acc.Archivé = true;
    acc.Statut = archStatut({ Type: acc.Type, Statut: c.Statut, "Plancher MLL": c["Plancher MLL"] }, bal, peak, st);
    acc["Archivé le"] = c["Archivé le"] || syncedAt;
    comptes.push(acc); trades.push(...rows);
  }
  return { comptes, trades, syncedAt, keepIds };
}

/** 1-minute bars (chart API) for MAE / MFE. sym = "/MNQ", "/MES"… ; from/to in seconds. */
/** Base locale + résultat d'une synchro → nouvelle base. Rien n'est jamais perdu : un compte ou un trade déjà enregistré
 *  reste, la synchro ne fait qu'ajouter / mettre à jour (même ID). Un compte que TopstepX ne renvoie plus est archivé. */
function mergeDb(old, fresh) {
  old = old || {}; const seen = new Set((fresh.comptes || []).map((c) => String(c["ID TopstepX"])));
  const comptes = [...(fresh.comptes || [])];
  for (const c of old.comptes || []) { const id = String(c["ID TopstepX"]); if (seen.has(id)) continue; seen.add(id);
    comptes.push({ ...c, Archivé: true, Statut: c.Statut === "Actif" ? "Archivé" : c.Statut, "Archivé le": c["Archivé le"] || fresh.syncedAt || null }); }
  const tk = (t) => String(t["ID TopstepX"]) + "|" + String(t.ID), have = new Set((fresh.trades || []).map(tk));
  const oldBy = new Map((old.trades || []).map((t) => [tk(t), t]));
  // plus haut / plus bas pendant le trade (bougies 1 s) : calculés une fois, gardés d'une synchro à l'autre
  const keepExc = (t) => { const o = oldBy.get(tk(t)); if (!o || t.Excursion || !(o.Excursion || o.ExcTry || o.ExcSrc)) return t;
    const y = { ...t }; EXF.forEach((k) => { if (o[k] !== undefined) y[k] = o[k]; }); return y; };
  const trades = [...(fresh.trades || []).map(keepExc), ...(old.trades || []).filter((t) => !have.has(tk(t)))];
  // v1.178.0 : compte archivé fini sur sa MLL = cramé (avant : « challenge réussi » pour les challenges à 0 $ de départ, ou « archivé ») ; corrigé dès la lecture de la base
  comptes.forEach((c, i) => { if (!c.Archivé || c.Statut === "Cramé") return; const n = (v) => (v === "" || v == null ? NaN : Number(v));
    if (archStatut(c, n(c["Solde TopstepX"]), n(c["Plus haut solde"]), n(c["Solde de départ"])) === "Cramé") comptes[i] = { ...c, Statut: "Cramé" }; });
  return { ...old, ...fresh, comptes, trades };
}

async function bars(token, fetchFn, sym, from, to, res = "1") {
  res = res === "1S" ? "1S" : "1"; // 1S = bougies d'une seconde
  const n = Math.min(25000, Math.ceil((to - from) / (res === "1S" ? 1 : 60)) + 5);
  const u = "https://chartapi.topstepx.com/History?Symbol=" + encodeURIComponent(sym) + "&Resolution=" + res + "&Countback=" + n + "&From=" + from + "&To=" + to;
  const r = await fetchFn(u, { headers: { Authorization: "Bearer " + token, Accept: "application/json" } });
  if (r.status === 401 || r.status === 403) { const e = new Error("auth"); e.code = "AUTH"; throw e; }
  if (!r.ok) throw new Error("History " + r.status);
  const j = await r.json(); return (j.t || []).map((t, i) => ({ t, h: j.h[i], l: j.l[i] })).filter((b) => b.t >= from - (res === "1S" ? 1 : 60) && b.t <= to);
}

/* v1.177.1 : MAE / MFE sur les bougies du CONTRAT EXACT du trade (« CON.F.US.MNQ.H27 »).
 * Avant, la synchro lisait le produit en continu (« /MNQ ») : pendant la semaine du rollover, il mêle les bougies de deux contrats
 * (MNQZ26 ≈ 280 pts sous MNQH27 du 14 au 16/12/2026) : plus bas du trade faux, MFE de 8,78 R sur un short dont tout le mouvement faisait 4,12 R. */
const EXC_V = "1s-c", EXC_M = "1m-c", S1_DAYS = 5; // 1 s / 1 min du bon contrat ; TopstepX ne garde les bougies 1 s que quelques jours
const EXF = ["Plus haut (trade)", "Plus bas (trade)", "Excursion", "ExcOld", "ExcTry", "ExcSrc"];
const RX_CID = /^CON\.F\.[A-Z]{2}\.[A-Z0-9]{1,8}\.[FGHJKMNQUVXZ]\d{2}$/;
const PXC = { ES: "EP", NQ: "ENQ", "6E": "EU6", "6B": "BP6", "6J": "JY6", "6A": "DA6", "6C": "CA6", "6S": "SF6", "6N": "NE6", "6M": "MX6", LE: "GLE", MET: "GMET" }; // symbole de la bourse -> code TopstepX
const CHART_OF = Object.fromEntries(Object.entries(PXC).map(([k, v]) => [v, k])); // code TopstepX -> symbole du graphique (ENQ -> NQ, EP -> ES…)
/** v1.185.7 : symbole de la série du graphique de TopstepX (« MNQ » pour /MNQ, « NQ » pour CON.F.US.ENQ.H27), ou null. */
function chartRoot(cid) { const code = String(cid || "").split(".")[3] || ""; return /^[A-Z0-9]{1,8}$/.test(code) ? CHART_OF[code] || code : null; }
/** Identifiant TopstepX du contrat du trade (« CON.F.US.ENQ.H27 » pour NQH27), ou null. */
function contractId(t) {
  const id = String(t["Contract ID"] || ""); if (RX_CID.test(id)) return id;
  const m = /([FGHJKMNQUVXZ])(\d{1,2})$/.exec(String(t.Contract || "").toUpperCase().trim()); if (!m) return null;
  let s = String(t.Symbol || "").toUpperCase().replace(/^\//, "").trim(); s = PXC[s] || s; if (!/^[A-Z0-9]{1,8}$/.test(s)) return null;
  let yy = m[2]; if (yy.length === 1) { const y = new Date(t.Entry).getUTCFullYear(); let f = y - (y % 10) + +yy; if (f < y - 1) f += 10; yy = String(f % 100).padStart(2, "0"); }
  return `CON.F.US.${s}.${m[1]}${yy}`;
}
/** Les bougies sont-elles celles du trade ? Le prix doit avoir coté à ce moment-là : une bougie à ±3 bougies (ou la plus proche, à moins de 2 min)
 *  le contient, à 0,02 % près (l'autre contrat est à ≈ 1 % au rollover). B = [{ t, h, l }] ; sec = durée d'une bougie. Pur, testé. */
function fits(B, ts, px, sec = 1) {
  if (typeof px !== "number" || !isFinite(px) || !B || !B.length) return true;
  let bd = Infinity; for (const b of B) { const d = Math.abs(b.t - ts); if (d < bd) bd = d; }
  if (bd > 120 + sec) return true; // aucune bougie près de ce moment : rien à comparer
  const w = Math.max(3 * sec, bd), tol = Math.abs(px) * 2e-4;
  return B.some((b) => Math.abs(b.t - ts) <= w && px >= b.l - tol && px <= b.h + tol);
}
/** Semaine du rollover des contrats trimestriels : du 12e jour avant le 3e vendredi de mars, juin, septembre, décembre au surlendemain. */
function rollWeek(ms) {
  const y = new Date(ms).getUTCFullYear();
  return [2, 5, 8, 11].some((m) => { const wd = new Date(Date.UTC(y, m, 1)).getUTCDay(), f3 = Date.UTC(y, m, 1 + ((5 - wd + 7) % 7) + 14); return ms >= f3 - 12 * 864e5 && ms < f3 + 2 * 864e5; });
}

/** Plus haut / plus bas atteints PENDANT chaque trade (de la seconde d'entrée à celle de sortie, prix d'entrée / sortie inclus), sur les bougies du contrat
 *  exact du trade : 1 s (Excursion = "1s-c") tant que TopstepX les garde, sinon 1 min (Excursion = "1m-c" : approché sur la minute d'entrée et de sortie).
 *  Bougies refusées si le prix d'entrée ou de sortie n'y figure pas (fits). Anciennes mesures (Excursion = "1s", produit en continu) : gardées hors de la
 *  semaine du rollover ; dedans, remesurées (gardées si elles tiennent dans les bougies 1 min du bon contrat) et, si elles changent, l'ancienne valeur
 *  est notée dans ExcOld [haut, bas] pour que la Review corrige la MAE / MFE déjà écrite dans Notion. Écrit sur les trades (Journal de Neal).
 *  Lecture seule chez TopstepX. Les trades du même instant (comptes copiés) partagent une requête. Budget de temps et nombre max par synchro. */
async function excursions(token, fetchFn, trades, { budgetMs = 25000, max = 80, days = 120, now = Date.now(), chart = null } = {}) {
  const t0 = Date.now(), cut = now - days * 864e5, groups = new Map();
  for (const t of trades || []) {
    // v1.185.7 : mesures abandonnées avec la seule source « contrat » (chartapi /History « CON.F.US.MNQ.H27 », refusée par TopstepX depuis la mi-décembre 2026 :
    // aucun trade mesuré du 7 au 18/12) : retentées une fois avec la série du graphique de TopstepX (chart)
    if (chart && (t.ExcTry || 0) >= 5 && t.ExcSrc !== 2 && t.Excursion !== EXC_V && t.Excursion !== EXC_M) { t.ExcTry = 0; t.ExcSrc = 2; }
    if (t.Excursion === EXC_V || t.Excursion === EXC_M || !t.Entry || !t.Exit || Date.parse(t.Exit) < cut || (t.ExcTry || 0) >= 5) continue;
    if (t.Excursion === "1s" && !rollWeek(Date.parse(t.Entry)) && !rollWeek(Date.parse(t.Exit))) { t.Excursion = EXC_V; continue; } // hors rollover : /MNQ = le contrat du trade
    const cid = contractId(t); if (!cid) continue;
    const k = cid + "|" + t.Entry + "|" + t.Exit; (groups.get(k) || groups.set(k, []).get(k)).push(t);
  }
  let n = 0;
  for (const [k, G] of [...groups.entries()].sort((a, b) => b[1][0].Exit.localeCompare(a[1][0].Exit))) { // les plus récents d'abord
    if (n >= max || Date.now() - t0 > budgetMs) break;
    const t = G[0], cid = k.split("|")[0], root = chartRoot(cid), from = Math.floor(Date.parse(t.Entry) / 1000), to = Math.floor(Date.parse(t.Exit) / 1000), age = now / 1000 - to;
    if (age < 90) continue; // bougies pas encore publiées : à la prochaine synchro
    n++;
    const ok = (B, sec) => G.every((x) => fits(B, Math.floor(Date.parse(x.Entry) / 1000), x["Entry Price"], sec) && fits(B, Math.floor(Date.parse(x.Exit) / 1000), x["Exit Price"], sec));
    // v1.185.7 : sources, dans l'ordre : la série du graphique de TopstepX (History/v2 sur /MNQ : celle de leur graphique, le contrat du trade hors rollover),
    // puis le contrat seul (1 s gardées quelques jours). Bougies gardées seulement si le prix d'entrée et de sortie du trade y ont coté (fits).
    const SRC = [];
    if (chart && root) SRC.push({ k: "chart", f: async (a, res) => (await chart(token, root, res, a, to, Math.min(25000, Math.ceil((to - a + 1) / (res === "1S" ? 1 : 60)) + 5))).map((b) => ({ t: b[0], h: b[2], l: b[3] })) });
    SRC.push({ k: "cid", f: (a, res) => bars(token, fetchFn, cid, a, to, res) });
    const get = async (s, a, res) => { try { return (await s.f(a, res)).filter((x) => x.t >= a && x.t <= to); } catch (e) { if (e.code === "AUTH" || e.code === "login") throw e; return []; } };
    let B = null, mode = null, wait = false, kept = false, got1 = false, tried1 = false;
    try {
      for (const s of SRC) { if (B || (s.k === "cid" && age >= S1_DAYS * 86400)) continue; tried1 = true;
        const b = await get(s, from, "1S"); if (b.length) got1 = true; if (b.length && ok(b, 1)) { B = b; mode = EXC_V; } }
      if (!B && tried1 && !got1 && age < 3600) wait = true; // pas encore de bougies 1 s : on réessaiera
      if (!B && !wait) { const a = Math.floor(from / 60) * 60;
        for (const s of SRC) { if (B || kept) break; const b = await get(s, a, "1"); if (!(b.length && ok(b, 60))) continue;
          const H = Math.max(...b.map((y) => y.h)), L = Math.min(...b.map((y) => y.l)), tol = Math.abs(H) * 2e-4;
          if (G.every((x) => x.Excursion === "1s" && x["Plus haut (trade)"] <= H + tol && x["Plus bas (trade)"] >= L - tol)) kept = true; // ancienne mesure 1 s compatible avec le bon contrat
          else { B = b; mode = EXC_M; } }
      }
    } catch (e) { if (e.code === "AUTH" || e.code === "login") throw e; }
    if (kept) { G.forEach((x) => { x.Excursion = EXC_V; delete x.ExcTry; }); continue; }
    if (wait) continue;
    if (!B) { G.forEach((x) => (x.ExcTry = (x.ExcTry || 0) + 1)); continue; } // ni 1 s ni 1 min du bon contrat : 5 essais au plus
    for (const x of G) { const px = [x["Entry Price"], x["Exit Price"]].filter((v) => typeof v === "number");
      const hi = Math.max(...px, ...B.map((b) => b.h)), lo = Math.min(...px, ...B.map((b) => b.l));
      if (x.Excursion === "1s" && (x["Plus haut (trade)"] !== hi || x["Plus bas (trade)"] !== lo)) x.ExcOld = [x["Plus haut (trade)"], x["Plus bas (trade)"]];
      x["Plus haut (trade)"] = hi; x["Plus bas (trade)"] = lo; x.Excursion = mode; delete x.ExcTry; }
  }
  return n;
}
module.exports = { LIVE, noLive, bars, excursions, contractId, chartRoot, fits, rollWeek, EXC_V, EXC_M, sync, toRow, buildAccount, acctStatut, targetOf, archStatut, startGuess, mergeDb };
