const shopH=React.createElement;
function GearDrawing({item}){
 const h=shopH;
 return h('svg',{viewBox:'0 0 40 40',width:38,height:38,'aria-hidden':true,fill:'none',stroke:'currentColor',strokeWidth:2.8,strokeLinejoin:'round'},
 item==='binoculars'?h(React.Fragment,null,h('path',{d:'m4 24 5-15h6l1 14h8l1-14h6l5 15 M15 15h10'}),[10,30].map(x=>h('circle',{key:x,cx:x,cy:26,r:7,fill:'#91c9c0'}))):
 h(React.Fragment,null,h('rect',{x:10,y:6,width:21,height:14,rx:3}),h('circle',{cx:21,cy:13,r:4}),h('path',{d:item==='tripod'?'M20 21 8 36 M20 21v15 M20 21l12 15':'M20 21v15'})));
}
function ItemDrawing({item,base}){
 const h=shopH;
 if(item.slot==='gear')return h(GearDrawing,{item:item.key});
 const canvas=React.useRef(null);
 React.useEffect(()=>{
  const neutral={body:base.body||'masc',outfit:'comum',mao:'none',cabeca:'none',olhos:'none'};
  const pixels=pixBuild({...neutral,[item.slot]:item.key}),plain=pixBuild(neutral),points=[];
  for(let y=0;y<PIX_H;y++)for(let x=0;x<PIX_W;x++){
   if(pixels[y][x]&&(pixels[y][x]!==plain[y][x]||(item.key==='comum'&&y>=19&&y<=25)))points.push([x,y,pixels[y][x]]);
  }
  const ctx=canvas.current.getContext('2d');ctx.clearRect(0,0,64,64);
  if(!points.length)return;
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys);
  const w=Math.max(...xs)-left+1,height=Math.max(...ys)-top+1,k=Math.max(1,Math.floor(56/Math.max(w,height)));
  for(const [x,y,color] of points){ctx.fillStyle=PIXPAL[color];ctx.fillRect(Math.floor((64-w*k)/2)+(x-left)*k,Math.floor((64-height*k)/2)+(y-top)*k,k,k)}
 },[item.key,item.slot,base.body]);
 return h('canvas',{ref:canvas,width:64,height:64,'aria-hidden':true,style:{imageRendering:'pixelated'}});
}
function VisualCosmetics({lang,coins,onChanged}){
 const h=shopH,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [data,set]=React.useState(null),[gear,setGear]=React.useState(null),[filter,choose]=React.useState('all'),[pick,preview]=React.useState(null),[err,fail]=React.useState(''),[busy,lock]=React.useState(false);
 const guard=React.useRef(false),cfg=data?.character||{};
 async function load(){
  const [items,equipment,access]=await Promise.all([db.rpc('app_my_character'),db.rpc('app_timed_expedition'),db.rpc('app_my_access')]);
  if(items.error||equipment.error||access.error)throw items.error||equipment.error||access.error;
  set({...items.data,allowed:access.data?.allow_purchases===true});setGear(equipment.data);
 }
 React.useEffect(()=>{load().catch(e=>fail(e.message))},[]);
 const roster=[...(data?.items||[]),...Object.keys(expeditionGear).filter(k=>k!=='basic').map(key=>({key,name:expeditionGear[key][en?1:0],slot:'gear',price:gear?.price,owned:gear?.owned?.includes(key)}))];
 const categories=[['all','Todos','All'],['cabeca','Cabeça','Head'],['outfit','Roupas','Clothes'],['olhos','Óculos','Eyewear'],['mao','Mãos','Hands'],['gear','Expedição','Equipment']];
 function drawing(item,large){
  const look={...cfg,...(item.slot==='gear'?{}:{[item.slot]:item.key})};
  return h('span',{className:'shop-character'},h(PixelCharacter,{cfg:look,scale:large?4:2}),item.slot==='gear'&&h('span',{className:'shop-prop'},h(GearDrawing,{item:item.key})));
 }
 async function buy(){
  if(guard.current||!pick||pick.owned||!data.allowed)return;
  guard.current=true;lock(true);fail('');
  try{const r=pick.slot==='gear'?await db.rpc('app_timed_expedition',{p_action:'buy',p_tactic:pick.key}):await db.rpc('app_buy_cosmetic',{p_key:pick.key});
    if(r.error)throw r.error;preview(null);await load();await onChanged?.();
  }catch(e){fail(e.message)}finally{guard.current=false;lock(false)}
 }
 return h('section',{className:'panel wl-shop-page wl-cosmetics-shop'},h('header',{className:'wl-shop-header'},h('div',null,h('h2',null,t('Cosméticos e equipamentos','Cosmetics and equipment')),h('p',null,t('Personalize seu explorador e confira os equipamentos.','Customize your explorer and browse equipment.'))),h('div',{className:'wl-shop-balance'},h('span',null,t('Seu saldo','Balance')),h('strong',null,coins+' '+t('moedas','coins')))),err&&h('p',{role:'alert',className:'wl-shop-error'},err),
 h('div',{className:'shop-layout'},h('nav',{'aria-label':t('Filtros','Filters')},categories.map(([id,pt,eng])=>h('button',{type:'button',key:id,'aria-pressed':filter===id,onClick:()=>choose(id)},t(pt,eng)))),
 h('div',{className:'shop-items'},roster.filter(x=>filter==='all'||filter===x.slot).map(x=>h('button',{key:x.slot+x.key,type:'button',className:'shop-item',onClick:()=>{fail('');preview(x)}},h(ItemDrawing,{item:x,base:cfg}),h('b',null,x.name),h('small',null,x.owned?t('Adquirido','Owned'):x.price+' '+t('moedas','coins')))))),
 pick&&h(SealPopup,{title:pick.name,onDismiss:()=>preview(null),locked:busy},drawing(pick,true),h('p',null,pick.owned?t('Já está na sua coleção.','Already in your collection.'):pick.price+' '+t('moedas','coins')),err&&h('p',{role:'alert'},err),!pick.owned&&h('button',{disabled:busy||!data.allowed||coins<pick.price,onClick:buy},t('Confirmar compra','Confirm purchase')),h('button',{className:'ghost',disabled:busy,onClick:()=>preview(null)},t('Fechar','Close'))));
}
// Persist only the immutable checkout request, never a token, card or player balance.
function shopOrderKey(userId){
 if(!shopOrderUuid(userId))throw Error('shop_order_invalid');
 return 'wl_shop_order_v1:'+userId;
}
function shopOrderUuid(value){return typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value)}
function shopValidateOrder(order){
 if(!order||!shopOrderUuid(order.p_request)||!shopOrderUuid(order.p_product)||typeof order.p_version!=='string'||!order.p_version||
    !Number.isSafeInteger(order.p_price)||order.p_price<0||!Number.isSafeInteger(order.p_quantity)||order.p_quantity<1||
    typeof order.p_free!=='boolean'||(order.p_free&&(order.p_quantity!==1||order.p_price!==0)))throw Error('shop_order_invalid');
 return {p_request:order.p_request,p_product:order.p_product,p_version:order.p_version,p_price:order.p_price,p_quantity:order.p_quantity,p_free:order.p_free};
}
function shopReadOrder(storage,userId){
 const raw=storage.getItem(shopOrderKey(userId));
 if(raw===null)return null;
 try{return shopValidateOrder(JSON.parse(raw))}catch{throw Error('shop_order_invalid')}
}
// An IndexedDB read/write transaction is the cross-tab serialization boundary.
// Persist the immutable request before any network write. Never store credentials.
function shopOrderTransition(prior,action,expected,candidate){
 if(action==='read')return prior;
 if(action==='save'){
   if((prior?.p_request??null)!==expected)throw Error('shop_order_changed');
   return shopValidateOrder(candidate);
 }
 if(action==='clear')return prior?.p_request===expected?null:prior;
 throw Error('shop_order_invalid');
}
function shopPendingOrder(userId,action='read',expected=null,candidate=null){
 const key=shopOrderKey(userId);
 return new Promise((resolve,reject)=>{
   let opening,settled=false;
   const fail=e=>{if(!settled){settled=true;reject(e)}};
   try{opening=indexedDB.open('wl_shop_orders_v2',1)}catch{fail(Error('shop_storage_unavailable'));return}
   opening.onupgradeneeded=()=>opening.result.createObjectStore('orders');
   opening.onerror=opening.onblocked=()=>fail(Error('shop_storage_unavailable'));
   opening.onsuccess=()=>{
     const database=opening.result;
     if(settled){database.close();return}
     let tx,output,reason;
     try{
       tx=database.transaction('orders','readwrite');
       tx.oncomplete=()=>{database.close();if(!settled){settled=true;resolve(output)}};
       tx.onabort=()=>{database.close();fail(reason||Error('shop_storage_unavailable'))};
       const store=tx.objectStore('orders'),read=store.get(key);
       read.onsuccess=()=>{
         try{
           // Import any interrupted request saved by the earlier candidate once.
           // Keep an explicit null tombstone so old localStorage cannot resurrect it.
           const present=read.result!==undefined;
           const prior=present?(read.result===null?null:shopValidateOrder(read.result)):shopReadOrder(localStorage,userId);
           output=shopOrderTransition(prior,action,expected,candidate);
           if(!present||action!=='read')store.put(output,key);
         }catch(e){reason=e;tx.abort()}
       };
     }catch(e){database.close();fail(Error('shop_storage_unavailable'))}
   };
 });
}
function shopNotifyOrder(userId){
 try{localStorage.setItem('wl_shop_order_notice:'+userId,crypto.randomUUID())}catch{}
}
// Bind every checkout and receipt read to the same authenticated token in memory.
// The server still authenticates the token and scopes the receipt to auth.uid().
async function shopCheckoutClient(userId){
 const {data,error}=await db.auth.getSession();
 const session=data?.session;
 if(error||session?.user?.id!==userId||!session.access_token)throw Error('shop_session_changed');
 const token=session.access_token;
 return supabase.createClient(SUPABASE_URL,SUPABASE_ANON,{accessToken:async()=>token});
}
function shopReceiptCards(ids,cards,userId){
 if(!Array.isArray(ids)||!ids.length||!ids.every(shopOrderUuid)||new Set(ids).size!==ids.length||
    !Array.isArray(cards)||cards.length!==ids.length)throw Error('shop_receipt_incomplete');
 const byId=new Map(cards.map(c=>[c.card_id,c]));
 if(byId.size!==ids.length||!ids.every(id=>byId.get(id)?.owner_id===userId))throw Error('shop_receipt_incomplete');
 return ids.map(id=>byId.get(id));
}

