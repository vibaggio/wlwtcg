const openTools=require('./ra01-organizar.cjs');
// Exercita o index.html real sem sair da sessão. Todos os serviços são locais.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
function journey(){
 const client=window.supabase.createClient(),from=client.from,rpc=client.rpc;
 // Percurso livre de quem já saiu da introdução, inclusive sem abrir pacotes.
 localStorage.setItem('emae_first_packs_00000000-0000-4000-8000-000000000001','done');
 const id='00000000-0000-4000-8000-000000000001',session={user:{id},access_token:'synthetic'};
 const flow=window.flow={events:[],played:0,opened:false,shop:false,buy:false,full:false,logged:false};
 let emit;
 client.auth={
  getSession:async()=>({data:{session:flow.logged?session:null}}),
  getUser:async()=>({data:{user:session.user}}),
  onAuthStateChange(fn){emit=fn;return {data:{subscription:{unsubscribe(){}}}}},
  async signInWithPassword(){
   flow.events.push(['login']);flow.logged=true;emit('SIGNED_IN',session);return {data:{session,user:session.user}};
  },
  async signOut(){flow.events.push(['logout']);flow.logged=false;emit('SIGNED_OUT',null);return {}}
 };
 const card=(i,k)=>({...landingGalleryCards[i],image_url:'/photo/'+i,card_id:'00000000-0000-4000-8000-'+String(k+10).padStart(12,'0'),
  species_id:'s'+i,owner_id:id,frame_key:['atlas','jade','sun','film',null][k%5],serial_number:k+7,max_supply:500});
 const pack=()=>[0,5,2,1,7].map(card);
 const cards=()=>flow.full?Array.from({length:35},(_,k)=>card([0,5,2,1,7][k%5],k)):flow.opened?pack():[];
 client.from=table=>{
  const q=from(table);
  if(table==='v_card_full'&&flow.readError){
   q.then=(resolve,reject)=>Promise.resolve({data:null,error:{message:'offline'}}).then(resolve,reject);
   return q;
  }
  if(['v_card_full','pack_openings','v_species_catalog','ranked_teams'].includes(table))
   q.then=(resolve,reject)=>Promise.resolve({data:{
    v_card_full:cards(),pack_openings:flow.opened?[{id:'starter'}]:[],
    v_species_catalog:pack().map(c=>({...c,biomes:[c.primary_biome]})),ranked_teams:null
   }[table]}).then(resolve,reject);
  return q;
 };
 const challenge={attr:'mass',dir:'high',biome:'Pantanal'};
 client.rpc=async(name,args={})=>{
  if(name==='app_field_rewards')return {data:{currency:'petals',balance:flow.played===5?510:500,wear:{},owned:{},prices:{},progress:{}}};
  if(name==='app_my_access')return {data:{show_purchases:flow.shop,allow_purchases:flow.buy,show_ranked:false,allow_ranked:false}};
  if(name==='app_my_character')return {data:{currency:'petals',balance:200,items:[{key:'colete',name:'Colete',slot:'outfit',price:200,owned:true}],
   character:{body:'fem',outfit:'colete',cabeca:'none',olhos:'none',mao:'none'}}};
  if(name==='app_my_summary')return {data:[{total_cards:cards().length,distinct_species:pack().filter(c=>cards().some(r=>r.species_id===c.species_id)).length,total_species:55}]};
  if(name==='app_shop_offer')return {data:{eligible:true,product:id,version:'test',price:args.p_free?0:50}};
  if(name==='app_free_pack_today'){
   if(flow.opened&&flow.holdRefresh)await flow.holdRefresh;
   return {data:flow.opened};
  }
  if(name==='app_next_free_pack')return {data:new Date(Date.now()+7200000).toISOString()};
  if(name==='app_shop_view')flow.events.push([name]);
  if(name==='app_public_profile')return {data:{ok:true,is_me:true,username:'Naturalista',account_level:3,
   distinct_species:flow.opened?5:0,total_species:55,education_points:18,seals:[]}};
  if(name==='app_match_start'){
    flow.events.push([name,args.p_cards]);return {data:{match_id:'local',round_no:1,rounds:5,challenge}};
  }
  if(name==='app_match_question')return {data:{question_id:1,text:'Qual destes animais é uma ave?',options:[{id:1,text:'Anta'},{id:2,text:'Carcará'}]}};
  if(name==='app_match_play_receipt'){
   const round=++flow.played;
   flow.events.push([name,args.p_card]);
   return {data:{round:{...challenge,winner:'player',player:{value:10,knowledge_bonus:args.p_option===2},
    nature:{name:'Carcará',image:'/photo/5',biome:'Pantanal',value:1}},scores:{player:round,nature:0},
    correct_option_id:2,finished:round===5,next:{round_no:round+1,challenge},result:'vitoria',reward_coins:round===5?15:0,reward_petals:round===5?10:0,limit_reached:false}};
  }
  return rpc(name,args);
 };
 window.supabase.createClient=(_url,_key,opts)=>!opts?.accessToken?client:{
  async rpc(name,args){
   if(name==='app_shop_checkout'){flow.events.push([name,args]);flow.opened=true;return {data:pack().map(c=>c.card_id)}}
   if(name==='app_pack_discoveries')return {data:pack().map(c=>c.card_id)};
   throw Error(name)
  },
  from(table){
   if(table!=='v_card_full')throw Error(table);
   return {select:()=>({in:async()=>({data:pack()})})}
  }
 };
}
async function setup(browser,width){
 const page=await browser.newPage({viewport:{width,height:width===320?670:840},hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(10000);
 const writes=[],errors=[],photos=process.env.WL_PACK_PHOTOS;
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await routeApp(page,writes,journey);
 if(photos){
  const gallery=require("node:fs").readFileSync(path.resolve("landing-gallery.js"),"utf8");
  const urls=Array.from(gallery.matchAll(/"image_url":\s*"([^"]+)"/g),m=>m[1]);
  for(const i of [0,1,2,5,7])await page.route(urls[i],r=>r.fulfill({path:path.resolve(photos,i+".jpg")}));
 }
 await page.route(origin+'/photo/*',r=>photos?
  r.fulfill({path:path.resolve(photos,r.request().url().split('/').pop()+'.jpg')}):
  r.fulfill({path:path.resolve(__dirname,'../brand/naturalismo/jaguarundi.webp')}));
 const q=s=>page.locator(s),main=q('main[data-view]');
 const shot=async name=>{
  if(process.env.WL_ARTIFACTS){
   await page.waitForTimeout(220);await page.screenshot({path:path.resolve(process.env.WL_ARTIFACTS,name+'-'+width+'.png'),animations:'disabled'});
  }
 };
 const go=async(group,name,view)=>{
  const toggle=q('.ea-tabs [data-group='+group+']');
  await toggle.click();
  const list=q('.ea-destinations');
  await list.getByRole('button',{name,exact:true}).click();
  await q('main[data-view='+view+']').waitFor();
 };
 const login=async()=>{
  await q('.auth input[type=email]').waitFor();
  await q('#ea-email').fill('visitante@example.test');await q('#ea-password').fill('apenas-teste');
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
 };
 return {page,writes,errors,q,main,go,shot,login};
}
async function first(browser,width){
 const {page,q,main,go,shot,login,errors,writes}=await setup(browser,width);
 const step=async tag=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,tag);
  await shot(tag);
 };
 const atTop=async tag=>{
  await step(tag);
  assert.equal(await page.evaluate(()=>scrollY),0,tag);
 };
 const packButton=q('.wl-pack-details>button'),start=q('.ea-first-pack');
 const events=()=>page.evaluate(()=>flow.events);
 try{
  await page.goto(origin);await q('[data-act=pack]').waitFor();await page.evaluate(()=>document.fonts.ready);await step('landing');
  await q('[data-act=pack]').click();await q('.wl-envelope-trigger').waitFor();await step('sample');
  await q('[data-act=unseal]').click();await q('.preview-card .full-card').waitFor();await step('sample-card');
  for(let i=0;i<4;i++)await q('dialog [data-act=later]').click();
  assert.deepEqual(await events(),[]);
  await q('dialog [data-act=login]').click();await q('#ea-email').waitFor();await step('login');
  await login();await q('.wl-welcome-dialog').waitFor();await step('intro');await page.keyboard.press('Escape');
  await q('main[data-view=hoje]').waitFor();await step('home');
  await q('.nh-empty-packs').waitFor();
  await page.evaluate(()=>{flow.readError=true;window.dispatchEvent(new Event('wl-packs-updated'))});
  await q('.nh-retry').waitFor();
  assert.equal(await q('.nh-empty-packs').count(),0);
  await page.evaluate(()=>{flow.readError=false});
  await q('.nh-retry').click();
  await q('.nh-empty-packs').click();
  await q('main[data-view=pacotes]').waitFor();
  await packButton.filter({hasText:'Abrir grátis'}).waitFor();
  assert.deepEqual((await events()).map(e=>e[0]),['login']);
  await go('colecao','Coleção','colecao');await start.waitFor();await atTop('empty');
  await start.focus();await page.keyboard.press('Enter');await q('.wl-pack-details>button:enabled').waitFor();
  assert.equal(await packButton.textContent(),'Abrir grátis');
  assert.equal(await q('.wl-shop-route').count(),0);
  await atTop('free');await packButton.click();await q('.wl-envelope-trigger').waitFor();await step('seal');
  await q('.wl-envelope-trigger').tap();await q('.wl-opening-stage .wl-single').waitFor();await step('first-card');
  await q('.pack-opening').getByRole('button',{name:'Revelar todas'}).click();
  await q('.wl-pack-pause').filter({hasText:'Concluir'}).waitFor();await step('pack-done');
  assert.equal(await q('.pack-opening').getByRole('button',{name:/Abrir outro/}).count(),0);
  const order=(await events())[1][1];
  assert.deepEqual([order.p_price,order.p_quantity,order.p_free],[0,1,true]);
  await q('.wl-pack-pause').click();await go('jogar','Desafios','jogar');
  await q('.wl-candidate').first().waitFor();
  for(let i=0;i<5;i++)await q('.wl-candidate').nth(i).click();
  await step('team');
  await q('.wl-begin').first().click();await q('.ea-match .ea-hand-photo').first().waitFor();await step('hand');
  for(let i=0;i<5;i++){
   await q('.ea-hand-photo').first().tap();await q('.ea-question-dialog[open]').waitFor();
   await q('.ea-question-dialog button').nth(1).tap();await q('.duel').waitFor();
   if(i===0)await step('round');
   if(i<4)await main.getByRole('button',{name:'Próxima rodada'}).click();
  }
  await main.getByRole('button',{name:'Jogar de novo'}).waitFor();await step('finish');
  assert.deepEqual(await q('.wl-game-status .ea-receipt span').allTextContents(),['+15 moedas','+10 Pétalas']);
  assert.ok(await q('.ea-receipt').evaluate(n=>{
    const r=n.getBoundingClientRect();
    return r.top>=0&&r.bottom<=innerHeight&&n.contains(document.elementFromPoint(r.left+4,r.top+r.height/2));
  }));
  const logs=await events();
  assert.deepEqual(logs.map(e=>e[0]),['login','app_shop_checkout','app_match_start',...Array(5).fill('app_match_play_receipt')]);
  assert.equal(new Set(logs[2][1]).size,5);
  assert.deepEqual(logs.slice(3).map(e=>e[1]).sort(),[...logs[2][1]].sort());
  const discovery=q('.match-discovery-item').first();
  await discovery.getByRole('button',{name:'Definir como objetivo'}).click();
  await discovery.getByRole('button',{name:'Ver objetivo em Minha jornada'}).click();
  await q('main[data-view=jornada]').waitFor();
  assert.deepEqual(await events(),logs);
  await go('loja','Pacotes','pacotes');await q('.ea-pack-wait time').waitFor();await atTop('used');
  assert.equal(await q('.wl-pack-details input,.wl-shop-route').count(),0);
  assert.equal(await packButton.textContent(),'Ver coleção');
  await packButton.tap();await q('.wl-collection-cards').waitFor();await atTop('collected');
  assert.equal(await start.isVisible(),false);
  await openTools(page);await q('.wl-rarity-legend summary').click();await main.getByRole('button',{name:'Ver chances'}).click();
  await q('[data-topic=odds][open] summary:focus').waitFor();await step('odds');
  assert.ok((await q('[data-topic=odds] summary').boundingBox()).y>=0);
  await page.evaluate(()=>{flow.full=true});
  for(const [group,name,view,tag] of [['loja','Pacotes','pacotes','pack-scroll'],['colecao','Álbuns','albuns','albums'],['colecao','Enciclopédia','especies','encyclopedia']]){
   await go('colecao','Coleção','colecao');await q('.wl-collection-cards').waitFor();
   await page.evaluate(()=>window.scrollTo({top:1700,behavior:'instant'}));
   assert.ok(await page.evaluate(()=>scrollY>400));
   await go(group,name,view);await atTop(tag);
  }
  await page.evaluate(()=>{window.__albumBiome='Pantanal'});
  await go('colecao','Álbuns','albuns');
  await page.waitForFunction(()=>!window.__albumBiome);
  assert.ok(await page.evaluate(()=>scrollY>0&&document.getElementById('album-Pantanal').getBoundingClientRect().top<innerHeight));
  await go('colecao','Coleção','colecao');
  await go('mais','Sobre','sobre');
  await q('[data-topic=odds]').waitFor();assert.equal(await q('[data-topic=odds][open]').count(),0);
  await atTop('about');
  assert.deepEqual(await events(),logs);
  assert.deepEqual([errors,writes],[[],[]]);
  console.log('PASS',width,'demonstração, acesso, primeiro pacote, cinco rodadas e navegação');
 }finally{await page.close()}
}
async function access(browser,mode){
 const {page,q,main,go,login,errors,writes,shot}=await setup(browser,1366);
 const fit=async()=>{
  for(const width of [320,360,390,768,850,851,1024,1366]){
   await page.setViewportSize({width,height:width===320?660:840});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('html,.wl-pack-offer,.ea-pack-wait,.ea-first-pack'))
    .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)),[],mode+' '+width);
  }
 };
 const btn=q('.wl-pack-details>button');
 try{
  await page.goto(origin);await q('[data-act=login].play-now').first().click();
  await page.evaluate(mode=>{flow.shop=mode!=='free';flow.buy=mode==='paid';flow.opened=mode!=='free'},mode);
  await login();await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  if(mode==='free'){
   await go('colecao','Coleção','colecao');await q('.ea-first-pack').waitFor();await fit();
   await q('.ea-first-pack').click();
   // O recibo já apareceu, mas a atualização das ofertas ainda não terminou.
   await page.evaluate(()=>{flow.holdRefresh=new Promise(resolve=>{flow.releaseRefresh=resolve})});
   await btn.click();await q('.wl-envelope-trigger').waitFor();
   const receipt=q('.wl-pack-opening-dialog');
   assert.ok(await receipt.locator('.wl-pack-pause').isDisabled());
   await receipt.evaluate(el=>el.addEventListener('cancel',()=>{flow.cancelled=true},{once:true}));
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>flow.cancelled);
   await page.evaluate(()=>flow.releaseRefresh());
   await receipt.waitFor({state:'detached'});
   await btn.filter({hasText:'Retomar abertura'}).waitFor();
   assert.equal(await q('.ea-pack-wait').count(),0);
   await btn.click();await q('.wl-envelope-trigger').waitFor();
   const orders=await page.evaluate(()=>flow.events.filter(([event])=>event==='app_shop_checkout').map(e=>e[1]));
   assert.equal(orders.length,2);assert.deepEqual(orders[0],orders[1]);
   await q('.pack-opening').getByRole('button',{name:'Revelar todas'}).click();
   await q('.wl-pack-pause').filter({hasText:'Concluir'}).click();
   await btn.filter({hasText:'Ver coleção'}).waitFor();
   await go('mais','Diário de campo','diario');
   await q('main[data-view=diario] .diary-content').waitFor();
   await go('loja','Pacotes','pacotes');await q('.ea-pack-wait').waitFor();await fit();
   await page.evaluate(()=>document.documentElement.dataset.theme='dark');
   await switchLanguage(page,'EN');
   await btn.filter({hasText:'View collection'}).waitFor();
   assert.match(await q('.ea-pack-wait').textContent(),/Next free pack/);
   await fit();await shot('night');
   await btn.click();await openTools(page);await q('.wl-rarity-legend summary').click();
   await main.getByRole('button',{name:'See odds'}).click();await q('[data-topic=odds][open] summary:focus').waitFor();
  }else{
   await go('loja','Pacotes','pacotes');
   const cosmetics=main.getByRole('button',{name:'Cosméticos',exact:true});
   await cosmetics.waitFor();
   if(mode==='paid'){
    await btn.filter({hasText:'Comprar · 50 moedas'}).waitFor();
    await btn.and(page.locator(':enabled')).waitFor();assert.ok(await btn.isEnabled());await q('.wl-pack-details input').fill('2');
    await btn.filter({hasText:'Comprar · 100 moedas'}).waitFor();
   }else{
    await btn.filter({hasText:'Ver coleção'}).waitFor();assert.equal(await q('.wl-pack-details input').count(),0);
   }
   await cosmetics.click();await q('main[data-view=loja] .fs-catalog').getByText('Colete',{exact:true}).first().waitFor();
   assert.equal(await page.evaluate(()=>flow.events.some(([name])=>name==='app_shop_checkout')),false);
  }
  assert.deepEqual([errors,writes],[[],[]]);
  console.log('PASS',mode);
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const mode of ['free','view','paid'])await access(browser,mode);
  for(const width of [390,1366])await first(browser,width);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
