const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const shop=fs.readFileSync(path.join(__dirname,'..','shop-and-album.js'),'utf8');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await context.addInitScript(()=>{Object.defineProperty(navigator,'locks',{configurable:true,value:undefined})});
 const page=await context.newPage(),firstPage=page;
 const errors=[],calls=[],receipts=new Map(),users=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'],product='33333333-3333-4333-8333-333333333333',cards=['44444444-4444-4444-8444-444444444444','55555555-5555-4555-8555-555555555555'];
 let actor=users[0],balance=100,drop=true,missing=false,discoveryError=true,chargeCount=0;
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 await context.route('http://localhost:4173/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="root"></div>'}));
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
 async function boot(user,coins,page=firstPage){
   await page.goto('http://localhost:4173/');
   for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
   await page.addScriptTag({content:'const h=React.createElement; const WildLensMark=()=>null; const SUPABASE_URL="http://localhost:4173",SUPABASE_ANON="fixture"; const db={rpc:(n,a)=>qaRpc(n,a),auth:{getSession:async()=>{const id=await qaSession();return {data:{session:{user:{id},access_token:id}}}}}}; const supabase={createClient:(url,key,options)=>({rpc:async(n,a)=>qaRpc(n,a,await options.accessToken()),from:()=>({select:()=>({in:async(k,ids)=>qaRead(ids,await options.accessToken())})})})}; function PackReveal({cards,summary,onClose}){return h("div",null,h("p",{id:"receipt"},JSON.stringify({ids:cards.map(c=>c.card_id),summary})),h("button",{onClick:onClose},"Voltar"))}'});
   await page.addScriptTag({content:shop});
   await page.evaluate(({user,coins})=>ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(PackShop,{lang:'pt',userId:user,coins,allowBuy:true,onNavigate:()=>{},onChanged:()=>{}})),{user,coins});
 }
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
 missing=false;await boot(actor,0);
 await page.getByRole('button',{name:'Retomar abertura'}).click();
 await page.locator('#receipt').waitFor();
 let receipt=JSON.parse(await page.locator('#receipt').textContent());
 assert.deepEqual(receipt.ids,cards);assert.equal(receipt.summary.discoveriesKnown,false);assert.deepEqual(receipt.summary.discoveries,[]);
 assert.equal(chargeCount,1);
 // Reload before acknowledging the reveal: resume the same receipt and classify only a confirmed discovery.
 discoveryError=false;await boot(actor,0);
 await page.getByRole('button',{name:'Retomar abertura'}).click();
 await page.locator('#receipt').waitFor();
 receipt=JSON.parse(await page.locator('#receipt').textContent());
 assert.deepEqual(receipt.ids,cards);assert.equal(receipt.summary.discoveriesKnown,true);assert.deepEqual(receipt.summary.discoveries,[cards[0]]);
 await page.getByRole('button',{name:'Voltar',exact:true}).click();
 await page.getByRole('heading',{name:'Loja de pacotes'}).waitFor();
 assert.equal(await page.evaluate(u=>shopPendingOrder(u),actor),null);
 assert.ok(calls.every(x=>x.actor===users[0]&&JSON.stringify(x.request)===JSON.stringify(stored)));
 assert.equal(chargeCount,1);
 // A different signed-in account cannot submit a request from a stale screen.
 actor=users[1];await boot(users[0],100);
 await page.getByRole('button',{name:'Comprar · 100 moedas'}).click();
 await page.getByRole('alert').getByText('Sua conta mudou. Entre novamente para retomar o pedido.').waitFor();
 assert.equal(chargeCount,1);assert.equal(await page.evaluate(u=>shopPendingOrder(u),users[0]),null);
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
 console.log('PASS simulated transport: committed checkout response lost, reload, account isolation, incomplete card read, unknown discoveries, exact receipt, acknowledge, concurrent tabs without Web Locks, stale clear, legacy import, unavailable storage, session change');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
