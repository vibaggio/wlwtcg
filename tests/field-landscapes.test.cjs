const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const read = (file) => readFileSync(join(__dirname, '..', file), 'utf8');
const { fieldLandscape, fieldPostcard } = vm.runInNewContext(
  read('field-sprites.js') + '\n' + read('field-landscapes.js') + '\n;({fieldLandscape,fieldPostcard})',
  { React: {} },
);

test('landscapes are opaque, stable, and distinct around the character in the profile crop', () => {
  const sides = new Set();
  for (let id = 0; id < 9; id++) {
    const grid = fieldPostcard(id);
    assert.equal(grid.length, 110);
    assert.ok(grid.every(row => row.length === 176 && row.every(c => /^#[a-f0-9]{6}$/i.test(c))));
    if (id >= 3) assert.deepEqual(grid, fieldLandscape(id));
    // Only the narrow strips to the left and right survive cropping and the character overlay.
    const pixels = grid.flatMap(row => [...row.slice(39, 55), ...row.slice(121, 137)]);
    assert.ok(new Set(pixels).size > 8, 'sufficient detail in scene ' + id);
    sides.add(pixels.join(''));
  }
  assert.equal(sides.size, 9);
});

test('the new scenes are loaded and unknown IDs fall back to Pantanal', () => {
  const doc = read('index.html');
  assert.match(doc, /src="field-landscapes\.js/);
  for (const invalid of [null, -1, 9, 42]) assert.deepEqual(fieldPostcard(invalid), fieldPostcard(0));
});
