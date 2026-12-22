const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm');
const { createHash } = require('node:crypto'),
  path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const { art, studio } = vm.runInNewContext(
  read('field-sprites.js') + '\n' + read('field-studio.js') + '\n;({art:FieldSprites,studio:FieldStudio})',
  { React: {} },
);
const slots = {
  outfit: 'comum colete jaleco poncho xadrez moletom regata',
  cabeca: 'chapeu bone palha gorro capacete bandana',
  olhos: 'oculos sol protecao',
  mao: 'camera binoculo lupa prancheta lanterna',
};
const all = Object.entries(slots).flatMap(([slot, s]) =>
  s.split(' ').map((key) => ({ slot, key, owned: true })),
);
const fingerprint = (grid) => createHash('sha256').update(JSON.stringify(grid)).digest('hex');
test('every possible character has a distinct 48 × 54 sprite', () => {
  const hashes = new Set();
  for (const body of ['fem', 'masc'])
    for (const outfit of slots.outfit.split(' '))
      for (const cabeca of ['none', ...slots.cabeca.split(' ')])
        for (const olhos of ['none', ...slots.olhos.split(' ')])
          for (const mao of ['none', ...slots.mao.split(' ')]) {
            const sprite = art.person({ body, outfit, cabeca, olhos, mao });
            assert.equal(sprite.length, 54);
            assert.ok(sprite.every((row) => row.length === 48));
            hashes.add(fingerprint(sprite));
          }
  assert.equal(hashes.size, 2352);
});
test('20 different portraits including five levels and seven achievements', () => {
  const keys =
    'av1 av2 av3 av4 av5 av6 av7 av8 lvl10 lvl20 lvl30 lvl40 lvl50 ins_saber ins_especie ins_arena ins_familia ins_bioma ins_colecao ins_completo'.split(
      ' ',
    );
  assert.equal(new Set(keys.map((k) => fingerprint(art.portrait(k)))).size, 20);
  assert.equal(fingerprint(art.portrait('unknown')), fingerprint(art.portrait('av1')));
});
test('piece art is complete, separate from the body and from the equipment', () => {
  const items = all.concat(['basic', 'monopod', 'tripod', 'binoculars'].map((key) => ({ key, slot: 'gear' })));
  const icons = items.map(({ slot, key }) => art.piece(slot, key));
  assert.ok(icons.every((grid) => grid.flat().filter(Boolean).length > 15));
  assert.equal(new Set(icons.map(fingerprint)).size, 25);
});
test('six outfits use the existing catalogue and preview does not confer ownership', () => {
  assert.equal(studio.looks.length, 6);
  for (const look of studio.looks) {
    assert.equal(studio.missing(all, look.parts).length, 0);
    assert.ok(studio.missing([], look.parts).length >= 3);
  }
  assert.equal(studio.owns(all, 'mao', 'binoculars'), false);
  assert.equal(studio.owns([{ slot: 'mao', key: 'camera', owned: false }], 'mao', 'camera'), false);
  assert.equal(studio.owns([], 'olhos', 'none'), true);
  assert.deepEqual(Object.keys(studio.normalize({ gear: 'monopod', scene: 1 })).sort(), [
    'brows',
    'cabeca',
    'cuffs',
    'hair',
    'hairstyle',
    'lashes',
    'mao',
    'olhos',
    'outfit',
    'scene',
    'shape',
    'skin',
    'stance',
    'stud',
  ]);
});
test('starter scenes are profile choices, independent of item ownership', () => {
  for (const scene of [0, 1, 2]) {
    const draft = studio.normalize({ scene });
    assert.equal(draft.scene, scene);
    assert.equal(studio.missing([], draft).length, 0);
  }
  for (const scene of [undefined, null, -1, 9, 1.5, '2', [], {}, true]) {
    assert.equal(studio.sceneOf({ scene }), 0);
    assert.equal(studio.normalize({ scene }).scene, 0);
  }
  assert.equal(studio.sceneOf(null), 0);
});
test('script order, shop entry and profile entry are wired in the application', () => {
  const doc = read('index.html'),
    app = read('app.min.js');
  const order = ['field-sprites.js', 'field-landscapes.js', 'field-studio.js', 'app.min.js', 'shop-and-album.js'].map((k) =>
    doc.indexOf(k),
  );
  assert.ok(order.every((n, i) => n > 0 && (!i || n > order[i - 1])));
  assert.match(doc, /field-studio\.css/);
  assert.match(app, /FieldSprites\.Character/);
  assert.match(app, /AvatarPicker,\{onClose:\(\)=>v\(!1\),onChanged:I,lang:t\}/);
  assert.match(read('shop-and-album.js'), /shopH\(FieldStudio\.Studio/);
  assert.match(read('field-journal.js'), /FieldStudio\.FieldEquipment/);
});
test('an outfit always lists its scene, prices only missing pieces and never sells a free scene', () => {
  const look = { key: 'sertao', pt: 'Sertão em flor', en: 'Blooming backlands', scene: 4,
    parts: { outfit: 'safari', cabeca: 'cangaceiro', olhos: 'ambar', mao: 'cantil' } };
  const items = Object.entries({ ...look.parts, scene: 'scene_4' }).map(([slot, key], n) =>
    ({ slot, key, price: [240, 200, 180, 180, 220][n], owned: false }));
  const data = { items, look_discount_pct: 20, look_min_items: 2 };
  const quote = () => studio.quoteLook(data, look);
  assert.equal(quote().price, 816);
  assert.equal(quote().savings, 204);
  assert.equal(studio.missing(items, { ...look.parts, scene: 4 }).length, 5);
  assert.equal(studio.quoteLook(data, { ...look, scene: 0 }).price, 640);
  assert.equal(studio.quoteLook(data, { ...look, scene: 5 }), null);
  items[4].owned = true;
  assert.equal(quote().price, 640);
  assert.ok(!quote().keys.includes('scene_4'));
  for (let n = 0; n < 3; n++) items[n].owned = true;
  assert.equal(quote().price, 180);
  assert.equal(quote().bundle, false);
  items[3].owned = true;
  assert.equal(quote().price, 0);
  assert.equal(studio.missing(items, { ...look.parts, scene: 4 }).length, 0);
  assert.equal(studio.normalize({ hair: 'violeta' }).hair, 'violeta');
  assert.equal(studio.normalize({ hair: 'constructor' }).hair, 'cafe');
});

test('appearance is free and legacy profiles keep their original tone and cut', () => {
  const legacy = studio.normalize({ body: 'fem' });
  assert.equal(legacy.skin, 3);
  assert.equal(legacy.hairstyle, 'tranca_lateral');
  assert.equal(legacy.hair, 'cobre');
  assert.equal(legacy.stance, 'close');
  assert.equal(legacy.stud, 'gold');
  assert.equal(Object.hasOwn(legacy,'body'),false);
  assert.deepEqual(art.person(legacy),art.person({body:'fem'}));
  for (const hairstyle of art.styles) for (const skin of [1,2,3,4,5,6,7,8]) {
    const cfg = { ...legacy, skin, hairstyle, hair: 'vermelho' };
    assert.deepEqual({ ...studio.normalize(cfg) }, cfg);
    assert.equal(studio.missing([], cfg).length, 0);
  }
});
