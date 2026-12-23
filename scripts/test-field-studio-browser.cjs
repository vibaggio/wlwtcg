const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  assert = require('node:assert/strict');
const cat = {
  avatars: [
    { key: 'av1', name: 'Mata', category: 'base', sort_order: 1 },
    { key: 'av2', name: 'Cerrado', category: 'base', sort_order: 2 },
    { key: 'av3', name: 'Rio', category: 'base', sort_order: 3 },
    { key: 'av4', name: 'Ceu', category: 'base', sort_order: 4 },
    { key: 'av5', name: 'Terra', category: 'base', sort_order: 5 },
    { key: 'av6', name: 'Sol', category: 'base', sort_order: 6 },
    { key: 'av7', name: 'Noite', category: 'base', sort_order: 7 },
    { key: 'av8', name: 'Areia', category: 'base', sort_order: 8 },
    { key: 'lvl10', name: 'Marco nivel 10', category: 'level', sort_order: 10 },
    { key: 'lvl20', name: 'Marco nivel 20', category: 'level', sort_order: 20 },
    { key: 'lvl30', name: 'Marco nivel 30', category: 'level', sort_order: 30 },
    { key: 'lvl40', name: 'Marco nivel 40', category: 'level', sort_order: 40 },
    { key: 'lvl50', name: 'Marco nivel 50', category: 'level', sort_order: 50 },
    { key: 'ins_saber', name: 'Sabedoria', category: 'insignia', sort_order: 101 },
    { key: 'ins_especie', name: 'Especialista', category: 'insignia', sort_order: 102 },
    { key: 'ins_arena', name: 'Pódio', category: 'insignia', sort_order: 103 },
    { key: 'ins_familia', name: 'Família completa', category: 'insignia', sort_order: 104 },
    { key: 'ins_bioma', name: 'Vida no bioma', category: 'insignia', sort_order: 105 },
    { key: 'ins_colecao', name: 'Coleção', category: 'insignia', sort_order: 106 },
    { key: 'ins_completo', name: 'Complecionista', category: 'insignia', sort_order: 107 },
  ],
  cosmetics: [
    { key: 'comum', name: 'Roupa comum', slot: 'outfit', price: 0, sort_order: 1 },
    { key: 'jaleco', name: 'Jaleco de pesquisador', slot: 'outfit', price: 300, sort_order: 2 },
    { key: 'colete', name: 'Colete de campo', slot: 'outfit', price: 250, sort_order: 3 },
    { key: 'chapeu', name: 'Chapéu de campo', slot: 'cabeca', price: 200, sort_order: 4 },
    { key: 'camera', name: 'Câmera', slot: 'mao', price: 400, sort_order: 5 },
    { key: 'moletom', name: 'Moletom', slot: 'outfit', price: 220, sort_order: 10 },
    { key: 'regata', name: 'Regata', slot: 'outfit', price: 150, sort_order: 11 },
    { key: 'poncho', name: 'Poncho de chuva', slot: 'outfit', price: 320, sort_order: 12 },
    { key: 'xadrez', name: 'Camisa xadrez', slot: 'outfit', price: 240, sort_order: 13 },
    { key: 'bone', name: 'Boné', slot: 'cabeca', price: 160, sort_order: 20 },
    { key: 'gorro', name: 'Gorro', slot: 'cabeca', price: 160, sort_order: 21 },
    { key: 'bandana', name: 'Bandana', slot: 'cabeca', price: 120, sort_order: 22 },
    { key: 'palha', name: 'Chapéu de palha', slot: 'cabeca', price: 200, sort_order: 23 },
    { key: 'capacete', name: 'Capacete de campo', slot: 'cabeca', price: 320, sort_order: 24 },
    { key: 'binoculo', name: 'Binóculos', slot: 'mao', price: 300, sort_order: 30 },
    { key: 'prancheta', name: 'Prancheta', slot: 'mao', price: 180, sort_order: 31 },
    { key: 'lanterna', name: 'Lanterna', slot: 'mao', price: 220, sort_order: 32 },
    { key: 'lupa', name: 'Lupa', slot: 'mao', price: 160, sort_order: 33 },
    { key: 'oculos', name: 'Óculos de grau', slot: 'olhos', price: 150, sort_order: 40 },
    { key: 'sol', name: 'Óculos de sol', slot: 'olhos', price: 200, sort_order: 41 },
    { key: 'protecao', name: 'Óculos de proteção', slot: 'olhos', price: 280, sort_order: 42 },
  ],
};
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const init = `
const fixture=${JSON.stringify(cat)};
const h=React.createElement;
const api={items:fixture.cosmetics.map(i=>({...i,owned:['comum','colete','jaleco','bone','camera','bandana','gorro','oculos'].includes(i.key)})),
 character:{body:'fem',outfit:'colete',cabeca:'bone',olhos:'none',mao:'camera'},
 avatars:fixture.avatars.map(i=>({...i,owned:i.category==='base'||i.key==='lvl10',selected:i.key==='av1'})),
 rights:{show_purchases:true,allow_purchases:true},equipment:{price:5,owned:['tripod']},writes:[],coins:145,petals:1200};
const supabase={createClient:()=>({
 from(){return {select:()=>({not:()=>({data:[{title:'Maestria em fauna',reward_avatar_key:'ins_saber'}]})})}},
 async rpc(name,args){
 if(name==='app_my_character')return {data:{currency:'petals',balance:api.petals,character:api.character,items:api.items,...api.catalogue}};
 if(name==='app_my_avatars')return {data:api.avatars};
 if(name==='app_my_access')return {data:api.rights};
 if(name==='app_timed_expedition'&&!args?.p_action)return {data:api.equipment};
 api.writes.push([name,args]);if(api.reject)return {error:{message:'reject'}};
 if(name==='app_buy_visual'&&args.p_kind==='look'){
   const {p_key:key,p_expected_items:items,p_expected_price:price}=args;
   if(api.stale)return {error:{message:'quote_changed'}};
   if(api.wrong)return {data:{ok:true,currency:'petals',balance:api.petals,key,items:[],price}};
   api.items=api.items.map(i=>items.includes(i.key)?{...i,owned:true}:i);
   api.petals-=price;
   return {data:{ok:true,currency:'petals',balance:api.petals,key,items,price}};
 }
 if(name==='app_set_character'){api.character=args.p_character;return {data:{character:api.character}}}
 if(name==='app_set_avatar'){api.avatars=api.avatars.map(a=>({...a,selected:a.key===args.p_key}));return {data:args.p_key}}
 if(name==='app_timed_expedition'&&args.p_action==='buy'){api.equipment.owned.push(args.p_tactic);api.coins-=api.equipment.price;return {data:{...api.equipment}}}
 if(name==='app_buy_visual'&&args.p_kind==='item'){api.items=api.items.map(i=>{if(i.key!==args.p_key)return i;api.petals-=i.price;return {...i,owned:true}});return {data:{key:args.p_key,ok:true,items:[args.p_key],price:args.p_expected_price,balance:api.petals,currency:'petals'}}}
 throw Error(name)
 }
})};
`;
const ui = `
FieldRewards.current=()=>({wear:{},account:'fixture',call:async()=>{},reconcile:async()=>{}});
const appRoot=ReactDOM.createRoot(document.getElementById('root'));
function Demo({view,lang}){
 const [opened,toggle]=React.useState(true),[money,set]=React.useState(api.coins);
 const props={onClose:()=>toggle(false),coins:money,onChanged:()=>set(api.coins),lang};
 return h('div',{className:'revista-shell wrap'},
  h('main',{className:'revista-page','data-view':'loja',style:{maxWidth:954,margin:'auto'}},
   view==='shop'?h(VisualCosmetics,props):view==='gear'?h(EquipmentStore,props):
   h(React.Fragment,null,h(Avatar,{akey:'av1',lang,onClick:()=>toggle(true)}),opened&&h(view==='avatar'?AvatarPicker:CharacterPanel,props))));
}
let seq=0;window.mount=(view='shop',lang='pt',theme='light')=>{document.documentElement.dataset.theme=theme;ReactDOM.flushSync(()=>appRoot.render(h(Demo,{view,lang,key:++seq})))};
`;
async function load(p) {
  await p.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const f = url.pathname.slice(1);
    if (url.hostname !== 'wildlens.test' || f.includes('..')) return route.abort();
    if (f === '')
      return route.fulfill({
        contentType: 'text/html',
        body: read('index.html')
          .replace(/<script[\s\S]*?<\/script>/g, '')
          .replace(/<link [^>]*https:\/\/[^>]+>/g, ''),
      });
    if (fs.existsSync(path.join(root, f))) return route.fulfill({ path: path.join(root, f) });
    return route.abort();
  });
  await p.goto('https://wildlens.test/');
  for (let f of ['react', 'react-dom'])
    await p.addScriptTag({ path: path.join(root, 'node_modules', f, 'umd', f + '.production.min.js') });
  await p.addScriptTag({ content: init });
  for (let [, f] of read('index.html').matchAll(/<script [^>]*src="([\w.-]+\.js).*?"/g)) {
    const content = read(f);
    await p.addScriptTag({
      content:
        f === 'app.min.js'
          ? content.slice(0, content.lastIndexOf('ReactDOM.createRoot(document.getElementById("root"))'))
          : content,
    });
  }
  await p.addScriptTag({ content: ui });
  p.setDefaultTimeout(2200);
}
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1200, height: 860 }, reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await load(p);
    p.setDefaultTimeout(5000);
    const loc = (s) => p.locator(s),
      button = (name) => p.getByRole('button', { name, exact: true });
    const mount = async (v, l = 'pt', mode = 'light') => {
      await p.evaluate(
        ([view, lang, theme]) => {
          // Shop and profile can both contain .fs-item. Commit this mount
          // before waiting for its items, so the old language cannot match.
          ReactDOM.flushSync(() => mount(view, lang, theme));
        },
        [v, l, mode],
      );
      await loc({ shop: '.fs-look', avatar: '.fs-face', profile: '.fs-item', gear: '.fs-gear' }[v])
        .first()
        .waitFor();
    };
    const count = () => p.evaluate(() => api.writes.length);
    const click = (s) => loc(s).first().click();
    const categories = () => loc('.fs-rack > .fs-tabs button').allTextContents();
    const fit = async (label) => {
      const bad = await p.evaluate(() => {
        const nodes = [
          document.documentElement,
          ...document.querySelectorAll(
            '.fs-root, .fs-inner, .fs-layout, .fs-preview, .fs-root button, .fs-root .fs-rack',
          ),
        ];
        return nodes
          .filter((e) => e.scrollWidth > e.clientWidth + 2)
          .map((n) => [n.className, n.scrollWidth, n.clientWidth]);
      });
      assert.deepEqual(bad, [], label + ' ' + JSON.stringify(bad));
    };
    for (const width of [320, 360, 390, 768, 1366]) {
      await p.setViewportSize({ width, height: 800 });
      for (const lang of ['pt', 'en']) {
        const mode = lang === 'en' ? 'dark' : 'light';
        for (const view of ['shop', 'avatar', 'profile', 'gear']) {
          await mount(view, lang, mode);
          await fit(view + ' ' + width + ' ' + lang);
          if (view === 'shop') {
            assert.deepEqual(await categories(), lang === 'en'
              ? ['Sets', 'Scenes', 'All', 'Clothes', 'Headwear', 'Eyewear', 'Hands', 'Expedition']
              : ['Conjuntos', 'Cenários', 'Tudo', 'Roupas', 'Cabeça', 'Óculos', 'Mãos', 'Expedição']);
            assert.equal(await loc('.fs-look').count(), 6);
            await click('.fs-look');
            await fit('preview ' + width);
            await button(lang === 'en' ? 'All' : 'Tudo').click();
            const owned = lang === 'en' ? 'Owned' : 'Já obtido';
            assert.equal(await loc('[data-piece=comum] small').innerText(), lang === 'en' ? 'Starter' : 'Inicial');
            assert.equal(await loc('[data-piece=colete] small').innerText(), owned);
            assert.equal(await loc('[data-piece=jaleco] small').innerText(), owned);
            assert.equal(await loc('[data-piece=colete] .fs-state').getAttribute('aria-label'), lang === 'en' ? 'In use' : 'Em uso');
            assert.equal(await loc('[data-piece=scene_0] small').innerText(), lang === 'en' ? 'Free' : 'Grátis');
            await click('[data-piece=capacete]');
            assert.equal(await loc('[data-piece=capacete] small').innerText(), lang === 'en' ? '320 Petals' : '320 Pétalas');
            await fit('catalogue ' + width);
            await button(lang === 'en' ? 'Expedition' : 'Expedição').click();
            await click('.fs-gear');
            assert.equal(await loc('.fs-gear strong').getByText(owned, {exact:true}).count(), 1);
            await fit('kit ' + width);
          } else if (view === 'profile') {
            assert.deepEqual(await categories(), lang === 'en'
              ? ['Body', 'Stance', 'Hair', 'Skin', 'Details', 'Clothes', 'Headwear', 'Eyewear', 'Hands', 'Scenes']
              : ['Corpo', 'Postura', 'Cabelo', 'Pele', 'Detalhes', 'Roupas', 'Cabeça', 'Óculos', 'Mãos', 'Cenários']);
          }
        }
      }
    }
    assert.equal(await count(), 0);
    console.log('PT and EN, both themes, 320–1366px, all views, no purchases from previews');
    await mount('avatar');
    assert.equal(await loc('.fs-face').count(), 20);
    await button('Níveis').click();
    assert.equal(await loc('.fs-face').count(), 5);
    await loc('.fs-face').last().click();
    assert.ok(await button('Bloqueado').isDisabled());
    await button('Conquistas').click();
    assert.equal(await loc('.fs-face').count(), 7);
    await p.getByText(/Maestria em fauna/).waitFor();
    await button('Iniciais').click();
    await button('Cerrado').click();
    assert.equal(await count(), 0);
    await button('Usar avatar').click();
    await p.getByText('Avatar atualizado.').waitFor();
    assert.equal(await p.evaluate(() => api.avatars.find((a) => a.selected).key), 'av2');
    await p.keyboard.press('Escape');
    await loc('dialog').waitFor({ state: 'detached' });
    await click('button.fs-avatar');
    await button('Personagem').click();
    await loc('.fs-item').first().waitFor();
    assert.equal(await loc('[data-piece=poncho]').count(), 0);
    assert.equal(await loc('[data-shape]').count(),5);
    assert.equal(await p.getByRole('button',{name:/^(Masculino|Feminino|Não binário|Male|Female|Non-binary)$/}).count(),0);
    await click('[data-shape=d]');
    await button('Restaurar visual salvo').click();
    assert.ok(await button('Salvar visual').isDisabled());
    await button('Sortear entre minhas peças').click();
    assert.ok(await button('Salvar visual').isEnabled());
    await button('Restaurar visual salvo').click();
    await button('Roupas').click();
    await click('[data-piece=jaleco]');
    await button('Salvar visual').click();
    await p.getByText('Visual salvo.').waitFor();
    assert.equal(await p.evaluate(() => api.character.outfit), 'jaleco');
    assert.equal(await count(), 2);
    await mount('shop');
    await loc('.fs-look').nth(2).click();
    assert.equal(await loc('.fs-scene-name').innerText(), 'Anoitecer');
    assert.equal(await button('Salvar visual').count(), 0);
    await button('Restaurar visual salvo').click();
    assert.equal(await loc('.fs-scene-name').innerText(), 'Pantanal');
    await click('.fs-look');
    assert.equal(await button('Salvar visual').count(), 0);
    await button('Comprar por 200 Pétalas').click();
    await p.keyboard.press('Escape');
    await loc('dialog').waitFor({ state: 'detached' });
    assert.equal(await count(), 2);
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Comprar por 200 Pétalas');
    await button('Comprar por 200 Pétalas').click();
    await button('Confirmar compra').evaluate((b) => {
      b.click();
      b.click();
    });
    await p.getByText('Compra concluída.').waitFor();
    assert.equal(await count(), 3);
    assert.equal(await p.evaluate(() => api.character.outfit), 'jaleco');
    await button('Próximo cenário').click();
    await button('Salvar visual').click();
    await p.getByText('Visual salvo.').waitFor();
    assert.equal(await p.evaluate(() => api.character.cabeca), 'chapeu');
    assert.equal(await p.evaluate(() => api.character.scene), 1);
    await button('Expedição').click();
    await loc('.fs-gear').last().click();
    await button('Comprar por 5 moedas').click();
    await button('Confirmar compra').click();
    await p.getByText('Compra concluída.').waitFor();
    assert.deepEqual(await p.evaluate(() => api.writes.at(-1)), [
      'app_timed_expedition',
      { p_action: 'buy', p_tactic: 'binoculars' },
    ]);
    await mount('gear');
    await loc('.fs-gear').nth(2).click();
    await button('Cancelar').click();
    assert.equal(await count(), 5);
    await loc('.fs-gear').nth(2).click();
    await button('Confirmar compra').click();
    await loc('dialog').waitFor({ state: 'detached' });
    assert.equal(await count(), 6);
    await p.evaluate(() => {
      api.rights = { show_purchases: false, allow_purchases: false };
      mount('shop');
    });
    await loc('.fs-item').first().waitFor();
    assert.deepEqual(await categories(), ['Roupas', 'Cabeça', 'Óculos', 'Mãos', 'Cenários']);
    assert.equal(await button('Roupas').getAttribute('aria-pressed'), 'true');
    assert.equal(await loc('[data-piece=poncho]').count(), 0);
    await p.evaluate(() => (api.rights.show_purchases = true));
    await mount('shop');
    await button('Roupas').click();
    await click('[data-piece=poncho]');
    assert.ok(await button('Comprar por 320 Pétalas').isDisabled());
    await p.evaluate(() => {
      api.rights.allow_purchases = true;
      api.petals = 10;
    });
    await mount('shop');
    await button('Roupas').click();
    await click('[data-piece=poncho]');
    assert.ok(await button('Comprar por 320 Pétalas').isDisabled());
    await p.getByText('Faltam 310 Pétalas.').waitFor();
    await p.evaluate(() => {
      api.petals = 350;
      api.reject = true;
    });
    await mount('shop');
    await button('Roupas').click();
    await click('[data-piece=poncho]');
    await button('Comprar por 320 Pétalas').click();
    await button('Confirmar compra').click();
    await p.getByText(/Compra não confirmada/).waitFor();
    assert.equal(await count(), 7);
    assert.ok(await button('Comprar por 320 Pétalas').isDisabled());
    await mount('profile');
    assert.equal(await loc('.fs-scene-name').innerText(), 'Mata');
    await click('[data-shape=d]');
    await button('Salvar visual').click();
    await p.getByText(/Não foi possível confirmar/).waitFor();
    assert.equal(await p.evaluate(() => api.character.shape), 'a');
    await mount('avatar');
    await button('Rio').click();
    await button('Usar avatar').click();
    await p.getByText(/Confira seu perfil/).waitFor();
    assert.equal(await p.evaluate(() => api.avatars.find((a) => a.selected).key), 'av2');
    // Carry the draft into the shop without exposing the profile editor there.
    await p.evaluate(() => {
      const wardrobe = { current: {} };
      window.EmaeMobile = { useNavigation: () => ({
        shop: true, wardrobe, visitShop: () => mount('shop'), personal: () => mount('profile'),
      }) };
      api.petals = 2000;
      api.reject = false;
      api.writes = [];
      api.catalogue = { look_discount_pct: 20, look_min_items: 2, looks: [
        { key: 'sertao', scene: 4, pt: 'Sertão em flor', en: 'Blooming backlands',
          parts: { outfit: 'safari', cabeca: 'cangaceiro', olhos: 'ambar', mao: 'cantil' } },
      ] };
      api.items.push(...[
        ['outfit','safari','Camisa de campo',240], ['cabeca','cangaceiro','Chapéu de couro',200],
        ['olhos','ambar','Lentes âmbar',180], ['mao','cantil','Cantil',180],
        ['scene','scene_4','Caatinga em flor',220], ['scene','scene_6','Pampa de geada',220],
      ].map(([slot,key,name,price]) => ({ slot,key,name,price,owned:false })));
    });
    await mount('profile');
    await button('Cenários').click();
    assert.equal(await loc('.fs-item').count(), 3);
    await p.setViewportSize({width:360,height:780});
    await button('Corpo').click(); await click('[data-shape=e]');
    await button('Cabelo').click();
    assert.equal(await loc('[data-hair]').count(), 12);
    assert.equal(await loc('[data-hairstyle]').count(), 12);
    await button('Vermelho').click();
    await button('Sem cabelo').click();
    assert.equal(await button('Vermelho').getAttribute('aria-pressed'), 'true');
    await button('Crespo longo').click();
    await button('Pele').click();
    assert.equal(await loc('[data-skin]').count(), 8);
    await button('Tom 8').click();
    await fit('skin palette');
    await button('Cabelo').click();
    assert.equal(await button('Vermelho').getAttribute('aria-pressed'), 'true');
    assert.equal(await button('Ruivo').getAttribute('aria-pressed'), 'false');
    assert.equal(await button('Crespo longo').getAttribute('aria-pressed'), 'true');
    await click('[data-hair=violeta]');
    await fit('hair palette');
    await click('.ea-bridge');
    await click('[data-look=sertao]');
    assert.equal(await button('Conjuntos').getAttribute('aria-pressed'), 'true');
    assert.equal(await loc('[data-hair]').count(), 0);
    assert.match(await loc('.fs-rack .fs-caption').innerText(), /1 conjunto/);
    const review=loc('[data-review-look=sertao]');
    assert.match(await review.textContent(), /816 Pétalas/);
    await review.click();
    await fit('set receipt');
    const bill=loc('.fs-breakdown');
    assert.equal(await bill.locator('li').count(),5);
    assert.match(await bill.innerText(), /Caatinga em flor.*220 Pétalas/s);
    assert.match(await loc('.fs-saving b').innerText(), /−204 Pétalas/);
    await button('Cancelar').click();
    assert.equal(await count(), 0);
    await button('Cenários').click();
    await click('[data-piece=scene_4]');
    assert.equal(await button('Comprar por 220 Pétalas').count(), 1);
    assert.equal(await review.count(), 0);
    await button('Restaurar visual salvo').click();
    await button('Cenários').click();
    assert.equal(await loc('.fs-item').count(), 5);
    await click('[data-piece=scene_4]');
    assert.equal(await button('Salvar visual').count(), 0);
    await button('Comprar por 220 Pétalas').click();
    await button('Confirmar compra').click();
    await p.getByText('Compra concluída.').waitFor();
    assert.equal(await p.evaluate(() => api.character.scene), 1);
    await click('.ea-bridge');
    await button('Corpo').click(); await click('[data-shape=e]');
    await button('Pele').click();
    await button('Tom 7').click();
    await button('Cabelo').click();
    await button('Cacheado longo').click();
    await button('Vermelho').click();
    await click('.ea-bridge');
    await button('Cenários').click();
    await button('Conjuntos').click();
    await click('[data-look=sertao]');
    assert.match(await review.innerText(), /640 Pétalas/);
    await review.click();
    assert.match(await bill.innerText(), /Já obtido/);
    await button('Confirmar compra').evaluate(b=>{b.click();b.click()});
    await p.getByText('Compra concluída.').waitFor();
    assert.equal(await count(),2);
    assert.equal(await loc('[data-look=sertao] .fs-look-price').innerText(),'Já obtido');
    assert.deepEqual(await p.evaluate(()=>api.writes.at(-1)), ['app_buy_visual', {
      p_player:'fixture',p_kind:'look',
      p_key:'sertao',p_expected_price:640,p_expected_items:['ambar','cangaceiro','cantil','safari'],
    }]);
    assert.equal(await p.evaluate(()=>api.petals),1140);
    assert.equal(await p.evaluate(()=>api.character.scene),1);
    await button('Salvar visual').click();
    await p.getByText('Visual salvo.').waitFor();
    await mount('profile','en','dark');
    assert.equal(await loc('.fs-scene-name').innerText(),'Caatinga in bloom');
    assert.ok(await button('Save outfit').isDisabled());
    assert.equal(await loc('[data-shape=e]').getAttribute('aria-pressed'),'true');
    assert.equal(await p.evaluate(()=>Object.hasOwn(api.character,'body')),false);
    await p.setViewportSize({width:320,height:710});
    await button('Skin').click();
    assert.equal(await button('Tone 7').getAttribute('aria-pressed'),'true');
    await fit('English skin');
    await button('Hair').click();
    assert.equal(await button('Red').getAttribute('aria-pressed'),'true');
    assert.equal(await button('Long curly').getAttribute('aria-pressed'),'true');
    await fit('English cuts');
    await button('Twin buns').click();
    await button('Body').click(); await click('[data-shape=a]'); await button('Hair').click();
    assert.equal(await button('Twin buns').getAttribute('aria-pressed'),'true');
    await button('Body').click(); await click('[data-shape=e]'); await button('Hair').click();
    await button('Long curly').click();
    assert.ok(await button('Save outfit').isDisabled());
    assert.equal(await count(),3);
    await p.setViewportSize({width:360,height:780});
    await button('Scenes').click();
    assert.equal(await loc('.fs-item').count(),4);
    assert.equal(await loc('[data-piece=scene_6]').count(),0);
    await p.evaluate(()=>{api.items.forEach(i=>{if(['safari','ambar'].includes(i.key))i.owned=false});api.stale=true});
    await mount('shop');
    await click('[data-look=sertao]');
    await review.click();
    await button('Confirmar compra').click();
    await p.getByText(/Compra não confirmada/).waitFor();
    assert.equal(await button('Salvar visual').count(),0);
    assert.equal(await p.evaluate(()=>api.petals),1140);
    await p.evaluate(()=>{api.stale=false;api.wrong=true});
    await mount('shop');
    await click('[data-look=sertao]');
    await review.click();
    await button('Confirmar compra').click();
    await p.getByText(/Compra não confirmada/).waitFor();
    assert.equal(await button('Salvar visual').count(),0);
    console.log('Set pricing, separate scenes, color, independent appearance choices, stale and mismatched receipts passed');
    // Restore the simulated inventory after deliberately testing a stale purchase.
    await p.evaluate(()=>{api.wrong=false;api.items.forEach(i=>{if(['safari','ambar'].includes(i.key))i.owned=true})});
    await mount('profile');
    await button('Corpo').click();
    await fit('all silhouettes');
    await p.setViewportSize({width:720,height:1050});
    await p.evaluate(()=>document.documentElement.style.zoom='200%');
    await fit('body at 200%');
    const round=button('Tronco arredondado');
    await round.focus(); await p.keyboard.press('Space');
    assert.equal(await round.getAttribute('aria-pressed'),'true');
    assert.doesNotMatch(await loc('.fs-rack').innerText(),/masculino|feminino|não binário|gênero/i);
    await button('Detalhes').click(); await fit('details at 200%');
    await button('Cabelo').click(); await fit('hair at 200%');
    await p.evaluate(()=>document.documentElement.style.zoom='');
    await p.setViewportSize({width:360,height:780});
    await button('Corpo').click();
    for (const key of 'abcde') await click('[data-shape='+key+']');
    await button('Postura').click(); await click('[data-stance=lean]');
    await button('Detalhes').click(); await button('Finas').click();
    await button('Discretos').click(); await button('Turquesa').click(); await button('Dobrada').click();
    await fit('detail groups');
    await button('Cabelo').click(); await button('Trança lateral').click(); await button('Ameixa').click();
    await button('Salvar visual').click(); await p.getByText('Visual salvo.').waitFor();
    await mount('profile');
    const look=await p.evaluate(()=>api.character);
    for (const [key,value] of Object.entries({shape:'e',stance:'lean',brows:'line',lashes:false,stud:'aqua',cuffs:true,hairstyle:'tranca_lateral',skin:7,hair:'ameixa'})) assert.equal(look[key],value);
    assert.ok(await button('Salvar visual').isDisabled());
    assert.deepEqual(errors, []);
    console.log(
      'Owned-only saves, avatar unlocks, cancellation, focus, double-click, equipment, permissions, balance and RPC errors passed',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
