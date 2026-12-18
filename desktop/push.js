/* v1.146.0 / v1.179.0 : alertes sur le téléphone (appli ntfy) et / ou dans un salon Discord (webhook), les deux à la fois.
   Fonctions pures, testées par push.test.js et comparées au bloc pushCore d'index.html (version web) par tools/check.js.
   main.js lit / écrit le réglage chiffré (push.bin) et envoie : le sujet ntfy et l'adresse du webhook ne repassent jamais au renderer.
   Le code envoie des rappels : il ne passe aucun ordre. */
"use strict";

const VIAS = ["ntfy", "discord"];
const RX = { discord: /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/, topic: /^[\w-]{6,64}$/, server: /^https:\/\/[^\s/?#]+$/ };
// Discord : un emoji par type d'alerte (ntfy affiche déjà ses tags en emoji)
const EMO = { chart: "📈", news: "📅", fj: "🚨", kz: "⏰", close: "⏳", rappel: "🔔", test: "✅" };

/** Réglage enregistré → { ntfy?: { topic, server }, discord?: { url } }. Relit l'ancien format (v1.146 → v1.178) { via, … }. */
function norm(c) {
  const o = {}; if (!c || typeof c !== "object") return o;
  const nt = c.ntfy || (c.via === "ntfy" ? c : null), dc = c.discord || (c.via === "discord" ? c : null);
  if (nt && RX.topic.test(String(nt.topic || ""))) o.ntfy = { topic: String(nt.topic), server: String(nt.server || "https://ntfy.sh").replace(/\/+$/, "") };
  if (dc && RX.discord.test(String(dc.url || ""))) o.discord = { url: String(dc.url) };
  return o;
}

/** Destination saisie { via: "ntfy", topic, server } ou { via: "discord", url } → { via, c } nettoyée, ou null si le format est faux. */
function check(x) {
  x = x || {};
  if (x.via === "discord") { const u = String(x.url || "").trim(); return RX.discord.test(u) ? { via: "discord", c: { url: u } } : null; }
  if (x.via === "ntfy") {
    const t = String(x.topic || "").trim(), sv = String(x.server || "https://ntfy.sh").trim().replace(/\/+$/, "");
    return RX.topic.test(t) && RX.server.test(sv) ? { via: "ntfy", c: { topic: t, server: sv } } : null; }
  return null;
}

/** Aperçu masqué d'une destination (seule chose montrée dans l'app). */
const hint = (via, c) => (via === "discord" ? "salon Discord (webhook …" + String(c.url).slice(-4) + ")" : "ntfy (" + String(c.server).replace(/^https:\/\//, "") + "/" + String(c.topic).slice(0, 4) + "…)");

/** État pour l'app : { ok, list: [{ via, hint }], via (la 1re), hint (toutes) }. */
function status(o) {
  o = o || {}; const list = VIAS.filter((v) => o[v]).map((v) => ({ via: v, hint: hint(v, o[v]) }));
  return { ok: list.length > 0, list, via: list.length ? list[0].via : null, hint: list.map((x) => x.hint).join(" et ") };
}

// Discord : caractères de mise en forme rendus tels quels (un « *** » ou un « # » en début de ligne ne doit rien formater)
const md = (s) => String(s).replace(/[\\*_~`|]/g, "\\$&").replace(/^([#>-])(?=\s)/gm, "\\$1");

/** Requête d'envoi de l'alerte m = { kind, title, body, prio, tag } vers une destination → { url, body } (body à envoyer en JSON). */
function request(via, c, m) {
  m = m || {}; const title = String(m.title || "Inner Circle Trader").slice(0, 150), body = String(m.body || "").slice(0, 1500);
  if (via === "discord") { // texte complet dans le message : la notification du téléphone l'affiche en entier ; jamais de mention (@everyone…)
    const e = EMO[m.kind] || "🔔";
    return { url: c.url, body: { username: "Inner Circle Trader", content: (e + " **" + md(title) + "**" + (body ? "\n" + md(body) : "")).slice(0, 1990), allowed_mentions: { parse: [] } } }; }
  return { url: c.server, body: { topic: c.topic, title, message: body || title, priority: m.prio === "high" ? 4 : 3, tags: [String(m.tag || "bell")] } };
}

/** Résultat de plusieurs envois [{ via, ok, reason }] → { ok (au moins une destination l'a reçu), res, reason (échecs) }. */
function summary(res) {
  res = res || []; const bad = res.filter((x) => !x.ok);
  return { ok: res.length > 0 && bad.length < res.length, res, reason: res.length ? bad.map((x) => (x.via === "discord" ? "Discord" : "ntfy") + " : " + (x.reason || "échec")).join(" · ") : "non configuré" };
}

module.exports = { VIAS, RX, EMO, norm, check, hint, status, md, request, summary };
