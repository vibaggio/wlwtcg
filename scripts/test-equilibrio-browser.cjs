// A página, a conta e todos os pedidos são simulados por routeApp.
const assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
module.exports=async function testEquilibrio(browser){
 const page=await browser.newPage({viewport:{width:1366,height:870},hasTouch:true,reducedMotion:'reduce'});
 const writes=[],errors=[];
 page.setDefaultTimeout(8000);
 page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
 try{
  await routeApp(page,writes);
  await page.goto(origin);
  await page.locator('.wl-welcome-dialog').waitFor();
  await page.keyboard.press('Escape');
  const group=page.locator('.atlas-list [data-group=jogar]');
  if(await group.getAttribute('aria-expanded')!=='true')await group.click();
  await page.locator('#atlas-jogar').getByRole('button',{name:/^Equilíbrio/}).click();
  const board=page.frameLocator('.ea-equilibrio iframe[title="Equilíbrio"]');
  const q=selector=>board.locator(selector);
  await q('#demoHospital').waitFor();
  await page.locator('.ea-equilibrio [role=status]').waitFor({state:'detached'});
  const full=page.locator('.eq-tools [aria-pressed]');
  await full.click();
  await page.setViewportSize({width:390,height:844});
  assert.equal(await full.getAttribute('aria-pressed'),'true');
  await q('#setup').tap();
  await q('#area').selectOption('cerrado');
  await q('#shortDeck').tap();
  assert.match(await q('#load').textContent(),/16 selecionadas/);
  await q('#cancel').tap();
  await q('#demoHospital').tap();
  await q('#lockHand').tap();
  for(const [j,id] of [43,91,78,43,68,93].entries()){
   await q('#hand [data-id="'+id+'"]').tap();
   if(j===2)await q('[data-reinforce="20"][data-axis="2"]').tap();
   if(j===3)assert.match(await q('#special').textContent(),/De 2 por 1 até R4/);
   assert.ok(await q('html').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'largura da mesa na rodada '+(j+1));
   await q('#confirm').tap();
  }
  await q('#restart').waitFor();
  const href=await q('#saveLog').getAttribute('href');
  const saved=JSON.parse(decodeURIComponent(href.split(',')[1]));
  assert.equal(saved.version,'0.9');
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
  try{await module.exports(browser)}finally{await browser.close()}
 })().catch(error=>{console.error(error);process.exitCode=1});
}
