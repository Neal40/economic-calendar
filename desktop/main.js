const { app, BrowserWindow, shell, ipcMain, session, net, safeStorage, Notification, dialog } = require("electron");
// v1.94 : Windows / Linux — la barre de menus (File / Edit / View / Window) ne s'affiche plus avec Alt. Le menu reste chargé (raccourcis Ctrl+C / V…).
// v1.94.4 : plus aucun menu sur Windows / Linux (removeMenu) : Alt+lettre arrive toujours à la page (Alt+R recentrer…) ; copier / coller restent gérés par Chromium, F12 = outils de développement
if (process.platform !== "darwin") app.on("browser-window-created", (_e, w) => { try { w.removeMenu(); w.webContents.on("before-input-event", (ev, inp) => { if (inp.type === "keyDown" && (inp.key === "F12" || (inp.control && inp.shift && /^i$/i.test(inp.key)))) { w.webContents.toggleDevTools(); ev.preventDefault(); } }); } catch (err) { /* ignore */ } });
const marketdata = require("./marketdata");
const databento = require("./databento"); // v1.127 : historique m1 NQ / ES depuis 2010 (CME, Databento)
const copierLib = require("./copier");
const path = require("path");
const fs = require("fs");
const topstepx = require("./topstepx");
const contracts = require("./contracts"); // v1.150.0 : bougies TopstepX contrat par contrat (plus de bougies de deux contrats mêlées au rollover)
const notion = require("./notion");
const SHOT = require("./shot");
const backup = require("./backup");
const propsync = require("./propsync");
const fjnews = require("./fjnews"); // v1.178.0 : alertes des news rouges FinancialJuice
const marche = require("./marche");
const ffcal = require("./ffcal"); // v1.136.0 : news Forex Factory du Calendrier Économique
const SAFE = require("./safefs"); // v1.183.12 : écriture sûre des petits fichiers (temporaire puis renommage)
const NAV = require("./navguard"); // v1.183.12 : liens externes (http / https / mailto seulement) et fenêtre qui ne quitte jamais l'app
const JSONDB = require("./jsondb"); // v1.185.1 : journal-db.json (copie de secours jamais écrasée par un fichier abîmé)
const tradingview = require("./tradingview"); // v1.109 : bougies TradingView (contrats continus, SET / B-ADJ) via vendor/tradingview
const updater = require("./updater");
app.setPath("userData", backup.migrate(path.join(app.getPath("appData"), "Economic Calendar"), path.join(app.getPath("appData"), "Inner Circle Trader")));
const ICT = () => path.join(app.getPath("desktop"), "Inner Circle Trader"); // dossier de travail : data/ + backups/
/* v1.116.8 → v1.121.3 : barre des tâches Windows (détails dans desktop/taskbar.js). L'exe portable se décompresse dans %TEMP% et s'y lance :
   Windows rangeait la fenêtre sous une icône à part. Même AppUserModelID pour le processus et toutes les fenêtres ; au lancement, taskbar.setup()
   copie l'icône .ico hors de app.asar, écrit le raccourci « Terminal ICT » du menu Démarrer avec cet identifiant et rattache les icônes déjà épinglées. */
const taskbar = require("./taskbar");
const TASKBAR_ID = taskbar.ID, TASKBAR_NAME = taskbar.NAME;
const WIN_ICON = process.platform === "win32" && fs.existsSync(path.join(__dirname, "build", "icon.ico")) ? path.join(__dirname, "build", "icon.ico") : path.join(__dirname, "app", "icon.png");
let taskbarIco = "";
if (process.platform === "win32") {
  try { app.setAppUserModelId(TASKBAR_ID); } catch (e) { /* ignore */ }
  app.whenReady().then(() => { try { taskbarIco = taskbar.setup({ exe: process.env.PORTABLE_EXECUTABLE_FILE, icoSrc: path.join(__dirname, "build", "icon.ico"), userData: app.getPath("userData"), appData: app.getPath("appData"), shell, fs }).ico || ""; } catch (e) { /* ignore */ } });
  app.on("browser-window-created", (_e, w) => { try { const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    w.setAppDetails({ appId: TASKBAR_ID, appIconPath: taskbarIco || exe, appIconIndex: 0, relaunchCommand: '"' + exe + '"', relaunchDisplayName: TASKBAR_NAME }); } catch (err) { /* ignore */ } });
}
/* v1.98 macOS : une fois les secrets passés à la clé du trousseau (desktop/secret.js, repère secrets-v2.ok), Chromium utilise un trousseau factice
   (use-mock-keychain) : plus de fenêtre « Inner Circle Trader Safe Storage » au lancement, même après une mise à jour (signature ad-hoc qui change). */
const MACKEY_OK = () => path.join(app.getPath("userData"), "secrets-v2.ok");
if (process.platform === "darwin") { try { if (fs.existsSync(MACKEY_OK())) app.commandLine.appendSwitch("use-mock-keychain"); } catch (e) { /* ignore */ } }
/* v1.112 : réglage « Accélération graphique » (Profil › Application) : sur certains écrans 4K / externes, le rendu GPU de Chromium fait clignoter la fenêtre.
   Coupé = rendu logiciel, lu ici avant le démarrage (le changement demande un redémarrage). Fichier userData/gpu.json = { off: true|false } */
const GPU_CFG = () => path.join(app.getPath("userData"), "gpu.json");
const gpuOff = () => { try { return !!JSON.parse(fs.readFileSync(GPU_CFG(), "utf8")).off; } catch (e) { return false; } };
if (gpuOff()) { try { app.disableHardwareAcceleration(); } catch (e) { /* ignore */ } }
/* v1.116.6 : macOS + écran 4K : plus de mémoire graphique pour les tuiles de Chromium (sinon des morceaux de l'interface sautent puis reviennent) */
else if (process.platform === "darwin") { try { app.commandLine.appendSwitch("force-gpu-mem-available-mb", "1536"); } catch (e) { /* ignore */ } }
/* v1.140.0 : pare-feu Windows. Aucune page de l'app n'a besoin de WebRTC en UDP direct. Sans ce réglage, une page chargée en arrière-plan
   (Forex Factory, ses pubs, la vérification Cloudflare…) ouvre un port UDP et Windows demande « Autoriser inner circle trader.exe sur les réseaux
   publics et privés ? », à chaque lancement avec l'exe portable (il démarre depuis un nouveau dossier de %TEMP%). Les données, elles, sortent sans ce port. */
app.on("web-contents-created", (_e, wc) => { try { wc.setWebRTCIPHandlingPolicy("disable_non_proxied_udp"); } catch (e) { /* ignore */ } });
/* v1.180.0 : même réglage pour tout Chromium dès le lancement (pages créées avant ce handler, iframes, fenêtres ouvertes par un site). Et l'exe portable
   se lance maintenant toujours depuis le même dossier (%TEMP%\InnerCircleTrader, package.json › portable.unpackDirName ; avant : un nouveau dossier à chaque
   version) : Windows retient la réponse à sa fenêtre du pare-feu, qui ne revient plus après les mises à jour. L'app n'a besoin d'aucune connexion entrante. */
try { app.commandLine.appendSwitch("force-webrtc-ip-handling-policy", "disable_non_proxied_udp"); } catch (e) { /* ignore */ }

const PART = "persist:topstepx";              // TopstepX login session (kept between launches)
const DB = () => path.join(app.getPath("userData"), "journal-db.json");
let win = null, loginWin = null, syncing = null;

/* ---------- local database (comptes + trades) ---------- */
const JDB = JSONDB.create(() => DB()); // v1.185.1 : fichier abîmé = copie de secours relue ; écriture d'un bloc
function readDb() { return JDB.read(() => ({ comptes: [], trades: [], syncedAt: null })); }
/* comptes.json / trades.json (format de l'export du dashboard TopstepX) : lus et fusionnés dans la base, puis réécrits à chaque synchro.
   Dossier : Bureau\Inner Circle Trader\data (hors du dépôt git, couvert par les sauvegardes quotidiennes). */
const JDIR = () => path.join(ICT(), "data");
function readFiles() {
  const rd = (k) => { try { const v = JSON.parse(fs.readFileSync(path.join(JDIR(), k + ".json"), "utf8")); const a = Array.isArray(v) ? v : v && (v[k] || v.rows || v.data || v.results); return Array.isArray(a) ? a.filter((r) => r && r["ID TopstepX"] != null) : []; } catch (e) { return []; } };
  return { comptes: rd("comptes"), trades: rd("trades").filter((t) => t.ID != null) };
}
function exportFiles(d) {
  try { const dir = JDIR(); fs.mkdirSync(dir, { recursive: true });
    for (const k of ["comptes", "trades"]) { const f = path.join(dir, k + ".json"); fs.writeFileSync(f + ".tmp", JSON.stringify(d[k] || [], null, 2)); fs.renameSync(f + ".tmp", f); } } catch (e) { console.error("export comptes/trades", e.message); }
}
// base locale + fichiers : rien de ce qui est dans l'un ou l'autre n'est perdu (la base est prioritaire sur les fichiers)
function loadDb() { const db = readDb(), m = topstepx.mergeDb(readFiles(), { comptes: [], trades: [], ...db });
  if (m.comptes.length > (db.comptes || []).length || m.trades.length > (db.trades || []).length) { writeDb(m); exportFiles(m); } return m; }
function writeDb(d) { JDB.write(d); }

/* ---------- TopstepX session token ---------- */
function tsxWindow(show) {
  if (loginWin && !loginWin.isDestroyed()) { if (show) loginWin.show(); return loginWin; }
  try { topstepx.noLive(session.fromPartition(PART)); } catch (e) { logErr({ kind: "principal", msg: "TopstepX, direct de la page cachée : " + (e.message || e) }); } // v1.207.0 : avant de charger la page (elle prenait le direct au navigateur)
  loginWin = new BrowserWindow({ width: 1100, height: 800, show, title: "Connexion TopstepX", autoHideMenuBar: true, parent: process.platform === "darwin" ? undefined : win || undefined, // Mac : une fenêtre enfant est toujours affichée avec sa fenêtre parente (fenêtre noire en trop)
    webPreferences: { partition: PART, contextIsolation: true, sandbox: true } });
  loginWin.on("close", (e) => { if (!app.isQuitting) { e.preventDefault(); loginWin.hide(); } });
  // TopstepX se connecte maintenant via login.topstep.com (même identifiant que le dashboard Topstep) : garder le titre « Connexion TopstepX »
  loginWin.on("page-title-updated", (e) => e.preventDefault());
  // après la connexion, toujours revenir sur TopstepX (jamais rester sur le dashboard Topstep, où l'app ne trouve pas la session TopstepX)
  loginWin.webContents.on("did-navigate", (e, u) => { if (tsxLeftToTopstep(u)) loginWin.loadURL("https://www.topstepx.com/trade"); });
  loginWin.loadURL("https://www.topstepx.com/trade");
  return loginWin;
}
/* page Topstep hors connexion (dashboard.topstep.com, www.topstep.com…) : pas TopstepX -> on renvoie sur topstepx.com */
function tsxLeftToTopstep(u) { try { const h = new URL(u).hostname; const pth = new URL(u).pathname; return /(^|\.)topstep\.com$/i.test(h) && !/^login\./i.test(h) && !/forgot|reset|register|verify/i.test(pth); } catch (e) { return false; } }
let tsxLoginClosed = false; // fenêtre de connexion fermée par l'utilisateur pendant l'attente
async function readToken(w) {
  try { await new Promise((ok) => (w.webContents.isLoading() ? w.webContents.once("did-stop-loading", ok) : ok())); } catch (e) {}
  try { return await w.webContents.executeJavaScript('localStorage.getItem("token")', true); } catch (e) { return null; }
}
/* Secrets (desktop/secret.js) : safeStorage sur Windows ; sur macOS clé AES du trousseau lisible sans fenêtre (plus de mot de passe demandé à chaque lancement / mise à jour) */
const SECRET = require("./secret").make({ safeStorage, run: (args) => require("child_process").execFileSync("/usr/bin/security", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 10000 }) });
function secRead(file) { const b = fs.readFileSync(file), r = SECRET.open(b); if (r.old) { try { SAFE.writeAtomic(file, SECRET.seal(r.s)); } catch (e) { /* ignore */ } } return r.s; }
function secWrite(file, s) { SAFE.writeAtomic(file, SECRET.seal(s)); } // v1.183.12 : une coupure pendant l'écriture garde l'ancienne clé entière
/* Jeton TopstepX envoyé depuis Chrome (favori « Synchro App & TopstepX » sur topstepx.com) : chiffré avec safeStorage, jamais loggué ni renvoyé au renderer */
const TSXFILE = () => path.join(app.getPath("userData"), "tsx-token.bin");
function getChromeToken() { try { return secRead(TSXFILE()); } catch (e) { return null; } }
function setChromeToken(t) { try { if (!t) { fs.rmSync(TSXFILE(), { force: true }); return; } secWrite(TSXFILE(), t); } catch (e) { /* ignore */ } }
async function getToken(interactive) {
  const ct = getChromeToken(); if (ct) return ct;
  let w = tsxWindow(false), t = await readToken(w);
  if (t || !interactive) return t;
  tsxLoginClosed = false; w.show(); w.focus();             // user signs in to TopstepX in this window
  const until = Date.now() + 10 * 60 * 1000;
  while (Date.now() < until && !w.isDestroyed()) {
    await new Promise((r) => setTimeout(r, 1500));
    if (!w.isVisible()) { tsxLoginClosed = true; return null; } // fenêtre fermée : on arrête d'attendre, le bouton « Synchro TopstepX » la rouvre
    t = await readToken(w);
    if (t && !/\/login/i.test(w.webContents.getURL())) { w.hide(); return t; }
  }
  return null;
}
const sfetch = (url, opts) => session.fromPartition(PART).fetch(url, opts);
/** v1.185.1 : demande de bougies coupée au bout de 30 s (après une mise en veille, une demande restée sans réponse pouvait figer le direct d'un graphique) */
const withTimeout = (opts, ms) => { const t = AbortSignal.timeout(ms), s = opts && opts.signal; return Object.assign({}, opts, { signal: s ? AbortSignal.any([s, t]) : t }); };
const tfetch = (url, opts) => sfetch(url, withTimeout(opts, 30000));
/* v1.150.0 : contrats de TopstepX (liste de la plateforme : code du produit dans l'identifiant du contrat, contrat actif),
   relue au plus toutes les 2 h et à chaque nouvelle séance (10 min après un échec : on garde alors la table et le calendrier de contracts.js).
   v1.157.0 : suivi du contrat actif (bascule réelle de TopstepX) gardé dans userData/tsx-contracts.json d'un lancement à l'autre */
