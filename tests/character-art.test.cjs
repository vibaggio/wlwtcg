const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const art = vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, '..', 'field-sprites.js'), 'utf8') + '\n;FieldSprites',
  { React: {} },
);
const bodies = ['masc', 'fem', 'nb'];
const hats = ['none', 'chapeu', 'bandana', 'gorro', 'palha', 'bone', 'capacete', 'viseira', 'touca', 'cangaceiro'];
const eyes = ['none', 'oculos', 'sol', 'protecao', 'ambar'];

test('all bodies retain a distinct hairstyle and all eight dyes under every hat', () => {
  const colors = ['natural', ...Object.keys(art.hairColors)];
  assert.equal(colors.length, 9);
  for (const cabeca of hats) {
    for (const olhos of eyes) {
      const heads = new Set();
      for (const body of bodies) {
        for (const hair of colors) {
          const head = art.person({ body, cabeca, olhos, hair }).slice(0, 30);
          heads.add(JSON.stringify(head));
        }
      }
      assert.equal(heads.size, bodies.length * colors.length, cabeca + ' + ' + olhos);
    }
  }
  for (const body of bodies) {
    assert.deepEqual(art.person({ body, hair: 'unknown' }), art.person({ body }));
  }
});

test('new catalogue pieces have distinct pixel drawings and stay visible on the character', () => {
  const slots = {
    outfit: ['anorak', 'safari', 'pala'],
    cabeca: ['cangaceiro', 'touca', 'viseira'],
    olhos: ['ambar'],
    mao: ['bussola', 'cantil', 'rede'],
  };
  const icons = new Set();
  for (const [slot, keys] of Object.entries(slots)) {
    for (const key of keys) {
      const drawing = art.piece(slot, key);
      assert.ok(drawing.flat().filter(Boolean).length > 35, key);
      icons.add(JSON.stringify(drawing));
      for (const body of bodies) {
        assert.notDeepEqual(art.person({ body, [slot]: key }), art.person({ body }), key);
      }
    }
  }
  assert.equal(icons.size, 10);
});

test('each handheld object fits the existing sprite with a visible wrist and grip', () => {
  const hands = ['lupa', 'lanterna', 'camera', 'binoculo', 'prancheta', 'bussola', 'cantil', 'rede'];
  for (const body of bodies) {
    const bare = art.person({ body, olhos: 'ambar' });
    for (const mao of hands) {
      const sprite = art.person({ body, mao, olhos: 'ambar' });
      assert.equal(sprite.length, 54);
      assert.ok(sprite.every(row => row.length === 48 && !row[47]), mao);
      // Nothing in the hand can cover the lenses, even the long net.
      for (let y = 18; y <= 25; y++) assert.deepEqual(sprite[y].slice(11, 35), bare[y].slice(11, 35));
      const skin = sprite[39][33];
      assert.equal(skin, '#ffc28c', mao);
      assert.equal(sprite[38][34], skin, mao);
      if (['lupa', 'lanterna', 'rede'].includes(mao)) {
        // The shaft must reach the fingers, not end a few pixels above them.
        for (let y = 33; y <= 36; y++) assert.ok(sprite[y].slice(36, 39).some(Boolean), mao);
        assert.equal(sprite[38][37], skin, mao);
      }
    }
  }
});
