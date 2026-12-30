// Node 24 + Playwright. Mesmas rotas locais usadas na regressão do Início.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const widths=[320,360,390,432,768,1024,1366];
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const out=process.env.WL_ARTIFACTS,baseline=process.env.RA01_BASE==='1';
const integrated=fs.readFileSync(path.join(root,'emae/entrada.js'),'utf8').includes('id="demo-note"');
const errors=[],writes=[];
function scenarios(){
 const api=window.supabase.createClient(),rpc=api.rpc,from=api.from;
 const {lang,mode}=window.scenario;
 const active=mode==='active',empty=mode==='new',fail=mode==='offline',closed=mode==='closed';
 Object.assign(fixture,{lang,active,empty});
 if(empty){
  const user={id:'00000000-0000-4000-8000-000000000001'};
  api.auth.getSession=async()=>({data:{session:{user,access_token:'fixture'}}});
  api.auth.getUser=async()=>({data:{user}});
 }
 if(mode==='public'){
  api.auth.getSession=async()=>({data:{session:null}});
  return;
 }
 api.from=table=>{
  const q=from(table),then=q.then;
  if(table==='v_card_full')q.then=(ok,no)=>then(result=>{
   if(fail&&!window.recovered)return ok({error:true});
   const photos=[['zorrilho','Zorrilho','Molina’s hog-nosed skunk'],['jaguarundi','Jaguarundi','Jaguarundi'],['rabo-branco','Rabo-branco-de-garganta-rajada','Scale-throated hermit']];
   return ok({...result,data:result.data.map((c,i)=>({...c,image_url:'brand/naturalismo/'+photos[i][0]+'.webp',
    common_name:photos[i][1],english:photos[i][2],serial_number:i+21,
    scientific_name:['Conepatus chinga','Herpailurus yagouaroundi','Phaethornis eurynome'][i],
    family:['Mephitidae','Felidae','Trochilidae'][i],photographer:i===2?'Alan da Costa':'Felipe Peters'}))});
  },no);
  return q;
 };
 const clock='2027-09-09T13:00:00Z',start='2027-09-08T03:00:00Z',end='2027-09-11T03:00:00Z';
 api.rpc=async(name,args)=>{
  if(empty&&name==='app_alpha_status')return {data:{claimed:localStorage.emaePostArrival==='yes'}};
  if(name==='app_field_rewards')return {data:{currency:'petals',balance:500,wear:{},owned:{},progress:{},prices:{}}};
  if(name==='app_achievements_to_claim')return {data:empty?0:2};
  if(name==='app_missions_status'&&empty)return {data:[]};
  if(name==='app_shop_offer'){
   if(fail){await new Promise(done=>window.releaseStock=done);return {error:true}}
   return {data:{stock:{daily:closed?0:active?0:2,bonus:active?2:0,days:0,clock,reset:end}}};
  }
  if(name==='app_checkin_status'&&fail||name==='app_field_calendar'&&fail)return {error:true};
  if(name==='app_nature_cycle'){
   if(!active&&!closed)return {error:true};
   const stop=closed?'2027-09-09T03:00:00Z':end;
   return {data:{clock,calendar:[{code:'aguas',start,end:stop,closed}],edition:'aguas',active:closed?null:'aguas',
    goal:500,points:261,phase:3,mine:15,today:{},started:start,ends:stop,ended:closed,participants:20}};
  }
  if(name==='app_field_dates'&&active)return {data:{clock,next:'2027-09-09T14:00:00Z',items:[
   {code:'vet',date:'2027-09-09',phase:'live',posted:start,start,end,goal:6,points:3}]}};
  return rpc(name,args);
 };
}
async function open(browser,lang,theme,mode,edition='fechado'){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,colorScheme:theme,
  reducedMotion:theme==='light'?'reduce':'no-preference',serviceWorkers:'block'});
 page.setDefaultTimeout(7500);
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(v=>window.scenario=v,{lang,mode});
 await routeApp(page,writes,scenarios,html.replace(/data-alfa="[^"]+"/,'data-alfa="'+edition+'"'));
 await page.goto(origin);
 return page;
}
async function fit(p,width,scope,name){
 await p.setViewportSize({width,height:width===320?680:width>768?900:844});
 await p.evaluate(()=>document.fonts.ready.then(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))));
 const overflow=await p.locator(scope).evaluateAll(nodes=>nodes.filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth-el.clientWidth]));
 assert.deepEqual(overflow,[],name+' / '+width+' '+JSON.stringify(overflow));
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 if(out&&[390,1366].includes(width)){
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.screenshot({path:path.join(out,name+'-'+width+'.png'),animations:'disabled'});
 }
}
async function home(browser,lang,theme,mode){
 const p=await open(browser,lang,theme,mode),q=s=>p.locator(s);
 const key=[mode,lang,theme].join('-');
 console.log(key);
 if(mode==='new'){
  await q('[data-arrival-stage="1"]').waitFor();
  assert.equal(await q('.nh-lead').count(),0);
  for(const w of widths)await fit(p,w,'[data-arrival-stage]','arrival-'+lang+'-'+theme);
  // Outro estado da conta fictícia, após o ingresso e ainda sem cartas.
  await p.evaluate(()=>{localStorage.emaePostArrival='yes';localStorage['emae_first_packs_00000000-0000-4000-8000-000000000001']='done';localStorage['wl_app_welcome_v1_00000000-0000-4000-8000-000000000001']='seen'});
  await p.reload();
 }else{
  await q('.wl-welcome-dialog').waitFor();
  await p.keyboard.press('Escape');
  await q('.wl-welcome-dialog').waitFor({state:'hidden'});
 }
 await q('.ea-hello').waitFor();
 if(mode==='offline'){
  await p.waitForFunction(()=>!!window.releaseStock);
  await q('.nh-retry').waitFor();
  if(!baseline)assert.match(await q('.nh-stock').innerText(),/Consultando|Checking/);
  await p.evaluate(()=>releaseStock());
 }
 await q('.today-activity').first().waitFor();
 if(mode==='active'){
  await q('.nh-resume').waitFor();
  await q('.nh-goal progress').waitFor();
  await q('.today-dashboard > .dt-banner').waitFor();
  if(!baseline)assert.ok(await q('.nh-live canvas').evaluate(el=>el.getContext('2d').getImageData(5,5,1,1).data[3]>0));
 }
 if(mode==='new'){
  await q('.nh-empty-packs').waitFor();
  assert.equal(await q('.overlay:visible').count(),0);
 }
 if(!baseline){
  assert.equal(await q('.nh-go').count(),mode==='offline'?0:1);
  if(mode!=='active')await q('.nh-quiet').waitFor();
  if(mode==='offline')assert.equal(await q('.nh-pending [aria-haspopup]').count(),0);
  if(mode==='closed'){
   assert.match(await q('.nh-packs').innerText(),/meia-noite|midnight/);
   assert.equal(await q('.nh-go').innerText(),lang==='pt'?'Ver pacotes':'See packs');
   assert.equal(await q('.nh-price').count(),0);
  }
 }
 await q('html[data-theme='+theme+']').waitFor();
 await q('.ea-tabs [data-group=hoje]').getByText(lang==='pt'?'Início':'Home',{exact:true}).waitFor();
 if(!['new','offline'].includes(mode))await q('.nh-card').first().waitFor();
 for(const w of widths){
  await fit(p,w,'.nh-lead,.nh-actions,.nh-stock,.nh-pending,.nh-goal,.nh-cycle,.nh-intro,.nh-caption,.nh-recent,.nh-row,.nh-packs,.today-activities-panel,.ea-player,.ea-tabs',key);
  assert.deepEqual(await q('.ea-tabs button:visible').evaluateAll(a=>a.map(x=>x.dataset.group)),['hoje','colecao','jogar','loja','mais']);
  if(!baseline){
   const small=await q('.nh-lead button,.nh-recent button,.nh-resume').evaluateAll(a=>a.filter(x=>x.getBoundingClientRect().height<43.9).map(x=>x.className));
   assert.deepEqual(small,[]);
  }
 }
 if(mode==='offline'&&!baseline){
  await p.evaluate(()=>window.recovered=true);await q('.nh-retry').tap();await q('.nh-card').first().waitFor();
  await q('.fc-trigger').tap();await q('dialog[open]').first().waitFor();await p.keyboard.press('Escape');
 }
 if(mode==='regular'){
  if(integrated){
   const daily=q('.nh-pending button').first();
   await daily.focus();await p.keyboard.press('Enter');
   await q('.today-activity[data-mission=quiz] button:focus').waitFor();
   assert.equal(await p.evaluate(()=>calls.filter(([n])=>n==='app_claim_mission_receipt').length),0);
   await p.keyboard.press('Enter');await q('.ea-receipt').first().waitFor();
   assert.equal(await p.evaluate(()=>calls.filter(([n])=>n==='app_claim_mission_receipt').length),1);
   await q('.nh-pending button').first().tap();await q('main[data-view=conquistas]').waitFor();
   await q('.ea-tabs [data-group=hoje]').tap();await q('.nh-card').first().waitFor();
  }
  if(!baseline){
   await q('.nh-card').first().focus();await p.keyboard.press('Enter');await q('.modal .ea-author').waitFor();
   await p.keyboard.press('Escape');await q('.nh-card:focus').waitFor();
  }
  await q('.ea-tabs [data-group=mais]').tap();await q('.ea-hub-mais').waitFor();
  if(integrated)assert.deepEqual(await q('.ea-hub-mais .ea-link-group').first().locator('[data-to]').evaluateAll(a=>a.map(x=>x.dataset.to)),['profile','conquistas','calendar','instrucoes']);
  for(const w of widths)await fit(p,w,'.ea-hub-mais,.ea-link-group,.ea-destination,.ea-dest-copy','more-'+lang+'-'+theme);
 }
 await p.close();
}
async function demo(browser,lang,theme,edition){
 const p=await open(browser,lang,theme,'public',edition),q=s=>p.locator(s).first();
 await q('#final .play-now').waitFor();
 if(lang==='en'){await q('#menu').tap();await q('[data-act=en]:visible').tap()}
 await q('[data-act=pack]').tap();await q('[data-act=unseal]').tap();
 for(let i=0;i<4;i++)await q('#reader [data-act=later]').tap();
 const next=q('#reader #next');
 await q('#reader .play-now').waitFor();
 const closed=edition==='fechado'&&integrated;
 const label=closed?(lang==='pt'?'Já tenho convite':'I have an invite'):(lang==='pt'?'Jogar agora':'Play now');
 assert.equal(await next.textContent(),label);
 assert.equal(await q('#final .play-now').textContent(),label);
 if(closed)assert.match(await q('#demo-note').innerText(),/por convite|invitation only/);
 for(const w of widths)await fit(p,w,'#sample,#reader,.tools,#next,#last','demo-'+edition+'-'+lang+'-'+theme);
 await next.focus();await p.keyboard.press('Enter');
 await q('.auth input[type=email]').waitFor();
 await p.close();
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  for(const lang of ['pt','en'])for(const theme of ['light','dark']){
   for(const mode of ['regular','active','closed','offline','new'])await home(b,lang,theme,mode);
   for(const edition of ['fechado','aberto'])await demo(b,lang,theme,edition);
  }
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS',baseline?'base':integrated?'integração':'A3','28 ingresso + 140 Início + 28 Mais + 56 demonstração');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
