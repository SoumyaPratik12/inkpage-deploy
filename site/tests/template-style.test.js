const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
const source=fs.readFileSync(path.join(__dirname,"..","templates.js"),"utf8");

test("template guide background is a horizontal dotted row pattern",()=>{
  assert.match(css,/radial-gradient\(circle at 1px 1px,var\(--template-rule\)/);
  assert.match(css,/background-size:3px 42px/);
  assert.match(css,/background-position:0 178px/);
  assert.ok(css.includes("background-repeat:repeat!important"),"guide dots repeat across the page");
});

test("planner and section templates cannot inject a vertical divider",()=>{
  assert.match(css,/#paper\[data-template\]:not\(\[data-template="basic-paper"\]\) > \.template-layer\{\s*background:none!important;\s*background-image:none!important;/);
  assert.doesNotMatch(css,/\.paper\[data-template="daily-planner"\] \.template-layer\{background:linear-gradient/);
  assert.doesNotMatch(source,/insertAdjacentHTML/);
});

test("template paper colours remain sourced from the original palette",()=>{
  assert.match(css,/background-color:var\(--template-paper\)!important/);
  assert.doesNotMatch(css,/#paper\[data-template="(?:dark-notebook|pastel-journal|vintage-paper|luxury-ivory|classic-leather)"\]\{background-color:/);
});

test("shared header is retained while extra template-specific labels are not generated",()=>{
  assert.match(source,/pill\.textContent="NOTES"/);
  assert.match(source,/dateLabel\.textContent="date"/);
  assert.doesNotMatch(source,/template-fields|template-section-label|template-ribbon|template-vintage-mark/);
});
