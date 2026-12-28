const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function mock(){
 const api=supabase.createClient(),call=api.rpc,query=api.from;
 api.auth.getSession=async()=>({data:{session:{user:{id:'fixture'},access_token:'local'}}});
 const d=window.garden={currency:'petals',balance:940,camera:true,canBuy:true,showShop:true,progress:{capivara:[0,1],borboletas:[3,3],onca:[1,6],insetos:[3,3],olhar:[3,3],aguape:[2,3]},insects:[true,true,true],prints:1,prices:{},wear:{frame:'mata',title:'olhar',effect:'vaga-lumes',stamp:'insetos'},owned:{'vaga-lumes':1,mata:3,olhar:1,insetos:1,borboletas:1},biomes:{mata:{pasted:17,total:32},cerrado:{pasted:2,total:39},pantanal:{pasted:2,total:34}}};
 d.fieldEdition=1;d.riverEdition=1;
 for(const id of ['ipe','igapo','luar','flor','onda','astro','tucano','lontra','sapo'])d.progress['sol-'+id]=[0,1];
 const events=window.payments=[];
 const character={body:'fem',mao:'camera',cabeca:'chapeu',outfit:'colete',skin:5,hair:'castanho',hairstyle:'trancas',scene:2};
 api.from=table=>{
  const q=query(table),then=q.then;
  q.then=(yes,no)=>then(r=>{if(table==='profiles')r.data={...r.data,character,soft_currency:145};return yes(r)},no);return q;
 };
 api.rpc=async(name,args={})=>{
  if(name==='app_field_rewards'){
   const {p_item:k,p_price:price,p_action:verb}=args;
   const fees={camera:150,frame:180,effect:200,cover:250,display:220,opening:300,mat:350,reaction:120};
   for(const id of EmaeRios.ids)d.progress[id]=[0,2];
   for(const entry of Object.values(FieldRewards.entries))if(!entry.go&&d.showShop)d.prices[entry.id]=fees[entry.slot];
   if(verb==='buy_petals'){
    events.push(k);await new Promise(r=>setTimeout(r,100));
    if(d.owned[k]||!d.canBuy||d.prices[k]!==price||window.refuse)return {error:{message:'quote_changed'}};
    d.owned[k]=1;d.balance-=price;
   }
   if(verb==='equip'){if(!d.owned[k])return {error:{message:'locked'}};d.wear[FieldRewards.entries[k].slot]=k}
   if(verb==='remove')delete d.wear[FieldRewards.entries[k].slot];
   return {data:structuredClone(d)};
  }
  if(name==='app_field_display')return {data:Object.fromEntries(args.p_names.map(n=>[n,{...d.wear,stage:d.owned[d.wear.frame]}]))};
  if(name==='app_public_profile')return {data:{ok:true,username:args.p_username,user_id:'fixture',account_level:3,character,showcase:[],is_me:true}};
  if(name==='app_my_access')return {data:{show_purchases:d.showShop,allow_purchases:d.canBuy}};
  return call(name,args)
 };
}
(async()=>{
 const b=await chromium.launch();
 try{
 const page=await b.newPage({viewport:{width:1250,height:848},reducedMotion:'reduce'});page.setDefaultTimeout(4000);
 const errors=[],writes=[],q=s=>page.locator(s),click=s=>q(s).first().click(),shot=async n=>{if(process.env.WL_ARTIFACTS)await page.screenshot({path:path.join(process.env.WL_ARTIFACTS,'garden-'+n+'.png')})};
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await routeApp(page,writes,mock);await page.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
 await page.goto(origin);await q('.ea-tabs [data-group=mais]').click();await q('.ea-hub [data-to=jornada]').click();
  await click('.fr-entry button:last-child');await q('.fr-dialog').waitFor();
 await shot('home');assert.equal(await q('.fr-dialog .fra-ground').count(),1);
 const tab=async n=>q('.fr-dialog nav button').nth(n).click();
 const pick=k=>click('[data-item="'+k+'"]');
 await tab(1);await click('.fr-steps button:last-child');
 assert.match(await q('.fr-story').innerText(),/Visitante/);
 for(const width of [1250,940,801,746,540,412,375,320]){
  await page.setViewportSize({width,height:width<720?780:848});
  if(width===375)await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  const bad=await page.evaluate(()=>[...document.querySelectorAll('.fr-dialog,.fr-scroll,.fr-main,.fr-grid,.fr-steps,.fr-identity,.fr-story')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className));
  assert.deepEqual(bad,[]);if([1250,375,320].includes(width))await shot(width);
 }
 await page.setViewportSize({width:390,height:812});
 const all=new Set();
 for(let i=0;i<12;i++){
   await tab(i);const list=await q('.fr-grid:first-of-type button').count();
   const ids=await q('.fr-scroll>.fr-grid button').evaluateAll(btns=>btns.map(e=>e.dataset.item));
   for(const id of ids){
    await pick(id);all.add(id);
    if(id==='mata'){
     await page.setViewportSize({width:320,height:780});
     const info=q('.fr-dialog .fr-stage-info');
     assert.match(await info.innerText(),/Faltam 7 cartas para Borboletas/);
     await q('.fr-steps button').last().click();
     assert.match(await info.innerText(),/Visitante · Prévia/);
     assert.equal(await info.locator('progress').getAttribute('value'),'17');
     assert.ok(await info.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
     await page.setViewportSize({width:390,height:812});
    }
    assert.ok(await q('.fr-dialog .fr-story h3').textContent());
    if(['insetos','revelacao','herbario','cam-cobre'].includes(id))await shot(id);
   }
 }
 assert.equal(all.size,81);
 assert.equal([...all].filter(k=>k.startsWith('rio-')).length,14);
 assert.equal(await page.evaluate(()=>FieldRewards.stock(garden).filter(e=>e.id.startsWith('rio-')).length),4);
 assert.equal(all.has('sol-astro'),false);
 assert.equal([...all].filter(k=>k.startsWith('sol-')).length,11);
 assert.equal(await page.evaluate(()=>FieldRewards.stock(garden).filter(e=>e.id.startsWith('sol-')).length),3);
 assert.equal([...all].filter(k=>!k.startsWith('g27')&&!k.startsWith('sol-')&&!k.startsWith('rio-')).length,43);
 assert.equal(await page.evaluate(()=>Object.values(FieldRewards.entries).filter(e=>e.id.startsWith('g27')&&e.go==='conquistas'&&!garden.prices[e.id]).length),13);
 assert.deepEqual(await page.evaluate(()=>payments),[]);
 await tab(2);await pick('chuva');await click('.fr-primary');await shot('confirm');
 await page.keyboard.press('Escape');assert.deepEqual(await page.evaluate(()=>payments),[]);
 await click('.fr-primary');await q('.fr-check .fr-primary').evaluate(el=>{el.click();el.click()});
 await q('.fr-story [role=status]').getByText(/Compra concluída/).waitFor();
 assert.equal(await q('.fr-grid [data-item=chuva] small').innerText(),'Já obtido');
 assert.equal(await q('.fr-grid [data-item=neblina] small').innerText(),'200 Pétalas');
 assert.equal(await q('.fr-story .fr-primary').innerText(),'Equipar');
 assert.deepEqual(await page.evaluate(()=>payments),['chuva']);await click('.fr-primary');
 await page.waitForFunction(()=>garden.wear.effect==='chuva');await page.keyboard.press('Escape');
 await page.evaluate(()=>{garden.owned.capivara=1;FieldRewards.notify()});
 await click('.fr-notice button');await click('.fr-primary');await page.waitForFunction(()=>garden.wear.visitor==='capivara');
 await page.keyboard.press('Escape');await page.setViewportSize({width:1280,height:850});await click('.ea-player');
 await q('.ea-portrait .fra-ground').first().waitFor();await shot('account');
 await page.getByRole('button',{name:'Ver perfil público',exact:true}).first().click();
 await q('dialog .fr-details summary').first().click();await shot('profile');
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{garden.showShop=false;garden.canBuy=false;garden.prices={};FieldRewards.notify()});
 await click('.crh-actions button:text-is("Recompensas")');assert.deepEqual(await q('.fr-dialog nav button').allTextContents(),
  ['Visitantes','Molduras','Ambiente','Títulos','Selos','Capas','Vitrines','Aberturas','Mesas','Reações','Assinaturas']);
 for(const [slot,free,paid] of [['Capas','rio-mapa','rio-linho'],['Mesas','rio-seis','rio-ladrilho'],['Assinaturas','rio-gota','rio-vitral']]){
  await q('.fr-dialog nav').getByRole('button',{name:slot,exact:true}).click();
  assert.equal(await q('[data-item='+free+']').count(),1);
  assert.equal(await q('[data-item='+paid+']').count(),0);
  assert.doesNotMatch(await q('.fr-story').innerText(),/Comprar por/);
 }
 await page.keyboard.press('Escape');
 await page.setViewportSize({width:320,height:700});
 await page.evaluate(()=>{
  // Mount the standalone component in its own view, away from the previous profile's fixed nav.
  const host=document.createElement('main');
  host.id='root';
  document.body.replaceChildren(host);
  window.scrollTo(0,0);
  const root=ReactDOM.createRoot(host);
  window.signals=[];
  window.disableReactions=()=>root.render(React.createElement(FieldRewards.Signal,{
   key:'restricted',game:'limited',client:{rpc:async()=>{window.checked=true;return {data:{enabled:false,ready:false,available:false}}}}
  }));
  const client={rpc:async(name,{p_game,p_item})=>{
   if(name!=='app_quiz_react'||p_game!=='duo')throw Error();
   signals.push(p_item);
   const enabled=!!p_item&&p_item!=='mute';
   return {data:{enabled,ready:enabled,rival:enabled?'boa':null,ttl:8000,sent:p_item==='valeu'}};
  }};
  root.render(React.createElement(FieldRewards.Signal,{client,game:'duo'}));
 });
 const buttons=q('.fr-signals');
 await page.waitForFunction(()=>signals.length===1);
 await buttons.locator('button').first().waitFor();
 assert.equal(await buttons.locator('button').count(),1);
 await buttons.getByText('Ativar reações neste duelo').click();
 await buttons.getByText('Reagir',{exact:true}).click();
 assert.equal(await buttons.locator('.fr-choices button').count(),6);
 for(const width of [320,360,412,768]){
  await page.setViewportSize({width,height:710});
  assert.ok(await buttons.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 await buttons.scrollIntoViewIfNeeded();
 await shot('duel');
 await buttons.getByText('Valeu!',{exact:true}).click();
 await buttons.getByText('Enviada!').waitFor();
 await buttons.getByText('Silenciar').click();
 await buttons.getByText('Ativar reações neste duelo').waitFor();
 assert.equal(await buttons.locator('[role=status]').innerText(),'');
 assert.deepEqual(await page.evaluate(()=>signals),[null,'enable','valeu','mute']);
 await page.evaluate(()=>disableReactions());
 await page.waitForFunction(()=>window.checked===true);
 await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
 assert.equal(await buttons.count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 console.log('PASS 43 original + 13 earned + 11 visible Luz previews + 14 Rios, 8 widths, unlock, permissions, purchase and duplicate guard, own/public appearance');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
