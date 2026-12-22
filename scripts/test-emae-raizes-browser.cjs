// Render the real app with local RPC fixtures. No external writes.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function roots(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const character={body:'fem',mao:'camera',cabeca:'chapeu',outfit:'colete',scene:0};
 const goals={ipe:[5,10,20,35,50],araucaria:[5,10,25,50,100],vitoria:[5,10,15,20,30],
  mandacaru:[5,10,25,60,120],bromelia:[5,10,18,28,40],buriti:[5,10,20,35,60],quaresmeira:[10,25,50,100,200]};
 const plants=Object.fromEntries(Object.entries(goals).map(([id,a],i)=>{
  const stage=[5,2,1,3,1,2,4][i];return [id,{value:a[stage-1]+1,stage,goals:a}]
 }));
 plants.buriti.regions=[1,2,3,5,6];
 const state=window.rootQA={save:[],fail:false,error:false,report:{plant:null,level:20,photos:1,mast:1,books:2,biomes:3,matches:5,night:false,habitat:'pantanal',plants}};
 api.rpc=async(name,args={})=>{
  if(name==='app_public_profile')return {data:{ok:true,username:args.p_username,is_me:true,character,account_level:20,cards_public:false,showcase:[]}};
  if(name==='app_field_rewards')return {data:{wear:{visitor:'capivara'},owned:{capivara:1},progress:{},prices:{}}};
  if(name==='app_field_display')return {data:{[args.p_names[0]]:{visitor:'capivara'}}};
  if(name!=='app_field_station')return rpc(name,args);
  if(state.fail)return {error:{message:'offline'}};
  if(args.p_plant){
   state.save.push(args);await new Promise(r=>setTimeout(r,100));
   if(state.error)return {error:{message:'retry'}};
   Object.assign(state.report,{plant:args.p_plant,night:args.p_night,habitat:args.p_habitat,stage:plants[args.p_plant].stage})
  }
  const out=structuredClone(state.report);
  if(args.p_username){delete out.plants;delete out.biomes;delete out.matches}
  return {data:out}
 }
}
(async()=>{
 const b=await chromium.launch(),page=await b.newPage({viewport:{width:1300,height:880},hasTouch:true,reducedMotion:'reduce'});
 try{
  const errors=[],writes=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await routeApp(page,writes,roots);
  page.setDefaultTimeout(6800);
  const q=s=>page.locator(s),tap=s=>q(s).first().click();
  const art=()=>q('.rz-land').first().evaluate(e=>e.toDataURL());
  const clicks=()=>page.evaluate(()=>rootQA.save);
  const snap=async k=>{if(process.env.WL_ARTIFACTS)await q('.rz-station').last().screenshot({path:path.join(process.env.WL_ARTIFACTS,k+'.png')})};
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await tap('.ea-player .fs-avatar');await q('.rz-picks').waitFor();await page.evaluate(()=>document.fonts.ready);
  for(let width of [1300,990,768,600,435,390,350,320]){
   await page.setViewportSize({width,height:850});
   await page.waitForTimeout(55);
   const bad=await page.evaluate(()=>[...document.querySelectorAll('.rz-station,.rz-station button,.rz-controls')].filter(e=>e.clientWidth&&
    (e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)).map(e=>[e.className,e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]));
   assert.deepEqual(bad,[],String(width)+' '+JSON.stringify(bad));
   if([1300,390,320].includes(width))await snap('roots-'+width)
  }
  assert.equal(await q('.rz-picks button').count(),7);
  await tap('.rz-more summary');
  const drawings=new Set();
  for(let i=0;i<7;i++){
   await q('.rz-picks button').nth(i).click();
   for(let j=0;j<6;j++){
    await q('.rz-levels').first().locator('button').nth(j).click();drawings.add(await art());
    assert.ok(await q('.rz-submit').count()===0)
   }
  }
  assert.equal(drawings.size,42,'All plant stages have distinct drawings');
  const levels=new Set();
  for(let i=0;i<8;i++){await q('.rz-levels').last().locator('button').nth(i).click();levels.add(await art())}
  assert.equal(levels.size,8);
  assert.deepEqual(await clicks(),[]);
  await tap('.rz-preview button');await tap('.rz-more summary');
  await tap('[data-plant=buriti]');assert.equal(await q('.rz-measure').count(),2);
  await tap('[data-plant=bromelia]');await tap('.rz-day');
  await page.evaluate(()=>rootQA.error=true);await tap('.rz-submit');await q('.rz-save').filter({hasText:'conexão'}).waitFor();
  await page.evaluate(()=>rootQA.error=false);
  await q('.rz-submit').evaluate(e=>{e.click();e.click()});
  await q('.rz-submit:disabled').filter({hasText:'Estação salva'}).waitFor();
  assert.equal((await clicks()).length,2);
  assert.deepEqual((await clicks())[1],{p_plant:'bromelia',p_night:true,p_habitat:'pantanal'});
  const saved=await art();
  await page.getByRole('button',{name:'Ver perfil público',exact:true}).first().click();
  await q('dialog[open] .rz-land').waitFor();await page.waitForTimeout(120);
  assert.equal(await q('dialog[open] .rz-controls').count(),0);
  assert.ok(saved===await q('dialog[open] .rz-land').evaluate(e=>e.toDataURL()),'public image must match');
  await snap('roots-public');
  await page.keyboard.press('Escape');
  const tab=async name=>tap('.ea-sections [data-page='+name+']');
  await tab('access');await page.evaluate(()=>rootQA.fail=true);await tab('profile');
  await page.getByRole('button',{name:'Tentar novamente',exact:true}).last().waitFor();
  await page.evaluate(()=>rootQA.fail=false);await page.getByRole('button',{name:'Tentar novamente',exact:true}).last().click();
  await q('.rz-land').waitFor();assert.ok(saved===await art(),'reload mismatch');
  await tab('access');await page.evaluate(()=>rootQA.report.level=50);await tab('profile');
  await q('.rz-sites button').last().click();await tap('.rz-submit');
  await q('.rz-submit:disabled').filter({hasText:'Estação salva'}).waitFor();
  assert.equal((await clicks())[2].p_habitat,'mata');
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Raízes · 42 plant stages, 8 levels, 8 widths, day/night, public image, preview, error recovery, double click and second station')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
