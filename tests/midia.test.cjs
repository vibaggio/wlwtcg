const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  let failed = null;
  const React = {
    useState: () => [failed, value => { failed = value; }],
    createElement: (tag, props) => ({tag, ...props})
  };
  const ctx = {React};
  vm.runInNewContext(fs.readFileSync('emae/midia.js','utf8'), ctx);
  return ctx.EmaeMedia;
}
const src = 'https://jpwaszlegloctkrfvpca.supabase.co/storage/v1/object/public/fotos/anta_jmay.jpg';
const cdn = 'https://media.wildlens.com.br/v261226-005-';
test('Preserva imagens locais, externas, alternativas e URLs assinadas', () => {
  const media = setup();
  for (const url of [null,'art.webp',src+'?token=test',src+'2',src.replace('jpwaszlegloctkrfvpca','other')])
    assert.equal(media.Card({src:url}).src,url);
});
test('Só falha para a tela após esgotar a reserva e tenta a CDN em novas cartas', () => {
  const media = setup();
  let errors = 0;
  const props = {src,style:{objectPosition:'67% 43%'},alt:'Anta',onError:()=>errors++};
  assert.equal(media.Thumb(props).src,cdn+'miniatura.webp');
  assert.equal(media.Full(props).src,cdn+'ampliacao.webp');
  const card = media.Card(props);
  assert.equal(card.src,cdn+'carta.webp');
  assert.equal(card.style,props.style);
  card.onError();
  assert.equal(errors,0);
  const backup = media.Card(props);
  assert.equal(backup.src,src);
  backup.onError();
  assert.equal(errors,1);
  assert.equal(media.Card({src:src.replace('anta_jmay.jpg','Ema_acosta.jpg')}).src,
    'https://media.wildlens.com.br/v261226-002-carta.webp');
});
