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

test('legacy styles retain the twelve independent colors under every hat', () => {
  const colors = Object.keys(art.hairColors);
  assert.equal(colors.length, 12);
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
    assert.deepEqual(art.person({ body, hair: 'natural' }), art.person({ body }));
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

test('twelve styles fit every hat, retain the hat artwork and leave the glasses visible', () => {
  assert.equal(art.styles.length, 12);
  // Shop icons are cropped to the outline. Pin the top-left of each one on the sprite.
  const origin = {
    chapeu: [4, 2], bandana: [4, 6], gorro: [8, 0], palha: [4, 2], bone: [9, 1],
    capacete: [9, 1], viseira: [8, 7], touca: [8, 0], cangaceiro: [5, 2],
  };
  for (const body of bodies) for (const cabeca of hats) {
    const cap = art.piece('cabeca', cabeca);
    const closed = !['none', 'bandana', 'viseira'].includes(cabeca);
    const crown = art.person({ body, cabeca }).slice(0, 12);
    for (const olhos of eyes) {
      const lens = art.piece('olhos', olhos);
      const variants = new Set();
      for (const hairstyle of art.styles) {
        const g = art.person({ body, cabeca, olhos, hairstyle, hair: 'vermelho' });
        assert.equal(g.length, 54);
        assert.ok(g.every(row => row.length === 48 && !row[47]));
        if (cabeca !== 'none') cap.forEach((row, y) => row.forEach((c, x) => {
          if (c) assert.equal(g[y + origin[cabeca][1]][x + origin[cabeca][0]], c, cabeca);
        }));
        if (olhos !== 'none') lens.forEach((row, y) => row.forEach((c, x) => {
          if (c) assert.equal(g[y + 18][x + 11], c, olhos);
        }));
        if (closed) assert.deepEqual(g.slice(0, 12), crown);
        variants.add(JSON.stringify(g.slice(0, 40)));
      }
      assert.equal(variants.size, art.styles.length, [body, cabeca, olhos].join('/'));
    }
  }
});

test('tones apply to the face, neck, arms and both hands, with and without an object', () => {
  assert.equal(new Set(art.skinTones).size, 8);
  const hands = ['none', 'lupa', 'lanterna', 'camera', 'binoculo', 'prancheta', 'bussola', 'cantil', 'rede'];
  for (const body of bodies) for (const mao of hands) {
    art.skinTones.forEach((color, index) => {
      const g = art.person({ body, skin: index + 1, mao, outfit: 'regata', hairstyle: 'liso_curto' });
      for (const [x, y] of [[21, 20], [21, 30], [12, 34], [11, 40], [34, 39]]) {
        assert.equal(g[y][x], color, [body, index, mao, x, y].join('/'));
      }
    });
  }
  assert.notEqual(art.hairColors.vermelho, art.hairColors.ruivo);
  for (const body of bodies) {
    const base = art.person({ body });
    for (const skin of [0, '2', null, 9, 3.5, {}, false])
      assert.deepEqual(art.person({ body, skin, hairstyle: 'constructor' }), base);
  }
});

test('a bare head follows the skin tone and keeps the dye out of every view', () => {
  for (const cabeca of hats) for (let skin=1;skin<=8;skin++) {
    const cfg={hairstyle:'sem_cabelo',skin,cabeca,hair:'ameixa',stud:'aqua'};
    const other={...cfg,hair:'azul'};
    assert.equal(art.appearance(cfg).hair,'ameixa');
    assert.deepEqual(art.person(cfg),art.person(other));
    assert.deepEqual(art.trailFrames(cfg),art.trailFrames(other));
    if (cabeca==='none') assert.equal(art.person(cfg)[10][22],art.skinTones[skin-1]);
  }
});

test('Trilhas preserves lashes and brows in front and profile, behind lenses', () => {
  function views(cfg) {
    const {frames,palette}=art.trailFrames(cfg);
    return frames.map(grid=>grid.map(row=>row.map(i=>palette[i])));
  }
  for (const hairstyle of art.styles) for(const skin of [1,4,8]) {
    const cfg={hairstyle,skin};
    const off=views(cfg), on=views({...cfg,lashes:true});
    const brows=['line','arch','bold'].map(brows=>views({...cfg,brows}));
    for (const i of [0,1]) {
      assert.notDeepEqual(off[i],on[i],hairstyle);
      assert.equal(new Set(brows.map(f=>JSON.stringify(f[i]))).size,3);
    }
    assert.deepEqual(off[2],on[2]);
    for (const olhos of eyes.slice(1)) {
      assert.deepEqual(views({...cfg,olhos}),views({...cfg,olhos,lashes:true}));
    }
  }
});

test('camera finish follows the grip and the shop icon, leaving other tools alone', () => {
  const finishes=[undefined,'cam-musgo','cam-cobre','cam-azul'];
  for (const mao of ['camera','lupa']) {
    for (const draw of [camera=>art.piece('mao',mao,camera),camera=>art.person({mao,camera})]) {
      const variants=finishes.map(c=>JSON.stringify(draw(c)));
      assert.equal(new Set(variants).size,mao==='camera'?4:1);
    }
  }
});
