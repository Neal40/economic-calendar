// v1.185.1 : journal-db.json : copie de secours jamais écrasée par un fichier abîmé, relue si le fichier principal est illisible
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path");
const { create } = require("./jsondb");
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), "jsondb-"));
const DEF = () => ({ comptes: [], trades: [], syncedAt: null });

test("écrit, garde la version d'avant en copie de secours", () => {
  const d = dir(), f = path.join(d, "journal-db.json"), db = create(() => f);
  assert.deepStrictEqual(db.read(DEF), DEF());
  db.write({ trades: [1] }); db.write({ trades: [1, 2] });
  assert.deepStrictEqual(db.read(DEF), { trades: [1, 2] });
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(d, "journal-db.backup.json"), "utf8")), { trades: [1] });
  assert.ok(!fs.existsSync(f + ".tmp"));
});

test("fichier abîmé : la copie de secours est lue, puis n'est pas écrasée par le fichier abîmé", () => {
  const d = dir(), f = path.join(d, "journal-db.json"), b = path.join(d, "journal-db.backup.json"), db = create(f);
  fs.writeFileSync(b, JSON.stringify({ trades: ["bon"] })); fs.writeFileSync(f, '{"trades":["coup'); // coupure en pleine écriture
  assert.deepStrictEqual(db.read(DEF), { trades: ["bon"] }, "lecture de la copie de secours au lieu d'un journal vide");
  db.write({ trades: ["bon", "nouveau"] });
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(b, "utf8")), { trades: ["bon"] }, "copie de secours intacte");
  assert.strictEqual(fs.readFileSync(path.join(d, "journal-db.abime.json"), "utf8"), '{"trades":["coup', "fichier abîmé gardé à part");
  assert.deepStrictEqual(db.read(DEF), { trades: ["bon", "nouveau"] });
});

test("rien de lisible : valeur par défaut", () => {
  const d = dir(), f = path.join(d, "journal-db.json"), db = create(f); fs.writeFileSync(f, "xx");
  assert.deepStrictEqual(db.read(DEF), DEF());
});
