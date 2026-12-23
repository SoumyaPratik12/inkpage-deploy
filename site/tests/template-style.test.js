const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
const source=fs.readFileSync(path.join(__dirname,"..","templates.js"),"utf8");
test("every template and theme uses the exact shared reference page geometry",()=>{
 assert.ok(css.includes("border-radius:28px!important"));
 assert.ok(css.includes("left:7%;right:7%;top:160px;bottom:6.5%"));
 assert.ok(css.includes("background-size:3px 42px"));
 assert.ok(css.includes("top:71px!important;left:7%!important;right:7%!important"));
 assert.ok(source.includes("ctx.fillRect(0,0,w,h)"));
 assert.ok(source.includes("const left=w*.07,right=w*.93,top=160"));
});
test("all templates use the same NOTES and date header",()=>{
 assert.ok(source.includes('key==="daily-planner"?"DAILY":key==="meeting-notes"?"MEETING":"NOTES"'));
 assert.ok(source.includes('label=node("span","template-note-date-label","date")'));
 assert.doesNotMatch(source,/insertAdjacentHTML|template-fields|template-section-label/);
});
test("theme and paper selectors cannot override the reference page",()=>{
 assert.ok(css.includes("background:#fff!important"));
 assert.ok(css.includes("clip-path:inset(160px 0 0 0)!important"));
});

test("fit workspace uses portrait reference proportions and suppresses legacy paper backgrounds",()=>{
  assert.match(css,/#paper\.paper\.size-fit\{[\s\S]*?width:min\(100%,720px\)!important/);
  assert.match(css,/aspect-ratio:3 \/ 4!important/);
  assert.match(css,/#paper\.paper\{[\s\S]*?background-image:none!important/);
  assert.match(css,/#paper\.paper::before\{[\s\S]*?left:7%!important;[\s\S]*?right:7%!important/);
});

test("daily and meeting templates render their dedicated sections",()=>{
 assert.match(source,/Priorities/);
 assert.match(source,/Schedule/);
 assert.match(source,/Discussion \/ Notes/);
 assert.match(source,/Action Items/);
 assert.match(css,/\.template-daily-columns/);
 assert.match(css,/\.template-meeting-meta/);
});

test("Creative theme is removed and Dark theme has high contrast",()=>{const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");assert.doesNotMatch(html,/value="creative"/);assert.match(app,/allowed=\["modern","dark"\]/);assert.match(css,/body\.theme-dark #paper\.paper\{background-color:#202833!important/);});
test("paper patterns remain visible beneath selectable text",()=>{assert.match(css,/#paper\.paper\.lined::before/);assert.match(css,/#paper\.paper\.dotted::before/);assert.match(css,/#paper\.paper\.grid::before/);assert.match(css,/user-select:text!important/);});

test("navigation uses New Note and Your Note labels",()=>{const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");assert.match(html,/New Note/);assert.match(html,/YOUR NOTE/);assert.match(html,/placeholder="Untitled note"/);});
test("page navigation is a nested note tree with a rotatable page dial",()=>{const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");assert.match(html,/id="page-dial"/);assert.match(css,/\.note-tree-children/);assert.match(css,/\.dial-face/);assert.match(app,/function noteGroups\(/);assert.match(app,/function stepPage\(/);assert.match(app,/pageNumber/);});
test("template sections do not draw a second paper-guide layer",()=>{const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");assert.match(css,/\.template-writing-lines\{background:none!important/);});

test("template dropdown exposes all four named templates while paper defaults to Plain",()=>{const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");const select=html.match(/<select id="page-template"[\s\S]*?<\/select>/)?.[0]||"";for(const label of ["Basic","Minimal","Meeting","Daily"])assert.match(select,new RegExp(">"+label+"<"));assert.match(html,/<select id="paper-style"[\s\S]*?<option value="plain">Plain<\/option>/);assert.doesNotMatch(app,/activePage\(\)\.templateId="basic-paper"/);});

test("Minimal, Daily and Meeting templates never paint duplicate horizontal writing guides",()=>{assert.match(css,/#paper\\.paper \\.template-writing-lines\\{display:none!important;background:none!important/);assert.match(css,/#paper\\.paper \\.template-line\\{border-bottom:0!important/);assert.match(css,/#paper\\.paper \\.template-schedule-row::after/);});

test("template-specific CSS cannot leak guides over the selected paper format",()=>{
 const tail=css.slice(css.lastIndexOf("/* Single source of truth for paper guides."));
 assert.match(tail,/#paper\\.paper\\.plain[\\s\\S]*?background-image:none!important/);
 assert.match(tail,/#paper\\.paper\\.lined[\\s\\S]*?repeating-linear-gradient/);
 assert.match(tail,/#paper\\.paper\\.dotted[\\s\\S]*?radial-gradient/);
 assert.match(tail,/#paper\\.paper\\.grid[\\s\\S]*?linear-gradient/);
 assert.match(tail,/overflow:hidden!important/);
 assert.match(tail,/\.template-writing-lines\\{display:none!important/);
});

test("template IDs cannot add guide backgrounds or stray section rules",()=>{
 const tail=css.slice(css.lastIndexOf("/* Final guide-layer isolation"));
 assert.match(tail,/#paper\\.paper\\[data-template\\]\\{[\\s\\S]*?background-image:none!important/);
 for(const style of ["plain","lined","dotted","grid"])assert.match(tail,new RegExp("#paper\\\\.paper\\\\[data-template\\\\]\\\\."+style));
 assert.match(tail,/#paper\\.paper\\[data-template\\]\\s*>\\.template-layer/);
 assert.match(tail,/template-writing-lines[\\s\\S]*?display:none!important/);
});
