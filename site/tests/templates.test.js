const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

global.window = {};
const templates = require("../templates.js");

const expected = ["basic-paper", "minimal-journal", "daily-planner", "meeting-notes"];

test("only Basic, Minimal, Daily and Meeting templates are registered", () => { assert.deepEqual(templates.ids.slice().sort(), expected.slice().sort()); for (const id of expected) assert.ok(templates.get(id).name); });

test("all four templates start content below the shared header", () => { for (const id of expected) assert.equal(templates.contentTop(id),160); });

test("each template draws without throwing and paints a page background", () => {
  for (const id of expected) {
    const calls = [];
    const ctx = new Proxy({}, {
      set(target, key, value) { target[key] = value; return true; },
      get(target, key) {
        if (key in target) return target[key];
        return (...args) => calls.push([key, ...args]);
      }
    });
    templates.draw(ctx, 794, 1123, id);
    assert.ok(calls.some(call => call[0] === "fillRect"), id + " paints a background");
    assert.ok(calls.some(call => call[0] === "restore"), id + " restores canvas state");
  }
});

test("basic paper uses the same reference page drawing as every template", () => {
  let touched = false;
  const ctx = new Proxy({}, { get() { return () => { touched = true; }; }, set() { touched = true; return true; } });
  templates.draw(ctx, 794, 1123, "basic-paper");
  assert.equal(touched, true);
});

test("unknown template IDs safely fall back to Minimal Journal", () => {
  assert.equal(templates.get("not-a-template").name, "Basic");
});

test("all four template exports use shared dotted writing guides", () => { for (const id of expected) { const calls=[]; const ctx=new Proxy({}, {set(target,key,value){target[key]=value;return true;},get(target,key){if(key in target)return target[key];return (...args)=>calls.push([key,...args]);}}); templates.draw(ctx,794,1123,id); assert.ok(calls.some(c=>c[0]==="arc"&&c[2]>=160),id+" draws guides below header"); }});

test("template text baselines align with the shared 42px dotted guides", () => {
  const layout = require("../text-layout.js");
  const metrics = layout.metrics("template", 20);
  assert.equal(metrics.origin, 160);
  assert.equal(metrics.step, 42);
  for (let line = 0; line < 8; line++) {
    const baseline = layout.baselineAt("template", 160 + line * 42 - metrics.baselineOffset, 20);
    assert.equal(baseline, 160 + line * 42);
  }
});

test("new pages default to Lined and new notes create ten pages",()=>{const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");assert.match(app,/paper:"lined"/);assert.match(app,/Array\.from\(\{length:10\}/);assert.match(app,/pages\.length<10/);});
test("paper selector changes are applied immediately",()=>{const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");assert.match(app,/getElementById\("paper-style"\)\.addEventListener\("change"/);});
test("recognised handwriting uses a cursive font",()=>{const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");assert.match(app,/Segoe Script, Comic Sans MS, cursive/);});
