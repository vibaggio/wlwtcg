// Local HTML and React tree. No network service or account.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function service(){
 const api=supabase.createClient(),f=api.from,r=api.rpc;
 const d=window.luz={currency:'petals',balance:130,camera:true,canBuy:true,showShop:true,fieldEdition:1,
   owned:{'sol-ipe':1,'sol-tucano':1},wear:{reaction:'sol-tucano'},prices:{'sol-serra':50,'sol-morfo':60,'sol-arara':20},progress:{
   'sol-ipe':[3,1],'sol-igapo':[3,12],'sol-luar':[3,30],'sol-flor':[0,1],'sol-onda':[4,5],'sol-astro':[0,1],
   'sol-tucano':[4,1],'sol-lontra':[0,8],'sol-sapo':[4,21]},insects:[true,true,false],biomes:{}};
 api.from=table=>{
   const q=f(table),then=q.then;
   q.then=(yes,no)=>then(resp=>{
    if(table==='achievements')resp.data=[{id:'1',category:'colecao',condition_type:'species_percent',title:'Metade das espécies',description:'Tenha 50% de todas as espécies.',target_value:50,reward_currency:100}];
    if(table==='user_achievements')resp.data=[{achievement_id:'1',progress:12}];
    return yes(resp)},no);return q
 };
 api.rpc=async(name,args={})=>{
  if(name!=='app_field_rewards')return r(name,args);
  if(args.p_action==='equip'){
   if(!d.owned[args.p_item])throw Error('locked');
   d.wear[FieldRewards.entries[args.p_item].slot]=args.p_item
  }
  if(args.p_action==='buy_petals')throw Error('unexpected purchase');
  return {data:structuredClone(d)}
 };
}
(async()=>{
 const b=await chromium.launch();
 try{
 const page=await b.newPage({viewport:{width:1200,height:900}}),errors=[],writes=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(6000);
 await routeApp(page,writes,service);await page.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
 await page.goto(origin);const q=s=>page.locator(s);
 await q('.ea-player').first().click();
 await page.getByRole('button',{name:'Conquistas',exact:true}).first().click();
 await q('.sol-field button').waitFor();
 assert.equal(await q('.ea-award').count(),10);
 assert.match(await q('.ea-awards').innerText(),/12% \/ 50%/);
 await q('.sol-field button').click();await q('.ea-award').first().waitFor();
 assert.equal(await q('.ea-award').count(),9);
 assert.equal(await q('.ea-award button').count(),8);
 assert.doesNotMatch(await q('.ea-awards').innerText(),/Céu de festa/);
 const shot=async name=>{if(process.env.WL_ARTIFACTS)await page.screenshot({path:process.env.WL_ARTIFACTS+'/'+name+'.png'})};
 await page.evaluate(()=>scrollTo(0,0));await shot('metas');
 for(const w of [320,360,390,768,1200]){
  await page.setViewportSize({width:w,height:850});
  for(const theme of ['light','dark']){
   await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   assert.deepEqual(await q('.ea-awards,.ea-award,.sol-topics,.sol-field').evaluateAll(list=>list.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className)),[]);
   if(w===360&&theme==='dark'){await page.waitForTimeout(500);await shot('celular')}
  }
 }
 const card=name=>q('.ea-award').filter({hasText:name});
 await card('Gotas no rio').locator('button').click();
 await q('.fr-dialog .sol-onda').waitFor();
 assert.equal(await q('[data-item="sol-astro"]').count(),0);
 await q('.fr-again').click();await shot('ondas');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await q('.sol-move').first().evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.keyboard.press('Escape');
 await card('Ipê em flor').locator('button').click();await q('.fr-dialog .fr-primary').click();
 await page.waitForFunction(()=>luz.wear.display==='sol-ipe');await shot('ipe');
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{luz.owned['sol-astro']=1;luz.progress['sol-astro']=[1,1];FieldRewards.notify()});
 await card('Céu de festa').locator('button').click();await q('.fr-dialog .sol-astro').waitFor();await page.keyboard.press('Escape');
 await page.evaluate(()=>{
  const host=document.createElement('div');document.body.append(host);
  const rpc=async(name,args)=>{window.last=args.p_item;return {data:{available:true,enabled:true,ready:true,rival:'sol-sapo',sent:!!args.p_item,ttl:7000}}};
  ReactDOM.createRoot(host).render(React.createElement(FieldRewards.Provider,{lang:'pt',account:'test',view:'conquistas',profile:{}},
   React.createElement(FieldRewards.Signal,{game:'duo',client:{rpc}})))
 });
 await q('.fr-signals button').first().click();
 assert.match(await q('.fr-signals [role=status]').innerText(),/Que rodada!/);
 await q('.fr-choices button').filter({hasText:'Conta mais!'}).click();
 await page.waitForFunction(()=>last==='sol-tucano');
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 console.log('PASS Luz de campo, 5 larguras, 2 temas, prévia, equipamento, surpresa, movimento e duelo');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
