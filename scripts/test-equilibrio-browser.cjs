// A página, a conta e todos os pedidos são simulados por routeApp.
const assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
module.exports=async function testEquilibrio(browser){
 const page=await browser.newPage({viewport:{width:1366,height:870},hasTouch:true,reducedMotion:'reduce'});
 const writes=[],errors=[];
 page.setDefaultTimeout(8000);
 page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
 try{
  await routeApp(page,writes,()=>{
   const client=window.supabase.createClient(),from=client.from;
   client.from=(table)=>{
    const q=from(table);
    if(table==='pack_openings'||table==='v_card_full')q.range=async()=>({data:table==='pack_openings'?
     Array.from({length:30},(_,i)=>i<15?{id:'row'+i,source:'purchased',user_id:'fixture',opened_at:'order'+i}:
      {id:'ffffffff-9999-4000-8000-ffffffffff'+i,source:'purchased',user_id:'fixture',opened_at:'2026-12-22T12:00:00Z'}):
     [{owner_id:'fixture',scientific_name:'Nasua nasua',frame_key:'jade',art_style_key:'holo_full_art'},
      {owner_id:'fixture',scientific_name:'Dendrocygna autumnalis',frame_key:null,minted_at:'2026-12-20T12:00:00Z'},
      {owner_id:'fixture',scientific_name:'Oxyura vittata',frame_key:'legacy',minted_at:'2026-12-22T12:00:00Z'},
      {owner_id:'other',scientific_name:'Panthera onca'}]});
    return q;
   };
  });
  await page.goto(origin);
  await page.locator('.wl-welcome-dialog').waitFor();
  await page.keyboard.press('Escape');
  const group=page.locator('.ea-tabs [data-group=jogar]');
  await group.click();
  await page.locator('.ea-hub-jogar').getByRole('button',{name:/^Equilíbrio/}).click();
  const board=page.frameLocator('.ea-equilibrio iframe[title="Equilíbrio"]');
  const q=selector=>board.locator(selector);
  await q('#demoHospital').waitFor();
  assert.equal(await q('footer').count(),0);
  await page.locator('.ea-equilibrio [role=status]').waitFor({state:'detached'});
  const full=page.locator('.eq-tools [aria-pressed]');
  await q("#readGuide").tap();
  await q("#help[open]").waitFor();
  await q("#backToBoard").tap();
  assert.equal(await q("#help[open]").count(),0);
  await full.click();
  await page.setViewportSize({width:390,height:844});
  assert.equal(await full.getAttribute('aria-pressed'),'true');
  await q('#setup').tap();
  await q('#mineOnly').check();
  await q('#area').selectOption('flores');
  assert.equal(await q('#pool .eq-have').count(),33);
  assert.equal(await q('#pool .eq-support[data-style=holo_full_art] .eq-glint').count(),30);
  assert.equal(await q('#pool .eq-support[data-style=holo_full_art] .eq-bleed').count(),30);
  await q('#clear').tap();
  const add=q('[data-support="91"][data-change="1"]'),remove=q('[data-support="91"][data-change="-1"]');
  assert.equal(await q('[data-support="33"]').count(),0);
  assert.equal(await remove.isDisabled(),true);
  await add.tap();await add.tap();
  assert.equal(await add.isDisabled(),true);
  assert.match(await q('#load').textContent(),/^2 selecionadas/);
  assert.equal(await add.evaluate(b=>b.parentElement.querySelector('span').textContent),'2 / 2');
  await remove.tap();
  assert.match(await q('#load').textContent(),/^1 selecionadas/);
  await add.tap();
  await q('#mineOnly').uncheck();
  await add.tap();
  assert.match(await q('#load').textContent(),/^3 selecionadas/);
  await q('#mineOnly').check();
  assert.equal(await add.isDisabled(),true);
  assert.equal(await add.evaluate(b=>b.parentElement.querySelector('span').textContent),'2 / 2');
  assert.ok(await q('#picker').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.equal(await q('#pool .eq-print[data-eq="33"][data-frame=legacy][data-edition=original]').count(),1);
  assert.equal(await q('#pool .eq-print[data-eq="37"][data-frame=legacy]:not([data-edition])').count(),1);
  const duck=q('#pool .eq-print[data-eq="33"]');
  assert.equal(await duck.locator('.ea-habitats svg').count(),2);
  assert.ok(await duck.locator('.eq-cost svg').isVisible());
  assert.match(await duck.locator('.eq-cost').innerText(),/^\d$/);
  await q('#search').fill('areas umidas');
  assert.equal(await duck.count(),1);
  await q('#pool button[aria-label="Ampliar Marreca-cabocla"]').tap();
  assert.match(await q('.eq-lens[open] .ea-habitat-list').innerText(),/Áreas úmidas/);
  await q('.eq-lens button').tap();
  await q('#search').fill('');
  assert.equal(await q('#pool [data-id="43"]').count(),1);
  const owned='#pool [data-id="43"] .eq-print[data-frame=jade][data-style=holo_full_art]';
  assert.equal(await q(owned+' .eq-glint').count(),1);
  assert.equal(await q(owned).getAttribute('data-model'),'herbario');
  for(const part of ['.cs-engrave','.eq-emblem']){
   assert.ok(await q(owned+' '+part+' use').evaluate(use=>{
    const target=use.ownerDocument.querySelector(use.getAttribute('href'));
    return target?.localName==='symbol'&&use.getBBox().width>0;
   }),part);
  }
  assert.equal(await q(owned+' .eq-bleed').count(),1);
  await q('#mineOnly').uncheck();
  assert.equal(await q('#pool .eq-print[data-edition=original]').count(),0);
  assert.equal(await q('#pool .eq-support:not([data-style=common_frame])').count(),0);
  assert.equal(await q('#pool [data-id="43"] .eq-print.eq-herbario[data-model=herbario][data-frame=legacy][data-style=common_frame]').count(),1);
  await q('#mineOnly').check();
  assert.equal(await q(owned).count(),1);
  await q('#area').selectOption('cerrado');
  assert.equal(await q('#pool [data-id="84"]').count(),0);
  assert.equal(await q('#pool [data-id="91"] .card-factors .coin').count(),1);
  assert.match(await q('#pool [data-id="91"]').innerText(),/Uma vaga por cópia/);
  assert.equal(await q('#pool button.card').count(),await q('#pool .eq-have').count());
  assert.equal(await q('#pool button.eq-read').count(),await q('#pool .eq-have').count());
  const selection=await q('#load').innerText();
  await q('#pool button[aria-label="Ampliar Hospital veterinário"]').tap();
  assert.match(await q('.eq-lens[open] .eq-effect').innerText(),/Uma vaga por cópia/);
  await q('.eq-lens button').tap();
  assert.equal(await q('#load').innerText(),selection);
  await q('#shortDeck').tap();
  assert.match(await q('#load').textContent(),/16 selecionadas/);
  await q('#begin').tap();
  assert.equal(await q('#hand [data-id]').count(),5);
  await q('#setup').tap();await q('#mineOnly').uncheck();await q('#cancel').tap();
  await q('#demoHospital').tap();
  await q('#discardGame').tap();
  await q('#lockHand').tap();
  assert.equal(await q('#hand [data-id="43"] .eq-print.eq-herbario[data-model=herbario][data-frame=legacy][data-style=common_frame]').count(),1);
  for(const [j,id] of [43,91,78,43,68,93].entries()){
   await q('#hand [data-id="'+id+'"]').tap();
   assert.equal(await q('#special .eq-effect').innerText(),await q('#hand [data-id="'+id+'"] .eq-effect').innerText());
   if(j===3)assert.equal(await q('#special .eq-cost b').textContent(),'1');
   if(j===2)await q('[data-reinforce="20"][data-axis="2"]').tap();
   if(j===3)assert.match(await q('#special').textContent(),/De 2 por 1 até R4/);
   assert.ok(await q('html').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'largura da mesa na rodada '+(j+1));
   await q('#confirm').tap();
  }
  await q('#restart').waitFor();
  const href=await q('#saveLog').getAttribute('href');
  const saved=JSON.parse(decodeURIComponent(href.split(',')[1]));
  assert.equal(saved.version,'0.9.1');
  assert.deepEqual(saved.result.seals,[5,4]);
  await full.tap();
  await page.locator('.eq-tools').getByRole('button',{name:'Sair',exact:true}).tap();
  await page.locator('main[data-view=hoje]').waitFor();
  for(const query of ['?modo=equilibrio','?modo=caderno&treino=pantanal']){
   await page.goto(origin+'/'+query);
   await q('#demoHospital').waitFor();
   assert.equal(await page.evaluate(()=>calls.some(([name])=>name==='app_field_notebook_room'||name==='app_field_duel')),false);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('Equilíbrio • menu, toque, reforço, alta, resultado, saída e atalhos OK');
 }finally{await page.close()}
};
if(require.main===module){
 (async()=>{
  const browser=await require('playwright').chromium.launch({headless:true});
  try{await module.exports(browser);await require('./test-equilibrio-frentes-browser.cjs')(browser)}finally{await browser.close()}
 })().catch(error=>{console.error(error);process.exitCode=1});
}
