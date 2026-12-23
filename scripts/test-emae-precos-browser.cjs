const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
function prices(){
 const client=window.supabase.createClient(),rpc=client.rpc,from=client.from;
 const state=window.prices={queries:[],failed:false,empty:false,slow:false,single:false};
 const item={card_id:'ref',species_id:'s0',owner_id:'fixture',common_name:'Zorrilho',scientific_name:'Conepatus chinga',
  frame_key:'atlas',serial_number:17,primary_biome:'Pampa',rarity_tier:'rara',art_style_key:'common_frame',float_score:.501234};
 client.from=table=>{
  const query=from(table);
  if(['v_market_active','v_card_full'].includes(table))query.then=(ok,bad)=>{
   const card={...landingGalleryCards[0],...item};
   const data=table==='v_card_full'?[card]:[{...card,card_id:'listing-card',listing_id:'one',price_currency:130,seller_id:'other'}];
   return Promise.resolve({data}).then(ok,bad);
  };
  return query;
 };
 client.rpc=async(name,args)=>{
  if(name==='app_my_access')return {data:{show_purchases:!localStorage.hiddenShop,allow_purchases:true}};
  if(name==='app_price_species')return {data:[{id:'s0',name:'Zorrilho'},{id:'s1',name:'Ariranha'}]};
  if(name!=='app_price_history')return rpc(name,args);
  state.queries.push(args);
  if(state.failed)return {error:{message:'offline'}};
  const {p_days:d,p_radius:r}=args;
  const step=d===90?7:1;
  const date=i=>new Date(Date.UTC(2026,11,24-d+i)).toISOString().slice(0,10);
  const slow=state.slow;
  if(slow)await new Promise(done=>state.resume=done);
  const level=slow?999:state.single?82:100;
  const series=state.empty?[]:state.single?[{bucket:date(0),n:1,mean:level,low:level,high:level}]:
   Array.from({length:Math.ceil(d/step)},(_,i)=>{
    const mean=level+Math.round(22*Math.sin(i/2)+i*2);
    return {bucket:date(i*step),n:i+1,low:i?mean-12:mean,mean,high:i?mean+15:mean};
   }).filter((_,i)=>i!==2&&i!==3);
  const n=series.reduce((v,c)=>v+c.n,0);
  const sales=n?{n,mean:series.reduce((v,c)=>v+c.n*c.mean,0)/n,low:Math.min(...series.map(c=>c.low)),high:Math.max(...series.map(c=>c.high))}:{n:0};
  return {data:{step,start:date(0),end:date(d-1),sales,series,asking:{n:1,low:130,high:130},
    model:'atlas:common_frame:rara',models:['atlas:common_frame:rara','jade:holo_full_art:lendaria_reversa'],
    float:.501234,lowFloat:r ? .501234-r:0,highFloat:r ? .501234+r:1}};
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors=[],writes=[],q=s=>page.locator(s);
  page.on('pageerror',e=>errors.push(e.message));
  await routeApp(page,writes,prices);
  await page.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
  const shop=async()=>{await q('.ea-tabs [data-group=loja]').click();await q('.ea-hub [data-to=mercado]').click()};
  const nav=i=>q('.ea-store-nav button').nth(i);
  const dialog=q('.ep-history'),chart=q('.ep-chart'),select=i=>dialog.locator('select').nth(i);
  const args=()=>page.evaluate(()=>prices.queries.at(-1));
  const close=async()=>{await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'})};
  const check=async(name,w)=>{
   await page.setViewportSize({width:w,height:w<=390?730:960});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const clip=await dialog.evaluate(d=>[d,...d.querySelectorAll('.ep-body,.ep-chart,button,table,.ep-inspect,.ep-metrics,dd')]
     .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
   assert.deepEqual(clip,[],'horizontal overflow '+w+' '+JSON.stringify(clip));
   if(process.env.WL_ARTIFACTS)await dialog.screenshot({path:path.join(process.env.WL_ARTIFACTS,name+w+'.png')});
  };
  await page.goto(origin);await shop();
  const open=q('.ea-listings .ep-open').first();await open.waitFor();
  assert.equal(await page.evaluate(()=>prices.queries.length),0);
  await open.focus();await page.keyboard.press('Enter');await chart.waitFor();
  assert.deepEqual(await args(),{p_card:'listing-card',p_species:null,p_scope:'same',p_radius:.05,p_days:30});
  assert.match(await dialog.innerText(),/0,451234.*0,551234/);
  assert.equal(await q('.ep-point').count(),28);
  assert.equal(await q('.ep-mean').count(),26);
  for(const w of [1280,851,768,390,320])await check('prices',w);
  await q('.ep-inspect button').first().tap();await q('.ep-inspect button').first().press('Home');
  assert.match(await q('.ep-inspect').innerText(),/24\/11/);
  await dialog.locator('summary').tap();assert.equal(await dialog.locator('tbody tr').count(),28);
  await check('table',320);
  await select(2).selectOption('90');await chart.waitFor();assert.equal(await q('.ep-point').count(),11);
  await page.evaluate(()=>prices.empty=true);
  await select(1).selectOption('0.01');await q('.ep-empty button').waitFor();
  assert.equal(await chart.count(),0);assert.equal((await args()).p_radius,.01);
  await page.evaluate(()=>{prices.empty=false;prices.single=true});
  await q('.ep-empty button').tap();await chart.waitFor();
  assert.equal((await args()).p_radius,null);assert.equal((await args()).p_scope,'species');
  assert.deepEqual(await q('.ep-metrics dd').allTextContents(),['82','82','82']);
  await page.evaluate(()=>{prices.single=false;prices.failed=true});
  await select(2).selectOption('7');await q('.ep-empty[role=alert]').waitFor();
  await page.evaluate(()=>prices.failed=false);await q('.ep-empty button').tap();await chart.waitFor();
  await page.evaluate(()=>prices.slow=true);await select(1).selectOption('0.10');await page.waitForFunction(()=>!!prices.resume);
  await page.evaluate(()=>prices.slow=false);await select(1).selectOption('0.05');await chart.waitFor();
  const before=await q('.ep-metrics').innerText();await page.evaluate(()=>prices.resume());
  await page.waitForTimeout(40);assert.equal(await q('.ep-metrics').innerText(),before);
  await close();await q('.ea-listings .ep-open:focus').waitFor();
  await nav(1).tap();await q('.ea-picker .ea-copy').first().tap();await q('.ea-sale input').fill('127');
  await q('.ea-sale .ep-open').tap();await chart.waitFor();assert.equal((await args()).p_card,'ref');
  await close();assert.equal(await q('.ea-sale input').inputValue(),'127');
  await page.setViewportSize({width:1280,height:900});await switchLanguage(page,'EN');
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  await q('.ea-shop-title .ep-open').click();await chart.waitFor();
  await select(0).selectOption('s1');await chart.waitFor();
  assert.equal((await args()).p_species,'s1');await select(1).selectOption('jade:holo_full_art:lendaria_reversa');await chart.waitFor();
  assert.equal((await args()).p_scope,'jade:holo_full_art:lendaria_reversa');
  assert.match(await dialog.innerText(),/Price history/);await check('dark',1280);await check('dark',360);
  await close();await q('.ea-tabs [data-group=colecao]').click();await q('.wl-collection-cards [role=button]').first().tap();
  await q('.ea-spec-actions .ep-open').tap();await chart.waitFor();await close();await q('.ea-specimen[open]').waitFor();
  await page.evaluate(()=>localStorage.hiddenShop='yes');await page.reload();
  await q('.ea-tabs [data-group=colecao]').click();await q('.wl-collection-cards [role=button]').first().tap();
  await q('.ea-spec-actions').waitFor();assert.equal(await q('.ea-spec-actions .ep-open').count(),0);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Preços · filtros, lacunas, amostras, falhas, teclado, telas, permissões, PT/EN e formulário preservado');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
