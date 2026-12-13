const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const shop=fs.readFileSync(path.join(__dirname,'..','shop-and-album.js'),'utf8');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[],calls=[],receipts=new Map(),users=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'],product='33333333-3333-4333-8333-333333333333',cards=['44444444-4444-4444-8444-444444444444','55555555-5555-4555-8555-555555555555'];
 let actor=users[0],balance=100,drop=true,missing=false,discoveryError=true,chargeCount=0;
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 await page.route('http://localhost:4173/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="root"></div>'}));
 await page.exposeFunction('qaRpc',async(name,args)=>{
   if(name==='app_next_free_pack')return {data:'2099-01-01T00:00:00Z'};
   if(name==='app_free_pack_today')return {data:true};
   if(name==='app_shop_offer')return {data:{product,price:args.p_free?0:100,version:'v1',eligible:true}};
   if(name==='app_shop_checkout'){
     calls.push({actor,request:{...args}});const key=actor+':'+args.p_request;
     if(!receipts.has(key)){assert.equal(actor,users[0]);assert.equal(args.p_price,100);assert.equal(args.p_quantity,1);assert.equal(args.p_free,false);assert.equal(balance,100);balance-=100;chargeCount++;receipts.set(key,cards);}
     if(drop){drop=false;return {error:{message:'network lost'}}}
     return {data:receipts.get(key)};
   }
   if(name==='app_pack_discoveries')return discoveryError?{error:{message:'network lost'}}:{data:[cards[0]]};
   return {data:null};
 });
 await page.exposeFunction('qaRead',async ids=>({data:(missing?ids.slice(0,1):[...ids].reverse()).map(card_id=>({card_id,owner_id:actor,species_id:card_id,common_name:card_id}))}));
 async function boot(user,coins){
   await page.goto('http://localhost:4173/');
   for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
   await page.addScriptTag({content:'const h=React.createElement; const WildLensMark=()=>null; const db={rpc:(n,a)=>qaRpc(n,a),from:()=>({select:()=>({in:(k,ids)=>qaRead(ids)})})}; function PackReveal({cards,summary,onClose}){return h("div",null,h("p",{id:"receipt"},JSON.stringify({ids:cards.map(c=>c.card_id),summary})),h("button",{onClick:onClose},"Voltar"))}'});
   await page.addScriptTag({content:shop});
   await page.evaluate(({user,coins})=>ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(PackShop,{lang:'pt',userId:user,coins,allowBuy:true,onNavigate:()=>{},onChanged:()=>{}})),{user,coins});
 }
 await boot(users[0],100);
 await page.getByRole('button',{name:'Comprar · 100 moedas'}).click();
 await page.getByRole('alert').getByText('network lost').waitFor();
 assert.equal(chargeCount,1);assert.equal(balance,0);
 const stored=await page.evaluate(u=>JSON.parse(localStorage.getItem('wl_shop_order_v1:'+u)),users[0]);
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
 assert.equal(await page.evaluate(u=>localStorage.getItem('wl_shop_order_v1:'+u),actor),null);
 assert.ok(calls.every(x=>x.actor===users[0]&&JSON.stringify(x.request)===JSON.stringify(stored)));
 assert.equal(chargeCount,1);assert.deepEqual(errors,[]);
 console.log('PASS simulated transport: committed checkout response lost, reload, account isolation, incomplete card read, unknown discoveries, exact receipt, acknowledge');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
