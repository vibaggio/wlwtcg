// Full site, real styles and card renderer. All sessions and payments are fixtures.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function service(){
 const client=window.supabase.createClient(),rpc=client.rpc,from=client.from;
 const s=window.backs={balance:750,offers:{},ops:[],mine:{owned:['original','alfa'],cards:{},revision:0,base:'alfa'}};
 for(const id of 'guara legado ceu mare-de-azulejos mare reserva micelio fotograma nascente atlas voo-solar luar-do-cerrado entre-manchas caderneta agua-quieta jubileu norte varzea olho-da-lente pena-de-tinta'.split(' '))s.offers[id]={price:100,owned:false};
 client.auth.getSession=async()=>({data:{session:{user:{id:'fixture'},access_token:'local'}}});
 client.rpc=async(name,p)=>{
   if(localStorage.levelFixture){
     if(name==='app_account_status')return {data:{level:Number(localStorage.levelFixture),xp_into:0,xp_need:140}};
     if(name==='app_checkin_receipt')localStorage.levelFixture='3';
   }
   if(name==='app_my_access')return {data:{show_purchases:true,allow_purchases:true}};
   if(name==='app_frame_wallet')return {data:{regular:1,water:1}};
   if(name==='app_apply_frame'){
    s.applied=(s.applied||0)+1; s.frame=p.p_model;
    return {data:{frame:s.frame,wallet:{regular:0,water:1}}};
   }
   if(name!=='app_card_backs')return rpc(name,p);
   if(p.p_player!=='fixture')throw Error('wrong account');
   s.ops.push(p);let status='ok';
   if(p.p_operation==='level_notice')return {data:{status:Number(localStorage.levelFixture)>=3?(localStorage.readGift?'seen':'pending'):'none'}};
   if(p.p_operation==='notice_seen'){localStorage.readGift='yes';return {data:{status:'seen'}}}
   if(['mine','card','all'].includes(p.p_operation)){
     if(p.p_operation==='all'){s.mine.base=p.p_code;s.mine.cards={};status='saved'}
     if(p.p_operation==='card'){s.mine.cards[p.p_card]=p.p_code;status='saved'}
     return {data:structuredClone({...s.mine,status})};
   }
   if(p.p_operation==='buy_petals'){
     if(s.offers[p.p_code].price!==p.p_price)status='price_changed';
     else {s.balance-=p.p_price;s.offers[p.p_code].owned=true;s.mine.owned.push(p.p_code);status='purchased'}
   }
   return {data:structuredClone({currency:'petals',status,offers:s.offers,balance:s.balance,allowed:true})};
 };
 client.from=table=>{
   const q=from(table);
   if(table==='v_card_full')q.then=(done,fail)=>Promise.resolve({data:s.empty?[]:[0,1].map(i=>({
    ...landingGalleryCards[0],card_id:'copy'+i,owner_id:'fixture',species_id:'s0',serial_number:i+1,frame_key:i?'atlas':s.frame||'legacy',
    primary_biome:'Pampa',family:'Mephitidae',conservation_status:'Vulneravel',rarity_tier:'rara',
    common_name:'Zorrilho',scientific_name:'Conepatus chinga',image_url:'brand/naturalismo/zorrilho.webp',photographer:'Fotógrafo - Felipe Peters'
   }))}).then(done,fail);
   return q;
 };
}
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce',hasTouch:true});
  page.setDefaultTimeout(6500);
  const errors=[],writes=[];
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  await routeApp(page,writes,service);
  const q=s=>page.locator(s),trial=q('.vb-trial'),items=q('.vb-tile'),buy=trial.locator('.vb-primary');
  const esc=()=>page.keyboard.press('Escape'),btn=(root,name)=>root.getByRole('button',{name,exact:true});
  const fit=async w=>{
   await page.setViewportSize({width:w,height:w===320?620:820});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   const bad=await page.evaluate(()=>[...document.querySelectorAll('.vb-store, .vb-modal[open], .vb-stage, .vb-grid, .vb-row')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
   assert.deepEqual(bad,[],'horizontal overflow at '+w+' '+JSON.stringify(bad));
  };
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();
  await q('.ea-tabs [data-group=loja]').click();
  await q('.ea-hub-loja').getByText('Versos de carta',{exact:true}).click();
  await items.last().waitFor();assert.equal(await items.count(),20);
  assert.equal(await q('.vb-store img[src*="alfa"]').count(),0);
  for(const [key,n] of [['tracos',11],['fauna',9],['all',20]]){
    await q('.vb-store select').selectOption(key);assert.equal(await items.count(),n);
  }
  await items.last().scrollIntoViewIfNeeded();await page.waitForTimeout(150);
  const top=await items.last().evaluate(el=>el.getBoundingClientRect().top);
  await items.last().click();await trial.locator('.vb-stage .tcard').waitFor();
  assert.equal(await trial.locator('.vb-cover').count(),2);
  await page.keyboard.press('ArrowRight');assert.equal(await trial.locator('h3').innerText(),'Guará de papel');
  await btn(trial,'Verso anterior').click();assert.equal(await trial.locator('h3').innerText(),'Pena de tinta');
  await btn(trial,'Trocar carta').click();await btn(q('.vb-options'),'Zorrilho · #2').click();
  await btn(trial,'Verso').click();await trial.locator('.vb-stage').click();await trial.locator('.tcard').waitFor();
  await trial.locator('.vb-stage').click();await trial.locator('img.vb-image').waitFor();
  const rect=await trial.locator('.vb-stage').boundingBox();
  await page.mouse.move(rect.x+rect.width*.7,rect.y+60);await page.mouse.down();
  await page.mouse.move(rect.x+rect.width*.3,rect.y+60,{steps:5});await page.mouse.up();
  assert.equal(await trial.locator('h3').innerText(),'Guará de papel');
  assert.equal(await trial.locator('img.vb-image').count(),1,'swipe must not flip the card');
  await page.keyboard.press('ArrowLeft');
  await buy.click();await btn(q('.vb-checkout'),'Cancelar').click();
  assert.match(await trial.innerText(),/#2/);assert.equal(await page.evaluate(()=>backs.ops.filter(p=>p.p_operation==='buy_petals').length),0);
  for(const w of [320,390,768,1366]){await fit(w);await btn(trial,'Lado a lado').click();await fit(w)}
  await esc();
  assert.ok(await items.last().evaluate(e=>document.activeElement===e));
  assert.ok(Math.abs(await items.last().evaluate(e=>e.getBoundingClientRect().top)-top)<4,'scroll position');
  await items.first().click();await trial.locator('.tcard').waitFor();
  await btn(trial,'Próximo verso').click();await buy.click();
  await page.evaluate(()=>{backs.offers.legado.price=115});
  await q('.vb-checkout .vb-primary').click();await trial.getByText(/preço mudou/).waitFor();
  await buy.click();await q('.vb-checkout .vb-primary').click();await btn(trial,'Ir à coleção').waitFor();
  assert.deepEqual(await page.evaluate(()=>[backs.balance,backs.mine.base,backs.ops.at(-1).p_code]),[635,'alfa','legado']);
  assert.equal(await trial.locator('.vb-foot span').innerText(),'Já obtido');
  await esc();
  assert.equal(await items.first().locator('.vb-price').innerText(),'100 Pétalas');
  assert.equal(await items.nth(1).locator('.vb-price').innerText(),'Já obtido');
  assert.match(await items.nth(1).getAttribute('aria-label'),/Já obtido/);
  assert.equal(await q('.vb-editorial strong').innerText(),'Já obtido');
  await btn(q('.vb-store'),'À venda').click();assert.equal(await items.count(),19);
  await btn(q('.vb-store'),'Obtidos').click();assert.equal(await items.count(),1);
  await items.first().click();assert.equal(await trial.locator('.vb-arrow').count(),0);
  assert.equal(await trial.getByRole('button',{name:/Comprar/}).count(),0);
  await btn(trial,'Ir à coleção').click();
  await q('.wl-collection-cards [role=button]').first().click();
  await q('.ea-specimen img[src$="alfa.webp"]').waitFor({state:'attached'});
  const customize=btn(q('.ea-specimen'),'Personalizar moldura'),editor=q('.ef-editor');
  await customize.click();await editor.getByText(/Saldo comum/).waitFor();
  const models=editor.getByRole('combobox');
  assert.deepEqual(await models.locator('option').allTextContents(),['Legado','Atlas','Caderneta','Reserva','Várzea']);
  await models.selectOption('water');await editor.getByText('Várzea · 1').waitFor();
  await btn(editor,'Aplicar moldura').click();await btn(editor,'Voltar').click();
  assert.equal(await page.evaluate(()=>backs.applied||0),0);
  for(const w of [320,390,768,1366]){
    await page.setViewportSize({width:w,height:720});
    assert.ok(await editor.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().width<=innerWidth));
  }
  await models.selectOption('jade');await btn(editor,'Aplicar moldura').click();
  await btn(editor,'Confirmar aplicação').evaluate(el=>{el.click();el.click()});
  await q('.ea-specimen').getByText(/definitiva aplicada/).waitFor();
  assert.deepEqual(await page.evaluate(()=>[backs.applied,backs.frame,backs.mine.base]),[1,'jade','alfa']);
  assert.equal(await customize.count(),0);
  await btn(q('.ea-specimen'),'Verso desta carta').click();await q('.vb-option').filter({hasText:'Entre copas'}).click();
  await q('.vb-picker .vb-primary').click();await q('.ea-specimen img[src$="/legado.webp"]').waitFor({state:'attached'});
  await esc();await q('.wl-collection-toolbar').getByText('Escolher verso para todas').click();
  await q('.vb-picker .vb-primary').click();await btn(q('.vb-modal').last(),'Voltar').click();
  assert.equal(await page.evaluate(()=>Object.keys(backs.mine.cards).length),1);
  await q('.vb-picker .vb-primary').click();await btn(q('.vb-modal').last(),'Confirmar').click();
  await q('.vb-picker').waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>Object.keys(backs.mine.cards).length),0);
  await page.evaluate(()=>{backs.empty=true;backs.balance=0;document.documentElement.dataset.theme='dark'});
  await fit(390);await q('.atlas-strip [data-group=loja]').tap();
  await q('.atlas-flyout').getByText('Versos de carta',{exact:true}).tap();
  await items.first().tap();await trial.getByText(/Quando você tiver/).waitFor();assert.ok(await buy.isDisabled());
  await fit(320);await esc();
  await q('.atlas-strip [data-group=mais]').tap();await q('.atlas-flyout').getByText('Meus versos').tap();
  await q('.vb-picker').waitFor();await fit(320);
  await esc();await page.evaluate(()=>{localStorage.levelFixture='2'});
  await page.reload();await q('.fc-trigger').waitFor();
  await page.waitForFunction(()=>backs.ops.some(p=>p.p_operation==='level_notice'));
  assert.equal(await q('.vb-reward').count(),0);
  await page.evaluate(()=>{backs.mine.base='original'});
  await q('.fc-trigger').click();await q('.fc-entry .fc-pill').click();
  await page.waitForFunction(()=>localStorage.levelFixture==='3');await esc();
  const reward=q('.vb-reward[open]');
  await reward.waitFor();await fit(320);
  assert.match(await reward.innerText(),/Sementes da Conexão/);
  assert.ok(await reward.locator('img').evaluate(el=>el.complete&&el.naturalWidth>0));
  await fit(390);await fit(1366);
  await btn(reward,'Ver em Meus versos').click();
  await q('.vb-picker .vb-choice img[src$="alfa.webp"]').waitFor();
  assert.equal(await page.evaluate(()=>backs.mine.base),'original');
  assert.equal(await page.evaluate(()=>backs.ops.filter(p=>p.p_operation==='notice_seen').length),1);
  await esc();await page.reload();
  await page.waitForFunction(()=>backs.ops.some(p=>p.p_operation==='level_notice'));
  assert.equal(await q('.vb-reward').count(),0);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('Card back store and collection passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
