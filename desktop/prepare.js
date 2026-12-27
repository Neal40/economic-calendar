// Copies ../index.html into app/ and swaps Google Fonts for bundled local fonts (offline).
const fs=require("fs"),path=require("path");
const src=process.argv[2]||path.join(__dirname,"..","index.html");
const F=[["Space Grotesk","space-grotesk",[400,500,600,700]],["Space Mono","space-mono",[400,700]],["Caveat","caveat",[500,600]],["Roboto Condensed","roboto-condensed",[400,700]],
  // v1.193.0 : modèles du calendrier (TPL_FONTS d'index.html)
  ["Fira Sans","fira-sans",[400,500,700]],["Inter","inter",[400,500,700]],["Playfair Display","playfair-display",[500,700]],["Source Serif 4","source-serif-4",[400,600,700]],["Oswald","oswald",[400,600]],
  ["Kalam","kalam",[400,700]],["Patrick Hand","patrick-hand",[400]],["Architects Daughter","architects-daughter",[400]],["Permanent Marker","permanent-marker",[400]],["Shadows Into Light","shadows-into-light",[400]]];
fs.mkdirSync("app/fonts",{recursive:true});
let css="";
for(const [fam,id,ws] of F) for(const w of ws){
  const f=`${id}-latin-${w}-normal.woff2`;
  fs.copyFileSync(`node_modules/@fontsource/${id}/files/${f}`,`app/fonts/${f}`);
  css+=`@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2')}\n`;
}
let h=fs.readFileSync(src,"utf8");
h=h.replace(/<link rel="preconnect"[^>]*>\n?/,"").replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/,`<style>\n${css}</style>`);
fs.copyFileSync("node_modules/d3/dist/d3.min.js","app/d3.min.js");
h=h.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/d3\/[^"]+"><\/script>/,'<script src="d3.min.js"></script>');
fs.writeFileSync("app/index.html",h);
// Excalidraw (Laboratoire › Excalidraw) : bundle local, chargé à la première ouverture de la page
fs.rmSync("app/vendor",{recursive:true,force:true}); fs.cpSync(path.join(__dirname,"..","vendor"),"app/vendor",{recursive:true});
fs.copyFileSync("build/icon.png","app/icon.png");
// n° de build (GitHub Actions) : Paramètres › Profil › Application propose aussi une nouvelle build de la même version ; build locale = run 0
const pkg=JSON.parse(fs.readFileSync(path.join(__dirname,"package.json"),"utf8"));
let sha=process.env.GITHUB_SHA||""; if(!sha) try{sha=require("child_process").execSync("git rev-parse HEAD",{stdio:["ignore","pipe","ignore"]}).toString().trim()}catch(e){}
fs.writeFileSync("app/build.json",JSON.stringify({v:pkg.version,run:+process.env.GITHUB_RUN_NUMBER||0,sha,at:new Date().toISOString()}));
console.log("app/ ready");
