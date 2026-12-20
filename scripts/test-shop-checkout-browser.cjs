const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const shop=read('shop-and-album.js');
const css=[...read('index.html').matchAll(/<link\b[^>]*>|<style\b[^>]*>([\s\S]*?)<\/style>/gi)].flatMap(m=>{
 if(m[1]!==undefined)return [m[1]];
 if(!/\brel=["']stylesheet["']/i.test(m[0]))return [];
 const href=m[0].match(/\bhref=["']([^"']+)["']/i)?.[1];
 return !href||/^https?:\/\//i.test(href)?[]:[read(href.split('?')[0])];
}).join('\n');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await context.addInitScript(()=>{Object.defineProperty(navigator,'locks',{configurable:true,value:undefined})});
 const page=await context.newPage(),firstPage=page;
 const errors=[],calls=[],receipts=new Map(),users=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'],product='33333333-3333-4333-8333-333333333333',cards=['44444444-4444-4444-8444-444444444444','55555555-5555-4555-8555-555555555555'];
 let actor=users[0],balance=100,drop=true,missing=false,discoveryError=true,chargeCount=0,acceptMissing=false,missingConfirmations=0;
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>{
   if(d.message().startsWith('Este pacote já foi adquirido.')){missingConfirmations++;return acceptMissing?d.accept():d.dismiss()}
   return d.accept();
 });
 await context.route('http://localhost:4173/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="pt"><meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div></html>'}));
 await context.route('http://localhost:4173/brand/packs/**',r=>{
   const name=new URL(r.request().url()).pathname.split('/').pop();
   return (/^[a-z-]+-fechado-v[12]\.webp$/.test(name)||name==='arara-aberto-v1.webp')?r.fulfill({contentType:'image/webp',body:fs.readFileSync(path.join(__dirname,'..','brand','packs',name))}):r.abort();
 });
 await context.exposeFunction('qaSession',async()=>actor);
 await context.exposeFunction('qaRpc',async(name,args,sessionUser)=>{
   if(name==='app_next_free_pack')return {data:'2099-01-01T00:00:00Z'};
   if(name==='app_free_pack_today')return {data:true};
   if(name==='app_shop_offer')return {data:{product,price:args.p_free?0:100,version:'v1',eligible:true}};
   if(name==='app_shop_checkout'){
     assert.equal(sessionUser,users[0]);calls.push({actor:sessionUser,request:{...args}});const key=sessionUser+':'+args.p_request;
     if(!receipts.has(key)){assert.equal(actor,users[0]);assert.equal(args.p_price,100);assert.equal(args.p_quantity,1);assert.equal(args.p_free,false);assert.equal(balance,100);balance-=100;chargeCount++;receipts.set(key,cards);}
     if(drop){drop=false;return {error:{message:'network lost'}}}
     return {data:receipts.get(key)};
   }
   if(name==='app_pack_discoveries')return discoveryError?{error:{message:'network lost'}}:{data:[cards[0]]};
   return {data:null};
 });
 await context.exposeFunction('qaRead',async(ids,sessionUser)=>({data:(missing?ids.slice(0,1):[...ids].reverse()).map(card_id=>({card_id,owner_id:sessionUser,species_id:card_id,common_name:card_id}))}));
 async function boot(user,coins,page=firstPage,lang='pt'){
   await page.goto('http://localhost:4173/');
   await page.addStyleTag({content:css});
   for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
   await page.addScriptTag({content:'const h=React.createElement; const WildLensMark=()=>null; const SUPABASE_URL="http://localhost:4173",SUPABASE_ANON="fixture"; const db={rpc:(n,a)=>qaRpc(n,a),auth:{getSession:async()=>{const id=await qaSession();return {data:{session:{user:{id},access_token:id}}}}}}; const supabase={createClient:(url,key,options)=>({rpc:async(n,a)=>qaRpc(n,a,await options.accessToken()),from:()=>({select:()=>({in:async(k,ids)=>qaRead(ids,await options.accessToken())})})})}; function PackReveal({cards,summary,onClose}){return h("div",null,h("p",{id:"receipt"},JSON.stringify({ids:cards.map(c=>c.card_id),summary})),h("button",{onClick:onClose},"Voltar"))}'});
   await page.addScriptTag({content:shop});
   await page.evaluate(({user,coins,lang})=>{document.documentElement.lang=lang;const h=React.createElement;ReactDOM.createRoot(document.getElementById('root')).render(h('div',{className:'revista-shell'},h('main',{className:'revista-page','data-view':'pacotes'},h(PackShop,{lang,userId:user,coins,allowBuy:true,onNavigate:()=>{},onChanged:()=>{}}))))},{user,coins,lang});
 }
 // Review the real component and full local CSS with simulated offers only.
 const screenshotDir=path.join(__dirname,'..','qa-shop-screens');fs.mkdirSync(screenshotDir,{recursive:true});
 const crypto=require('node:crypto');
 const approved={pampa:'1bb774cd996ebaa53c52adc5510a4d258ecd754ab668bb67d604179096da4be1',felidae:'eea23883053e3294e8533e5111a6c02728423c932fb9dc4963e989a5a0c76788'};
 for(const [name,hash] of Object.entries(approved)){
   const bytes=fs.readFileSync(path.join(__dirname,'..','brand','packs',name+'-fechado-v2.webp'));
   assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash,'approved original art bytes');
   assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }

 for(const lang of ['pt','en']){
   await boot(users[0],100,firstPage,lang);
   const buyButton=page.getByRole('button',{name:lang==='en'?'Buy · 100 coins':'Comprar · 100 moedas'});
   await buyButton.waitFor();
   await page.waitForFunction(()=>{const img=document.querySelector('.wl-envelope-store img');return img?.complete&&img.naturalWidth===560});
   await page.waitForFunction(()=>{const imgs=[...document.querySelectorAll('.wl-pack-upcoming .wl-pack-locked-art img')];return imgs.length===2&&imgs.every(img=>img.complete&&img.naturalWidth===560&&img.naturalHeight===909)});
   assert.deepEqual(await page.locator('.wl-pack-upcoming [data-pack-preview]').evaluateAll(els=>els.map(e=>e.dataset.packPreview)),['pampa','felidae']);
   assert.equal(await page.locator('.wl-pack-locked :is(button,a,input,[tabindex])').count(),0);
   assert.equal(await page.locator('.wl-pack-upcoming .wl-pack-locked-state').filter({hasText:lang==='en'?'Coming soon':'Em breve'}).count(),2);
   assert.equal(await page.getByRole('heading',{name:lang==='en'?'Available now':'Disponível agora',exact:true}).count(),1);
   assert.equal(await page.getByRole('heading',{name:lang==='en'?'Coming soon':'Em breve',exact:true}).count(),1);
   for(const [name,kind] of Object.entries(lang==='en'?{pampa:'Biome pack',felidae:'Family pack'}:{pampa:'Pacote de bioma',felidae:'Pacote de família'})){
     const model=page.locator('[data-pack-preview="'+name+'"]');
     assert.equal(await model.locator('.wl-pack-locked-details p').textContent(),kind);
     assert.equal(await model.locator('img').getAttribute('src'),'brand/packs/'+name+'-fechado-v2.webp');
     await model.locator('img').click();
     await model.locator('.wl-pack-locked-state').click();
     assert.equal(await page.locator('dialog[open]').count(),0);
     assert.equal(await page.evaluate(u=>shopPendingOrder(u),users[0]),null);
   }
   const series={
     fauna:['aves','canidae','ursidae','apidae','delphinidae','spheniscidae'],
     world:['savana','taiga','tundra','deserto-australiano','recifes','florestas-temperadas'],
     brasil:['amazonia','cerrado','pantanal','caatinga','mata-atlantica','manguezais']
   };
   const switcher=page.locator('.ea-series-switch button');
   const grid=page.locator('.ea-series-grid');
   assert.deepEqual(await switcher.allTextContents(),lang==='en'?['Wildlife','World','Brazil']:['Fauna','Mundo','Brasil']);
   for(const [i,[key,names]] of Object.entries(series).entries()){
     await switcher.nth(i).focus();
     await page.keyboard.press('Enter');
     await page.locator('.ea-series-grid[data-series="'+key+'"]').waitFor();
     assert.equal(await page.locator('.ea-series-switch [aria-pressed=true]').count(),1);
     assert.equal(await switcher.nth(i).getAttribute('aria-pressed'),'true');
     assert.deepEqual(await grid.locator('[data-pack-preview]').evaluateAll(els=>els.map(e=>e.dataset.packPreview)),names);
     assert.equal(await grid.locator(':is(button,input,a,[tabindex],[data-product])').count(),0);
     assert.equal(await grid.locator('.wl-pack-locked-state').filter({hasText:lang==='en'?'Coming soon':'Em breve'}).count(),6);
     assert.deepEqual(await grid.locator('img').evaluateAll(imgs=>imgs.map(e=>e.getAttribute('src'))),names.map(n=>'brand/packs/'+n+'-fechado-v1.webp'));
     await grid.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()})));
     assert.ok(await grid.locator('img').evaluateAll(imgs=>imgs.every(img=>img.naturalWidth===560&&img.naturalHeight===909)));
     for(const tile of await grid.locator('article').all()){
       await tile.locator('img').dispatchEvent('click');
       await tile.locator('.wl-pack-locked-state').click();
     }
     assert.equal(await page.locator('dialog[open]').count(),0);
     assert.equal(await page.evaluate(u=>shopPendingOrder(u),users[0]),null);
   }
   assert.equal(await grid.locator('h4').first().textContent(),lang==='en'?'Amazon':'Amazônia');
   await grid.locator('img').first().dispatchEvent('error');
   assert.ok(await grid.locator('.wl-pack-preview-fallback').first().isVisible());
   assert.ok(!await grid.locator('.ea-pack-stamp').first().isVisible());
   await switcher.first().click();
   assert.equal(await grid.locator('h4').first().textContent(),lang==='en'?'Birds of the world':'Aves do mundo');
   assert.deepEqual(await page.evaluate(()=>[null,'2099-02-28T03:00:00Z','2099-02-29T00:00:00Z','invalid',undefined].map(d=>packPreviewTime(d))),
    [-Infinity,Date.UTC(2099,1,28,3),Infinity,Infinity,Infinity]);
   assert.equal(calls.length,0,'locked previews must never call checkout');
   assert.equal(receipts.size,0);
   assert.equal(chargeCount,0,'visual previews cannot invoke checkout');
   for(const theme of ['light','dark']){
     await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
     for(const width of [320,360,390,430,768,1440]){
       await page.setViewportSize({width,height:900});
       const metrics=await page.locator('.wl-pack-offer').evaluate(el=>{
         const css=getComputedStyle(el),art=el.querySelector('.wl-pack-art'),button=el.querySelector('.wl-pack-details>button'),quantity=el.querySelector('input'),r=el.getBoundingClientRect();
         return {columns:css.gridTemplateColumns.split(' ').length,overflow:document.documentElement.scrollWidth>innerWidth+1||el.scrollWidth>el.clientWidth+1,buttonHeight:button.getBoundingClientRect().height,quantityHeight:quantity.getBoundingClientRect().height,artWidth:art.getBoundingClientRect().width,offerWidth:r.width};
       });
       assert.equal(metrics.overflow,false,lang+' '+theme+' '+width);
       assert.equal(metrics.columns,2,'editorial offer keeps art and details adjacent');
       assert.ok(metrics.buttonHeight>=44&&metrics.quantityHeight>=44);
       assert.ok(metrics.artWidth<=metrics.offerWidth);
       const previews=await page.locator('.wl-pack-upcoming .wl-pack-locked').evaluateAll(els=>els.map(el=>{
         const img=el.querySelector('img').getBoundingClientRect(),badge=el.querySelector('.wl-pack-locked-state').getBoundingClientRect(),card=el.getBoundingClientRect();
         return {inside:badge.left>=card.left&&badge.right<=card.right&&badge.top>=img.top&&badge.bottom<=img.bottom+1,overlap:badge.left<img.right&&badge.right>img.left&&badge.top<img.bottom,overflow:el.scrollWidth>el.clientWidth+1,visible:img.width>=58&&img.height>=94,background:getComputedStyle(el.querySelector('.wl-pack-locked-state')).backgroundColor};
       }));
       assert.equal(previews.length,2);
       for(const model of previews){assert.ok(model.inside&&model.overlap&&!model.overflow&&model.visible,lang+' '+theme+' '+width+' '+JSON.stringify(model));assert.equal(model.background,'rgb(32, 56, 46)')}
       if(width===320||width===390||width===1440)await page.screenshot({path:path.join(screenshotDir,lang+'-'+theme+'-'+width+'.png'),fullPage:true,animations:'disabled'});
     }
   }
   await page.locator('.wl-pack-locked-art img').first().dispatchEvent('error');
   assert.equal(await page.locator('.wl-pack-preview-fallback').first().isVisible(),true);
   assert.equal(await page.locator('.wl-pack-locked-state').first().isVisible(),true);
   await page.locator('.wl-pack-details input').focus();
   await page.keyboard.press('Tab');
   assert.equal(await buyButton.evaluate(el=>document.activeElement===el),true);
   assert.ok(await buyButton.evaluate(el=>getComputedStyle(el).outlineStyle!=='none'));
 }
 await page.setViewportSize({width:390,height:844});
 await boot(users[0],100);
 await page.getByRole('button',{name:'Comprar · 100 moedas'}).click();
 await page.getByRole('alert').getByText('network lost').waitFor();
 assert.equal(chargeCount,1);assert.equal(balance,0);
 const stored=await page.evaluate(u=>shopPendingOrder(u),users[0]);
 assert.deepEqual(stored,calls[0].request);
 actor=users[1];await boot(actor,100);
 await page.getByRole('button',{name:'Comprar · 100 moedas'}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Retomar abertura'}).count(),0);
 actor=users[0];missing=true;await boot(actor,0);
 await page.getByRole('button',{name:'Retomar abertura'}).click();
 await page.getByRole('alert').getByText('Não foi possível recuperar todas as cartas do recibo. Retome a abertura.').waitFor();
 assert.equal(chargeCount,1);assert.deepEqual(calls[1].request,stored);
 assert.equal(missingConfirmations,1,'declining missing inventory acknowledgement retains the receipt');
 assert.deepEqual(await page.evaluate(u=>shopPendingOrder(u),actor),stored);
 missing=false;await boot(actor,0);
 await page.getByRole('button',{name:'Retomar abertura'}).click();
 await page.locator('#receipt').waitFor();
 assert.equal(await page.locator('.wl-pack-catalog h2').filter({hasText:'Loja de pacotes'}).count(),1,'shop heading remains during reveal');
 assert.equal(await page.locator('dialog.wl-pack-opening-dialog:modal .wl-envelope-receipt #receipt').count(),1,'receipt opens above the persistent shop');
 assert.equal(await page.locator('.wl-pack-catalog .wl-pack-offer').count(),1);
 assert.equal(await page.locator('.wl-pack-catalog .wl-pack-locked').count(),8);
 assert.equal(await page.locator('.wl-pack-catalog').evaluate(el=>el.inert),true);
 assert.equal(await page.evaluate(()=>document.body.style.overflow),'hidden');
 await page.getByRole('button',{name:'Retomar depois'}).focus();
 await page.keyboard.press('Shift+Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Voltar');
 await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Retomar depois');
 await page.screenshot({path:path.join(screenshotDir,'overlay-receipt-390.png')});
 let receipt=JSON.parse(await page.locator('#receipt').textContent());
 assert.deepEqual(receipt.ids,cards);assert.equal(receipt.summary.discoveriesKnown,false);assert.deepEqual(receipt.summary.discoveries,[]);
 assert.equal(chargeCount,1);
 // Escape postpones without acknowledging or creating a new order.
 await page.keyboard.press('Escape');
 await page.locator('dialog.wl-pack-opening-dialog').waitFor({state:'detached'});
 assert.deepEqual(await page.evaluate(u=>shopPendingOrder(u),actor),stored);
 assert.equal(chargeCount,1);
 assert.equal(await page.locator('.wl-pack-catalog').evaluate(el=>el.inert),false);
 assert.equal(await page.evaluate(()=>document.body.style.overflow),'');
 const resumeButton=page.getByRole('button',{name:'Retomar abertura'});
 await resumeButton.waitFor();
 await page.waitForFunction(()=>document.activeElement?.textContent==='Retomar abertura');
 await resumeButton.click();
 await page.locator('#receipt').waitFor();
 await page.getByRole('button',{name:'Retomar depois'}).click();
 await page.locator('dialog.wl-pack-opening-dialog').waitFor({state:'detached'});
 assert.deepEqual(await page.evaluate(u=>shopPendingOrder(u),actor),stored);
 assert.equal(chargeCount,1);
 // Reload before acknowledging the reveal: resume the same receipt and classify only a confirmed discovery.
 discoveryError=false;await boot(actor,0);
 await page.getByRole('button',{name:'Retomar abertura'}).click();
 await page.locator('#receipt').waitFor();
 receipt=JSON.parse(await page.locator('#receipt').textContent());
 assert.deepEqual(receipt.ids,cards);assert.equal(receipt.summary.discoveriesKnown,true);assert.deepEqual(receipt.summary.discoveries,[cards[0]]);
 await page.getByRole('button',{name:'Voltar',exact:true}).click();
 await page.locator('dialog.wl-pack-opening-dialog').waitFor({state:'detached'});
 await page.locator('.wl-pack-offer').waitFor();
 assert.equal(await page.locator('#receipt').count(),0);
 await page.getByRole('heading',{name:'Loja de pacotes'}).waitFor();
 assert.equal(await page.evaluate(u=>shopPendingOrder(u),actor),null);
 assert.ok(calls.every(x=>x.actor===users[0]&&JSON.stringify(x.request)===JSON.stringify(stored)));
 assert.equal(chargeCount,1);
 // A different signed-in account cannot submit a request from a stale screen.
 actor=users[1];await boot(users[0],100);
 await page.getByRole('button',{name:'Comprar · 100 moedas'}).click();
 await page.getByRole('alert').getByText('Sua conta mudou. Entre novamente para retomar o pedido.').waitFor();
 assert.equal(chargeCount,1);assert.equal(await page.evaluate(u=>shopPendingOrder(u),users[0]),null);
 // The updated base also permits explicitly acknowledging a confirmed receipt
 // after some of its cards have left inventory. It must never charge twice.
 actor=users[0];balance=100;chargeCount=0;receipts.clear();calls.length=0;missing=true;acceptMissing=true;
 await boot(actor,100);
 await page.getByRole('button',{name:'Comprar · 100 moedas'}).click();
 await page.getByRole('alert').getByText('Abertura encerrada. Nenhuma nova cobrança foi realizada. Confira sua coleção e seu álbum.').waitFor();
 assert.equal(missingConfirmations,2);assert.equal(chargeCount,1);assert.equal(balance,0);
 assert.equal(calls.length,1);assert.equal(receipts.size,1);
 assert.equal(await page.evaluate(u=>shopPendingOrder(u),actor),null);
 assert.equal(await page.locator('#receipt').count(),0);
 missing=false;acceptMissing=false;
 actor=users[0];balance=100;chargeCount=0;receipts.clear();calls.length=0;
 const second=await context.newPage();second.on('pageerror',e=>errors.push(e.message));second.on('dialog',d=>d.accept());
 await Promise.all([boot(actor,100),boot(actor,100,second)]);
 const buy=p=>p.getByRole('button',{name:'Comprar · 100 moedas'});
 await Promise.all([buy(page).waitFor(),buy(second).waitFor()]);
 // A storage notification can change a buy button to Resume before its click.
 // Both are legitimate concurrent attempts; wait for a settled receipt or error.
 const attempt=p=>p.getByRole('button',{name:/^(Comprar · 100 moedas|Retomar abertura)$/});
 await Promise.all([attempt(page).click(),attempt(second).click()]);
 await Promise.all([page,second].map(p=>p.locator('#receipt,[role=alert]').first().waitFor()));
 assert.equal(chargeCount,1);
 const shared=await page.evaluate(u=>shopPendingOrder(u),actor);
 assert.ok(shared?.p_request);
 assert.deepEqual(await second.evaluate(u=>shopPendingOrder(u),actor),shared);
 assert.ok(calls.every(x=>x.request.p_request===shared.p_request));
 // Independent transactions from separate pages must reject one competing new order.
 const owner=users[1],candidate={...shared,p_request:'66666666-6666-4666-8666-666666666666'};
 const compete=(p,request)=>p.evaluate(async({owner,request})=>{try{return {ok:true,order:await shopPendingOrder(owner,'save',null,request)}}catch(e){return {ok:false,error:e.message}}},{owner,request});
 const contenders=await Promise.all([compete(page,candidate),compete(second,{...candidate,p_request:'77777777-7777-4777-8777-777777777777'})]);
 assert.equal(contenders.filter(x=>x.ok).length,1);
 assert.equal(contenders.find(x=>!x.ok).error,'shop_order_changed');
 const winning=contenders.find(x=>x.ok).order;
 assert.deepEqual(await second.evaluate(({owner,shared})=>shopPendingOrder(owner,'clear',shared.p_request),{owner,shared}),winning);
 assert.deepEqual(await page.evaluate(u=>shopPendingOrder(u),owner),winning);
 assert.deepEqual(await page.evaluate(u=>shopPendingOrder(u),actor),shared);
 assert.equal(await page.evaluate(()=>typeof navigator.locks),'undefined');
 // Explicit null remains canonical even if the old candidate's localStorage survives.
 const legacyUser='88888888-8888-4888-8888-888888888888';
 const legacy={...candidate,p_request:'99999999-9999-4999-8999-999999999999'};
 await page.evaluate(({legacyUser,legacy})=>localStorage.setItem('wl_shop_order_v1:'+legacyUser,JSON.stringify(legacy)),{legacyUser,legacy});
 assert.deepEqual(await second.evaluate(u=>shopPendingOrder(u),legacyUser),legacy);
 assert.equal(await page.evaluate(({legacyUser,legacy})=>shopPendingOrder(legacyUser,'clear',legacy.p_request),{legacyUser,legacy}),null);
 assert.equal(await second.evaluate(u=>shopPendingOrder(u),legacyUser),null);
 // An unavailable transaction store must never fall back to an unsafe purchase.
 await second.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined})});
 const chargesBefore=chargeCount;
 await boot(actor,100,second);
 await second.getByRole('alert').getByText('O navegador não conseguiu guardar o pedido com segurança. Verifique o armazenamento e recarregue.').waitFor();
 assert.ok(await buy(second).isDisabled());
 assert.equal(chargeCount,chargesBefore);
 assert.deepEqual(errors,[]);
 console.log('PASS 18 international and Brazilian previews, approved WebP artwork, editorial shelf, overlaid coming-soon badges, blocked clicks, fallback, PT/EN and six responsive widths in both themes; persistent shelf, inert modal, focus trap, safe pause, locked previews; simulated transport: committed checkout response lost, reload, account isolation, incomplete card read (decline and acknowledge), unknown discoveries, exact receipt, acknowledge, concurrent tabs without Web Locks, stale clear, legacy import, unavailable storage, session change');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

