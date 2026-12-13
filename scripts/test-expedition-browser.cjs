const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Page error:',e.message)});
 await page.route('http://wildlens.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div class="revista-shell"><main class="revista-page" data-view="expedition"><div id="root"></div></main></div>'}));
 await page.goto('http://wildlens.test/');
 for(const f of ['styles.css','field-journal.css','shop-and-album.css','revista.css','field-notebook.css','clean-interface.css'])await page.addStyleTag({content:read(f)});
 for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
 await page.addScriptTag({content:`
 const h=React.createElement, PixelCharacter=()=>null;
 const calls=[],starts=[];let active=null,used=0,finished=0,failStart=true,last=null;
 const routes=[{id:'river',biome:'Pantanal',minutes:15,base:40},{id:'forest',biome:'Pantanal',minutes:30,base:45},{id:'atlantic',biome:'Mata Atlântica',minutes:15,base:40}];
 const status=()=>({now:new Date().toISOString(),reset:new Date(Date.now()+86400000).toISOString(),routes,owned:['binoculars'],price:5,used,finished,active,last});
 const db={rpc:async(name,args={})=>{
  calls.push({name,args});
  if(name==='app_expedition_history')return {data:{total:1,stats:{outings:1,registered:1,biomes:1},items:[{day:'2026-12-01',trail:'river',biome:'Pantanal',registered:true,species:'Capivara',source:'timed'}]}};
  if(name==='app_species_field_history')return {data:{total:0,unresolved:0,items:[]}};
  if(name!=='app_timed_expedition')throw Error('unexpected RPC');
  const action=args.p_action||'status';
  if(action==='preview'){const [strategy,gear,weather]=args.p_tactic.split('/');return {data:{...status(),preview:{trail:args.p_trail,gear,strategy,weather,chance:45,minutes:15,hits:0,knowledge:0,strategy_bonus:5,gear_bonus:0}}}}
  if(action==='start_v2'){starts.push(args.p_id);if(failStart){failStart=false;return {error:{message:'network'}}}used++;active={id:args.p_id,trail:args.p_trail,ready:new Date(Date.now()-1000).toISOString(),chance:45,preparation:{gear:'binoculars',strategy:'observe'}};return {data:status()}}
  if(action==='reveal'){if(args.p_id!==active.id)throw Error('wrong id');active=null;finished++;last={card:'new-card',species:'Capivara'};return {data:status()}}
  return {data:status()};
 }};
 `+['expedition-planning.js','habitat-guidance.js','field-observation.js','expedition-diary.js','species-field-diary.js','field-journal.js'].map(read).join('\n')+`
 goalReadAll=async(table)=>({data:table==='v_species_catalog'?[{species_id:'1776dc0c-d52a-40ef-8fae-b006ff501371',common_name:'Capivara de nome extremamente comprido para testar a largura',biomes:['Pantanal']}]:[]});
 const root=ReactDOM.createRoot(document.getElementById('root'));
 root.render(h(FieldExpedition,{userId:'test-user',lang:'pt',openCollection:()=>{},onChanged:()=>{}}));
 `});
 const start=page.getByRole('button',{name:'Iniciar expedição',exact:true});
 await page.locator('.expedition-scene-preview .field-scene').waitFor();
 await page.locator('.expedition-scene-title').getByText('Margem do rio',{exact:true}).waitFor();
 await start.waitFor();
 await page.waitForFunction(()=>!document.querySelector('.expedition-primary')?.disabled);
 for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768]]){
  await page.setViewportSize({width,height});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  const bounds=await start.boundingBox();assert.ok(bounds&&bounds.y+bounds.height<=height,'start outside viewport '+width+'x'+height);
  const selects=await page.locator('.expedition-selects select').evaluateAll(els=>els.every(e=>e.getBoundingClientRect().width<=e.parentElement.getBoundingClientRect().width+1));
  assert.equal(selects,true);
 }
 await page.setViewportSize({width:390,height:844});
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
 await page.getByText('Última saída',{exact:true}).click();
 await page.getByText('Carta adicionada à coleção · Capivara',{exact:true}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('Compact expedition: four viewports, selectors, inhabitants, diary, failed start, recovery with same id, reveal passed (mock backend).');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
