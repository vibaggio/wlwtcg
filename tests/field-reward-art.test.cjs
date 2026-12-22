const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const read = name => readFileSync(path.join(__dirname, '..', name), 'utf8');
const context = { window: {}, React: {createElement: (type, props, ...children) => ({type, props, children})} };
const { Layer, Frame, Icon } = vm.runInNewContext(
  read('field-sprites.js') + '\n' + read('field-reward-art.js') + '\nwindow.FieldRewardArt;',context);
const animals = ['capivara', 'quati', 'beija-flor', 'coruja', 'borboletas', 'onca'];
const weather = ['chuva','neblina','folhas','vaga-lumes'];

test('five distinct growth stages per biome, stable seed and crown limits', () => {
  const frames = new Set();
  const art = (frame,stage) => JSON.stringify(Frame({frame,stage,still:true}));
  for (const frame of ['mata','cerrado','pantanal']) {
    assert.equal(art(frame,-1),art(frame,1));
    assert.equal(art(frame,6),art(frame,5));
    for (let stage=1;stage<=5;stage++) {
      const markup=art(frame,stage);
      assert.doesNotMatch(markup,/NaN|undefined|fra-flutter|Infinity/);
      frames.add(markup);
      const live = JSON.stringify(Frame({frame,stage}));
      assert.equal(live.includes('fra-flutter'),stage>=4);
    }
  }
  for (const frame of ['aguape','penas','fossil']) {
    assert.equal(art(frame,1),art(frame,5));
    frames.add(art(frame,1));
  }
  assert.equal(frames.size,18);
});

test('fireflies appear in both night scenes, without suppressing the visitor in daylight', () => {
  for (const scene of [0,1,2,3,4,5,6,7,8]) {
    const night = scene===2 || scene===8;
    for (const visitor of animals) for (const effect of weather) {
      const layer=Layer({visitor,effect,scene});
      assert.equal(layer.props.animal,visitor);
      assert.equal(layer.props.sky,effect==='vaga-lumes'&&!night?null:effect);
    }
  }
});

test('empty slots and unrecognized values leave the original profile untouched', () => {
  for(const item of [null, undefined, 'none','toString','__proto__','constructor','<script>']) {
    assert.equal(Frame({frame:item}),null);
    assert.equal(Icon({item}),null);
    assert.equal(Layer({visitor:item,effect:item}),null);
  }
  for(const item of [...animals,...weather,'aguape','penas','fossil','mata','cerrado','pantanal']) {
    assert.equal(Icon({item}).props['aria-hidden'],true);
  }
});
