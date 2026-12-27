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
test("page navigation lives in expandable note subdirectories",()=>{const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");assert.doesNotMatch(html,/id="page-dial"/);assert.match(css,/\.note-tree-children/);assert.match(css,/\.note-page-list/);assert.match(app,/function noteGroups\(/);assert.match(app,/className="note-page-row"/);assert.match(app,/item\.addEventListener\("click",\(\)=>openPage\(page\.id\)\)/);});
test("template sections do not draw a second paper-guide layer",()=>{const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");assert.match(css,/\.template-writing-lines\{background:none!important/);});

test("template dropdown exposes all four named templates while paper defaults to Lined",()=>{const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");const select=html.match(/<select id="page-template"[\s\S]*?<\/select>/)?.[0]||"";for(const label of ["Basic","Minimal","Meeting","Daily"])assert.match(select,new RegExp(">"+label+"<"));assert.match(html,/<select id="paper-style"[\s\S]*?<option value="lined">Lined<\/option>/);assert.match(app,/paper:"lined"/);assert.match(app,/if\(!p\.paper\)p\.paper="lined"/);assert.doesNotMatch(app,/activePage\(\)\.templateId="basic-paper"/);});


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
 assert.ok(css.includes("#paper.paper > #ink-canvas,"));
 assert.ok(css.includes("clip-path:none!important"));
 assert.ok(css.includes("pointer-events:auto!important"));
 assert.ok(css.includes("#paper.paper > #text-layer,"));
 assert.ok(css.includes("user-select:text!important"));
});


test("sidebar nests page rows under note cards and retains New Page",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
 const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
 assert.match(app,/title:p\.noteTitle\|\|"Untitled note"/);
 assert.match(app,/className="note-page-list"/);
 assert.match(app,/className="note-page-row"/);
 assert.match(app,/add\.textContent="\+ New Page"/);
 assert.match(css,/\.note-page-list/);
 assert.match(css,/\.note-page-row\.active/);
 assert.doesNotMatch(html,/id="page-dial"/);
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

test("main workspace no longer renders the rotary page dial",()=>{
 const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
 assert.doesNotMatch(html,/id="page-dial"|id="dial-face"|id="dial-readout"/);
});
test("legacy starter note names are migrated to distinct Untitled note titles",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 assert.match(app,/Untitled note · /);
 assert.match(app,/note\.pages\.forEach\(p => \{ p\.noteTitle = title; \}\)/);
});


test("continuous notebook editor preserves native selection and multiline input",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 assert.match(app,/textLayer\.contentEditable="true"/);
 assert.match(app,/textLayer\.oninput/);
 assert.match(app,/className="writing-paragraph"/);
 assert.match(app,/Notebook writing area/);
});
test("continuous writing paragraphs use the active paper guide line height",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
 assert.match(app,/function textLineHeight\(p,t\)/);
 assert.match(app,/"--inkpage-line-height":textLineHeight\(p,t\)/);
 assert.match(css,/#paper\.paper > #text-layer \.writing-paragraph/);
 assert.match(css,/line-height:var\(--inkpage-line-height,42px\)!important/);
});
test("floating text box move and resize handles are disabled",()=>{
 const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
 assert.match(css,/#paper\.paper \.text-move-handle,#paper\.paper \.text-resize-handle\{display:none!important/);
});

test("all paper styles share a 42px baseline grid beginning below the Notes header",()=>{
 const layout=require("../text-layout.js");
 for(const style of ["plain","lined","dotted","grid"]){
   const metrics=layout.metrics(style,30);
   assert.equal(metrics.step,42);
   assert.equal(metrics.lineHeight,42);
   assert.equal(metrics.origin,167);
 }
 assert.equal(layout.metrics("plain",30).baselineOffset,layout.metrics("lined",30).baselineOffset);
});
test("notebook guides are stronger, 42px spaced, and leave a clear Notes header area",()=>{
 const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
 const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
 assert.match(css,/#paper\.paper\.lined\{[\s\S]*?background-size:100% 42px!important;[\s\S]*?background-position:0 160px!important/);
 assert.match(css,/#paper\.paper\.dotted\{[\s\S]*?background-size:42px 42px!important/);
 assert.match(css,/#paper\.paper\.grid\{[\s\S]*?background-size:42px 42px!important/);
 assert.match(html,/<div class="notebook-page-header"[^>]*>Notes<\/div>/);
});

test("default typed text size is 30px with a 42px baseline pitch",()=>{
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
 assert.match(html,/id="text-size"[^>]*value="30"/);
 assert.match(html,/<output id="text-size-value">30<\/output>/);
 assert.match(app,/el\.style\.fontSize="30px"/);
 assert.match(app,/size:parseFloat\(st\.fontSize\)\|\|30/);
 assert.match(app,/textLineHeight\(p,\{size:30\}\)/);
});

test("30px notebook typography keeps exact 42px editor rhythm and baseline padding",()=>{
 const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
 const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
 const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
 assert.match(html,/id="text-size"[^>]*value="30"/);
 assert.match(html,/<output id="text-size-value">30<\/output>/);
 assert.match(app,/el\.style\.fontSize="30px"/);
 assert.ok(css.includes("padding:11px 0 0!important"));
 assert.ok(css.includes("padding:5px 0 0!important"),"typed text sits between ruled lines, not on them");
 assert.ok(!css.includes("padding:17px 0 0!important"));
 assert.ok(css.includes("font-size:30px!important"));
 assert.ok(css.includes("line-height:42px!important"));
 assert.ok(css.includes("background-position:0 0!important"));
 assert.ok(css.includes("-webkit-text-size-adjust:100%!important"));
 assert.ok(!css.includes("translateY("));
});
