// Executar com Node 24 e Playwright. routeApp substitui a sessão e bloqueia a rede externa.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const fs=require('node:fs'),path=require('node:path');
const out=process.env.WL_ARTIFACTS;
const sizes=[[320,568],[360,640],[390,844],[432,932],[768,1024],[1024,768],[1366,768]];
async function shot(p,name){
 if(!out)return;
 fs.mkdirSync(out,{recursive:true});
 await p.screenshot({path:path.join(out,name+'.png')});
}
async function fixture(browser){
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,reducedMotion:'reduce'});
 const errors=[],writes=[];
 p.setDefaultTimeout(7500);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await routeApp(p,writes);
 await p.addInitScript(()=>{
  if(parent!==window){
   window.received=[];
   addEventListener('message',e=>window.received.push(e.data));
  }
 });
 const q=s=>p.frameLocator('.ea-equilibrio iframe').locator(s);
 const close=async()=>{await p.close();assert.deepEqual(errors,[]);assert.deepEqual(writes,[])};
 const open=async(query='')=>{
  await p.goto(origin+'/'+query,{waitUntil:'domcontentloaded'});
  await p.locator('.wl-welcome-dialog').waitFor();
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!history.state?.emae?.sheet);
 };
 const go=async name=>{
  await p.locator('.ea-tabs [data-group=jogar]').tap();
  await p.locator('.ea-hub-jogar').getByRole('button',{name}).tap();
 };
 // Somente o teste lê o estado diretamente, sem exportação pelo aplicativo.
 const state=()=>q('body').evaluate(()=>JSON.stringify({
  g,seed,config,turnLog,historyLog,choice,draft,marked:[...marked],guided,incoming,
  last,nextRobot,style,sideId,useOwnedDesigns,started,html:document.getElementById('mesa').innerHTML
 }));
 const exit=p.locator('.eq-tools').getByRole('button',{name:'Sair',exact:true});
 const dialog=p.locator('.eq-exit[open]');
 const full=p.locator('.eq-tools [aria-pressed]');
 const warn=()=>p.evaluate(()=>!dispatchEvent(new Event('beforeunload',{cancelable:true})));
 async function cancel(action,method='tap'){
  const before=await state(),id=await p.evaluate(()=>history.state.emae.id);
  await action();await dialog.waitFor();
  assert.ok(await p.locator('[data-keep]').evaluate(el=>el===document.activeElement));
  assert.equal(await dialog.getAttribute('aria-labelledby'),'eq-exit-title');
  if(method==='Escape')await p.keyboard.press('Escape');
  else if(method==='back')await p.evaluate(()=>history.back());
  else await p.locator('[data-keep]').tap();
  await dialog.waitFor({state:'hidden'});
  await p.waitForFunction(id=>history.state?.emae?.id===id&&!history.state.emae.sheet,id);
  assert.ok(before===await state(),'cancelar deve preservar o estado e a interface');
  assert.ok(await warn());
 }
 return {p,q,close,open,go,state,exit,dialog,full,warn,cancel};
}
async function screens(browser){
 const {p,q,close,open,go,state,exit,dialog,full,warn,cancel}=await fixture(browser);
 try{
  await open();
  await go(/^Trilhas/);
  await p.locator('.trails-start').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const trails=[];
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   trails.push(Math.round((await p.locator('.trails-start').boundingBox()).y));
   if(width===320)await shot(p,'trilhas-320');
  }
  await go(/^Equilíbrio/);await q('#demoHospital').waitFor();
  await q('body').evaluate(()=>document.fonts.ready);
  assert.equal(await warn(),false);
  assert.equal(await p.locator('.ea-equilibrio iframe').getAttribute('sandbox'),'allow-scripts allow-downloads');
  for(const [i,[width,height]] of sizes.entries()){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>scrollTo(0,0));
   const y=[];
   for(const id of ['demoHospital','quickPlay','readGuide']){
    const box=await q('#'+id).boundingBox();
    assert.ok(box.height>=44&&box.y>=0&&box.y+box.height<=height&&
     await p.evaluate(b=>document.elementFromPoint(b.x+b.width/2,b.y+b.height-2)?.tagName==="IFRAME",box),id+' '+width+' '+JSON.stringify(box));
    y.push(Math.round(box.y));
   }
   assert.ok(await q('html').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   console.log(width,'tutorial, normal, manual, Trilhas',...y,trails[i]);
   await shot(p,'entrada-'+width);
  }
  await q('#readGuide').press('Enter');await q('#help[open]').waitFor();
  await q('#backToBoard').tap();assert.equal(await warn(),false);
  await q('#demoHospital').tap();
  await q('#lockHand').tap();
  await q('.hero').getByText('Rodada 1 de 6').waitFor();
  assert.equal(await warn(),true);
  await p.evaluate(()=>window.postMessage('eq-idle','*'));
  await cancel(()=>exit.tap());
  await q('#hand [data-id="43"]').tap();
  for(const [width,height] of sizes){
   console.log('proteção',width);
   await p.setViewportSize({width,height});
   await cancel(()=>exit.tap());
   await cancel(()=>exit.press('Enter'),'Escape');
   assert.ok(await exit.evaluate(el=>document.activeElement===el));
   const before=await state();
   await full.tap();
   await p.locator('.ea-equilibrio[data-full=true]').waitFor();
   await p.setViewportSize({width:height,height:width});
   assert.ok(await q('html').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.setViewportSize({width,height});
   await full.tap();
   assert.ok(before===await state());
   await exit.tap();await dialog.waitFor();
   assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await shot(p,'saida-'+width);
   await p.keyboard.press('Tab');
   assert.ok(await p.locator('[data-leave]').evaluate(el=>el===document.activeElement));
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>!history.state.emae.sheet);
   assert.ok(before===await state());
  }
  await cancel(()=>exit.tap(),'back');
  for(const s of ['.ea-return','.ea-tabs [data-group=colecao]','.ea-tabs [data-group=mais]','.ea-player','.wl-signature']){
   console.log('rota',s);
   await cancel(()=>p.locator(s).tap());
  }
  await cancel(()=>p.evaluate(()=>history.back()),'Escape');
  if(await p.evaluate(()=>!!window.navigation)){
   await cancel(()=>p.evaluate(()=>history.back()),'back');
  }
  const original=await state();
  await full.tap();await q('#setup').tap();
  await q('#begin').tap();await q('#replaceGame[open]').waitFor();
  await q('#keepGame').press('Escape');
  await q('#picker[open]').waitFor();
  await q('#cancel').tap();
  assert.ok(original===await state());
  await q('#setup').tap();await q('#cancel').press('Escape');
  await q('#picker').waitFor({state:'hidden'});
  await q('#setup').press('Escape');
  await p.locator('.ea-equilibrio[data-full=false]').waitFor();
  assert.ok(original===await state());
  for(const [i,id] of [43,91,78,43].entries()){
   if(i)await q('#hand [data-id="'+id+'"]').tap();
   if(i===2){
    await q('[data-reinforce="20"][data-axis="2"]').tap();
    await cancel(()=>exit.tap());
   }
   await q('#confirm').tap();
  }
  await p.evaluate(()=>history.back());await dialog.waitFor();await p.locator('[data-leave]').tap();
  await p.locator('.ea-hub-jogar').waitFor();assert.equal(await warn(),false);
  await p.locator('.ea-hub-jogar').getByRole('button',{name:/^Equilíbrio/}).tap();
  await q('#quickPlay').tap();await q('#lockHand').tap();
  await cancel(()=>exit.tap());
  await p.locator('.ea-tabs [data-group=colecao]').tap();await p.locator('[data-leave]').tap();
  await p.locator('main[data-view=colecao]').waitFor();
  assert.equal(await warn(),false);
 }finally{await close()}
}
async function loading(browser){
 const {p,q,close,open,warn,exit}=await fixture(browser);
 try{
  let attempts=0,release;
  const slow=new Promise(resolve=>{release=resolve});
  await p.route('**/equilibrio/mesa.js*',async r=>{
   if(++attempts===1)return r.abort();
   await slow;await r.fallback();
  });
  await open('?modo=equilibrio');
  await p.evaluate(()=>window.postMessage('emae-equilibrio-ready','*'));
  assert.ok(await q('#setup').isDisabled());
  await p.locator('.ea-equilibrio [role=alert] button').click({timeout:21000});
  await q('#setup').waitFor();
  assert.ok(await q('#setup').isDisabled());
  assert.equal(await warn(),false);
  release();
  await q('#demoHospital').waitFor();
  assert.equal(attempts,2);
  await exit.tap();await p.locator('main[data-view=hoje]').waitFor();
  console.log('Falha, espera, nova tentativa, sinal alheio e saída sem progresso OK');
 }finally{await close()}
}
async function planned(browser,kind){
 const {p,q,close,open,warn,state,exit,cancel}=await fixture(browser);
 try{
  await open();
  // Montar o componente real com planos e coleção sintéticos. Não há conta conectada.
  await p.evaluate(kind=>{
   const cards=[...EmaeDadosEQ.rehabLists.pantanal.Rede];
   const prepared={cards:[...cards],area:'pantanal',owned:kind!=='free',owner:'owner-secret'};
   if(kind==='bad')prepared.cards[0]='owner-secret';
   window.EmaeAcervo={...EmaeAcervo,loadDeck:async()=>{
    if(kind==='failed')throw Error('offline');
    if(kind==='late')await new Promise(resolve=>{window.releasePlan=resolve});
    return {ids:cards,userId:'owner-secret'};
   }};
   const mount=document.createElement('div');
   document.body.prepend(mount);
   ReactDOM.createRoot(mount).render(React.createElement(EmaeEquilibrio.Game,
    {userId:'owner-secret',lang:'pt',prepared,onNavigate:()=>{throw Error('saída inesperada')}}));
  },kind);
  await q('#demoHospital').waitFor();
  if(kind==='late'){
   await q('#demoHospital').tap();await p.evaluate(()=>window.releasePlan());
  }
  await q('#eqOwned:not([hidden])').waitFor({state:'attached'});
  const messages=await q('body').evaluate(()=>window.received);
  assert.equal(messages.length,1);
  assert.doesNotMatch(JSON.stringify(messages),/owner-secret|userId|owner|fixture/);
  if(kind==='late'||kind==='bad'){
   assert.equal(await q('#picker[open]').count(),0);
   if(kind==='bad')assert.equal(messages[0].plan,undefined);
   else assert.equal(JSON.parse(await state()).guided,'hospital');
  }else{
   await q('#picker[open]').waitFor();
   if(kind==='failed'){
    assert.ok(await q('#begin').isDisabled());
    assert.equal(await warn(),false);
   }else{
    assert.equal(await q('#mineOnly').isChecked(),kind==='owned');
    await q('#begin').tap();
    await cancel(()=>exit.tap());
    await q('#lockHand').tap();
    await cancel(()=>exit.tap(),'Escape');
    assert.deepEqual(JSON.parse(await state()).config.decks[0],messages[0].plan.cards);
   }
  }
  console.log('Plano',kind,'OK');
 }finally{await close()}
}
async function direct(browser){
 const {p,q,open,close,exit,cancel,state,warn,dialog}=await fixture(browser);
 try{
  await open('?modo=equilibrio');
  await q('#hand [data-id]').first().tap();
  await cancel(()=>p.locator('.ea-return').tap());
  await q('#demoHospital').tap();await q('#keepGame').tap();
  assert.equal(JSON.parse(await state()).marked.length,1);
  await q('#clearSwap').tap();
  await p.waitForFunction(()=>dispatchEvent(new Event('beforeunload',{cancelable:true})));
  assert.equal(await warn(),false);
  await q('#lockHand').tap();
  const current=await state();
  const native=p.waitForEvent('dialog');
  const reload=p.reload().catch(e=>e.message);
  const prompt=await native;
  assert.equal(prompt.type(),'beforeunload');
  await prompt.dismiss();
  await reload;
  assert.ok(current===await state());
  await q('#setup').tap();
  await q('#advanced summary').tap();
  await q('#seed').fill('0');await q('#begin').tap();
  assert.equal(await q('#replaceGame[open]').count(),0);
  await q('#seed').fill('1234');await q('#begin').tap();
  await q('#keepGame').tap();assert.equal(JSON.parse(await state()).g.phase,'open');
  await q('#begin').tap();
  await shot(p,'substituir-320');
  await q('#discardGame').tap();
  assert.equal(JSON.parse(await state()).seed,1234);
  await exit.tap();await dialog.waitFor();
  await p.locator('[data-leave]').tap();await p.locator('main[data-view=hoje]').waitFor();
  assert.equal(await warn(),false);
  console.log('Atalho, troca, semente inválida, substituição e abandono explícito OK');
 }finally{await close()}
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  await Promise.all([loading(browser),screens(browser),direct(browser),
   (async()=>{for(const kind of ['owned','free','bad','failed','late'])await planned(browser,kind)})()]);
  console.log("RA01 • preservação, navegação e isolamento OK");
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
