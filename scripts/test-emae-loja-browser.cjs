// HTML e estilos reais. Sessão, cartas e transações inteiramente locais.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS;
function storeService(){
 const api=window.supabase.createClient(),from=api.from,rpc=api.rpc;
 const shop=window.shop={rights:{show_purchases:!localStorage.hide,allow_purchases:!localStorage.lock},events:[],retired:[],items:[
  ['comum','Roupa comum','outfit',0],['colete','Colete','outfit',200],['camera','Câmera','mao',200],
  ['bone','Boné','cabeca',100],['chapeu','Chapéu de campo','cabeca',120],['poncho','Poncho','outfit',320]
 ].map(([key,name,slot,price],i)=>({key,name,slot,price,owned:i<4})),
 character:{body:'fem',outfit:'colete',cabeca:'bone',olhos:'none',mao:'camera'}};
 api.from=table=>{
  if(/trade|market_listings|v_market_active|marketplace_fees/.test(table))shop.retired.push(table);
  return from(table);
 };
 api.rpc=async(name,args)=>{
   if(name==='app_field_rewards'&&['view','today'].includes(args.p_action))
     return {data:{currency:'petals',balance:145,showShop:shop.rights.show_purchases,canBuy:shop.rights.allow_purchases,
       wear:{},owned:{},progress:{},prices:{penas:60,chuva:40,couro:50,'cam-musgo':80,cortica:70,museu:70,lab:70,rastro:40,revelacao:40,plumas:40,madeira:35,uau:55,'sol-arara':20,'sol-serra':50,'sol-morfo':60}}};
   if(name==='app_photo_desk')return {data:{items:[],canLicense:false}};
   if(name==='app_send_feedback'){shop.contacts.push(args);return {data:'fixture-message'}}
   if(name==='app_timed_expedition'&&!args?.p_action){
    const result=await rpc(name,args);return {data:{...result.data,price:5,owned:['tripod']}};
   }
   if(name==='app_my_access')return {data:shop.rights};
   if(name==='app_my_character')return {data:{currency:'petals',balance:145,items:shop.items,character:shop.character}};
   if(/trade|player_binder|app_price_|app_list_card|app_cancel_listing|app_buy_listing/.test(name))shop.retired.push(name);
   if(['app_buy_visual','app_set_character'].includes(name)){
    shop.events.push([name,args]);
    await new Promise(r=>setTimeout(r,80));
    if(shop.reject)return {error:{message:'Ação indisponível'}};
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
    'main button:not(.tcard *, .fs-scene),.fs-preview,.fs-layout,.fs-modal[open],.atlas-flyout[open]')]
    .filter(n=>n.getClientRects().length&&(n.scrollWidth>n.clientWidth+1||(n.matches('.ea-copy')&&n.scrollHeight>n.clientHeight+1))).map(n=>[n.className,n.clientWidth,n.scrollWidth]));
   assert.deepEqual(issues,[],'width '+width+': '+JSON.stringify(issues));
   assert.deepEqual(errors,[]);
  };
  const group=q('.ea-tabs [data-group=loja]');
  const notice=q('.ea-hub-loja .ea-market-notice');
  const checkNotice=async en=>{
   await group.click();await notice.waitFor();
   assert.equal(await notice.count(),1);
   await pack('.ea-hub-loja .ea-pack-art');
   assert.deepEqual(await q('.ea-hub-loja [data-to]').evaluateAll(items=>items.map(el=>el.dataset.to)),
    ['pacotes','loja','versos','apoiador']);
   assert.equal(await q('.ea-hub-loja').getByText(/Trocas|Trades|Usar o que já tenho|Use what I own/).count(),0);
   assert.equal(await notice.getAttribute('role'),'note');
   assert.equal(await notice.locator('span').innerText(),en?'Coming soon':'Em breve');
   assert.match(await notice.innerText(),en?/Brazilian reais/:/Mercado em reais/);
   assert.match(await notice.innerText(),/Pix.*18/);
   assert.equal(await notice.locator('a,button,input,form,iframe,[tabindex],[data-to]').count(),0);
   assert.equal(await notice.evaluate(n=>!!n.closest('a,button,[data-to],[tabindex]:not([tabindex="-1"])')),false);
   assert.equal(await q('[data-to=mercado],.ep-open').count(),0);
   for(const w of widths){
    await fit(w);
    assert.ok(await notice.evaluate(n=>[n,...n.querySelectorAll('*')].every(x=>!x.clientWidth||
      (x.scrollWidth<=x.clientWidth+1&&x.scrollHeight<=x.clientHeight+1))));
    if(w===1366||w===390)await shot('notice-'+(en?'en':'pt')+'-'+w);
   }
   const entry=q('.ea-petal-entry'),preview=q('.ea-petal-preview[open]');
   const before=await page.evaluate(()=>JSON.stringify(shop.events));
   for(const w of [320,390,1366]){
    await fit(w);
    await entry.focus();await page.keyboard.press('Enter');await preview.waitFor();
    assert.equal(await preview.locator('li').count(),4);
    assert.equal(await preview.locator('button').count(),1);
    assert.equal(await preview.locator('input,iframe,form,a,[data-to]').count(),0);
    assert.match(await preview.innerText(),en?/Coming soon/:/Em breve/);
    assert.ok(await preview.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot('petals-'+(en?'en':'pt')+'-'+w);
    if(w===390)await preview.locator('button').click();else await page.keyboard.press('Escape');
    await preview.waitFor({state:'hidden'});
    await q('.ea-petal-entry:focus').waitFor();
   }
   assert.equal(await page.evaluate(()=>JSON.stringify(shop.events)),before);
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
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await page.evaluate(()=>document.fonts.ready);
  // A mesma etiqueta da loja deve acompanhar a arara nos atalhos.
  const pack=async selector=>{
    const band=q(selector+' .ea-pack-band');
    assert.equal(await band.textContent(),"Ema'ẽ");
    assert.equal(await band.locator('svg image').getAttribute('href'),'emae/semente.svg');
    assert.ok(await band.evaluate(el=>{
      const img=el.parentElement.querySelector('img');
      return img.getAttribute('src')==='brand/packs/arara-fechado-v1.webp' &&
        Math.abs(el.offsetWidth-img.offsetWidth*.78)<=1 &&
        Math.abs(el.offsetTop-img.offsetHeight*.27)<=1;
    }),selector);
  };
  await pack('.nh-envelope');
  await checkNotice(false);
  await go('loja');await q('.fs-look').first().waitFor();
  await sizes('cosmetics');
  // Conjuntos e efeitos usam a mesma área de prévia, sem perder a posição da peça.
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const width of [320,390,432,600]){
    await fit(width);
    const layout=q('.fs-layout'), scene=q('.fs-preview .fs-postcard');
    await layout.evaluate(n=>n.scrollIntoView({block:'start'}));
    const initial=await scene.boundingBox(), slots=await q('.fs-controls .fs-slots').boundingBox();
    assert.ok(initial.width>=(await layout.boundingBox()).width-2 && slots.y>=initial.y+initial.height);
    const effect=q('[data-cosmetic=chuva]');
    await effect.evaluate(n=>n.scrollIntoView({block:'center'}));
    const before=await effect.boundingBox();
    await effect.tap();
    await q('.fs-preview .fr-scene').waitFor();
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const pinned=await scene.boundingBox(), nav=await q('nav.atlas-nav').boundingBox();
    assert.ok(Math.abs(pinned.y-nav.y-nav.height)<1 && initial.width===pinned.width && initial.height===pinned.height);
    assert.ok(Math.abs((await effect.boundingBox()).y-before.y)<2,'Posição da peça em '+width);
    await q('.el-options button').tap();
    for(const b of await q('.fr-scene-tools button').all()){
      assert.ok(await b.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.height>=44 && r.top>=document.querySelector('.fr-scene').getBoundingClientRect().bottom &&
          [r.left+8,r.right-8].every(x=>el.contains(document.elementFromPoint(x,r.bottom-8)));
      }),'Botões do cenário em '+width);
      await b.tap();
    }
    await button('Ativar movimento').tap();
    await q('.fs-look').first().tap();
    await q('.fs-preview .fs-scene').first().waitFor();
    assert.equal((await scene.boundingBox()).height,initial.height);
    await q('.el-options button').tap();
    await button('Retirar prévias').tap();
    assert.deepEqual(await events(),[]);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  const filters=q('.fs-rack>.fs-tabs button');
  assert.equal(await filters.first().textContent(),'Tudo');
  assert.equal(await filters.first().getAttribute('aria-pressed'),'true');
  for(const w of widths){
    await fit(w);
    assert.ok(await q('[data-cosmetic]').evaluateAll(items=>items.every(item=>{
      const art=item.querySelector('.fs-art'),name=item.querySelector('b');
      const box=art.getBoundingClientRect();
      return box.height>0 && box.bottom<=name.getBoundingClientRect().top+1 &&
        [...art.children].every(el=>el.getBoundingClientRect().bottom<=box.bottom+1);
    })),'Cosmetic label clearance at '+w);
    assert.ok(await filters.evaluateAll(tabs=>['width','height'].every(dim=>{
      const sizes=tabs.map(el=>el.getBoundingClientRect()[dim]);
      return Math.max(...sizes)-Math.min(...sizes)<1;
    })),'Equal filters at '+w);
  }
  assert.equal(await q('.fr-entry[data-place=shop]').count(),0);
  assert.equal(await q('[data-cosmetic]').count(),15);
  for(const [tab,id] of [['Molduras','penas'],['Capas','couro'],['Efeitos','chuva'],['Mais itens','sol-arara'],['Mais itens','sol-morfo'],['Mais itens','sol-serra'],['Mais itens','plumas'],['Mais itens','rastro'],['Mais itens','revelacao'],['Mais itens','cortica'],['Mais itens','museu'],['Mais itens','lab'],['Câmeras','cam-musgo']]){
    await button(tab).click();await q('[data-cosmetic="'+id+'"]').click();
    await q('.fr-shop[data-preview="'+id+'"]').waitFor();
    assert.equal(await q('dialog.fr-dialog[open]').count(),0);
    await fit(320);await fit(390);await fit(1366);
    if(['plumas','rastro','revelacao','sol-morfo'].includes(id)){
      const art=q('.fr-shop .fr-burst');
      assert.equal(await art.count(),1);
      assert.equal(await q('.fr-shop .fr-seal .ea-pack-band').count(),1);
      assert.equal(await q('.fs-art .fr-again').count(),0);
      assert.equal(await q('.fr-shop .fr-again').isVisible(),false);
      await page.emulateMedia({reducedMotion:'no-preference'});
      const initial=await art.elementHandle();
      await q('.fr-shop .fr-again').click();
      assert.ok(await initial.evaluate(el=>!el.isConnected));
      await page.emulateMedia({reducedMotion:'reduce'});
      assert.deepEqual(await events(),[]);
    }
    if(['cortica','museu','lab','sol-serra'].includes(id)){
      const samples=q('.fr-shop .fr-specimens img');
      assert.equal(await samples.count(),3);
      await samples.evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
    }
    if(id==='chuva'){
      assert.ok(await q('.fs-weather-tile').evaluateAll(items=>items.length>0&&items.every(item=>
        item.children.length===2 && [...item.children].every(el=>Math.abs(el.getBoundingClientRect().width-item.getBoundingClientRect().width)<1))));
      await q('.fr-shop .fr-primary').click();await q('.fr-check').waitFor();
      assert.match(await q('.fr-check').innerText(),/105 Pétalas/);
      await q('.fr-check').getByText('Cancelar').click();
    }
    if(id==='cam-musgo')assert.ok(await q('.fr-shop .fr-primary').isDisabled());
  }
  await button('Tudo').click();
  assert.equal(await q('.fr-shop').count(),0);
  await q('.fs-look').first().click();
  await button('Comprar por 120 Pétalas').click();
  await fit(320);await shot('cosmetic-confirm');await page.keyboard.press('Escape');
  assert.deepEqual(await events(),[]);
  await fit(1366);assert.equal(await button('Expedição').count(),0);
  await page.evaluate(()=>shop.contacts=[]);
  await q('.ea-tabs [data-group=mais]').click();
  await q('[data-to=photographer]').filter({hasText:'Quero ser parceiro'}).click();
  await q('.ea-partners').waitFor();await fit(320);
  await q('[aria-controls=part-photo]').click();
  await q('#part-photo .ep-panel').waitFor();await fit(390);
  await q('[aria-controls=part-artist]').click();
  await q('#part-artist textarea').fill('Ilustro aves do Cerrado.');
  await q('#part-artist input').fill('javascript:test');
  await q('#part-artist button').click();await q('#part-artist [role=alert]').waitFor();
  await q('#part-artist input').fill('https://example.org/arte');
  await q('[aria-controls=part-proposal]').click();
  await q('#part-proposal textarea').fill('Uma exposição de natureza na escola.');
  await fit(320);await fit(1366);
  assert.deepEqual(await page.evaluate(()=>shop.contacts),[]);
  for(const type of ['proposal','artist']){
   if(type==='artist')await q('[aria-controls=part-artist]').click();
   await q('#part-'+type+' button').evaluate(el=>{el.click();el.click()});
   await q('#part-'+type+' [role=status]').waitFor();
  }
  const contacts=await page.evaluate(()=>shop.contacts);
  assert.deepEqual(contacts.map(c=>c.p_context.kind),['proposal','artist']);
  assert.match(contacts[1].p_message,/Ilustro aves.*\nhttps:\/\/example.org\/arte/);
  await q('.ea-return').click();await q('.ea-hub-mais').waitFor();
  assert.equal(await q('.fs-gear').count(),0);
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  await go('pacotes');await q('.wl-shop-header').waitFor();await pack('.wl-envelope-store');
  await fit(1366);await switchLanguage(page,'EN');await checkNotice(true);
  assert.deepEqual(await page.evaluate(()=>shop.retired),[]);
  await fit(1366);await go('loja');await button('Clothes').waitFor();await fit(320);
  await fit(1366);await page.evaluate(()=>localStorage.lock='yes');await page.reload();
  await group.click();await q('.ea-hub-loja').waitFor();assert.equal(await notice.count(),0);assert.equal(await q('.ea-petal-entry').count(),0);
  assert.equal(await q('[data-to=mercado]').count(),0);
  await go('loja');await q('.fs-look').first().click();assert.ok(await q('.fs-controls .fs-primary').first().isDisabled());
  await page.evaluate(()=>localStorage.hide='yes');await page.reload();
  await group.click();await q('.ea-hub-loja').waitFor();
  assert.equal(await notice.count(),0);assert.equal(await q('.ea-petal-entry').count(),0);
  assert.deepEqual(await q('.ea-hub-loja [data-to]').evaluateAll(items=>items.map(el=>el.dataset.to)),['pacotes','apoiador']);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Loja sem mercado em moedas · PT/EN, temas, 8 larguras, pacotes, cosméticos e permissões');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
