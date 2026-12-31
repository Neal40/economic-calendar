// v1.210.0 : touches qui marchent partout, même quand une autre app est devant (touches G d'un clavier, pavé de macros) : « Ouvrir mes écrans » et un raccourci par onglet.
// Calculs purs (testés par hotkeys.test.js) ; main.js les donne à Windows ou macOS (globalShortcut).
//  - accel(c, os)  : raccourci de l'app (« F15 », « Ctrl+Alt+Shift+K ») → format d'Electron, ou null s'il ne doit marcher que dans l'app. Une touche prise partout manque à toutes les autres apps :
//                    seulement F13 à F24 (absentes des claviers, les logiciels de touches G savent les envoyer), ou Ctrl + Alt + Maj + une touche. Ctrl + Alt seul = AltGr sur un clavier français (€, @, #) ;
//  - clean(L, os)  : liste { c, id, win } reçue de la page → une ligne par combinaison (la dernière gagne), avec son format Electron (acc) ;
//  - order(W, last): fenêtres à remettre devant, celle de l'onglet demandé en dernier : c'est elle qui garde le clavier.
"use strict";
const NAMED = { ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right", Enter: "Return", Space: "Space", Tab: "Tab", Backspace: "Backspace", Delete: "Delete", Insert: "Insert", Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown" };
const okWin = (w) => (/^ws-[\w-]{2,36}$/.test(String(w || "")) ? String(w) : "");
function accel(c, os) {
  const m = /^((?:(?:Ctrl|Alt|Shift)\+)*)([^+]+)$/.exec(String(c || "")); if (!m) return null;
  const mods = ["Ctrl", "Alt", "Shift"].filter((x) => m[1].includes(x + "+")), k = m[2], f = /^F([1-9]|1\d|2[0-4])$/.exec(k), key = f || /^[A-Z0-9]$/.test(k) ? k : Object.prototype.hasOwnProperty.call(NAMED, k) ? NAMED[k] : "";
  if (!key || !((f && +f[1] > 12) || mods.length === 3)) return null;
  return [...mods.map((x) => (x === "Ctrl" ? (os === "darwin" ? "CommandOrControl" : "Control") : x)), key].join("+");
}
function clean(L, os) {
  const M = new Map();
  for (const x of Array.isArray(L) ? L.slice(0, 200) : []) { const acc = x && typeof x.id === "string" && x.id && x.id.length < 200 ? accel(x.c, os) : null; if (acc) { M.delete(acc); M.set(acc, { acc, c: String(x.c), id: x.id, win: okWin(x.win) }); } }
  return [...M.values()];
}
const wins = (L) => [...new Set((Array.isArray(L) ? L : []).map(okWin).filter(Boolean))].slice(0, 12);
const order = (W, last) => [...W.filter((w) => w !== last), ...W.filter((w) => w === last)];
module.exports = { accel, clean, wins, order };
