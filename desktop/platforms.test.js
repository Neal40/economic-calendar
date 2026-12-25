// Tests de desktop/platforms.js : aucun navigateur n'est vraiment lancé.
"use strict";
const test = require("node:test"), assert = require("node:assert"), { EventEmitter } = require("node:events"), P = require("./platforms");
const env = { ProgramFiles: "C:\\Program Files", "ProgramFiles(x86)": "C:\\Program Files (x86)", LOCALAPPDATA: "C:\\Users\\r\\AppData\\Local" };
const BRAVE = "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe", FF = "C:\\Program Files\\Mozilla Firefox\\firefox.exe";
const ctx = (files, ev = "spawn") => { const L = [], X = []; return { L, X, platform: "win32", env, exists: (p) => files.includes(p), openExternal: async (u) => X.push(u),
  spawn: (cmd, args) => { L.push([cmd, args]); const p = new EventEmitter(); p.unref = () => {}; setImmediate(() => p.emit(ev, new Error("x"))); return p; } }; };
test("navigateurs trouvés sur le PC seulement", () => assert.deepEqual(P.browsers(ctx([BRAVE, FF])).map((b) => [b.id, b.app]), [["brave", true], ["firefox", false]]));
test("Brave : fenêtre à part, sans onglets", async () => { const c = ctx([BRAVE]); assert.deepEqual(await P.open("topstepx", "brave", c), { ok: true, used: "brave" }); assert.deepEqual(c.L, [[BRAVE, ["--app=https://www.topstepx.com/trade"]]]); });
test("Firefox : nouvelle fenêtre", async () => { const c = ctx([FF]); await P.open("tradovate", "firefox", c); assert.deepEqual(c.L[0][1], ["-new-window", "https://trader.tradovate.com/welcome"]); });
test("navigateur absent, chemin inventé ou lancement refusé : navigateur par défaut", async () => {
  for (const [files, id, ev] of [[[], "brave"], [[BRAVE], "C:\\mal.exe"], [[BRAVE], "brave", "error"]]) { const c = ctx(files, ev); assert.equal((await P.open("topstepx", id, c)).used, "default"); assert.deepEqual(c.X, ["https://www.topstepx.com/trade"]); } });
test("site inconnu : rien ne s'ouvre", async () => { for (const s of ["https://x.com", "__proto__", "constructor"]) { const c = ctx([BRAVE]); assert.equal((await P.open(s, "brave", c)).ok, false); assert.equal(c.L.length + c.X.length, 0); } });
test("Mac : open -na", () => assert.deepEqual(P.command("darwin", { id: "chrome", app: true, exe: "Google Chrome" }, "u"), { cmd: "open", args: ["-na", "Google Chrome", "--args", "--app=u"] }));
