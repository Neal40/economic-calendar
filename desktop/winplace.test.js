// node desktop/winplace.test.js
const assert = require("assert"), W = require("./winplace");
const A = { id: 11, bounds: { x: 0, y: 0, width: 2560, height: 1440 } }, B = { id: 22, bounds: { x: -1920, y: 200, width: 1920, height: 1080 } }, C = { id: 33, bounds: { x: 0, y: -1080, width: 1920, height: 1080 } }, ids = (L) => L.map((d) => d.id);
// de gauche à droite, puis de haut en bas ; la liste reçue n'est pas modifiée
const L = [A, B, C]; assert.deepStrictEqual(ids(W.order(L)), [22, 33, 11]); assert.deepStrictEqual(ids(L), [11, 22, 33]); assert.deepStrictEqual(W.order(null), []);
// le même écran, sinon la même place, sinon le dernier
assert.strictEqual(W.pick(L, { id: 11, i: 0 }).id, 11); assert.strictEqual(W.pick(L, { id: 99, i: 1 }).id, 33); assert.strictEqual(W.pick([A], { id: 22, i: 2 }).id, 11); assert.strictEqual(W.pick(L, { i: -3 }).id, 22);
assert.strictEqual(W.pick(L, null).id, 22); assert.strictEqual(W.pick(L, { i: "abc" }).id, 22); assert.strictEqual(W.pick([], { i: 0 }), null);
// places : les moitiés et les quarts couvrent tout l'écran, sans trou ni chevauchement, même avec une taille impaire
const wa = { x: -1921, y: 40, width: 1921, height: 1041 }, area = (r) => r.width * r.height, all = area(wa), sum = (P) => P.reduce((s, p) => s + area(W.rect(wa, p)), 0);
assert.deepStrictEqual(W.rect(wa, "full"), wa); assert.deepStrictEqual(W.rect(wa, "nimporte"), wa); assert.deepStrictEqual(W.rect(wa, undefined), wa);
for (const P of [["l", "r"], ["t", "b"], ["tl", "tr", "bl", "br"]]) assert.strictEqual(sum(P), all, P.join());
assert.deepStrictEqual(W.rect(wa, "r"), { x: -961, y: 40, width: 961, height: 1041 }); assert.deepStrictEqual(W.rect(wa, "bl"), { x: -1921, y: 560, width: 960, height: 521 });
for (const p of W.PLACES) { const r = W.rect(wa, p), n = W.near(r); assert.ok(r.x >= wa.x && r.y >= wa.y && r.x + r.width <= wa.x + wa.width && r.y + r.height <= wa.y + wa.height, p); assert.ok(n.x >= r.x && n.y >= r.y && n.x + n.width <= r.x + r.width + 1 && n.y + n.height <= r.y + r.height + 1, p); }
// bords invisibles de Windows : les parties visibles se touchent exactement ; rien ne change pour une fenêtre agrandie
{ const e = 7, a = W.rect(wa, "l", e), b = W.rect(wa, "r", e), h = W.rect(wa, "t", e), l = W.rect(wa, "b", e); assert.strictEqual(a.x + a.width - e, b.x + e); assert.strictEqual(h.y + h.height - e, l.y); assert.strictEqual(l.y + l.height - e, wa.y + wa.height); assert.strictEqual(b.x + b.width - e, wa.x + wa.width);
  assert.deepStrictEqual(W.rect(wa, "full", e), wa); assert.deepStrictEqual(W.rect(wa, "l", 0), W.rect(wa, "l")); }
console.log("✓ winplace.js OK");
