// Use the shipped client with a synthetic profile. No purchases or live writes.
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
function setup(){
 const client=supabase.createClient(),rpc=client.rpc;
 const d=window.rios={riverEdition:1,riverBiomes:{Pantanal:5,Cerrado:2},riverSteps:[true,false],currency:'petals',balance:310,canBuy:true,showShop:true,prices:{
  'rio-linho':35,'rio-ladrilho':55,'rio-vitral':45,'rio-sol':30,
  'rio-ra':15,'rio-gota':5,'sol-ipe':10,'onca':1},owned:{'rio-gota':1},wear:{},progress:{},insects:[],biomes:{}};
 window.actions=[];
 client.rpc=async(n,args={})=>{
  if(n==='app_my_access')return {data:{show_purchases:true,allow_purchases:true}};
  if(n==='app_my_character')return {data:{currency:'petals',balance:310,items:[{key:'comum',owned:true,slot:'outfit',price:0,name:'Roupa'}],character:{outfit:'comum'}}};
  if(n==='app_public_profile')return {data:{ok:true,username:args.p_username,is_me:true,showcase:[],account_level:5,vitrine:{cover:'portrait',revision:1}}};
  if(n==='app_field_station')return {data:{plant:'ipe',night:false,level:55,stage:3,photos:3,books:2,mast:1,habitat:'pantanal',
    plants:Object.fromEntries(['ipe','araucaria','vitoria','bromelia','buriti','mandacaru','quaresmeira'].map(k=>[k,{goals:[5,10,20,35,50],value:21,stage:3}]))}};
  if(n!=='app_field_rewards')return rpc(n,args);
  const {p_action:a,p_item:k}=args;
  EmaeRios.ids.forEach((id,i)=>d.progress[id]=[i===0?2:1,[2,2,2,2,4,3,10,6,12,6][i]]);
  if(!['today','view'].includes(a)){
   actions.push([a,k]);if(a!=='equip'||!d.owned[k])throw Error('not allowed');
   d.wear[FieldRewards.entries[k].slot]=k
  }
  return {data:structuredClone(d)};
 }
}
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage({viewport:{width:360,height:812},hasTouch:true,reducedMotion:'reduce'}),q=s=>p.locator(s),writes=[],errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.setDefaultTimeout(6500);
  await routeApp(p,writes,setup);
  await p.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
  await p.goto(origin);await q('.ea-player').first().tap();
  await p.getByRole('button',{name:'Conquistas',exact:true}).first().tap();
  await q('.rio-strip button').tap();
  await q('.ea-award').first().waitFor();
  assert.equal(await q('.ea-award').count(),10);
  assert.match(await q('.ea-awards').innerText(),/Só falta fotografar/);
  assert.deepEqual(await p.evaluate(()=>FieldRewards.stock(rios).map(e=>e.id).sort()),['rio-ladrilho','rio-linho','rio-sol','rio-vitral']);
  for(const width of [320,360,390,430,768,1280]){
   await p.setViewportSize({width,height:810});
   for(const theme of ['dark','light']){
    await p.evaluate(x=>document.documentElement.dataset.theme=x,theme);
    assert.deepEqual(await q('.rio-strip,.ea-awards,.ea-award,.ea-prize,.ea-award-id,.sol-topics').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className)),[]);
   }
  }
  await p.setViewportSize({width:320,height:710});
  for(const item of await p.evaluate(()=>EmaeRios.ids.map(id=>FieldRewards.entries[id].name[0]))){
   await q('.ea-award').filter({hasText:item}).locator('button').tap();
   await q('.fr-dialog[open] .rio-earned').waitFor();
   assert.doesNotMatch(await q('.fr-story').innerText(),/Comprar|Pétalas/);
   assert.deepEqual(await q('.fr-identity,.fr-dialog,.fr-scroll,.fr-story,.fr-main').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className)),[]);
   if(item==='Tamanduá-mirim'){
    assert.equal(await q('.rio-biomes li').count(),6);
    assert.match(await q('.rio-biomes li[data-ready=true]').innerText(),/Pantanal.*3\/3/s);
   }
   if(item==='Primeira nascente'){
    await q('.fr-identity .rio-sign').waitFor();await q('.fr-primary').tap();
    await p.waitForFunction(()=>rios.wear.signature==='rio-gota')
   }
   await p.keyboard.press('Escape')
  }
  await q('.ea-player').first().tap();await q('.ep-who .rio-sign').waitFor();
  await q('.ea-tabs [data-group=loja]').tap();await q('.ea-hub [data-to=loja]').tap();
  await q('[data-cosmetic=rio-linho]').waitFor();
  for(const id of ['rio-linho','rio-vitral','rio-ladrilho','rio-sol']){
   await q('[data-cosmetic='+id+']').tap();
   await q('[data-preview='+id+'] .fr-primary').waitFor();
   assert.match(await q('.fr-shop .fr-primary').innerText(),/Comprar por/);
   assert.equal(await q('[data-cosmetic=rio-ra],[data-cosmetic=rio-gota]').count(),0);
  }
  assert.deepEqual(await p.evaluate(()=>actions),[['equip','rio-gota']]);assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Rios de Dentro · 10 metas, 4 peças de loja, cotação indevida, perfil, 6 larguras, 2 temas');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
