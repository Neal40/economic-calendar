/* v1.150.0 : bougies TopstepX contrat par contrat, comme le graphique de TopstepX.
 *
 * Pourquoi : « /ES » (le produit en continu) mélange, pendant la semaine du rollover, des bougies de deux contrats
 * (ex. ESZ26 et ESH27, ce dernier ~65 points plus haut). Le graphique de TopstepX demande, lui, les bougies d'un contrat
 * précis par son identifiant (« CON.F.US.EP.Z26 » = ESZ26). L'app fait pareil :
 *   - produits trimestriels connus (indices, devises, taux) : un contrat par période, d'une bascule à la suivante,
 *     sur un an (l'historique de TopstepX) ; au-delà, le produit en continu ;
 *   - autres produits (métaux, énergie, agricoles, crypto) : le contrat actif de TopstepX (/UserContract/all) pour
 *     les 7 derniers jours, le produit en continu avant ;
 *   - un contrat refusé ou jamais servi par TopstepX : le produit en continu pour cette période (comme avant).
 * Pur (sauf createFetcher, qui reçoit fetch), testé dans contracts.test.js. */
"use strict";

const MCODE = "FGHJKMNQUVXZ";
const RX_CID = /^CON\.F\.[A-Z]{2}\.([A-Z0-9]{1,8})\.([FGHJKMNQUVXZ])(\d{2})$/;
const RX_ROOT = /^[A-Z0-9]{1,6}$/;
const DAY = 86400;
const YEAR_BACK = 400 * DAY; // TopstepX garde environ un an d'historique : au-delà, le produit en continu
const RECENT = 7 * DAY;      // produits sans calendrier : contrat actif de TopstepX sur les 7 derniers jours

/* Codes produit de TopstepX (ProjectX) dans les identifiants de contrats. Certains diffèrent du symbole de la bourse :
 * CON.F.US.EP.Z26 = ESZ26, CON.F.US.ENQ.H25 = NQH5 (documentation ProjectX). La liste de TopstepX lue au lancement
 * (parseList) complète et corrige cette table pour les autres produits. */
const PX = { ES: "EP", NQ: "ENQ", MES: "MES", MNQ: "MNQ", RTY: "RTY", M2K: "M2K", NKD: "NKD", "6E": "EU6", "6B": "BP6", "6J": "JY6", "6A": "DA6",
  "6C": "CA6", "6S": "SF6", "6N": "NE6", "6M": "MX6", M6E: "M6E", MGC: "MGC", HE: "HE", LE: "GLE", MBT: "MBT", MET: "GMET" };

/* Calendrier des contrats trimestriels (mars, juin, septembre, décembre) :
 *  "idx" : indices américains (ES, NQ, YM, RTY et leurs micros). v1.157.0 : bascule le LUNDI avant le 3e vendredi du mois du contrat :
 *          « Equity products roll date is the Monday prior to the third Friday of the expiration month » (cmegroup.com, Equity Index Roll Dates,
 *          relu le 10/12/2026 : décembre 2026 = lundi 14). Avant : le jeudi 8 jours avant, une ancienne règle du CME, 4 jours trop tôt ;
 *  "nk"  : Nikkei (NKD) : lundi avant le 2e vendredi (même page du CME) ;
 *  "fx"  : devises : jeudi 8 jours avant le 3e vendredi (règle d'avant, inchangée) ;
 *  "tsy" : taux (T-Notes, T-Bonds), bascule 7 jours avant le 1er jour du mois du contrat (avis de livraison fin du mois précédent).
 * La bascule se fait à l'ouverture de la séance du jour de bascule (18:00, heure de New York, la veille : dimanche 18:00 pour un lundi).
 * v1.157.0 : TopstepX, lui, bascule avec son propre algorithme pendant la pause de 17:00 (help.topstepx.com › Contract Rollover). Quand l'app a sa
 * liste des contrats (un seul contrat actif par produit), elle suit le contrat actif de TopstepX : voir exitOf (fin réelle d'un contrat) et trackActive.
 * Même logique dans index.html (bloc rollCal), comparée par tools/check.js. */
const CAL = { ES: "idx", NQ: "idx", MES: "idx", MNQ: "idx", YM: "idx", MYM: "idx", RTY: "idx", M2K: "idx", NKD: "nk",
  "6E": "fx", M6E: "fx", "6B": "fx", "6J": "fx", "6A": "fx", "6C": "fx", "6S": "fx", "6N": "fx", "6M": "fx",
  ZB: "tsy", UB: "tsy", ZN: "tsy", ZF: "tsy", ZT: "tsy" };

const nyFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", hourCycle: "h23" });
const nyYmdFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
/** heure de New York (y, m 0-11, d, hh) -> secondes UTC (heure d'hiver UTC-5, d'été UTC-4) */
function nyUtc(y, m, d, hh) {
  const est = Date.UTC(y, m, d, hh + 5) / 1000;
  return +nyFmt.format(new Date(est * 1000)) === hh ? est : est - 3600;
}
/** n-ième vendredi du mois (y, m 0-11), en jour du mois */
function nthFridayDay(y, m, n) { const wd = new Date(Date.UTC(y, m, 1)).getUTCDay(); return 1 + ((5 - wd + 7) % 7) + 7 * (n - 1); }
/** jour de bascule (y, m, d) du contrat trimestriel (y, qm) */
function rollDay(cal, y, qm) {
  const day = cal === "nk" ? nthFridayDay(y, qm, 2) - 4 : cal === "fx" ? nthFridayDay(y, qm, 3) - 8 : nthFridayDay(y, qm, 3) - 4;
  const d = cal === "tsy" ? new Date(Date.UTC(y, qm, 1) - 7 * DAY * 1000) : new Date(Date.UTC(y, qm, day));
  return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()];
}
/** début de la séance du jour de bascule : 18:00 New York la veille (secondes UTC) */
function rollTime(cal, y, qm) { const [a, b, c] = rollDay(cal, y, qm), p = new Date(Date.UTC(a, b, c) - DAY * 1000); return nyUtc(p.getUTCFullYear(), p.getUTCMonth(), p.getUTCDate(), 18); }
const yy = (y) => String(y).slice(-2).padStart(2, "0");
/** v1.157.0 : ouvertures de séance du CME (18:00 New York, du dimanche au jeudi) : la dernière <= t, la première > t */
function openNear(t, dir) {
  const [y, m, d] = nyYmdFmt.format(new Date(t * 1000)).split("-").map(Number);
  for (let k = 0; k < 9; k++) {
    const dt = new Date(Date.UTC(y, m - 1, d + (dir > 0 ? k : -k))), wd = dt.getUTCDay(); if (wd === 5 || wd === 6) continue; // vendredi, samedi : pas d'ouverture
    const o = nyUtc(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), 18); if (dir > 0 ? o > t : o <= t) return o;
  }
  return t;
}
const lastOpen = (t) => openNear(t, -1), nextOpen = (t) => openNear(t, 1);
/* contrats trimestriels numérotés : y * 4 + trimestre (H = 0, M = 1, U = 2, Z = 3) */
const qYm = (q) => [Math.floor(q / 4), (((q % 4) + 4) % 4) * 3 + 2];
const qCode = (q) => { const [y, qm] = qYm(q); return MCODE[qm] + yy(y); };
const qOfCode = (c) => { const m = /^([HMUZ])(\d{2})$/.exec(String(c || "")); return m ? (2000 + +m[2]) * 4 + (MCODE.indexOf(m[1]) - 2) / 3 : null; };
/** contrat du calendrier seul à l'instant t (numéro) */
function calQ(cal, t) {
  const d = new Date(t * 1000); let q = d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3) - 1;
  for (let k = 0; k < 8; k++, q++) { const [y, qm] = qYm(q); if (t < rollTime(cal, y, qm)) return q; }
  return null;
}
/** v1.157.0 : fin réelle du contrat q (bascule vers le suivant), en secondes. ov = ce que la liste de TopstepX dit de ce produit :
 *  { code: contrat actif (« Z26 »), at: heure de la lecture, n: nombre de contrats actifs du produit (fiable si 1), sw: dernière bascule vue { from, to, t } }.
 *   - entrée dans le contrat actif : l'heure vue par l'app (sw), sinon le calendrier, ou la dernière ouverture si TopstepX a basculé avant le calendrier ;
 *   - contrat actif encore là après la date du calendrier : pas de bascule avant la première ouverture qui suit cette lecture (TopstepX bascule
 *     pendant la pause de 17:00, juste avant une ouverture). Liste absente, ambiguë ou incohérente : le calendrier. */
function exitOf(cal, q, ov) {
  const [y, qm] = qYm(q), base = rollTime(cal, y, qm);
  if (!ov || (ov.n || 1) !== 1 || !(ov.at > 0)) return base;
  const A = qOfCode(ov.code), c0 = calQ(cal, ov.at); if (A == null || c0 == null || Math.abs(A - c0) > 1) return base;
  // v1.168.0 : jamais avant la date du CME : le graphique de TopstepX (série History/v2) a basculé à la date du CME (NQ Z26 -> H27 : dimanche 13/12/2026 18:00)
  // ou après (U26 -> Z26 : lundi 14/09/2026 18:00), alors que sa liste des contrats était déjà sur H27 le jeudi (et une bascule vue l'app fermée était datée trop tôt)
  if (q === A - 1) return ov.sw && ov.sw.to === ov.code && ov.sw.t > base ? ov.sw.t : base;
  if (q === A && base <= ov.at) return Math.max(base, nextOpen(ov.at));
  return base;
}

