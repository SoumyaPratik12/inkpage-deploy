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
  assert.equal(templates.contentTop("minimal-journal"), 100);
  assert.equal(templates.contentTop("meeting-notes"), 190);
  assert.equal(templates.contentTop("daily-planner"), 190);
  assert.equal(templates.contentTop("pastel-journal"), 100);
  assert.equal(templates.contentTop("vintage-paper"), 100);
  assert.equal(templates.contentTop("bullet-journal"), 150);
  assert.equal(templates.contentTop("dark-notebook"), 100);
  assert.equal(templates.contentTop("luxury-ivory"), 100);
  assert.equal(templates.contentTop("classic-leather"), 100);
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

test("lined template export guides begin on the same 40px baseline as the editor", () => {
  for (const id of expected.filter(id => templates.get(id).kind === "lined")) {
    const calls = [];
    const ctx = new Proxy({}, {
      set(target, key, value) { target[key] = value; return true; },
      get(target, key) {
        if (key in target) return target[key];
        return (...args) => calls.push([key, ...args]);
      }
    });
    templates.draw(ctx, 794, 1123, id);
    assert.ok(calls.some(call => call[0] === "moveTo" && call[1] === 0 && call[2] === 40), id + " starts ruled guides at y=40");
    assert.ok(calls.some(call => call[0] === "lineTo" && call[1] === 794 && call[2] === 40), id + " spans the full writing width");
  }
});

test("bullet journal export dots use the same 20px origin as the editor", () => {
  const calls = [];
  const ctx = new Proxy({}, {
    set(target, key, value) { target[key] = value; return true; },
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => calls.push([key, ...args]);
    }
  });
  templates.draw(ctx, 794, 1123, "bullet-journal");
  assert.ok(calls.some(call => call[0] === "arc" && call[1] === 0 && call[2] === 0), "first dot begins at the page origin");
});