const tsxActFile = () => path.join(app.getPath("userData"), "tsx-contracts.json");
const tsxActStore = {
  get: () => { try { return JSON.parse(fs.readFileSync(tsxActFile(), "utf8")); } catch (e) { return null; } },
  set: (o) => { const f = tsxActFile(); fs.writeFileSync(f + ".tmp", JSON.stringify(o)); fs.renameSync(f + ".tmp", f); },
};
const tsxContractList = contracts.createListCache({ fetchFn: sfetch, store: tsxActStore }); // jamais plus de 4 s d'attente pour les bougies
// v1.171.0 : bougies terminées de TopstepX gardées sur le PC (userData\tsx-cache, 150 Mo au plus) : seules la fin et les périodes jamais lues sont redemandées
const barCache = require("./barcache").create({ dir: path.join(app.getPath("userData"), "tsx-cache"), log: (m) => console.log("[cache bougies] " + m) });
const tsxBars = contracts.createFetcher({ fetchFn: tfetch, list: tsxContractList, log: (m) => console.log("[contrats] " + m), cache: barCache });

async function doSync(interactive) {
  if (syncing) return syncing;
  syncing = (async () => {
    try {
      let token = await getToken(interactive);
      if (!token) return { ok: false, reason: "login", closed: interactive && tsxLoginClosed, db: readDb() };
      let data;
      const old = loadDb(), known = [...(old.comptes || []).map((c) => ({ id: c["ID TopstepX"], compte: c })), ...readExtra().map((id) => ({ id }))];
      try { data = await topstepx.sync(token, sfetch, known); }
      catch (e) {
        if (e.code !== "AUTH") throw e;
        setChromeToken(null);
        const w = tsxWindow(false); await w.webContents.executeJavaScript('localStorage.removeItem("token")', true).catch(() => {});
        if (!interactive) return { ok: false, reason: "login", db: readDb() };
        w.loadURL("https://www.topstepx.com/login"); token = await getToken(true);
        if (!token) return { ok: false, reason: "login", closed: tsxLoginClosed, db: readDb() };
        data = await topstepx.sync(token, sfetch, known);
      }
      delete data.keepIds;
      if (!data.comptes.length && (old.comptes || []).length) throw new Error("TopstepX n'a renvoyé aucun compte — base locale conservée");
      data = topstepx.mergeDb(old, data); // la synchro ajoute / met à jour, elle ne supprime jamais rien
      try { await topstepx.excursions(token, sfetch, data.trades, { chart: tsxBars.chart }); } catch (e) { /* bougies 1 s indisponibles : réessai à la prochaine synchro */ } // plus haut / plus bas pendant chaque trade (MAE / MFE) ; v1.185.7 : série du graphique de TopstepX d'abord
      writeDb(data); exportFiles(data);
      return { ok: true, db: data };
    } catch (e) { return { ok: false, reason: String(e.message || e), db: readDb() }; }
    finally { syncing = null; }
  })();
  return syncing;
}

ipcMain.handle("journal:get", () => loadDb());
ipcMain.handle("tsx:bars", async (e, sym, from, to, res) => { try { const t = await getToken(false); if (!t) return { ok: false, reason: "login" };
  const m = /^\/([A-Z0-9]{1,6})$/.exec(String(sym || "")), r = res === "1S" ? "1S" : "1";
  if (m) { const a = Math.floor(+from) || 0, b = Math.floor(+to) || a, cnt = Math.min(25000, Math.ceil((b - a) / (r === "1S" ? 1 : 60)) + 5); // v1.150.0 : contrat par contrat
    return { ok: true, data: (await tsxBars(t, m[1], r, a - (r === "1S" ? 1 : 60), b, cnt)).map((x) => ({ t: x[0], h: x[2], l: x[3] })) }; }
  return { ok: true, data: await topstepx.bars(t, sfetch, sym, from, to, r) }; } catch (err) { return { ok: false, reason: err.code === "login" ? "login" : String(err.message || err) }; } });
/* ids of accounts to recover by hand (accounts that vanished from TopstepX before being synced) */
const XFILE = () => path.join(app.getPath("userData"), "tsx-extra-ids.json");
function readExtra() { try { return JSON.parse(fs.readFileSync(XFILE(), "utf8")) || []; } catch (e) { return []; } }
ipcMain.handle("journal:addIds", async (e, ids) => {
  const L = new Set(readExtra().map(String)); (ids || []).map((x) => String(x).replace(/\D/g, "")).filter((x) => x.length >= 5).forEach((x) => L.add(x));
  SAFE.writeAtomic(XFILE(), JSON.stringify([...L])); return doSync(true);
});
ipcMain.handle("journal:sync", (e, interactive) => doSync(!!interactive));
/* import manuel de comptes.json / trades.json : fusionné dans la base locale (rien d'existant n'est remplacé ni supprimé) */
ipcMain.handle("journal:import", async (e, kind, rows) => {
  if (!["comptes", "trades"].includes(kind) || !Array.isArray(rows)) return { ok: false, reason: "format" };
  rows = rows.filter((r) => r && typeof r === "object" && r["ID TopstepX"] != null && (kind === "comptes" || r.ID != null));
  if (!rows.length) return { ok: false, reason: "aucune ligne avec « ID TopstepX »" + (kind === "trades" ? " et « ID »" : "") };
  if (syncing) await syncing.catch(() => {});
  const cur = loadDb(), before = { c: (cur.comptes || []).length, t: (cur.trades || []).length };
  const db = topstepx.mergeDb({ comptes: kind === "comptes" ? rows : [], trades: kind === "trades" ? rows : [] }, { syncedAt: cur.syncedAt || null, ...cur, comptes: cur.comptes || [], trades: cur.trades || [] });
  writeDb(db); exportFiles(db);
  return { ok: true, db, added: { comptes: db.comptes.length - before.c, trades: db.trades.length - before.t } };
});
ipcMain.handle("journal:logout", async () => {
  setChromeToken(null);
  await session.fromPartition(PART).clearStorageData();
  if (loginWin && !loginWin.isDestroyed()) loginWin.loadURL("https://www.topstepx.com/login");
  return true;
});

/* ---------- Coach IA du Profil (Skill IA) : API Claude, clé chiffrée avec safeStorage (jamais renvoyée au renderer) ---------- */
const AIFILE = () => path.join(app.getPath("userData"), "anthropic-key.bin"), AI_MODEL = "claude-sonnet-5-5";
const AI_SYSTEM = "Tu es un coach de performance pour un trader de futures (NQ / ES) en prop firm (Apex, Topstep, My Funded Futures). Tu analyses uniquement sa discipline, sa gestion du risque, sa constance et son process à partir des chiffres fournis. Tu ne donnes jamais de conseil d'investissement : pas de direction de marché, pas de niveau d'entrée, pas de trade à prendre. Tu t'appuies sur les chiffres du rapport, tu es direct et bienveillant, en français.";
function getAiKey() { try { return secRead(AIFILE()); } catch (e) { return null; } }
ipcMain.handle("ai:status", async () => ({ ok: !!getAiKey(), model: AI_MODEL }));
ipcMain.handle("ai:setKey", async (e, k) => { k = String(k || "").trim();
  if (!k) { try { fs.unlinkSync(AIFILE()); } catch (x) {} return { ok: false, reason: "removed" }; }
  if (!/^sk-ant-[\w-]{20,}$/.test(k)) return { ok: false, reason: "format" };
  secWrite(AIFILE(), k); return { ok: true }; });