/** contrat trimestriel en cours à l'instant t : { code: "Z26", y, m, start, end } (start = bascule depuis le précédent, end = bascule vers le suivant).
 *  v1.157.0 : ov (facultatif) = contrat actif de TopstepX (voir exitOf) ; sans ov, le calendrier seul. */
function contractAt(cal, t, ov) {
  const c = calQ(cal, t); if (c == null) return null;
  for (let q = c - 1; q <= c + 2; q++) {
    const start = exitOf(cal, q - 1, ov), end = exitOf(cal, q, ov);
    if (t >= start && t < end) { const [y, m] = qYm(q); return { code: qCode(q), y, m, start, end }; }
  }
  return null;
}

/** symbole « racine » de l'app (ES, MNQ, 6E…) d'une ligne de la liste de TopstepX */
function rootOf(product, name) {
  const p = String(product || "").toUpperCase().replace(/^\//, "");
  if (RX_ROOT.test(p) && !/[FGHJKMNQUVXZ]\d{1,2}$/.test(p)) return p;
  const n = String(name || "").toUpperCase().replace(/^\//, ""), m = /^([A-Z0-9]{1,6}?)[FGHJKMNQUVXZ]\d{1,2}$/.exec(n);
  return m ? m[1] : null;
}

/** Liste des contrats de TopstepX (réponse de /UserContract/all, forme tolérée : tableau, ou objet qui en contient un)
 *  -> { codes: { ES: "EP", … }, active: { ES: "Z26", … }, n: { ES: 1, … } } (contrat actif = le plus proche de l'échéance parmi ceux marqués actifs ;
 *  v1.157.0 : n = nombre de contrats actifs différents du produit : la bascule de TopstepX n'est suivie que s'il n'y en a qu'un) */
function parseList(json) {
  const codes = {}, act = {}, cnt = {}, seen = new Set();
  const walk = (x, depth) => {
    if (!x || depth > 5 || typeof x !== "object" || seen.has(x)) return; seen.add(x);
    if (Array.isArray(x)) { x.forEach((y) => walk(y, depth + 1)); return; }
    const id = [x.contractId, x.id, x.contractID, x.ContractId].find((v) => typeof v === "string" && RX_CID.test(v));
    if (id) {
      const m = RX_CID.exec(id), root = rootOf(x.productName || x.product || x.ticker, x.contractName || x.name || x.symbol);
      if (root) {
        if (!codes[root]) codes[root] = m[1];
        if (x.active === true || x.isActive === true || x.activeContract === true) {
          const k = +m[3] * 12 + MCODE.indexOf(m[2]), cur = act[root]; (cnt[root] = cnt[root] || new Set()).add(m[2] + m[3]);
          if (!cur || k < cur.k) act[root] = { k, code: m[2] + m[3] };
        }
      }
      return;
    }
    Object.values(x).forEach((y) => walk(y, depth + 1));
  };
  walk(json, 0);
  const active = {}, n = {}; Object.entries(act).forEach(([r, v]) => { active[r] = v.code; n[r] = cnt[r].size; });
  return { codes, active, n };
}

/** v1.157.0 : suivi du contrat actif de TopstepX d'une lecture de la liste à l'autre -> { [racine]: { code, at, n, sw: { from, to, t } | null } }.
 *  Quand le contrat actif passe au trimestre suivant (un seul contrat actif avant et après), la bascule est datée à la première ouverture de séance
 *  (18:00 New York) après la dernière lecture qui montrait l'ancien, au plus tard la dernière ouverture : TopstepX bascule pendant la pause de 17:00. */
function trackActive(prev, list, now) {
  const out = Object.assign({}, prev && typeof prev === "object" ? prev : {}), act = (list && list.active) || {}, nn = (list && list.n) || {};
  Object.keys(act).forEach((r) => {
    const code = act[r], n = nn[r] || 1, p = out[r];
    if (p && p.code === code) { out[r] = { code, at: now, n, sw: (p.n || 1) === 1 && n === 1 ? p.sw || null : null }; return; }
    const a = qOfCode(code), b = p ? qOfCode(p.code) : null, step = a != null && b != null && a === b + 1 && (p.n || 1) === 1 && n === 1 && p.at > 0;
    out[r] = { code, at: now, n, sw: step ? { from: p.code, to: code, t: Math.min(nextOpen(p.at), lastOpen(now)) } : null };
  });
  return out;
}
/** v1.157.0 : ce que la liste de TopstepX dit d'une racine pour exitOf (suivi de createListCache, sinon contrat actif lu maintenant) */
function ovOf(root, info, now) {
  const tr = info && info.track && info.track[root]; if (tr && tr.code) return tr;
  const a = info && info.active && info.active[root]; if (!a) return null;
  return { code: a, at: now, n: (info.n && info.n[root]) || 1, sw: null };
}

/** Périodes à demander pour [from, to] : [{ sym: "CON.F.US.EP.Z26" | "/ES", from, to, contract }], de la plus ancienne à la plus récente.
 *  info = { codes, active } (liste de TopstepX, facultative). */
function plan(root, from, to, now, info = {}) {
  root = String(root || "").toUpperCase();
  const R = "/" + root, out = [], code = (info.codes && info.codes[root]) || PX[root] || null, cal = CAL[root] || null;
  if (!(to >= from)) return out;
  const cont = (a, b) => { if (b >= a) out.push({ sym: R, from: a, to: b, contract: null }); };
  if (!code) { cont(from, to); return out; }
  if (cal) {
    const t0 = Math.max(from, now - YEAR_BACK), ov = ovOf(root, info, now); cont(from, Math.min(to, t0 - 1)); // v1.157.0 : bascule réelle de TopstepX
    let t = t0;
    for (let k = 0; t <= to && k < 12; k++) {
      const c = contractAt(cal, t, ov); if (!c) { cont(t, to); return out; }
      const b = Math.min(to, c.end - 1);
      out.push({ sym: `CON.F.US.${code}.${c.code}`, from: t, to: b, contract: root + c.code });
      t = c.end;
    }
    if (t <= to) cont(t, to);
    return out;
  }
  const a = info.active && info.active[root];
  if (!a) { cont(from, to); return out; }
  const t0 = Math.max(from, now - RECENT); cont(from, Math.min(to, t0 - 1));
  if (t0 <= to) out.push({ sym: `CON.F.US.${code}.${a}`, from: t0, to, contract: root + a });
  return out;
}

/** Réponse de chartapi /History (tableaux t, o, h, l, c, v) -> [[t, o, h, l, c, v]] triées.
 *  strict (demande d'un contrat) : une réponse « error » est une erreur (on reprendra le produit en continu) ;
 *  sinon (produit en continu) : aucune bougie, comme avant la v1.150.0. */
function udfBars(j, strict = true, tick = false) {
  if (!j || j.s === "error") { if (!strict) return []; const e = new Error("History : " + ((j && (j.errmsg || j.message)) || "réponse invalide")); e.code = "bad"; throw e; }
  const T = j.t || [], TT = tick && Array.isArray(j.tickTime) && j.tickTime.length === T.length ? j.tickTime : null;
  // v1.151.0 : bougies en ticks — heure précise de la 1re transaction (tickTime, s ou ms) si TopstepX la donne et qu'elle tombe dans la même journée que t
  const tm = (x, i) => { if (!TT) return +x; let p = +TT[i]; if (p > 1e11) p /= 1000; return isFinite(p) && Math.abs(p - x) < 86400 ? p : +x; };
  return T.map((x, i) => [tm(+x, i), +j.o[i], +j.h[i], +j.l[i], +j.c[i], j.v ? +j.v[i] || 0 : 0]).filter((b) => isFinite(b[0]) && isFinite(b[4])).sort((a, b) => a[0] - b[0]); // tri stable : ordre de TopstepX gardé dans une même seconde
}

/** v1.168.0 : séance du CME (heure de New York) : fermé du vendredi 17:00 au dimanche 18:00 et chaque jour de 17:00 à 18:00 */
const nyWH = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "2-digit", hourCycle: "h23" }), WHC = new Map();
function cmeOpen(t) {
  const k = Math.floor(t / 3600); let v = WHC.get(k);
  if (v === undefined) { const p = {}; nyWH.formatToParts(new Date(k * 3600e3)).forEach((x) => (p[x.type] = x.value)); const h = +p.hour % 24, d = p.weekday;
    v = !(d === "Sat" || (d === "Sun" && h < 18) || (d === "Fri" && h >= 17) || h === 17); if (WHC.size > 100000) WHC.clear(); WHC.set(k, v); }
  return v;
}
/** v1.168.0 : réponse de chartapi /History/v2 — la série du graphique de TopstepX ({ code, bars: [{ t (ms), o, h, l, c, v, tickTime? }] }, la plus récente
 *  d'abord) -> [[t, o, h, l, c, v]] triées : une bougie par heure (la plus échangée : TopstepX double parfois une bougie avec un volume de 3) et, en dessous
 *  du jour, sans les bougies hors séance (ex. samedi 12/12/2026 06:45, volume 6, que leur graphique n'affiche pas). Ticks : heure de la 1re transaction. */
