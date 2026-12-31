// v1.211.0 : touches « afficher ou masquer » une autre app (TopstepX, Claude, Notion), sous Windows, même quand une autre fenêtre est devant.
//  1er appui : sa fenêtre passe devant (réduite : elle revient ; fermée : elle se lance). 2e appui : elle se réduit et la fenêtre d'avant revient.
//  L'app ne lit rien et n'écrit rien dans ces fenêtres : elle les montre ou les réduit, c'est tout. APPS = liste fixe : la page donne un nom de cette liste, jamais un programme ni un chemin.
//  - pick / make / hot : la logique, sans Windows (testée par winapps.test.js) ;
//  - native(file) : les fonctions de Windows (user32…), appelées avec koffi (vendor/koffi, copie figée). Jamais d'appel qui attend l'autre app : une fenêtre qui ne répond plus ne peut pas bloquer celle-ci ;
//  - extract : koffi.node recopié hors de app.asar (empreinte vérifiée), comme la bibliothèque TradingView ; findLnk : raccourci du menu Démarrer ou de la barre des tâches, pour lancer une app fermée.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const BROWSERS = ["brave.exe", "chrome.exe", "msedge.exe", "vivaldi.exe", "opera.exe", "firefox.exe"];
// exe : programme de la fenêtre ; title : pour un site, titre de sa fenêtre ; lnk : nom du raccourci ; pkg : identifiant de l'app installée depuis le Store ou un paquet MSIX (pas de fichier .lnk) ;
// url : lien qui ouvre l'app ; site : adresse connue de platforms.js
const APPS = {
  topstepx: { name: "TopstepX", exe: BROWSERS, title: /topstepx/i, lnk: "TopstepX", site: "topstepx" },
  claude: { name: "Claude", exe: ["claude.exe"], lnk: "Claude", pkg: "Claude_pzs8sxrjxfjjc!Claude", url: "claude://" },
  notion: { name: "Notion", exe: ["notion.exe"], lnk: "Notion", pkg: "com.notion.app.desktop.notion_87smfmv0eebam!com.notion.app.desktop.notion", url: "notion://" },
};
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const TAB = /(Brave|Chrome|Edge|Vivaldi|Opera|Firefox)$/; // onglet dans un navigateur (« TopstepX - Brave »), par opposition à la fenêtre d'app « TopstepX »
const SHELL = new Set(["Shell_TrayWnd", "Shell_SecondaryTrayWnd", "Progman", "WorkerW", "Windows.UI.Core.CoreWindow", "XamlExplorerHostIslandWindow", "ForegroundStaging", "MultitaskingViewFrame"]); // bureau, barre des tâches, menu Démarrer, Alt+Tab

/** vraie fenêtre d'une app : ni palette, ni surcouche transparente, ni fenêtre d'un autre bureau virtuel, ni le bureau ou la barre des tâches */
const real = (w) => !!w && !w.tool && !w.ghost && !w.cloaked && !!w.title && !SHELL.has(w.cls) && (w.min || (w.w >= 240 && w.h >= 160));

/** fenêtre de l'app, dans la liste des fenêtres (de la plus haute à la plus basse) : celle montrée la dernière fois, sinon la plus haute, sinon une réduite */
function pick(L, a, last) {
  const pk = a.pkg ? a.pkg.split("_")[0].toLowerCase() : "";
  let C = L.filter((w) => (a.exe.includes(w.exe) || (pk && w.pkg === pk)) && w.cls !== "ConsoleWindowClass" && real(w) && !w.owner && (!a.title || a.title.test(w.title)));
  for (const f of [(w) => w.box, a.title && ((w) => !TAB.test(w.title))]) { const S = f ? C.filter(f) : []; if (S.length) C = S; } // box = a un bouton « Réduire » : la fenêtre principale, pas un menu
  return C.find((w) => w.id === last) || C.find((w) => !w.min) || C[0] || null;
}

