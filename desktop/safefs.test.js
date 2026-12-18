// v1.183.12 : écriture sûre (fichier temporaire puis renommage)
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path");
const { writeAtomic } = require("./safefs");
const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), "safefs-"));

test("écrit le contenu complet et ne laisse pas de fichier .tmp", () => {
  const d = tmpDir(), f = path.join(d, "etat.json");
  writeAtomic(f, JSON.stringify({ a: 1 })); assert.deepStrictEqual(JSON.parse(fs.readFileSync(f, "utf8")), { a: 1 });
  writeAtomic(f, Buffer.from([1, 2, 3])); assert.deepStrictEqual([...fs.readFileSync(f)], [1, 2, 3]);
  assert.ok(!fs.existsSync(f + ".tmp"));
});

test("coupure pendant l'écriture : l'ancien fichier reste entier", () => {
  const d = tmpDir(), f = path.join(d, "data-state.json"); fs.writeFileSync(f, '{"NQ":{"m1Last":1796900000}}');
  let n = 0; const crash = Object.assign({}, fs, { writeSync: (fd, buf, off, len) => { if (n++) throw Object.assign(new Error("coupure"), { code: "EIO" }); return fs.writeSync(fd, buf, off, Math.min(len, 5)); } });
  assert.throws(() => writeAtomic(f, JSON.stringify({ NQ: { m1Last: 1797000000, plein: "x".repeat(100) } }), crash), /coupure/);
  assert.strictEqual(fs.readFileSync(f, "utf8"), '{"NQ":{"m1Last":1796900000}}');
  assert.ok(!fs.existsSync(f + ".tmp"));
});

test("renommage refusé par Windows (EPERM) : écriture directe, la nouvelle valeur est gardée", () => {
  const d = tmpDir(), f = path.join(d, "gpu.json"); fs.writeFileSync(f, '{"off":false}');
  const lock = Object.assign({}, fs, { renameSync: () => { throw Object.assign(new Error("EPERM: operation not permitted, rename"), { code: "EPERM" }); } });
  writeAtomic(f, '{"off":true}', lock);
  assert.strictEqual(fs.readFileSync(f, "utf8"), '{"off":true}'); assert.ok(!fs.existsSync(f + ".tmp"));
});

test("autre erreur au renommage : remontée, ancien fichier intact", () => {
  const d = tmpDir(), f = path.join(d, "x.json"); fs.writeFileSync(f, "ancien");
  const bad = Object.assign({}, fs, { renameSync: () => { throw Object.assign(new Error("ENOSPC"), { code: "ENOSPC" }); } });
  assert.throws(() => writeAtomic(f, "nouveau", bad), /ENOSPC/); assert.strictEqual(fs.readFileSync(f, "utf8"), "ancien");
});