function v2Bars(j, res) {
  // v1.170.1 : code 1 sans bougie = rien sur cette période (avant le début de l'historique de TopstepX, ≈ 20/10/2025), relevé le 16/12/2026 : pas une erreur
  if (j && j.code === 1 && (!Array.isArray(j.bars) || !j.bars.length)) return [];
  if (!j || (j.code != null && j.code !== 0) || !Array.isArray(j.bars)) { const e = new Error("History v2 : " + ((j && (j.errorMessage || j.message || (j.code != null ? "code " + j.code : ""))) || "réponse invalide")); e.code = "bad"; throw e; }
  const sec = resSec(res), tick = /T$/.test(String(res)), m = new Map(), ms = (x) => { x = +x; return x > 1e11 ? x / 1000 : x; };
  const L = j.bars.length > 1 && ms(j.bars[0] && j.bars[0].t) > ms(j.bars[j.bars.length - 1] && j.bars[j.bars.length - 1].t) ? j.bars.slice().reverse() : j.bars; // la plus ancienne d'abord
  for (const x of L) { if (!x) continue; let t = ms(x.t); if (tick && x.tickTime != null) { const p = ms(x.tickTime); if (isFinite(p) && Math.abs(p - t) < DAY) t = p; }
    const b = [tick ? t : Math.round(t), +x.o, +x.h, +x.l, +x.c, +x.v || 0]; if (!isFinite(b[0]) || !isFinite(b[4])) continue;
    const k = tick ? b[0] + ":" + m.size : b[0], p = m.get(k); if (!p || b[5] > p[5]) m.set(k, b); }
  let out = [...m.values()].sort((a, b) => a[0] - b[0]); // tri stable : ordre de TopstepX gardé dans une même seconde (ticks)
  if (tick || (sec > 0 && sec < DAY)) out = out.filter((b) => cmeOpen(b[0]));
  // v1.170.1 : une résolution que TopstepX ne sert pas (10, 45, 120, 180, 360, 480, 720…) revient en bougies d'1 minute, sans erreur :
  // refusée ici plutôt qu'affichée pour ce qu'elle n'est pas (écart médian entre deux bougies sous la moitié de la résolution demandée)
  if (!tick && sec >= 120 && sec < DAY && out.length >= 30) { const d = []; for (let i = 1; i < out.length; i++) d.push(out[i][0] - out[i - 1][0]); d.sort((a, b) => a - b);
    if (d[d.length >> 1] < sec / 2) { const e = new Error(`History v2 : résolution ${res} non servie par TopstepX (bougies d'1 minute à la place)`); e.code = "bad"; throw e; } }
  return out;
}