ipcMain.handle("ai:ask", async (e, prompt) => { const k = getAiKey(); if (!k) return { ok: false, reason: "clé API manquante" };
  try {
    const r = await net.fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": k, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: AI_MODEL, max_tokens: 3000, system: AI_SYSTEM, messages: [{ role: "user", content: String(prompt || "").slice(0, 80000) }] }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, reason: r.status === 401 ? "clé API refusée" : (j.error && j.error.message) || "HTTP " + r.status };
    return { ok: true, text: (j.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n"), model: j.model };
  } catch (err) { return { ok: false, reason: String(err.message || err) }; } });

/* ---------- v1.146.0 : alertes sur le téléphone (Paramètres › Profil) — appli ntfy et / ou salon Discord (v1.179.0 : les deux à la fois) ----------
   Réglage chiffré (secret.js) dans push.bin = { ntfy: { topic, server }, discord: { url } } (ancien format { via, … } relu par push.norm) :
   le sujet / l'adresse ne repassent jamais au renderer (seulement les types et des aperçus masqués) ; l'envoi part d'ici (desktop/push.js). */
const PUSH = require("./push");
const PUSHFILE = () => path.join(app.getPath("userData"), "push.bin");
function getPush() { try { return PUSH.norm(JSON.parse(secRead(PUSHFILE()))); } catch (e) { return {}; } }
function putPush(o) { if (!o.ntfy && !o.discord) { try { fs.unlinkSync(PUSHFILE()); } catch (x) { /* déjà absent */ } return; } secWrite(PUSHFILE(), JSON.stringify(o)); }
ipcMain.handle("push:status", async () => PUSH.status(getPush()));
ipcMain.handle("push:set", async (e, c) => { c = c || {}; const o = getPush();
  if (!c.via) { putPush({}); return { ok: false, reason: "removed" }; } // tout oublier
  if (c.remove) { if (!PUSH.VIAS.includes(c.via)) return { ok: false, reason: "format" }; delete o[c.via]; putPush(o); return { ...PUSH.status(o), ok: true, removed: true }; } // une destination
  const v = PUSH.check(c); if (!v) return { ok: false, reason: "format" };
  o[v.via] = v.c; putPush(o); return { ...PUSH.status(o), ok: true }; }); // ajoute / remplace cette destination, garde l'autre
ipcMain.handle("push:send", async (e, m) => { const o = getPush(), L = PUSH.VIAS.filter((v) => o[v]); if (!L.length) return { ok: false, reason: "non configuré" };
  const res = await Promise.all(L.map(async (via) => { const q = PUSH.request(via, o[via], m || {});
    try { const r = await net.fetch(q.url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(q.body) }); return r.ok ? { via, ok: true } : { via, ok: false, reason: "HTTP " + r.status }; }
    catch (err) { return { via, ok: false, reason: String(err.message || err) }; } }));
  return PUSH.summary(res); });

/* ---------- Notion (Review) ---------- */
const NFILE = () => path.join(app.getPath("userData"), "notion-token.bin");
function getNotionToken() {
  try { return secRead(NFILE()); } catch (e) { return null; }
}
function setNotionToken(t) {
  if (!t) { try { fs.unlinkSync(NFILE()); } catch (e) {} return; }
  secWrite(NFILE(), t);
}
const nfetch = (url, opts) => net.fetch(url, opts);
const wrap = async (fn) => { const t = getNotionToken(); if (!t) return { ok: false, reason: "token" };
  try { return { ok: true, data: await fn(t) }; } catch (e) { return { ok: false, reason: e.status === 401 ? "token" : e.status === 404 ? "access" : e.status === 403 ? "write" : String(e.message || e) }; } };
ipcMain.handle("notion:status", async () => { const t = getNotionToken(); if (!t) return { ok: false, reason: "token" }; try { return await notion.check(t, nfetch); } catch (e) { return { ok: false, reason: e.status === 401 ? "token" : String(e.message || e) }; } });
ipcMain.handle("notion:setToken", async (e, t) => { t = String(t || "").trim(); if (!t) { setNotionToken(null); return { ok: false, reason: "token" }; }
  try { const r = await notion.check(t, nfetch); setNotionToken(t); return r; } catch (err) { return { ok: false, reason: err.status === 401 ? "token" : String(err.message || err) }; } });
ipcMain.handle("notion:access", (e, items) => wrap((t) => notion.access(t, nfetch, Array.isArray(items) ? items : [])));
ipcMain.handle("notion:db", (e, id) => wrap((t) => notion.queryDatabase(t, nfetch, id)));
ipcMain.handle("notion:changed", (e, items, since) => wrap((t) => notion.changedSince(t, nfetch, items, since)));
ipcMain.handle("notion:blocks", (e, id) => wrap((t) => notion.pageBlocks(t, nfetch, id)));
ipcMain.handle("notion:create", (e, db, props, tpl) => wrap((t) => notion.createPage(t, nfetch, db, props, tpl)));
ipcMain.handle("notion:update", (e, db, id, props) => wrap((t) => notion.updatePage(t, nfetch, db, id, props)));
ipcMain.handle("notion:writeMany", (e, db, items) => wrap((t) => notion.writeMany(t, nfetch, db, items)));
ipcMain.handle("notion:archive", (e, id) => wrap((t) => notion.archivePage(t, nfetch, id)));
ipcMain.handle("notion:append", (e, parent, items) => wrap((t) => notion.appendBlocks(t, nfetch, parent, items)));
ipcMain.handle("notion:caption", (e, id, c) => wrap((t) => notion.setCaption(t, nfetch, id, c)));
ipcMain.handle("notion:delblock", (e, id) => wrap((t) => notion.deleteBlock(t, nfetch, id)));
/* v1.199.0 : screens de Statistiques pour les fiches « Comptes tradés par jour » : page de l'app dans une fenêtre cachée et isolée (shot.js), images envoyées dans la fiche Notion */
let shotStore = null; const shots = () => (shotStore = shotStore || SHOT.create({ BrowserWindow, session, file: path.join(__dirname, "app", "index.html") }));
ipcMain.handle("tsx:shotOpen", async (e, base) => { try { await shots().open(base); return { ok: true }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
ipcMain.handle("tsx:shotTo", (e, pageId, o) => { const id = String(pageId || "").replace(/-/g, ""); if (!/^[0-9a-f]{32}$/i.test(id) || !o) return { ok: false, reason: "id" };
  return wrap((t) => notion.pageShots(t, nfetch, id, "Screens", () => shots().take(o.day, o.acc), !!o.redo)); });
ipcMain.handle("tsx:shotClose", () => { shots().close(); return { ok: true }; });

/* ---------- News Forex Factory de la semaine (flux officiel, USD uniquement) : prévision / précédent pour le backtesteur ---------- */
ipcMain.handle("news:week", async () => {
  try { const r = await net.fetch("https://nfs.faireconomy.media/ff_calendar_thisweek.json"); if (!r.ok) return { ok: false, reason: "HTTP " + r.status }; return { ok: true, data: (await r.json()).filter((e) => e.country === "USD") }; }
  catch (e) { return { ok: false, reason: String(e.message || e) }; }
});

/* ---------- Calendrier Économique (v1.136.0) : news USD de Forex Factory, semaine en cours (export officiel) + semaines suivantes
   (pages du calendrier dans une fenêtre cachée « persist:forexfactory »), lecture seule ; même demande relue au plus toutes les 3 h ---------- */
let ffwCache = null;
/* v1.140.0 : Forex Factory (calendrier + Marché) lu comme un Chrome normal : sans « Electron/… » ni le nom de l'app dans l'identifiant du navigateur,
   et les bougies passent par la même session que les pages (mêmes cookies, dont celui de la vérification anti-robot de Cloudflare). */
const FFPART = "persist:forexfactory";
const chromeUA = (ua) => String(ua || "").replace(/\s?(Electron|Inner Circle Trader|economic-calendar)\/\S+/gi, "");
let ffSesReady = false;
function ffSes() { const s = session.fromPartition(FFPART); if (!ffSesReady) { ffSesReady = true; try { s.setUserAgent(chromeUA(app.userAgentFallback)); } catch (e) { /* ignore */ } } return s; }
const ffOpts = () => { ffSes(); return { partition: FFPART, userAgent: chromeUA(app.userAgentFallback) }; };
const fffetch = (url, opts) => ffSes().fetch(url, opts);
ipcMain.handle("ff:weeks", async (e, suns) => {
  const key = JSON.stringify(Array.isArray(suns) ? suns.slice(0, 4) : []);
  if (ffwCache && ffwCache.key === key && Date.now() - ffwCache.at < 3 * 3600e3) return ffwCache.r;
  try { const r = await ffcal.read(net.fetch, BrowserWindow, Array.isArray(suns) ? suns : [], ffOpts()); if (r.ok) ffwCache = { key, at: Date.now(), r }; return r; }
  catch (err) { return { ok: false, reason: String((err && err.message) || err) }; }
});

/* ---------- Marché (page forexfactory.com/market/<instrument>) : bougies via mds-api, reste de la page via fenêtre cachée ---------- */
const mcache = new Map(); // slug -> { at, r } : la page n'est relue qu'au plus toutes les 2 min
ipcMain.handle("marche:page", async (e, slug, force) => { slug = marche.slugOf(slug) || "eurusd"; const c = mcache.get(slug);
  if (!force && c && Date.now() - c.at < 120000) return c.r; const r = await marche.page(BrowserWindow, slug, ffOpts()); if (r.ok) mcache.set(slug, { at: Date.now(), r }); return r; });
ipcMain.handle("marche:bars", async (e, inst, interval, n, to) => { try { return { ok: true, data: await marche.bars(fffetch, inst, interval, n, to) }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
/* v1.140.0 : si Forex Factory demande une vérification anti-robot, l'utilisateur la passe lui-même dans une fenêtre visible (même session) */
let mverify = null;
ipcMain.handle("marche:verify", async () => { if (!mverify) mverify = marche.verify(BrowserWindow, Object.assign(ffOpts(), { parent: win })).finally(() => { mverify = null; mcache.clear(); }); return mverify; });

/* ---------- v1.109 : données TradingView (lecture seule, accès anonyme) : recherche, historique, direct ---------- */
const tvWrap = (fn) => async (e, o) => { try { return { ok: true, data: await fn(o) }; } catch (err) { return { ok: false, reason: String((err && err.message) || err) }; } };
ipcMain.handle("tvd:search", tvWrap((q) => tradingview.search(q)));
ipcMain.handle("tvd:candles", tvWrap((o) => tradingview.candles(o || {})));
ipcMain.handle("tvd:live", tvWrap((o) => tradingview.live(o || {})));
ipcMain.handle("tvd:status", tvWrap((s) => tradingview.status(s))); // v1.207.0 : délai annoncé par TradingView (badge « 10 min de délai »)
// compte TradingView facultatif (plus d'historique selon l'abonnement) : connexion dans une fenêtre tradingview.com de la session « persist:tradingview » ;
// l'app lit seulement les cookies sessionid / sessionid_sign de cette session pour les demandes de bougies (jamais renvoyés à la page ni loggués)
const TVU = "https://www.tradingview.com";
async function tvCreds() { try { const { session } = require("electron"), ck = session.fromPartition("persist:tradingview").cookies;
  const [a] = await ck.get({ url: TVU, name: "sessionid" }), [b] = await ck.get({ url: TVU, name: "sessionid_sign" }); return a && a.value ? { session: a.value, signature: (b && b.value) || "" } : null; } catch (e) { return null; } }
tradingview.setCreds(tvCreds);
ipcMain.handle("tvd:account", async () => ({ ok: true, data: { logged: !!(await tvCreds()) } }));
let tvLoginWin = null;
ipcMain.handle("tvd:login", async () => {
  if (tvLoginWin && !tvLoginWin.isDestroyed()) { tvLoginWin.focus(); return { ok: true, data: { logged: !!(await tvCreds()) } }; }
  return new Promise((res) => { const w = tvLoginWin = new BrowserWindow({ width: 980, height: 820, autoHideMenuBar: true, title: "Connexion TradingView", backgroundColor: "#131722", parent: win || undefined, webPreferences: { partition: "persist:tradingview", contextIsolation: true, sandbox: true, nodeIntegration: false } });
    const wc = w.webContents; wc.setUserAgent(wc.getUserAgent().replace(/\s?(Electron|Inner Circle Trader|economic-calendar)\/\S+/gi, ""));
    wc.setWindowOpenHandler(({ url }) => (tvOk(url) || TV_AUTH.test(tvHostOf(url)) ? { action: "allow", overrideBrowserWindowOptions: { width: 520, height: 720, autoHideMenuBar: true, webPreferences: tvPrefs() } } : { action: "deny" }));
    const t = setInterval(async () => { if (await tvCreds()) { clearInterval(t); setTimeout(() => { try { if (!w.isDestroyed()) w.close(); } catch (e) { /* */ } }, 1500); } }, 1500);
    w.on("closed", async () => { clearInterval(t); tvLoginWin = null; tradingview.stopAll(); res({ ok: true, data: { logged: !!(await tvCreds()) } }); });
    w.loadURL(TVU + "/accounts/signin/"); });
});
ipcMain.handle("tvd:logout", async () => { try { const { session } = require("electron"), ck = session.fromPartition("persist:tradingview").cookies; for (const n of ["sessionid", "sessionid_sign"]) await ck.remove(TVU, n).catch(() => {}); } catch (e) { /* */ } tradingview.stopAll(); return { ok: true, data: { logged: false } }; });
app.on("before-quit", () => { try { tradingview.stopAll(); } catch (e) { /* */ } });
app.whenReady().then(() => tradingview.preload());

/* ---------- Graphique (page façon TradingView) : bougies de tout contrat TopstepX (chartapi, résolution au choix) + vrai site tradingview.com intégré ---------- */
const GR_RES = /^(\d{1,4}[SDWM]?|\d{1,5}T)$/; // résolutions TradingView : 1S, 5S, 1, 5, 60, 240, 1D, 1W, 1M… ; v1.151.0 : ticks (100T, 500T, 1000T…)
ipcMain.handle("gr:bars", async (e, sym, res, from, to, countback, cc) => {
  try {
    sym = String(sym || "").toUpperCase(); res = String(res || "1"); cc = cc == null || cc === "" ? null : String(cc).toUpperCase();
    if (!/^[A-Z0-9]{1,6}$/.test(sym) || !GR_RES.test(res) || (cc && !/^[FGHJKMNQUVXZ]\d{2}$/.test(cc))) return { ok: false, reason: "paramètres invalides" };
    const t = await getToken(false); if (!t) return { ok: false, reason: "login" };
    const n = Math.max(1, Math.min(25000, Math.floor(+countback) || 500)), f = Math.max(0, Math.floor(+from) || 0), tt = Math.floor(+to) || Math.floor(Date.now() / 1000);
    // v1.150.0 : contrat par contrat (ESZ26, puis ESH27 après la bascule…) comme le graphique de TopstepX, produit en continu (/ES) en repli
    // v1.152.0 : cc = un contrat précis (écart entre deux contrats au rollover) ; src = ce que TopstepX a servi pour chaque contrat (panneau Détails)
    // v1.168.0 : sans contrat imposé = la série du graphique de TopstepX (History/v2 sur /NQ) : mêmes bougies que leur graphique, même bascule au rollover
    const data = cc ? await tsxBars(t, sym, res, f, tt, n, cc) : await tsxBars.chart(t, sym, res, f, tt, n); // v1.169.0 : rien d'autre, refusée = erreur
    return { ok: true, data, src: cc ? null : [{ c: "chart", sym: "/" + sym, ok: true, why: null, at: Date.now(), chart: true }] };
  } catch (err) { return { ok: false, reason: err.code === "login" ? "login" : String(err.message || err) }; }
});
// v1.157.0 : contrat actif de chaque produit chez TopstepX (sa bascule réelle au rollover) pour le libellé et les dessins de la page Graphique
// v1.171.0 : cache des bougies TopstepX (panneau Détails du graphique) : taille, vider
ipcMain.handle("gr:cache", async (e, op) => { try { if (op === "clear") { await barCache.clear(); return { ok: true }; } return { ok: true, ...(await barCache.stats()) }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
ipcMain.handle("gr:tsxact", async () => {
  try {
    const t = await getToken(false); if (!t) return { ok: false, reason: "login" };
    const d = await tsxContractList(t); return d && d.track ? { ok: true, track: d.track, at: Date.now() } : { ok: false, reason: "liste des contrats indisponible" };
  } catch (err) { return { ok: false, reason: String(err.message || err) }; }
});
// TradingView.com dans une vue de la fenêtre (session « persist:tradingview » : la connexion reste), placée par la page Graphique sur sa zone
let tvView = null, tvHost = null;
const TV_HOME = "https://www.tradingview.com/chart/";
const tvHostOf = (u) => { try { return new URL(u).hostname; } catch (e) { return ""; } };
const tvOk = (u) => /(^|\.)tradingview\.com$/i.test(tvHostOf(u));
const TV_AUTH = /(^|\.)(accounts\.google\.com|appleid\.apple\.com|facebook\.com|x\.com|twitter\.com|linkedin\.com|login\.yahoo\.com|login\.microsoftonline\.com|login\.live\.com)$/i;
const tvPrefs = () => ({ partition: "persist:tradingview", contextIsolation: true, sandbox: true, nodeIntegration: false });
function tvEnsure(sender) {
  const { WebContentsView } = require("electron");
  if (!tvView || tvView.webContents.isDestroyed()) {
    tvView = new WebContentsView({ webPreferences: tvPrefs() }); tvView.setBackgroundColor("#131722");
    const wc = tvView.webContents; wc.setUserAgent(wc.getUserAgent().replace(/\s?(Electron|Inner Circle Trader|economic-calendar)\/\S+/gi, ""));
    wc.setWindowOpenHandler(({ url }) => {
      if (tvOk(url)) { wc.loadURL(url); return { action: "deny" }; }
      if (TV_AUTH.test(tvHostOf(url))) return { action: "allow", overrideBrowserWindowOptions: { width: 520, height: 720, autoHideMenuBar: true, webPreferences: tvPrefs() } };
      if (/^https?:/i.test(url)) shell.openExternal(url); return { action: "deny" };
    });
    wc.on("will-navigate", (ev, url) => { if (!tvOk(url) && !TV_AUTH.test(tvHostOf(url))) { ev.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
    wc.loadURL(TV_HOME);
  }
  const w = BrowserWindow.fromWebContents(sender) || win; if (!w || w.isDestroyed()) return null;
  if (tvHost !== w) {
    try { if (tvHost && !tvHost.isDestroyed()) tvHost.contentView.removeChildView(tvView); } catch (e) { /* fenêtre fermée */ }
    w.contentView.addChildView(tvView); tvHost = w;
    w.webContents.on("did-start-loading", () => { try { if (tvView && tvHost === w) tvView.setVisible(false); } catch (e) { /* */ } });
    w.once("closed", () => { if (tvHost === w) tvHost = null; });
  }
  return tvView;
}
ipcMain.handle("tv:show", (e, r) => { try { const v = tvEnsure(e.sender); if (!v || !r) return false; const z = e.sender.getZoomFactor ? e.sender.getZoomFactor() : 1;
  v.setBounds({ x: Math.round(r.x * z), y: Math.round(r.y * z), width: Math.max(0, Math.round(r.w * z)), height: Math.max(0, Math.round(r.h * z)) }); v.setVisible(true); return true; } catch (err) { return false; } });
ipcMain.handle("tv:hide", () => { try { if (tvView && !tvView.webContents.isDestroyed()) tvView.setVisible(false); } catch (e) { /* */ } return true; });
ipcMain.handle("tv:nav", (e, what) => {
  try { if (!tvView || tvView.webContents.isDestroyed()) return false; const wc = tvView.webContents, h = wc.navigationHistory || wc;
    if (what === "back" && h.canGoBack()) h.goBack(); else if (what === "fwd" && h.canGoForward()) h.goForward(); else if (what === "reload") wc.reload(); else if (what === "home") wc.loadURL(TV_HOME);
    else if (what === "window") { const bw = new BrowserWindow({ width: 1440, height: 900, autoHideMenuBar: true, title: "TradingView", backgroundColor: "#131722", webPreferences: tvPrefs() }); bw.webContents.setUserAgent(wc.getUserAgent());
      bw.webContents.setWindowOpenHandler(({ url }) => { if (tvOk(url) || TV_AUTH.test(tvHostOf(url))) return { action: "allow", overrideBrowserWindowOptions: { autoHideMenuBar: true, webPreferences: tvPrefs() } }; if (/^https?:/i.test(url)) shell.openExternal(url); return { action: "deny" }; }); bw.loadURL(wc.getURL() || TV_HOME); }
    return true; } catch (err) { return false; }
});

/* ---------- app data (abonnements + factures) : app-data.json ---------- */
const STORE = () => path.join(app.getPath("userData"), "app-data.json");
ipcMain.handle("store:get", () => { let data = null; try { data = JSON.parse(fs.readFileSync(STORE(), "utf8")); } catch (e) { if (fs.existsSync(STORE())) return null; } return { data, path: STORE() }; }); // fichier illisible : null -> l'app ne le réécrit pas
ipcMain.handle("store:set", (e, d) => { try {
  // moins de factures ou d'abonnements qu'avant : copie horodatée de l'ancien fichier (rien ne se perd, même une suppression par erreur)
  try { const old = JSON.parse(fs.readFileSync(STORE(), "utf8")); const n = (x, k) => ((x && x[k]) || []).length;
    if (n(d, "bills") < n(old, "bills") || n(d, "subs") < n(old, "subs")) fs.copyFileSync(STORE(), STORE().replace(/\.json$/, "-" + new Date().toISOString().replace(/[:.]/g, "-") + ".json")); } catch (err) { /* pas encore de fichier */ } const tmp = STORE() + ".tmp"; fs.writeFileSync(tmp, JSON.stringify({ ...d, savedAt: new Date().toISOString() }, null, 1)); fs.renameSync(tmp, STORE()); return true; } catch (err) { return false; } });

/* ---------- main window ---------- */
/* ---------- Connexion TopstepX via Chrome : lien innercircletrader://tsx?token=… envoyé par le favori « Synchro App & TopstepX » ---------- */
const PROTO = "innercircletrader";
const LOCK = app.requestSingleInstanceLock(); // une seule app : le lien ouvert par Chrome arrive dans la fenêtre déjà ouverte
if (!LOCK) app.quit();
try { const exe = process.env.PORTABLE_EXECUTABLE_FILE; // exe portable Windows : enregistrer le vrai .exe, pas sa copie temporaire
  if (process.defaultApp) app.setAsDefaultProtocolClient(PROTO, process.execPath, [path.resolve(process.argv[1] || ".")]);
  else if (exe) app.setAsDefaultProtocolClient(PROTO, exe, []); else app.setAsDefaultProtocolClient(PROTO); } catch (e) { /* ignore */ }
let pendingUrl = null;
async function handleProtoUrl(u) {
  if (!app.isReady() || !win) { pendingUrl = u; return; }
  let url; try { url = new URL(u); } catch (e) { return; }
  if (url.protocol !== PROTO + ":" || url.hostname !== "tsx") return;
  const t = url.searchParams.get("token") || "";
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t) || t.length > 8000) { try { new Notification({ title: "Inner Circle Trader", body: "Lien TopstepX invalide : reclique sur le favori depuis topstepx.com." }).show(); } catch (e) { /* ignore */ } return; }
  setChromeToken(t);
  if (win.isMinimized()) win.restore(); win.focus();
  const r = await doSync(false);
  try { win.webContents.send("tsx:pushed", r); } catch (e) { /* fenêtre fermée */ }
}
app.on("open-url", (e, u) => { e.preventDefault(); handleProtoUrl(u); });            // Mac
app.on("second-instance", (e, argv) => { const u = argv.find((a) => String(a).startsWith(PROTO + "://")); if (u) handleProtoUrl(u); else if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); // Windows
ipcMain.handle("tsx:openChrome", async (e, what) => {
  const url = what === "help" ? "https://neal40.github.io/economic-calendar/tsx-chrome.html" : "https://www.topstepx.com/trade";
  const { spawn } = require("child_process");
  try {
    if (process.platform === "darwin") { spawn("open", ["-a", "Google Chrome", url], { detached: true, stdio: "ignore" }).on("error", () => shell.openExternal(url)).unref(); }
    else if (process.platform === "win32") { spawn("cmd.exe", ["/c", "start", "", "chrome", url], { detached: true, stdio: "ignore", windowsHide: true }).on("exit", (c) => { if (c) shell.openExternal(url); }).unref(); }
    else await shell.openExternal(url);
    return { ok: true };
  } catch (err) { await shell.openExternal(url); return { ok: true }; }
});
/* v1.190.0 : TopstepX / Tradovate dans leur propre fenêtre, avec le navigateur choisi */
const platCtx = () => ({ platform: process.platform, env: process.env, exists: (p) => { try { return fs.existsSync(p); } catch (e) { return false; } }, spawn: require("child_process").spawn, openExternal: (u) => shell.openExternal(u) });
ipcMain.handle("platform:browsers", () => require("./platforms").browsers(platCtx()).map(({ id, name, app: own }) => ({ id, name, app: own })));
ipcMain.handle("platform:open", async (e, site, browser) => { try { return await require("./platforms").open(String(site), String(browser), platCtx()); } catch (err) { return { ok: false, reason: String((err && err.message) || err) }; } });
/* Excalidraw : dessins dans Bureau\Inner Circle Trader\Excalidraw\ (un .excalidraw par tableau), exports dans Excalidraw\Exports\ */
const exd = () => require("./excalidraw").make(path.join(ICT(), "Excalidraw"));
const exdTry = (fn) => { try { return { ok: true, data: fn(exd()) }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } };
ipcMain.handle("excali:list", () => exdTry((x) => ({ dir: x.dir, list: x.list() })));
ipcMain.handle("excali:read", (e, n) => exdTry((x) => x.read(n)));
ipcMain.handle("excali:write", (e, n, json) => exdTry((x) => x.write(n, json)));
ipcMain.handle("excali:create", (e, n) => exdTry((x) => x.create(n)));
ipcMain.handle("excali:rename", (e, a, b) => exdTry((x) => x.rename(a, b)));
ipcMain.handle("excali:duplicate", (e, a, b) => exdTry((x) => x.duplicate(a, b)));
ipcMain.handle("excali:remove", (e, n) => exdTry((x) => x.remove(n)));
ipcMain.handle("excali:export", (e, n, ext, b64) => exdTry((x) => { const f = x.exportImage(n, ext, b64); shell.showItemInFolder(f); return f; }));
/* v1.209.0 : screens du « Plan du jour » dans Bureau\Inner Circle Trader\Plans du jour\ (un fichier par screen) */
const planTry = (fn) => { try { return { ok: true, data: fn(require("./plans").make(path.join(ICT(), "Plans du jour"))) }; } catch (err) { return { ok: false, reason: String((err && err.message) || err) }; } };
ipcMain.handle("plan:save", (e, n, bytes) => planTry((x) => x.save(n, bytes)));
ipcMain.handle("plan:read", (e, n) => planTry((x) => x.read(n)));
ipcMain.handle("plan:remove", (e, n) => planTry((x) => x.remove(n)));
/* v1.202.0 : page Excel (Bureau\Inner Circle Trader\Excel\Terminal ICT.xlsx) et earnings du Nasdaq (secours si api/earnings.json est vieux) */
const xl = () => require("./excel").make(path.join(ICT(), "Excel"));
ipcMain.handle("excel:info", () => xl().info());
ipcMain.handle("excel:write", (e, data) => xl().write(data));
ipcMain.handle("excel:open", async (e, dir) => { const x = xl(); fs.mkdirSync(x.dir, { recursive: true }); const err = await shell.openPath(!dir && x.info().at ? x.file : x.dir); return { ok: !err, reason: err || "" }; });
ipcMain.handle("earn:days", async (e, from) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(from))) return { ok: false }; const days = await require("./earnings").days((u, o) => net.fetch(u, o), from, 30); return { ok: Object.keys(days).length > 0, days }; });
ipcMain.handle("excali:openDir", () => { const x = exd(); fs.mkdirSync(x.dir, { recursive: true }); return shell.openPath(x.dir); });
// post X en brouillon dans Chrome (où l'utilisateur est connecté) : texte prérempli, image mise dans le presse-papiers puis collée dans le post (Ctrl+V envoyé à l'onglet X sous Windows)
ipcMain.handle("excali:openX", (e, text, b64) => {
  if (b64 && /^[A-Za-z0-9+/=]+$/.test(b64)) try { const { clipboard, nativeImage } = require("electron"); clipboard.writeImage(nativeImage.createFromBuffer(Buffer.from(b64, "base64"))); } catch (err) { /* ignore */ }
  const url = "https://x.com/intent/post?text=" + encodeURIComponent(String(text || "").slice(0, 2000));
  const { spawn } = require("child_process");
  try {
    if (process.platform === "darwin") spawn("open", ["-a", "Google Chrome", url], { detached: true, stdio: "ignore" }).on("error", () => shell.openExternal(url)).unref();
    else if (process.platform === "win32") {
      spawn("cmd.exe", ["/c", "start", "", "chrome", url], { detached: true, stdio: "ignore", windowsHide: true }).on("exit", (c) => { if (c) shell.openExternal(url); }).unref();
      if (b64) { const { CHROME_PASTE_PS, psEncoded } = require("./excalidraw"); spawn("powershell.exe", ["-NoProfile", "-WindowStyle", "Hidden", "-EncodedCommand", psEncoded(CHROME_PASTE_PS)], { detached: true, stdio: "ignore", windowsHide: true }).unref(); }
    }
    else shell.openExternal(url);
  } catch (err) { shell.openExternal(url); }
  return { ok: true };
});
// post X en brouillon avec l'image déjà ajoutée : fenêtre x.com dans l'app (session persist:x, connexion gardée ; rien n'est publié sans l'utilisateur)
let xWin = null;
ipcMain.handle("excali:postX", async (e, text, b64) => {
  try {
    const { clipboard, nativeImage } = require("electron"), { xAttachScript, X_PROBE } = require("./excalidraw");
    if (!/^[A-Za-z0-9+/=]+$/.test(String(b64 || "")) || b64.length > 40e6) return { ok: false, reason: "image invalide" };
    const img = nativeImage.createFromBuffer(Buffer.from(b64, "base64")); clipboard.writeImage(img);
    const url = "https://x.com/intent/post?text=" + encodeURIComponent(String(text || "").slice(0, 2000));
    if (xWin && !xWin.isDestroyed()) xWin.close();
    const w = xWin = new BrowserWindow({ width: 820, height: 860, parent: win || undefined, title: "X — brouillon (Inner Circle Trader)", autoHideMenuBar: true, backgroundColor: "#000000",
      webPreferences: { partition: "persist:x", contextIsolation: true, sandbox: true, nodeIntegration: false } });
    w.webContents.setWindowOpenHandler(({ url: u }) => { if (/^https?:/i.test(u)) shell.openExternal(u); return { action: "deny" }; });
    let done = false, relaunched = false; const script = xAttachScript(b64);
    // après une connexion, X renvoie sur l'accueil : on rouvre la rédaction une fois
    const back = (ev, u) => { if (!done && !relaunched && /x\.com\/home/.test(u)) { relaunched = true; w.loadURL(url); } };
    w.webContents.on("did-navigate", back); w.webContents.on("did-navigate-in-page", back);
    // dès que la zone de texte est prête : vrai collage (comme Ctrl+V) de l'image dans le post ; si X ne l'a pas prise au bout de 3 s, ajout par le champ fichier
    const run = (js) => w.webContents.executeJavaScript(js, true), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const t0 = Date.now(), tick = async () => {
      if (done || w.isDestroyed()) return;
      try {
        const r = await run(X_PROBE);
        if (r === "attached") { done = true; return; }
        if (r === "ready") {
          done = true; clipboard.writeImage(img); w.focus(); w.webContents.focus(); await wait(250); w.webContents.paste();
          await wait(3000); if (!w.isDestroyed() && (await run(X_PROBE)) !== "attached") await run(script);
          return;
        }
      } catch (err) { /* page en chargement */ }
      if (Date.now() - t0 < 10 * 60e3) setTimeout(tick, 1000);
    };
    w.webContents.on("did-finish-load", () => setTimeout(tick, 800));
    w.on("closed", () => { if (xWin === w) xWin = null; });
    await w.loadURL(url);
    return { ok: true };
  } catch (err) { return { ok: false, reason: String(err.message || err) }; }
});
ipcMain.handle("tsx:chromeLinked", () => !!getChromeToken());

/** adresse file:// de la page de l'app (navguard : rechargement et #vues permis, toute autre page refusée) */
const APP_URL = () => require("url").pathToFileURL(path.join(__dirname, "app", "index.html")).href;
function createWindow() {
  win = new BrowserWindow({
    width: 1320, height: 1000, minWidth: 900, minHeight: 600,
    backgroundColor: "#060607", title: "Inner Circle Trader",
    icon: WIN_ICON,
    autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, "preload.js") }
  });
  win.maximize(); win.show(); // toujours en plein écran (fenêtre agrandie) au lancement
  win.loadFile(path.join(__dirname, "app", "index.html"));
  win.on("closed", () => { app.isQuitting = true; app.quit(); });
  NAV.guard(win.webContents, shell, APP_URL()); // v1.183.12 : avant, tout lien (file:, ms-msdt:…) partait vers Windows et la fenêtre pouvait quitter l'app
}

/* v1.209.0 : icône « Mes écrans » du Graphique. app:screens = écrans branchés, de gauche à droite. app:newWindow avec o = { win, scr: { id, i }, place } : la fenêtre s'ouvre
   sur cet écran, à cette place (calculs : winplace.js) ; une fenêtre déjà ouverte avec le même « win » revient devant, à sa place, au lieu d'être ouverte en double. */
const WP = require("./winplace"), keyWins = new Map(), displays = () => WP.order(require("electron").screen.getAllDisplays());
ipcMain.handle("app:screens", () => { const p = require("electron").screen.getPrimaryDisplay().id; return displays().map((d, i) => ({ id: d.id, i, main: d.id === p, x: d.bounds.x, y: d.bounds.y, w: d.bounds.width, h: d.bounds.height, k: d.scaleFactor })); });
function placeWin(w, o) {
  const { screen } = require("electron"), d = WP.pick(displays(), o.scr), full = !WP.PLACES.includes(o.place) || o.place === "full"; let r = null; if (w.isMinimized()) w.restore();
  const here = !!d && screen.getDisplayMatching(w.getBounds()).id === d.id;
  if (d && !w.isFullScreen() && !(full && here && w.isMaximized())) { // en plein écran (F11) ou déjà à sa place : seulement remise devant
    if (w.isMaximized()) w.unmaximize(); const b = w.getBounds(), edge = process.platform === "win32" ? Math.max(0, Math.min(12, w.getContentBounds().x - b.x - 1)) : 0; r = WP.rect(d.workArea, o.place, edge); const n = WP.near(r);
    if (full || !here) { w.setBounds(n); w.setBounds(n); } // 2 fois : la 1re peut encore compter avec l'échelle de l'autre écran
    if (full) w.maximize(); else w.setBounds(r);
  }
  w.show(); w.focus(); if (!r || full) return;
  // écrans d'échelles différentes (100 % et 150 %) : Windows peut changer la taille au moment où la fenêtre s'affiche ; on la remet à sa place
  const fit = () => { if (w.isDestroyed() || w.isMaximized() || w.isFullScreen() || w.isMinimized()) return; const z = w.getBounds(); if (["x", "y", "width", "height"].some((k) => Math.abs(z[k] - r[k]) > 2)) w.setBounds(r); }; fit(); setTimeout(fit, 400);
}
// Backtesteur › ⋯ › Ouvrir une nouvelle fenêtre : même page, même préchargement, vue choisie par le hash
ipcMain.handle("app:newWindow", (e, view, o) => {
  const key = o && /^[\w-]{4,40}$/.test(String(o.win || "")) ? String(o.win) : "", old = key && keyWins.get(key), at = key && { scr: o.scr, place: o.place }; if (old && !old.isDestroyed()) { old.ictAt = at; placeWin(old, o); return { ok: true, reused: true }; } // ictAt : sa place, reprise par hkFire
  const w = new BrowserWindow({ width: 1400, height: 900, minWidth: key ? 480 : 900, minHeight: key ? 320 : 600, backgroundColor: "#060607", title: "Inner Circle Trader",
    icon: WIN_ICON, autoHideMenuBar: true, show: !key,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, "preload.js") } });
  w.loadFile(path.join(__dirname, "app", "index.html"), Object.assign({ hash: /^[a-z]+(\/[a-z0-9-]+)*$/.test(view || "") ? view : "backtest" }, { query: key ? { win: key } : { sub: "1" } })); // v1.67 : sous-page (ex. backtest/chart) ; v1.209.0 : win / sub = fenêtre en plus (index.html, ictLead : les tâches de fond restent à la fenêtre principale)
  NAV.guard(w.webContents, shell, APP_URL());
  if (!key) return true;
  w.ictAt = at; keyWins.set(key, w); w.on("closed", () => { if (keyWins.get(key) === w) keyWins.delete(key); }); placeWin(w, o); return { ok: true, reused: false };
});
/* v1.210.0 : touches qui marchent partout, même quand une autre app est devant (touches G d'un clavier : leur logiciel envoie F13 à F24). La fenêtre principale donne la liste (index.html, hkSync ; combinaisons
   acceptées : hotkeys.js). À l'appui, les fenêtres de « Mes écrans » déjà ouvertes reviennent devant tout de suite, ici : Windows ne laisse une app passer devant qu'au moment de la touche. La page fait le
   reste (fenêtres à ouvrir, onglet à afficher). Seulement des fenêtres et des onglets : jamais un ordre.
   v1.212.0 : « afficher ou masquer » TopstepX, Claude ou Notion (desktop/winapps.js, app Windows) : tout se fait ici, la page n'est pas rappelée. koffi est chargé peu après le lancement, au 1er appui sinon. */
const WA = require("./winapps"); let waT = null, waW = 0;
function waGet() { if (!waT && process.platform === "win32") { const api = WA.native(WA.extract(WA.KOFFI, path.join(app.getPath("userData"), "winapps"))); waT = { api, go: WA.make(api, waLaunch) }; } return waT; }
const waErr = (e) => logErr({ kind: "principal", msg: "Afficher ou masquer une app : " + ((e && e.message) || e), stack: e && e.stack });
/** app fermée : son raccourci (barre des tâches, menu Démarrer), sinon son paquet (Claude et Notion du Store), sinon son lien (claude://, notion://), sinon le site TopstepX dans le navigateur */
async function waLaunch(id, a) {
  const l = WA.findLnk(a.lnk, process.env); if (l && !(await shell.openPath(l))) return true;
  const pk = WA.pkgArg(a, process.env); if (pk) { require("child_process").spawn("explorer.exe", [pk], { detached: true, stdio: "ignore" }).on("error", waErr).unref(); return true; }
  if (a.url && app.getApplicationNameForProtocol(a.url)) { await shell.openExternal(a.url); return true; }
  return !!a.site && !!(await require("./platforms").open(a.site, "", platCtx())).ok;
}
async function waToggle(id) { try { const t = waGet(); if (!t) return { ok: false, reason: "platform" }; const r = await t.go(id); if (!r.ok && !/^(app|absent)$/.test(r.reason || "")) waErr(r.reason || r.name + " : Windows a refusé"); return r; } catch (e) { waErr(e); return { ok: false, reason: "windows" }; } }
async function waKey(id) { const r = await waToggle(id); if (r.reason === "absent") updNotify(`${r.name} n'est pas installé sur ce PC, ou son raccourci n'est pas dans le menu Démarrer.`); else if (r.reason && r.reason !== "app") updNotify("Impossible d'afficher la fenêtre. Le détail est dans Paramètres › Profil › Application › Journal des erreurs."); }
ipcMain.handle("app:toggleApp", (e, id) => waToggle(String(id)));
/** ces touches sont demandées à Windows par la fenêtre principale, sans répétition : gardée appuyée, une touche ne compte qu'une fois (globalShortcut répète : la fenêtre clignoterait). koffi pas encore chargé : globalShortcut */
const hkN = { ids: new Map(), at: 0, h: () => Number(win.getNativeWindowHandle().readBigUInt64LE(0)),
  off() { if (this.ids.size && win && !win.isDestroyed()) for (const id of this.ids.keys()) waT.api.hotOff(this.h(), id); this.ids.clear(); },
  on(x) { const k = waT && /^app:/.test(x.id) && win && !win.isDestroyed() ? WA.hot(x.c) : null, id = 0x1c70 + this.ids.size; if (!k) return false;
    try { if (!this.at) { win.hookWindowMessage(0x0312, (w) => { const y = this.ids.get(w.readUInt32LE(0)); if (y) hkFire(y); }); this.at = 1; } // 0x0312 = WM_HOTKEY
      if (!waT.api.hotOn(this.h(), id, k)) return false; this.ids.set(id, x); return true; } catch (e) { waErr(e); return false; } } };
const HK = require("./hotkeys"), hk = { keys: [], wins: [], on: [], id: "", at: 0, off: 0 };
function hkApply() {
  const { globalShortcut } = require("electron"); globalShortcut.unregisterAll(); hkN.off(); hk.on = []; if (hk.off) return;
  for (const x of hk.keys) try { if (hkN.on(x) || globalShortcut.register(x.acc, () => hkFire(x))) hk.on.push(x.c); } catch (e) { /* combinaison refusée : elle marche seulement dans l'app */ }
}
function hkFire(x) {
  const other = /^app:([a-z]+)$/.exec(x.id); if (other) { waKey(other[1]); return; }
  const now = Date.now(); if (x.id === hk.id && now - hk.at < 300) return; hk.id = x.id; hk.at = now; // touche gardée appuyée
  if (!win || win.isDestroyed()) return; const W = HK.order(hk.wins, x.win).map((id) => keyWins.get(id)).filter((w) => w && !w.isDestroyed());
  if (W.length) W.forEach((w) => { try { placeWin(w, w.ictAt || {}); } catch (e) { /* écran débranché à l'instant : la page la replace */ } }); else { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  // Windows a refusé le premier plan : un instant au-dessus de tout, puis à leur place normale
  const L = W.length ? W : [win], top = L[L.length - 1]; if (process.platform === "win32" && !top.isFocused()) { L.forEach((w) => { w.setAlwaysOnTop(true); w.setAlwaysOnTop(false); }); top.focus(); }
  try { win.webContents.send("app:hotkey", x.id); } catch (e) { /* fenêtre fermée */ }
}
ipcMain.handle("app:hotkeys", (e, o) => { if (o && win && !win.isDestroyed() && e.sender === win.webContents) { hk.keys = HK.clean(o.keys, process.platform); hk.wins = HK.wins(o.wins); hkApply(); if (!waW && hk.keys.some((x) => /^app:/.test(x.id))) waW = setTimeout(() => { try { if (waGet()) hkApply(); } catch (e2) { waErr(e2); } }, 2500); } return { on: hk.on.slice(), all: hk.keys.map((x) => x.c) }; });
// « Modifier » dans Raccourcis clavier : les touches sont rendues le temps d'appuyer (sinon la page ne les reçoit pas) ; 30 s au plus
ipcMain.handle("app:hotkeysPause", (e, on) => { clearTimeout(hk.off); hk.off = on ? setTimeout(() => { hk.off = 0; hkApply(); }, 30000) : 0; hkApply(); });
app.on("will-quit", () => { try { require("electron").globalShortcut.unregisterAll(); } catch (e) { /* app jamais prête */ } });

/* ---------- Market data (backtester): m1 + 1s bars -> CSV, auto-sync every evening at 23:01 ---------- */
let mdStore = null;
// dossier « data_csv » (un CSV par symbole et par unité de temps, téléchargé à la main) : dans le dossier ICT, ou dans le dépôt posé dans le dossier ICT (marketdata.csvDirsOf, v1.67.1)
const csvDirs = () => marketdata.csvDirsOf(ICT(), app.isPackaged ? [] : [path.join(__dirname, "..", "data_csv")]);
const md = () => (mdStore = mdStore || marketdata.create(path.join(ICT(), "data"), { csvDirs: csvDirs(), dbDir: path.join(ICT(), "databento"), bars: tsxBars.chart })); // v1.150.0 : synchro contrat par contrat ; v1.168.0 : série du graphique de TopstepX
async function mdSync(interactive) {
  const token = await getToken(!!interactive);
  if (!token) return { ok: false, reason: "login" };
  const r = await md().sync(token, sfetch, (p) => { try { win && win.webContents.send("data:progress", p); } catch (e) { /* window closed */ } });
  try { win && win.webContents.send("data:done", r); } catch (e) { /* ignore */ }
  return r;
}
function mdSchedule() {
  const n = new Date(), t = new Date(n); t.setHours(23, 1, 0, 0); if (t <= n) t.setDate(t.getDate() + 1);
  setTimeout(async () => {
    const r = await mdSync(false);
    try { if (Notification.isSupported()) new Notification({ title: "Données de marché", body: r.ok ? `Bougies NQ/ES enregistrées (${Object.entries(r.summary).map(([k, v]) => k + " +" + v.m1 + " m1").join(", ")})` : r.reason === "login" ? "Connecte-toi à TopstepX pour la synchro des bougies de 23h01." : "Synchro des bougies impossible : " + r.reason }).show(); } catch (e) { /* ignore */ }
    mdSchedule();
  }, t - n);
}
// comptes prop firms (Topstep / Apex) : fichier écrit chaque mois par la tâche planifiée Claude dans Bureau/Inner Circle Trader/comptes/
/* synchronisation d'une prop firm (Topstep / Apex / My Funded Futures) : fenêtre de connexion gardée + récupération complète → comptes\comptes.json */
/* v1.178.0 : dernières headlines FinancialJuice (widget public, lecture seule) pour les alertes des news rouges ; au plus une lecture toutes les 10 s */
let fjCache = null;
ipcMain.handle("fj:headlines", async () => { if (fjCache && Date.now() - fjCache.at < 10000) return fjCache.r;
  try { const r = { ok: true, data: await fjnews.read(net.fetch) }; fjCache = { at: Date.now(), r }; return r; } catch (e) { return { ok: false, reason: String(e.message || e) }; } });
ipcMain.handle("propsync:run", async (e, firm) => propsync.run(String(firm || ""), { dir: path.join(ICT(), "comptes"), parent: win, onProgress: (p) => { try { if (win && !win.isDestroyed()) win.webContents.send("propsync:progress", p); } catch (x) { /* ignore */ } } }));
ipcMain.handle("comptes:read", () => { try { const f = path.join(ICT(), "comptes", "comptes.json"); if (!fs.existsSync(f)) return { ok: false, reason: "absent" }; return { ok: true, data: JSON.parse(fs.readFileSync(f, "utf8")), mtime: fs.statSync(f).mtimeMs }; } catch (e) { return { ok: false, reason: String(e.message || e) }; } });
// Mes scripts TradingView : export posé dans Bureau\Inner Circle Trader\tradingview-mes-scripts.json (importé dans la liste des indicateurs par index.html)
ipcMain.handle("tvscripts:read", () => { try { const f = path.join(ICT(), "tradingview-mes-scripts.json"); if (!fs.existsSync(f)) return { ok: false, reason: "absent" }; return { ok: true, data: JSON.parse(fs.readFileSync(f, "utf8")), mtime: fs.statSync(f).mtimeMs }; } catch (e) { return { ok: false, reason: String(e.message || e) }; } });
ipcMain.handle("data:status", () => { try { return { ok: true, data: md().status() }; } catch (e) { return { ok: false, reason: String(e.message || e) }; } });
ipcMain.handle("data:sync", () => mdSync(true));
// v1.85 : option « Écarter les données douteuses » (bougies hors séance, sauts aberrants) appliquée à toutes les lectures m1 / 1 s ; activée par défaut
const cleanFile = () => path.join(app.getPath("userData"), "data-clean.json");
let dataClean = null;
const cleanOn = () => { if (dataClean === null) { try { dataClean = JSON.parse(fs.readFileSync(cleanFile(), "utf8")).on !== false; } catch (e) { dataClean = true; } } return dataClean; };
ipcMain.handle("data:cleanGet", () => ({ ok: true, on: cleanOn() }));
ipcMain.handle("data:cleanSet", (e, on) => { dataClean = !!on; try { SAFE.writeAtomic(cleanFile(), JSON.stringify({ on: dataClean })); } catch (x) { /* ignore */ } return { ok: true, on: dataClean }; });
ipcMain.handle("data:repair", async () => { const token = await getToken(true); if (!token) return { ok: false, reason: "login" }; const r = await md().repair(token, sfetch, (p) => { try { win && win.webContents.send("data:progress", p); } catch (x) { /* ignore */ } }); try { win && win.webContents.send("data:done", r); } catch (x) { /* ignore */ } return r; });
ipcMain.handle("data:read", async (e, sym, from, to, res) => { try { return { ok: true, data: await md().read(sym, from, to, res, cleanOn()) }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
// v1.67 : actifs ayant des bougies (data_csv puis data) et leurs bornes, pour la fenêtre « Nouvelle session » des pages du Backtesteur (lecture légère : début et fin des CSV)
ipcMain.handle("data:assets", async () => { try { return { ok: true, data: await md().assets() }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
ipcMain.handle("data:readTf", async (e, sym, tf, from, to) => { try { const d = await md().readTf(sym, tf, from, to); return d ? { ok: true, data: d, span: await md().span(sym, tf) } : { ok: false, reason: "missing" }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
ipcMain.handle("data:openDir", () => shell.openPath(md().dir));
/* v1.127 : historique m1 NQ / ES depuis 2010 via Databento (CME Globex MDP 3.0) -> Bureau\Inner Circle Trader\databento.
   Clé API chiffrée (secret.js) dans userData/databento-key.bin, jamais renvoyée au renderer ni loguée. L'estimation du coût est gratuite ;
   le téléchargement consomme des crédits Databento : il n'est lancé que par le bouton « Télécharger » (confirmé dans l'app). */
const DBKEY = () => path.join(app.getPath("userData"), "databento-key.bin");
const dbKey = () => { try { return secRead(DBKEY()); } catch (e) { return null; } };
let dbStore = null;
const db = () => (dbStore = dbStore || databento.create(path.join(ICT(), "databento"), { fetch: (u, o) => net.fetch(u, o) }));
ipcMain.handle("db:status", () => { try { return { ok: true, key: !!dbKey(), running: db().isRunning(), data: db().status() }; } catch (e) { return { ok: false, reason: String(e.message || e) }; } });
ipcMain.handle("db:setKey", (e, k) => { k = String(k || "").trim();
  if (!k) { try { fs.unlinkSync(DBKEY()); } catch (x) { /* déjà absente */ } return { ok: false, reason: "removed" }; }
  if (!/^db-[A-Za-z0-9]{20,64}$/.test(k)) return { ok: false, reason: "format" };
  secWrite(DBKEY(), k); return { ok: true }; });
ipcMain.handle("db:estimate", async () => { const k = dbKey(); if (!k) return { ok: false, reason: "clé API manquante" }; try { return { ok: true, data: await db().estimate(k) }; } catch (e) { return { ok: false, reason: String(e.message || e) }; } });
ipcMain.handle("db:download", async () => { const k = dbKey(); if (!k) return { ok: false, reason: "clé API manquante" };
  const send = (ch, p) => { try { if (win && !win.isDestroyed()) win.webContents.send(ch, p); } catch (x) { /* fenêtre fermée */ } };
  const r = await db().download(k, (p) => send("db:progress", p)); send("db:done", r); return r; });
ipcMain.handle("db:openDir", () => { const d = path.join(ICT(), "databento"); fs.mkdirSync(d, { recursive: true }); return shell.openPath(d); });
ipcMain.handle("data:import", async () => {
  const r = await dialog.showOpenDialog(win, { title: "Importer un CSV de bougies", filters: [{ name: "CSV", extensions: ["csv", "txt"] }], properties: ["openFile"] });
  if (r.canceled || !r.filePaths[0]) return { ok: false, reason: "cancel" };
  try { const name = path.basename(r.filePaths[0]), text = fs.readFileSync(r.filePaths[0], "utf8");
    if (/^\s*tf,/i.test(text.slice(0, 20))) return { ok: true, name, allTf: md().importAllTf(text, name) };
    return { ok: true, name, data: marketdata.parseCsv(text) }; } catch (e) { return { ok: false, reason: String(e.message || e) }; }
});

/* ---------- Trade copier Tradovate (leader -> followers) ---------- */
let copier = null;
const CPFILE = () => path.join(app.getPath("userData"), "copier-config.bin");
const CPLOG = () => path.join(app.getPath("userData"), "copier.log");
function cpRead() {
  try { return JSON.parse(secRead(CPFILE())); } catch (e) { return null; }
}
function cpWrite(cfg) {
  const txt = JSON.stringify(cfg);
  secWrite(CPFILE(), txt);
}
function cpLog(level, text) {
  const line = `${new Date().toLocaleTimeString("fr-FR")}  ${level.toUpperCase().padEnd(5)} ${text}`;
  try { fs.appendFileSync(CPLOG(), new Date().toISOString() + " " + level + " " + text + "\n"); } catch (e) { /* ignore */ }
  try { win && win.webContents.send("copier:log", { level, line }); } catch (e) { /* ignore */ }
}
ipcMain.handle("copier:getConfig", () => ({ ok: true, data: cpRead() }));
ipcMain.handle("copier:saveConfig", (e, cfg) => { try { const old = cpRead() || {}; cfg.device_id = old.device_id || cfg.device_id || copierLib.newDeviceId(); cpWrite(cfg); return { ok: true }; } catch (err) { return { ok: false, reason: String(err.message || err) }; } });
ipcMain.handle("copier:start", async () => {
  if (copier) return { ok: false, reason: "déjà lancé" };
  const cfg = cpRead(); if (!cfg) return { ok: false, reason: "config vide" };
  if (!cfg.device_id) { cfg.device_id = copierLib.newDeviceId(); cpWrite(cfg); }
  try {
    copier = new copierLib.Copier(cfg, cfg.device_id, cpLog);
    await copier.start(async (lines) => (await dialog.showMessageBox(win, { type: "warning", buttons: ["Aligner maintenant", "Annuler"], defaultId: 1, cancelId: 1, title: "Trade copier", message: "Écarts entre leader et followers au démarrage", detail: lines.join("\n") })).response === 0);
    return { ok: true };
  } catch (err) { cpLog("error", "Erreur : " + (err.message || err)); try { copier && (await copier.stop()); } catch (e) { /* ignore */ } copier = null; return { ok: false, reason: String(err.message || err) }; }
});
ipcMain.handle("copier:stop", async () => { if (copier) { await copier.stop(); copier = null; } return { ok: true }; });
ipcMain.handle("copier:status", () => ({ ok: true, running: !!copier, data: copier ? copier.snapshot() : null }));
app.on("before-quit", (e) => {
  if (!copier) return;
  e.preventDefault(); // attendre les ordres de clôture (flatten_followers_on_exit) avant de quitter
  const c = copier; copier = null;
  setTimeout(() => app.exit(0), 15000); // réseau bloqué : on quitte quand même
  c.stop().catch((err) => cpLog("error", "Arrêt : " + (err.message || err))).finally(() => app.quit());
});


/* ---------- Mise à jour automatique : dépose « Inner Circle Trader.update.exe » (ou l'ancien EconomicCalendar.update.exe) à côté de l'exe -> l'app se ferme, remplace l'exe et se relance ---------- */
const updExe = () => process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
const updNotify = (body) => { try { new Notification({ title: "Inner Circle Trader", body }).show(); } catch (e) { /* ignore */ } };
const updQuit = () => setTimeout(() => { app.isQuitting = true; app.quit(); setTimeout(() => app.exit(0), 5000); }, 800);
let updBusy = false; // installation lancée (maj auto ou bouton du Profil) : une seule à la fois
function updInstallWin(upd) { // script cmd détaché : attend la fermeture, remplace l'exe par upd, relance l'app
  if (updBusy) return false; updBusy = true;
  const bat = path.join(app.getPath("temp"), "ec-update.cmd");
  fs.writeFileSync(bat, updater.winScript(upd, updExe()));
  updNotify("Mise à jour reçue : redémarrage de l'app…");
  require("child_process").spawn("cmd.exe", ["/c", bat], { detached: true, stdio: "ignore", windowsHide: true }).unref();
  updQuit(); return true;
}
// v1.181.1 : l'app installée avec « Inner Circle Trader Setup.exe » n'a pas de PORTABLE_EXECUTABLE_FILE : jamais de remplacement de son exe par l'exe portable
const updInstalled = () => process.platform === "win32" && app.isPackaged && !process.env.PORTABLE_EXECUTABLE_FILE;
function updWatch() {
  if (process.platform !== "win32" || !app.isPackaged || updInstalled()) return;
  const exe = updExe(), dir = path.dirname(exe);
  // lancée depuis le fichier de mise à jour lui-même : ne jamais s'auto-« installer » (boucle de relance infinie)
  if (/\.update\.exe$/i.test(exe)) return;
  try { fs.rmSync(path.join(dir, "Inner Circle Trader.update.exe.part"), { force: true }); } catch (e) { /* téléchargement interrompu par une fermeture */ }
  const same = (p) => path.resolve(p).toLowerCase() === path.resolve(exe).toLowerCase();
  let lastSize = -1, warned = false, upd = "";
  setInterval(() => {
    if (updBusy) return;
    upd = ["Inner Circle Trader.update.exe", "EconomicCalendar.update.exe"].map((n) => path.join(dir, n)).find((p) => !same(p) && fs.existsSync(p)) || "";
    let st; try { st = fs.statSync(upd); } catch (e) { lastSize = -1; warned = false; return; }
    if (st.size < 1e7 || st.size !== lastSize) { lastSize = st.size; return; } // attendre que le fichier soit entièrement copié
    if (copier && !copier.dry) { if (!warned) updNotify("Mise à jour prête : arrête le Trade copier (mode réel) pour l'installer."); warned = true; return; } // une seule notification
    updInstallWin(upd);
  }, 3000);
}

/* ---------- Version de l'app + mise à jour depuis GitHub (Paramètres › Profil › Application) : l'utilisateur la lance lui-même, la maj auto ci-dessus reste active ---------- */
const BUILD = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "app", "build.json"), "utf8")) || {}; } catch (e) { return {}; } })(); // écrit par prepare.js (n° de build GitHub Actions)
const updCurrent = () => ({ version: app.getVersion(), run: Math.max(0, Math.floor(+BUILD.run) || 0) });
function updCanInstall() {
  if (!app.isPackaged) return { ok: false, reason: "dev" };
  if (process.platform === "win32") return updInstalled() ? { ok: false, reason: "installed" } : /\.update\.exe$/i.test(updExe()) ? { ok: false, reason: "updexe" } : { ok: true };
  if (process.platform === "darwin") {
    const b = updater.macBundle(process.execPath); if (!b) return { ok: false, reason: "bundle" };
    try { fs.accessSync(path.dirname(b), fs.constants.W_OK); return { ok: true }; } catch (e) { return { ok: false, reason: "perm" }; }
  }
  return { ok: false, reason: "platform" };
}
let updLast = null, updAt = 0, updDl = false;
async function updCheck(force) { // GitHub limite à 60 requêtes / heure : résultat gardé 10 min
  if (!force && updLast && updLast.ok && Date.now() - updAt < 10 * 60 * 1000) return updLast;
  const r = await updater.check(net.fetch, process.platform, updCurrent());
  if (r.ok) { updLast = r; updAt = Date.now(); }
  return r;
}
const updPublic = (r) => { if (!r || !r.ok) return r; const { dl, ...o } = r; return o; };
const updSend = (p) => { try { if (win && !win.isDestroyed()) win.webContents.send("app:updProgress", p); } catch (e) { /* fenêtre fermée */ } };
const liveCopier = () => !!(copier && !copier.dry);
ipcMain.handle("app:info", () => ({ lastUpd: process.platform === "darwin" ? updater.macSwapResult(MAC_UPDLOG()) : null, version: app.getVersion(), run: updCurrent().run, sha: String(BUILD.sha || "").slice(0, 7), platform: process.platform, packaged: app.isPackaged, install: updCanInstall(), downloading: updDl }));
ipcMain.handle("app:gpuGet", () => ({ off: gpuOff(), active: app.isHardwareAccelerationEnabled ? !app.isHardwareAccelerationEnabled() : gpuOff() }));
// v1.144.0 : diagnostic « Ça rame ? » (Profil › Application) : processeur (% d'un cœur depuis l'appel précédent) et mémoire de chaque processus, état du GPU
ipcMain.handle("app:diagMetrics", (e) => { let self = 0, gpu = null; try { self = e.sender.getOSProcessId(); } catch (er) { /* ignore */ } try { gpu = app.getGPUFeatureStatus(); } catch (er) { /* ignore */ }
  let procs = []; try { procs = app.getAppMetrics().map((m) => ({ pid: m.pid, type: m.type, name: m.name || m.serviceName || "", cpu: m.cpu ? m.cpu.percentCPUUsage : 0, mem: m.memory ? m.memory.workingSetSize : 0 })); } catch (er) { /* ignore */ }
  return { self, gpu, procs, cores: require("os").cpus().length, cpuModel: (require("os").cpus()[0] || {}).model || "", ram: require("os").totalmem() }; });
/* v1.185.1 : journal des erreurs de l'app (userData\logs\erreurs.log, 1 Mo puis erreurs.1.log) : erreurs JavaScript non rattrapées de la page
   (window error / unhandledrejection, via app:logErr) et promesses rejetées du processus principal. Rien qui ressemble à un secret : masqué par scrub. */
const LOG_FILE = () => path.join(app.getPath("userData"), "logs", "erreurs.log"), LOGQ = { n: 0, t: 0 };
const scrub = (v) => String(v == null ? "" : v).replace(/(Bearer\s+)[\w.~+/=-]{6,}/gi, "$1***").replace(/eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{6,}/g, "***")
  .replace(/((?:token|key|secret|password|passwd|pwd|auth|sig|cookie|session|sec)[\w-]*["']?\s*[=:]\s*["']?)[^\s"'&,;}]{4,}/gi, "$1***")
  .replace(/discord(?:app)?\.com\/api\/webhooks\/\S+/gi, "discord.com/api/webhooks/***").replace(/ntfy\.sh\/[\w-]+/gi, "ntfy.sh/***");
function logErr(o) { try { const now = Date.now(); if (now - LOGQ.t > 60000) { LOGQ.t = now; LOGQ.n = 0; } if (++LOGQ.n > 60) return; const f = LOG_FILE(); fs.mkdirSync(path.dirname(f), { recursive: true });
    try { if (fs.statSync(f).size > 1e6) fs.renameSync(f, f.replace(/\.log$/, ".1.log")); } catch (e) { /* pas encore de fichier */ }
    const x = o && typeof o === "object" ? o : { msg: o }, cut = (v, n) => scrub(v).slice(0, n);
    fs.appendFileSync(f, `${new Date(now).toISOString()} [${cut(x.kind || "erreur", 20)}] v${app.getVersion()} ${cut(x.msg, 600)}${x.src ? ` (${cut(x.src, 160)}${x.line ? ":" + (Math.floor(+x.line) || 0) : ""})` : ""}${x.view ? ` #${cut(x.view, 40)}` : ""}${x.stack ? "\n    " + cut(x.stack, 1500).replace(/\n/g, "\n    ") : ""}\n`);
  } catch (e) { /* le journal ne doit jamais gêner l'app */ } }
ipcMain.handle("app:logErr", (e, o) => { logErr(o); return true; });
ipcMain.handle("app:openLog", async () => { try { const f = LOG_FILE(); fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f)) fs.writeFileSync(f, ""); const err = await shell.openPath(f); if (err) shell.showItemInFolder(f); return { ok: true }; } catch (e) { return { ok: false, error: String((e && e.message) || e) }; } });
process.on("unhandledRejection", (r) => logErr({ kind: "principal", msg: r && r.message ? r.message : String(r), stack: r && r.stack }));
ipcMain.handle("app:gpuSet", (e, off) => { try { SAFE.writeAtomic(GPU_CFG(), JSON.stringify({ off: !!off })); return { ok: true, off: !!off }; } catch (er) { return { ok: false, error: String(er.message || er) }; } });
ipcMain.handle("app:relaunch", () => { const exe = process.env.PORTABLE_EXECUTABLE_FILE; if (exe) app.relaunch({ execPath: exe }); else app.relaunch(); app.exit(0); }); // exe portable Windows : relancer le vrai .exe
ipcMain.handle("app:updCheck", async (e, force) => updPublic(await updCheck(!!force)));
ipcMain.handle("app:updInstall", async () => {
  if (updDl || updBusy) return { ok: false, reason: "busy" };
  const can = updCanInstall(); if (!can.ok) return can;
  if (liveCopier()) return { ok: false, reason: "copier" };
  updDl = true;
  try {
    const fresh = await updCheck(true); // GitHub injoignable / limité : dernier résultat de moins de 30 min (le fichier reste vérifié par taille + SHA-256)
    let r = fresh.ok ? fresh : updLast && updLast.ok && Date.now() - updAt < 30 * 60 * 1000 ? updLast : fresh;
    if (!r.ok) return r;
    if (!r.available) return { ok: false, reason: "uptodate" };
    if (!r.ready || !r.dl) return { ok: false, reason: "publishing" };
    const prog = (p) => updSend({ phase: "download", got: p.got, total: p.total });
    // v1.131.1 : HTTP 404 = la release est en train d'être republiée (fichier retiré puis renvoyé par GitHub Actions) -> on attend et on réessaie, au plus 4 fois
    const dlRetry = async (dest) => { for (let k = 0; ; k++) { try { return await updater.download(net.fetch, r.dl, dest, prog); } catch (e) { if (!/404/.test(String((e && e.message) || e)) || k >= 4) throw e;
      updSend({ phase: "download", got: 0, total: 0 }); await new Promise((z) => setTimeout(z, 45000)); const f2 = await updCheck(true); if (f2.ok && f2.ready && f2.dl) r = f2; } } };
    if (process.platform === "win32") {
      // même fichier que la maj auto : s'il ne peut pas être installé tout de suite, la surveillance l'installera plus tard
      const dest = path.join(path.dirname(updExe()), "Inner Circle Trader.update.exe");
      await dlRetry(dest);
      if (liveCopier()) return { ok: false, reason: "copier-wait" };
      updSend({ phase: "install" }); updInstallWin(dest);
      return { ok: true };
    }
    if (macStaged && macStaged.version === ((r.latest && r.latest.version) || "")) { updSend({ phase: "install" }); if (macAutoSwap(true)) { updQuit(); return { ok: true }; } return { ok: false, reason: "busy" }; }
    macStaged = null; // version préparée plus ancienne : remplacée par celle-ci
    const bundle = updater.macBundle(process.execPath), zip = path.join(app.getPath("temp"), "Inner-Circle-Trader-mac.zip");
    await dlRetry(zip);
    updSend({ phase: "install" });
    const { execFile, spawn } = require("child_process");
    const run = (cmd, args) => new Promise((ok, ko) => execFile(cmd, args, { maxBuffer: 1 << 20 }, (err) => (err ? ko(err) : ok())));
    let st; try { st = await updater.macStage(run, zip, bundle); } finally { fs.rmSync(zip, { force: true }); }
    if (liveCopier()) { fs.rmSync(st.stage, { recursive: true, force: true }); return { ok: false, reason: "copier" }; }
    updBusy = true;
    spawn("/bin/sh", updater.macSwapArgs(bundle, st.stage, st.app, process.pid, MAC_UPDLOG(), true), { detached: true, stdio: "ignore" }).unref();
    updQuit(); return { ok: true };
  } catch (err) { return { ok: false, reason: err.code === "SHA" ? "publishing" : err.code === "NOSHA" ? "nosha" : String(err.message || err) }; }
  finally { updDl = false; }
});

/* ---------- Mac : maj automatique (comme sur Windows) ----------
   Vérifie GitHub 2 min après le lancement puis toutes les 30 min, télécharge et prépare la nouvelle version en arrière-plan (taille + SHA-256 vérifiés),
   puis l'installe quand l'app est fermée (sans la relancer) ou, si l'ordinateur reste inactif 10 min, en relançant l'app. Jamais pendant le Trade copier en réel. */
const MAC_UPDLOG = () => path.join(app.getPath("logs"), "mise-a-jour.log"); // ~/Library/Logs/Inner Circle Trader/mise-a-jour.log
/* résultat de la dernière mise à jour Mac (écrit par le script de remplacement) : affiché une fois au lancement s'il a échoué */
function macUpdReport() {
  const r = updater.macSwapResult(MAC_UPDLOG()); if (!r) return null;
  const seen = path.join(app.getPath("userData"), "maj-vue.txt"); let last = ""; try { last = fs.readFileSync(seen, "utf8"); } catch (e) { /* jamais */ }
  if (last !== r.at) { try { fs.writeFileSync(seen, r.at); } catch (e) { /* ignore */ }
    if (!r.ok) updNotify(r.step === "ancienne-app" ? "Mise à jour bloquée : macOS a refusé de remplacer l'app. Ouvre Réglages Système › Confidentialité et sécurité › Gestion des apps et autorise Inner Circle Trader." : "Mise à jour : la nouvelle version n'a pas pu être copiée (ancienne version gardée)."); }
  return r;
}
let macStaged = null; // { stage, app, bundle, version } : nouvelle version prête à côté de l'app
async function macAutoPrep() {
  if (process.platform !== "darwin" || !app.isPackaged || macStaged || updDl || updBusy) return;
  if (!updCanInstall().ok) return;
  let r; try { r = await updCheck(false); } catch (e) { return; }
  if (!r || !r.ok || !r.available || !r.ready || !r.dl) return;
  const bundle = updater.macBundle(process.execPath), zip = path.join(app.getPath("temp"), "Inner-Circle-Trader-mac-auto.zip");
  updDl = true;
  try {
    await updater.download(net.fetch, r.dl, zip, () => {});
    const { execFile } = require("child_process");
    const run = (cmd, args) => new Promise((ok, ko) => execFile(cmd, args, { maxBuffer: 1 << 20 }, (err) => (err ? ko(err) : ok())));
    let st; try { st = await updater.macStage(run, zip, bundle); } finally { fs.rmSync(zip, { force: true }); }
    macStaged = { ...st, bundle, version: (r.latest && r.latest.version) || "" };
    updNotify(`Mise à jour ${macStaged.version} prête : elle s'installe quand tu fermes l'app (ou toute seule si le Mac reste inactif 10 min).`);
  } catch (e) { /* réessai au prochain passage */ }
  finally { updDl = false; }
}
function macAutoSwap(relaunch) { // lance le remplacement détaché ; l'app doit quitter juste après
  if (!macStaged || updBusy || liveCopier()) return false;
  updBusy = true; const s = macStaged;
  require("child_process").spawn("/bin/sh", updater.macSwapArgs(s.bundle, s.stage, s.app, process.pid, MAC_UPDLOG(), relaunch), { detached: true, stdio: "ignore" }).unref();
  return true;
}
function macAutoUpdate() {
  if (process.platform !== "darwin" || !app.isPackaged) return;
  try { macUpdReport(); } catch (e) { /* ignore */ }
  setTimeout(macAutoPrep, 2 * 60 * 1000); setInterval(macAutoPrep, 30 * 60 * 1000);
  const { powerMonitor } = require("electron");
  setInterval(() => { try { if (macStaged && !updBusy && !updDl && powerMonitor.getSystemIdleTime() >= 600 && macAutoSwap(true)) { updNotify("Installation de la mise à jour…"); updQuit(); } } catch (e) { /* ignore */ } }, 60 * 1000);
  app.on("before-quit", () => { if (macStaged && !updBusy) macAutoSwap(false); });
}

/** macOS : relit une dernière fois les secrets au format safeStorage et les réécrit avec la clé du trousseau, puis pose le repère (une seule demande de mot de passe) */
function macSecretsMigrate() {
  if (process.platform !== "darwin") return; try { if (fs.existsSync(MACKEY_OK())) return; if (!SECRET.macReady()) return;
    let ok = true; for (const f of [TSXFILE(), AIFILE(), NFILE(), CPFILE(), DBKEY(), PUSHFILE()]) { if (!fs.existsSync(f)) continue; try { secRead(f); if (!SECRET._isNew(fs.readFileSync(f))) ok = false; } catch (e) { ok = false; } }
    if (ok) fs.writeFileSync(MACKEY_OK(), new Date().toISOString()); } catch (e) { /* ignore */ } }
app.whenReady().then(() => {
  if (!LOCK) return; macSecretsMigrate();
  try { backup.run({ userData: app.getPath("userData"), dataDir: md().dir, root: path.join(ICT(), "backups") }); } // avant la fenêtre : Local Storage / IndexedDB pas encore ouverts
  catch (e) { try { new Notification({ title: "Inner Circle Trader", body: "Sauvegarde impossible : " + (e.message || e) }).show(); } catch (x) { /* ignore */ } }
  createWindow(); { const u = pendingUrl || process.argv.find((x) => String(x).startsWith(PROTO + "://")); if (u) win.webContents.once("did-finish-load", () => handleProtoUrl(u)); } mdSchedule(); updWatch(); macAutoUpdate();
  if (process.platform === "darwin" && app.isPackaged) setTimeout(() => { const b = updater.macBundle(process.execPath); if (b && !updBusy && !updDl && !macStaged) try { fs.rmSync(path.join(path.dirname(b), updater.MAC_STAGE), { recursive: true, force: true }); } catch (e) { /* reste d'une mise à jour Mac interrompue */ } }, 60 * 1000);
  setTimeout(() => { const st = md().status(); const last = st.lastSync ? new Date(st.lastSync) : null; if (!last || Date.now() - last > 20 * 3600 * 1000) mdSync(false); }, 90 * 1000); });
app.on("before-quit", () => { app.isQuitting = true; });
app.on("window-all-closed", () => app.quit());
