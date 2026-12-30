// Exercita a capa e a loja no mesmo HTML. Todas as chamadas do jogo são simuladas.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS,photos=process.env.WL_PACK_PHOTOS;
function packs(){
 const client=window.supabase.createClient();
 const id='00000000-0000-4000-8000-000000000001';
 if(location.search.includes('arrival')&&new URLSearchParams(location.search).has('login'))sessionStorage.firstVisit='yes';
 const firstVisit=sessionStorage.firstVisit==='yes';
 const login=firstVisit||new URLSearchParams(location.search).has('login');
 const rpc=client.rpc;
 const used=new Set();
 fixture.days=4;fixture.bonus=0;
 if(new URLSearchParams(location.search).has('paid'))fixture.paid=true;
 client.auth.getSession=async()=>({data:{session:login?{user:{id},access_token:'fixture'}:null}});
 client.auth.getUser=async()=>({data:{user:{id}}});
 client.rpc=async(name,args)=>{
  if(firstVisit){
   if(name==='app_alpha_legal')return {data:{ready:true,version:args.p_version,digest:args.p_digest,
    documents:['terms','privacy_notice','confidentiality'],complete:true,play:true}};
   if(name==='app_my_access')return {data:{alpha_authorized:true,show_purchases:true,allow_purchases:true}};
   if(name==='app_my_summary'){
    if(sessionStorage.failSummary)return {data:null,error:{message:'offline'}};
    return {data:[{total_cards:0}]};
   }
   if(name==='app_alpha_status'&&sessionStorage.statusDown)return {error:{message:'offline'}};
   if(name==='app_alpha_status')return {data:{claimed:!!localStorage.gift,reward_coins:1000}};
   if(name==='app_claim_alpha_welcome'){
    sessionStorage.attempts=String(Number(sessionStorage.attempts||0)+1);
    const loss=sessionStorage.loss;
    delete sessionStorage.loss;
    if(loss==='before')throw Error('not delivered');
    localStorage.gift=String(Number(localStorage.gift||0)+1);
    if(loss==='already')return {data:{ok:false,error:'ja_resgatado'}};
    if(loss==='offline')sessionStorage.statusDown='1';
    if(loss)return {data:null,error:{message:'lost response'}};
    return {data:{ok:true,coins:1000}};
   }
  }
  if(name==='app_my_access')return {data:{show_purchases:true,allow_purchases:true,show_ranked:false}};
  if(name==='app_shop_offer'){
   const stock={daily:fixture.paid?0:Math.max(0,2-used.size),days:fixture.days,bonus:fixture.bonus,
    clock:new Date().toISOString(),reset:new Date(Date.now()+3600000).toISOString()};
   return {data:{eligible:args.p_free||!fixture.closed,product:id,version:'test',price:args.p_free?0:50,stock:args.p_free?stock:undefined}};
  }
  if(name==='app_free_pack_today')return {data:!!fixture.paid};
  if(name==='app_next_free_pack')return {data:new Date(Date.now()+3600000).toISOString()};
  return rpc(name,args);
 };
 const when='2026-12-22T12:00:00+00:00',from=client.from;
 client.from=table=>{
  const q=from(table);
  if(table==='profiles'&&firstVisit){
   const then=q.then;
   q.then=(ok,fail)=>then(result=>{
    if(result.data&&localStorage.gift)result.data={...result.data,soft_currency:1145};
    return ok(result);
   },fail);
  }
  if(table==='v_card_full')q.then=(ok,fail)=>Promise.resolve({data:[...samples(),{...samples()[0],card_id:'older'}]}).then(ok,fail);
  if(table==='pack_openings')q.range=async()=>({data:[{id:fixture.paid?'f1234567-9999-4000-8000-f90000ffffff':'41234567-9999-4000-8000-f00000000002',user_id:id,source:fixture.paid?'purchased':'free',opened_at:when}]});
  return q;
 };
 const samples=()=>[0,1,2,5,7].map(i=>({...landingGalleryCards[i],minted_at:when,image_url:'/test-image/'+i,
  card_id:'00000000-0000-4000-8000-00000000001'+i,species_id:'s'+i,owner_id:id,frame_key:i<2?'legacy':'atlas',art_style_key:i<2?'holographic':'common_frame',serial_number:24,max_supply:500}));
 window.orders=[];
 window.supabase.createClient=(_url,_key,opts)=>!opts?.accessToken?client:{
  async rpc(name,args){
   if(name==='app_shop_checkout'){if(firstVisit&&document.documentElement.dataset.alfa==='aberto'&&opts.global?.headers?.['X-Client-Info']!=='emae/'+EmaeOpenLegal.digest)throw Error('missing edition');orders.push(args);if(args.p_free)used.add(args.p_request);return {data:samples().map(c=>c.card_id)}}
   if(name==='app_pack_discoveries')return {data:[samples()[0].card_id]};
   throw Error(name);
  },
  from(table){
   if(table!=='v_card_full')throw Error(table);
   return {select:()=>({in:async()=>({data:samples()})})};
  }
 };
}
async function test(){
 const browser=await chromium.launch({headless:true});
 try{
  const writes=[],errors=[],scenes=[];
  for(const edition of ["fechado","aberto"]){
  const arrival=await browser.newPage({viewport:{width:360,height:780}});
  try{
   arrival.setDefaultTimeout(9000);
   arrival.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   const html=require('node:fs').readFileSync('index.html','utf8').replace('data-alfa="fechado"','data-alfa="'+edition+'"');
   await routeApp(arrival,writes,packs,html);
   await arrival.goto(origin+'?login&arrival');
   const q=s=>arrival.locator(s);
   const stage=async n=>{
    await q('[data-arrival-stage="'+n+'"]').waitFor();
    await q('[data-arrival] h2[aria-describedby="ea-arrival-progress"]:focus').waitFor();
    assert.match(await q('#ea-arrival-progress').innerText(),new RegExp('Passo '+n+' de 3'));
   };
   await stage(1);
   await q('[data-arrival] figcaption').getByText(/Felipe Peters/).waitFor();
   assert.ok(await arrival.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await arrival.getByText('Manter meu visual',{exact:true}).click();
   await stage(2);
   await arrival.setViewportSize({width:320,height:640});
   const zoom=await arrival.addStyleTag({content:'html{font-size:200%!important}'});
   const fitIntro=async()=>assert.deepEqual(await arrival.evaluate(()=>[
    ...document.querySelectorAll('main[data-arrival],main[data-arrival]>.panel,.ea-gift-note,main[data-arrival]>.panel>button')
   ].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.tagName)),[]);
   await fitIntro();
   await arrival.keyboard.press('Tab');
   await arrival.keyboard.press('Tab');
   await q('[data-arrival=coins] button.ghost:focus-visible').waitFor();
   await arrival.keyboard.press('Enter');
   await stage(1);await fitIntro();
   assert.deepEqual(await arrival.evaluate(()=>[localStorage.gift||'0',orders.length]),['0',0]);
   await arrival.getByText('Manter meu visual',{exact:true}).click();
   await stage(2);
   await zoom.evaluate(el=>el.remove());
   await arrival.setViewportSize({width:360,height:780});
   await arrival.getByText('Receber 1.000 moedas',{exact:true}).click();
   await q('[data-arrival=packs] .ea-pack-stock').waitFor();
   await stage(3);
   // Hold the shop script until the restored session starts its checks.
   const shop=/\/shop-and-album\.js\?/;
   let release;
   const gate=new Promise(resolve=>{release=resolve});
   await arrival.route(shop,async route=>{await gate;await route.fallback()},{times:1});
   await arrival.reload({waitUntil:'commit'});
   try{
    await q('[data-arrival=check]').waitFor();
    assert.equal(await arrival.evaluate(()=>typeof shopPendingOrder),'undefined');
   }finally{release()}
   await q('[data-arrival=packs] .ea-pack-stock').waitFor().catch(async err=>{
    console.log(edition,errors,await arrival.evaluate(()=>document.body.innerText.slice(0,180)));throw err;
   });
   assert.equal(await arrival.evaluate(()=>localStorage.gift),'1');
   await arrival.evaluate(()=>{sessionStorage.failSummary='1'});
   await arrival.reload();
   await q('[data-arrival=retry]').waitFor();
   assert.deepEqual(await arrival.evaluate(()=>[localStorage.gift,orders.length]),['1',0]);
   await arrival.evaluate(()=>{delete sessionStorage.failSummary});
   await arrival.getByRole('button',{name:'Tentar de novo',exact:true}).click();
   await q('[data-arrival=packs] .ea-pack-stock').waitFor();
   assert.deepEqual(await arrival.evaluate(()=>[localStorage.gift,orders.length]),['1',0]);
   assert.equal(await q('.wl-pack-locked,input[type=number]').count(),0);
   await q('.wl-pack-details>button').click();
   await q('.wl-envelope-trigger').click();
   const receipt=q('.pack-opening');
   const skip=receipt.locator('.pack-motion-choice input');
   await skip.check();
   assert.ok(await receipt.locator('.pack-motion-choice').evaluate(el=>el.getBoundingClientRect().height>=44));
   await receipt.getByText('Revelar todas',{exact:true}).click();
   const highlight=receipt.locator('[data-arrival-discovery]');
   await highlight.waitFor();
   assert.ok((await highlight.textContent()).includes(await arrival.evaluate(()=>landingGalleryCards[0].common_name)));
   assert.equal(await receipt.getByText('Ver coleção',{exact:true}).count(),0);
   await receipt.getByText('Abrir outro grátis',{exact:true}).click();
   await arrival.waitForFunction(()=>orders.length===2);
   await skip.waitFor();
   assert.ok(await skip.isChecked());
   await skip.uncheck();
   await q('.wl-envelope-trigger').click();
   await receipt.getByText('Revelar todas',{exact:true}).click();
   assert.deepEqual(await arrival.evaluate(()=>orders.map(o=>[o.p_free,o.p_price])),[[true,0],[true,0]]);
   assert.equal(await receipt.getByText(/Abrir outro/).count(),0);
   await receipt.getByText('Ver coleção',{exact:true}).waitFor();
   await receipt.getByText('Conhecer os jogos',{exact:true}).click();
   await q('.ea-hub-jogar').waitFor();
   await arrival.reload();
   await q('main[data-view=hoje]').waitFor();
   assert.equal(await arrival.evaluate(()=>localStorage.gift),'1');
  }finally{await arrival.close()}
  }
  for(const loss of ['after','offline','before','already']){
   const page=await browser.newPage({viewport:{width:360,height:780}});
   try{
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>errors.push(e.message));
    await routeApp(page,writes,packs);
    await page.goto(origin+'?login&arrival');
    await page.getByText('Manter meu visual',{exact:true}).click();
    await page.evaluate(mode=>{sessionStorage.loss=mode},loss);
    const claim=page.getByRole('button',{name:'Receber 1.000 moedas',exact:true});
    await claim.evaluate(el=>{el.click();el.click()});
    const counts=()=>page.evaluate(()=>[sessionStorage.attempts,localStorage.gift||'0',orders.length]);
    if(loss==='offline'){
     const retry=page.locator('[data-arrival=retry] button').first();
     await retry.click();
     await retry.waitFor();
     assert.deepEqual(await counts(),['1','1',0]);
     await page.evaluate(()=>{delete sessionStorage.statusDown});
     await page.reload();
    }
    if(loss==='before'){
     await page.getByText(/Seu presente ainda está disponível/).waitFor();
     assert.deepEqual(await counts(),['1','0',0]);
     await claim.click();
    }
    await page.locator('[data-arrival=packs] .ea-pack-stock').waitFor();
    assert.deepEqual(await counts(),[loss==='before'?'2':'1','1',0]);
   }finally{await page.close()}
  }
  // Two real tabs share the profile marker and IndexedDB, but no player data.
  const context=await browser.newContext({viewport:{width:375,height:812}});
  try{
   const tabs=await Promise.all([context.newPage(),context.newPage()]);
   const [a,b]=tabs;
   for(const tab of tabs){
    tab.setDefaultTimeout(9000);
    tab.on('pageerror',e=>errors.push(e.message));
    await routeApp(tab,writes,packs);
    await tab.goto(origin+'?login&arrival');
    // The second tab resumes the first tab's saved step.
    if(tab===a)await tab.getByText('Manter meu visual',{exact:true}).click();
    await tab.locator('[data-arrival-stage="2"]').waitFor();
   }
   await a.getByText('Receber 1.000 moedas',{exact:true}).click();
   for(const tab of tabs){
    await tab.locator('[data-arrival=packs] .ea-pack-stock').waitFor();
    await tab.locator('.wl-shop-balance strong').filter({hasText:'1145'}).waitFor({state:'attached'});
    assert.equal(await tab.evaluate(()=>localStorage.gift),'1');
   }
   assert.equal(await b.evaluate(()=>sessionStorage.attempts),undefined);
   const id='00000000-0000-4000-8000-000000000001';
   // Pause after the click so the other tab can save a different order.
   await b.evaluate(()=>{
    const original=window.shopCheckoutClient;
    window.shopCheckoutClient=async owner=>{
     await new Promise(resolve=>{window.releaseCheckout=resolve});
     return original(owner);
    };
   });
   await b.locator('.wl-pack-details>button').click();
   await b.waitForFunction(()=>!!window.releaseCheckout);
   const request=await a.evaluate(async owner=>{
    const order=await shopPendingOrder(owner,'save',null,{p_request:crypto.randomUUID(),p_product:owner,p_version:'test',p_free:true,p_quantity:1,p_price:0});
    shopNotifyOrder(owner);
    return order;
   },id);
   await b.evaluate(()=>releaseCheckout());
   await b.getByText(/O pedido mudou em outra aba/).waitFor();
   assert.deepEqual(await b.evaluate(()=>orders),[]);
   await b.reload();
   await b.locator('.wl-pack-details>button').filter({hasText:'Retomar abertura'}).click();
   await b.locator('.wl-envelope-trigger').waitFor();
   assert.deepEqual(await b.evaluate(()=>orders),[request]);
  }finally{await context.close()}
  for(const login of [false,true]){
   const page=await browser.newPage({viewport:{width:1366,height:850},hasTouch:true});
   page.setDefaultTimeout(7000);
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await routeApp(page,writes,packs);
   await page.route(origin+'/test-image/*',r=>photos?
    r.fulfill({path:path.resolve(photos,r.request().url().split('/').pop()+'.jpg')}):
    r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#519575"/></svg>'}));
   const q=s=>page.locator(s);
   const shot=async name=>{if(out)await page.screenshot({path:path.resolve(out,(login?'game-':'sample-')+name+'.png')})};
   const fit=async w=>{
    await page.setViewportSize({width:w,height:w===320?620:850});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('html,.wl-pack-offer,dialog[open],.wl-pack-dialog-content')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)),[]);
   };
   const store=async()=>{
    const group=q('.ea-tabs [data-group=loja]');
    await group.click();
    await q('.ea-hub-loja').getByRole('button',{name:'Pacotes',exact:true}).click();
    await q('.wl-pack-offer').waitFor();
   };
   const open=async()=>{
    await q(login?'.wl-pack-details>button':'[data-act=pack]').click();
    await q('.wl-envelope-trigger').waitFor();
    await q('.wl-envelope-trigger img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await q('.wl-envelope-scene .ea-pack-band').textContent(),"Ema'ẽ");
   };
   await page.goto(origin+(login?'?login':''));
   if(login){
    await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
    await store();
    for(const theme of ['light','dark']){
     await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
     for(const w of [320,360,390,768,850,851,1024,1366]){
      await fit(w);await shot(theme+w);
      assert.ok((await q('.wl-pack-details>button').boundingBox()).height>=44);
     }
    }
    assert.equal(await q('.wl-pack-locked :is(input,button,a)').count(),0);
    async function language(choice){
     await switchLanguage(page,choice);
    }
    await page.evaluate(()=>fixture.paid=true);
    await q('.ea-tabs').getByRole('button',{name:'Início',exact:true}).click();
    await store();await language('EN');
    await q('.wl-shop-header h2').filter({hasText:'Pack shop'}).waitFor();
    await page.evaluate(()=>{fixture.closed=true;window.dispatchEvent(new Event('focus'))});
    await q('.ea-pack-wait time').filter({hasText:'Brasília'}).waitFor();
    assert.equal(await q('.wl-pack-details input').count(),0);
    assert.equal(await q('.wl-pack-details>button').textContent(),'View collection');
    assert.deepEqual(await page.evaluate(()=>orders),[]);
    await page.evaluate(()=>{fixture.closed=false;window.dispatchEvent(new Event('focus'))});
    await q('.wl-pack-details input').fill('2');
    assert.match(await q('.wl-pack-details>button').textContent(),/100 coins/);
    for(const w of [320,390,850,851,1366]){await fit(w);await shot('paid-en'+w)}
    await q('.wl-pack-details>button').click();
    await q('.wl-order-review:modal .wl-order-ok').filter({hasText:'100 coins'}).waitFor();
    await page.keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(()=>window.orders),[]);
    await language('PT');
    await page.evaluate(()=>fixture.paid=false);
    await q('.ea-tabs').getByRole('button',{name:'Início',exact:true}).click();
    await store();
   }
   await open();
   const seal=q('.wl-envelope-trigger'),scene=q('.wl-envelope-scene');
   for(const w of [1366,851,850,768,390,360,320]){
    await fit(w);
    await shot('seal'+w);
    assert.ok((await seal.boundingBox()).width<=w);
    if(!login)assert.ok(await q('.packet [data-act=unseal]').evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('dialog').getBoundingClientRect().bottom));
   }
   await fit(390);
   // Cancelar com a aba em movimento deve liberar a cena e preservar o pedido.
   await seal.tap();await q('.wl-envelope-trigger.is-opening').waitFor();
   await page.keyboard.press('Escape');await seal.waitFor({state:'detached'});
   if(login)assert.match(await q('.wl-pack-details>button').textContent(),/Retomar/);
   await open();
   if(out)await page.waitForTimeout(430);
   if(login){await seal.focus();await page.keyboard.press('Enter')}
   else await q('dialog [data-act=unseal]').tap();
   await q('.wl-envelope-trigger.is-opening').waitFor();
   const motion=await scene.evaluate(el=>{
    const a=el.getAnimations({subtree:true}).filter(a=>a.animationName);
    const frames=a.map(a=>[a.animationName,a.effect.getTiming().duration,a.effect.getKeyframes().map(k=>[k.offset,k.easing,k.opacity,k.transform])]);
    for(const item of a){item.pause();item.currentTime=1100}
    return {frames,art:[...el.querySelectorAll('img')].map(i=>i.getAttribute('src')),width:el.offsetWidth};
   });
   assert.equal(motion.frames.length,5);
   assert.ok(motion.frames.every(f=>f[1]===1480));
   assert.ok(motion.frames.some(f=>f[0]==='wl-envelope-hinge-lift'));
   scenes.push(motion);
   await shot('rise');
   const face=q(login?'.wl-opening-stage .wl-single':'.preview-card .full-card');
   await face.waitFor();
   assert.deepEqual(await face.evaluate(e=>[getComputedStyle(e).animationName,getComputedStyle(e).animationDuration]),['wl-envelope-card-in','0.38s']);
   if(login){
    await q('.wl-opening-stage .pack-new').waitFor();
    assert.equal(await q('.wl-opening-stage .pack-extra').count(),0);
    await page.waitForTimeout(650);
    for(const w of [320,390,851,1366]){await fit(w);await shot('new'+w)}
    await q('.wl-opening-stage .discovery-field-note summary').click();
    await q('.wl-reveal-next').click();
    await q('.wl-opening-stage .pack-extra').waitFor();
    assert.equal(await q('.wl-opening-stage .pack-new').count(),0);
    await q('.pack-opening').getByRole('button',{name:'Revelar todas'}).click();
    await q('.wl-pack-pause').filter({hasText:'Concluir'}).waitFor();
    await q('.eq-receipt .eq-support[data-kind="estrutura"]').waitFor();
    assert.equal(await q('.eq-receipt .eq-support[data-style=holographic] .cs-foil').count(),1);
    const foilCards=q('.pack-grid .eq-print[data-style=holographic]');
    assert.equal(await foilCards.count(),2);
    for(const width of [320,432,1366]){
     await fit(width);
     assert.ok(await foilCards.evaluateAll(cards=>cards.every(card=>{
      const parent=card.closest('.pack-turn');
      return getComputedStyle(parent).borderRadius===getComputedStyle(card).borderRadius&&
       getComputedStyle(card,'::after').maskComposite.split(',')[0]==='exclude'&&
       (!parent.classList.contains('pack-discovery')||parseFloat(getComputedStyle(parent).outlineOffset)>0);
     })));
    }
    assert.equal(await q('.pack-grid .pack-slot').count(),5);
    assert.equal(await q('.pack-grid .pack-discovery').count(),1);
    assert.equal(await q('.pack-reward-counts,.pack-play-next,.pack-discovery-notes,.pack-context-progress,.eq-pack-view').count(),0);
    await page.waitForTimeout(500);
    for(const w of [1366,390,320]){await fit(w);await shot('summary'+w)}
    const orders=await page.evaluate(()=>window.orders);
    assert.equal(orders.length,2);
    assert.deepEqual(orders[0],orders[1]);
    assert.ok(orders[0].p_free);
    assert.equal(await q('.pack-opening').getByRole('button',{name:/Abrir outro/}).count(),0);
    await q('.ea-view-pack').tap();
    await q('main[data-view=colecao] button[data-filter=pack][aria-pressed=true]').waitFor();
    assert.equal(await q('.wl-collection-cards .tcard').count(),5);
    await q('button[data-filter=all]').tap();
    assert.equal(await q('.wl-collection-cards .tcard').count(),6);
    assert.deepEqual(await page.evaluate(()=>window.orders),orders);
   }else{
    await page.keyboard.press('Escape');await face.waitFor({state:'detached'});
    await open();await seal.tap();
    await q('.wl-envelope-trigger.is-opening').waitFor();
    await page.emulateMedia({reducedMotion:'reduce'});
    await face.waitFor();
    assert.equal(await face.evaluate(e=>getComputedStyle(e).animationName),'none');
    await page.keyboard.press('Escape');await face.waitFor({state:'detached'});
    await fit(1366);
    await q('[data-act=en]').click();
    await open();
    assert.equal(await seal.getAttribute('aria-label'),'Unseal pack');
    await q('.wl-envelope-closed').dispatchEvent('error');
    await q('.wl-envelope-fallback').waitFor();
    await seal.click();await face.waitFor();
    assert.match(await q('dialog .progress').textContent(),/Sample card/);
    assert.deepEqual(await page.evaluate(()=>[window.calls,window.orders]),[[],[]]);
   }
   await page.close();
  }
  assert.deepEqual(scenes[0],scenes[1]);
  // A segunda abertura deve manter o preço zero, mesmo com saldo para comprar.
  const free=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});
  try{
   free.setDefaultTimeout(7000);
   free.on('pageerror',e=>errors.push(e.message));
   await routeApp(free,writes,packs);
   await free.goto(origin+'?login');
   const q=s=>free.locator(s);
   await q('.wl-welcome-dialog').waitFor();await free.keyboard.press('Escape');
   await q('.ea-tabs [data-group=loja]').click();
   await q('.ea-hub-loja').getByRole('button',{name:'Pacotes',exact:true}).click();
   await q('.ea-pack-stock').filter({hasText:'Reserva 2/4'}).waitFor();
   assert.match(await q('.ea-pack-stock').innerText(),/4\/5 dias ativos/);
   await q('.wl-pack-details>button').click();
   await q('.wl-envelope-trigger').click();
   await q('.pack-opening').getByRole('button',{name:'Revelar todas'}).click();
   await q('.wl-pack-pause').filter({hasText:'Concluir'}).click();
   await q('.wl-pack-details>button').filter({hasText:'Abrir grátis'}).click();
   await free.waitForFunction(()=>window.orders.length===2);
   assert.deepEqual(await free.evaluate(()=>orders.map(o=>[o.p_free,o.p_quantity,o.p_price])),[[true,1,0],[true,1,0]]);
   assert.equal(await free.evaluate(()=>new Set(orders.map(o=>o.p_request)).size),2);
   await q('.ea-pack-stock').filter({hasText:'Reserva 0/4'}).waitFor({state:'attached'});
   await free.waitForFunction(()=>document.querySelector('.wl-pack-pause:enabled'));
   await free.evaluate(()=>{fixture.days=5;fixture.bonus=2;window.dispatchEvent(new Event('focus'))});
   await q('.ea-pack-stock').filter({hasText:'2 de bônus'}).waitFor({state:'attached'});
  }finally{await free.close()}
  // Uma compra simulada com moedas. Esta página usa a mesma interceptação local.
  const paid=await browser.newPage({hasTouch:true,viewport:{width:1366,height:850},reducedMotion:'reduce'});
  try{
   paid.setDefaultTimeout(7000);
   paid.on('pageerror',err=>errors.push(err.message));
   await routeApp(paid,writes,packs);
   await paid.goto(origin+'?login&paid');
   const q=s=>paid.locator(s);
   await q('.wl-welcome-dialog').waitFor();await paid.keyboard.press('Escape');
   await q('.wl-pack-opening-dialog').waitFor({state:'detached'});
   // O último grátis não remove o pacote. O atalho não envia um pedido.
   const buy=q('.nh-packs').getByRole('button',{name:'Comprar pacotes',exact:true});
   await buy.waitFor();
   assert.equal(await q('.nh-price').innerText(),'50 moedas por pacote');
   assert.equal(await q('.nh-envelope .ea-pack-band').count(),1);
   await paid.evaluate(()=>{fixture.bonus=1;window.dispatchEvent(new Event('wl-packs-updated'))});
   await q('.nh-go').filter({hasText:'Abrir pacote'}).waitFor();
   assert.equal(await q('.nh-price').count(),0);
   await paid.evaluate(()=>{fixture.bonus=0;window.dispatchEvent(new Event('wl-packs-updated'))});
   await buy.waitFor();
   for(const width of [320,390,432,768,1366]){
    await paid.setViewportSize({width,height:800});
    assert.ok(await buy.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.clientHeight>=44));
   }
   await buy.tap();
   await q('.wl-pack-details>button').filter({hasText:'Comprar'}).waitFor();
   assert.deepEqual(await paid.evaluate(()=>orders),[]);
   await q('.eq-offer').filter({hasText:'2 apoios'}).waitFor();
   await paid.setViewportSize({width:320,height:700});
   await q('.wl-pack-details>button').click();
   await q('.wl-order-review:modal .wl-order-ok').filter({hasText:'50 moedas'}).waitFor();
   assert.deepEqual(await paid.evaluate(()=>orders),[]);
   await q('.wl-order-review:modal .wl-order-ok').tap();
   await q('.wl-envelope-trigger').click();
   const next=q('.wl-reveal-next'),stage=q('.wl-opening-stage');
   await paid.setViewportSize({width:360,height:780});
   await q('progress.ea-open-progress[max="7"]').waitFor();
   for(let i=1;i<=5;i++){
    assert.equal(await stage.locator('.wl-single .tcard').count(),1);
    assert.equal(await stage.locator('.pack-rarity-label').count(),0);
    assert.equal(await stage.locator('.ea-rank[role=img]').count(),1);
    assert.equal(await stage.locator('.cs-pack-label').count(),1);
    assert.match(await stage.locator('.ea-reveal-name').textContent(),new RegExp('^'+i+' / 7'));
    await next.tap();
   }
   const supports=[];
   for(const kind of ['estrutura','equipe']){
    const card=stage.locator('.wl-single .eq-support');
    await card.waitFor();
    // A próxima arte usa lazy loading. Verificar a carta atual antes de pedir decode().
    await paid.waitForFunction(expected=>{
     const support=document.querySelector('.wl-opening-stage .wl-single .eq-support');
     if(support?.dataset.kind!==expected)return false;
     const images=[...support.querySelectorAll('img')];
     return images.length>0&&images.every(image=>image.complete&&image.naturalWidth>0);
    },kind);
    await card.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
    assert.doesNotMatch(await card.textContent(),/1 por baralho|1 per deck/);
    assert.equal(await card.getAttribute('data-kind'),kind);
    assert.equal(await card.getAttribute('data-style'),kind==='estrutura'?'full_art':'holo_full_art');
    assert.equal(await card.locator('.eq-bleed').count(),1);
    assert.equal(await card.locator('.cs-foil').count(),kind==='estrutura'?0:1);
    assert.equal(await stage.locator('.tcard').count(),0);
    assert.ok(await card.locator('.eq-effect').innerText());
    assert.equal(await stage.locator('.pack-new').innerText(),'Novo apoio');
    assert.equal(await stage.evaluate(s=>s.scrollWidth<=s.clientWidth+1),true);
    supports.push(await card.getAttribute('data-eq'));
    if(out)await paid.screenshot({path:path.join(out,'apoio-'+kind+'.png')});
    await next.tap();
   }
   await q('.eq-receipt .eq-support').first().waitFor();
   assert.deepEqual(await q('.eq-receipt .eq-support').evaluateAll(a=>a.map(e=>e.dataset.eq)),supports);
   assert.ok(await q('.pack-grid').evaluate(grid=>!!(grid.compareDocumentPosition(document.querySelector('.eq-receipt'))&Node.DOCUMENT_POSITION_FOLLOWING)));
   await paid.setViewportSize({width:1366,height:850});
   assert.equal(await q('.pack-grid .pack-slot').count(),5);
   assert.equal(await q('.eq-receipt .eq-support').count(),2);
   assert.deepEqual(await q('.eq-receipt .eq-support').evaluateAll(a=>a.map(e=>e.dataset.style)),['full_art','holo_full_art']);
   await q('.eq-receipt .eq-support[data-style=holo_full_art] button').click();
   await q('dialog.eq-zoom[open] .eq-support[data-style=holo_full_art] .cs-foil').waitFor();
   await q('dialog.eq-zoom[open] .eq-close').click();
   assert.equal(await q('.eq-receipt .eq-support[data-kind=estrutura]').count(),1);
   assert.equal(await q('.pack-grid .pack-rarity-label').count(),0);
   assert.doesNotMatch(await q('.pack-grid').innerText(),/Raridade da carta:|Card rarity:/);
   assert.equal(await q('.pack-grid .cs-pack-label').count(),0);
   assert.equal(await q('.pack-grid .pack-new,.pack-grid .pack-extra').count(),0);
   const fronts=q('.pack-grid .eq-print');
   assert.equal(await fronts.count(),5);
   const effects=await fronts.locator('.eq-effect').allTextContents();
   assert.ok(effects.every(Boolean));
   const shapes=()=>fronts.evaluateAll(cards=>cards.map(card=>{
    const copy=card.cloneNode(true);
    const rank=copy.querySelector('.ea-rank');
    const anchor=copy.querySelector('.ea-float')?'.ea-float-row':'.ea-series-mark';
    if(copy.querySelectorAll('.ea-rank').length!==1||!rank.closest(anchor)||rank.textContent)
     throw Error('Símbolo de raridade fora de posição ou duplicado');
    // A âncora muda com o painel. Compare o símbolo completo nos dois modos.
    const symbol=rank.outerHTML;
    copy.querySelector('.eq-face,.ea-trump').remove();
    copy.querySelector('.ea-series-mark')?.remove();
    return [copy.outerHTML,symbol];
   }));
   assert.equal((await shapes()).length,5);
   assert.equal(await q('.eq-pack-view,.pack-reward-summary,.pack-additional-guide').count(),0);
   assert.equal(await q('.pack-grid .tcard').count(),5);
   for(const width of [320,390,851,1366]){
    await paid.setViewportSize({width,height:850});
    const standard=await q('.pack-grid .pack-turn').first().boundingBox();
    for(const support of await q('.eq-receipt .eq-support').all()){
     const size=await support.boundingBox();
     assert.ok(Math.abs(size.height-size.width*88/63)<1);
     assert.ok(Math.abs(size.width-standard.width)<1,'Largura no pacote '+width+' • '+size.width+' / '+standard.width);
    }
   }
   await paid.keyboard.press('Escape');
   await q('.wl-pack-opening-dialog').waitFor({state:'detached'});
   await q('.wl-pack-details>button').filter({hasText:'Comprar'}).waitFor();
   assert.deepEqual(await paid.evaluate(()=>orders.map(o=>[o.p_free,o.p_quantity,o.p_price])),[[false,1,50]]);
  }finally{await paid.close()}
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('PASS preview and shop parity, motion, mobile, keyboard, Escape, resume, confirmed discoveries and summary');
 }finally{await browser.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1});
