// Plan du jour (Laboratoire › Plan du jour) : les screens, un fichier image par screen, dans Bureau\Inner Circle Trader\Plans du jour\AAAA-MM\
// (hors de userData : la sauvegarde quotidienne, gardée 14 fois, ne les recopie pas). L'image est gardée telle quelle. Un screen retiré d'une page
// va dans Plans du jour\_supprimés\, il n'est jamais effacé. Les textes sont dans l'app (localStorage econcal-plans).
"use strict";
const fs = require("fs"), path = require("path"), { writeAtomic } = require("./safefs");
const NAME = /^(\d{4}-\d{2})-\d{2}_[a-z0-9-]{4,40}\.(png|jpg|webp|gif)$/, MAX = 40 * 1024 * 1024;
function make(dir) {
  const file = (n) => { const m = NAME.exec(String(n)); if (!m) throw new Error("nom de screen invalide"); return path.join(dir, m[1], m[0]); };
  return {
    dir,
    save(n, bytes) { const f = file(n), b = Buffer.from(bytes || []); if (!b.length) throw new Error("image vide"); if (b.length > MAX) throw new Error("image trop lourde (40 Mo au plus)"); fs.mkdirSync(path.dirname(f), { recursive: true }); writeAtomic(f, b); return String(n); },
    read(n) { const f = file(n); return fs.existsSync(f) ? fs.readFileSync(f) : null; },
    remove(n) { const f = file(n); if (!fs.existsSync(f)) return false; const bin = path.join(dir, "_supprimés"); fs.mkdirSync(bin, { recursive: true }); fs.renameSync(f, path.join(bin, String(n))); return true; },
  };
}
module.exports = { make, NAME, MAX };
