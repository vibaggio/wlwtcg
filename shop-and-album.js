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
 return supabase.createClient(SUPABASE_URL,SUPABASE_ANON,{
  accessToken:async()=>token,
  ...(globalThis.document?.documentElement?.dataset?.alfa==='aberto'&&globalThis.EmaeOpenLegal?.digest
   ?{global:{headers:{'X-Client-Info':'emae/'+globalThis.EmaeOpenLegal.digest}}}:{})
 });
}
function shopReceiptCards(ids,cards,userId){
 if(!Array.isArray(ids)||!ids.length||!ids.every(shopOrderUuid)||new Set(ids).size!==ids.length||
    !Array.isArray(cards)||cards.length!==ids.length)throw Error('shop_receipt_incomplete');
 const byId=new Map(cards.map(c=>[c.card_id,c]));
 if(byId.size!==ids.length||!ids.every(id=>byId.get(id)?.owner_id===userId))throw Error('shop_receipt_incomplete');
 return ids.map(id=>byId.get(id));
}

// Static design previews only. Deliberately no SKU, price, eligibility or purchase callback.
const PACK_LOCKED_PREVIEWS=Object.freeze([
 Object.freeze({key:'pampa',title:'Pampa',kind:['Pacote de bioma','Biome pack'],art:'brand/packs/pampa-fechado-v2.webp'}),
 Object.freeze({key:'felidae',title:'Felidae',kind:['Pacote de família','Family pack'],art:'brand/packs/felidae-fechado-v2.webp'})
]);
function PackLockedPreviews({lang}){
 const h=shopH,l=lang==='en'?1:0;
 return h('section',{className:'wl-pack-upcoming','aria-labelledby':'wl-pack-upcoming-title'},
   h('h3',{id:'wl-pack-upcoming-title',className:'wl-pack-shelf-label'},l?'Coming soon':'Em breve'),
   h('div',{className:'wl-pack-upcoming-grid'},PACK_LOCKED_PREVIEWS.map(model=>
     h('article',{key:model.key,className:'wl-pack-locked','data-pack-preview':model.key},
       h('div',{className:'wl-pack-locked-art'},
         h('div',{className:'ea-pack-print','aria-hidden':true},
         h('img',{src:model.art,alt:'',width:560,height:909,decoding:'async',draggable:false,onError:e=>{e.currentTarget.hidden=true}}),
         h('span',{className:'wl-pack-preview-fallback','aria-hidden':true},"Ema'ẽ",h('strong',null,model.title)),
         typeof JournalMark==='function'&&h(JournalMark,{className:'ea-pack-band'})),
         h('span',{className:'wl-pack-locked-state'},h('svg',{viewBox:'0 0 20 20',width:16,height:16,fill:'none',stroke:'currentColor',strokeWidth:1.7,'aria-hidden':true},h('rect',{x:4,y:9,width:12,height:8,rx:2}),h('path',{d:'M7 9V6a3 3 0 0 1 6 0v3'})),h('span',{className:'wl-pack-sr-only'},l?'Locked: ':'Bloqueado: '),l?'Coming soon':'Em breve')),
       h('div',{className:'wl-pack-locked-details'},h('h4',null,model.title),h('p',null,model.kind[l]))))));
}
function OrderReview({question,answer,en}){
 const h=shopH,ref=React.useRef(null),title=React.useId(),body=React.useId();
 React.useLayoutEffect(()=>{
   const el=ref.current;
   el.showModal();
   return()=>{if(el.open)el.close()};
 },[]);
 return h('dialog',{ref,className:'wl-order-review','aria-labelledby':title,'aria-describedby':body,
   onCancel:e=>{e.preventDefault();answer(false)}},
   h('h2',{id:title},question.title),
   h('p',{id:body},question.body),
   h('div',null,
     h('button',{type:'button',className:'ghost',onClick:()=>answer(false)},en?'Cancel':'Cancelar'),
     h('button',{type:'button',className:'wl-order-ok',onClick:()=>answer(true)},question.action)));
}
function PackOpeningDialog({lang,busy,done,onPause,sourceRef,returnRef,panelRef,children}){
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
       h('button',{type:'button',className:'wl-pack-pause',disabled:busy,onClick:onPause},done?(en?'Done':'Concluir'):(en?'Pause':'Pausar'))),
     h('div',{className:'wl-envelope-receipt',ref:panelRef},children)));
}
function PackShop(props){return React.createElement(PackShopAccount,{...props,key:props.userId})}
function PackShopAccount({intro=false,linkReceipt,lang,coins,onChanged,onNavigate:navigate,allowBuy,userId,target,showShopOptions,goTrail:trail,onOpenDiary:diary}){
 const h=shopH,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [offer,setOffer]=React.useState(null),[qty,setQty]=React.useState(1),[error,fail]=React.useState(''),[busy,lock]=React.useState(false),[reveal,setReveal]=React.useState(null),[now,tick]=React.useState(Date.now);
 const [pending,setPending]=React.useState(null),[storageReady,setStorageReady]=React.useState(false),guard=React.useRef(false);
 const [question,ask]=React.useState(null),resolveReview=React.useRef(null),mounted=React.useRef(false);
 const [seen,markSeen]=React.useState(null),done=!!reveal&&seen===reveal.requestId;
 const onRevealed=React.useCallback(()=>markSeen(reveal.requestId),[reveal]);
 React.useLayoutEffect(()=>{
   mounted.current=true;
   return()=>{mounted.current=false;resolveReview.current?.(false);resolveReview.current=null};
 },[]);
 function review(details){
   if(!mounted.current)return Promise.resolve(false);
   return new Promise(resolve=>{resolveReview.current=resolve;ask(details)});
 }
 const restoreBuy=React.useRef(false);
 React.useLayoutEffect(()=>{
   if(!busy&&!question&&restoreBuy.current){
     restoreBuy.current=false;
     if(!reveal)buyButton.current?.focus();
   }
 },[busy,question,reveal]);
 function answer(ok){
   const resolve=resolveReview.current;
   resolveReview.current=null;ask(null);resolve?.(ok);
   if(!ok)restoreBuy.current=true;
 }
 const offerRevision=React.useRef(0);
 const buyButton=React.useRef(null), revealPanel=React.useRef(null), shelfArt=React.useRef(null);
 async function load(){
   const revision=++offerRevision.current;
   const [paid,basic]=await Promise.all([db.rpc('app_shop_offer',{p_free:false}),db.rpc('app_shop_offer',{p_free:true})]);
   if(revision!==offerRevision.current)return;
   if(!paid.data||!basic.data||paid.error||basic.error)throw new Error(t('Oferta indisponível','Offer unavailable'));
   const stock=basic.data.stock;
   let next;
   if(stock){
     next=stock.daily+stock.bonus>0?0:Date.parse(stock.reset);
   }else{
     const [when,today]=await Promise.all([db.rpc('app_next_free_pack'),db.rpc('app_free_pack_today')]);
     if(when.error||today.error)throw when.error||today.error;
     next=today.data?Date.parse(when.data):0;
   }
   if(revision===offerRevision.current)setOffer({stock,next,price:paid.data.price,paid:paid.data,basic:basic.data});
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
   const refresh=()=>{
     if(guard.current)return;
     sync();load().catch(e=>{if(active)fail(orderError(e))});
   };
   refresh();const id=setInterval(()=>tick(Date.now()),1000);
   const changed=e=>{if(e.key===null||e.key==='wl_shop_order_notice:'+userId)refresh()};
   window.addEventListener('storage',changed);window.addEventListener('focus',refresh);
   window.addEventListener('wl-packs-updated',refresh);
   return()=>{active=false;offerRevision.current++;clearInterval(id);window.removeEventListener('storage',changed);window.removeEventListener('focus',refresh);window.removeEventListener('wl-packs-updated',refresh)};
 },[userId]);
 const stock=offer?.stock;
 React.useEffect(()=>{
   if(!stock)return;
   const delay=Date.parse(stock.reset)-Date.parse(stock.clock);
   if(!(delay>0))return;
   const timer=setTimeout(()=>load().catch(e=>fail(orderError(e))),delay+250);
   return()=>clearTimeout(timer);
 },[stock]);
 const free=offer&&(stock?stock.daily+stock.bonus>0:now>=offer.next),max=offer?.price>0?Math.floor(coins/offer.price):0,count=Math.min(max,Math.max(1,qty||1));
 React.useEffect(()=>{
   if(free||!allowBuy||!offer?.paid.eligible)return;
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
 // A conta pode mudar durante o IndexedDB, a compra ou a leitura do recibo.
 // A requisição salva continua vinculada ao titular para retomada explícita.
 async function requireOwner(){
   if(!mounted.current||!await emaeSessionMatches(userId)||!mounted.current)
     throw Error('shop_session_changed');
 }
 async function open(another=false){
 if(guard.current||!storageReady)return;
 guard.current=true;lock(true);fail('');
 const work=async()=>{
 let checkoutClient=await shopCheckoutClient(userId);
 let request=await shopPendingOrder(userId);
 await requireOwner();
 if(intro&&request&&!request.p_free)throw Error(t('Confira o pedido pendente na loja.','Review your pending order in the shop.'));
 setPending(request);
 // The request must still be the one displayed when the player clicked.
 if(request&&request.p_request!==(another===true?reveal?.requestId:pending?.p_request))
   throw Error('shop_order_changed');
 // A stale resume button is never interpreted as consent for a new purchase.
 if(pending&&!request&&!another){await load();return}
 // A revealed receipt remains recoverable until the player leaves it or confirms a new order.
 const nextOrder=another===true&&reveal&&(!request||request.p_request===reveal.requestId);
 if(!request||nextOrder){
   if(!offer)return;
   const isFree=!!free,quantity=another||isFree?1:count;
   const selected=isFree?offer.basic:offer.paid;
   if(!selected?.eligible||(!isFree&&(!allowBuy||max<quantity||quantity<1)))return;
   if(!isFree){
     const total=quantity*selected.price;
     if(!await review({
       title:t('Comprar '+quantity+(quantity===1?' pacote?':' pacotes?'),'Buy '+quantity+(quantity===1?' pack?':' packs?')),
       body:t('Saldo em moedas de jogo','Game coin balance')+' · '+coins+' → '+(coins-total),
       action:t('Comprar por ','Buy for ')+total+t(' moedas',' coins')
     }))return;
     // Consent is tied to this offer and this signed-in account.
     checkoutClient=await shopCheckoutClient(userId);
     if(!mounted.current)return;
   }
   request=await shopPendingOrder(userId,'save',request?.p_request??null,{p_request:crypto.randomUUID(),p_product:selected.product,p_version:selected.version,p_price:selected.price,p_quantity:quantity,p_free:isFree});
   shopNotifyOrder(userId);setPending(request);
 }
 if(reveal&&request.p_request!==reveal.requestId)setReveal(null);
 await requireOwner();
 const result=await checkoutClient.rpc('app_shop_checkout',request);
 await requireOwner();
 if(result.error){
   // These explicit business rejections occur before a new receipt is created.
   // An ambiguous network or receipt conflict must retain the original request.
   const depleted=request.p_free&&result.error.code==='P0001'&&(/^Próximo pacote em /.test(result.error.message)||result.error.message==='Dia atualizado. Confira os pacotes.');
   if(depleted||result.error.code==='P0001'&&['Oferta atualizada. Confira o novo preço.','Compra indisponível','Saldo insuficiente'].includes(result.error.message)){
     setPending(await shopPendingOrder(userId,'clear',request.p_request));shopNotifyOrder(userId);await load();
     if(depleted)throw Error(t('Saldo atualizado. Confira os pacotes disponíveis.','Balance updated. Check available packs.'));
   }
   throw result.error;
 }
 const ids=result.data,cards=[],found=[];
 if(!Array.isArray(ids)||!ids.length||!ids.every(shopOrderUuid)||new Set(ids).size!==ids.length)throw Error('shop_receipt_incomplete');
 let discoveriesKnown=true;
 for(let start=0;start<ids.length;start+=50){
   const part=ids.slice(start,start+50);
   const [a,b]=await Promise.all([checkoutClient.from('v_card_full').select('*').in('card_id',part),Promise.resolve().then(()=>checkoutClient.rpc('app_pack_discoveries',{p_cards:part})).catch(()=>({error:true}))]);
   await requireOwner();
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
   if(await review({title:t('Encerrar abertura?','Close opening?'),body:message,action:t('Encerrar','Close opening')})){
     await requireOwner();
     setPending(await shopPendingOrder(userId,'clear',request.p_request));shopNotifyOrder(userId);setReveal(null);
     fail(t('Abertura encerrada. Nenhuma nova cobrança foi realizada. Confira sua coleção e seu álbum.','Opening closed. No additional charge was made. Check your collection and album.'));
     window.dispatchEvent(new Event('wl-packs-updated'));await Promise.all([load(),onChanged?.()]);return;
   }
   throw Error('shop_receipt_incomplete');
 }
 const ordered=shopReceiptCards(ids,cards,userId).map(c=>
   globalThis.EmaeMedia?.card?.(c)||{...c,image_url:null,photographer:null});
 const discoveries=discoveriesKnown?found:[],fresh=ordered.filter(c=>discoveries.includes(c.card_id));
 markSeen(null);setReveal({requestId:request.p_request,cards:ordered,summary:{discoveries,discoveriesKnown,eqPack:{free:request.p_free},newIds:fresh.map(c=>c.species_id),names:fresh.map(c=>c.common_name),alts:[]}});
 window.dispatchEvent(new Event('wl-packs-updated'));await Promise.all([load(),onChanged?.()]);
 };
 try{
   await work();
 }catch(e){
   if(e?.message==='shop_session_changed')setReveal(null);
   fail(orderError(e));
 }finally{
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
 // The receipt shortcut uses the same acknowledgement as all other exits.
 // Only card IDs travel with the route. The collection reloads current ownership.
 const onViewPack=linkReceipt&&reveal&&onNavigate
   ? ()=>leave(()=>navigate('colecao',{packIds:reveal.cards.map(card=>card.card_id)}))
   : undefined;
 const goTrail=typeof trail==='function'?id=>leave(()=>trail(id)):undefined;
 const onOpenDiary=typeof diary==='function'?()=>leave(diary):undefined;
 // Closing the scene early is presentation-only; the same pending order remains recoverable.
 function pauseReveal(){
   if(guard.current||busy)return;
   if(done)return leave(()=>setReveal(null));
   setReveal(null);
 }
 // A retomada de um pedido salvo sempre tem prioridade sobre a próxima oferta.
 const canBuy=!!allowBuy&&offer?.paid?.eligible===true;
 const waiting=offer&&!pending&&!free&&!canBuy;
 const nextTime=waiting&&Number.isFinite(offer.next)?new Date(offer.next):null;
 const buyLabel=busy?t('Abrindo…','Opening…'):
   pending?t('Retomar abertura','Resume opening'):
   !offer?(error?t('Oferta indisponível','Offer unavailable'):t('Carregando…','Loading…')):
   free?t('Abrir grátis','Open free'):
   max<1&&allowBuy?t('Faltam '+(offer.price-coins)+' moedas','You need '+(offer.price-coins)+' more coins'):
   t('Comprar','Buy')+' · '+count*offer.price+' '+t('moedas','coins');
 return h('section',{className:'panel wl-shop-page wl-pack-shop','data-free-only':canBuy?undefined:'true'},
 h('div',{className:'wl-pack-catalog',inert:reveal?'':undefined},
 h('header',{className:'wl-shop-header'},h('div',null,intro?h(React.Fragment,null,h('h2',{tabIndex:-1,'aria-describedby':'ea-arrival-progress'},t('Seus primeiros pacotes','Your first packs')),
 h('p',null,t('Abra um pacote e vire as cartas para descobrir quem chegou à sua coleção. Suas moedas ficam guardadas.','Open a pack and turn over the cards to see who joined your collection. Your coins stay yours.'))):h('h2',null,t('Loja de pacotes','Pack shop'))),showShopOptions&&onNavigate&&window.EmaeVersos&&h('button',{className:'ghost wl-shop-route',type:'button',onClick:()=>onNavigate('versos')},t('Versos de carta','Card backs')),showShopOptions&&onNavigate&&h('button',{className:'ghost wl-shop-route',type:'button',onClick:()=>onNavigate('loja')},t('Cosméticos','Cosmetics'))),
 h('div',{className:'wl-pack-shelf'},h('section',{className:'wl-pack-available','aria-labelledby':'wl-pack-available-title'},h('h3',{id:'wl-pack-available-title',className:'wl-pack-shelf-label'},waiting?t('Pacote do dia','Daily pack'):t('Disponível agora','Available now')),
 h('div',{className:'wl-pack-offer'},h('div',{className:'wl-pack-art'},h('div',{className:'wl-envelope-store'},h('img',{ref:shelfArt,src:'brand/packs/arara-fechado-v1.webp',width:560,height:909,alt:t("Pacote Ema'ẽ com uma arara-azul","Ema'ẽ pack with a hyacinth macaw"),decoding:'async',onError:e=>{e.currentTarget.hidden=true}}),h('span',{className:'wl-envelope-fallback'},"Ema'ẽ",h('small',null,t('Fauna do Brasil','Brazilian wildlife'))),typeof JournalMark==='function'&&h(JournalMark,{className:'ea-pack-band'}))),
 h('div',{className:'shop-center wl-pack-details'},h('span',{className:'wl-pack-kicker'},t('Coleção geral','General collection')),h('h3',null,t('Fauna do Brasil','Brazilian wildlife')),
 globalThis.EmaeAcervo&&offer&&h('p',{className:'eq-offer'},pending?t('Os apoios da abertura ficam em Coleção → Equilíbrio.','Find your support cards in Collection → Equilíbrio.'):
   now<EmaeAcervo.drawStart?(free||waiting?t('5 cartas de fauna + 1 apoio do Equilíbrio','5 wildlife cards + 1 Equilíbrio support'):
    t('Por pacote, 5 cartas de fauna + 2 apoios do Equilíbrio','Per pack, 5 wildlife cards + 2 Equilíbrio supports')):
   t('Por pacote, 5 cartas de fauna e 1 apoio (70%) ou 2 apoios (30%).','Each pack contains 5 wildlife cards and 1 support (70%) or 2 supports (30%).')),
 stock&&h('div',{className:'ea-pack-stock',role:'status'},
   h('strong',null,t('Grátis disponíveis','Free packs available')+' · '+(stock.daily+stock.bonus)),
   h('div',null,t('Reserva ','Reserve ')+stock.daily+'/4'+(stock.bonus?t(' + '+stock.bonus+' de bônus',' + '+stock.bonus+' bonus'):'')+t(' · +2 à meia-noite (Brasília)',' · +2 at midnight (Brasília)')),
   h('div',null,stock.days>=5?t('Meta da semana concluída · +2 pacotes','Weekly goal reached · +2 packs'):
     t('Semana · '+stock.days+'/5 dias ativos para ganhar 2 pacotes','Week · '+stock.days+'/5 active days for 2 packs'))),
 h('div',{className:'wl-shop-balance'},h('span',null,t('Moedas de jogo','Game coins')),h('strong',null,coins)),
 !pending&&!free&&offer&&canBuy&&max<1&&h('span',{className:'eq-offer'},t('Pacote extra · ','Extra pack · ')+offer.price+t(' moedas',' coins')),
 !pending&&!free&&offer&&canBuy&&max>0&&h('label',null,t('Quantidade','Quantity'),' ',h('input',{type:'number',min:1,max,step:1,disabled:busy||max<1,value:count,onChange:e=>setQty(Math.trunc(Number(e.target.value)))})),
 waiting?h(React.Fragment,null,
   h('div',{className:'ea-pack-wait',role:'status'},
    nextTime?t('Próximo pacote grátis','Next free pack'):t('Pacote de hoje já aberto','Today’s pack already opened'),
    nextTime&&h('time',{dateTime:nextTime.toISOString()},nextTime.toLocaleString(en?'en-US':'pt-BR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})+' (Brasília)')),
   onNavigate&&h('button',{ref:buyButton,type:'button',disabled:busy,onClick:()=>onNavigate('colecao')},t('Ver coleção','View collection'))):
 h('button',{ref:buyButton,disabled:busy||!storageReady||(!pending&&(!offer||(free?!offer.basic.eligible:(!offer.paid.eligible||!allowBuy||max<1)))),onClick:()=>open()},buyLabel),error&&h('p',{role:'alert',className:'wl-shop-error'},error)))),
 intro?h('button',{className:'ghost',type:'button',disabled:busy,onClick:()=>onNavigate('menu-jogar')},t('Conhecer os jogos','Explore the games')):h(PackLockedPreviews,{lang}))),
 question&&h(OrderReview,{en,question,answer}),
 reveal&&h(PackOpeningDialog,{lang,busy,done,onPause:pauseReveal,sourceRef:shelfArt,returnRef:buyButton,panelRef:revealPanel},h(PackReveal,{lang,coins,onNavigate,userId,target,goTrail,onOpenDiary,onViewPack,onRevealed,key:intro?reveal.requestId:undefined,intro,extraPrice:free?0:offer?.price??0,freeNext:!!free,onOpenAnother:(free?offer.basic.eligible:canBuy)?()=>open(true):null,openingAnother:busy,err:error,cards:reveal.cards,summary:reveal.summary,visitAlbum:()=>onNavigate('albuns'),onClose:()=>leave(()=>setReveal(null))})));
}

function DepositedCard({card,lang}){
 const [open,set]=React.useState(false);
 return shopH(React.Fragment,null,shopH('button',{className:'deposit-face',onClick:()=>set(true),'aria-label':globalThis.EmaeConfirmacaoAlbum?.describe(card,lang==='en')||card.common_name},shopH(CardFace,{c:card,lang})),open&&ReactDOM.createPortal(shopH(CardModal,{c:card,lang,onClose:()=>set(false)}),document.body));
}
async function speciesPhotoCatalog(){
 const [catalog,photos]=await Promise.all([db.from('v_species_catalog').select('*').order('common_name'),db.rpc('app_species_photo_options')]);
 const bySpecies=new Map();
 for(const row of photos.data||[]){const list=bySpecies.get(row.species_id)||[];list.push({url:row.url||db.storage.from('fotos').getPublicUrl(row.storage_path).data.publicUrl,credit:row.credit});bySpecies.set(row.species_id,list)}
 return {...catalog,data:catalog.data?.map(s=>{const photos=bySpecies.get(s.species_id)||[];return {...s,photos,image_url:photos[0]?.url||s.image_url,photographer:photos[0]?.credit||s.photographer}})};
}