/** v1.160.0 : bougies du produit en continu (/ES, /NQ) pendant un rollover : TopstepX y mêle, minute par minute, les deux contrats
 *  (≈ 60 pts d'écart sur l'ES, ≈ 250 sur le NQ) : le graphique montre deux séries de bougies entrelacées. On sépare les deux niveaux de prix
 *  (ouverture comparée à la dernière clôture de chaque série, écart > `rel` du prix) et, s'ils alternent vraiment (au moins `minSw` allers-retours),
 *  on garde par séance CME (18:00 → 17:00 New York) la série la plus échangée. Un vrai saut (news, réouverture) ne revient pas : rien n'est retiré. Pur, testé. */
function deMix(rows, o = {}) {
  const rel = o.rel || 0.003, minSw = o.minSw || 6;
  if (!Array.isArray(rows) || rows.length < 20) return rows || [];
  const tr = new Int8Array(rows.length), last = [null, null]; let sw = 0, prev = 0, sep = [];
  for (let i = 0; i < rows.length; i++) { const b = rows[i], o0 = +b[1], th = Math.abs(o0) * rel;
    if (last[0] === null) { last[0] = +b[4]; tr[i] = 0; prev = 0; continue; }
    if (i && b[0] - rows[i - 1][0] > 1800) { // réouverture après une pause : nouveau départ, la série gardée continue
      const k = last[1] !== null && Math.abs(o0 - last[1]) < Math.abs(o0 - last[0]) ? 1 : 0; last[k] = +b[4]; tr[i] = k; prev = k; continue; }
    const d0 = Math.abs(o0 - last[0]), d1 = last[1] === null ? Infinity : Math.abs(o0 - last[1]);
    let k = d0 <= th ? 0 : d1 <= th ? 1 : last[1] === null ? 1 : d0 <= d1 ? 0 : 1;
    if (last[1] !== null && k !== prev) { sw++; sep.push(Math.abs(last[0] - last[1])); }
    last[k] = +b[4]; tr[i] = k; prev = k; }
  if (sw < minSw * 2) return rows; // pas d'entrelacement : données laissées telles quelles
  const day = (t) => Math.floor((t + 6 * 3600) / 86400), vol = new Map(), sum = new Map(), cnt = new Map(); // séance CME : 18:00 NY = 23:00 UTC (hiver) ≈ +6 h -> jour suivant
  for (let i = 0; i < rows.length; i++) { const key = day(rows[i][0]) + ":" + tr[i], v = (+rows[i][5] || 0) + 1e-6; vol.set(key, (vol.get(key) || 0) + v); sum.set(key, (sum.get(key) || 0) + +rows[i][4]); cnt.set(key, (cnt.get(key) || 0) + 1); }
  /* v1.165.0 : o.want = "hi" | "lo" : on garde la série du contrat voulu d'après son niveau de prix (indices : le contrat suivant cote plus haut), pas la plus échangée.
     Sans ça, l'historique (toute la séance) et le direct (4 dernières heures) pouvaient garder deux contrats différents : saut de ≈ 270 pts sur le NQ. */
  const pick = new Map(), side = (d) => { if (pick.has(d)) return pick.get(d); let k;
    const n0 = cnt.get(d + ":0") || 0, n1 = cnt.get(d + ":1") || 0;
    if ((o.want === "hi" || o.want === "lo") && n0 && n1) { const m0 = sum.get(d + ":0") / n0, m1 = sum.get(d + ":1") / n1; k = (o.want === "hi") === (m1 > m0) ? 1 : 0; }
    else if (o.want === "hi" || o.want === "lo") k = n1 > n0 ? 1 : 0;
    else k = (vol.get(d + ":1") || 0) > (vol.get(d + ":0") || 0) ? 1 : 0;
    pick.set(d, k); return k; };
  return rows.filter((b, i) => tr[i] === side(day(b[0])));
}

