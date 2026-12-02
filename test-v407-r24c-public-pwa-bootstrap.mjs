import assert from "node:assert/strict";
import fs from "node:fs";

const middleware=fs.readFileSync("middleware.js","utf8");

for(const path of ["/service-worker.js","/manifest.webmanifest","/manual.webmanifest"]){
  assert.match(middleware,new RegExp(`"${path.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}"`),`${path} debe atravesar el acceso para que instalaciones antiguas puedan actualizarse`);
}
assert.match(middleware,/PUBLIC_PATHS\.has\(path\).*return next\(\)/s);

const launcher=fs.readFileSync("pwa-launch.html","utf8");
const app=fs.readFileSync("index-grupal.html","utf8");
assert.match(launcher,/jr910_preview/);
assert.match(launcher,/new URL\('\/index-grupal\.html',location\.origin\)/);
assert.match(app,/const JR910_PREVIEW=new URLSearchParams\(location\.search\)\.get\("jr910_preview"\)==="1"/);
assert.match(app,/JR 9\/10/);
assert.match(app,/name:i===0\?"Mateo Castillo":"",category:"jr_9_10",handicap:"0",tee:"Plateado"/);
assert.match(app,/Array\.from\(\{length:4\}/);
assert.match(app,/draft-whatsapp-field,body\.jr910-preview \.stableford-whatsapp-field/);
assert.match(app,/20261202-R256/);
assert.match(app,/JR910_PREVIEW_STORAGE_KEY/);
assert.match(app,/if\(JR910_PREVIEW\)return readStoredRound\(JR910_PREVIEW_STORAGE_KEY\)\|\|blankRound\(\)/);
assert.match(app,/localStorage\.setItem\(JR910_PREVIEW_STORAGE_KEY,payload\);return true/);
assert.match(launcher,/jr910_preview_id/);
console.log("PASS bootstrap PWA R253: Safari mismo origen, San Isidro JR 9/10 x4, WhatsApp oculto");

