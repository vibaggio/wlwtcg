const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const src = read("card-studio.js");
const prefs = new Map();
function sandbox(ready = true) {
  const React = { memo: (fn) => fn, createContext: () => null };
  const window = {
    React,
    HTMLDialogElement: { prototype: { showModal() {} } },
    CSS: { supports: () => true },
  };
  vm.runInNewContext(
    src.replace(
      "window.WildLensCards = Object.freeze(",
      "window.helpers={styles,resolve,preferences,missing};window.WildLensCards = Object.freeze(",
    ),
    {
      React,
      window,
      localStorage: { getItem: (k) => prefs.get(k) },
      document: { documentElement: {} },
      getComputedStyle: () => ({ getPropertyValue: () => (ready ? "1" : "") }),
    },
  );
  return window;
}
const { resolve, styles, preferences, missing } = sandbox().helpers;
test("a missing stylesheet leaves the original renderer available", () => {
  assert.equal(sandbox(false).WildLensCards, undefined);
  const html = read("index.html"),
    app = read("app.min.js");
  const order = ["card-studio.css", "field-notebook.js", "card-studio.js", "app.min.js"].map((f) =>
    html.indexOf(f),
  );
  assert.ok(order[0] > 0 && order.every((n, i) => i === 0 || n > order[i - 1]));
  assert.match(app, /React\.createElement\(ClassicFace,/);
});
test("the server frame follows the copy, independently of finish and order", () => {
  assert.deepEqual(Array.from(styles, (s) => s.id), ["atlas", "kraft", "jade", "film", "water", "sun"]);
  for (const art_style_key of ["common_frame", "holographic", "full_art", "holo_full_art"]) {
    for (const frame_key of [undefined, null, "legacy", "unknown", "mixed", ...styles.map((s) => s.id)]) {
      const card = Object.freeze({ card_id: "fixed", art_style_key, frame_key });
      const index = styles.findIndex((s) => s.id === frame_key);
      assert.equal(resolve(undefined, card), index);
      assert.equal(resolve("legacy", card), -1);
      styles.forEach((s, i) => assert.equal(resolve(s.id, card), i));
      assert.equal(resolve(undefined, JSON.parse(JSON.stringify(card))), index);
    }
  }
});
test("old frame settings cannot repaint an issued card, even on a shared device", () => {
  prefs.set("one", JSON.stringify({ model: "film", motion: false }));
  prefs.set("two", "{");
  prefs.set("three", JSON.stringify({ model: "mixed" }));
  assert.equal(preferences("one").motion, false);
  for (const k of ["two", "three", null]) assert.equal(preferences(k).motion, true);
  for (const k of ["one", "two", "three", null]) assert.equal(preferences(k).model, undefined);
});
test("missing field data is distinct from a species without a rule", () => {
  assert.match(missing({}, "pt"), /Carregando/);
  assert.match(missing({ failure: true }, "pt"), /indisponíveis/);
  assert.match(missing({ rules: new Map() }, "pt"), /Sem ficha/);
});
test("the studio can only read notebook rules and submit voluntary feedback", () => {
  assert.deepEqual(Array.from(src.matchAll(/client\s*\.rpc\("([^"]+)"/g), (m) => m[1]).sort(), [
    "app_field_notebook_cards",
    "app_send_feedback",
  ]);
  assert.doesNotMatch(src, /client\s*\.from\(|\bfetch\(|\.insert\(|\.update\(/);
});
