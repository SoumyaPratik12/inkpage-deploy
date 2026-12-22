const test = require("node:test");
const assert = require("node:assert/strict");

global.window = {};
const templates = require("../templates.js");

const expected = [
  "minimal-journal", "meeting-notes", "daily-planner", "pastel-journal",
  "vintage-paper", "bullet-journal", "dark-notebook", "luxury-ivory",
  "classic-leather"
];

test("all nine notebook templates are registered", () => {
  assert.deepEqual(templates.ids.slice().sort(), expected.slice().sort());
  for (const id of expected) {
    const item = templates.get(id);
    assert.ok(item.name, id + " has a name");
    assert.match(item.paper, /^#[0-9a-f]{6}$/i);
    assert.match(item.ink, /^#[0-9a-f]{6}$/i);
    assert.match(item.rule, /^#[0-9a-f]{6}$/i);
    assert.ok(["lined", "dotted"].includes(item.kind));
  }
});

test("template content starts below its header and section labels", () => {
  assert.equal(templates.contentTop("minimal-journal"), 178);
  assert.equal(templates.contentTop("meeting-notes"), 178);
  assert.equal(templates.contentTop("daily-planner"), 178);
  assert.equal(templates.contentTop("pastel-journal"), 178);
  assert.equal(templates.contentTop("vintage-paper"), 178);
  assert.equal(templates.contentTop("bullet-journal"), 178);
  assert.equal(templates.contentTop("dark-notebook"), 178);
  assert.equal(templates.contentTop("luxury-ivory"), 178);
  assert.equal(templates.contentTop("classic-leather"), 178);
});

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

test("basic paper leaves background drawing to the existing paper-style exporter", () => {
  let touched = false;
  const ctx = new Proxy({}, { get() { return () => { touched = true; }; }, set() { touched = true; return true; } });
  templates.draw(ctx, 794, 1123, "basic-paper");
  assert.equal(touched, false);
});

test("unknown template IDs safely fall back to Minimal Journal", () => {
  assert.equal(templates.get("not-a-template").name, "Minimal Journal");
});

test("all nine template exports use dotted writing guides from the header baseline", () => {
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
    assert.ok(calls.some(call => call[0] === "arc" && call[1] === 0 && call[2] === 178), id + " starts dotted writing guides below the notes header");
    assert.ok(calls.some(call => call[0] === "arc" && call[1] === 3 && call[2] === 178), id + " repeats dots horizontally");
    assert.ok(calls.some(call => call[0] === "arc" && call[1] === 0 && call[2] === 220), id + " repeats guide rows every 42px");
  }
});

test("template text baselines align with the shared 42px dotted guides", () => {
  const layout = require("../text-layout.js");
  const metrics = layout.metrics("template", 20);
  assert.equal(metrics.origin, 178);
  assert.equal(metrics.step, 42);
  for (let line = 0; line < 8; line++) {
    const baseline = layout.baselineAt("template", 178 + line * 42 - metrics.baselineOffset, 20);
    assert.equal(baseline, 178 + line * 42);
  }
});
