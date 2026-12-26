const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function session(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 if(localStorage.getItem('langQA'))window.fixture.lang='en';
 api.auth.getSession=async()=>({data:{session:{user:{id:'fixture'},access_token:'test'}}});
 const wallet={owned:{},wear:{},prices:{},progress:{},insects:[],biomes:{},showShop:false};
 const qa=window.qa={writes:[],tier:5,late:true,fail:false};
 api.rpc=async(n,a={})=>{
  if(n==='app_field_rewards'){
   if(['equip','remove','buy'].includes(a.p_action)){
    const k=a.p_item,slot=FieldRewards.entries[k].slot;
    qa.writes.push(a);
    if(!wallet.owned[k]||a.p_action==='buy')return {error:true};
    if(a.p_action==='equip')wallet.wear[slot]=k;else delete wallet.wear[slot]
   }
   return {data:structuredClone(wallet)}
  }
  if(n!=='app_guardians_2027')return rpc(n,a);
  if(a.p_player!=='fixture'||qa.fail)return {error:true};
  const {tier,late}=qa,clock=late?'2027-12-30T23:59:00Z':'2027-01-02T10:30:00Z';
  const awards={};
  for(let i=1;i<=tier;i++){awards['g27title'+i]=1;awards['g27pin'+i]=1}
  if(tier)awards.g27frame=tier;
  if(late)Object.assign(awards,{g27cup1:1,g27cup2:1});
  Object.assign(wallet.owned,awards);
  const start=late?'2027-01-12T03:00:00Z':'2026-12-22T18:29:00Z',end=late?'2027-01-26T03:00:00Z':'2027-01-05T18:29:00Z';
  const cycles=Object.keys(EmaeCycles.events).map((code,i)=>({code,start,end,phase:late?5:1,season:i<6?1:2,mine:late?(i===1?19:20):i===0?3:0,goal:500,points:late?501:10}));
  const dates=Object.keys(EmaeDateThemes).map((code,i)=>({code,date:'2027-01-01',start:'2027-01-06T03:00:00Z',end:'2027-01-09T03:00:00Z',stamp:late,gold:late&&i%2===1,solved:late?3:0}));
  return {data:{clock,tier,total:late?41:1,s1:late?6:1,s2:late?6:0,stamps:late?29:0,played:late?12:1,points:late?239:3,awards,cycles,dates,
    recap:late?{species:37,achievements:6,clues:87,backs:29,gold:14,final:false}:null}}
 }
}
(async()=>{
 const b=await chromium.launch();
 try{
  const page=await b.newPage({viewport:{width:390,height:850},reducedMotion:'reduce',hasTouch:true});
  const errors=[],writes=[],q=s=>page.locator(s),tap=s=>q(s).first().click(),esc=()=>page.keyboard.press('Escape');
  page.setDefaultTimeout(6500);page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('console',m=>{if(m.text().includes('attribute d:'))errors.push(m.text())});
  await routeApp(page,writes,session);await page.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
  const awards=async()=>{await tap('.ea-tabs [data-group=mais]');await tap('.ea-hub [data-to=conquistas]');await q('.gg-entry[data-from=hub]').waitFor()};
  await page.goto(origin);await q('.today-activity').first().waitFor();
  assert.equal(await q('.gg-entry,.wl-record,.discovery-diary-hub').count(),0);
  for(const width of [390,850,851,1024,1366,1920]){
   await page.setViewportSize({width,height:860});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForFunction(()=>document.querySelector('.wl-book').dataset.handheld===String(innerWidth<=850));
   assert(await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const hero=rect('.nh-recent'),quick=rect('.today-activities-panel'),entry=rect('.today-news');
    const desktop=document.querySelector('.wl-book').dataset.handheld==='false';
    return (desktop?hero.top<quick.bottom&&quick.top<hero.bottom&&quick.left>=hero.right:quick.top>=hero.bottom-1)
      &&entry.top>=Math.max(hero.bottom,quick.bottom)-1;
   }),'home layout with tasks at '+width);
  }
  await page.setViewportSize({width:390,height:850});await awards();await tap('.gg-entry');await q('.gg-book').waitFor();
  const shot=async n=>{if(process.env.WL_ARTIFACTS)await q('dialog:has(.gg-book)').screenshot({path:path.join(process.env.WL_ARTIFACTS,n+'.png')})};
  const fit=async width=>{
   await page.setViewportSize({width,height:870});await page.waitForTimeout(45);
   const bad=await page.evaluate(()=>[...document.querySelectorAll('.gg-book,.gg-book button,.gg-lead,.gg-entry,.gg-book section,.gg-stats,.gg-level')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
   assert.deepEqual(bad,[],width+' '+JSON.stringify(bad))
  };
  const tab=i=>tap('[data-gtab="'+i+'"]');
  await shot('growth');assert.equal(await q('.gg-stages button').count(),5);
  for(let i=0;i<5;i++){
   await q('.gg-stages button').nth(i).click();assert.equal(await q('.gg-preview svg').getAttribute('data-growth'),String(i+1))
  }
  assert.deepEqual(await page.evaluate(()=>qa.writes),[]);
  for(let i=0;i<5;i++){
   await tab(i);
   for(let width of [1366,1024,850,720,560,390,350,320])await fit(width);
   await fit(390);await shot('section'+i);
   if(i===1){assert.equal(await q('.gg-list button').count(),41);await tap('[data-edition-key=brejo]');await q('.gg-back').first().waitFor();await fit(320)}
   if(i===2)assert.equal(await q('.gg-cup').count(),2);
   if(i===3){assert.equal(await q('.gg-biomes button').count(),11);assert.match(await q('.gg-pending').innerText(),/19 \/ 20/);await q('.gg-biomes button').last().click();assert.match(await q('.gg-land').innerText(),/coxilhas/)}
   if(i===4)assert.equal(await q('.gg-stats div').count(),9)
  }
  await tab(0);await tap('[data-equip=g27frame]');await q('[data-equip=g27frame][aria-pressed=true]').waitFor();
  await tap('[data-equip=g27title5]');await q('[data-equip=g27title5][aria-pressed=true]').waitFor();
  await tab(2);await tap('[data-equip=g27cup2]');await q('[data-equip=g27cup2][aria-pressed=true]').waitFor();
  assert.equal(await page.evaluate(()=>qa.writes.length),3);
  await esc();await page.evaluate(()=>{qa.late=false;qa.tier=0;document.documentElement.dataset.theme='dark'});
  await tap('.gg-entry');await q('.gg-lead').getByText(/Primeiros passos/).waitFor();assert.equal(await q('[data-equip]').count(),0);
  await tab(1);assert.equal(await q('.gg-seal[data-surprise=stamp]').count(),29);
  await tap('[data-edition-key=aurora]');
  assert.equal(await q('.gg-list :is(.gg-back,[data-emblem],[aria-description])').count(),0);
  await tab(0);
  await fit(320);await shot('dark');await tab(4);assert.match(await q('.gg-cover').innerText(),/dezembro/);
  await page.evaluate(()=>qa.fail=true);await tap('.gg-book .gg-actions:last-child button');await q('.gg-book [role=alert]').waitFor();
  await page.evaluate(()=>qa.fail=false);await tap('.gg-book [role=alert] button');await esc();
  await page.evaluate(()=>localStorage.setItem('langQA','en'));await page.reload();await awards();await tap('.gg-entry');await q('.gg-book').waitFor();
  assert.match(await q('.gg-lead').innerText(),/Ambassador/);await fit(320);
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('PASS · PT/EN, 41 records, 5 frame stages, 12 landscapes, 2 trophies, recap, 3 equip actions, private previews, 8 widths, retry')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
