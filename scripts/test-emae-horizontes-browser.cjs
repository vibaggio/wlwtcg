// Real profile, station, passport and journal. Synthetic accounts, no external writes.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function fixture(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 if(localStorage.getItem('langQA'))window.fixture.lang='en';
 const goals=[5,10,20,35,50];
 const plants=Object.fromEntries(['ipe','araucaria','vitoria','bromelia','buriti','mandacaru','quaresmeira'].map(id=>[id,{goals,value:21,stage:3}]));
 const station={plant:'ipe',plants,night:false,level:55,stage:3,photos:3,books:2,mast:1,habitat:'pantanal'};
 const pages={};
 for(const [i,id] of ['amazonia','caatinga','cerrado','mata','pampa','pantanal'].entries()){
  const total=[24,22,39,32,20,34][i];
  pages[id]={total,target:Math.min(25,Math.ceil(total*.9)),stage:i+1,species:i===5?total:Math.min(total,6+i*6),
   photos:[0,3,10,12,14,17][i],trails:i?1:0,quiz:i*4,eco:i*2,missing:[],seek:['Macaco-prego-de-papo-amarelo','Gavião-de-cauda-curta']}
 }
 const report={pages,home:null,highlights:[],memories:{species10:{},photo:{day:'2026-12-20'},card:{day:'2026-12-02'},win:{},guardian:{},legend:{}}};
 const state=window.hzTest={report,saves:[],fail:false};
 api.rpc=async(n,a={})=>{
  if(n==='app_public_profile')return {data:{ok:true,username:a.p_username,is_me:true,showcase:[],account_level:55,cards_public:false}};
  if(n==='app_field_station')return {data:structuredClone(station)};
  if(n!=='app_field_horizons')return rpc(n,a);
  if(state.fail)return {error:true};
  if(a.p_username)return {data:{home:report.home,highlights:report.highlights}};
  if(a.p_home!=null||a.p_highlights){
   state.saves.push(a);await new Promise(r=>setTimeout(r,75));
   if(a.p_home!=null)report.home=a.p_home||null;
   if(a.p_highlights)report.highlights=a.p_highlights.slice()
  }
  return {data:structuredClone(report)}
 }
}
(async()=>{
 const b=await chromium.launch();
 try{
  const page=await b.newPage({viewport:{width:1366,height:920},hasTouch:true,reducedMotion:'reduce'});
  const writes=[],errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await routeApp(page,writes,fixture);page.setDefaultTimeout(6000);
  const q=s=>page.locator(s),tap=s=>q(s).first().click(),esc=()=>page.keyboard.press('Escape');
  const snap=async id=>{if(process.env.WL_ARTIFACTS)await q('dialog:has(.hz-book)').screenshot({path:path.join(process.env.WL_ARTIFACTS,id+'.png')})};
  async function fit(width){
   await page.setViewportSize({width,height:885});await page.waitForTimeout(55);
   const bad=await page.evaluate(()=>[...document.querySelectorAll('.hz-cover,.hz-book,.hz-switch,.hz-post,.hz-caption,.hz-meter,.hz-root button,.hz-book button,.hz-public,.hz-journal,.rz-land')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.clientWidth,el.scrollWidth]));
   assert.deepEqual(bad,[],width+' '+JSON.stringify(bad))
  }
  async function launch(){
   await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();await tap('.ea-player .fs-avatar');
   await q('.hz-cover').waitFor();await page.evaluate(()=>document.fonts.ready);
   await tap('.hz-choices button');await q('.hz-grid').waitFor()
  }
  await launch();assert.equal(await q('.hz-place').count(),6);assert.equal(await q('.hz-stamps>span').count(),36);
  for(const w of [1366,1024,850,720,510,390,350,320]){await fit(w);if(w===1366||w===390)await snap('passport'+w)}
  const art=new Set();
  for(let id of ['amazonia','mata','caatinga','pampa','cerrado','pantanal']){
   await tap('[data-region='+id+']');assert.equal(await q('.hz-goals li').count(),6);
   await fit(320);assert.equal(await q('.hz-book .hz-primary').count(),id==='pantanal'?1:0);
   for(let i=0;i<2;i++){
    art.add(await q('.hz-picture canvas').evaluate(c=>c.toDataURL()));
    await q('.hz-col>.hz-line button').last().click()
   }
   if(id==='caatinga')await snap('detail');
   await tap('.hz-back')
  }
  assert.equal(art.size,12);assert.equal(await page.evaluate(()=>hzTest.saves.length),0);
  await fit(1200);await tap('[data-region=pantanal]');
  await q('.hz-book .hz-primary').evaluate(e=>{e.click();e.click()});await q('.hz-msg').getByText(/ativada/).waitFor();
  await esc();await page.getByText('Porto dos tuiuiús',{exact:true}).waitFor();
  await q('.hz-choices button').last().click();
  for(let key of ['photo','legend','species10'])await tap('[data-memory='+key+']');
  assert.equal(await q('.hz-post[aria-pressed=true]').count(),3);
  assert.equal(await q('[data-memory=win]').isDisabled(),true);
  for(let w of [1250,768,480,390,320]){await fit(w);if(w===1250||w===390)await snap('journal'+w)}
  await tap('.hz-save .hz-primary');await q('.hz-msg').getByText(/publicadas/).waitFor();
  assert.deepEqual(await page.evaluate(()=>hzTest.saves),[{p_home:'pantanal'},{p_highlights:['photo','legend','species10']}]);
  await esc();await page.getByRole('button',{name:'Ver perfil público'}).click();await q('.hz-public').waitFor();
  assert.equal(await q('.hz-public .hz-post').count(),3);
  assert.doesNotMatch(await q('.hz-public').innerText(),/2026|Primeira vitória/);await fit(320);await esc();
  await tap('.hz-choices button');await tap('[data-region=pantanal]');await tap('.hz-book .hz-primary');
  await q('.hz-msg').getByText(/restaurada/).waitFor();await esc();
  await tap('.rz-head button');await q('.rz-editor .rz-sites').waitFor();await esc();
  await page.evaluate(()=>hzTest.fail=true);await tap('.hz-choices button');await q('.hz-book [role=alert]').waitFor();
  await page.evaluate(()=>hzTest.fail=false);await tap('.hz-book .hz-msg button');await q('.hz-grid').waitFor();
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();localStorage.setItem('langQA','en')});
  await fit(1366);await launch();await q('.hz-switch').getByText('Journey memories').click();await fit(320);
  assert.equal(await q('.hz-book .hz-post').count(),14);
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('PASS · 6 biomes, 36 stamps, 12 panoramas, 14 memories, 8 widths, PT/EN, privacy, locked previews, double click, recovery and station restore')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
