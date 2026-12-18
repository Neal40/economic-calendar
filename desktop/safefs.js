// v1.183.12 : écriture sûre d'un petit fichier (réglages, état de la synchro, secrets chiffrés).
// Le contenu complet est écrit dans « fichier.tmp », envoyé sur le disque (fsync), puis renommé à la place de l'ancien :
// une coupure (app tuée, PC éteint) pendant l'écriture laisse l'ancien fichier entier au lieu d'un fichier coupé en deux.
// Renommage refusé par Windows (fichier tenu par un antivirus…) = écriture directe comme avant : la nouvelle valeur n'est jamais perdue.
"use strict";
const fs = require("fs");

function writeAtomic(file, data, f = fs) {
  const tmp = file + ".tmp", buf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), "utf8");
  let fd = null, stage = "write";
  try {
    fd = f.openSync(tmp, "w");
    for (let off = 0; off < buf.length; ) off += f.writeSync(fd, buf, off, buf.length - off);
    try { f.fsyncSync(fd); } catch (e) { /* disque sans fsync : on continue */ }
    f.closeSync(fd); fd = null;
    stage = "rename"; f.renameSync(tmp, file);
  } catch (e) {
    if (fd !== null) { try { f.closeSync(fd); } catch (x) { /* déjà fermé */ } }
    try { f.rmSync(tmp, { force: true }); } catch (x) { /* rien à retirer */ }
    if (stage === "rename" && /^(EPERM|EBUSY|EACCES|EXDEV)$/.test((e && e.code) || "")) { f.writeFileSync(file, buf); return; }
    throw e;
  }
}

module.exports = { writeAtomic };
