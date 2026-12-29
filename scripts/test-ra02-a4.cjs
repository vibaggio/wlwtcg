// Node 24 + Playwright. A sessão é fictícia e routeApp bloqueia a rede externa.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const sizes=[[320,568],[360,740],[390,844],[432,960],[768,1024],[1024,768],[1366,768]];
const out=process.env.WL_ARTIFACTS,baseline=process.env.RA02_BASE==='1';
const metrics=[];
async function shot(p,name){
 if(!out)return;
 fs.mkdirSync(out,{recursive:true});
 await p.screenshot({path:path.join(out,name+'.jpg'),quality:90});
}
function service(){
 const client=window.supabase.createClient(),rpc=client.rpc;
 fixture.lang=localStorage.getItem('qa-lang')||'pt';
 window.statusCase='ok';
 window.trailLog=[];
 client.rpc=async(name,args={})=>{
  if(name==='app_timed_expedition'&&args.p_action==='status'){
   if(statusCase==='offline')throw Error('offline');
   if(statusCase==='slow')await new Promise(resolve=>{window.resumeStatus=resolve});
  }
  if(!name.startsWith('app_trilhas_'))return rpc(name,args);
  trailLog.push([name,args]);
  if(name==='app_trilhas_passaporte'){
   if(statusCase==='no-pass')return {error:true};
   return {data:{rows:Array.from({length:6},(_,i)=>({open:i===0,field:[],quiz:i?0:5,photos:i?[]:['ariranha']}))}};
  }
  if(name!=='app_trilhas_wallet'||args.p_action!=='status')return {error:{message:'restricted'}};
  if(statusCase==='restricted')return {error:{message:'restricted'}};
  const paid=['ariranha','moco','anta','lobo-guara','jaguatirica'];
  const prices=Object.fromEntries(['tripod','monopod','binoculars','capa','rec','tenda','macro','tele'].map(k=>[k,50]));
  return {data:{balance:145,owned:[],paid:statusCase==='cap'?paid:[],prices,canBuy:false,showShop:false}};
 };
}
async function visit(browser,lang='pt',theme='light'){
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,colorScheme:theme,reducedMotion:'reduce'});
 const errors=[],writes=[],downloads=[];
 p.setDefaultTimeout(8500);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('request',req=>{if(req.url().includes('campo-v11.json'))downloads.push(req.url())});
 await p.addInitScript(({lang,theme})=>{
  if(window.top===window){
   localStorage.setItem('qa-lang',lang);
   localStorage.setItem('wildlens.theme',theme);
  }
 },{lang,theme});
 await routeApp(p,writes,service);
 await p.goto(origin);
 await p.locator('.wl-welcome-dialog').waitFor();await p.keyboard.press('Escape');
 await p.locator('.ea-tabs [data-group=jogar]').tap();
 await p.locator('.ea-hub [data-to=trilhas]').tap();
 const start=p.locator('.trails-start'),frame=p.frameLocator('.trails-player iframe');
 await start.waitFor();
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),theme);
 assert.equal(await p.evaluate(()=>fixture.lang),lang);
 assert.match(await start.innerText(),lang==='pt'?/Trilhas|Base de Campo/:/Trilhas|Base Camp/);
 assert.equal(downloads.length,0);
 assert.deepEqual(await p.evaluate(()=>trailLog),[]);
 async function finish(){
  const changes=await p.evaluate(()=>trailLog.filter(([n,a])=>n==='app_trilhas_wallet'?a.p_action!=='status':
   n!=='app_trilhas_passaporte'||a.p_bio!=null||a.p_question!=null||a.p_option!=null));
  assert.equal(await p.evaluate(()=>calls.some(([n,a])=>n==='app_timed_expedition'&&a.p_action&&a.p_action!=='status')),false);
  await p.close();
  assert.deepEqual([writes,errors,changes],[[],[],[]]);
 }
 return {p,start,frame,downloads,finish};
}
async function measure(browser,lang,theme){
 const {p,start,downloads,finish}=await visit(browser,lang,theme);
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const row=await start.evaluate(b=>{
   const {top,bottom,left,right}=b.getBoundingClientRect();
   const clear=[left+9,right-9].every(x=>[top+9,bottom-9].every(y=>b.contains(document.elementFromPoint(x,y))));
   return {top:Math.round(top),bottom:Math.round(bottom),clear,scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth};
  });
  metrics.push({lang,theme,width,height,...row});
  if(!baseline)assert.ok(row.clear&&row.scroll===0&&row.overflow<=1&&row.bottom-row.top>=44,JSON.stringify(metrics.at(-1)));
  if([320,1366].includes(width)&&((theme==='light'&&lang==='pt')||(theme==='dark'&&lang==='en')))
   await shot(p,lang+'-'+theme+'-'+width);
 }
 assert.equal(downloads.length,0);
 await finish();
}
async function guide(browser,lang){
 const {p,start,downloads,finish}=await visit(browser,lang,'dark');
 const route=p.locator('.trails-routes'),summary=route.locator('summary');
 await summary.press('Enter');
 assert.ok(await route.evaluate(el=>el.open));
 const select=route.locator('select');
 assert.equal(await select.locator('option').count(),7);
 let trips=0;
 for(let i=0;i<7;i++){
  await select.selectOption(String(i));
  trips+=await route.locator('li').count();
  await route.locator('img').evaluate(async im=>{im.loading='eager';await im.decode()});
 }
 assert.equal(trips,12);
 await summary.press('Space');
 assert.equal(await route.evaluate(el=>el.open),false);
 await p.addStyleTag({content:'html{font-size:150%!important}'});
 const sections=p.locator('.trails-guide details');
 for(let i=0;i<await sections.count();i++){
  const item=sections.nth(i);
  await item.locator('summary').press('Enter');
  assert.ok(await item.evaluate(el=>el.open&&el.scrollWidth<=el.clientWidth+1),await item.locator('summary').textContent());
 }
 assert.match(await p.locator('.trails-guide').innerText(),/25/);
 assert.ok(await p.locator('.trails-intro').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await p.evaluate(()=>scrollTo(0,0));await start.scrollIntoViewIfNeeded();
 assert.ok(await start.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return el.contains(document.elementFromPoint(r.left+12,r.bottom-8));
 }));
 assert.equal(downloads.length,0);
 await start.press('Enter');
 await p.locator('.trails-player [role=status]').waitFor({state:'detached'});
 await p.frameLocator('.trails-player iframe').locator('#trips').waitFor();
 await p.locator('[data-exit]').click();
 await p.locator('.trails-leave [data-keep]').waitFor();
 await p.keyboard.press('Escape');
 await p.locator('.trails-leave').waitFor({state:'hidden'});
 await p.locator('[data-exit]').click();
 await p.locator('.trails-leave [data-confirm]').click();
 await p.waitForFunction(()=>document.activeElement===document.querySelector('.trails-start'));
 await finish();
 console.log(lang,'guia, 7 paisagens, 12 roteiros, texto 150%, teclado e foco OK');
}
async function camp(browser){
 const {p,start,frame,downloads,finish}=await visit(browser);
 const q=selector=>frame.locator(selector);
 const startCamp=async()=>{
  await start.tap();
  await q('#trips').waitFor();
  await p.locator('.trails-player [role=status]').waitFor({state:'detached'});
 };
 const leave=async()=>{
  await p.locator('.trails-player [data-exit]').tap();
  await p.locator('.trails-leave [data-confirm]').tap();
  await p.waitForFunction(()=>document.activeElement===document.querySelector('.trails-start'));
 };
 await startCamp();
 await shot(p,'base-320');
 const embedded=p.locator('.trails-player iframe');
 assert.equal(await embedded.getAttribute('sandbox'),'allow-scripts');
 assert.equal(await embedded.getAttribute('referrerpolicy'),'no-referrer');
 assert.ok(await embedded.evaluate(el=>!el.srcdoc.includes('fixture')));
 assert.equal(downloads.length,1);
 assert.match(await q('#v5-prize').innerText(),/25 moedas/);
 const count=await p.evaluate(()=>trailLog.length);
 await p.evaluate(()=>{
  const source=document.querySelector('.trails-player iframe').contentWindow;
  for(const data of [{type:'wl:wallet',seq:1,action:'start',params:{}},{type:'wl:pass',seq:2,bio:0}]){
   dispatchEvent(new MessageEvent('message',{origin:'https://other.invalid',source,data}));
   dispatchEvent(new MessageEvent('message',{origin:'null',source:window,data}));
  }
  window.postMessage('wl-trilhas:exit','*');
 });
 await q('#trips').tap();
 assert.match(await q('#modal').innerText(),/Frutos na mata/);
 assert.equal(await p.evaluate(()=>trailLog.length),count);
 await q('#close').tap();
 await q('#begin').tap();
 await q('#pp-open').tap();
 assert.match(await q('#pp').innerText(),/1 de 6 biomas liberados/);
 await q('#close').tap();
 await q('#item-tripod').tap();
 assert.match(await q('#retornoPlano').innerText(),/Treino sem moedas/);
 await p.locator('[data-exit]').tap();await p.locator('.trails-leave [data-keep]').tap();
 await p.waitForFunction(()=>document.activeElement===document.querySelector('.trails-player iframe'));
 assert.equal(await q('#item-tripod').getAttribute('aria-pressed'),'true');
 await q('#v5-remove').tap();
 assert.match(await q('#retornoPlano').innerText(),/Revista/);
 await q('#close').tap();
 for(const [id,match] of [['v5-tools',/Tripé/],['expedicao27',/1 tentativa/],['revista30',/0 de 25 moedas/]]){
  await q('#'+id).tap();
  assert.match(await q('#modal').innerText(),match);
  await q('#close').tap();
 }
 await leave();
 await p.evaluate(()=>{statusCase='cap'});
 await startCamp();
 assert.match(await q('#v5-prize').innerText(),/Limite semanal atingido/);
 await q('#revista30').tap();assert.match(await q('#modal').innerText(),/25 de 25 moedas/);
 await q('#close').tap();
 await p.evaluate(()=>window.dispatchEvent(new Event('wl-expedition-start')));
 await p.locator('.trails-alert').waitFor();
 assert.equal(await embedded.count(),0);
 await p.evaluate(()=>{statusCase='no-pass'});
 await startCamp();await q('#begin').tap();await q('#pp-open').tap();
 await q('#pp-retry').waitFor();
 await p.evaluate(()=>{statusCase='ok'});
 await q('#pp-retry').tap();
 await q('#pp-random').waitFor();
 await leave();await finish();
 console.log('Base real, modos, empréstimo, Passaporte, Revista, saída e isolamento OK');
}
async function failures(browser){
 const {p,start,frame,downloads,finish}=await visit(browser,'en','light');
 const issue=p.locator('.trails-alert');
 async function fail(mode,match){
  await p.evaluate(mode=>{fixture.active=mode==='active';statusCase=mode},mode);
  await start.tap();await issue.waitFor();
  assert.match(await issue.innerText(),match);
  if(mode==='active')await shot(p,'expedicao-ativa-en');
  assert.equal(await p.locator('.trails-player').count(),0);
  await p.waitForFunction(()=>document.activeElement===document.querySelector('.trails-start'));
 }
 await fail('active',/View expedition/);
 await fail('offline',/Could not check/);
 await fail('restricted',/unavailable/);
 assert.equal(downloads.length,0);
 await p.route('**/campo-v11.json*',r=>r.fulfill({body:'{}'}),{times:1});
 await fail('ok',/Could not load/);
 await p.evaluate(()=>{statusCase='slow'});
 await start.tap();await p.waitForFunction(()=>typeof window.resumeStatus==='function');
 await p.locator('[data-exit]').tap();
 await p.evaluate(()=>{resumeStatus();statusCase='ok'});
 assert.equal(await p.locator('.trails-player').count(),0);
 await start.evaluate(b=>{b.click();b.click()});
 await frame.locator('#trips').waitFor();
 assert.equal(downloads.length,2);
 assert.equal(await p.locator('.trails-player iframe').count(),1);
 await p.evaluate(()=>{statusCase='offline';document.dispatchEvent(new Event('visibilitychange'))});
 await issue.waitFor();assert.match(await issue.innerText(),/Could not check/);
 await finish();
 console.log('Saída ativa, conta restrita, queda de conexão, integridade, cancelamento lento, duplo clique e revalidação OK');
}
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const lang of ['pt','en'])for(const theme of ['light','dark'])await measure(b,lang,theme);
  if(!baseline){
   await camp(b);
   await failures(b);
   for(const lang of ['pt','en'])await guide(b,lang);
  }
  console.table(metrics);
  if(out)fs.writeFileSync(path.join(out,'medidas.json'),JSON.stringify(metrics,null,2)+'\n');
 }finally{await b.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