/** api : list() / front() / alive(id) / seen(id) / show(id, réduite) / hide(id, retour, devant) ; launch(id, app) → vrai si l'app a pu être lancée. Appuis à la suite : l'un après l'autre */
function make(api, launch, now, watchMs) {
  const LAST = {}, PREV = {}, RUN = {}, time = now || Date.now; let line = Promise.resolve(); // LAST : fenêtre montrée ; PREV : celle qui était devant juste avant ; RUN : heure du lancement
  // app lancée : sa fenêtre passe devant dès qu'elle arrive (12 s au plus), sauf si tu es déjà passé à autre chose
  const watch = (id, a, fg) => { let n = 0; const t = setInterval(() => { try { const w = pick(api.list(), a, 0); if (!w && ++n < 60) return; clearInterval(t); if (w && RUN[id] && api.front() === fg && w.id !== fg) Promise.resolve(api.show(w.id, w.min)).catch(() => {}); } catch (e) { clearInterval(t); } }, watchMs || 200); if (t.unref) t.unref(); };
  const before = (L, fg, id) => { const f = L.find((w) => w.id === fg); if (f && f.id !== id && !SHELL.has(f.cls) && !f.ghost) return f.id; const r = L.find((w) => w.id !== id && !w.min && real(w)); return r ? r.id : 0; };
  async function toggle(id) {
    if (!has(APPS, id)) return { ok: false, reason: "app" };
    const a = APPS[id], L = api.list(), fg = api.front(), w = pick(L, a, LAST[id]);
    if (!w) {
      const t = time(); if (RUN[id] && t - RUN[id] < 12000) return { ok: true, did: "wait", name: a.name }; // déjà lancée, sa fenêtre arrive
      RUN[id] = t; PREV[id] = before(L, fg, 0); const ok = await launch(id, a); if (ok) watch(id, a, fg); else RUN[id] = 0; return ok ? { ok: true, did: "launch", name: a.name } : { ok: false, reason: "absent", name: a.name };
    }
    RUN[id] = 0; LAST[id] = w.id;
    if (!w.min && (w.id === fg || api.seen(w.id))) { // déjà sous les yeux : elle se réduit ; elle avait le clavier : il repart à la fenêtre d'avant
      const p = PREV[id], back = w.id !== fg ? 0 : p && p !== w.id && api.alive(p) ? p : before(L, 0, w.id); delete PREV[id]; api.hide(w.id, back, w.id === fg); return { ok: true, did: "hide", name: a.name };
    }
    PREV[id] = before(L, fg, w.id); return { ok: await api.show(w.id, w.min), did: "show", name: a.name };
  }
  return (id) => (line = line.then(() => toggle(id)).catch((e) => ({ ok: false, reason: String((e && e.message) || e) })));
}

/** combinaison de l'app (« F16 », « Ctrl+Alt+Shift+K ») → { m, vk } pour RegisterHotKey, ou null. 0x4000 = sans répétition : gardée appuyée, la touche ne compte qu'une fois (globalShortcut d'Electron répète) */
const VK = { ArrowLeft: 0x25, ArrowUp: 0x26, ArrowRight: 0x27, ArrowDown: 0x28, Enter: 0x0d, Space: 0x20, Tab: 9, Backspace: 8, Delete: 0x2e, Insert: 0x2d, Home: 0x24, End: 0x23, PageUp: 0x21, PageDown: 0x22 };
function hot(c) {
  const m = /^((?:(?:Ctrl|Alt|Shift)\+)*)([^+]+)$/.exec(String(c || "")); if (!m) return null; const f = /^F([1-9]|1\d|2[0-4])$/.exec(m[2]), vk = f ? 0x6f + +f[1] : /^[A-Z0-9]$/.test(m[2]) ? m[2].charCodeAt(0) : has(VK, m[2]) ? VK[m[2]] : 0;
  return vk ? { m: 0x4000 + (m[1].includes("Alt+") ? 1 : 0) + (m[1].includes("Ctrl+") ? 2 : 0) + (m[1].includes("Shift+") ? 4 : 0), vk } : null;
}

