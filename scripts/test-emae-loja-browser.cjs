// HTML e estilos reais. Sessão, cartas e transações inteiramente locais.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS,photos=process.env.WL_STORE_PHOTOS;
function storeService(){
 const api=window.supabase.createClient(),from=api.from,rpc=api.rpc;
 const shop=window.shop={rights:{show_purchases:!localStorage.hide,allow_purchases:!localStorage.lock},events:[],empty:false,fail:false,listed:true,offers:true,items:[
  ['comum','Roupa comum','outfit',0],['colete','Colete','outfit',200],['camera','Câmera','mao',200],
  ['bone','Boné','cabeca',100],['chapeu','Chapéu de campo','cabeca',120],['poncho','Poncho','outfit',320]
 ].map(([key,name,slot,price],i)=>({key,name,slot,price,owned:i<4})),
 character:{body:'fem',outfit:'colete',cabeca:'bone',olhos:'none',mao:'camera'}};
 const card=(i,k)=>({...landingGalleryCards[i],card_id:'c'+k,species_id:'s'+i,image_url:shop.broken&&k===1?'/missing':'/picture/'+i,serial_number:k+1,max_supply:350,float_score:+(.956-k*.01).toFixed(3),frame_key:[null,'atlas','film','legacy','sun'][k%5]});
 api.from=table=>{
  const q=from(table);
  if(['v_card_full','card_instances','v_market_active','v_trade_offers_detail'].includes(table))q.then=(res,rej)=>{
   const items=[1,0].map((i,k)=>({...card(i,k),offered_by:k?'other':'fixture'}));
   const data={
    v_card_full:[1,0,2,7,5,2,1].map(card),card_instances:[{id:'c0',for_trade:true}],
    v_market_active:[0,2,5,7,1,2,0,1].map((i,k)=>({...card(i,k?10+k:0),seller_id:k?'other':'fixture',listing_id:'l'+k,price_currency:[65,80,90,100,135,180,230,290][k]})).filter((_,k)=>k||shop.listed),
    v_trade_offers_detail:shop.offers?[{offer_id:'o1',to_user_id:'fixture',from_username:'Marina',status:'pendente',items},{offer_id:'o2',from_user_id:'fixture',to_username:'Cauê',status:'pendente',items}]:[]
   }[table];
   return Promise.resolve(shop.fail&&table==='v_market_active'?{error:{message:'Offline'}}:{data:shop.empty?[]:data}).then(res,rej);
  };
  return q;
 };
 api.rpc=async(name,args)=>{
   if(name==='app_timed_expedition'&&!args?.p_action){
    const result=await rpc(name,args);return {data:{...result.data,price:5,owned:['tripod']}};
   }
   if(name==='app_my_access')return {data:shop.rights};
   if(name==='app_my_character')return {data:{currency:'petals',balance:145,items:shop.items,character:shop.character}};
   if(name==='app_player_binder'){
    await new Promise(r=>setTimeout(r,60));
    return {data:[7,1,2].map((i,k)=>card(i,k+23))};
   }
   if(['app_list_card','app_cancel_listing','app_buy_listing','app_respond_trade','app_create_trade_by_name','app_set_for_trade','app_cancel_trade','app_buy_visual','app_set_character'].includes(name)){
    shop.events.push([name,args]);
    await new Promise(r=>setTimeout(r,80));
    if(shop.reject)return {error:{message:'Ação indisponível'}};
    if(name==='app_cancel_listing')shop.listed=false;
    if(name==='app_set_character')shop.character=args.p_character;
    return {data:{key:args.p_key,ok:true,character:shop.character}};
   }
   return rpc(name,args);
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:860},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  const writes=[],errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await routeApp(page,writes,storeService);
  await page.route(origin+'/picture/*',r=>photos?
    r.fulfill({path:path.resolve(photos,r.request().url().split('/').pop()+'.jpg')}):
    r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#519575"/></svg>'}));
  const q=s=>page.locator(s),button=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{
   if(!out)return;
   await page.waitForTimeout(130);
   await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  };
  const fit=async width=>{
   await page.setViewportSize({width,height:width===320?675:850});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const issues=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    'main button:not(.tcard *, .fs-scene),.ea-store,.fs-preview,.fs-layout,.ea-review,.ea-picker,.ea-proposal,.ea-options,.fs-modal[open],.atlas-flyout[open]')]
    .filter(n=>n.getClientRects().length&&(n.scrollWidth>n.clientWidth+1||(n.matches('.ea-copy')&&n.scrollHeight>n.clientHeight+1))).map(n=>[n.className,n.clientWidth,n.scrollWidth]));
   assert.deepEqual(issues,[],'width '+width+': '+JSON.stringify(issues));
   assert.deepEqual(errors,[]);
  };
  const group=q('.ea-tabs [data-group=loja]');
  const notice=q('.ea-hub-loja .ea-market-notice');
  const checkNotice=async en=>{
   await group.click();await notice.waitFor();
   assert.equal(await notice.count(),1);
   assert.equal(await notice.getAttribute('role'),'note');
   assert.equal(await notice.locator('span').innerText(),en?'Coming soon':'Em breve');
   assert.match(await notice.innerText(),en?/Brazilian reais/:/Mercado em reais/);
   assert.match(await notice.innerText(),/18.*Pix/);
   assert.equal(await notice.locator('a,button,input,form,iframe,[tabindex],[data-to]').count(),0);
   assert.equal(await notice.evaluate(n=>!!n.closest('a,button,[data-to],[tabindex]:not([tabindex="-1"])')),false);
   assert.match(await q('.ea-hub-loja [data-to=mercado] small').innerText(),en?/coins/:/moedas/);
   for(const w of widths){
    await fit(w);
    assert.ok(await notice.evaluate(n=>[n,...n.querySelectorAll('*')].every(x=>!x.clientWidth||
      (x.scrollWidth<=x.clientWidth+1&&x.scrollHeight<=x.clientHeight+1))));
    if(w===1366||w===390)await shot('notice-'+(en?'en':'pt')+'-'+w);
   }
   await fit(1366);await q('.ea-return').click();
  };
  const go=async view=>{
   await group.click();
   await q('.ea-hub-loja [data-to='+view+']').click();
   await q('main[data-view='+view+']').waitFor();
   assert.equal(await q('.wl-highlights,.cs-shortcut').count(),0);
  };
  const widths=[1366,1024,851,850,768,390,360,320];
  const sizes=async key=>{
   for(const width of widths){
    await fit(width);
    if([1366,390,320].includes(width))await shot(key+width);
   }
   await fit(1366);
  };
  const events=()=>page.evaluate(()=>shop.events);
  const nav=i=>q('.ea-store-nav button').nth(i);
  const double=target=>target.evaluate(el=>{el.click();el.click()});
  const confirm=async()=>{
   await double(q('.ea-review .ea-main'));
   await q('.ea-review').waitFor({state:'detached'});
   await page.waitForFunction(()=>!document.querySelector('.ea-store-nav button:disabled'));
  };
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await page.evaluate(()=>document.fonts.ready);
  await checkNotice(false);
  await go('loja');await q('.fs-look').first().waitFor();
  await sizes('cosmetics');
  await q('.fs-look').first().click();
  await button('Comprar por 120 Pétalas').click();
  await fit(320);await shot('cosmetic-confirm');await page.keyboard.press('Escape');
  assert.deepEqual(await events(),[]);
  await fit(1366);await button('Expedição').click();await q('.fs-gear').last().click();
  await page.getByText(/Sem efeito em Trilhas/).first().waitFor();
  await go('mercado');const listings=q('.ea-listings>div');
  await listings.first().waitFor();await sizes('market');
  await fit(1024);await fit(1366);
  await fit(390);await q('.ea-filter-toggle').tap();
  await page.getByLabel('Preço máximo',{exact:true}).fill('95');assert.equal(await listings.count(),2);
  await q('.ea-shop-filters select').last().selectOption('price_desc');
  assert.match(await listings.first().locator('strong').last().textContent(),/90 moedas/);
  await button('Limpar filtros').click();await q('.ea-filter-toggle').tap();
  assert.equal(await listings.count(),7);
  await listings.last().locator('button.ea-main').tap();assert.ok(await q('.ea-review .ea-main').isDisabled());
  await page.keyboard.press('Escape');
  const buy=listings.first().locator('button.ea-main');
  await buy.focus();await page.keyboard.press('Enter');await q('.ea-review').waitFor();
  assert.match(await q('.ea-review').textContent(),/65 moedas/);
  await page.keyboard.press('Escape');assert.ok(await buy.evaluate(n=>n===document.activeElement));
  assert.deepEqual(await events(),[]);
  await buy.tap();await fit(320);await shot('buy');await confirm();
  assert.deepEqual(await events(),[['app_buy_listing',{p_listing:'l1'}]]);
  await fit(1366);await nav(1).click();
  assert.equal(await q('.ea-picker .ea-copy').count(),6);
  await q('.ea-picker .ea-copy').first().click();
  const price=q('.ea-sale input');
  for(const invalid of ['-10','0','2.5','3e2','9007199254740992']){
   await price.fill(invalid);assert.ok(await q('.ea-sale button').isDisabled());
  }
  await price.fill('80');await sizes('sale');
  await price.press('Enter');await q('.ea-review').waitFor();
  assert.match(await q('.ea-review').textContent(),/94%.*6%/);
  await confirm();
  assert.deepEqual((await events()).at(-1),['app_list_card',{p_card:'c1',p_price:80}]);
  await q('.ea-listings button.ea-secondary').click();
  await page.evaluate(()=>shop.fail=true);
  await confirm();await button('Tentar de novo').waitFor();
  await page.evaluate(()=>shop.fail=false);await button('Tentar de novo').click();
  await q('.ea-zero').waitFor();
  assert.equal((await events()).length,3);
  assert.deepEqual((await events()).at(-1),['app_cancel_listing',{p_listing:'l0'}]);
  await page.evaluate(()=>{shop.broken=true;document.documentElement.dataset.theme='dark'});
  await go('trocas');await q('.ea-showcase').waitFor();await sizes('showcase');
  await q('.ea-tools button').click();assert.equal(await q('.ea-showcase>div').count(),4);
  await double(q('.ea-showcase>div>button').first());
  await q('.ea-showcase>div>button[aria-pressed=false]').first().waitFor();
  await page.waitForFunction(()=>!document.querySelector('.ea-store-nav button:disabled'));
  assert.deepEqual((await events()).slice(3),[['app_set_for_trade',{p_card:'c0',p_on:false}]]);
  await nav(1).click();await sizes('offers');
  assert.doesNotMatch(await q('.ea-store').textContent(),/NaN|undefined/);
  await button('Aceitar troca').click();await fit(390);await shot('accept');await page.keyboard.press('Escape');
  await page.evaluate(()=>shop.reject=true);
  await button('Recusar').click();await confirm();await q('.ea-feedback[role=alert]').waitFor();
  await page.evaluate(()=>shop.reject=false);
  await button('Aceitar troca').click();await confirm();
  await button('Cancelar proposta').click();await confirm();
  assert.deepEqual((await events()).slice(4),[
   ['app_respond_trade',{p_offer:'o1',p_accept:false}],['app_respond_trade',{p_offer:'o1',p_accept:true}],
   ['app_cancel_trade',{p_offer:'o2'}]]);
  await nav(2).click();
  const input=q('.ea-find input'),mine=q('.ea-picker').first().locator('button').first(),theirs=q('.ea-picker').last().locator('button').first();
  await input.fill('Cauê');await input.press('Enter');await input.fill('Outra pessoa');
  await page.waitForTimeout(120);assert.equal(await q('.ea-picker').count(),0);
  await input.fill('NomeDeJogadorParaVerificarQuebrasDeLinha');await input.press('Enter');await mine.click();await theirs.click();
  await sizes('compose');
  await input.fill(' Marina ');assert.equal(await q('.ea-picker').count(),0);
  await input.press('Enter');await mine.waitFor();
  assert.equal(await q('.ea-copy[aria-pressed=true]').count(),0);
  await mine.click();await button('Conferir proposta').click();await page.getByText('Nenhuma carta',{exact:true}).waitFor();
  await page.keyboard.press('Escape');await theirs.click();await button('Conferir proposta').click();
  await fit(320);await shot('send');await confirm();
  assert.deepEqual((await events()).slice(7),[['app_create_trade_by_name',{p_to_username:'Marina',p_from_cards:['c0'],p_to_cards:['c23']}]]);
  await page.evaluate(()=>shop.empty=true);
  await q('.atlas-strip [data-group=loja]').tap();await q('.atlas-flyout').getByText('Mercado',{exact:true}).tap();
  await q('.ea-zero').waitFor();await nav(1).click();await button('Abrir um pacote').click();
  await q('main[data-view=pacotes]').waitFor();
  await fit(1366);await switchLanguage(page,'EN');await checkNotice(true);
  await page.evaluate(()=>shop.empty=false);
  await go('trocas');await button('New trade').waitFor();await nav(1).click();await button('Accept trade').waitFor();await fit(320);await shot('en');
  await fit(1366);await go('mercado');await button('Sell').waitFor();
  await fit(320);await fit(1366);await go('loja');await button('Clothes').waitFor();await fit(320);
  await fit(1366);await page.evaluate(()=>localStorage.lock='yes');await page.reload();
  await group.click();await q('.ea-hub-loja').waitFor();assert.equal(await notice.count(),0);
  await q('.ea-hub-loja [data-to=mercado]').click();
  await q('.ea-listings').waitFor();assert.equal(await q('.ea-listings button.ea-main').count(),0);
  await go('loja');await q('.fs-look').first().click();assert.ok(await q('.fs-controls .fs-primary').first().isDisabled());
  await page.evaluate(()=>localStorage.hide='yes');await page.reload();
  await group.click();await q('.ea-hub-loja').waitFor();
  assert.equal(await notice.count(),0);
  assert.deepEqual(await q('.ea-hub-loja [data-to]').evaluateAll(items=>items.map(el=>el.dataset.to)),['pacotes','apoiador','personal','mine']);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Loja, mercado e trocas · PT/EN, temas, 8 larguras, teclado, toque, compras, propostas, falhas e permissões');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
