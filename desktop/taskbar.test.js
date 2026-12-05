// Tests de desktop/taskbar.js (barre des tâches Windows) avec un shell et un fs factices.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const taskbar = require("./taskbar");

const EXE = "C:\\Users\\rudyd\\Desktop\\Inner Circle Trader\\Inner Circle Trader.exe";
const APPDATA = "/roaming", USERDATA = "/roaming/Inner Circle Trader", ICO_SRC = "/asar/build/icon.ico";
const PINS = path.join(APPDATA, "Microsoft", "Internet Explorer", "Quick Launch", "User Pinned", "TaskBar");
const START = path.join(APPDATA, "Microsoft", "Windows", "Start Menu", "Programs", "Terminal ICT.lnk");

function env(lnks = {}, files = {}) {
  const writes = [];
  const fs = {
    readFileSync: (p) => { if (!(p in files)) throw Object.assign(new Error("ENOENT"), { code: "ENOENT" }); return files[p]; },
    writeFileSync: (p, b) => { files[p] = Buffer.from(b); },
    readdirSync: (d) => { if (d !== PINS) throw new Error("ENOENT"); return Object.keys(lnks).filter((p) => path.dirname(p) === PINS).map((p) => path.basename(p)); },
  };
  const shell = {
    readShortcutLink: (p) => { if (!lnks[p]) throw new Error("absent"); return { ...lnks[p] }; },
    writeShortcutLink: (p, op, o) => {
      if (op === "update" && !lnks[p]) return false;
      lnks[p] = op === "update" ? { ...lnks[p], ...o } : { ...o }; writes.push([path.basename(p), op]); return true;
    },
  };
  return { fs, shell, lnks, files, writes };
}
const run = (e, exe = EXE) => taskbar.setup({ exe, icoSrc: ICO_SRC, userData: USERDATA, appData: APPDATA, shell: e.shell, fs: e.fs });

test("pinIsApp : même exe ou anciens exe de l'app, pas les autres apps", () => {
  assert.ok(taskbar.pinIsApp(EXE.toUpperCase(), EXE));
  assert.ok(taskbar.pinIsApp("C:\\Users\\rudyd\\Downloads\\EconomicCalendar.exe", EXE));
  assert.ok(taskbar.pinIsApp("D:/Apps/Inner Circle Trader.exe", EXE));
  assert.ok(!taskbar.pinIsApp("C:\\Program Files\\Notion\\Notion.exe", EXE));
  assert.ok(!taskbar.pinIsApp("C:\\x\\Inner Circle Trader.update.exe", EXE));
  assert.ok(!taskbar.pinIsApp("", EXE));
});

test("premier lancement : icône copiée, raccourci « Terminal ICT » créé, ancienne icône épinglée rattachée", () => {
  const old = path.join(PINS, "USD economic calendar (New York time).lnk"), notion = path.join(PINS, "Notion.lnk");
  const e = env({
    [old]: { target: "C:\\Users\\rudyd\\Downloads\\EconomicCalendar.exe", icon: "", iconIndex: 0, description: "" },
    [notion]: { target: "C:\\Program Files\\Notion\\Notion.exe", appUserModelId: "Notion.Notion" },
  }, { [ICO_SRC]: Buffer.from("ICO") });
  const r = run(e);
  const ico = path.join(USERDATA, "terminal-ict.ico");
  assert.strictEqual(r.ico, ico);
  assert.strictEqual(e.files[ico].toString(), "ICO");
  assert.strictEqual(r.startMenu, true);
  assert.deepStrictEqual(e.lnks[START], { target: EXE, cwd: path.dirname(EXE), description: "Terminal ICT", icon: ico, iconIndex: 0, appUserModelId: taskbar.ID });
  assert.deepStrictEqual(r.pins, ["USD economic calendar (New York time).lnk"]);
  assert.strictEqual(e.lnks[old].target, EXE);
  assert.strictEqual(e.lnks[old].appUserModelId, taskbar.ID);
  assert.strictEqual(e.lnks[notion].appUserModelId, "Notion.Notion"); // autre app : intacte
});

test("lancement suivant : rien n'est réécrit", () => {
  const e = env({ [path.join(PINS, "Terminal ICT.lnk")]: { target: EXE } }, { [ICO_SRC]: Buffer.from("ICO") });
  run(e); const n = e.writes.length;
  const r = run(e);
  assert.strictEqual(e.writes.length, n);
  assert.strictEqual(r.startMenu, false);
  assert.deepStrictEqual(r.pins, []);
});

test("icône absente de l'archive : on garde celle de l'exe ; pas d'exe portable : rien", () => {
  const e = env({}, {});
  assert.strictEqual(run(e).ico, EXE);
  assert.strictEqual(e.lnks[START].icon, EXE);
  const e2 = env({}, { [ICO_SRC]: Buffer.from("ICO") });
  const r = taskbar.setup({ exe: undefined, icoSrc: ICO_SRC, userData: USERDATA, appData: APPDATA, shell: e2.shell, fs: e2.fs });
  assert.deepStrictEqual(r, { ico: undefined, startMenu: false, pins: [] });
  assert.strictEqual(e2.writes.length, 0);
});
