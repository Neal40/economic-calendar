// Page Excel : Bureau\Inner Circle Trader\Excel\Terminal ICT.xlsx, écrit par l'app (données de l'app → Excel, jamais l'inverse). Le contenu vient de xlsxMake (index.html).
const fs = require("fs"), path = require("path");
const NAME = "Terminal ICT.xlsx";
function make(dir) {
  const file = path.join(dir, NAME);
  return {
    dir, file,
    info() { try { const s = fs.statSync(file); return { ok: true, file, at: s.mtimeMs, size: s.size }; } catch (e) { return { ok: true, file, at: 0, size: 0 }; } },
    /** fichier ouvert dans Excel (Windows le verrouille) → { ok: false, reason: "open" }, l'ancien fichier reste entier */
    write(data) {
      const b = Buffer.from(data); if (b.length < 100 || b.length > 200e6 || b.readUInt32LE(0) !== 0x04034b50) return { ok: false, reason: "format" };
      const tmp = file + ".tmp";
      try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(tmp, b); fs.renameSync(tmp, file); return this.info(); }
      catch (e) { try { fs.unlinkSync(tmp); } catch (x) { /* ignore */ } return { ok: false, reason: ["EBUSY", "EPERM", "EACCES"].includes(e.code) ? "open" : String(e.message || e) }; }
    },
  };
}
module.exports = { make, NAME };
