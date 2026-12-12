const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.min.js'),'utf8');
const slice=(from,to)=>{const a=app.indexOf(from),b=app.indexOf(to,a+1);assert.ok(a>=0&&b>a);return app.slice(a,b)};
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://wildlens.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="root"></div>'}));
 await page.goto('http://wildlens.test/');
 for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
 await page.addScriptTag({content:`
 const {useState,useEffect}=React;
 const h=React.createElement;
 let count=1, fail=false, calls=[], navigation=null;
 const db={from:n=>({select:()=>n==='pack_openings'?Promise.resolve({count}):({order:()=>({limit:async()=>({data:[]})})})}),rpc:async(name,args)=>{calls.push({name,args});return {error:fail?{message:'network'}:null}}};
 const conservLabel=(status,lang)=>status;
 const rarityOf=tier=>RARITY[tier]||RARITY.comum;
 `+'const '+slice('RARITY={','const SCRAP=')+`
 const CardFace=({c})=>h('div',{className:'tcard'},c.common_name),WildLensMark=()=>null,WildLensWordmark=()=>null;
 `+slice('function PackStage(','function CrachaBody(')+slice('function ReturnQuestion(','function AdminFocusPicker(')+`
 const root=ReactDOM.createRoot(document.getElementById('root'));
 function pack(lang,n=5,known=true){const cards=Array.from({length:n},(_,i)=>({card_id:'id'+i,species_id:'sp'+i,common_name:'Animal '+i,scientific_name:'Species '+i,family:'Family '+i,primary_biome:'Pantanal',conservation_status:'LC',rarity_tier:['comum','incomum','rara','lendaria','lendaria_reversa'][i],alt_art:i===0}));root.render(h(PackReveal,{key:lang+count+n,cards,lang,onNavigate:v=>navigation=v,summary:{newIds:['sp0'],names:['Animal 0'],alts:[],discoveries:['id0'],discoveriesKnown:known},coins:0,onClose:()=>{}}))}
 function feedback(lang){root.render(h(FeedbackTab,{key:lang,lang}))}
 `});
 await page.evaluate(()=>pack('pt'));
 assert.equal(await page.getByRole('button',{name:'Jogar com estas 5 cartas'}).count(),0);
 await page.getByRole('button',{name:'Romper o lacre'}).click();
 await page.getByText('Raridade da carta: Comum',{exact:true}).waitFor();
 await page.getByText('Arte alternativa',{exact:true}).waitFor();
 await page.getByText('Conheça esta espécie',{exact:true}).click();
 await page.getByText('Species 0',{exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Ver na Enciclopédia'}).count(),0);
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'Próxima carta'}).click();
 await page.getByText('Raridade da carta: Lendária reversa',{exact:true}).waitFor();
 assert.equal(await page.locator('.pack-rarity-celebrate').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.getByRole('button',{name:'Ver resumo'}).click();
 await page.getByRole('button',{name:'Jogar com estas 5 cartas'}).click();
 assert.equal(await page.evaluate(()=>navigation),'jogar');
 assert.equal(await page.evaluate(()=>localStorage.getItem('wl_lastteam')),'["id0","id1","id2","id3","id4"]');
 await page.evaluate(()=>{count=2;pack('en')});
 await page.getByRole('button',{name:'Reveal all'}).click();
 await page.getByText('5 cards received',{exact:false}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Play with these 5 cards'}).count(),0);
 assert.equal(await page.getByText('First species record',{exact:true}).count(),1);
 assert.equal(await page.getByText('Additional specimen',{exact:true}).count(),4);
 assert.equal(await page.locator('.pack-rarity-label').count(),5);
 assert.equal(await page.locator('.pack-rarity-celebrate').count(),0);
 await page.getByText('Card rarity: Reverse legendary',{exact:true}).waitFor();
 await page.getByText('Meet this species',{exact:true}).click();
 await page.getByText('Species 0',{exact:true}).waitFor();
 await page.getByRole('button',{name:'View in the Encyclopedia'}).click();
 assert.equal(await page.evaluate(()=>navigation),'especies');
 assert.equal(await page.evaluate(()=>window.__focusSpecies),'Animal 0');
 await page.evaluate(()=>pack('pt',4,false));
 await page.getByRole('button',{name:'Revelar todas'}).click();
 await page.getByText('Cartas recebidas; não foi possível confirmar quais espécies são inéditas.').waitFor();
 assert.equal(await page.getByText('Exemplar adicional',{exact:true}).count(),0);
 await page.evaluate(()=>feedback('en'));
 await page.locator('form textarea').fill('Explore more');
 await page.evaluate(()=>{fail=true});
 await page.getByRole('button',{name:'Send answer'}).click();
 await page.getByRole('alert').waitFor();
 await page.evaluate(()=>{fail=false});
 await page.getByRole('button',{name:'Send answer'}).click();
 await page.getByText('Answer received. Thank you!').waitFor();
 const calls=await page.evaluate(()=>window.eval('calls'));
 assert.equal(calls.length,2);assert.equal(calls[1].args.p_context.question,'return_intent_v1');
 assert.deepEqual(errors,[]);
 console.log('Chromium: pack reveal, five-card navigation, later pack, feedback retry passed (mock backend and card rendering).');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
