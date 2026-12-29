// Real site, real dialogs, isolated service fixture. No live account or network.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
function service(){
 const api=window.supabase.createClient(),rpc=api.rpc,from=api.from;
 api.from=name=>{
  const q=from(name),then=q.then;
  // Keep the full card data and the showcase fixture's names and credits in sync.
  if(name==='v_card_full')q.then=(ok,bad)=>then(res=>ok({...res,data:res.data?.map(row=>({...row,owner_id:"fixture",...cards.find(c=>c.card_id===row.card_id)}))}),bad);
  if(name==='profiles')q.then=(ok,bad)=>then(res=>ok({...res,data:{...res.data,cards_public:false}}),bad);return q};
 fixture.name='Naturalista';
 const character={hair:'cafe',hairstyle:'topete',cabeca:'bone',olhos:'protecao',shape:'b',skin:4,stance:'lean',outfit:'jaleco',mao:'camera',scene:8};
 const wear={display:'museu',visitor:'capivara',effect:'folhas',frame:'mata',stage:4};
 const plants=Object.fromEntries(['ipe','araucaria','vitoria','mandacaru','bromelia','buriti','quaresmeira'].map(id=>[id,{stage:5,value:50,goals:[5,10,20,30,40]}]));
 const place={level:42,night:false,plant:'ipe',habitat:'pantanal',stage:5,photos:2,books:2,mast:2};
 const cards=['Zorrilho','Jaguarundi'].map((common_name,n)=>({card_id:'c'+n,common_name,scientific_name:n?'Herpailurus yagouaroundi':'Conepatus chinga',
  image_url:'brand/naturalismo/'+common_name.toLowerCase()+'.webp',photographer:'Teste',serial_number:n+1}));
 const badges=['bioma','colecao','arena','especie','saber','completo'].map((icon,i)=>({
  id:'a'+i,icon,tier:['ouro','prata','ouro','bronze','prata','diamante'][i],title:'Insígnia '+i,description:'Detalhe '+i}));
 const paths={};
 for(const [i,key] of ['natural','photo','research','strategy','eco','curator','explore','press'].entries()){
  paths[key]={goals:[10,20,30,42,52],extra:[5,9,14,19,24],stage:[5,1,3,4,0,2,4,1][i],value:26,second:14}
 }
 const player=window.showcaseQA={saves:[],asks:[],fault:false,profile:{ok:true,is_me:true,user_id:'fixture',username:fixture.name,
  character,account_level:42,avatar:'av2',distinct_species:54,total_species:55,knowledge_pos:5,education_points:300,ranked_rating:1038,arena_pos:2,
  cards_public:false,insignias:badges,seals:['alpha','photo','field'].map(code=>({code})),owned_seals:['alpha','photo','field','quiz'],showcase:[],
  vitrine:{revision:0,cover:'station',show_stats:true,show_card:true,badges:badges.slice(0,5).map(b=>b.id),favorite:cards[0]}}};
 api.rpc=async(name,args={})=>{
  player.asks.push(name);
  const me=player.profile;
  if(name==='app_public_profile'){await player.hold;return {data:structuredClone(me)}}
  if(name==='app_my_character')return {data:{character,items:[]}};
  if(name==='app_my_avatars')return {data:[{key:'av2',selected:true,category:'base',owned:true,name:'Mata'}]};
  if(name==='app_field_rewards')return {data:{currency:'petals',balance:0,wear,owned:{mata:4,capivara:1,folhas:1},prices:{},progress:{}}};
  if(name==='app_field_display')return {data:{[args.p_names[0]]:wear}};
  if(name==='app_field_discoveries')return {data:{paths,pages:[],rounds:[22,14,17]}};
  if(name==='app_field_horizons')return {data:{pages:Object.fromEntries(['amazonia','caatinga','cerrado','mata','pampa','pantanal'].map(k=>[k,{stage:k==='mata'?6:3}])),home:'mata',highlights:[],memories:{}}};
  if(name==='app_field_station'){
   if(args.p_plant)Object.assign(place,{plant:args.p_plant,night:args.p_night});
   return {data:args.p_username?{...place}:{...place,plants}}
  }
  if(name==='app_naturalist_progress')return {data:{seal:'pioneer',days:6,activities:24,modes:3,species:34,album:10,breakdown:{quiz:8,arena:7,outing:9}}};
  if(name==='app_vitrine_cards')return {data:{cards:cards.filter(c=>c.common_name.includes(args.p_search)),more:false}};
  if(name==='app_save_vitrine'){
   player.saves.push(args);
   await new Promise(r=>setTimeout(r,60));
   if(player.fault)return {error:{message:player.fault}};
   const change=args.p_change;
   if(args.p_revision!==me.vitrine.revision)return {error:{message:'vitrine_conflict'}};
   if(change.cover)Object.assign(me.vitrine,change);
   else{
    me.seals=change.seals.map(code=>({code}));
    me.vitrine.badges=change.badges;
    me.vitrine.favorite=cards.find(c=>c.card_id===change.favorite)||null
   }
   me.vitrine.revision++;
   return {data:structuredClone(me)}
  }
  return rpc(name,args)
 }
}
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:910},hasTouch:true,reducedMotion:'reduce'});
  const errors=[],writes=[],out=process.env.WL_ARTIFACTS;
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,420))});
  await routeApp(page,writes,service);
  const q=s=>page.locator(s),click=s=>q(s).first().click(),esc=()=>page.keyboard.press('Escape');
  const shot=async name=>{if(out){await page.waitForTimeout(200);await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'})}};
  page.setDefaultTimeout(5000);
  const button=name=>page.getByRole('button',{name,exact:true});
  const saves=()=>page.evaluate(()=>showcaseQA.saves);
  const modal='.ep-dialog[open]';
  const double=el=>el.evaluate(e=>{e.click();e.click()});
  async function fit(width,height=844,zoom=100){
   await page.setViewportSize({width,height});
   await page.evaluate(n=>{document.documentElement.style.fontSize=n+'%'},zoom);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const bad=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    '.ep-screen,.ep-host,.ep-grid,.ep-case,.ep-switch,.ep-stat,.ep-framebar,.ep-dialog,.ep-dialog .ep-body,.ep-dialog button,.ep-heading,.ep-book,.ep-photo,.ep-tools'
   )].filter(el=>el.getClientRects().length&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth]));
   assert.deepEqual(bad,[],JSON.stringify([width,height,zoom,bad]));
   assert.deepEqual(errors,[])
  }
  const waitModal=()=>q(modal).waitFor();
  const hide=async()=>{await esc();await q(modal).waitFor({state:'detached'})};
  const save=async()=>{await double(q('.ep-save .ep-gold'));await q(modal).waitFor({state:'detached'})};
  const picture=()=>q('.ep-frame .ep-land').first().evaluate(e=>e.toDataURL());
  const organize=()=>click('.ep-case .ep-link');
  const option=i=>click('.ep-segments button:nth-child('+i+')');
  const choose=i=>click('.ep-choices button:nth-child('+i+')');
  const settings=()=>click('.ep-tools .ep-tool:last-child');
  const visit=()=>click('.ep-actions .ep-neutral');
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();
  await page.evaluate(()=>{showcaseQA.hold=new Promise(r=>showcaseQA.release=r)});
  await click('.ea-player .fs-avatar');
  await q('.ea-profile-loading').waitFor();
  assert.equal(await q('.ea-account>.ea-sections:visible').count(),0);
  assert.ok(await q('.ea-account>header').evaluate(el=>getComputedStyle(el).clipPath==='inset(50%)'));
  await page.evaluate(()=>showcaseQA.release());
  await q('.ep-frame .ep-land').waitFor();await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  const widths=[1366,1280,1024,960,921,850,768,576,412,390,360,320];
  const hero=await picture();
  for(const width of widths){
   await fit(width);
   if([1366,390,320].includes(width))await shot('page'+width)
  }
  await fit(844,390);
  await fit(320,670,200);await organize();await fit(320,670,200);await hide();
  await fit(390);await q('.ep-hit-person').focus();await page.keyboard.press('Enter');
  await q('.ep-frame .fs-postcard').waitFor();
  assert.ok(await q('.ep-switch button:last-child').evaluate(e=>e===document.activeElement));
  await click('.ep-see');await waitModal();
  await click('.ep-theater');assert.equal(await q('.ep-bar').count(),0);
  await click('.ep-theater');await click('.ep-bar .ep-switch button');await q('.ep-theater .ep-land').waitFor();
  await fit(844,390);await hide();await fit(390);
  await double(q('.ep-pin'));await q('.ep-pin[aria-pressed=true]').waitFor();
  assert.equal((await saves()).length,1);
  await click('.ep-framebar .ep-switch button');
  await click('.ep-float:not(.ep-pin)');assert.notEqual(await picture(),hero);
  await click('.ep-float:not(.ep-pin)');assert.equal(await picture(),hero);
  await click('.ep-stat');await waitModal();await hide();
  await click('.ep-prize');await q('.ep-focus p').getByText('Detalhe 0').waitFor();await shot('badge');await hide();
  await organize();await shot('manage');
  await choose(1);await choose(6);await hide();
  assert.equal((await saves()).length,1);
  await organize();assert.equal(await q('.ep-choice:disabled').count(),1);
  await choose(1);await choose(6);
  await option(2);await choose(2);await choose(4);
  await q('.ep-naturalist summary').filter({hasText:'Naturalista Pioneiro'}).click();
  assert.match(await q('.ep-naturalist').innerText(),/6 \/ 7/);
  await fit(320,670,200);await fit(390);
  await option(3);await q('.ep-card-choices button').last().waitFor();
  await q('.ep-find input').fill('Jaguarundi');
  await page.waitForFunction(()=>document.querySelectorAll('.ep-card-choices button').length===1);
  await q('.ep-card-choices .ep-pick').click();await shot('picker');
  await page.evaluate(()=>showcaseQA.fault='offline');
  await double(q('.ep-save .ep-gold'));await q('.ep-warning').waitFor();
  assert.equal(await q('.ep-case').first().getAttribute('data-display'),'museu');
  assert.equal((await saves()).length,2);assert.match(await q('.ep-photo').innerText(),/Zorrilho/);
  await page.evaluate(()=>showcaseQA.fault=false);await save();
  assert.equal((await saves()).length,3);
  assert.deepEqual((await saves())[2],{p_revision:1,p_change:{badges:['a1','a2','a3','a4','a5'],seals:['alpha','field','quiz'],favorite:'c1'}});
  assert.match(await q('.ep-photo').innerText(),/Jaguarundi/);
  await click('.ep-photo');await shot('photo');await q('figcaption').filter({hasText:'Teste'}).waitFor();await hide();
  await fit(412,825);await visit();
  await q('.ea-field-dialog .ep-photo').tap();
  await q('.ep-d-photo .ep-animal figcaption').waitFor();
  const top=await q('.ep-d-photo .ep-dialog-top').boundingBox();
  const body=await q('.ep-d-photo .ep-animal').boundingBox();
  assert.ok(body.y>=top.y+top.height-1 && body.height>0,'A foto deve ficar abaixo do cabeçalho');
  await q('.ep-d-photo .ep-dialog-top button').tap();
  await q('.ep-d-photo').waitFor({state:'detached'});
  await esc();await q('.ea-field-dialog').waitFor({state:'detached'});
  await fit(1366);
  await settings();await shot('settings');await fit(320);
  await button('Privacidade da coleção').click();await q('.ep-dialog .ea-privacy [role=switch]').waitFor();
  await button('Voltar às preferências').click();await fit(1366);
  await q('.ep-toggle input').nth(0).uncheck();await q('.ep-toggle input').nth(1).uncheck();
  await save();await visit();
  await q('.ea-field-dialog .ep-frame .fs-postcard').waitFor();
  assert.equal(await q('.ea-field-dialog :is(.ep-actions,.ep-progress,.ep-tools,.ep-more,.ep-photo,.ep-journey,.ep-pin,.ep-link)').count(),0);
  assert.equal(await q('.ea-field-dialog .ep-prize').count(),8);
  assert.equal(await button('Ver toda a coleção').count(),0);
  await click('.ea-field-dialog .ep-prize');assert.equal(await q('.ep-focus button').count(),0);await hide();
  await click('.ea-field-dialog .ep-switch button');await q('.ea-field-dialog .ep-land').waitFor();
  assert.equal(await q('.ea-field-dialog .ep-land').evaluate(e=>e.toDataURL()),hero);
  await fit(390);await shot('public');await esc();
  await q('.ea-field-dialog').waitFor({state:'detached'});
  await click('.ep-actions .ep-gold');await q('.rz-editor').waitFor();
  await click('[data-section=plants]');await click('[data-plant=buriti]');await click('.rz-submit');
  await q('.rz-message').filter({hasText:'Estação salva'}).waitFor();await esc();
  await q('.ep-image[aria-label*="Buriti"]').waitFor();
  await click('.ep-framebar .ep-switch button:last-child');
  await click('.ep-actions .ep-gold');await q('.fs-pane:not([hidden]) select').first().waitFor();await esc();
  await click('.ep-face');await q('.fs-face').first().waitFor();await esc();
  for(const [key,panel] of [['field','.dc-book'],['explore','.hz-book'],['g27','.ea-field-dialog']]){
   await click('.ep-book.ep-'+key);await q(panel).waitFor();await esc()
  }
  await click('.ep-tools .ep-tool:first-child');await q('.fr-dialog').waitFor();await esc();
  await settings();await click('.ep-shortcuts button:first-child');await q('.ea-access-grid').waitFor();
  await button('Perfil').click();await q('.ep-frame .fs-postcard').waitFor();
  await page.evaluate(()=>{showcaseQA.profile.username='PerfilComNomeBemComprido';document.documentElement.dataset.theme='light'});
  await switchLanguage(page,'EN');await q('.ep-actions .ep-gold').getByText('Customize').waitFor();
  for(const w of [1366,850,390,320])await fit(w);
  await organize();await q('.ep-dialog-top').getByText('Arrange showcase').waitFor();await fit(320);
  await page.evaluate(()=>showcaseQA.fault='vitrine_conflict');await double(q('.ep-save .ep-gold'));
  await q('.ep-warning').filter({hasText:'another tab'}).waitFor();await hide();
  await page.evaluate(()=>{
   const p=showcaseQA.profile;
   p.insignias=[];p.seals=[];p.owned_seals=[];p.ranked_rating=null;
   p.vitrine={revision:0,cover:'station',badges:[],favorite:null}
  });
  await settings();await click('.ep-shortcuts button:first-child');await q('.ea-access-grid').waitFor();
  await click('[data-page=profile]');await q('.ep-empty').waitFor();
  assert.equal(await q('.ep-more').count(),2);await fit(320);await fit(1366);
  await visit();await q('.ea-field-dialog .ep-land').waitFor();
  assert.equal(await q('.ea-field-dialog .ep-case').count(),0);
  await esc();
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('PASS vitrine · PT/EN, 13 viewports, 200%, owner and public, empty, settings, save, retry, stale tab, wardrobe and journals')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
