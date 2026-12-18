// v1.185.1 : base JSON du journal (journal-db.json : comptes et trades TopstepX).
// Lecture : fichier abîmé (coupure, disque) = la copie de secours « .backup.json » est lue à la place, au lieu d'un journal vide.
// Écriture : la copie de secours n'est remplacée que par un fichier lisible (un fichier abîmé est gardé à part dans « .abime.json »),
// puis le nouveau contenu est écrit d'un bloc (safefs : temporaire + renommage).
"use strict";
const fs = require("fs");
const SAFE = require("./safefs");

function create(fileFn, f = fs) {
  const file = () => (typeof fileFn === "function" ? fileFn() : fileFn);
  const side = (p, suffix) => p.replace(/\.json$/i, suffix + ".json");
  function read(def) {
    const p = file();
    try { return JSON.parse(f.readFileSync(p, "utf8")); } catch (e) {
      if (f.existsSync(p)) { try { return JSON.parse(f.readFileSync(side(p, ".backup"), "utf8")); } catch (x) { /* pas de copie lisible */ } }
      return typeof def === "function" ? def() : def;
    }
  }
  function write(d) {
    const p = file();
    try { if (f.existsSync(p)) { const raw = f.readFileSync(p, "utf8"); let ok = true; try { JSON.parse(raw); } catch (x) { ok = false; } f.writeFileSync(side(p, ok ? ".backup" : ".abime"), raw); } } catch (e) { /* la copie de secours est facultative */ }
    SAFE.writeAtomic(p, JSON.stringify(d), f);
  }
  return { read, write };
}

module.exports = { create };
