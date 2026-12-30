const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path"), X = require("./excel");
test("écriture, remplacement, contenu refusé, fichier verrouillé", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "xl-")), x = X.make(path.join(d, "Excel")), zip = (n) => Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), Buffer.alloc(n)]);
  assert.strictEqual(x.info().at, 0); assert.strictEqual(x.write(new Uint8Array(zip(200))).size, 204); assert.strictEqual(x.write(zip(300)).size, 304);
  assert.strictEqual(x.write(Buffer.alloc(300)).reason, "format"); assert.strictEqual(x.info().size, 304);
  const r = fs.renameSync; fs.renameSync = () => { const e = new Error("x"); e.code = "EBUSY"; throw e; }; try { assert.strictEqual(x.write(zip(400)).reason, "open"); } finally { fs.renameSync = r; }
  assert.strictEqual(x.info().size, 304); assert.ok(!fs.existsSync(x.file + ".tmp"));
});