/** Lecture des bougies TopstepX d'un symbole « racine » (ES, NQ…) période par période.
 *  fetchFn(url, opts) = fetch de la session TopstepX ; list(token) -> liste parsée (parseList) ou null.
 *  bars(token, root, res, from, to, countback, force) -> [[t, o, h, l, c, v]] : les `countback` plus récentes de [from, to], comme une seule demande avant.
 *  force (v1.152.0) = code d'un contrat (« H27 ») demandé tel quel sur toute la plage, sans repli (écart entre deux contrats au rollover).
 *  bars.status(root) (v1.152.0) = ce que TopstepX a servi pour chaque contrat demandé : [{ c: "ESZ26", sym, ok, why, at }] (panneau Détails).
 *  bars.chart(token, root, res, from, to, countback) (v1.168.0) = la série du graphique de TopstepX : chartapi /History/v2 sur le produit (/NQ), comme leur
 *  graphique (SessionId=extended, Live=false, relevé dans leur page le 15/12/2026) : une seule série, leur bascule au rollover ; l'ancien /History sur /NQ
 *  mêle les deux contrats bougie par bougie. Refusée : erreur (v1.169.0 : jamais d'autre source à la place).
 *  bars.chartStatus(root) = { ok, why, at } de la dernière demande. */
function createFetcher({ fetchFn, list = async () => null, now = () => Math.floor(Date.now() / 1000), log = () => {}, cache = null }) {
  const bad = new Map(), good = new Set(), why = new Map(), stat = new Map(); // contrat refusé (jusqu'à quand, ms) / déjà servi / raison du dernier refus / état par racine
  const note = (root, s, ok) => { let m = stat.get(root); if (!m) stat.set(root, (m = new Map())); m.set(s.contract, { sym: s.sym, ok, why: ok ? null : why.get(s.sym) || "refusé", at: Date.now() }); };
  async function hist(token, sym, res, a, b, cnt) {
    const u = `https://chartapi.topstepx.com/History?Symbol=${encodeURIComponent(sym)}&Resolution=${encodeURIComponent(res)}&Countback=${cnt}&From=${a}&To=${b}`;
    const r = await fetchFn(u, { headers: { Authorization: "Bearer " + token, Accept: "application/json" } });
    if (r.status === 401 || r.status === 403) { const e = new Error("login"); e.code = "login"; throw e; }
    if (!r.ok) { const e = new Error("HTTP " + r.status); e.code = "http"; throw e; }
    return udfBars(await r.json(), sym.startsWith("CON."), /T$/.test(res)).filter((x) => x[0] >= a && x[0] < b + 1); // < b + 1 : toute la seconde b (heures précises des ticks)
  }
  async function hist2(token, root, res, a, b, cnt) { // v1.168.0
    const u = `https://chartapi.topstepx.com/History/v2?Symbol=${encodeURIComponent("/" + root)}&Resolution=${encodeURIComponent(res)}&Countback=${cnt}&From=${a}&To=${b}&SessionId=extended&Live=false`;
    const r = await fetchFn(u, { headers: { Authorization: "Bearer " + token, Accept: "application/json" } });
    if (r.status === 401 || r.status === 403) { const e = new Error("login"); e.code = "login"; throw e; }
    if (!r.ok) { const e = new Error("HTTP " + r.status); e.code = "http"; throw e; }
    return v2Bars(await r.json(), res).filter((x) => x[0] >= a && x[0] < b + 1);
  }
  const cstat = new Map();
  // v1.169.0 : rien d'autre que cette série : plus de repli contrat par contrat (deux séries mêlées sur un même graphique) ; refusée = erreur, relue au passage suivant
  async function chart(token, root, res, from, to, countback) {
    const R = String(root || "").toUpperCase(), n = Math.max(1, countback | 0);
    if (!RX_ROOT.test(R)) { const e = new Error("symbole inconnu"); e.code = "bad"; throw e; }
    try { const get = (a, b, cnt) => hist2(token, R, res, a, b, cnt == null ? Math.min(25000, n) : cnt); // v1.171.0 : bougies terminées gardées sur le PC (barcache.js)
      const B = cache ? await cache.get(R, res, from, to, get) : await get(from, to, null); cstat.set(R, { ok: true, why: null, at: Date.now() }); return B.slice(-n); }
    catch (e) { cstat.set(R, { ok: false, why: e.message, at: Date.now() }); if (e.code !== "login") log(`/${R} : série du graphique (History v2) refusée (${e.message})`); throw e; }
  }
  async function bars(token, root, res, from, to, countback, force) {
    let info = null; try { info = await list(token); } catch (e) { info = null; }
    if (force) { // v1.152.0 : contrat imposé, pas de repli sur le produit en continu
      const R = String(root || "").toUpperCase(), code = (info && info.codes && info.codes[R]) || PX[R];
      if (!code || !/^[FGHJKMNQUVXZ]\d{2}$/.test(force)) { const e = new Error("contrat inconnu"); e.code = "bad"; throw e; }
      const n = Math.max(1, countback | 0); return (await hist(token, `CON.F.US.${code}.${force}`, res, from, to, Math.min(25000, n))).slice(-n);
    }
    const segs = plan(root, from, to, now(), info || {}), out = [], sec = resSec(res), R0 = String(root || "").toUpperCase();
    // v1.165.0 : produit en continu à la place d'un contrat d'indice : près du début du contrat, l'autre série est l'ancien contrat (plus bas) -> « hi » ; près de sa fin, le suivant (plus haut) -> « lo »
    const want = (s) => { if (!s.contract || CAL[R0] !== "idx") return null; const c = contractAt(CAL[R0], s.from, ovOf(R0, info || {}, now())); if (!c) return null; const m = (s.from + s.to) / 2; return m - c.start < c.end - m ? "hi" : "lo"; };
    let left = Math.max(1, countback | 0);
    for (let i = segs.length - 1; i >= 0 && left > 0; i--) { // du plus récent au plus ancien, jusqu'au nombre demandé
      const s = segs[i], cnt = Math.min(25000, left, sec > 0 ? Math.ceil((s.to - s.from) / sec) + 5 : Infinity); // ticks (sec = 0) : nombre demandé tel quel
      let got = null;
      if (s.contract && !(bad.get(s.sym) > Date.now())) {
        try { got = await hist(token, s.sym, res, s.from, s.to, cnt); }
        catch (e) { if (e.code === "login") throw e; bad.set(s.sym, Date.now() + 10 * 60e3); why.set(s.sym, e.message); log(`contrat ${s.sym} refusé (${e.message}) : produit en continu`); got = null; }
        if (got && !got.length && !good.has(s.sym)) got = null; // jamais servi : on vérifie avec le produit en continu
        if (got && got.length) { good.add(s.sym); why.delete(s.sym); }
      }
      if (!got) {
        let c;
        if (s.contract && sec > 0 && s.to - s.from < 4 * 3600) { // v1.160.0 : petite demande (direct) : 4 h de contexte pour reconnaître les deux contrats
          const a0 = s.to - 4 * 3600; c = deMix(await hist(token, "/" + root, res, a0, s.to, Math.min(25000, Math.ceil(4 * 3600 / sec) + 5)), { want: want(s) }).filter((x) => x[0] >= s.from);
        } else c = await hist(token, "/" + root, res, s.from, s.to, cnt);
        if (s.contract) c = deMix(c, { want: want(s) }); // v1.160.0 : produit en continu à la place d'un contrat = parfois deux contrats mêlés
        if (s.contract && c.length && !good.has(s.sym) && !bad.has(s.sym)) { bad.set(s.sym, Date.now() + 10 * 60e3); why.set(s.sym, "aucune bougie pour ce contrat"); log(`contrat ${s.sym} sans bougies : produit en continu`); }
        if (s.contract && (c.length || bad.has(s.sym))) note(root, s, false);
        got = c;
      } else if (s.contract) note(root, s, true);
      const g = got.slice(-left); out.unshift(g); left -= g.length;
    }
    return [].concat(...out);
  }
  bars.status = (root) => [...(stat.get(String(root || "").toUpperCase()) || new Map()).entries()].map(([c, v]) => ({ c, ...v }));
  bars.chart = chart; bars.chartStatus = (root) => cstat.get(String(root || "").toUpperCase()) || null;
  return bars;
}
/** Liste des contrats de TopstepX gardée en cache : relue au plus toutes les `ttlOk` ms (`ttlBad` après un échec).
 *  Une lecture lente ne bloque jamais les bougies : on attend au plus `waitMs`, puis on continue sans la liste (table + calendrier) ;
 *  la réponse, arrivée plus tard, sert aux demandes suivantes. Demande coupée après `timeoutMs`.
 *  v1.157.0 : relue aussi dès qu'une séance a ouvert depuis la dernière lecture (TopstepX bascule pendant la pause de 17:00) ; data.track = trackActive,
 *  gardé par `store` ({ get, set }, fichier de userData) d'un lancement à l'autre. */
