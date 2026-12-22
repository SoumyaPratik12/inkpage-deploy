const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
const source=fs.readFileSync(path.join(__dirname,"..","templates.js"),"utf8");
test("every template and theme uses the exact shared reference page geometry",()=>{
 assert.match(css,/#paper\.paper\{[\s\S]*border-radius:28px!important/);
 assert.match(css,/left:7%;right:7%;top:10\.0625%;bottom:6\.5%/);
 assert.match(css,/background-size:3px 42px/);
 assert.match(css,/top:4\.4375%!important;left:7%!important;right:7%!important/);
 assert.match(source,/ctx\.fillRect\(0,0,w,h\)/);
 assert.match(source,/const left=w\*\.07,right=w\*\.93,top=h\*\.100625/);
});
test("all templates use the same NOTES and date header",()=>{
 assert.match(source,/pill\.textContent="NOTES"/);
 assert.match(source,/label\.textContent="date"/);
 assert.doesNotMatch(source,/insertAdjacentHTML|template-fields|template-section-label/);
});
test("theme and paper selectors cannot override the reference page",()=>{
 assert.match(css,/#paper\.paper\{[\s\S]*background:#fff!important/);
 assert.match(css,/#paper\.paper > canvas\{z-index:1!important;clip-path:inset\(160px 0 0 0\)!important\}/);
});
