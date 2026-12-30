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

test("v1.173.0 : appendBlocks : bloc dépliant avec texte en gras devant, plusieurs lignes et capture téléversée dedans", async () => {
  const { appendBlocks } = require("./notion"), calls = [];
  const fetchFn = async (url, o) => { calls.push({ url, method: o.method, body: o.body });
    if (url.endsWith("/file_uploads")) return { ok: true, status: 200, json: async () => ({ id: "fu1" }) };
    if (url.endsWith("/file_uploads/fu1/send")) return { ok: true, status: 200, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ results: [{ id: "tg1" }] }) }; };
  const png = "data:image/png;base64," + Buffer.from("png").toString("base64");
  const r = await appendBlocks("tok", fetchFn, "page1", [{ type: "toggle", bold: true, text: "📅 Mercredi 16 décembre · DOL REQH sur NQ", children: [{ type: "text", label: "Pourquoi", text: "ligne 1\nligne 2" }, { type: "image", data: png }] }]);
  assert.deepStrictEqual(r, { ids: ["tg1"] });
  const last = calls[calls.length - 1], body = JSON.parse(last.body), tg = body.children[0];
  assert.ok(last.url.endsWith("/blocks/page1/children") && last.method === "PATCH");
  assert.strictEqual(tg.type, "toggle"); assert.strictEqual(tg.toggle.rich_text[0].text.content, "📅 Mercredi 16 décembre · DOL REQH sur NQ"); assert.ok(tg.toggle.rich_text[0].annotations.bold);
  const K = tg.toggle.children; assert.strictEqual(K.length, 3);
  assert.deepStrictEqual(K[0].paragraph.rich_text.map((x) => [x.text.content, !!(x.annotations && x.annotations.bold)]), [["Pourquoi : ", true], ["ligne 1", false]]);
  assert.deepStrictEqual(K[1].paragraph.rich_text.map((x) => x.text.content), ["ligne 2"]);
  assert.deepStrictEqual(K[2].image.file_upload, { id: "fu1" });
  // un 2e niveau de bloc dépliant n'est pas envoyé comme tel (Notion : 2 niveaux par demande)
  calls.length = 0; await appendBlocks("tok", fetchFn, "page1", [{ type: "toggle", text: "a", children: [{ type: "toggle", text: "b", children: [] }] }]);
  assert.strictEqual(JSON.parse(calls[0].body).children[0].toggle.children[0].type, "paragraph");
});

test("v1.204.0 : queryDatabase dit combien de pages sont liées par relation (0 = fiche pas encore reliée à son compte)", async () => {
  const { queryDatabase } = require("./notion"), P = (id, rel) => ({ id, url: "u", icon: null, properties: { Name: { type: "title", title: [{ plain_text: id }] }, Compte: { type: "relation", relation: rel }, Time: { type: "number", number: 5 } } });
  const f = async (url) => ({ ok: true, status: 200, json: async () => (url.endsWith("/query") ? { results: [P("a", []), P("b", [{ id: "c1" }]), { id: "c", url: "u", icon: null, properties: { Time: { type: "number", number: 1 } } }], has_more: false } : { title: [{ plain_text: "T" }], properties: { Name: { type: "title", title: {} }, Compte: { type: "relation", relation: {} }, Time: { type: "number", number: {} } } }) });
  const r = await queryDatabase("t", f, "D");
  assert.deepStrictEqual(r.rows.map((x) => [x._id, x.Compte ?? null, x._rel ?? null, x.Time]), [["a", null, { Compte: 0 }, 5], ["b", null, { Compte: 1 }, 5], ["c", null, null, 1]]);
});

