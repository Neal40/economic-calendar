// envoie de vraies touches à Windows : node touche.js F16 [ms gardée]
const path = require("path"), WA = require("../desktop/winapps.js"), K = require(WA.KOFFI), kb = K.load("user32.dll").func("void keybd_event(uint8 vk, uint8 scan, uint32 f, uintptr e)");
const vk = 0x6f + +process.argv[2].slice(1), hold = +process.argv[3] || 40; kb(vk, 0, 0, 0);
if (hold < 100) setTimeout(() => kb(vk, 0, 2, 0), hold); else { const t0 = Date.now(), t = setInterval(() => { if (Date.now() - t0 > hold) { clearInterval(t); kb(vk, 0, 2, 0); } else kb(vk, 0, 0, 0); }, 33); }
