// Fictitious fixtures only. No HTTP writes, credentials, or real player data.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function install(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const qa=window.adminQA={allowed:!!localStorage.getItem('allowTestAdmin'),events:[],queries:[],fail:false,revoked:false};
 const plus=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+86400000*n).toISOString().slice(0,10);
 api.rpc=async(key,args={})=>{
  if(key==='app_is_admin')return {data:qa.allowed};
  if(key==='app_photo_alerts')return {data:{photos:0,applications:0,research:0}};
  if(key==='app_photo_desk')return {data:{alerts:{photos:0,applications:0,research:0},applications:[],items:[]}};
  if(['app_admin_list_photos','app_admin_list_feedback','app_admin_find_player'].includes(key))return {data:[]};
  if(key==='app_admin_overview')return {data:[{players:11}]};
  if(key.startsWith('app_admin_'))qa.events.push(key);
  if(key!=='app_admin_dashboard')return rpc(key,args);
  qa.queries.push(args);
  if(!qa.allowed||qa.revoked)return {error:{code:'42501'}};
  if(qa.fail)return {error:{code:'offline'}};
  const today='2026-12-22',to=args.p_to||today,from=args.p_from||plus(to,-13),n=Math.round((Date.parse(to)-Date.parse(from))/86400000)+1;
  const daily=Array.from({length:2*n},(_,i)=>({day:plus(from,i-n),active:i%6,registrations:i%2,packs:i%4,checkins:1,issued:10,earned:1,spent:0,quizzes:i%3,matches:1,finds:0,missions:0,orders:0,feedback:0,fielddays:0,expeditions:1,achievements:0,duels:1,album:0}));
  return {data:{version:1,today,to,from,clock:'2026-12-22T21:00:00Z',daily,active:7,previousActive:5,checkers:2,buyers:0,week:5,month:9,repeaters:3,
   snapshot:{users:11,admins:1,wealth:2500,medianLevel:3,photos:3,news:0},levels:{1:1,2:3},streaks:{'1 dia':3},modes:{quiz:3,pack:5},
   quiz:{started:4,completed:2,practice:1},difficulty:[],retention:[{k:1,eligible:0,returned:0}],games:{wins:3,draws:2,losses:0},
   cards:{owned:11,instances:11,unique:2,holders:3,minted:14,album:3,showcase:0,forTrade:0,frames:{legacy:11},biomes:{Pantanal:11},
     inventory:[['Anta','rara','Comum',7,7],['Arara','comum','Filme',4,4]],removed:[['Anta','comum','Comum',3]],
     species:Array.from({length:14},(_,i)=>({name:i?'Exemplo '+i:'Sabiá',family:'Família',copies:14-i,owners:1,pasted:0,photos:1}))},
   petals:{balance:879,earned:450,spent:180,earners:8,buyers:3},orders:{units:0,cost:0},market:{sales:0,volume:0},sources:{free:2},missions:{quiz:1},feedback:[],ledger:[],cycles:[{code:'aguas',starts:'2026-12-22T18:29:00Z',ends:'2027-01-05T18:29:00Z',goal:500,collective:480,points:523,players:6,qualified:6,projection:710}],events:[],trailFinds:{},outings:[],
   queue:{feedback:0,incoming:0,seen:0,review:0,requests:0,partners:0},
   pages:{shop:{views:0,people:0,converted:0},daily:daily.map(x=>[x.day,0]),layout:{list:1,tie:1,deck:2},pilot:{home:3,started:1,photo:0,capybara:0}}}}
 }
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
 const writes=[],errors=[],loads=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/admin-painel.'))loads.push(r.url())});
 p.setDefaultTimeout(4700);
 await routeApp(p,writes,install);
 await p.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
 const q=s=>p.locator(s),click=s=>q(s).first().click(),wait=s=>q(s).first().waitFor();
 const section=async id=>{
   if(await q('.ao-select').isVisible()&&!await q('.ao-nav').isVisible())await click('.ao-select');
   await click('[data-section="'+id+'"]');
 };
 await p.goto(origin);await click('.ea-tabs [data-group=mais]');
 await wait('.ea-hub [data-to=feedback]');assert.equal(await q('.ea-hub [data-to=admin]').count(),0);
 // Even manually mounting the component without the menu cannot fetch the report.
 await p.evaluate(()=>{const el=document.createElement('div');el.id='forced';document.body.append(el);
   window.forced=ReactDOM.createRoot(el);forced.render(React.createElement(AdminTab))});
 await q('#forced').getByText(/Não foi possível autorizar/).waitFor();
 assert.equal(await q('.ao-shell').count(),0);assert.equal(await p.evaluate(()=>adminQA.queries.length),0);assert.equal(loads.length,0);
 await p.evaluate(()=>{forced.unmount();localStorage.setItem('allowTestAdmin','yes')});
 await p.reload();await click('.ea-tabs [data-group=mais]');await click('.ea-hub [data-to=admin]');await wait('.ao-tiles');
 assert.equal(await p.evaluate(()=>adminQA.queries.length),1);
 await p.evaluate(()=>document.fonts.ready);
 for(const w of [320,360,390,412,768,850,851,1024,1366]){
   await p.setViewportSize({width:w,height:844});
   await p.waitForTimeout(65);
   const fit=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.ao-shell,.ao-panel,.ao-tile,.ao-title,.ao-toolbar,.ao-nav')].every(e=>!e.clientWidth||e.scrollWidth<=e.clientWidth+2));
   assert.ok(fit,'width '+w)
 }
 for(const n of [1,7,30,90]){
   await p.getByRole('button',{name:n===1?'Hoje':n+'d',exact:true}).last().click();await wait('.ao-tiles');
   assert.equal(+await q('.ao-chart svg').getAttribute('aria-valuemax'),n)
 }
 await click('.ao-range');const inputs=q('.ao-inputs input');await inputs.first().fill('2026-06-10');assert.equal(await q('.ao-dialog .ao-primary').isDisabled(),true);
 await inputs.first().fill('2026-12-01');await inputs.last().fill('2026-12-14');await click('.ao-dialog .ao-primary');
 await wait('.ao-chart');await q('.ao-chart svg').focus();await p.keyboard.press('Home');assert.equal(await q('.ao-chart svg').getAttribute('aria-valuenow'),'1');
 await q('.ao-heading select').first().selectOption('spent');await click('.ao-chart-head button');await wait('.ao-trend table');await click('.ao-chart-head button');
 await section('cards');await q('[aria-label="Agrupar cartas"]').selectOption('1');
 await q('[aria-label="Filtrar distribuição"]').fill('rara');assert.equal(await q('.ao-matrix').first().locator('tbody tr').count(),1);
 await click('.ao-pager button:last-child');await q('[aria-label^="Buscar por espécie"]').fill('sabia');
 assert.match(await q('.ao-matrix').last().innerText(),/Sabiá/);
 for(const format of ['md','csv','json']){
   await click('[aria-label="Exportar relatório"]');
   const downloading=p.waitForEvent('download');await q('.ao-file').filter({hasText:format.toUpperCase()}).click();
   const file=await downloading,body=fs.readFileSync(await file.path(),'utf8');
   assert.match(file.suggestedFilename(),new RegExp('[.]'+format+'$'));assert.ok(body.length>200);
   assert.doesNotMatch(body,/Naturalista|username|user_id|access_token|fixture|@/i);
   if(format==='json')assert.equal(JSON.parse(body).from,'2026-12-01');
   if(format==='csv')assert.equal(body.split('\n').length,15);
   if(format==='md'){assert.match(body,/Retorno exato/);assert.match(body,/Pétalas/);}
 }
 await p.setViewportSize({width:360,height:768});
 for(const k of ['users','content','pages','nature','coins','play','overview']){
   await section(k);await wait('.ao-panel');assert.doesNotMatch(await q('.ao-work').innerText(),/NaN|undefined|Infinity/);
   if(k==='nature'){const field=await q('.ao-work').innerText();for(const n of ['480','523','710','500'])assert(field.includes(n))}
   if(k==='coins')assert.match(await q('.ao-work').innerText(),/Saldo em Pétalas/);
 }
 await q('.ao-queue button').last().click();await p.getByPlaceholder('Nome no jogo').waitFor();
 for(const label of ['Feedback','Fotografias','Resumo 24h'])await q('.ao-tools-nav').getByText(label,{exact:true}).click();
 await wait('.admin-card-counts');await section('overview');
 await p.evaluate(()=>{adminQA.fail=true});await click('[aria-label="Atualizar dados"]');await wait('.ao-state[role=alert]');assert.equal(await q('.ao-tiles').count(),0);
 await p.evaluate(()=>{adminQA.fail=false});await click('.ao-state button');await wait('.ao-tiles');
 await p.evaluate(()=>{adminQA.revoked=true});await click('[aria-label="Atualizar dados"]');await q('.ao-shell').waitFor({state:'detached'});
 assert.deepEqual(await p.evaluate(()=>[...new Set(adminQA.events)]),['app_admin_dashboard']);
 assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);console.log('PASS Admin: role gate, revocation, filters, chart, layouts, sections, operations, exports, retry.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