test("writeMany : schéma lu une fois, création / mise à jour, relation, 429 réessayé, erreur sans nouvel essai", async () => {
  const calls = []; let n429 = 0;
  const f = async (url, o) => { calls.push([o.method, url.replace("https://api.notion.com/v1", ""), o.body ? JSON.parse(o.body) : null]); const R = (st, j) => ({ ok: st < 400, status: st, json: async () => j });
    if (url.includes("/databases/")) return R(200, { properties: { Nom: { type: "title" }, Compte: { type: "relation" }, Détail: { type: "rich_text" } } });
    if (o.body.includes("lent") && n429++ < 1) return R(429, { message: "slow" }); if (o.body.includes("casse")) return R(400, { message: "non" }); return R(200, { id: "p" + calls.length, url: "u" }); };
  const r = await require("./notion").writeMany("t", f, "db", [{ props: { Nom: "lent", Compte: ["c1"], Détail: "x".repeat(4500), Inconnu: 1 } }, { id: "z", props: { Nom: "b" } }, { props: { Nom: "casse" } }], async () => {});
  assert.deepEqual(r.map((x) => x.ok), [true, true, false]); assert.equal(calls.filter((c) => c[1].startsWith("/databases/")).length, 1); assert.equal(calls.filter((c) => c[1] === "/pages").length, 3);
  assert.deepEqual(calls[1][2].properties.Compte, { relation: [{ id: "c1" }] }); assert.deepEqual(calls[1][2].properties.Détail.rich_text.map((x) => x.text.content.length), [2000, 2000, 500]); assert.equal(calls[1][2].properties.Inconnu, undefined); assert.equal(calls[3][0], "PATCH");
});

test("v1.199.0 : pageShots : screens ajoutés à une fiche vide, gardés s'il y en a déjà, remplacés seulement sur une fiche sans texte", async () => {
  const { pageShots } = require("./notion"), P = "a".repeat(32), im = [1, 2, 3].map((i) => ({ data: "data:image/png;base64,QUJD", name: `s${i}.png` }));
  const fake = (kids, first429) => { const log = []; let up = 0, hit = first429 ? 1 : 0; const f = async (url, o) => { const m = o.method, path = url.replace("https://api.notion.com/v1", ""); log.push(m + " " + path.replace(P, "P").replace(/\?.*/, ""));
      if (hit) { hit = 0; return { ok: false, status: 429, json: async () => ({ message: "trop" }) }; }
      if (path.endsWith("/file_uploads")) return { ok: true, status: 200, json: async () => ({ id: "f" + ++up }) };
      if (m === "PATCH") f.bodies.push(JSON.parse(o.body)); return { ok: true, status: 200, json: async () => (m === "GET" ? { results: kids, has_more: false } : {}) }; }; f.log = log; f.bodies = []; return f; };
  const img = (id) => ({ id, type: "image" }), txt = (id, t) => ({ id, type: "paragraph", paragraph: { rich_text: t ? [{ plain_text: t }] : [] } }), nap = async () => {}; let n = 0; const take = async () => (n++, im);
  let f = fake([txt("v", "")], true), r = await pageShots("t", f, P, "Screens", take, false, nap);
  assert.deepStrictEqual(r, { n: 3 }); assert.deepStrictEqual(f.bodies[0].children.map((b) => b.image.file_upload.id), ["f1", "f2", "f3"]); assert.deepStrictEqual(f.bodies[1], { properties: { Screens: { number: 3 } } }); assert.strictEqual(f.log.filter((x) => x.startsWith("DELETE")).length, 0);
  f = fake([img("i1"), txt("t1", "ma note")]); r = await pageShots("t", f, P, "Screens", take, true, nap); // refaire demandé, mais tu as écrit dans la fiche : rien ne bouge
  assert.deepStrictEqual([r, n, f.log], [{ n: 1, kept: true }, 1, ["GET /blocks/P/children", "PATCH /pages/P"]]);
  f = fake([img("i1"), img("i2")]); r = await pageShots("t", f, P, "Screens", take, true, nap);
  assert.deepStrictEqual([r, n, f.log.filter((x) => x.startsWith("DELETE"))], [{ n: 3 }, 2, ["DELETE /blocks/i1", "DELETE /blocks/i2"]]); assert.ok(f.log.indexOf("DELETE /blocks/i1") > f.log.indexOf("PATCH /blocks/P/children"));
  f = fake([]); assert.deepStrictEqual([await pageShots("t", f, P, "Screens", async () => [], false, nap), f.log], [{ n: 0 }, ["GET /blocks/P/children"]]);
});
