// Node 24 + Playwright. routeApp serve os arquivos locais e bloqueia toda saída.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const sizes=[[320,568],[360,740],[390,844],[432,960],[768,1024],[1024,768],[1366,768]];
const out=process.env.WL_ARTIFACTS,base=process.env.RA03_BASE==='1';
const keys=['trilhas','quiz','jogar','caderno'];
const metrics=[];
function service(){
 const api=window.supabase.createClient(),rpc=api.rpc,from=api.from;
 const {lang,count,restricted}=JSON.parse(localStorage.getItem('qa-mode'));
 fixture.empty=count===0;
 fixture.lang=lang;
 window.audit=[];
 api.from=table=>{
  const q=from(table);
  if(table==='v_card_full')q.then=(ok,fail)=>Promise.resolve({data:landingGalleryCards.slice(0,count).map((c,i)=>({
   ...c,card_id:'c'+i,owner_id:'fixture',species_id:'s'+i,image_url:'brand/naturalismo/zorrilho.webp',
   serial_number:1,max_supply:350
  }))}).then(ok,fail);
  return q;
 };
 api.rpc=async(name,args={})=>{
  audit.push([name,args.p_action]);
  if(!navigator.onLine)return {error:{message:'Failed to fetch'},status:0};
  if(name==='app_my_summary')return {data:[{total_cards:count,distinct_species:count,total_species:55}]};
  if(name==='app_my_access')return {data:{show_ranked:true,allow_ranked:!restricted,show_purchases:false}};
  if(name==='quiz_duel'&&args.p_action==='state'&&args.p_code==='AB12CD34EF56')
   return {data:{code:args.p_code,game:1,round:2,mine:1,theirs:0,seconds:20,phase:'playing',
    question:'Qual é a ave?',options:[{id:1,text:'Tucano'},{id:2,text:'Quati'}]}};
  return rpc(name,args);
 };
}
async function visit(browser,{lang='pt',theme='light',count=0,restricted=false,missing=false}={}){
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,colorScheme:theme,reducedMotion:'reduce'});
 const errors=[],writes=[],downloads=[];
 p.setDefaultTimeout(6500);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('request',r=>{if(r.url().includes('campo-v11.json'))downloads.push(r.url())});
 await p.addInitScript(data=>{
  if(window.top!==window)return;
  localStorage.setItem('qa-mode',JSON.stringify(data));
  localStorage.setItem('wildlens.theme',data.theme);
  // Perfil já apresentado ao Alfa, ainda sem inventário. Não aciona o fluxo de resgate.
  localStorage.setItem('emae_first_packs_fixture','done');
 },{lang,theme,count,restricted});
 await routeApp(p,writes,service);
 if(missing)await p.route('**/emae/modos-ra03.js*',r=>r.abort());
 await p.goto(origin);
 await p.locator('.wl-welcome-dialog').waitFor();
 await p.keyboard.press('Escape');
 await p.waitForFunction(()=>!history.state?.emae?.sheet);
 const tab=p.locator('.ea-tabs [data-group=jogar]'),rows=p.locator('.ea-hub-jogar button');
 await tab.tap();await rows.last().waitFor();await p.evaluate(()=>document.fonts.ready);
 assert.deepEqual(await p.evaluate(()=>[fixture.lang,document.documentElement.dataset.theme]),[lang,theme]);
 assert.deepEqual(await rows.evaluateAll(bs=>bs.map(b=>b.dataset.to)),keys);
 assert.equal(await p.locator('iframe').count(),0);
 assert.equal(downloads.length,0);
 const close=async()=>{
  assert.deepEqual(await p.evaluate(()=>audit.filter(([m,a])=>/^(app_match_start|app_open_quiz_question|app_answer_quiz)$/.test(m)||m==='quiz_duel'&&a!=='state')),[]);
  await p.close();assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
 };
 return {p,tab,rows,close};
}
const stable=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function matrix(browser,lang,theme){
 const {p,rows,close}=await visit(browser,{lang,theme});
 const label=lang+'-'+theme;
 for(const scale of [100,150]){
  await p.evaluate(s=>document.documentElement.style.setProperty('font-size',s+'%','important'),scale);
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});await stable(p);
   const data=await rows.evaluateAll(bs=>bs.map(b=>{
    const {top,bottom,left,right,width,height}=b.getBoundingClientRect();
    const visible=[top+3,bottom-3].every(y=>b.contains(document.elementFromPoint((left+right)/2,y)));
    const fits=[b,...b.querySelectorAll('strong,small,.ea-dest-copy,.ea-mode-facts')].every(el=>
      el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1);
    const id=b.getAttribute('aria-describedby');
    return {top:Math.round(top),bottom:Math.round(bottom),visible,
      fits:fits&&left>=0&&right<=innerWidth&&width>=44&&height>=44,
      described:!!id&&id.split(' ').every(k=>document.getElementById(k)?.innerText)};
   }));
   const key=[label,scale,width,height].join(',');
   metrics.push(key+','+data.map(b=>[b.top,b.bottom,+b.visible].join(',')).join(','));
   if(out&&scale===100&&[320,390,1366].includes(width))
    await p.screenshot({path:path.join(out,label+'-'+width+'.jpg'),quality:91,animations:'disabled'});
   if(!base){
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&scrollY===0),true,key);
    assert.ok(data.every(b=>b.fits&&b.described),key+JSON.stringify(data));
    assert.ok(data[0].visible,key);
    if(scale===100)assert.ok(data.every(b=>b.visible),key+JSON.stringify(data));
    for(let i=0;i<keys.length;i++){
     if(data[i].visible)continue;
     await rows.nth(i).evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
     assert.ok(await rows.nth(i).evaluate(b=>{
      const r=b.getBoundingClientRect();
      return [r.top+3,r.bottom-3].every(y=>b.contains(document.elementFromPoint(r.x+r.width/2,y)));
     }),key+' '+keys[i]);
    }
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   }
  }
 }
 await close();
}
async function routes(browser){
 const {p,rows,tab,close}=await visit(browser);
 const q=s=>p.locator(s),back=q('main .ea-return');
 const frame=p.frameLocator('.ea-equilibrio iframe');
 const demo=frame.locator('#demoHospital');
 assert.match(await rows.nth(0).innerText(),/Sem cartas.*3 min/);
 assert.match(await rows.nth(1).innerText(),/5 perguntas.*Sem cartas/);
 assert.match(await rows.nth(2).innerText(),/Super Trunfo[\s\S]*5 cartas da coleção.*5 rodadas/);
 assert.match(await rows.nth(3).innerText(),/6 rodadas[\s\S]*Baralho pronto/);
 // Partindo de Voltar, percorra as opções em ordem e ative uma por vez.
 await p.evaluate(()=>document.documentElement.style.fontSize='150%');
 await back.focus();
 for(const [i,key] of keys.entries()){
  await p.keyboard.press('Tab');await stable(p);
  assert.ok(await rows.nth(i).evaluate(b=>b===document.activeElement&&getComputedStyle(b).outlineStyle!=='none'&&
   b.contains(document.elementFromPoint(b.getBoundingClientRect().left+b.clientWidth/2,b.getBoundingClientRect().top+b.clientHeight/2))),key);
  await p.keyboard.press(i%2?'Space':'Enter');
  await q('main[data-view="'+key+'"]').waitFor();
  await [q('.trails-start'),q('.quiz-daily button'),q('.wl-game-empty'),demo][i].waitFor();
  if(key==='trilhas'){
   assert.ok(await q('.trails-start').isEnabled());assert.equal(await q('.trails-player').count(),0);
  }
  if(key==='jogar')assert.equal(await q('.wl-begin:enabled').count(),0);
  if(key==='quiz')await p.goBack();
  else await back.press('Enter');
  await q('.ea-hub-jogar [data-to="'+key+'"]:focus').waitFor();
 }
 console.log('OK teclado, quatro destinos, foco e retorno');
 await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
 await p.setViewportSize({width:568,height:320});
 await rows.last().tap();await demo.tap();await frame.locator('#lockHand').tap();
 await frame.getByText('Rodada 1 de 6',{exact:false}).first().waitFor();
 const state=()=>frame.locator('body').evaluate(()=>JSON.stringify({
  g,seed,config,turnLog,historyLog,choice,draft,marked:[...marked],guided,incoming,started
 }));
 const before=await state();
 await p.setViewportSize({width:320,height:568});
 for(const key of ['Escape','Enter']){
  await tab.tap();await q('.eq-exit[open] [data-keep]:focus').waitFor();
  await p.keyboard.press(key);await q('.eq-exit[open]').waitFor({state:'hidden'});
  assert.equal(await state(),before);
 }
 await tab.tap();await q('[data-leave]').tap();await rows.first().waitFor();
 console.log('OK tutorial, rotação, duas retomadas e saída confirmada');
 await p.evaluate(()=>sessionStorage.setItem('wildlens.quiz.duel.fixture','AB12CD34EF56'));
 for(let i=0;i<2;i++){
  await rows.nth(1).tap();
  await p.getByText('Qual é a ave?',{exact:true}).waitFor();
  await p.getByText(/Rodada 3\/5/).waitFor();
  await back.tap();await rows.first().waitFor();
 }
 await p.context().setOffline(true);
 await q('.ea-tabs [data-group=hoje]').tap();await q('main[data-view=hoje]').waitFor();
 await tab.tap();await rows.last().waitFor();
 assert.equal(await p.evaluate(()=>navigator.onLine),false);
 await rows.nth(1).tap();await p.getByText(/Não foi possível conectar ao jogo/).waitFor();
 await p.context().setOffline(false);
 await back.tap();await rows.nth(1).tap();await p.getByText('Qual é a ave?',{exact:true}).waitFor();
 await close();
 console.log('OK duelo retomado, perda de rede após carga e reconexão');
 for(const count of [4,5]){
  const {p,rows,close}=await visit(browser,{count,restricted:true});
  await rows.nth(2).tap();
  if(count===4){
   await p.locator('.wl-game-empty').waitFor();assert.equal(await p.locator('.wl-begin:enabled').count(),0);
  }else{
   const choices=p.locator('.wl-candidate');
   await choices.first().waitFor();assert.equal(await choices.count(),5);
   for(const card of await choices.all())await card.tap();
   assert.ok(await p.locator('.wl-begin').isEnabled());
   await p.locator('[data-mode=ranked]').tap();
   await p.getByText(/autorização do responsável/).waitFor();
  }
  await close();
 }
 const english=await visit(browser,{lang:'en',count:5,theme:'dark'});
 await english.p.setViewportSize({width:1366,height:768});
 assert.match(await english.p.locator('.ea-mode-note').innerText(),/Portuguese/);
 for(const [i,key] of keys.entries()){
  await english.rows.nth(i).tap();
  await english.p.locator('main[data-view="'+key+'"]').waitFor();
  await english.p.locator('main .ea-return').tap();
  await english.rows.first().waitFor();
 }
 await english.close();
 const fallback=await visit(browser,{missing:true,lang:'en'});
 assert.equal(await fallback.p.locator('.ea-mode').count(),0);
 await fallback.rows.first().tap();await fallback.p.locator('.trails-start').waitFor();
 await fallback.close();
 console.log('OK 4/5 cartas, restrição e menu anterior sem módulo');
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 console.log(browser.version());
 try{
  if(out)fs.mkdirSync(out,{recursive:true});
  for(const lang of ['pt','en'])for(const theme of ['light','dark'])await matrix(browser,lang,theme);
  if(out)fs.writeFileSync(path.join(out,'medidas.csv'),['interface,texto,largura,altura,'+keys.map(k=>k+'_y,'+k+'_fim,'+k+'_visivel').join(','),...metrics].join('\n')+'\n');
  console.log('OK',metrics.length,'combinações');
  if(!base)await routes(browser);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
