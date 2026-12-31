// node desktop/hotkeys.test.js
const assert = require("assert"), H = require("./hotkeys"), W = "win32";
// partout : F13 à F24, ou Ctrl + Alt + Maj + une touche
assert.strictEqual(H.accel("F13", W), "F13"); assert.strictEqual(H.accel("F24", W), "F24"); assert.strictEqual(H.accel("Shift+F15", W), "Shift+F15"); assert.strictEqual(H.accel("Ctrl+Alt+Shift+K", W), "Control+Alt+Shift+K");
assert.strictEqual(H.accel("Ctrl+Alt+Shift+F4", W), "Control+Alt+Shift+F4"); assert.strictEqual(H.accel("Ctrl+Alt+Shift+ArrowUp", W), "Control+Alt+Shift+Up"); assert.strictEqual(H.accel("Ctrl+Alt+Shift+Enter", "darwin"), "CommandOrControl+Alt+Shift+Return");
// seulement dans l'app : tout ce qui sert ailleurs (taper du texte, AltGr, raccourcis de Windows et de Chrome)
for (const c of ["N", "1", "F5", "F12", "F25", "F0", "Tab", "Alt+Tab", "Ctrl+C", "Ctrl+Shift+T", "Ctrl+Alt+E", "Ctrl+Alt+0", "Alt+Shift+A", "Shift+F", "Clic molette", "Ctrl+Alt+Shift+Clic molette", "Ctrl+Alt+Shift+é", "Ctrl+Alt+Shift+constructor", "+", "Ctrl++", "", null, undefined, 5, {}]) assert.strictEqual(H.accel(c, W), null, String(c));
// une ligne par combinaison, la dernière gagne ; ligne illisible ou fenêtre inconnue = ignorée
const L = H.clean([{ c: "F13", id: "screens" }, { c: "F15", id: "wt:a:nq", win: "ws-depart2" }, { c: "F13", id: "autre", win: "../x" }, { c: "Ctrl+C", id: "copy" }, { c: "F16" }, null, 7], W);
assert.deepStrictEqual(L, [{ acc: "F15", c: "F15", id: "wt:a:nq", win: "ws-depart2" }, { acc: "F13", c: "F13", id: "autre", win: "" }]); assert.deepStrictEqual(H.clean(null, W), []); assert.deepStrictEqual(H.clean("x", W), []);
assert.deepStrictEqual(H.wins(["ws-depart1", "ws-depart2", "ws-depart1", "x", null]), ["ws-depart1", "ws-depart2"]); assert.deepStrictEqual(H.wins(undefined), []);
// la fenêtre de l'onglet demandé passe en dernier (elle garde le clavier), les autres ne changent pas d'ordre
assert.deepStrictEqual(H.order(["a", "b", "c"], "a"), ["b", "c", "a"]); assert.deepStrictEqual(H.order(["a", "b"], ""), ["a", "b"]); assert.deepStrictEqual(H.order(["a", "b"], "z"), ["a", "b"]);
console.log("✓ hotkeys.js OK");