function createListCache({ fetchFn, url = "https://userapi.topstepx.com/UserContract/all", ttlOk = 2 * 3600e3, ttlBad = 600e3, waitMs = 4000, timeoutMs = 15000, clock = () => Date.now(), store = null }) {
  let at = -Infinity, data = null, pending = null;
  return function list(token) {
    const due = clock() - at >= (data ? ttlOk : ttlBad) || (data && lastOpen(Math.floor(clock() / 1000)) * 1000 > at);
    if (due && !pending) {
      at = clock();
      const ac = typeof AbortController === "function" ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), timeoutMs) : null;
      pending = Promise.resolve().then(() => fetchFn(url, Object.assign({ headers: { Authorization: "Bearer " + token, Accept: "application/json" } }, ac ? { signal: ac.signal } : {})))
        .then(async (r) => { if (r && r.ok) { const d = parseList(await r.json()); if (Object.keys(d.codes).length) {
          let prev = data && data.track; if (!prev && store) { try { prev = store.get(); } catch (e) { prev = null; } }
          d.track = trackActive(prev, d, Math.floor(clock() / 1000)); data = d; if (store) { try { store.set(d.track); } catch (e) { /* fichier en lecture seule : suivi en mémoire */ } } } } })
        .catch(() => { /* liste indisponible : table et calendrier */ })
        .finally(() => { if (tm) clearTimeout(tm); pending = null; });
    }
    if (!pending) return Promise.resolve(data);
    return Promise.race([pending.then(() => data), new Promise((res) => setTimeout(() => res(data), waitMs))]);
  };
}
/** durée d'une résolution TradingView (1S, 5, 60, 1D, 1W, 1M…) en secondes ; v1.151.0 : ticks (100T…) = 0 (pas de durée fixe : le nombre demandé n'est pas borné par la durée de la fenêtre) */
function resSec(r) { const m = /^(\d*)([SDWMT]?)$/.exec(String(r)); if (!m) return 60; const n = +(m[1] || 1); return m[2] === "T" ? 0 : m[2] === "S" ? n : m[2] === "D" ? n * DAY : m[2] === "W" ? n * 7 * DAY : m[2] === "M" ? n * 30 * DAY : n * 60; }

module.exports = { v2Bars, cmeOpen, deMix, MCODE, PX, CAL, RX_CID, nyUtc, rollDay, rollTime, contractAt, exitOf, calQ, qCode, qOfCode, lastOpen, nextOpen, trackActive, ovOf, rootOf, parseList, plan, udfBars, createFetcher, createListCache, resSec, YEAR_BACK, RECENT };
