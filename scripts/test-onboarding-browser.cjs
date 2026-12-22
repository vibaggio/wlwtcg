const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.min.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const shop=fs.readFileSync(path.join(__dirname,'..','shop-and-album.js'),'utf8');
const dialogSource=shop.slice(shop.indexOf('function PackOpeningDialog('),shop.indexOf('function PackShop(props)'));
assert.ok(dialogSource.startsWith('function PackOpeningDialog('));
// Test real inline styles (including startup/welcome CSS), not just isolated React.
const inlineStyles=[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m=>m[1]);
const journal=fs.readFileSync(path.join(__dirname,'..','field-journal.js'),'utf8');
const diaries=fs.readFileSync(path.join(__dirname,'..','expedition-diary.js'),'utf8');
const goalSource=journal.slice(journal.indexOf('function calculateAlbumGoal('),journal.indexOf('function AlbumGoalToday('));
const slice=(from,to)=>{const a=app.indexOf(from),b=app.indexOf(to,a+1);assert.ok(a>=0&&b>a);return app.slice(a,b)};
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://wildlens.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="root"></div>'}));
 await page.route('http://wildlens.test/brand/packs/**',r=>{
   const name=new URL(r.request().url()).pathname.split('/').pop();
   return ['arara-fechado-v1.webp','arara-corpo-v2.webp','arara-aba-frente-v2.webp','arara-aba-verso-v2.webp'].includes(name)?r.fulfill({contentType:'image/webp',body:fs.readFileSync(path.join(__dirname,'..','brand','packs',name))}):r.abort();
 });
 await page.goto('http://wildlens.test/');
 assert.ok(inlineStyles.length>0,'production inline CSS included');
 for(const content of inlineStyles)await page.addStyleTag({content});
 await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'..','pack-envelope.css'),'utf8')});
 await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'..','pack-shop-overlay.css'),'utf8')});
 for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
 await page.addScriptTag({content:`
 const {useState,useEffect}=React;
 const h=React.createElement;
 let count=1, fail=false, calls=[], navigation=null, openingReads=0, openingReadError=false, openingDelay=0;
 const FIELD_TRAILS={river:['Margem do rio','Riverbank']},habitatRouteBiomes={river:'Pantanal'},expeditionGear={},fieldStrategies={};const habitatGuideCandidates=(r,catalog)=>r.id==='river'&&r.biome==='Pantanal'?catalog:[];
 const db={from:n=>({select:()=>n==='pack_openings'?({eq:(field,owner)=>({limit:async n=>{if(field!=='user_id'||owner!=='test-user'||n!==2)throw Error('incorrect opening scope');openingReads++;if(openingDelay)await new Promise(r=>setTimeout(r,openingDelay));return openingReadError?{data:null,error:{message:'network'}}:{data:Array.from({length:Math.min(count,n)},(_,i)=>({id:String(i)}))}}})}):({order:()=>({limit:async()=>({data:[]})})})}),rpc:async(name,args)=>{if(name==='app_timed_expedition')return {data:{routes:[{id:'river',biome:'Pantanal'}],active:null}};if(name==='app_expedition_history')return {data:{total:1,stats:{outings:1,registered:1,biomes:1},items:[{day:'2026-12-01',trail:'river',biome:'Pantanal',registered:true,species:'Capivara',source:'timed'}]}};if(name==='app_species_field_history')return {data:{total:1,unresolved:0,items:[{species_id:'1776dc0c-d52a-40ef-8fae-b006ff501371',common_name:'Capivara',scientific_name:'Hydrochoerus hydrochaeris',photographs:1,first_day:'2026-12-01',last_day:'2026-12-01',biomes:['Pantanal'],in_album:false}]}};calls.push({name,args});return {error:fail?{message:'network'}:null}}};
 let progressFail=false;
 const goalReadAll=async(table,cols,order,userId)=>{if(progressFail)throw Error('network');if(table==='album_entries'){if(userId!=='test-user')throw Error('owner');return {data:[{species_id:'sp0',biome:'Pantanal'}]}}return {data:Array.from({length:5},(_,i)=>({species_id:'sp'+i,common_name:'Animal '+i,biomes:['Pantanal'],family:'Family '+i}))}};
 const conservLabel=(status,lang)=>status;
 const rarityOf=tier=>RARITY[tier]||RARITY.comum;
 `+'const '+slice('RARITY={','const SCRAP=')+`
 const CardModal=({c,onClose,manage})=>h('div',{role:'dialog'},h('p',null,'Exact card: '+c.card_id+'; manage='+manage),h('button',{onClick:onClose},'Close specimen'));
 const CardFace=({c})=>h('div',{className:'tcard'},c.common_name),WildLensMark=()=>null,WildLensWordmark=()=>null;
 `+goalSource+diaries+'\n'+slice('function PackStage(','function CrachaBody(')+slice('function ReturnQuestion(','function AdminFocusPicker(')+`
 const shopH=h;
 `+dialogSource+`
 const root=ReactDOM.createRoot(document.getElementById('root'));
 function pack(lang,n=5,known=true,exchange=false,fromCollection=false,discoveryIds=['id0']){const cards=Array.from({length:n},(_,i)=>({card_id:'id'+i,species_id:'sp'+i,common_name:'Animal '+i,serial_number:100+i,scientific_name:'Species '+i,family:'Family '+i,primary_biome:'Pantanal',conservation_status:'LC',rarity_tier:['comum','incomum','rara','lendaria','lendaria_reversa'][i],alt_art:i===0}));root.render(h(PackReveal,{key:lang+count+n+discoveryIds.join(','),cards,lang,userId:'test-user',target:'biome:Pantanal',showExchange:exchange,fromCollection,goTrail:id=>navigation='trail:'+id,onOpenDiary:()=>navigation='diary',onNavigate:v=>navigation=v,summary:{newIds:['sp0'],names:['Animal 0'],alts:[],discoveries:discoveryIds,discoveriesKnown:known},coins:0,onClose:()=>navigation='closed'}))}
 function overlayPack(lang){
   const cards=[0,1,2].map(i=>({card_id:'overlay'+i,species_id:'sp'+i,common_name:'Animal '+i,scientific_name:'Species '+i,serial_number:100+i,family:'Family '+i,primary_biome:'Pantanal',conservation_status:'LC',rarity_tier:'comum'}));
   function Scene(){
     const [shown,show]=useState(false),sourceRef=React.useRef(null),returnRef=React.useRef(null),panelRef=React.useRef(null);
     return h('div',{className:'revista-shell'},h('main',{className:'revista-page'},h('section',{className:'wl-pack-catalog',inert:shown?'':undefined},h('h2',null,'Persistent shelf'),h('img',{src:'brand/packs/arara-fechado-v1.webp',ref:sourceRef,width:95,height:154,alt:''}),h('button',{ref:returnRef,onClick:()=>show(true)},'Buy fixture')),shown&&h(PackOpeningDialog,{lang,busy:false,onPause:()=>show(false),sourceRef,returnRef,panelRef},h(PackReveal,{cards,lang,coins:0,summary:{newIds:[],names:[],alts:[],discoveries:[],discoveriesKnown:true},onClose:()=>show(false)}))));
   }
   root.render(h(Scene));
 }
 function feedback(lang){root.render(h(FeedbackTab,{key:lang,lang}))}
 function showDiaryHub(){root.render(h(DiscoveryDiaryHub,{userId:'test-user',lang:'pt',onNavigate:key=>navigation=key,focusRequested:true,onHandled:()=>navigation='diary-focused'}))}
 `});
 // Exercise the real hinge inside the same modal that the shop uses.
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>overlayPack('pt'));
 await page.getByRole('button',{name:'Buy fixture'}).click();
 await page.locator('dialog.wl-pack-opening-dialog:modal').waitFor();
 const overlay=page.locator('dialog.wl-pack-opening-dialog');
 assert.equal(await overlay.evaluate(el=>getComputedStyle(el,'::backdrop').animationName),'wl-pack-backdrop-in');
 assert.equal(await overlay.locator('.wl-opening-stage').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 await page.waitForFunction(()=>{const images=[...document.querySelectorAll('dialog .wl-envelope-closed,dialog .wl-envelope-open,dialog .wl-envelope-face')];return images.length===4&&images.every(el=>el.complete&&el.naturalWidth===560)});
 for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   assert.equal(await overlay.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
   await page.waitForTimeout(400);
   const directory=path.join(__dirname,'..','qa-shop-screens');fs.mkdirSync(directory,{recursive:true});
   await page.screenshot({path:path.join(directory,'overlay-real-envelope-'+width+'.png')});
 }
 await page.setViewportSize({width:390,height:844});
 await overlay.getByRole('button',{name:'Romper o lacre'}).click();
 await overlay.locator('.wl-envelope-trigger.is-opening').waitFor();
 await overlay.getByRole('button',{name:'Próxima carta'}).waitFor();
 assert.deepEqual(await overlay.locator('.wl-single>.tcard').allTextContents(),['Animal 0']);
 await overlay.getByRole('button',{name:'Revelar todas'}).click();
 await overlay.getByRole('heading',{name:'Suas cartas'}).waitFor();
 assert.equal(await overlay.locator('.pack-grid .tcard').count(),3);
 await overlay.getByRole('button',{name:'Voltar',exact:true}).click();
 await overlay.waitFor({state:'detached'});
 assert.equal(await page.locator('.wl-pack-catalog h2').textContent(),'Persistent shelf');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('button',{name:'Buy fixture'}).click();
 await overlay.waitFor();
 assert.equal(await overlay.evaluate(el=>getComputedStyle(el,'::backdrop').animationName),'none');
 await page.keyboard.press('Escape');
 await overlay.waitFor({state:'detached'});
 console.log('PASS real hinge in native overlay, transparent stage, three viewports, summary, reduced motion');
 // Check the production art and the animated envelope on mobile and desktop.
 const captures=path.join(__dirname,'..','qa-shop-screens');fs.mkdirSync(captures,{recursive:true});
 const loaded=()=>page.waitForFunction(()=>{const images=[...document.querySelectorAll('.wl-envelope-closed,.wl-envelope-open,.wl-envelope-face')];return images.length===4&&images.every(el=>el.complete&&el.naturalWidth===560)});
 const seam=()=>page.locator('.wl-envelope-scene').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>pack('pt',3));await loaded();
 for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   assert.equal(await page.locator('.wl-opening-stage').evaluate(el=>el.scrollWidth>el.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1),false);
   await page.screenshot({path:path.join(captures,'envelope-closed-'+width+'.png'),animations:'disabled'});
 }
 await page.setViewportSize({width:390,height:844});
 const seal=page.getByRole('button',{name:'Romper o lacre'});
 assert.equal(await seal.evaluate(el=>document.activeElement===el),true);
 const closedSeam=await seam();
 await seal.press('Enter');
 await page.locator('.wl-envelope-trigger.is-opening').waitFor();
 assert.deepEqual(await seam(),closedSeam,'the envelope body and hinge axis must not move');
 assert.equal(await seal.isDisabled(),true);
 const hinge=await page.locator('.wl-envelope-flap').evaluate(el=>{
   const style=getComputedStyle(el),frames=el.getAnimations()[0].effect.getKeyframes();
   return {name:style.animationName,origin:style.transformOrigin,transformStyle:style.transformStyle,angles:frames.map(f=>f.transform),faceCount:el.querySelectorAll('.wl-envelope-face').length,backHidden:[...el.querySelectorAll('.wl-envelope-face')].every(face=>getComputedStyle(face).backfaceVisibility==='hidden')};
 });
 assert.equal(hinge.name,'wl-envelope-hinge-lift');
 assert.equal(parseFloat(hinge.origin.split(' ')[1]),0,'rotation axis is the top seam');
 assert.equal(hinge.transformStyle,'preserve-3d');
 assert.equal(hinge.faceCount,2);assert.equal(hinge.backHidden,true);
 assert.ok(hinge.angles.every(v=>/^rotateX\([0-9.]+deg\)$/.test(v)),'no translation or independent tear');
 assert.ok(hinge.angles.includes('rotateX(180deg)'),'flap reaches a fully open position');
 assert.equal(await page.locator('.wl-envelope-emerging[aria-hidden=true]').count(),1);
 await page.waitForTimeout(360);
 await page.screenshot({path:path.join(captures,'envelope-hinge-mid-390.png')});
 await page.waitForTimeout(480);
 await page.screenshot({path:path.join(captures,'envelope-opening-390.png')});
 await page.getByRole('button',{name:'Próxima carta'}).waitFor();
 assert.deepEqual(await page.locator('.wl-single>.tcard').allTextContents(),['Animal 0']);
 await page.getByRole('button',{name:'Revelar todas'}).click();
 await page.getByRole('heading',{name:'Suas cartas'}).waitFor();
 assert.equal(await page.locator('.pack-grid .tcard').count(),3);
 // OS reduced-motion preference may change while the animation is running.
 await page.evaluate(()=>pack('en',3));await loaded();
 await page.getByRole('button',{name:'Unseal pack'}).click();
 await page.locator('.wl-envelope-trigger.is-opening').waitFor();
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('button',{name:'Next card'}).waitFor();
 assert.equal(await page.locator('.wl-single').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.deepEqual(await page.locator('.wl-single>.tcard').allTextContents(),['Animal 0']);
 // A failed decorative image must not block the verified receipt.
 await page.evaluate(()=>pack('pt',4));await loaded();
 await page.locator('.wl-envelope-closed').dispatchEvent('error');
 await page.locator('.wl-envelope-trigger .wl-envelope-fallback').waitFor();
 await page.getByRole('button',{name:'Romper o lacre'}).click();
 await page.getByRole('button',{name:'Próxima carta'}).waitFor();
 assert.deepEqual(await page.locator('.wl-single>.tcard').allTextContents(),['Animal 0']);
 // The reverse face is also optional: missing art must not strand the receipt.
 await page.evaluate(()=>pack('en',4));await loaded();
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.locator('.wl-envelope-face-back').dispatchEvent('error');
 await page.getByRole('button',{name:'Unseal pack'}).click();
 await page.getByRole('button',{name:'Next card'}).waitFor();
 assert.deepEqual(await page.locator('.wl-single>.tcard').allTextContents(),['Animal 0']);
 console.log('PASS fixed-axis two-sided envelope hinge, responsive stage, keyboard, motion preference change and image failure');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>pack('pt'));
 await page.getByRole('checkbox',{name:'Pular animações'}).check();
 assert.equal(await page.locator('.pack-opening').evaluate(el=>el.classList.contains('pack-no-motion')),true);
 await page.getByRole('button',{name:'Romper o lacre'}).press('Enter');
 await page.getByRole('button',{name:'Próxima carta'}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Próxima carta'}).evaluate(el=>el===document.activeElement),true);
 assert.equal(await page.locator('.wl-single').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.getByRole('button',{name:'Revelar todas'}).press('Enter');
 await page.getByRole('heading',{name:'Suas cartas'}).waitFor();
 assert.equal(await page.getByRole('heading',{name:'Suas cartas'}).evaluate(el=>el===document.activeElement),true);
 assert.equal(await page.locator('.pack-front').count(),5);
 assert.deepEqual(await page.locator('.pack-front').evaluateAll(els=>els.map(el=>getComputedStyle(el).animationName)),Array(5).fill('none'));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>{count=3;pack('en')});
 await page.getByRole('button',{name:'Reveal all'}).click();
 await page.getByRole('heading',{name:'Your cards'}).waitFor();
 await page.evaluate(()=>{count=1;pack('pt')});
 assert.equal(await page.getByRole('button',{name:'Jogar com estas 5 cartas'}).count(),0);
 await page.getByRole('button',{name:'Romper o lacre'}).click();
 await page.getByText('Arte alternativa',{exact:true}).waitFor();
 await page.getByText('Conheça esta espécie',{exact:true}).click();
 await page.getByText('Species 0',{exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Ver na Enciclopédia'}).count(),0);
 // The card, frame and discovery note are siblings. Duplicate React keys used
 // to leave the previous specimen in the DOM when revealing the next one.
 for(let i=0;i<5;i++){
   const visible=page.locator('.wl-opening-stage .wl-single > .tcard');
   await page.locator('.wl-opening-stage [role=status]').filter({hasText:(i+1)+' / 5 · Animal '+i}).waitFor();
   assert.equal(await visible.count(),1,'exactly one card at reveal step '+i);
   assert.equal(await visible.textContent(),'Animal '+i);
   assert.equal(await page.locator('.wl-opening-stage .pack-rarity-label').count(),0);
   assert.equal(await page.locator('.wl-opening-stage .pack-card-identity').count(),i===0?1:0,'no empty wrapper without a frame or alternate art');
   if(i<4)await page.getByRole('button',{name:'Próxima carta',exact:true}).click();
 }
 await page.getByRole('button',{name:'Ver resumo'}).click();
 await page.getByRole('heading',{name:'Suas cartas'}).waitFor();
 assert.equal(await page.locator('.wl-single').count(),0,'no orphan reveal card after summary');
 assert.equal(await page.locator('.pack-grid .pack-rarity-label').count(),0);
 assert.equal(await page.locator('.pack-grid .pack-alternate-label').innerText(),'Arte alternativa');
 assert.deepEqual(await page.locator('.pack-grid .tcard').allTextContents(),Array.from({length:5},(_,i)=>'Animal '+i));
 const shortcut=page.getByRole('button',{name:'Jogar com estas 5 cartas'});
 await shortcut.waitFor();
 assert.equal(await shortcut.isVisible(),true);
 assert.ok(await shortcut.evaluate(el=>getComputedStyle(el.closest('.pack-play-next')).display!=='none'));
 for(const width of [320,390,768,1280]){
   await page.setViewportSize({width,height:844});
   assert.ok(await shortcut.isVisible(),'first pack shortcut visible with actual inline CSS at '+width);
 }
 await page.setViewportSize({width:390,height:844});
 console.log('PASS first pack shortcut visible with production inline CSS at four widths');
 const readsBefore=await page.evaluate(()=>openingReads);
 // Re-render the same card IDs with fresh arrays/callbacks: no new read or flicker.
 await page.evaluate(()=>{openingDelay=500;pack('pt')});
 await shortcut.waitFor();
 assert.equal(await page.evaluate(()=>openingReads),readsBefore);
 await shortcut.click();
 await page.evaluate(()=>{openingDelay=0});
 assert.equal(await page.evaluate(()=>navigation),'jogar');
 assert.equal(await page.evaluate(()=>localStorage.getItem('wl_lastteam')),'["id0","id1","id2","id3","id4"]');
 await page.evaluate(()=>{count=2;pack('en')});
 await page.getByRole('button',{name:'Reveal all'}).click();
 await page.getByText('5 cards received',{exact:false}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Play with these 5 cards'}).count(),0);
 assert.equal(await page.getByText('First species record',{exact:true}).count(),1);
 assert.equal(await page.getByText('Additional specimen',{exact:true}).count(),4);
 assert.equal(await page.locator('.pack-grid .pack-rarity-label').count(),0);
 assert.doesNotMatch(await page.locator('.pack-grid').innerText(),/Card rarity:/);
 assert.equal(await page.locator('.pack-grid .pack-alternate-label').innerText(),'Alternate art');
 await page.getByText('Meet this species',{exact:true}).click();
 await page.getByText('Species 0',{exact:true}).waitFor();
 await page.getByText('4 species from this pack may help your goal.').waitFor();
 await page.getByText('Where to explore next',{exact:true}).click();
 await page.getByRole('button',{name:'Plan this trail'}).click();
 assert.equal(await page.evaluate(()=>navigation),'trail:river');
 await page.getByRole('button',{name:'View my discovery diary'}).click();
 assert.equal(await page.evaluate(()=>navigation),'diary');
 assert.equal(await page.getByRole('button',{name:'Browse market'}).count(),0);
 await page.getByText('Inspect received specimens',{exact:true}).click();
 await page.locator('.pack-additional-list').getByText('Card rarity: Reverse legendary',{exact:true}).waitFor();
 await page.getByRole('button',{name:'View specimen Animal 2 #102'}).click();
 await page.getByText('Exact card: id2; manage=false',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Close specimen'}).click();
 await page.getByRole('button',{name:'Compare in collection'}).click();
 assert.equal(await page.evaluate(()=>navigation),'colecao');
 await page.getByText('4 potential album slots').click();
 await page.getByText('Animal 1 · Pantanal',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Follow my goal'}).click();
 assert.equal(await page.evaluate(()=>navigation),'hoje');
 await page.getByRole('button',{name:'View in the Encyclopedia'}).click();
 assert.equal(await page.evaluate(()=>navigation),'especies');
 assert.equal(await page.evaluate(()=>window.__focusSpecies),'Animal 0');
 await page.evaluate(()=>pack('pt',5,true,true,true));
 await page.getByRole('button',{name:'Revelar todas'}).click();
 await page.getByRole('button',{name:'Consultar mercado'}).click();
 assert.equal(await page.evaluate(()=>navigation),'mercado');
 await page.getByRole('button',{name:'Consultar trocas'}).click();
 assert.equal(await page.evaluate(()=>navigation),'trocas');
 await page.getByRole('button',{name:'Comparar na coleção'}).click();
 assert.equal(await page.evaluate(()=>navigation),'closed');
 await page.evaluate(()=>{progressFail=true;pack('pt',4,false)});
 await page.getByRole('button',{name:'Revelar todas'}).click();
 await page.getByText('Cartas recebidas; não foi possível confirmar quais espécies são inéditas.').waitFor();
 assert.equal(await page.getByText('Exemplar adicional',{exact:true}).count(),0);
 assert.equal(await page.getByText('Cada exemplar tem seu valor',{exact:true}).count(),0);
 await page.getByText('Progresso do álbum indisponível. Suas cartas foram recebidas.').waitFor();
 await page.evaluate(()=>{progressFail=false});
 await page.getByRole('button',{name:'Consultar progresso novamente'}).click();
 await page.getByText('3 espécie(s) deste pacote podem ajudar na sua meta.').waitFor();
 // Exercise new-to-new, new-to-additional, additional-to-new and end of stage.
 await page.evaluate(()=>pack('pt',5,true,false,false,['id0','id1','id3']));
 await page.getByRole('button',{name:'Romper o lacre'}).press('Enter');
 for(let i=0;i<5;i++){
   await page.locator('.wl-opening-stage [role=status]').filter({hasText:(i+1)+' / 5 · Animal '+i}).waitFor();
   const face=page.locator('.wl-opening-stage .wl-single > .tcard');
   assert.deepEqual(await face.allTextContents(),['Animal '+i]);
   assert.equal(await page.locator('.wl-opening-stage .pack-rarity-label').count(),0);
   assert.equal(await page.locator('.wl-opening-stage .discovery-field-note').count(),[0,1,3].includes(i)?1:0);
   const next=page.getByRole('button',{name:i===4?'Ver resumo':'Próxima carta',exact:true});
   await next.press('Enter');
 }
 await page.getByRole('heading',{name:'Suas cartas'}).waitFor();
 assert.equal(await page.locator('.wl-single').count(),0);
 assert.deepEqual(await page.locator('.pack-grid .tcard').allTextContents(),Array.from({length:5},(_,i)=>'Animal '+i));
 console.log('PASS unique reveal siblings: exact visible specimen at every transition, no orphan cards, mixed discoveries');
 // A failed opening lookup must not falsely mark a pack as the first one.
 await page.evaluate(()=>{count=1;openingReadError=true;pack('en',5,true,false,false,['id1'])});
 await page.getByRole('button',{name:'Reveal all'}).click();
 await page.getByRole('heading',{name:'Your cards'}).waitFor();
 await page.waitForFunction(()=>openingReads>0);
 assert.equal(await page.getByRole('button',{name:'Play with these 5 cards'}).count(),0);
 await page.evaluate(()=>{openingReadError=false;showDiaryHub()});
 await page.getByRole('heading',{name:'Meu diário de descobertas'}).waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Meu diário de descobertas');
 await page.getByRole('button',{name:'Diário de campo'}).click();
 await page.getByText('Capivara',{exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Meus registros por espécie'}).count(),0);
 await page.getByRole('button',{name:'Meus álbuns'}).click();
 assert.equal(await page.evaluate(()=>navigation),'albuns');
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