function PackShop(props){return React.createElement(PackShopAccount,{...props,key:props.userId})}
function PackShopAccount({lang,coins,onChanged,onNavigate:navigate,allowBuy,userId,target,showExchange,goTrail:trail,onOpenDiary:diary}){
 const h=shopH,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [offer,setOffer]=React.useState(null),[qty,setQty]=React.useState(1),[error,fail]=React.useState(''),[busy,lock]=React.useState(false),[reveal,setReveal]=React.useState(null),[now,tick]=React.useState(Date.now);
 const [pending,setPending]=React.useState(null),[storageReady,setStorageReady]=React.useState(false),guard=React.useRef(false);
 const buyButton=React.useRef(null), revealPanel=React.useRef(null);
 async function load(){
   const [next,paid,basic,today]=await Promise.all([db.rpc('app_next_free_pack'),db.rpc('app_shop_offer',{p_free:false}),db.rpc('app_shop_offer',{p_free:true}),db.rpc('app_free_pack_today')]);
   for(const response of [next,paid,basic,today]) if(response.error) throw response.error;
   if(!paid.data||!basic.data) throw new Error(t('Oferta indisponível','Offer unavailable'));
   setOffer({next:today.data?Date.parse(next.data):0,price:paid.data.price,paid:paid.data,basic:basic.data});
 }
 const orderError=e=>e?.message==='shop_session_changed'?t('Sua conta mudou. Entre novamente para retomar o pedido.','Your account changed. Sign in again to resume the order.'):
   e?.message==='shop_order_changed'?t('O pedido mudou em outra aba. Confira antes de continuar.','The order changed in another tab. Check before continuing.'):
   e?.message==='shop_storage_unavailable'?t('O navegador não conseguiu guardar o pedido com segurança. Verifique o armazenamento e recarregue.','The browser could not store the order safely. Check storage and reload.'):
   e?.message==='shop_receipt_incomplete'?t('Não foi possível recuperar todas as cartas do recibo. Retome a abertura.','Could not recover all receipt cards. Resume opening.'):
   ['shop_order_invalid','shop_order_changed','SecurityError','QuotaExceededError'].includes(e?.message)||['SecurityError','QuotaExceededError'].includes(e?.name)?t('Não foi possível confirmar o pedido salvo. Recarregue a página antes de tentar comprar.','Could not verify the saved order. Reload before buying.'):e?.message||String(e);
 React.useEffect(()=>{
   let active=true,revision=0;
   const sync=async()=>{
     if(guard.current)return;
     const rev=++revision;
     try{
       const order=await shopPendingOrder(userId);
       if(active&&revision===rev&&!guard.current){setPending(order);setStorageReady(true)}
     }catch(e){if(active&&revision===rev&&!guard.current){setStorageReady(false);fail(orderError(e))}}
   };
   sync();load().catch(e=>{if(active)fail(orderError(e))});const id=setInterval(()=>tick(Date.now()),1000);
   const changed=e=>{if(e.key===null||e.key==='wl_shop_order_notice:'+userId)sync()};
   window.addEventListener('storage',changed);window.addEventListener('focus',sync);
   return()=>{active=false;clearInterval(id);window.removeEventListener('storage',changed);window.removeEventListener('focus',sync)};
 },[userId]);
 const free=offer&&now>=offer.next,max=offer?.price>0?Math.floor(coins/offer.price):0,count=Math.min(max,Math.max(1,qty||1));
 React.useEffect(()=>{
   if(!allowBuy||!offer?.paid.eligible)return;
   const record=()=>db.rpc('app_shop_view',{p_product:offer.paid.product,p_version:offer.paid.version}).then(()=>{});
   const container=revealPanel.current;
   const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){record();observer.disconnect();}});
   const watch=()=>{
     const target=container ? [...container.querySelectorAll('button')].find(b=>/Abrir outro|Open another/i.test(b.textContent)) : !free&&buyButton.current;
     if(target)observer.observe(target);
   };
   watch();
   const changes=container&&new MutationObserver(watch);
   if(changes)changes.observe(container,{subtree:true,childList:true,characterData:true});
   return()=>{observer.disconnect();changes?.disconnect();};
 },[offer,free,reveal,allowBuy]);
 async function open(singlePaid=false){
 if(guard.current||!storageReady)return;
 guard.current=true;lock(true);fail('');
 const work=async()=>{
 const checkoutClient=await shopCheckoutClient(userId);
 let request=await shopPendingOrder(userId);
 setPending(request);
 // A stale resume button is never interpreted as consent for a new purchase.
 if(pending&&!request&&!singlePaid){await load();return}
 // A revealed receipt remains recoverable until the player leaves it or confirms a new order.
 const nextOrder=singlePaid===true&&reveal&&(!request||request.p_request===reveal.requestId);
 if(!request||nextOrder){
   if(!offer)return;
   const isFree=singlePaid!==true&&!!free,quantity=singlePaid===true||isFree?1:count;
   const selected=isFree?offer.basic:offer.paid;
   if(!selected?.eligible||(!isFree&&(!allowBuy||max<quantity||quantity<1)))return;
   if(!isFree&&!window.confirm(t('Confirmar compra por ','Confirm purchase for ')+(quantity*selected.price)+t(' moedas?',' coins?')))return;
   request=await shopPendingOrder(userId,'save',request?.p_request??null,{p_request:crypto.randomUUID(),p_product:selected.product,p_version:selected.version,p_price:selected.price,p_quantity:quantity,p_free:isFree});
   shopNotifyOrder(userId);setPending(request);
 }
 if(reveal&&request.p_request!==reveal.requestId)setReveal(null);
 const result=await checkoutClient.rpc('app_shop_checkout',request);
 if(result.error){
   // These explicit business rejections occur before a new receipt is created.
   // An ambiguous network or receipt conflict must retain the original request.
   if(result.error.code==='P0001'&&['Oferta atualizada. Confira o novo preço.','Compra indisponível','Saldo insuficiente'].includes(result.error.message)){
     setPending(await shopPendingOrder(userId,'clear',request.p_request));shopNotifyOrder(userId);await load();
   }
   throw result.error;
 }
 const ids=result.data,cards=[],found=[];
 if(!Array.isArray(ids)||!ids.length||!ids.every(shopOrderUuid)||new Set(ids).size!==ids.length)throw Error('shop_receipt_incomplete');
 let discoveriesKnown=true;
 for(let start=0;start<ids.length;start+=50){
   const part=ids.slice(start,start+50);
   const [a,b]=await Promise.all([checkoutClient.from('v_card_full').select('*').in('card_id',part),Promise.resolve().then(()=>checkoutClient.rpc('app_pack_discoveries',{p_cards:part})).catch(()=>({error:true}))]);
   if(a.error||!Array.isArray(a.data))throw a.error||Error('shop_receipt_incomplete');
   cards.push(...a.data);
   if(b.error||!Array.isArray(b.data)||!b.data.every(id=>part.includes(id)))discoveriesKnown=false;
   else found.push(...b.data);
 }
 // A confirmed checkout is final even when cards were subsequently deposited,
 // returned or transferred. Never delete the server receipt or retry as a new order.
 const owned=cards.filter(c=>c.owner_id===userId&&ids.includes(c.card_id));
 const missing=ids.filter(id=>!owned.some(c=>c.card_id===id));
 if(missing.length){
   // Only acknowledge a partial reveal after explicit consent. A failed read above
   // retains the request; an acknowledged receipt can never charge again.
   const message=t('Este pacote já foi adquirido. '+missing.length+' carta(s) não estão mais disponíveis para a abertura. Encerrar esta abertura sem nova cobrança? Confira sua coleção e seu álbum.','This pack was already acquired. '+missing.length+' card(s) are no longer available for reveal. Close this opening without another charge? Check your collection and album.');
   if(window.confirm(message)){
     setPending(await shopPendingOrder(userId,'clear',request.p_request));shopNotifyOrder(userId);setReveal(null);
     fail(t('Abertura encerrada. Nenhuma nova cobrança foi realizada. Confira sua coleção e seu álbum.','Opening closed. No additional charge was made. Check your collection and album.'));
     window.dispatchEvent(new Event('wl-packs-updated'));await Promise.all([load(),onChanged?.()]);return;
   }
   throw Error('shop_receipt_incomplete');
 }
 const ordered=shopReceiptCards(ids,cards,userId),discoveries=discoveriesKnown?found:[],fresh=ordered.filter(c=>discoveries.includes(c.card_id));
 setReveal({requestId:request.p_request,cards:ordered,summary:{discoveries,discoveriesKnown,newIds:fresh.map(c=>c.species_id),names:fresh.map(c=>c.common_name),alts:[]}});
 window.dispatchEvent(new Event('wl-packs-updated'));await Promise.all([load(),onChanged?.()]);
 };
 try{
   await work();
 }catch(e){fail(orderError(e))}finally{
   // A conflicting tab may have created or acknowledged a request in the meantime.
   try{setPending(await shopPendingOrder(userId));setStorageReady(true)}
   catch(e){setStorageReady(false);fail(orderError(e))}
   guard.current=false;lock(false)
 }
 }
 async function leave(action){
   if(guard.current)return;
   guard.current=true;lock(true);
   try{
     if(reveal){setPending(await shopPendingOrder(userId,'clear',reveal.requestId));shopNotifyOrder(userId)}
     action();
   }catch(e){fail(orderError(e))}
   finally{guard.current=false;lock(false)}
 }
 const onNavigate=typeof navigate==='function'?view=>leave(()=>navigate(view)):undefined;
 const goTrail=typeof trail==='function'?id=>leave(()=>trail(id)):undefined;
 const onOpenDiary=typeof diary==='function'?()=>leave(diary):undefined;
 return h('section',{className:'panel wl-shop-page wl-pack-shop'},
 h('header',{className:'wl-shop-header'},h('div',null,h('h2',null,t('Loja de pacotes','Pack shop')),h('p',null,t('Descubra novas espécies e amplie sua coleção.','Discover new species and expand your collection.'))),!reveal&&h('button',{className:'ghost wl-shop-route',type:'button',onClick:()=>onNavigate('loja')},t('Cosméticos','Cosmetics'))),
 reveal?h('div',{ref:revealPanel,className:'wl-envelope-receipt'},h(PackReveal,{lang,coins,onNavigate,userId,target,showExchange,goTrail,onOpenDiary,extraPrice:offer?.price??0,onOpenAnother:allowBuy&&offer?.paid.eligible?()=>open(true):null,openingAnother:busy,err:error,cards:reveal.cards,summary:reveal.summary,visitAlbum:()=>onNavigate('albuns'),onClose:()=>leave(()=>setReveal(null))})):h('div',{className:'wl-pack-offer'},h('div',{className:'wl-pack-art'},h('div',{className:'wl-envelope-store'},h('img',{src:'brand/packs/arara-fechado-v1.webp',width:560,height:909,alt:t('Envelope WildLens ilustrado com uma arara-azul','WildLens envelope illustrated with a hyacinth macaw'),decoding:'async',onError:e=>{e.currentTarget.hidden=true}}),h('span',{className:'wl-envelope-fallback'},'WildLens',h('small',null,t('Fauna do Brasil','Brazilian wildlife'))))),
 h('div',{className:'shop-center wl-pack-details'},h('h3',null,t('Fauna do Brasil','Brazilian wildlife')),
 h('div',{className:'wl-shop-balance'},h('span',null,t('Seu saldo','Balance')),h('strong',null,coins+' '+t('moedas','coins'))),
 !pending&&!free&&offer&&h('label',null,t('Quantidade','Quantity'),' ',h('input',{type:'number',min:1,max,step:1,disabled:busy||max<1,value:count,onChange:e=>setQty(Math.trunc(Number(e.target.value)))})),
 h('button',{ref:buyButton,disabled:busy||!storageReady||(!pending&&(!offer||(free?!offer.basic.eligible:(!offer.paid.eligible||!allowBuy||max<1)))),onClick:()=>open()},busy?t('Abrindo…','Opening…'):pending?t('Retomar abertura','Resume opening'):free?t('Abrir grátis','Open free'):t('Comprar','Buy')+' · '+(offer?count*offer.price:'…')+' '+t('moedas','coins')),error&&h('p',{role:'alert',className:'wl-shop-error'},error))));
}
function DepositedCard({card,lang}){
 const [open,set]=React.useState(false);
 return shopH(React.Fragment,null,shopH('button',{className:'deposit-face',onClick:()=>set(true),'aria-label':card.common_name},shopH(CardFace,{c:card,lang})),open&&ReactDOM.createPortal(shopH(CardModal,{c:card,lang,onClose:()=>set(false)}),document.body));
}
async function speciesPhotoCatalog(){
 const [catalog,photos]=await Promise.all([db.from('v_species_catalog').select('*').order('common_name'),db.rpc('app_species_photo_options')]);
 const bySpecies=new Map();
 for(const row of photos.data||[]){const list=bySpecies.get(row.species_id)||[];list.push({url:row.url||db.storage.from('fotos').getPublicUrl(row.storage_path).data.publicUrl,credit:row.credit});bySpecies.set(row.species_id,list)}
 return {...catalog,data:catalog.data?.map(s=>{const photos=bySpecies.get(s.species_id)||[];return {...s,photos,image_url:photos[0]?.url||s.image_url,photographer:photos[0]?.credit||s.photographer}})};
}
