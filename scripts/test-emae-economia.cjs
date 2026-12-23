// Organic game ledger and visual balance must never be combined, even when funds are short.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function fixtures(){
 const api=window.supabase.createClient(),previous=api.rpc,session=api.auth.getSession;
 api.auth.getSession=async()=>{const r=await session();r.data.session.access_token='fixture';return r};
 const qa=window.economy={balance:200,items:[],events:[],owned:{},back:false,offline:false};
 const wallet=()=>({balance:qa.balance,currency:qa.offline?undefined:'petals'});
 api.rpc=async (k,a={})=>{
   if(k==='app_my_access')return {data:{allow_purchases:true,show_purchases:true}};
   if(k==='app_my_character'){
     const items=[['comum','outfit',0],['bandana','cabeca',20],['camera','mao',80],['chapeu','cabeca',40],['colete','outfit',50]].map(([key,slot,price])=>({key,slot,price,name:key,owned:!price||qa.items.includes(key)}));
     return {data:{...wallet(),character:{},items,look_discount_pct:20,look_min_items:2,
       looks:[{pt:'Safari fotográfico',en:'Photo safari',key:'safari_foto',parts:{mao:'camera',olhos:'none',cabeca:'chapeu',outfit:'colete'},scene:0}]}};
   }
   if(k==='app_timed_expedition')return {data:{price:5,owned:[],routes:[]}};
   if(k==='app_buy_visual'){
     qa.events.push([k,a]);qa.balance-=a.p_expected_price;
     const items=a.p_expected_items||[a.p_key];qa.items.push(...items);
     return {data:{...wallet(),items,ok:true,key:a.p_key,price:a.p_expected_price}};
   }
   if(k==='app_field_rewards'){
     if(a.p_action==='buy_petals'){qa.events.push([k,a]);qa.owned[a.p_item]=1;qa.balance-=a.p_price}
     return {data:{...wallet(),wear:{},prices:{penas:40},owned:qa.owned,showShop:true,canBuy:true,biomes:{},progress:{},today:{checkin:10},insects:[false,false,false]}};
   }
   if(k==='app_card_backs'){
     if(a.p_operation==='buy_petals'){qa.events.push([k,a]);qa.balance-=a.p_price;qa.back=true}
     return {data:{...wallet(),status:qa.back?'purchased':'ok',allowed:true,offers:{guara:{price:100,owned:qa.back}},owned:['original'],base:'original',cards:{}}};
   }
   if(k==='app_shop_offer')return {data:{eligible:true,price:a.p_free?0:120}};
   if(k==='app_free_pack_today')return {data:true};
   if(k==='app_next_free_pack')return {data:new Date(Date.now()+600000).toISOString()};
   return previous(k,a);
 };
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 try{
   p.setDefaultTimeout(4200);
   const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await routeApp(p,writes,fixtures);
   await p.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
   const q=s=>p.locator(s),click=s=>q(s).first().click(),read=s=>q(s).first().innerText();
   const shop=async()=>{await click('[data-group=loja]:visible');await q('.ea-wallet').waitFor()};
   const page=async k=>{await shop();await click('.ea-hub [data-to='+k+']')};
   const width=async n=>{
    await p.setViewportSize({width:n,height:844});await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+n);
   };
   const header=async amount=>{
     await p.waitForFunction(v=>document.querySelector('.ea-player [data-unit=petals] b')?.textContent===v,String(amount));
     assert.deepEqual(await q('.ea-player .ea-funds b').allTextContents(),['145','18',String(amount)]);
   };
   await p.goto(origin);await shop();await header(200);
   assert.match(await read('.ea-wallet'),/145 moedas/);assert.match(await read('.ea-wallet'),/200 Pétalas/);
   await click('.ea-wallet summary');assert.match(await read('.ea-wallet'),/10\/20/);
   for(const n of [320,390,768,1366,390])await width(n);
   await click('.ea-hub [data-to=loja]');
   await q('[data-look=safari_foto]').waitFor();assert.match(await read('.fs-balance'),/200 Pétalas/);
   await click('[data-look=safari_foto]');await click('[data-review-look=safari_foto]');
   assert.match(await read('.fs-purchase'),/136 Pétalas/);assert.match(await read('.fs-purchase'),/64 Pétalas/);
   await click('.fs-purchase .fs-primary');await p.waitForFunction(()=>document.querySelector('.fs-balance')?.textContent.includes('64 Pétalas'));await header(64);
   await q('.fs-tab').filter({hasText:'Cabeça'}).first().click();
   await click('[data-piece=bandana]');await click('.fs-controls .fs-primary');
   assert.match(await read('.fs-purchase'),/44 Pétalas/);await click('.fs-purchase .fs-primary');
   await p.waitForFunction(()=>document.querySelector('.fs-balance')?.textContent.includes('44 Pétalas'));await header(44);
   await q('.fs-tab').filter({hasText:'Expedição'}).first().click();
   assert.match(await read('.fs-balance'),/145 moedas/);assert.match(await read('.fs-gear-list'),/5 moedas/);
   await click('.fr-entry[data-place=shop] button');await click('.fr-story .fr-primary');
   assert.match(await read('.fr-check'),/4 Pétalas/);await click('.fr-check .fr-primary');
   await p.waitForFunction(()=>document.querySelector('.fr-dialog header')?.textContent.includes('4 Pétalas'));await header(4);
   await p.keyboard.press('Escape');await page('versos');
   await click('.vb-tile');assert.match(await read('.vb-trial'),/96 Pétalas/);
   assert(await q('.vb-trial .vb-foot .vb-primary').isDisabled());
   await p.keyboard.press('Escape');await p.evaluate(()=>economy.balance=100);
   await page('loja');await page('versos');await click('.vb-tile');
   await click('.vb-trial .vb-foot .vb-primary');await click('.vb-checkout .vb-primary');
   await p.waitForFunction(()=>document.querySelector('.vb-coins')?.textContent.includes('0 Pétalas'));await header(0);
   await p.keyboard.press('Escape');await page('pacotes');
   await p.waitForFunction(()=>document.querySelector('.wl-pack-details')?.textContent.includes('120 moedas'));
   assert.match(await read('.wl-shop-balance'),/145/);
   assert.deepEqual(await p.evaluate(()=>economy.events.map(([k,a])=>[k,a.p_expected_price||a.p_price])),[
    ['app_buy_visual',136],['app_buy_visual',20],['app_field_rewards',40],['app_card_backs',100]]);
   assert.deepEqual(await p.evaluate(()=>economy.events[0][1].p_expected_items),['camera','chapeu','colete']);
   await shop();await p.evaluate(()=>economy.offline=true);await click('.ea-hub [data-to=loja]');
   await p.waitForFunction(()=>document.querySelector('.fs-root')?.innerText.includes('Tentar novamente'));
   await header('—');
   assert.equal(await q('[data-piece]').count(),0);assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
   console.log('PASS • Wallet, 4 purchases, gear, packs, insufficient Petals, old server and responsive layout');
 }catch(e){console.log((await p.locator('body').innerText()).slice(-1100));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
