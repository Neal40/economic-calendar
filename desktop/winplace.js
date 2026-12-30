// v1.209.0 : icône « Mes écrans » du Graphique : quelle fenêtre sur quel écran, et à quelle place. Calculs purs (testés par winplace.test.js) ; main.js pose les fenêtres.
//  - order(L)      : écrans de gauche à droite (puis de haut en bas), comme on les voit sur le bureau ;
//  - pick(L, s)    : écran voulu { id, i } : le même écran s'il est branché, sinon celui à la même place, sinon le dernier (écran débranché) ;
//  - rect(wa, p, e): place dans la zone de travail (sans la barre des tâches) : tout l'écran, une moitié ou un quart ; e = bord invisible des fenêtres Windows (7 px à
//                    gauche, à droite et en bas) : la fenêtre déborde d'autant pour que deux moitiés se touchent, comme avec Windows + flèche ;
//  - near(r)       : petite fenêtre au milieu de la place : posée d'abord là, elle prend l'échelle (100 %, 150 %…) du bon écran avant sa vraie taille ; c'est aussi la
//                    taille retrouvée quand on réduit une fenêtre agrandie.
"use strict";
const PLACES = ["full", "l", "r", "t", "b", "tl", "tr", "bl", "br"];
const order = (L) => (Array.isArray(L) ? L : []).slice().sort((a, b) => a.bounds.x - b.bounds.x || a.bounds.y - b.bounds.y);
function pick(L, s) {
  const S = order(L); if (!S.length) return null; s = s && typeof s === "object" ? s : {};
  return S.find((d) => s.id != null && d.id === s.id) || S[Math.max(0, Math.min(S.length - 1, Math.trunc(+s.i) || 0))];
}
function rect(wa, p, e) {
  const w2 = Math.floor(wa.width / 2), h2 = Math.floor(wa.height / 2), r = { x: wa.x, y: wa.y, width: wa.width, height: wa.height };
  if (!PLACES.includes(p) || p === "full") return r;
  if (p.includes("l")) r.width = w2; if (p.includes("r")) { r.x += w2; r.width -= w2; }
  if (p.includes("t")) r.height = h2; if (p.includes("b")) { r.y += h2; r.height -= h2; }
  if (e > 0) { r.x -= e; r.width += 2 * e; r.height += e; }
  return r;
}
const near = (r) => ({ x: Math.round(r.x + r.width / 4), y: Math.round(r.y + r.height / 4), width: Math.round(r.width / 2), height: Math.round(r.height / 2) });
module.exports = { PLACES, order, pick, rect, near };
