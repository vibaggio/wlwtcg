const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS;
function service(){
 const client=window.supabase.createClient(),from=client.from,rpc=client.rpc;
 const sim=window.plannerTest={reads:0,revision:0,content:{decks:[],wishes:[]},bad:[],broken:false};
 const names=['Tapirus terrestris','Pteronura brasiliensis','Nasua nasua','Dendrocygna autumnalis','Oxyura vittata','Tapirus terrestris'];
 const rows=names.map((name,i)=>({card_id:'45000000-0000-4000-8000-00000000000'+i,owner_id:'fixture',scientific_name:name,
  common_name:['Anta','Ariranha','Quati','Marreca','Paturi','Anta'][i],frame_key:'legacy',float_score:(i+1)/10,serial_number:14+i,
  attributes:{mass:{value:2},length:{value:3},lifespan:{value:5}}}));
 client.from=table=>{
  const q=from(table);
  if(table==='v_card_full'){
   q.range=async()=>({data:rows});
   if(window.plannerTest.team)q.then=(ok,no)=>Promise.resolve({data:rows}).then(ok,no);
  }
  if(table==='pack_openings')q.range=async()=>({data:Array.from({length:20},(_,i)=>({id:'row'+i,user_id:'fixture',opened_at:'order'+i,source:'purchased'}))});
  return q;
 };
 client.rpc=async(name,args)=>{
  if(name==='app_card_planner'){
   if(sim.broken||args.p_owner!=='fixture')return {error:{message:'offline'}};
   if(args.p_content===null){sim.reads++;return {data:{revision:sim.revision,content:structuredClone(sim.content)}}}
   if(sim.revision!==args.p_revision)return {data:{conflict:true}};
   sim.content=structuredClone(args.p_content);
   return {data:{revision:++sim.revision}};
  }
  if(/match_start|listing|trade|market|price_history|buy_pack/.test(name))sim.bad.push(name);
  return rpc(name,args);
 };
}
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const writes=[],errors=[],q=s=>p.locator(s),click=s=>q(s).first().click(),btn=name=>q('.ep-window').getByRole('button',{name,exact:true});
  const state=()=>p.evaluate(()=>window.plannerTest);
  const shot=async key=>{if(out)await p.screenshot({path:out+'/planner-'+key+'.png'})};
  p.setDefaultTimeout(5200);
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  await routeApp(p,writes,service);
  await p.addInitScript(()=>{if(window===window.top)localStorage.setItem('wl_app_welcome_v1_fixture','seen')});
  await p.goto(origin);
  const collection=()=>click('.ea-tabs [data-group=colecao]');
  await collection();await q('.ep-launch').waitFor();await shot('collection');
  assert.equal((await state()).reads,0);
  await click('.ep-launch');await q('.ep-hero').waitFor();await shot('start');
  await btn('Desejos').click();await btn('Explorar cartas').click();
  await q('.ep-search input').fill('ARIRANHA');
  await click('.ep-item[data-id="2"] .ep-icon');assert.deepEqual((await state()).content.wishes,[2]);
  await btn('Voltar').click();await shot('wishlist');
  await btn('Meus decks').click();await btn('Equilíbrio').click();
  await q('.ep-name input').fill('Rios e florestas');
  await btn('Experimentar um modelo').click();await shot('edit');
  await click('.ep-analysis summary');await btn('Simular mão inicial').click();await shot('metrics');
  await click('.ep-analysis summary');await btn('Salvar').click();await btn('Salvo').waitFor();
  await btn('Voltar').click();await shot('saved');await click('.ep-saved');
  await btn('Preparar no modo livre').click();
  const frame=p.frameLocator('.ea-equilibrio iframe');
  await frame.locator('#picker[open]').waitFor();
  assert.match(await frame.locator('#load').innerText(),/18 selecionadas/);
  assert.equal(await frame.locator('#mineOnly').isChecked(),false);
  await frame.locator('#cancel').click();
  await collection();await click('.ep-launch');await btn('Equilíbrio').click();await click('.ep-starters button');
  await btn('Salvar').click();await btn('Preparar partida').click();await frame.locator('#picker[open]').waitFor();
  assert.equal(await frame.locator('#mineOnly').isChecked(),true);
  await frame.locator('#begin').click();await frame.locator('#picker').waitFor({state:'hidden'});
  // Uma mão preparada já é uma partida. Cancelar preserva o plano e a mesa.
  const savedBefore=await state();
  await collection();await click('.ea-equilibrio [data-keep]');
  await frame.locator('#lockHand').waitFor();
  assert.deepEqual((await state()).content,savedBefore.content);
  await collection();await click('.ea-equilibrio [data-leave]');
  await click('.ep-launch');await btn('Super Trunfo').click();await shot('super');
  for(let i=0;i<5;i++)await click('.ep-item:not([data-chosen=true]) .ep-count button');
  await btn('Salvar').click();await btn('Salvo').waitFor();
  await p.evaluate(()=>{plannerTest.team=true});
  await btn('Preparar partida').click();await q('main[data-view=jogar]').waitFor();await shot('team');
  await q('main[data-view=jogar]').getByText('5 / 5',{exact:false}).first().waitFor();
  await p.evaluate(()=>{plannerTest.team=false});
  await collection();await click('.ep-launch');
  await q('.ep-saved').first().waitFor();
  const sizes=[[320,568],[360,740],[390,844],[430,932],[667,375],[768,1024],[1024,760],[1366,800]];
  async function fits(key){
   const issues=await q('.ep-window').evaluate(d=>[d,...d.querySelectorAll('.ep-body,.ep-head,.ep-row,.ep-actions,button')].filter(e=>{
     if(!e.offsetWidth)return false;
     const rect=e.getBoundingClientRect();
     return rect.left< -1||rect.right>innerWidth+1||e.scrollWidth>e.clientWidth+2||
       (e.tagName==='BUTTON'&&(rect.width<43.99||rect.height<43.99));
    }).map(el=>[el.className,el.offsetWidth,el.scrollWidth,el.textContent.slice(0,20)]));
   assert.deepEqual(issues,[],key);
  }
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.evaluate(w=>document.documentElement.dataset.theme=w%3?'dark':'light',width);
   await fits('saved '+width);
   if(width===1366||width===320)await shot('list-'+width);
   await click('.ep-saved');
   await fits('edit '+width);if(width===1366||width===320)await shot('edit-'+width);
   await q('.ep-search select').selectOption('lack');
   assert.ok(await q('.ep-item').count()>0);
   await btn('Voltar').click();
  }
  await click('.ep-saved');await q('.ep-name input').fill('Alteração');
  await p.keyboard.press('Escape');await btn('Cancelar').click();
  assert.equal(await q('.ep-name input').inputValue(),'Alteração');
  await p.evaluate(()=>plannerTest.revision++);
  await btn('Salvar').click();await btn('Recarregar').click();await btn('Recarregar').click();
  await q('.ep-saved').first().waitFor();
  assert.equal((await state()).content.decks[0].name,'Rios e florestas');
  await click('.ep-saved');await btn('Excluir deck').click();await btn('Excluir deck').click();
  await q('.ep-hero').waitFor();assert.equal((await state()).content.decks.length,2);
  await p.keyboard.press('Escape');await q('.ep-window').waitFor({state:'detached'});
  assert.ok(await q('.ep-launch').evaluate(el=>el===document.activeElement));
  await p.evaluate(()=>plannerTest.broken=true);await click('.ep-launch');await btn('Tentar de novo').waitFor();
  await p.evaluate(()=>plannerTest.broken=false);await btn('Tentar de novo').click();await q('.ep-hero').waitFor();
  await btn('Fechar').click();await switchLanguage(p,'EN');await click('.ep-launch');
  await btn('Wishlist · 1').click();await btn('Browse cards').click();
  await p.setViewportSize({width:320,height:560});await fits('EN 320');
  await click('.ep-item[data-id="2"] .ep-icon');assert.deepEqual((await state()).content.wishes,[]);
  assert.deepEqual((await state()).bad,[]);
  await p.goto(origin);
  await collection();await click('.ep-launch');await click('.ep-fold summary');
  await click('.ep-fold button');await click('.ep-links summary');
  await q('.ep-links a').first().waitFor();
  await fits('pairs');await shot('pairs');await click('.ep-links summary');
  await btn('Voltar').click();await btn('Descartar').click();
  await btn('Equilíbrio').click();await btn('Experimentar um modelo').click();
  await btn('Salvar').click();await btn('Salvo').waitFor();
  await click('.ep-manage summary');await btn('Aumentar Vitórias').click();
  await p.waitForFunction(()=>plannerTest.content.decks[0].record?.[0]===1);
  await fits('manage');await shot('manage');
  await click('.ep-manage summary');
  await q('.ep-search select').selectOption('picked');
  await click('.ep-item .ep-count button');
  await btn('Salvar').click();await btn('Salvo').waitFor();
  assert.equal((await state()).content.decks[0].versions[0].record[0],1);
  await click('.ep-manage summary');await btn('Restaurar em rascunho').click();
  assert.equal((await state()).content.decks[0].cards.length,17);
  await btn('Salvar').click();await btn('Salvo').waitFor();
  assert.equal((await state()).content.decks[0].cards.length,18);
  await btn('Duplicar').click();await btn('Salvar').click();await btn('Salvo').waitFor();
  assert.equal((await state()).content.decks.length,2);
  assert.equal((await state()).content.decks[1].versions,undefined);
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>window.link=url}}));
  await click('.ep-manage summary');await btn('Copiar link').click();
  const url=await p.evaluate(()=>window.link);
  assert.ok(url.startsWith(origin+'/baralho.html#deck=1.eq.laboratorio.'));
  await p.goto(url);await p.getByText('Testar no modo livre').click();
  await p.frameLocator('iframe').locator('#picker[open]').waitFor();
  await p.getByText('Fechar a mesa').click();await shot('public');
  await click('nav a');await q('.ep-incoming').waitFor();await fits('compare');
  await btn('Editar uma cópia').click();assert.equal((await state()).content.decks.length,0);
  await btn('Salvar').click();await btn('Salvo').waitFor();
  assert.equal((await state()).content.decks[0].cards.length,18);
  await p.goto(origin+'/baralho.html#deck=1.st.laboratorio.1');await click('nav a');
  await q('.ep-incoming').waitFor();assert.equal(await q('.ep-incoming input').count(),2);
  await q('.ep-incoming input').last().check();
  await btn('Editar uma cópia').click();await btn('Salvar').click();await btn('Salvo').waitFor();
  assert.ok((await state()).content.decks[0].cards[0].endsWith('5'));
  await btn('Fechar').click();
  await p.evaluate(()=>{plannerTest.content.decks=[{mode:'eq',name:'<Nativo>',area:'laboratorio',cards:[1]}]});
  const guard=ids=>p.evaluate(ids=>EmaeLab.protect(supabase.createClient(),'fixture',ids.map(x=>'45000000-0000-4000-8000-00000000000'+x),false),ids);
  assert.ok(await guard([0]));
  const pending=guard([0,5]);await q('.ep-guard strong').waitFor();
  assert.equal(await q('.ep-guard strong').innerText(),'<Nativo>');
  await p.keyboard.press('Escape');assert.equal(await pending,false);
  await p.evaluate(()=>plannerTest.broken=true);
  const stopped=guard([5]);await click('.ep-guard button');assert.equal(await stopped,false);
  await p.goto(origin+'/baralho.html#deck=1.eq.laboratorio.70');assert.equal(await q('iframe,li').count(),0);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('OK • wishlist, saved decks, free and owned Equilíbrio, Super Trump, no transactions');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