/** les fonctions de Windows. Les identifiants de fenêtres sont des nombres ; aucune fonction de rappel (GetWindow au lieu d'EnumWindows) */
function native(file) {
  const K = require(file), U = K.load("user32.dll"), N = K.load("kernel32.dll"), D = K.load("dwmapi.dll"), f = (l, s) => l.func(s);
  const POINT = K.struct({ x: "int32", y: "int32" }), RECT = K.struct({ left: "int32", top: "int32", right: "int32", bottom: "int32" });
  const front = f(U, "intptr GetForegroundWindow()"), topW = f(U, "intptr GetTopWindow(intptr h)"), rel = f(U, "intptr GetWindow(intptr h, uint32 cmd)"), isW = f(U, "int IsWindow(intptr h)"), vis = f(U, "int IsWindowVisible(intptr h)"), ico = f(U, "int IsIconic(intptr h)");
  const text = f(U, "int GetWindowTextW(intptr h, void *b, int n)"), cls = f(U, "int GetClassNameW(intptr h, void *b, int n)"), pidOf = f(U, "uint32 GetWindowThreadProcessId(intptr h, void *p)"), long = f(U, "intptr GetWindowLongPtrW(intptr h, int i)");
  const rect = U.func("GetWindowRect", "int", ["intptr", K.out(K.pointer(RECT))]), at = U.func("WindowFromPoint", "intptr", [POINT]), root = f(U, "intptr GetAncestor(intptr h, uint32 f)");
  const fore = f(U, "int SetForegroundWindow(intptr h)"), showA = f(U, "int ShowWindowAsync(intptr h, int c)"), mouse = f(U, "void mouse_event(uint32 f, uint32 x, uint32 y, uint32 d, uintptr e)"), sw = f(U, "void SwitchToThisWindow(intptr h, int alt)"), reg = f(U, "int RegisterHotKey(intptr h, int id, uint32 m, uint32 vk)"), unreg = f(U, "int UnregisterHotKey(intptr h, int id)");
  const openP = f(N, "intptr OpenProcess(uint32 a, int i, uint32 p)"), closeH = f(N, "int CloseHandle(intptr h)"), nameP = f(N, "int QueryFullProcessImageNameW(intptr h, uint32 f, void *b, void *n)"), dwm = f(D, "int DwmGetWindowAttribute(intptr h, uint32 a, void *v, uint32 n)");
  const B = Buffer.alloc(2048), S = Buffer.alloc(4), str = (n) => B.toString("utf16le", 0, Math.max(0, n) * 2);
  const exeOf = (pid) => { const h = openP(0x1000, 0, pid); if (!h) return ""; try { S.writeUInt32LE(1000, 0); return nameP(h, 0, B, S) ? str(S.readUInt32LE(0)).toLowerCase() : ""; } finally { closeH(h); } }; // chemin complet, en minuscules
  const box = (h) => { const r = {}; return rect(h, r) ? r : { left: 0, top: 0, right: 0, bottom: 0 }; }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const list = () => { const L = [], P = new Map(); let h = topW(0);
    for (let i = 0; h && i < 3000; i++, h = rel(h, 2)) { if (!vis(h)) continue; const title = str(text(h, B, 1000)); if (!title) continue;
      S.writeUInt32LE(0, 0); pidOf(h, S); const pid = S.readUInt32LE(0); if (!P.has(pid)) { const x = exeOf(pid); P.set(pid, { exe: path.win32.basename(x), pkg: (/\\windowsapps\\([^\\_]+)_/.exec(x) || [])[1] || "" }); } S.writeUInt32LE(0, 0); const cl = dwm(h, 14, S, 4) === 0 ? S.readUInt32LE(0) : 0, ex = Number(long(h, -20)), st = Number(long(h, -16)), r = box(h);
      L.push({ id: h, title, ...P.get(pid), cls: str(cls(h, B, 300)), min: !!ico(h), w: r.right - r.left, h: r.bottom - r.top, owner: rel(h, 4) || 0, tool: !!(ex & 0x80), ghost: !!(ex & 0x20), cloaked: cl, box: !!(st & 0x20000) }); }
    return L; };
  return {
    list, front, alive: (h) => !!(isW(h) && vis(h) && !ico(h)), hotOn: (h, id, k) => !!reg(h, id, k.m, k.vk), hotOff: (h, id) => !!unreg(h, id),
    /** sous les yeux : au moins 3 points sur 5 de la fenêtre ne sont cachés par aucune autre */
    seen: (h) => { const r = box(h), w = r.right - r.left, t = r.bottom - r.top; return [[.5, .5], [.25, .25], [.75, .25], [.25, .75], [.75, .75]].filter(([x, y]) => { const p = at({ x: Math.round(r.left + w * x), y: Math.round(r.top + t * y) }); return p && root(p, 2) === h; }).length >= 3; },
    show: async (h, min) => { if (min) showA(h, 9); fore(h); // 9 = SW_RESTORE : retrouve sa taille, agrandie si elle l'était
      for (const ms of [30, 60, 120]) { await wait(ms); if (front() === h && !ico(h)) return true; if (ico(h)) showA(h, 9); mouse(1, 0, 0, 0, 0); fore(h); } // Windows a refusé : un mouvement de souris nul lui rend le droit de passer devant
      sw(h, 1); await wait(80); return !ico(h); },
    hide: (h, back, active) => { if (back) fore(back); showA(h, active && !back ? 6 : 7); }, // 7 = se réduit sans rien changer d'autre ; 6 = Windows met la suivante devant
  };
}

