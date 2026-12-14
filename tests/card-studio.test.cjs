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
test("all six frames are available for every finish and do not change the copy", () => {
  assert.deepEqual(
    Array.from(styles, (s) => s.id),
    ["atlas", "kraft", "jade", "film", "water", "sun"],
  );
  for (const [art_style_key, automatic] of Object.entries({
    common_frame: 0,
    holographic: 2,
    full_art: 0,
    holo_full_art: 2,
  })) {
    const c = Object.freeze({ card_id: "fixed", rarity_tier: "lendaria", art_style_key });
    assert.equal(resolve("auto", c), automatic);
    assert.equal(resolve("classic", c), -1);
    styles.forEach((s, i) => assert.equal(resolve(s.id, c), i));
  }
});
test("mixed frames follow a copy when order or context changes", () => {
  const cards = Array.from({ length: 64 }, (_, n) => ({ card_id: "card-" + n }));
  const chosen = new Map(cards.map((c) => [c.card_id, resolve("mixed", c)]));
  assert.equal(new Set(chosen.values()).size, 6);
  for (const c of cards.reverse())
    assert.equal(resolve("mixed", { ...c, art_style_key: "full_art" }), chosen.get(c.card_id));
});
test("preferences ignore damaged values, unknown frames and other accounts", () => {
  prefs.set("one", JSON.stringify({ model: "film", motion: false }));
  prefs.set("two", "{");
  prefs.set("three", JSON.stringify({ model: "unknown" }));
  assert.equal(preferences("one").model, "film");
  assert.equal(preferences("one").motion, false);
  for (const k of ["two", "three", null]) {
    assert.equal(preferences(k).model, "auto");
    assert.equal(preferences(k).motion, true);
  }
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
