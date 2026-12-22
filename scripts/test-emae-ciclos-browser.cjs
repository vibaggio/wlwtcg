// Isolated clock and RPC fixtures, no external requests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function service(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const base=Date.UTC(2026,11,22,18),at=i=>new Date(base+i*14*86400000).toISOString();
 const cal=['aguas','chuvas','igapo','neblina','veredas','voos'].map((code,i)=>({code,start:at(i),end:at(i+1),closed:false}));
 const qa=window.cycleTest={edition:0,won:false,changes:[],fail:false,featured:null};
 if(localStorage.getItem('cycleLang'))window.fixture.lang='en';
 api.rpc=async(n,a={})=>{
  if(n==='app_public_profile')return {data:{ok:true,is_me:true,username:a.p_username,account_level:10,cards_public:false,showcase:[]}};
  if(n!=='app_nature_cycle')return rpc(n,a);
  if(qa.fail)return {error:true};
  if(a.p_username)return {data:{featured:qa.featured}};
  if(a.p_show!=null){
    qa.changes.push(a);qa.featured=a.p_show?a.p_code:null;
    await new Promise(r=>setTimeout(r,60))
  }
  const i=a.p_code?cal.findIndex(c=>c.code===a.p_code):qa.edition;
  const upcoming=i>qa.edition,win=i===0&&qa.won;
  return {data:{edition:cal[i].code,clock:at(qa.edition),calendar:cal.map((c,j)=>({...c,closed:j<qa.edition})),active:cal[qa.edition].code,
    goal:upcoming?null:120,ended:i<qa.edition,upcoming,phase:win?5:upcoming?0:2,started:at(i),ends:at(i+1),points:win?121:upcoming?0:43,
    mine:upcoming?0:8,today:{quiz:1,trail:2,match:1},featured:qa.featured}}
 }
}
(async()=>{
 const b=await chromium.launch(),page=await b.newPage({viewport:{width:1366,height:960},hasTouch:true,reducedMotion:'reduce'});
 try{
  const errors=[],writes=[];page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await routeApp(page,writes,service);page.setDefaultTimeout(6000);
  const q=s=>page.locator(s),tap=s=>q(s).first().click(),esc=()=>page.keyboard.press('Escape');
  const snap=async name=>{if(process.env.WL_ARTIFACTS)await q('dialog:has(.cy-book)').screenshot({path:path.join(process.env.WL_ARTIFACTS,name+'.png')})};
  async function fit(width){
    await page.setViewportSize({width,height:900});await page.waitForTimeout(65);
    const bad=await page.evaluate(()=>[...document.querySelectorAll('.cy-banner,.cy-book,.cy-calendar,.cy-hero,.cy-lanes,.cy-book button,.cy-post')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.clientWidth,el.scrollWidth]));
    assert.deepEqual(bad,[],width+' '+JSON.stringify(bad))
  }
  async function start(){
   await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();
   await tap('.cy-banner');await q('.cy-calendar').waitFor();await page.evaluate(()=>document.fonts.ready)
  }
  await start();assert.equal(await q('[data-event]').count(),6);
  for(let w of [1366,1024,850,720,560,390,350,320]){
    await fit(w);if(w===1366||w===390)await snap('cycles'+w)
  }
  const drawings=new Set();
  for(let id of ['aguas','chuvas','igapo','neblina','veredas','voos']){
   await tap('[data-event='+id+']');await q('[data-event='+id+'][aria-pressed=true]').waitFor();await fit(320);
   for(let i=0;i<5;i++){
    await q('.cy-steps button').nth(i).click();drawings.add(await q('.cy-hero canvas').evaluate(c=>c.toDataURL()))
   }
   assert.equal(await q('.cy-book .cy-action').count(),0)
  }
  assert.equal(drawings.size,30);
  assert.deepEqual(await page.evaluate(()=>cycleTest.changes),[]);
  await page.evaluate(()=>{cycleTest.edition=1;cycleTest.won=true});
  await tap('[data-event=aguas]');await q('.cy-action').waitFor();await fit(1000);
  await q('.cy-action').evaluate(e=>{e.click();e.click()});await q('.cy-book [role=status]').filter({hasText:/Paisagem/}).waitFor();
  assert.deepEqual(await page.evaluate(()=>cycleTest.changes),[{p_code:'aguas',p_show:true}]);
  await esc();await tap('.ea-player .fs-avatar');await page.getByRole('button',{name:'Ver perfil público'}).click();await q('.cy-post').waitFor();
  assert.doesNotMatch(await q('.cy-post').innerText(),/pontos/);await fit(320);await esc();
  await tap('.ea-tabs [data-group=mais]');await q('.ea-hub button').filter({hasText:/Conquistas/}).first().click();
  await tap('.cy-banner');await q('[data-event=chuvas][aria-pressed=true]').waitFor();await tap('[data-event=aguas]');await tap('.cy-action');
  await q('.cy-book [role=status]').filter({hasText:/retirada/}).waitFor();
  await page.evaluate(()=>cycleTest.fail=true);await tap('[data-event=voos]');await q('.cy-book [role=alert]').waitFor();
  await page.evaluate(()=>{cycleTest.fail=false;localStorage.clear();sessionStorage.clear();localStorage.setItem('cycleLang','en')});
  await fit(1366);await start();await fit(320);assert.match(await q('.cy-book').innerText(),/Community goal/);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);console.log('PASS 6 events, 30 private previews, 8 widths, PT/EN, Today, achievements, public display, archive, errors, double click')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
