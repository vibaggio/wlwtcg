// Percurso entre páginas no index.html real. Catálogo, progresso e conta locais.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');

function catalog(){
 const api=window.supabase.createClient(),from=api.from,rpc=api.rpc;
 window.book={reads:0,fail:false,slow:false};
 fixture.lang=localStorage.getItem('test-lang')||'pt';
 const species=Array.from({length:32},(_,i)=>({species_id:'s'+i,common_name:'Espécie de teste '+(i+1)}));
 const animal={species_id:'s32',common_name:'Zorrilho',family:'Mephitidae',primary_biome:'Pampa',scientific_name:'Conepatus chinga'};
 const rows=[...species,animal];
 api.from=table=>{
   const q=from(table);
   if(table==='v_card_full'){
     const read=q.then;
     q.then=(ok,err)=>read(result=>ok({data:[{...result.data[0],...animal}]}),err);
   }
   if(table==='v_species_catalog')q.then=(ok,err)=>{
     book.reads++;
     if(book.slow)return new Promise(resolve=>book.next=()=>resolve({data:rows})).then(ok,err);
     return Promise.resolve(book.fail?{error:true}:{data:rows}).then(ok,err);
   };
   return q;
 };
 api.rpc=async(name,args)=>{
   if(name==='app_encyclopedia_photos')return {data:[{species_id:'s32',url:'brand/naturalismo/zorrilho.webp',credit:'Felipe Peters',photo_id:1}]};
   if(name==='app_my_progress')return {data:[{species_id:'s32',owned_count:1}]};
   if(name==='app_my_summary')return {data:[{total_cards:1,distinct_species:1,total_species:33}]};
   return rpc(name,args);
 };
}

