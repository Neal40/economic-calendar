const test = require("node:test"), assert = require("node:assert");
const { changedSince } = require("./notion");

// faux Notion : une base dont la dernière modif date de 10:00 (arrondie à la minute comme Notion), pages = ids
const fake = (ids) => async (url) => ({ ok: true, json: async () => (url.includes("filter_properties")
  ? { results: ids.map((id) => ({ id })), has_more: false }
  : { results: [{ id: ids[0], last_edited_time: "2026-11-07T10:00:00.000Z" }] }) });

test("changedSince : modif dans la minute de la dernière synchro détectée", async () => {
  const r = await changedSince("t", fake(["a", "b"]), [{ db: "D" }], "2026-11-07T10:00:30Z");
  assert.strictEqual(r.changed, true);
});

test("changedSince : rien de nouveau -> pas de changement", async () => {
  const r = await changedSince("t", fake(["a", "b"]), [{ db: "D", ids: ["a", "b"] }], "2026-11-07T10:05:00Z");
  assert.strictEqual(r.changed, false);
});

test("changedSince : ligne supprimée dans Notion détectée via la liste des IDs", async () => {
  const r = await changedSince("t", fake(["a"]), [{ db: "D", ids: ["a", "b"] }], "2026-11-07T10:05:00Z");
  assert.strictEqual(r.changed, true); assert.strictEqual(r.list, true);
});

test("access : page partagée / pas partagée / lecture décochée / id invalide ; secret refusé = erreur (v1.140.0)", async () => {
  const { access } = require("./notion");
  const OK = "1fcd85a64009804cabb2de13139418e8", NO = "2e0d85a640098042b2b6f4e457a34e42", RO = "40cd85a6400980279ba4fffc1f12d785";
  const seen = [];
  const f = async (url) => { seen.push(url); const st = url.includes(NO) ? 404 : url.includes(RO) ? 403 : 200;
    return { ok: st === 200, status: st, json: async () => (st === 200 ? { id: "x" } : { message: "err " + st }) }; };
  const r = await access("t", f, [{ id: OK }, { id: NO }, { id: "40cd85a6-4009-8027-9ba4-fffc1f12d785", db: true }, { id: "../users" }]);
  assert.deepStrictEqual(r.map((x) => [x.ok, x.reason || ""]), [[true, ""], [false, "access"], [false, "read"], [false, "id"]]);
  assert.ok(seen[2].includes("/databases/" + RO)); assert.strictEqual(seen.length, 3);
  const bad = async () => ({ ok: false, status: 401, json: async () => ({ message: "API token is invalid." }) });
  await assert.rejects(access("t", bad, [{ id: OK }]), (e) => e.status === 401);
});
