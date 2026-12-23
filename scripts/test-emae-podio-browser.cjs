const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function service(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const state=window.rankTest={visible:false};
 const w={owned:{'cy-aguas-t5':1,'cy-aguas-seal':1},wear:{},prices:{},progress:{},insects:[],biomes:{},showShop:false};
 api.rpc=async(n,a={})=>{
  if(n==='app_field_rewards'){
   if(a.p_action==='equip'&&w.owned[a.p_item])w.wear.stamp=a.p_item;
   return {data:structuredClone(w)}
  }
  if(n==='app_nature_cycle'){
   const start='2026-12-22T18:29:00Z',end='2027-01-05T18:29:00Z';
   return {data:{edition:'aguas',started:start,ends:end,clock:'2026-12-28T16:00:00Z',calendar:[{code:'aguas',start,end,closed:false}],
    active:'aguas',goal:500,phase:3,points:359,participants:10,projection:675,mine:84,today:{}}}
  }
  if(n==='app_cycle_board'){
   if(!a.p_player||a.p_code!=='aguas')return {error:true};
   if(a.p_visible!=null)state.visible=a.p_visible;
   return {data:{edition:'aguas',mine:84,place:3,total:10,qualified:10,slots:3,next:{place:1,gap:8},canShare:true,visible:state.visible,
    rows:[{place:1,points:92,prize:1},{place:1,points:92,prize:1,name:'NaturalistadoPantanal',avatar:'av1'},{place:3,points:84,prize:3,me:true}]}}
  }
  return rpc(n,a)
 }
}
(async()=>{
 const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1240,height:850},reducedMotion:'reduce'});
 try{
  const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
  const q=s=>page.locator(s),tap=s=>q(s).first().click(),tab=i=>tap('[data-cp-tab="'+i+'"]');
  await routeApp(page,writes,service);await page.goto(origin);
  await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');await tap('.cy-banner');
  await tab(1);await q('.cp-score').waitFor();assert.match(await q('.cp-score').innerText(),/8 pts/);
  await tap('[data-cp-share]');await q('[data-cp-share][aria-pressed=true]').waitFor();
  for(let width of [1240,320]){
   await page.setViewportSize({width,height:850});await tab(1);await q('.cp-player').first().waitFor();
   assert.equal(await q('.cp-player').count(),3);
   await tab(2);await tap('[data-rank="1"]');await q('.cp-back img').evaluate(e=>e.decode());
   for(const i of [1,2,3,4,5]){
    await tap('[data-rank="'+i+'"]');assert.equal(await q('.cp-item svg').count(),2);
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.cy-book,.cp-body,.cp-items,.cp-jewel,.cp-tabs button')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className)),[])
   }
  }
  await tap('[data-cp-equip="cy-aguas-seal"]');await q('[data-cp-equip="cy-aguas-seal"][aria-pressed=true]').waitFor();
  await tab(3);await q('.cp-history').waitFor();assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('PASS: Pantanal, desktop/mobile, privacy, prizes, equip, back and history')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
