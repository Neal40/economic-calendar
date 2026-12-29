"use strict";
// v1.199.0 : screens de la page Stats TopstepX, pour les fiches « Comptes tradés par jour » de Notion.
// La vraie page de l'app (app/index.html), dessinée hors écran dans une fenêtre isolée : aucun préchargement (donc ni comptes, ni Notion, ni disque, ni ordre),
// session en mémoire à part (tes réglages ne sont pas touchés), réseau coupé, notifications refusées. Les données arrivent prêtes, seules des images ressortent.
const W = 2095, H = 1500, SCALE = 2, MAX = 4.6e6; // largeur de ses screens ; ×2 pour la netteté ; PNG de plus de ~4,6 Mo -> JPEG (Notion gratuit : 5 Mo par fichier)
const LOCAL = /^(file|data|blob|devtools):/i, DAY = /^\d{4}-\d{2}-\d{2}$/, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const late = (p, ms, what) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(what + " : trop long")), ms); })]).finally(() => clearTimeout(t)); };

function create({ BrowserWindow, session, file, direct = true }) {
  let win = null, high = 0, viaCdp = direct; // capture par le débogueur de la page ; s'il ne répond pas, par capturePage (page zoomée ×2)
  const js = (code, ms = 30000) => late(win.webContents.executeJavaScript(code), ms, "page des screens"), cdp = (m, p, ms = 12000) => late(win.webContents.debugger.sendCommand(m, p), ms, m);
  const size = async (h) => { high = h; if (viaCdp) return cdp("Emulation.setDeviceMetricsOverride", { width: W, height: h, deviceScaleFactor: SCALE, mobile: false }); win.setContentSize(W * SCALE, h * SCALE); win.webContents.setZoomFactor(SCALE); };
  function close() { const w = win; win = null; if (w && !w.isDestroyed()) { try { w.webContents.debugger.detach(); } catch (e) { /* pas attaché */ } w.destroy(); } }
  async function open(base) {
    close(); const b = base || {}, ses = session.fromPartition("ict-screens", { cache: false }); // sans « persist: » : tout reste en mémoire
    ses.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !LOCAL.test(d.url) })); ses.setPermissionRequestHandler((wc, p, cb) => cb(false)); ses.setPermissionCheckHandler(() => false);
    win = new BrowserWindow({ width: W, height: H, show: false, skipTaskbar: true, backgroundColor: "#060607", title: "Screens",
      webPreferences: { offscreen: true, contextIsolation: true, sandbox: true, nodeIntegration: false, session: ses, backgroundThrottling: false, spellcheck: false } });
    const wc = win.webContents; wc.setAudioMuted(true); wc.setWindowOpenHandler(() => ({ action: "deny" })); wc.on("will-navigate", (e) => e.preventDefault()); wc.on("render-process-gone", close);
    try {
      const load = () => late(win.loadFile(file, { hash: "journal" }), 60000, "ouverture de la page"); wc.setFrameRate(10);
      await load(); await js(`(() => { localStorage.clear(); const r = ${JSON.stringify(b.reg || {})}; for (const k in r) try { localStorage.setItem(k, r[k]); } catch (e) { /* stockage plein */ } })()`);
      wc.reload(); await late(new Promise((r) => wc.once("did-finish-load", r)), 60000, "ouverture de la page"); // la page lit ses réglages au démarrage
      if (viaCdp) wc.debugger.attach("1.3"); await size(H);
      for (let i = 0; !(await js("!!(window.tsxEcranBase && window.jdash && window.reviewAPI && window.jrMae && window.comptesGet)")); i++) { if (i > 60) throw new Error("page des screens pas prête"); await wait(250); }
      await wait(600); await js(`window.tsxEcranBase(${JSON.stringify({ ...b, reg: undefined })})`, 60000);
    } catch (e) { close(); throw e; }
  }
  async function shoot(r) { // { ext, data (base64) }
    if (viaCdp) { const clip = { ...r, scale: 1 }, x = await cdp("Page.captureScreenshot", { format: "png", clip }); if (x.data.length * 0.75 <= MAX) return { ext: "png", data: x.data }; return { ext: "jpg", data: (await cdp("Page.captureScreenshot", { format: "jpeg", quality: 92, clip })).data }; }
    const z = (v) => Math.round(v * SCALE), i = await late(win.webContents.capturePage({ x: z(r.x), y: z(r.y), width: z(r.width), height: z(r.height) }), 12000, "capture"); if (i.isEmpty()) throw new Error("image vide");
    const b = i.toPNG(); return b.length <= MAX ? { ext: "png", data: b.toString("base64") } : { ext: "jpg", data: i.toJPEG(92).toString("base64") };
  }
  /** images du compte au soir du jour : [{ data: dataURL, name }] ; [] = compte sans trade ce soir-là */
  async function take(day, acc) {
    if (!win) throw new Error("page des screens fermée"); if (!DAY.test(String(day))) throw new Error("jour invalide");
    const id = JSON.stringify(String(acc)); let c = await js(`window.tsxEcran(${JSON.stringify(day)}, ${id})`); if (!c) return [];
    const fit = async (h) => { await size(h); await wait(450); c = await js(`window.tsxCadres(${id})`); }; // la page se redessine 150 ms après un changement de taille
    const h = Math.max(H, Math.min(16000, c.h)); if (h !== high) { await fit(h); if (!c) return []; }
    const all = async () => { const out = []; for (const r of c.R) out.push(await shoot(r)); return out; };
    let im; try { im = await all(); } catch (e) { if (!viaCdp) throw e; viaCdp = false; try { win.webContents.debugger.detach(); } catch (x) { /* déjà détaché */ } await fit(h); if (!c) return []; im = await all(); }
    return im.map((x, i) => ({ data: `data:image/${x.ext === "jpg" ? "jpeg" : x.ext};base64,${x.data}`, name: `stats-topstepx-${day}-${i + 1}.${x.ext}` }));
  }
  return { open, take, close, isOpen: () => !!win };
}
module.exports = { create, LOCAL, W, SCALE };
