// node desktop/plans.test.js
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path");
const { make, MAX } = require("./plans");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "plans-")), P = make(path.join(dir, "Plans du jour")), n = "2026-12-30_091205-k3f9.png";
// rien n'est créé tant qu'aucun screen n'est posé
assert.strictEqual(P.read(n), null); assert.strictEqual(P.remove(n), false); assert.ok(!fs.existsSync(P.dir));
// image gardée telle quelle, rangée par mois
const img = new Uint8Array([137, 80, 78, 71, 0, 255, 1]); assert.strictEqual(P.save(n, img), n);
assert.ok(fs.existsSync(path.join(P.dir, "2026-12", n))); assert.deepStrictEqual([...P.read(n)], [...img]);
assert.deepStrictEqual(fs.readdirSync(path.join(P.dir, "2026-12")), [n]); // pas de fichier temporaire oublié
// retiré = déplacé, jamais effacé
assert.ok(P.remove(n)); assert.strictEqual(P.read(n), null); assert.deepStrictEqual([...fs.readFileSync(path.join(P.dir, "_supprimés", n))], [...img]);
// noms venus d'ailleurs refusés (jamais hors du dossier), image vide ou trop lourde refusée
for (const bad of ["../x.png", "..\\..\\x.png", "2026-12-30_a/../../b.png", "2026-12-30_abcd.exe", "C:\\x.png", "", null, "2026-12-30_abcd.png\0", "2026-12-30_AB CD.png"]) { assert.throws(() => P.save(bad, img), /invalide/); assert.throws(() => P.read(bad), /invalide/); assert.throws(() => P.remove(bad), /invalide/); }
assert.throws(() => P.save(n, new Uint8Array(0)), /vide/); assert.throws(() => P.save(n, { length: 0 }), /vide/);
assert.throws(() => P.save(n, Buffer.alloc(MAX + 1)), /trop lourde/);
fs.rmSync(dir, { recursive: true, force: true });
console.log("✓ plans.js OK");