/** koffi.node hors de app.asar : userData\winapps\koffi-<empreinte>.node ; une autre version déjà là est retirée */
function extract(src, dir) {
  const b = fs.readFileSync(src), h = crypto.createHash("sha256").update(b).digest("hex"); if (h !== SHA) throw new Error("koffi.node : empreinte inattendue");
  const to = path.join(dir, "koffi-" + h.slice(0, 12) + ".node"); let ok = false; try { ok = crypto.createHash("sha256").update(fs.readFileSync(to)).digest("hex") === h; } catch (e) { /* pas encore copié */ }
  if (!ok) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(to, b); }
  try { for (const n of fs.readdirSync(dir)) if (/^koffi-.*\.node$/.test(n) && n !== path.basename(to)) fs.rmSync(path.join(dir, n), { force: true }); } catch (e) { /* encore utilisé : retiré la prochaine fois */ }
  return to;
}
const SHA = "9b218f4be2565231164c16f4d9b06d36f55b70ba05d4cbffad9e1c17226f7142", KOFFI = path.join(__dirname, "vendor", "koffi", "win32-x64", "koffi.node");

/** « <nom>.lnk » dans la barre des tâches, le menu Démarrer (3 niveaux) ou le Bureau ; "" si absent */
function findLnk(name, env, dirs) {
  const A = env.APPDATA || "", want = (name + ".lnk").toLowerCase(), D = dirs || [[path.join(A, "Microsoft", "Internet Explorer", "Quick Launch", "User Pinned", "TaskBar"), 0], [path.join(A, "Microsoft", "Windows", "Start Menu", "Programs"), 3], [path.join(env.ProgramData || "", "Microsoft", "Windows", "Start Menu", "Programs"), 3], [path.join(env.USERPROFILE || "", "Desktop"), 0]];
  const look = (d, n) => { let L; try { L = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return ""; } const f = L.find((x) => x.isFile() && x.name.toLowerCase() === want); if (f) return path.join(d, f.name);
    if (n > 0) for (const x of L) if (x.isDirectory()) { const r = look(path.join(d, x.name), n - 1); if (r) return r; } return ""; };
  for (const [d, n] of D) { const r = path.isAbsolute(d) ? look(d, n) : ""; if (r) return r; } return "";
}

/** app installée en paquet : argument d'explorer.exe qui la lance, ou "" si ce paquet n'est pas là (explorer ouvrirait Documents) */
function pkgArg(a, env, exists) { const d = env.LOCALAPPDATA || ""; return a.pkg && d && (exists || fs.existsSync)(path.join(d, "Packages", a.pkg.split("!")[0])) ? "shell:AppsFolder\\" + a.pkg : ""; }

module.exports = { APPS, pick, make, hot, native, extract, findLnk, pkgArg, KOFFI, SHA };
