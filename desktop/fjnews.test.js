const test = require("node:test"), assert = require("node:assert");
const { parse } = require("./fjnews");
const item = (id, cls, title, time, labels = []) => `<div class="col-xs-12 infinite-item headline-item" data-headlineid="${id}"><div class="media feedWrap${cls}"><div class="media-body"><p class="headline-title"><span class="headline-title-nolink">${title}</span></p><p class="time">${time}</p>${labels.map((l) => `<span class="news-label">${l}</span>`).join("")}<ul class="social-nav" data-link="https://www.financialjuice.com/News/${id}/x.aspx"></ul></div></div></div>`;
test("parse : headlines du widget, rouges (active / active-critical), texte décodé, la plus récente d'abord", () => {
  const h = "<html>" + item(9897234, "  active-critical", "Iran&#39;s IRGC claims 4 oil tankers hit mines in Hormuz", "17:59 Dec 16", ["Energy", "Oil"])
    + item(9897306, "  ", "Le Pen would beat Lisnard 51/49 &amp; more", "18:57 Dec 16") + item(9897100, " active", "UK Manufacturing PMI Flash Actual 51.5 (Forecast 52.9, Previous 53.0)", "10:30 Dec 16") + "</html>";
  const L = parse(h);
  assert.deepStrictEqual(L.map((x) => [x.id, x.red]), [[9897306, false], [9897234, true], [9897100, true]]);
  assert.strictEqual(L[1].title, "Iran's IRGC claims 4 oil tankers hit mines in Hormuz"); assert.deepStrictEqual(L[1].labels, ["Energy", "Oil"]);
  assert.strictEqual(L[0].title, "Le Pen would beat Lisnard 51/49 & more"); assert.strictEqual(L[1].url, "https://www.financialjuice.com/News/9897234/x.aspx"); assert.strictEqual(L[1].time, "17:59 Dec 16");
  assert.deepStrictEqual(parse(""), []); assert.deepStrictEqual(parse('data-headlineid="x"'), []);
});
