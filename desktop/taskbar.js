// v1.121.3 : identité Windows de l'app dans la barre des tâches, la recherche et le menu Démarrer (appelé par main.js au lancement).
// Testé par taskbar.test.js (shell / fs factices).
//
// L'exe portable se décompresse dans %TEMP% et s'y lance : pour Windows, la fenêtre ne venait pas de l'exe épinglé → icône séparée.
// main.js donne à toutes les fenêtres le même AppUserModelID (ID). Ici :
//  1. l'icône .ico (tailles 16 → 128 px en BMP : la barre des tâches ne lit pas les petites tailles compressées en PNG → icône blanche)
//     est recopiée hors de app.asar, dans userData : l'Explorateur ne lit pas l'archive ;
//  2. raccourci « Terminal ICT » du menu Démarrer avec cet AppUserModelID : nom et icône du groupe dans la barre des tâches,
//     résultat de la recherche Windows, et c'est lui que Windows épingle ;
//  3. les icônes déjà épinglées qui lancent l'app (même exe ou anciens exe) reçoivent le même AppUserModelID, la bonne cible et l'icône.
"use strict";
const path = require("path");

const ID = "com.nealict.economiccalendar";
const NAME = "Terminal ICT";
const norm = (p) => String(p || "").replace(/\//g, "\\").toLowerCase();

/** raccourci épinglé qui lance l'app : ce même exe, ou un ancien exe de l'app (EconomicCalendar.exe, Inner Circle Trader.exe ailleurs) */
function pinIsApp(target, exe) {
  const t = norm(target);
  return !!t && (t === norm(exe) || /(^|\\)(inner circle trader|economiccalendar)\.exe$/.test(t));
}

/** raccourci déjà à jour : on ne le réécrit pas (l'Explorateur rechargerait l'icône à chaque lancement) */
function lnkOk(s, o) {
  return !!s && norm(s.target) === norm(o.target) && s.appUserModelId === o.appUserModelId && norm(s.icon) === norm(o.icon)
    && (s.iconIndex || 0) === (o.iconIndex || 0) && (s.description || "") === o.description;
}

/**
 * exe = vrai .exe portable (PORTABLE_EXECUTABLE_FILE) ; icoSrc = icône dans app.asar ; userData ; appData = %APPDATA% (Roaming).
 * Renvoie { ico, startMenu, pins } : icône à utiliser, raccourci du menu Démarrer écrit ou non, icônes épinglées mises à jour.
 */
function setup({ exe, icoSrc, userData, appData, shell, fs }) {
  const res = { ico: exe, startMenu: false, pins: [] };
  if (!exe) return res; // pas l'exe portable (développement) : rien à épingler
  const ico = path.join(userData, "terminal-ict.ico");
  try {
    const b = fs.readFileSync(icoSrc);
    let same = false;
    try { same = fs.readFileSync(ico).equals(b); } catch (e) { /* pas encore copiée */ }
    if (!same) fs.writeFileSync(ico, b);
    res.ico = ico;
  } catch (e) { /* on garde l'icône de l'exe */ }
  const o = { target: exe, cwd: path.dirname(exe), description: NAME, icon: res.ico, iconIndex: 0, appUserModelId: ID };
  const read = (p) => { try { return shell.readShortcutLink(p); } catch (e) { return null; } };
  try {
    const p = path.join(appData, "Microsoft", "Windows", "Start Menu", "Programs", NAME + ".lnk"), cur = read(p);
    if (!lnkOk(cur, o)) res.startMenu = shell.writeShortcutLink(p, cur ? "update" : "create", o) !== false;
  } catch (e) { /* ignore */ }
  const dir = path.join(appData, "Microsoft", "Internet Explorer", "Quick Launch", "User Pinned", "TaskBar");
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => /\.lnk$/i.test(f)); } catch (e) { /* rien d'épinglé */ }
  for (const f of files) {
    const p = path.join(dir, f), s = read(p);
    try { if (s && pinIsApp(s.target, exe) && !lnkOk(s, o) && shell.writeShortcutLink(p, "update", o) !== false) res.pins.push(f); } catch (e) { /* on n'y touche pas */ }
  }
  return res;
}

module.exports = { ID, NAME, pinIsApp, lnkOk, setup };
