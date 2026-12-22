// Real HTML and scripts, local account fixtures. No network or real users.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function service(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const paths={};
 for(const [i,key] of ['natural','photo','research','strategy','eco','curator','explore','press'].entries()){
  paths[key]={goals:[10,20,30,42,52],extra:[5,9,14,19,24],stage:[5,1,3,4,0,2,4,1][i],value:26,second:14}
 }
 const pages=[['capivara','Capivara','Hydrochoerus hydrochaeris',7,'Caviidae'],['tapiti','Tapiti','Sylvilagus brasiliensis',3,'Leporidae'],
  ['cuica-marrom','Cuíca-marrom','Monodelphis dimidiata',7,'Didelphidae'],['anta','Anta','Tapirus terrestris',1,'Tapiridae'],
  ['macaco-prego-de-papo-amarelo','Macaco-prego-de-papo-amarelo','Sapajus cay',0,'Cebidae']].map(([slug,name,latin,marks,family],i)=>
   ({slug,name,latin,marks,family,field:i===1,image:!i,biomes:['Cerrado','Mata Atlântica','Pantanal'],routes:['forest','atlantic'],habitat:'forest'}));
 const data={paths,pages,rounds:[22,14,17]};
 const qa=window.qa={data,writes:[],fail:false};
 if(localStorage.getItem('language'))window.fixture.lang='en';
 api.rpc=async(name,args={})=>{
  if(name==='app_public_profile')return {data:{ok:true,username:args.p_username,is_me:true,account_level:20,cards_public:false,showcase:[]}};
  if(name!=='app_field_discoveries')return rpc(name,args);
  if(qa.fail)return {error:true};
  const {p_username:u,p_action:a,p_item:s,p_answers:ans}=args;
  if(u)return {data:{featured:data.featured,stage:data.stage,plate:data.plate,pages:pages.filter(p=>p.slug===data.plate)}};
  if(a){
   if(['quiz','eco'].includes(a)&&!ans)return {data:{task:a==='quiz'?{choices:['A','B','C','D'],families:['E','F','G','H']}:
    {choices:['Anta','Beija-flor-tesoura-verde','Jacaré-do-pantanal','Capivara','Catita','Cuíca-marrom'].map((v,i)=>['id'+i,v]),habitat:'forest'}}};
   qa.writes.push(args);
   if(a==='feature'){data.featured=s;data.stage=paths[s]?.stage}
   if(a==='plate')data.plate=s;
   if(a==='quiz')pages[1].marks=7;
   if(a==='eco'){if(ans.includes('id2'))return {data:{wait:30,passed:false}};pages.find(p=>p.slug===s).solved=true}
  }
  return {data:structuredClone(data)}
 }
}
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1366,height:890},hasTouch:true,reducedMotion:'reduce'}),writes=[],errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await routeApp(page,writes,service);
 page.setDefaultTimeout(6000);
 const q=s=>page.locator(s),tap=s=>q(s).first().click(),btn=s=>page.getByRole('button',{name:s,exact:true});
 const snap=async id=>{if(process.env.WL_ARTIFACTS)await q('dialog:has(.dc-book)').last().screenshot({path:path.join(process.env.WL_ARTIFACTS,id+'.png')})};
 async function fit(width){
  await page.setViewportSize({width,height:850});await page.waitForTimeout(70);
  const bad=await page.evaluate(()=>[...document.querySelectorAll('.dc-book,.dc-wrap,.dc-book button,.dc-cover,.dc-plate,.dc-record')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.clientWidth,e.scrollWidth]));
  assert.deepEqual(bad,[],width+' '+JSON.stringify(bad))
 }
 async function launch(){
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await tap('.ea-player .fs-avatar');await tap('.dc-cover button');await q('.dc-gallery').waitFor();await page.evaluate(()=>document.fonts.ready)
 }
 await launch();
 assert.equal(await q('.dc-tile').count(),8);
 for(let w of [1366,845,680,520,435,390,350,320]){await fit(w);if([1366,390].includes(w))await snap('gallery'+w)}
 await fit(1100);
 const art=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=124;c.height=82;const set=new Set();
  for(const el of document.querySelectorAll('.dc-tile'))for(let i=0;i<=5;i++){EmaeDiscoveryArt(c,el.dataset.track,i);set.add(c.toDataURL())}
  for(const animal of ['catita','cuica-marrom','cuica-lanosa','cuica-de-cauda-grossa','punare','rato-de-chao','rato-de-fava','rato-de-espinho','rato-do-mato']){EmaeDiscoveryArt(c,animal);set.add(c.toDataURL())}
  return set.size
 });
 assert.equal(art,57);
 await tap('[data-track=eco]');assert.equal(await q('.dc-flow [aria-pressed=false]').count(),5);
 await q('.dc-levels button').last().click();assert.equal(await page.evaluate(()=>qa.writes.length),0);
 await snap('preview');await tap('.dc-back');await tap('[data-track=natural]');await tap('.dc-flow .dc-primary');
 await q('.dc-msg').getByText(/salvo/).waitFor();await tap('[data-go=pages]');await btn('Falta um selo').click();
 assert.equal(await q('.dc-record').count(),1);await tap('[data-slug=tapiti]');await tap('.dc-flow .dc-primary');
 await btn('B').click();await btn('G').click();await btn('Conferir resposta').click();await q('.dc-plate').waitFor();
 await tap('.dc-back');await btn('Todos').click();await q('.dc-book input').fill('cuica');await tap('[data-slug=cuica-marrom]');
 await fit(320);await snap('illustration');await tap('.dc-back');await q('.dc-book input').fill('');
 await tap('[data-slug=capivara]');await q('.dc-plate img').waitFor();
 assert.match(await q('.dc-plate figcaption').innerText(),/©/);await fit(1050);await snap('plate');
 await tap('.dc-flow .dc-primary');await page.keyboard.press('Escape');await btn('Ver perfil público').click();
 await q('dialog .dc-cover button').click();await q('.dc-plate').waitFor();
 assert.equal(await q('.dc-tabs').count(),0);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
 await tap('.dc-cover button');await tap('[data-go=eco]');await tap('[data-slug=anta]');await tap('.dc-flow .dc-primary');
 await btn('Anta').click();await btn('Jacaré-do-pantanal').click();await btn('Conferir resposta').click();
 await q('.dc-msg').getByText(/30 s/).waitFor();await fit(320);await snap('challenge');await btn('Anta').click();await btn('Capivara').click();
 await btn('Conferir resposta').click();await q('.dc-msg').getByText(/concluído/).waitFor();
 await page.keyboard.press('Escape');await page.evaluate(()=>qa.fail=true);await tap('.dc-cover button');await q('.dc-book [role=alert]').waitFor();
 await page.evaluate(()=>qa.fail=false);await tap('.dc-msg button');await q('.dc-gallery').waitFor();
 await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();localStorage.setItem('language','en')});await fit(1366);await launch();await q('.dc-tabs').getByRole('button',{name:'Encounters',exact:true}).click();await fit(320);
 assert.equal(await q('.dc-record').count(),5);
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 console.log('PASS 8 tracks, 57 drawings, 8 widths, PT/EN, quiz, habitat, privacy, profile, retry')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
