const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Page error:',e.message)});
 await page.route('http://wildlens.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div class="revista-shell"><main class="revista-page" data-view="expedition"><div id="root"></div></main></div>'}));
 await page.route('http://wildlens.test/brand/**',r=>r.fulfill({path:path.resolve(new URL(r.request().url()).pathname.slice(1))}));
 await page.goto('http://wildlens.test/');
 for(const f of ['styles.css','field-journal.css','shop-and-album.css','revista.css','field-notebook.css','clean-interface.css','app-experience.css','naturalismo.css','expedition-naturalismo.css'])await page.addStyleTag({content:read(f)});
 for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
 await page.addScriptTag({content:`
 const h=React.createElement, PixelCharacter=()=>null;
 const calls=[],starts=[];let active=null,used=0,finished=0,failStart=true,last=null;
 const routes=[{id:'river',biome:'Pantanal',minutes:15,base:40},{id:'forest',biome:'Pantanal',minutes:30,base:45},{id:'atlantic',biome:'Mata Atlântica',minutes:15,base:40},
  ...[['savanna','Cerrado'],['canopy','Amazônia'],['scrub','Caatinga'],['grassland','Pampa']].map(([id,biome])=>({id,biome,minutes:15,base:40}))];
 const status=()=>({now:new Date().toISOString(),reset:new Date(Date.now()+86400000).toISOString(),routes,owned:['binoculars'],price:5,used,finished,active,last});
 const db={rpc:async(name,args={})=>{
  calls.push({name,args});
  if(name==='app_expedition_history')return {data:{total:1,stats:{outings:1,registered:1,biomes:1},items:[{day:'2026-12-01',trail:'river',biome:'Pantanal',registered:true,species:'Capivara',source:'timed'}]}};
  if(name==='app_species_field_history')return {data:{total:0,unresolved:0,items:[]}};
  if(name!=='app_timed_expedition')throw Error('unexpected RPC');
  const action=args.p_action||'status';
  if(action==='preview'){const [strategy,gear,weather]=args.p_tactic.split('/');return {data:{...status(),preview:{trail:args.p_trail,gear,strategy,weather,chance:45,minutes:15,hits:0,knowledge:0,strategy_bonus:5,gear_bonus:0}}}}
  if(action==='start_v2'){starts.push(args.p_id);if(failStart){failStart=false;return {error:{message:'network'}}}used++;active={id:args.p_id,trail:args.p_trail,ready:new Date(Date.now()-1000).toISOString(),chance:45,preparation:{gear:'binoculars',strategy:'observe'}};return {data:status()}}
  if(action==='decide'){if(args.p_id!==active.id)throw Error('wrong id');active={...active,event:null};return {data:status()}}
  if(action==='reveal'){if(args.p_id!==active.id)throw Error('wrong id');active=null;finished++;last={card:'new-card',species:'Capivara'};return {data:status()}}
  return {data:status()};
 }};
 `+['expedition-planning.js','habitat-guidance.js','field-observation.js','expedition-diary.js','species-field-diary.js','field-journal.js'].map(read).join('\n')+`
 goalReadAll=async(table)=>({data:table==='v_species_catalog'?[{species_id:'1776dc0c-d52a-40ef-8fae-b006ff501371',common_name:'Capivara de nome extremamente comprido para testar a largura',biomes:['Pantanal']}]:[]});
 const root=ReactDOM.createRoot(document.getElementById('root'));
 root.render(h(FieldExpedition,{userId:'test-user',lang:'pt',openCollection:()=>{},onChanged:()=>{}}));
 `});
 const capture=async name=>{if(process.env.WL_ARTIFACTS)await page.screenshot({path:path.join(process.env.WL_ARTIFACTS,'trail-'+name+'.png'),animations:'disabled'})};
 const start=page.getByRole('button',{name:'Iniciar expedição',exact:true});
 await page.locator('.expedition-scene-preview .field-scene').waitFor();
 await page.locator('.expedition-scene-title').getByText('Margem do rio',{exact:true}).waitFor();
 await start.waitFor();
 await page.waitForFunction(()=>!document.querySelector('.expedition-primary')?.disabled);
 for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768]]){
  await page.setViewportSize({width,height});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  await page.evaluate(()=>document.fonts.ready);
  await capture(width);
  const bounds=await start.boundingBox();assert.ok(bounds&&bounds.y+bounds.height<=height,'start outside viewport '+width+'x'+height);
  const selects=await page.locator('.expedition-selects select').evaluateAll(els=>els.every(e=>e.getBoundingClientRect().width<=e.parentElement.getBoundingClientRect().width+1));
  assert.equal(selects,true);
 }
 await page.setViewportSize({width:390,height:844});
 const atlas=page.getByRole('button',{name:'Mapa de trilhas',exact:true});
 await atlas.click();
 await page.getByRole('dialog').waitFor();
 await capture('map');
 assert.equal(await page.locator('.trail-site').count(),7);
 await page.keyboard.press('Escape');
 assert.equal(await atlas.evaluate(el=>document.activeElement===el),true);
 for(const id of ['forest','atlantic','canopy','savanna','scrub','grassland','river']){
   await atlas.click();
   await page.locator('.trail-site').nth(await page.evaluate(id=>routes.findIndex(r=>r.id===id),id)).click();
   const scene=page.locator('.field-scene[data-trail="'+id+'"]');
   await scene.waitFor();
   assert.ok(await scene.evaluate((el,id)=>getComputedStyle(el).backgroundImage.includes('/'+id+'.webp'),id));
   assert.equal(await page.locator('.expedition-selects select').nth(1).inputValue(),id);
   await page.evaluate(async id=>{const img=new Image();img.src='brand/trilhas/'+id+'.webp';await img.decode()},id);
 }
 assert.equal(await page.evaluate(()=>starts.length),0);
 await page.getByLabel('Bioma',{exact:true}).selectOption('Mata Atlântica');
 await page.getByLabel('Trilha',{exact:true}).selectOption('atlantic');
 await page.getByLabel('Bioma',{exact:true}).selectOption('Pantanal');
 await page.getByLabel('Trilha',{exact:true}).selectOption('river');
 await page.getByLabel('Equipamento',{exact:true}).selectOption('binoculars');
 await page.getByLabel('Estratégia',{exact:true}).selectOption('observe');
 await page.getByRole('button',{name:'Habitantes',exact:true}).click();
 await page.getByText('Possíveis habitantes desta trilha',{exact:true}).waitFor();
 await page.getByText('Capivara de nome extremamente comprido para testar a largura',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.getByRole('button',{name:'Meu diário',exact:true}).click();
 await page.getByText('Registro fotográfico obtido · Capivara',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Meu diário',exact:true}).click();
 await start.click();
 await page.getByText('Não foi possível confirmar a partida.',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>starts.length),1,'start must reach the RPC before showing a network error');
 assert.equal(await page.evaluate(()=>used),0,'failed request must not consume an outing');
 await page.getByRole('button',{name:'Tentar novamente',exact:true}).click();
 await start.click();
 await page.getByRole('button',{name:'Revelar registro',exact:true}).click();
 assert.equal(await page.evaluate(()=>starts.length),2);
 assert.equal(await page.evaluate(()=>starts[0]===starts[1]),true);
 assert.equal(await page.evaluate(()=>used),1);
 await page.getByText('Última saída',{exact:true}).waitFor();
 await page.getByText('Carta adicionada à coleção · Capivara',{exact:true}).waitFor();
 await capture('result');
 assert.ok(await page.locator('.expedition-last summary').evaluate(el=>document.activeElement===el));
 await page.locator('.expedition-last summary').click();
 assert.equal(await page.locator('.expedition-last[open]').count(),0);
 await page.evaluate(()=>document.documentElement.dataset.theme='dark');
 const mount=async (key,event)=>page.evaluate(({key,event})=>{
   active=event?{id:key,trail:'atlantic',event,ready:new Date(Date.now()+820000).toISOString(),
      chance:42,preparation:{gear:'binoculars',strategy:'observe'}}:null;
   root.render(h(FieldExpedition,{key,userId:'test-user',lang:'en'}));
 },{key,event});
 await mount('dark',null);
 await page.getByRole('button',{name:'Trail map'}).waitFor();
 await page.setViewportSize({width:320,height:568});
 await page.getByLabel('Strategy',{exact:true}).selectOption('approach');
 await page.locator('.expedition-forecast').waitFor();
 await capture('dark');
 for(const [event,action,option] of [['fog','wait','Wait (+5 min)'],['rain','detour','Change viewpoint (−2 pp)']]){
   await mount('outing-'+event,event);
   await page.locator('.field-scene[data-trail="atlantic"]').waitFor();
   assert.equal(await page.locator('.expedition-plan').count(),0);
   await page.getByRole('button',{name:'Details',exact:true}).click();
   const extra=await page.locator('.expedition-extra').innerText();
   assert.match(extra,/Mountain slopes/);
   assert.match(extra,/Reveals the strategy clue/);
   assert.match(extra,/Scan visually/);
   await capture(event);
   await page.getByRole('button',{name:option,exact:true}).click();
   await page.getByRole('timer').waitFor();
   assert.equal(await page.getByRole('button',{name:'Reveal result'}).count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   assert.deepEqual(await page.evaluate(()=>calls.filter(c=>c.args.p_action==='decide').at(-1).args),
     {p_action:'decide',p_id:'outing-'+event,p_tactic:action});
   await capture('timer');
 }
 await page.evaluate(()=>{used=3;last={card:null}});
 await mount('limit',null);
 await page.getByText('Outings reset at midnight (Brasília).').waitFor();
 await page.getByText('Last outing').click();
 await page.getByText('The animal slipped away.').waitFor();
 assert.equal(await page.locator('.expedition-plan,.trail-open').count(),0);
 await page.evaluate(()=>{used=0;last=null;routes.length=0});
 await mount('empty',null);
 await page.getByText('No trails available right now.').waitFor();
 assert.equal(await page.locator('.expedition-primary').count(),0);
 console.log('Seven landscapes, map, focus, PT/EN, dark mode, restored gear and trail, weather decisions, timer, no card and locked departures passed.');
 assert.deepEqual(errors,[]);
 console.log('Compact expedition: four viewports, selectors, inhabitants, diary, failed start, recovery with same id, reveal passed (mock backend).');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