async function check(browser,width,en){
 const mobile=width<=850;
 const page=await browser.newPage({viewport:{width,height:width===320?640:840},reducedMotion:'reduce',hasTouch:true});
 const q=s=>page.locator(s),nav='.ea-tabs';
 const writes=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6000);
 await page.addInitScript(lang=>localStorage.setItem('test-lang',lang),en?'en':'pt');
 await routeApp(page,writes,catalog);
 await page.goto(origin);
 await q('.wl-welcome-dialog').waitFor();
 await page.keyboard.press('Escape');
 await page.evaluate(dark=>{document.documentElement.dataset.theme=dark?'dark':'light';return document.fonts.ready},en);

 const open=async label=>{
   const toggle=q(nav+' [data-group=colecao]');
   await toggle.click();
   await q('.ea-segments').getByRole('button',{name:label,exact:true}).click();
 };
 const collection=()=>open(en?'Collection':'Coleção');
 const shortcut=async()=>{
   await collection();
   const z=q('.wl-collection-cards [aria-label*="Zorrilho"]');
   await z.focus();
   await page.keyboard.press('Enter');
   const link=q('.ea-specimen .ea-spec-primary');
   if(mobile)await link.tap();
   else{await link.focus();await page.keyboard.press('Enter')}
 };
 const visible=async selector=>{
   await q(selector).waitFor();
   assert.ok(await q(selector).evaluate(el=>{
     const r=el.getBoundingClientRect();
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return r.top>=-1&&r.bottom<=innerHeight+1&&el.contains(hit)&&document.documentElement.scrollWidth<=innerWidth+1;
   }),selector+' at '+width);
 };
 const summary='.is-open .wl-species-summary:focus';
 const checkSpecies=async()=>{
   await visible(summary);
   assert.equal(await q(summary+' .wl-species-name').textContent(),'Zorrilho');
   await visible('.wl-species-actions button:first-child');
 };
 const checkGoal=async()=>{
   await q('.today-goal strong').waitFor();
   await visible('.today-goal h3:focus');
   await visible('.ea-goal-links button:first-child');
   assert.equal(await q('.today-goal strong').textContent(),'Zorrilho');
   assert.equal(await q('.ea-goal-links button').count(),3);
   assert.ok(await q('.ea-goal-links').evaluate(el=>{
     const boxes=Array.from(el.children,b=>b.getBoundingClientRect());
     return boxes.every((b,i)=>!i||b.left>=boxes[i-1].right+7||b.top>=boxes[i-1].bottom+7);
   }));
 };

 await shortcut();
 await checkSpecies();
 const photo=q('.wl-species-photos button');
 await photo.focus();await page.keyboard.press('Enter');
 await q('.wl-seal-popup[open]').waitFor();
 await page.keyboard.press('Escape');
 await q('.wl-species-photos button:focus').waitFor();
 await q('.wl-species-actions button').first().click();
 await q('.wl-species-actions button').nth(1).click();
 await checkGoal();
 await q('.ea-goal-links button').nth(1).click();
 await checkSpecies();
 await collection();
 await require('./ra01-organizar.cjs')(page);await q('.wl-collection-goal button').click();
 await checkGoal();

 if([390,1366].includes(width)){
   await page.evaluate(()=>book.fail=true);
   await shortcut();
   await q('.wl-species-error button').waitFor();
   const reads=await page.evaluate(()=>{book.fail=false;return book.reads});
   await q('.wl-species-error button').click();
   await checkSpecies();
   assert.equal(await page.evaluate(()=>book.reads),reads+1);
   await collection();
   await q('.wl-collection-cards [aria-label*="Zorrilho"]').click();
   await page.evaluate(()=>book.slow=true);
   await q('.ea-specimen .ea-spec-primary').click();
   await page.waitForFunction(()=>!!book.next);
   await q(nav).getByRole('button',{name:en?'Home':'Início',exact:true}).click();
   await q('main[data-view=hoje]').waitFor();
   await page.evaluate(()=>{book.slow=false;book.next()});
   await open(en?'Encyclopedia':'Enciclopédia');
   await q('.wl-species-list').waitFor();
   assert.equal(await q('.wl-species-card.is-open').count(),0);
   await visible('.wl-species-heading');
   await q('.wl-species-summary').first().click();
   assert.equal(await q('.wl-species-card.is-open .wl-species-name').textContent(),'Espécie de teste 1');
 }
 assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
 await page.close();
}
// Impõe a ordem das respostas sem depender da velocidade da máquina.
async function delayedReads(browser){
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors=[],writes=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(6500);
 await page.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
 await routeApp(page,writes,()=>{
   const client=window.supabase.createClient(),rpc=client.rpc;
   const pending=window.pendingReads={};
   let refresh=0;
   client.rpc=async(name,args)=>{
     const reply=await rpc(name,args);
     if(name==='app_missions_status'){
       if(++refresh===1)await new Promise(resolve=>pending.old=resolve);
       else reply.data[0].claimed=true;
     }
     if(name==='app_shop_offer'||name==='app_my_summary'||name==='app_my_progress'){
       await new Promise(resolve=>pending[name]=resolve);
       if(name==='app_my_progress')return {data:[{species_id:'s0',owned_count:2}]};
     }
     return reply;
   };
 });
 const q=s=>page.locator(s);
 await page.goto(origin);
 await page.waitForFunction(()=>!!pendingReads.old&&!!pendingReads.app_shop_offer);
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 const daily=q('.today-activities-panel');
 await daily.getByText('Resgatada',{exact:true}).first().waitFor();
 await page.evaluate(async()=>{
   pendingReads.old();pendingReads.app_shop_offer();
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 });
 assert.match(await daily.innerText(),/Resgatada/);
 assert.equal(await daily.getByRole('button',{name:'Resgatar',exact:true}).count(),0);

 await q('.ea-tabs [data-group=colecao]').click();
 await page.waitForFunction(()=>!!pendingReads.app_my_summary);
 await q('.wl-collection-cards [role=button]').first().click();
 await q('dialog.ea-specimen[open]').waitFor();
 await page.evaluate(()=>pendingReads.app_my_summary());
 await page.keyboard.press('Escape');
 await q('.ea-segments [data-to=especies]').click();
 await page.waitForFunction(()=>!!pendingReads.app_my_progress);
 const rows=q('.wl-species-summary');
 await rows.first().click();
 assert.equal(await q('.wl-species-owned').count(),0);
 await page.evaluate(()=>pendingReads.app_my_progress());
 await rows.first().getByText('2 cartas',{exact:true}).waitFor();
 const next=rows.nth(6);
 await next.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await next.tap();
 assert.equal(await next.getAttribute('aria-expanded'),'true');
 assert.ok(await next.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 }));
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 await q('.ea-tabs [data-group=mais]').tap();
 await q('.ea-hub [data-to=jornada]').first().tap();
 await q('main[data-view=jornada]').waitFor();
 await q('.ea-tabs [data-group=mais]').tap();
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 await page.close();
}

async function slowShop(browser){
 const page=await browser.newPage({viewport:{width:320,height:740},hasTouch:true});
 page.setDefaultTimeout(6500);
 await routeApp(page,[],()=>{
   window.supabase.createClient().auth.getSession=async()=>({data:{session:null}});
 });
 let release;
 const gate=new Promise(resolve=>release=resolve);
 await page.route('**/emae/loja-ra02.js*',async route=>{await gate;await route.fallback()});
 try{
   await page.goto(origin,{waitUntil:'commit'});
   const login=page.locator('header .login[data-act=login]').first();
   await login.waitFor();
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   for(const control of [login,page.locator('header #menu').first()]){
     assert.ok(await control.evaluate(el=>{
       const r=el.getBoundingClientRect();
       return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;
     }));
   }
   await login.tap();
   await page.locator('input[type=password]').first().waitFor();
 }finally{release();await page.close()}
}

(async()=>{
 const browser=await chromium.launch();
 try{
   await delayedReads(browser);
   await slowShop(browser);
   for(const width of [390,1366,320,360,768,850,851,1024])await check(browser,width,[360,768,851,1366].includes(width));
   console.log('PASS Coleção, carta, Enciclopédia e meta em Hoje, oito larguras, PT/EN, teclado, toque, falha e saída durante a leitura');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
