// v1.179.0 : alertes ntfy et / ou Discord (desktop/push.js)
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("./push");

const HOOK = "https://discord.com/api/webhooks/123456/abcDEF-xyz_123";

test("norm : ancien format (une seule destination) et nouveau format (les deux)", () => {
  assert.deepEqual(P.norm({ via: "ntfy", topic: "ict-7k2m9x4qa1", server: "https://ntfy.sh/" }), { ntfy: { topic: "ict-7k2m9x4qa1", server: "https://ntfy.sh" } });
  assert.deepEqual(P.norm({ via: "discord", url: HOOK }), { discord: { url: HOOK } });
  assert.deepEqual(P.norm({ ntfy: { topic: "ict-7k2m9x4qa1", server: "https://ntfy.sh" }, discord: { url: HOOK } }), { ntfy: { topic: "ict-7k2m9x4qa1", server: "https://ntfy.sh" }, discord: { url: HOOK } });
  assert.deepEqual(P.norm(null), {});
  assert.deepEqual(P.norm({ via: "discord", url: "https://example.com/hook" }), {}, "adresse qui n'est pas un webhook Discord ignorée");
  assert.deepEqual(P.norm({ ntfy: { topic: "x" } }), {}, "sujet trop court ignoré");
});

test("check : formats vérifiés", () => {
  assert.deepEqual(P.check({ via: "discord", url: " " + HOOK + " " }), { via: "discord", c: { url: HOOK } });
  assert.equal(P.check({ via: "discord", url: "https://discord.com/api/webhooks/abc/def" }), null);
  assert.equal(P.check({ via: "discord", url: "http://discord.com/api/webhooks/1/abc" }), null);
  assert.deepEqual(P.check({ via: "discord", url: "https://ptb.discord.com/api/webhooks/1/a-b_C" }).via, "discord");
  assert.deepEqual(P.check({ via: "ntfy", topic: "ict-abcdef", server: "" }), { via: "ntfy", c: { topic: "ict-abcdef", server: "https://ntfy.sh" } });
  assert.deepEqual(P.check({ via: "ntfy", topic: "ict-abcdef", server: "https://mon.serveur.fr//" }).c.server, "https://mon.serveur.fr");
  assert.equal(P.check({ via: "ntfy", topic: "a b c d e f" }), null);
  assert.equal(P.check({ via: "ntfy", topic: "ict-abcdef", server: "https://x.fr/chemin" }), null);
  assert.equal(P.check({ via: "mail", url: HOOK }), null);
});

test("status : types et aperçus masqués seulement", () => {
  const s = P.status({ ntfy: { topic: "ict-7k2m9x4qa1", server: "https://ntfy.sh" }, discord: { url: HOOK } });
  assert.equal(s.ok, true);
  assert.deepEqual(s.list.map((x) => x.via), ["ntfy", "discord"]);
  assert.equal(s.hint, "ntfy (ntfy.sh/ict-…) et salon Discord (webhook …_123)");
  assert.ok(!JSON.stringify(s).includes("7k2m9x4qa1") && !JSON.stringify(s).includes("abcDEF"), "ni le sujet ni le jeton du webhook");
  assert.deepEqual(P.status({}), { ok: false, list: [], via: null, hint: "" });
  assert.equal(P.status({ discord: { url: HOOK } }).via, "discord");
});

test("request : ntfy inchangé, Discord = texte complet avec l'emoji du type, sans mention", () => {
  const n = P.request("ntfy", { topic: "ict-abcdef", server: "https://ntfy.sh" }, { kind: "news", title: "News rouge dans 5 min", body: "08:30 (New York) : CPI m/m", prio: "high", tag: "rotating_light" });
  assert.deepEqual(n, { url: "https://ntfy.sh", body: { topic: "ict-abcdef", title: "News rouge dans 5 min", message: "08:30 (New York) : CPI m/m", priority: 4, tags: ["rotating_light"] } });
  const d = P.request("discord", { url: HOOK }, { kind: "fj", title: "FinancialJuice · news rouge", body: "Iran : pas d'ouverture du détroit", prio: "high" });
  assert.equal(d.url, HOOK);
  assert.equal(d.body.content, "🚨 **FinancialJuice · news rouge**\nIran : pas d'ouverture du détroit");
  assert.deepEqual(d.body.allowed_mentions, { parse: [] });
  assert.equal(d.body.username, "Inner Circle Trader");
  assert.equal(P.request("discord", { url: HOOK }, { kind: "chart", title: "Alerte · NQH27", body: "OB H1\nPrix : 26312.25" }).body.content, "📈 **Alerte · NQH27**\nOB H1\nPrix : 26312.25");
  assert.equal(P.request("discord", { url: HOOK }, { kind: "kz", title: "Killzone NY AM", body: "" }).body.content, "⏰ **Killzone NY AM**");
  assert.ok(P.request("discord", { url: HOOK }, { kind: "rappel", title: "Opening Bell · 9h30 New York" }).body.content.startsWith("🔔 **Opening Bell"), "v1.185.0 : rappels à heure fixe");
  assert.ok(P.request("discord", { url: HOOK }, { kind: "close", title: "Clôture TopstepX à 16h10 (New York)" }).body.content.startsWith("⏳ **Clôture TopstepX"), "v1.181.0 : rappel de clôture");
  assert.ok(P.request("discord", { url: HOOK }, { kind: "?", title: "x" }).body.content.startsWith("🔔 "));
  assert.equal(P.request("ntfy", { topic: "ict-abcdef", server: "https://ntfy.sh" }, { title: "Killzone" }).body.priority, 3);
});

test("request Discord : mise en forme neutralisée, longueur bornée", () => {
  const d = P.request("discord", { url: HOOK }, { kind: "fj", title: "*BREAKING*", body: "# pas un titre\n- pas une liste\nS&P_500 ||spoiler|| @everyone" });
  assert.equal(d.body.content, "🚨 **\\*BREAKING\\***\n\\# pas un titre\n\\- pas une liste\nS&P\\_500 \\|\\|spoiler\\|\\| @everyone");
  assert.deepEqual(d.body.allowed_mentions, { parse: [] }, "@everyone ne prévient personne");
  assert.ok(P.request("discord", { url: HOOK }, { title: "t", body: "x".repeat(5000) }).body.content.length <= 1990);
  assert.equal(P.md("-0,3 % · 08:30 → 11:00"), "-0,3 % · 08:30 → 11:00", "un tiret collé n'est pas échappé");
});

test("summary : reçu si au moins une destination l'a reçu, échecs détaillés", () => {
  assert.deepEqual(P.summary([{ via: "ntfy", ok: true }, { via: "discord", ok: true }]), { ok: true, res: [{ via: "ntfy", ok: true }, { via: "discord", ok: true }], reason: "" });
  const s = P.summary([{ via: "ntfy", ok: true }, { via: "discord", ok: false, reason: "HTTP 404" }]);
  assert.equal(s.ok, true); assert.equal(s.reason, "Discord : HTTP 404");
  assert.equal(P.summary([{ via: "discord", ok: false, reason: "HTTP 401" }]).ok, false);
  assert.deepEqual(P.summary([]), { ok: false, res: [], reason: "non configuré" });
});
