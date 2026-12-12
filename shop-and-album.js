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
 return h('section',{className:'panel'},h('h2',null,t('Cosméticos e equipamentos','Cosmetics and equipment')),err&&h('p',{role:'alert'},err),
 h('div',{className:'shop-layout'},h('nav',{'aria-label':t('Filtros','Filters')},categories.map(([id,pt,eng])=>h('button',{type:'button',key:id,'aria-pressed':filter===id,onClick:()=>choose(id)},t(pt,eng)))),
 h('div',{className:'shop-items'},roster.filter(x=>filter==='all'||filter===x.slot).map(x=>h('button',{key:x.slot+x.key,type:'button',className:'shop-item',onClick:()=>{fail('');preview(x)}},h(ItemDrawing,{item:x,base:cfg}),h('b',null,x.name),h('small',null,x.owned?t('Adquirido','Owned'):x.price+' '+t('moedas','coins')))))),
 pick&&h(SealPopup,{title:pick.name,onDismiss:()=>preview(null),locked:busy},drawing(pick,true),h('p',null,pick.owned?t('Já está na sua coleção.','Already in your collection.'):pick.price+' '+t('moedas','coins')),err&&h('p',{role:'alert'},err),!pick.owned&&h('button',{disabled:busy||!data.allowed||coins<pick.price,onClick:buy},t('Confirmar compra','Confirm purchase')),h('button',{className:'ghost',disabled:busy,onClick:()=>preview(null)},t('Fechar','Close'))));
}
function PackShop({lang,coins,onChanged,onNavigate,allowBuy,userId,target,showExchange,goTrail,onOpenDiary}){
 const h=shopH,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [offer,setOffer]=React.useState(null),[qty,setQty]=React.useState(1),[error,fail]=React.useState(''),[busy,lock]=React.useState(false),[reveal,setReveal]=React.useState(null),[now,tick]=React.useState(Date.now);
 const pending=React.useRef(null),guard=React.useRef(false);
 const buyButton=React.useRef(null), revealPanel=React.useRef(null);
 async function load(){
   const [next,paid,basic,today]=await Promise.all([db.rpc('app_next_free_pack'),db.rpc('app_shop_offer',{p_free:false}),db.rpc('app_shop_offer',{p_free:true}),db.rpc('app_free_pack_today')]);
   for(const response of [next,paid,basic,today]) if(response.error) throw response.error;
   if(!paid.data||!basic.data) throw new Error(t('Oferta indisponível','Offer unavailable'));
   setOffer({next:today.data?Date.parse(next.data):0,price:paid.data.price,paid:paid.data,basic:basic.data});
 }
 React.useEffect(()=>{load().catch(e=>fail(e.message));const id=setInterval(()=>tick(Date.now()),1000);return()=>clearInterval(id)},[]);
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
 if(singlePaid===true&&(!allowBuy||max<1))return;
 if(guard.current||(!pending.current&&!free&&(!allowBuy||count<1)))return;
 guard.current=true;lock(true);fail('');
 try{
 let request=pending.current;
 if(!request){
   const isFree=singlePaid!==true&&!!free,quantity=singlePaid===true||isFree?1:count;
   const selected=isFree?offer.basic:offer.paid;
   if(!isFree&&!window.confirm(t('Confirmar compra por ','Confirm purchase for ')+(quantity*selected.price)+t(' moedas?',' coins?')))return;
   request={p_request:crypto.randomUUID(),p_product:selected.product,p_version:selected.version,p_price:selected.price,p_quantity:quantity,p_free:isFree};
   pending.current=request;
 }
 const result=await db.rpc('app_shop_checkout',request);
 if(result.error){
   if(result.error.code==='P0001'){pending.current=null;await load();}
   throw result.error;
 }
 const ids=result.data,cards=[],discoveries=[];
 for(let start=0;start<ids.length;start+=50){const part=ids.slice(start,start+50);
 const [a,b]=await Promise.all([db.from('v_card_full').select('*').in('card_id',part),db.rpc('app_pack_discoveries',{p_cards:part})]);if(a.error||b.error)throw a.error||b.error;cards.push(...a.data);discoveries.push(...b.data)}
 const fresh=cards.filter(c=>discoveries.includes(c.card_id));setReveal({cards,summary:{discoveries,discoveriesKnown:true,newIds:fresh.map(c=>c.species_id),names:fresh.map(c=>c.common_name),alts:[]}});pending.current=null;
 window.dispatchEvent(new Event('wl-packs-updated'));await Promise.all([load(),onChanged?.()]);
 }catch(e){fail(e.message)}finally{guard.current=false;lock(false)}
 }
 if(reveal)return h('div',{ref:revealPanel},h(PackReveal,{lang,coins,onNavigate,userId,target,showExchange,goTrail,onOpenDiary,extraPrice:offer.price,onOpenAnother:allowBuy&&offer.paid.eligible?()=>open(true):null,openingAnother:busy,err:error,cards:reveal.cards,summary:reveal.summary,visitAlbum:()=>onNavigate('albuns'),onClose:()=>setReveal(null)}));
 return h('section',{className:'panel'},h('h2',null,t('Loja de pacotes','Pack shop')),h('div',{className:'shop-layout'},h('nav',null,h('strong',null,t('Pacotes','Packs')),h('button',{className:'ghost',onClick:()=>onNavigate('loja')},t('Cosméticos','Cosmetics'))),
 h('div',{className:'shop-center'},h('div',{className:'shop-booster'},h('span',{className:'shop-foil','aria-hidden':true}),h(WildLensMark,{size:64,idp:'shop-pack'}),h('strong',null,'WildLens'),h('small',null,t('Fauna do Brasil','Brazilian wildlife'))),
 h('p',null,t('Seu saldo','Balance')+' · '+coins),!free&&offer&&h('label',null,t('Quantidade','Quantity'),' ',h('input',{type:'number',min:1,max,step:1,disabled:busy||max<1,value:count,onChange:e=>setQty(Math.trunc(Number(e.target.value)))})),
 h('button',{ref:buyButton,disabled:busy||!offer||(!pending.current&&!free&&(!offer.paid.eligible||!allowBuy||max<1)),onClick:open},busy?t('Abrindo…','Opening…'):pending.current?t('Retomar abertura','Resume opening'):free?t('Abrir grátis','Open free'):t('Comprar','Buy')+' · '+(offer?count*offer.price:'…')+' '+t('moedas','coins')),error&&h('p',{role:'alert'},error))));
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
