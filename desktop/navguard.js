// v1.183.12 : liens et navigation des fenêtres de l'app (fenêtre principale, « Ouvrir une nouvelle fenêtre »).
//  - extOk(url) : seuls les liens web (http, https) et mailto partent vers le navigateur du PC (shell.openExternal) ;
//    file:, javascript:, ms-msdt:, search-ms:… (un lien venu de Notion, de Forex Factory ou des news) sont ignorés.
//  - sameDoc(cur, url) : même page index.html (rechargement, #vue) : la fenêtre de l'app ne quitte jamais sa page,
//    sinon une autre page (fichier lâché sur la fenêtre, lien sans target) aurait accès au pont window.desktop.
//  - guard(wc, shell, appUrl) : branche les deux sur un webContents.
"use strict";

function extOk(u) {
  try { const p = new URL(String(u)).protocol; return p === "https:" || p === "http:" || p === "mailto:"; } catch (e) { return false; }
}
function docOf(u) {
  try { const x = new URL(String(u)); if (x.protocol !== "file:") return null; x.hash = ""; x.search = ""; return x.href; } catch (e) { return null; }
}
function sameDoc(cur, u) { const a = docOf(cur), b = docOf(u); return !!a && a === b; }

function guard(wc, shell, appUrl) {
  wc.setWindowOpenHandler(({ url }) => { if (extOk(url)) shell.openExternal(url); return { action: "deny" }; });
  wc.on("will-navigate", (ev, url0) => {
    const url = (ev && typeof ev.url === "string" && ev.url) || url0; // Electron récent : details.url (l'argument url est déprécié)
    if (sameDoc(wc.getURL(), url) || (appUrl && sameDoc(appUrl, url))) return; // rechargement, autre #vue de l'app
    ev.preventDefault(); if (extOk(url)) shell.openExternal(url);
  });
}

module.exports = { extOk, sameDoc, guard };
