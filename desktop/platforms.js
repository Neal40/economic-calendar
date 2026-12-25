// v1.190.0 : ouvre TopstepX ou Tradovate dans sa propre fenêtre, avec le navigateur choisi (Chrome, Brave, Edge…).
//  Le vrai site, dans le vrai navigateur, avec la session de l'utilisateur : l'app n'y lit rien et n'y envoie rien.
//  Seules les adresses de SITES peuvent s'ouvrir, et seulement avec un navigateur trouvé sur le PC (jamais un chemin venu de la page).
"use strict";
const path = require("path");

const SITES = { topstepx: "https://www.topstepx.com/trade", tradovate: "https://trader.tradovate.com/welcome" };
// app : le navigateur sait ouvrir une fenêtre sans onglets (--app=…) ; sinon nouvelle fenêtre normale
const WIN = [
  ["chrome", "Google Chrome", true, ["Google", "Chrome", "Application", "chrome.exe"]],
  ["brave", "Brave", true, ["BraveSoftware", "Brave-Browser", "Application", "brave.exe"]],
  ["edge", "Microsoft Edge", true, ["Microsoft", "Edge", "Application", "msedge.exe"]],
  ["vivaldi", "Vivaldi", true, ["Vivaldi", "Application", "vivaldi.exe"]],
  ["opera", "Opera", false, ["Programs", "Opera", "opera.exe"]],
  ["operagx", "Opera GX", false, ["Programs", "Opera GX", "opera.exe"]],
  ["firefox", "Firefox", false, ["Mozilla Firefox", "firefox.exe"]],
];
const MAC = [["chrome", "Google Chrome", true], ["brave", "Brave Browser", true], ["edge", "Microsoft Edge", true], ["vivaldi", "Vivaldi", true], ["opera", "Opera", false], ["firefox", "Firefox", false]];

/** Navigateurs installés : [{ id, name, app, exe }] */
function browsers({ platform, env, exists }) {
  if (platform === "win32") {
    const roots = [env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA].filter(Boolean);
    return WIN.map(([id, name, app, rel]) => { const exe = roots.map((r) => path.win32.join(r, ...rel)).find(exists); return exe ? { id, name, app, exe } : null; }).filter(Boolean);
  }
  if (platform === "darwin") return MAC.filter(([, name]) => exists(`/Applications/${name}.app`)).map(([id, name, app]) => ({ id, name, app, exe: name }));
  return [];
}

/** Commande à lancer pour ce site et ce navigateur, ou null (navigateur par défaut). */
function command(platform, b, url) {
  if (!b) return null;
  const args = b.app ? [`--app=${url}`] : b.id === "firefox" ? ["-new-window", url] : ["--new-window", url];
  return platform === "darwin" ? { cmd: "open", args: ["-na", b.exe, "--args", ...args] } : { cmd: b.exe, args };
}

/** Ouvre le site. Navigateur désinstallé ou refusé : navigateur par défaut (used = "default"). */
async function open(site, browserId, { platform, env, exists, spawn, openExternal }) {
  const url = Object.prototype.hasOwnProperty.call(SITES, site) ? SITES[site] : null; if (!url) return { ok: false, reason: "site" };
  const b = browsers({ platform, env, exists }).find((x) => x.id === browserId), c = command(platform, b, url);
  if (c) {
    const ok = await new Promise((res) => { try { const p = spawn(c.cmd, c.args, { detached: true, stdio: "ignore" }); p.once("error", () => res(false)); p.once("spawn", () => { p.unref(); res(true); }); } catch (e) { res(false); } });
    if (ok) return { ok: true, used: b.id };
  }
  await openExternal(url); return { ok: true, used: "default" };
}

module.exports = { SITES, browsers, command, open };
