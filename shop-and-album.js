const shopH=React.createElement;
function VisualCosmetics(props){
 return shopH(FieldStudio.Studio,{...props,shop:true});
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

// Editorial previews have no product ID, price, purchase handler or access to the player's collection.
const PACK_LOCKED_PREVIEWS=Object.freeze([
 Object.freeze({key:'pampa',title:['Pampa','Pampa'],kind:['Pacote de bioma','Biome pack'],art:'brand/packs/pampa-fechado-v2.webp'}),
 Object.freeze({key:'felidae',title:['Felidae','Felidae'],kind:['Pacote de família','Family pack'],art:'brand/packs/felidae-fechado-v2.webp'})
]);
function plannedPack(key,title,stamp,kind,cover){
 return Object.freeze({key,title,stamp,kind,cover,art:'brand/packs/'+key+'-fechado-v1.webp'});
}
const PACK_PREVIEW_SERIES=Object.freeze([
 {key:'fauna',label:['Fauna','Wildlife'],previewFrom:null,packs:[
  plannedPack('aves',['Aves do mundo','Birds of the world'],['Aves','Birds'],['Classe · Aves','Class · Aves'],['Martim-pescador','Common kingfisher']),
  plannedPack('canidae',['Canídeos','Canids'],['Canidae','Canidae'],['Família · Canidae','Family · Canidae'],['Raposa-vermelha','Red fox']),
  plannedPack('ursidae',['Ursos','Bears'],['Ursidae','Ursidae'],['Família · Ursidae','Family · Ursidae'],['Panda-gigante','Giant panda']),
  plannedPack('apidae',['Abelhas','Bees'],['Apidae','Apidae'],['Família · Apidae','Family · Apidae'],['Mamangava','Bumblebee']),
  plannedPack('delphinidae',['Golfinhos e orcas','Dolphins and orcas'],['Delphinidae','Delphinidae'],['Família · Delphinidae','Family · Delphinidae'],['Orca','Orca']),
  plannedPack('spheniscidae',['Pinguins','Penguins'],['Spheniscidae','Spheniscidae'],['Família · Spheniscidae','Family · Spheniscidae'],['Pinguim-imperador','Emperor penguin'])
 ]},
 {key:'world',label:['Mundo','World'],previewFrom:null,packs:[
  plannedPack('savana',['Savana africana','African savanna'],['Savana','Savanna'],['Bioma · África','Biome · Africa'],['Elefante-da-savana','African bush elephant']),
  plannedPack('taiga',['Taiga','Taiga'],['Taiga','Taiga'],['Bioma · Canadá','Biome · Canada'],['Alce','Moose']),
  plannedPack('tundra',['Tundra ártica','Arctic tundra'],['Tundra','Tundra'],['Bioma · Ártico','Biome · Arctic'],['Boi-almiscarado','Musk ox']),
  plannedPack('deserto-australiano',['Desertos da Austrália','Australian deserts'],['Deserto','Desert'],['Bioma · Oceania','Biome · Oceania'],['Canguru-vermelho','Red kangaroo']),
  plannedPack('recifes',['Recifes de coral','Coral reefs'],['Recifes','Reefs'],['Ecossistema · Indo-Pacífico','Ecosystem · Indo-Pacific'],['Peixe-palhaço','Clownfish']),
  plannedPack('florestas-temperadas',['Florestas temperadas','Temperate forests'],['Floresta','Forest'],['Bioma · Europa','Biome · Europe'],['Esquilo-vermelho','Eurasian red squirrel'])
 ]},
 {key:'brasil',label:['Brasil','Brazil'],previewFrom:null,packs:[
  plannedPack('amazonia',['Amazônia','Amazon'],['Amazônia','Amazon'],['Pacote de bioma','Biome pack'],['Tucano-toco','Toco toucan']),
  plannedPack('cerrado',['Cerrado','Cerrado'],['Cerrado','Cerrado'],['Pacote de bioma','Biome pack'],['Lobo-guará','Maned wolf']),
  plannedPack('pantanal',['Pantanal','Pantanal'],['Pantanal','Pantanal'],['Pacote de bioma','Biome pack'],['Capivara','Capybara']),
  plannedPack('caatinga',['Caatinga','Caatinga'],['Caatinga','Caatinga'],['Pacote de bioma','Biome pack'],['Tatu-bola','Three-banded armadillo']),
  plannedPack('mata-atlantica',['Mata Atlântica','Atlantic Forest'],['Mata Atlântica','Atlantic Forest'],['Pacote de bioma','Biome pack'],['Mico-leão-dourado','Golden lion tamarin']),
  plannedPack('manguezais',['Manguezais','Mangroves'],['Manguezais','Mangroves'],['Pacote de ecossistema','Ecosystem pack'],['Guará','Scarlet ibis'])
 ]}
]);
// A date can reveal artwork only. Null means the preview is always visible.
function packPreviewTime(value){
 if(value===null)return -Infinity;
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value))return Infinity;
 const ms=Date.parse(value);
 return Number.isFinite(ms)&&new Date(ms).toISOString()===value.slice(0,-1)+'.000Z'?ms:Infinity;
}
function PackLockedTile({model,l}){
 const h=shopH,title=model.title[l],stamp=model.stamp?.[l];
 return h('article',{className:'wl-pack-locked','data-pack-preview':model.key},
   h('div',{className:'wl-pack-locked-art'},
     h('div',{className:'ea-pack-print','aria-hidden':true},
       h('img',{src:model.art,alt:'',width:560,height:909,loading:stamp?'lazy':undefined,decoding:'async',draggable:false,onError:e=>{e.currentTarget.hidden=true}}),
       h('span',{className:'wl-pack-preview-fallback'},"Ema'ẽ",h('strong',null,title)),
       typeof JournalMark==='function'&&h(JournalMark,{className:'ea-pack-band'}),
       stamp&&h('span',{className:'ea-pack-stamp',style:{fontSize:Math.min(8.6,94/stamp.length)+'cqw'}},stamp)),
     h('span',{className:'wl-pack-locked-state'},h('svg',{viewBox:'0 0 20 20',width:16,height:16,fill:'none',stroke:'currentColor',strokeWidth:1.7,'aria-hidden':true},h('rect',{x:4,y:9,width:12,height:8,rx:2}),h('path',{d:'M7 9V6a3 3 0 0 1 6 0v3'})),h('span',{className:'wl-pack-sr-only'},l?'Locked: ':'Bloqueado: '),l?'Coming soon':'Em breve')),
   h('div',{className:'wl-pack-locked-details'},h('h4',null,title),h('p',null,model.kind[l]),
     model.cover&&h('span',{className:'wl-pack-sr-only'},(l?'Cover illustration: ':'Ilustração da capa: ')+model.cover[l])));
}
function PackLockedPreviews({lang}){
 const h=shopH,l=lang==='en'?1:0;
 return h('section',{className:'wl-pack-upcoming','aria-labelledby':'wl-pack-upcoming-title'},
   h('h3',{id:'wl-pack-upcoming-title',className:'wl-pack-shelf-label'},l?'Coming soon':'Em breve'),
   h('div',{className:'wl-pack-upcoming-grid'},PACK_LOCKED_PREVIEWS.map(model=>h(PackLockedTile,{key:model.key,model,l}))));
}
function PackPreviewSeries({lang}){
 const h=shopH,l=lang==='en'?1:0;
 const [choice,choose]=React.useState(null),[now,refresh]=React.useState(Date.now);
 const series=PACK_PREVIEW_SERIES.filter(s=>packPreviewTime(s.previewFrom)<=now);
 const next=Math.min(...PACK_PREVIEW_SERIES.map(s=>packPreviewTime(s.previewFrom)).filter(at=>at>now));
 React.useEffect(()=>{
   if(!Number.isFinite(next))return;
   const timer=setTimeout(()=>refresh(Date.now()),Math.max(0,Math.min(next-Date.now(),2147483647)));
   return ()=>clearTimeout(timer);
 },[now,next]);
 const current=series.find(s=>s.key===choice)||series[0];
 if(!current)return null;
 return h('section',{className:'ea-pack-series','aria-labelledby':'ea-series-title'},
   h('div',{className:'ea-series-head'},
     h('h3',{id:'ea-series-title'},l?'Upcoming collections':'Próximas coleções'),
     series.length>1&&h('div',{className:'ea-series-switch',role:'group','aria-label':l?'Collection theme':'Tema da coleção'},
       series.map(s=>h('button',{key:s.key,type:'button','aria-pressed':s===current,'aria-controls':'ea-series-grid',onClick:()=>choose(s.key)},s.label[l])))),
   h('div',{id:'ea-series-grid',className:'ea-series-grid','data-series':current.key,'aria-live':'polite'},
     current.packs.map(model=>h(PackLockedTile,{key:model.key,model,l}))));
}
function PackOpeningDialog({lang,busy,onPause,sourceRef,returnRef,panelRef,children}){
 const h=shopH,en=lang==='en',dialogRef=React.useRef(null),titleId=React.useId();
 // A cena pode abrir enquanto a loja ainda atualiza as ofertas. Lembre o
 // Escape só nesta janela, sem interromper a operação ou descartar o recibo.
 const pauseRequested=React.useRef(false);
 React.useLayoutEffect(()=>{
   if(busy||!pauseRequested.current)return;
   pauseRequested.current=false;
   onPause();
 },[busy,onPause]);
 function cancel(event){
   event.preventDefault();
   if(busy)pauseRequested.current=true;
   else onPause();
 }
 React.useLayoutEffect(()=>{
   const dialog=dialogRef.current;
   if(!dialog)return;
   const source=sourceRef.current?.getBoundingClientRect();
   const previousOverflow=document.body.style.overflow;
   let modal=false,entry=null;
   const preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
   const stopEntry=()=>{entry?.cancel();entry=null};
   const motionChanged=e=>{if(e.matches)stopEntry()};
   const keydown=e=>{
     if(e.key!=='Tab')return;
     const list=[...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
     if(!list.length)return;
     const first=list[0],last=list[list.length-1],active=document.activeElement;
     if(e.shiftKey&&(active===first||!dialog.contains(active))){e.preventDefault();last.focus()}
     else if(!e.shiftKey&&(active===last||!dialog.contains(active))){e.preventDefault();first.focus()}
   };
   try{dialog.showModal();modal=true;document.body.style.overflow='hidden'}
   catch{dialog.setAttribute('open','');dialog.classList.add('wl-pack-dialog-inline')}
   if(modal){
     dialog.addEventListener('keydown',keydown);
     dialog.addEventListener('click',stopEntry,true);
     dialog.addEventListener('keydown',stopEntry,true);
     preference?.addEventListener?.('change',motionChanged);
     // Optional visual flight from the real shelf art. Receipt delivery never depends on it.
     const scene=dialog.querySelector('.wl-envelope-scene'),target=scene?.getBoundingClientRect();
     if(!preference?.matches&&scene?.animate&&source&&target&&source.width>0&&target.width>0&&source.bottom>0&&source.top<innerHeight){
       const dx=source.left+source.width/2-target.left-target.width/2,dy=source.top+source.height/2-target.top-target.height/2,scale=Math.max(.35,Math.min(1.8,source.width/target.width));
       try{entry=scene.animate([{transform:'translateX(-50%) translate('+dx+'px,'+dy+'px) scale('+scale+')'},{transform:'translateX(-50%) translate(0px,0px) scale(1)'}],{duration:380,easing:'cubic-bezier(.2,.72,.24,1)'})}catch{}
     }
   }
   return()=>{
     stopEntry();
     dialog.removeEventListener('keydown',keydown);
     dialog.removeEventListener('click',stopEntry,true);
     dialog.removeEventListener('keydown',stopEntry,true);
     preference?.removeEventListener?.('change',motionChanged);
     if(modal){if(dialog.open)dialog.close();document.body.style.overflow=previousOverflow}
     else dialog.removeAttribute('open');
     // The shop may have been unmounted by a real navigation or account change.
     requestAnimationFrame(()=>{const button=returnRef.current;if(button?.isConnected&&!button.disabled&&!document.querySelector('.wl-pack-opening-dialog[open]'))button.focus()});
   };
 },[sourceRef,returnRef]);
 return h('dialog',{ref:dialogRef,className:'wl-pack-opening-dialog','aria-labelledby':titleId,onCancel:cancel},
   h('div',{className:'wl-pack-dialog-content'},
     h('header',{className:'wl-pack-dialog-top'},h('span',{id:titleId,className:'wl-pack-dialog-title'},en?'Pack opening':'Abertura de pacote'),
       h('button',{type:'button',className:'wl-pack-pause',disabled:busy,onClick:onPause},en?'Resume later':'Retomar depois')),
     h('div',{className:'wl-envelope-receipt',ref:panelRef},children)));
}
function PackShop(props){return React.createElement(PackShopAccount,{...props,key:props.userId})}
function PackShopAccount({lang,coins,onChanged,onNavigate:navigate,allowBuy,userId,target,showExchange,goTrail:trail,onOpenDiary:diary}){
 const h=shopH,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [offer,setOffer]=React.useState(null),[qty,setQty]=React.useState(1),[error,fail]=React.useState(''),[busy,lock]=React.useState(false),[reveal,setReveal]=React.useState(null),[now,tick]=React.useState(Date.now);
 const [pending,setPending]=React.useState(null),[storageReady,setStorageReady]=React.useState(false),guard=React.useRef(false);
 const buyButton=React.useRef(null), revealPanel=React.useRef(null), shelfArt=React.useRef(null);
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
 // Closing the scene early is presentation-only; the same pending order remains recoverable.
 function pauseReveal(){if(!guard.current&&!busy)setReveal(null)}
 // A retomada de um pedido salvo sempre tem prioridade sobre a próxima oferta.
 const waiting=offer&&!pending&&!free&&!allowBuy;
 const nextTime=waiting&&Number.isFinite(offer.next)?new Date(offer.next):null;
 const buyLabel=busy?t('Abrindo…','Opening…'):
   pending?t('Retomar abertura','Resume opening'):
   !offer?(error?t('Oferta indisponível','Offer unavailable'):t('Carregando…','Loading…')):
   free?t('Abrir grátis','Open free'):t('Comprar','Buy')+' · '+count*offer.price+' '+t('moedas','coins');
 return h('section',{className:'panel wl-shop-page wl-pack-shop','data-free-only':allowBuy?undefined:'true'},
 h('div',{className:'wl-pack-catalog',inert:reveal?'':undefined},
 h('header',{className:'wl-shop-header'},h('div',null,h('h2',null,t('Loja de pacotes','Pack shop'))),showExchange&&onNavigate&&h('button',{className:'ghost wl-shop-route',type:'button',onClick:()=>onNavigate('loja')},t('Cosméticos','Cosmetics'))),
 h('div',{className:'wl-pack-shelf'},h('section',{className:'wl-pack-available','aria-labelledby':'wl-pack-available-title'},h('h3',{id:'wl-pack-available-title',className:'wl-pack-shelf-label'},waiting?t('Pacote do dia','Daily pack'):t('Disponível agora','Available now')),
 h('div',{className:'wl-pack-offer'},h('div',{className:'wl-pack-art'},h('div',{className:'wl-envelope-store'},h('img',{ref:shelfArt,src:'brand/packs/arara-fechado-v1.webp',width:560,height:909,alt:t("Pacote Ema'ẽ com uma arara-azul","Ema'ẽ pack with a hyacinth macaw"),decoding:'async',onError:e=>{e.currentTarget.hidden=true}}),h('span',{className:'wl-envelope-fallback'},"Ema'ẽ",h('small',null,t('Fauna do Brasil','Brazilian wildlife'))),typeof JournalMark==='function'&&h(JournalMark,{className:'ea-pack-band'}))),
 h('div',{className:'shop-center wl-pack-details'},h('span',{className:'wl-pack-kicker'},t('Coleção geral','General collection')),h('h3',null,t('Fauna do Brasil','Brazilian wildlife')),
 h('div',{className:'wl-shop-balance'},h('span',null,t('Seu saldo','Balance')),h('strong',null,coins+' '+t('moedas','coins'))),
 !pending&&!free&&offer&&allowBuy&&h('label',null,t('Quantidade','Quantity'),' ',h('input',{type:'number',min:1,max,step:1,disabled:busy||max<1,value:count,onChange:e=>setQty(Math.trunc(Number(e.target.value)))})),
 waiting?h(React.Fragment,null,
   h('div',{className:'ea-pack-wait',role:'status'},
    nextTime?t('Próximo pacote grátis','Next free pack'):t('Pacote de hoje já aberto','Today’s pack already opened'),
    nextTime&&h('time',{dateTime:nextTime.toISOString()},nextTime.toLocaleString(en?'en-US':'pt-BR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))),
   onNavigate&&h('button',{ref:buyButton,type:'button',disabled:busy,onClick:()=>onNavigate('colecao')},t('Ver coleção','View collection'))):
 h('button',{ref:buyButton,disabled:busy||!storageReady||(!pending&&(!offer||(free?!offer.basic.eligible:(!offer.paid.eligible||!allowBuy||max<1)))),onClick:()=>open()},buyLabel),error&&h('p',{role:'alert',className:'wl-shop-error'},error)))),
 h(PackLockedPreviews,{lang})),h(PackPreviewSeries,{lang})),
 reveal&&h(PackOpeningDialog,{lang,busy,onPause:pauseReveal,sourceRef:shelfArt,returnRef:buyButton,panelRef:revealPanel},h(PackReveal,{lang,coins,onNavigate,userId,target,showExchange,goTrail,onOpenDiary,extraPrice:offer?.price??0,onOpenAnother:allowBuy&&offer?.paid.eligible?()=>open(true):null,openingAnother:busy,err:error,cards:reveal.cards,summary:reveal.summary,visitAlbum:()=>onNavigate('albuns'),onClose:()=>leave(()=>setReveal(null))})));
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
