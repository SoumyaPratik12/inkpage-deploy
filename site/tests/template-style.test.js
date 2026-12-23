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


test("template writing decorations cannot add duplicate horizontal guides",()=>{
 assert.ok(css.includes("#paper.paper .template-writing-lines{display:none!important;background:none!important;background-image:none!important;border:0!important;box-shadow:none!important;"));
 assert.ok(css.includes("#paper.paper .template-line{border:0!important;border-bottom:0!important}"));
 assert.ok(css.includes("#paper.paper .template-schedule-row::before,#paper.paper .template-schedule-row::after"));
});

test("selected paper format is the only page guide background",()=>{
 const tail=css.slice(css.lastIndexOf("/* Final guide-layer isolation"));
 assert.ok(tail.includes("#paper.paper[data-template]{"));
 assert.ok(tail.includes("background-image:none!important;"));
 assert.ok(tail.includes("#paper.paper[data-template].plain{background-image:none!important}"));
 assert.ok(tail.includes("#paper.paper[data-template].lined{"));
 assert.ok(tail.includes("repeating-linear-gradient"));
 assert.ok(tail.includes("#paper.paper[data-template].dotted{"));
 assert.ok(tail.includes("radial-gradient"));
 assert.ok(tail.includes("#paper.paper[data-template].grid{"));
 assert.ok(tail.includes("linear-gradient"));
 assert.ok(tail.includes("overflow:hidden!important") || css.includes("overflow:hidden!important"));
});

test("template layers and their pseudo-elements are suppressed to prevent rule leakage",()=>{
 const tail=css.slice(css.lastIndexOf("/* Final guide-layer isolation"));
 assert.ok(tail.includes("#paper.paper[data-template]>.template-layer"));
 assert.ok(tail.includes("display:none!important;"));
 assert.ok(tail.includes(".template-layer::before"));
 assert.ok(tail.includes(".template-layer::after"));
 assert.ok(tail.includes("content:none!important;"));
});

test("canvas and text input remain interactive across the full blank page",()=>{
 assert.match(css,/#paper\\.paper > #ink-canvas,[\\s\\S]*?clip-path:none!important/);
 assert.match(css,/#paper\\.paper > #ink-canvas,[\\s\\S]*?pointer-events:auto!important/);
 assert.match(css,/#paper\\.paper > #text-layer,[\\s\\S]*?pointer-events:none!important/);
 assert.match(css,/#paper\\.paper > \\.text-layer > \\.text-block[\\s\\S]*?pointer-events:auto!important/);
});


test("sidebar shows note-title cards without a vertical page list and keeps Add Page",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
 assert.match(app,/title:p\.noteTitle\|\|"Untitled note"/);
 assert.match(app,/tree-page-count/);
 assert.match(app,/add\.textContent="\+ New Page"/);
 assert.doesNotMatch(app,/note\.pages\.sort\([\s\S]*?children\.append\(b\)/);
 assert.match(css,/\.note-tree-group\{[\s\S]*?border:0!important/);
 assert.match(css,/\.tree-add-page\{/);
 assert.match(css,/\.page-dial\{/);
});


test("sidebar repairs starter labels and exposes note and current-page deletion",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 assert.match(app,/let activeNoteId = pages\.find\(p => p\.id === activeId\)\?\.noteId \|\| null/);
 assert.match(app,/\["My first page", "Page"\]/);
 assert.match(app,/function deletePageFromNote\(/);
 assert.match(app,/function deleteNoteGroup\(/);
 assert.match(app,/Delete current page/);
 assert.match(app,/Delete note/);
});
test("page dial supports drag, wheel and keyboard navigation",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 assert.match(app,/dial\.addEventListener\("pointerdown"/);
 assert.match(app,/dial\.addEventListener\("pointermove"/);
 assert.match(app,/dial\.addEventListener\("wheel"/);
 assert.match(app,/dial\.addEventListener\("keydown"/);
});
