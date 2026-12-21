// O histórico confirmado pelo servidor é a fonte dos apoios. Não há sorteio
// ao abrir a tela nem contadores locais, pedidos adicionais ou mutações.
(() => {
 'use strict';
 if(!globalThis.EmaeEquilibrio?.active || typeof EmaeDadosEQ==='undefined')return;
 const {cards,notes}=EmaeDadosEQ;
 const byId=new Map(cards.map(c=>[c.id,c]));
 const clean=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
 const byLatin=new Map(cards.filter(c=>c.kind==='fauna').map(c=>[clean(c.latin),c]));
 for(const old of ['platalea','versicolor'])byLatin.set('anas '+old,byLatin.get('spatula '+old));
 const animal=c=>byLatin.get(clean(c?.scientific_name));
 // Série imutável. Uma expansão deve adicionar uma série, sem alterar a sequência anterior.
 const edition=[56,57,58,59,60,61,62,63,64,65,66,67,68,69,76,77,78,79,80,81,84,85,86,87,88,89,90,91,92,93];
 const types={flora:'Flora',paisagem:'Paisagem',fungo:'Fungo',equipe:'Equipe',estrutura:'Estrutura',equipamento:'Equipamento'};
 const areas={pantanal:'Pantanal',cerrado:'Cerrado',laboratorio:'Acervo misto',flores:'Flores e visitantes'};
 // Uma rotação completa sem repetição. As aberturas em lote compartilham
 // a hora da transação, e o ID da abertura desempata a ordem.
 function sequence(firstId){
  let state=2166136261;
  for(const ch of firstId)state=Math.imul(state^ch.charCodeAt(0),16777619)>>>0;
  const first=state%2?91:90,second=first===91?87:88;
  const rest=edition.filter(n=>![90,91,87,88].includes(n));
  for(let i=rest.length-1;i>0;i--){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   const j=Math.floor((state/4294967296)*(i+1));
   [rest[i],rest[j]]=[rest[j],rest[i]];
  }
  rest.splice(4,0,181-first,175-second);
  return [first,second,...rest];
 }
 function collection(rows,owner){
  const counts=new Map(),items=[],seen=new Set();
  let series;
  for(const row of rows){
   if(row.user_id!==owner||!['free','purchased'].includes(row.source))continue;
   if(typeof row.id!=='string'||!row.id||typeof row.opened_at!=='string')throw Error('opening');
   if(seen.has(row.id))continue;
   seen.add(row.id);
   series??=sequence(row.id);
   for(let i=0;i<(row.source==='free'?1:2);i++){
    const id=series[items.length%series.length],copy=(counts.get(id)||0)+1;
    counts.set(id,copy);
    items.push({id,copy,when:row.opened_at,source:row.source});
   }
  }
  return {counts,items};
 }
 async function pages(build){
  const rows=[],size=500;
  for(let offset=0;;offset+=size){
   const {data,error}=await build().range(offset,offset+size-1);
   if(error||!Array.isArray(data))throw Error('catalog');
   rows.push(...data);
   if(data.length<size)return rows;
  }
 }
 async function inventory(client,owner){
  if(!owner)throw Error('session');
  const list=await pages(()=>client.from('pack_openings').select('id,user_id,opened_at,source')
   .eq('user_id',owner).in('source',['free','purchased']).order('opened_at').order('id'));
  return collection(list,owner);
 }
 async function loadDeck(client,owner){
  if(!owner)throw Error('session');
  const [support,animals]=await Promise.all([inventory(client,owner),pages(()=>client.from('v_card_full')
    .select('card_id,owner_id,scientific_name,frame_key,art_style_key,minted_at').eq('owner_id',owner).order('card_id'))]);
  const ids=new Set(support.counts.keys());
  const designs=[];
  for(const card of animals){
   if(card.owner_id!==owner)continue;
   const c=animal(card);
   // Uma vaga por espécie. Respeitar o primeiro exemplar na ordem estável da consulta.
   if(!c||ids.has(c.id))continue;
   ids.add(c.id);
   designs.push([c.id,EmaeFrenteEQ.issuedIndex(card),EmaeFrenteEQ.formatIndex(card.art_style_key)]);
  }
  return {ids:Array.from(ids).sort((a,b)=>a-b),designs};
 }
 async function playable(client,owner){return (await loadDeck(client,owner)).ids}
 function forReceipt(data,animals,free){
  if(!animals.length||animals.length%5!==0||!animals[0].minted_at||animals.some(c=>c.minted_at!==animals[0].minted_at))return null;
  const matched=data.items.filter(item=>item.when===animals[0].minted_at&&item.source===(free?'free':'purchased'));
  return matched.length===animals.length/5*(free?1:2)?matched:null;
 }
 const h=(...args)=>React.createElement(...args);
 function useInventory(client,owner){
  const [v,set]=React.useState(null),[revision,refresh]=React.useReducer(i=>i+1,0);
  React.useEffect(()=>{
   let live=true;
   inventory(client,owner).then(data=>{if(live)set({owner,data})},()=>{if(live)set({owner,error:true})});
   return ()=>{live=false};
  },[client,owner,revision]);
  return {...(v?.owner===owner?v:{}),retry:()=>{set(null);refresh()}};
 }
 function status(v,en){
  return v.error?h('div',{className:'eq-retry',role:'alert'},en?'Could not load support cards. ':'Não foi possível consultar os apoios. ',
   h('button',{type:'button',className:'ghost',onClick:v.retry},en?'Retry lookup':'Consultar de novo')):
   h('p',{role:'status'},en?'Looking up support cards…':'Consultando apoios…');
 }
 function stats(card,lang){
  const c=animal(card),en=lang==='en';
  return c?EmaeFrenteEQ.face(h,c,en):en?'No Equilíbrio profile yet':'Ainda sem ficha do Equilíbrio';
 }
 function imageError(event){event.currentTarget.hidden=true}
 function trump(card,en){
  const score=Number(card.float_score),hasScore=card.float_score!=null&&Number.isFinite(score);
  const tier=rarityOf(card.rarity_tier);
  const labels=en?['Mass','Length','Lifespan']:['Massa','Comprimento','Vida'];
  return h('span',{className:'ea-trump'},
   h('span',{className:'ea-trump-values'},ATTR_ORDER.map((key,i)=>{
    const attr=card.attributes?.[key],value=fmtCardValue(attr?.value);
    const unit=attr?.unit&&attr.value!=null?attrUnitLabel(key,attr.unit,en):'';
    return h('span',{className:'ea-stat',key,'data-attr':key},
     h('span',{className:'ea-stat-label'},h(AttrIcon,{attrKey:key,size:'5cqw'}),labels[i]),
     h('b',{'data-digits':value.length>7?'long':value.length>5?'medium':'short'},value),
     h('span',{className:'ea-stat-unit'},unit));
   })),
   h('span',{className:'ea-trump-grade'},
    h('span',null,h('i',{style:{backgroundColor:tier.color},'aria-hidden':true}),rarityLabel(card.rarity_tier,en)),
    hasScore&&h('span',null,'Float ',String(card.float_score).replace('.',en?'.':','))));
 }
 function Fauna({card,lang,frame='legacy',props,foil,engraving,emblem,reveal,equilibrio=true}){
  const c=animal(card);
  if(!c)return null;
  const en=lang==='en',panel=equilibrio?EmaeFrenteEQ.face(h,c,en):trump(card,en);
  // O modelo antigo conserva a fotografia, o medidor e a cor de origem.
  if(frame==='legacy'&&EmaeFrenteEQ.original(card.minted_at)&&typeof ClassicFace==='function'){
   const fieldInfo=h('div',{className:'eq-classic','data-eq':c.id,'data-short':String(c.effect.length<=80)},panel);
   const habitats=globalThis.EmaeAmbientes?.badge(h,c.latin,en);
   return h(ClassicFace,{c:card,lang,reveal,fieldInfo,habitats});
  }
  const meta={
   name:card.common_name,latin:card.scientific_name,family:card.family,
   status:iucnBadge(card.conservation_status)?.code,statusLabel:card.conservation_status,
   biome:card.primary_biome,credit:cardAuthor(card.photographer),serial:card.serial_number,
   supply:card.max_supply,format:card.art_style_key,src:card.image_url,
   position:(card.focal_x??50)+'% '+(card.focal_y??50)+'%'
  };
  return EmaeFrenteEQ.print(h,c,{meta,en,frame,props,foil,engraving,emblem,imageError,panel});
 }
 function Support({id,copy,en,enlarge}){
  return EmaeFrenteEQ.print(h,byId.get(id),{copy,en,enlarge,imageError});
 }
 function details(card,lang){
  const c=animal(card),en=lang==='en';
  if(!c)return h('p',null,en?'No Equilíbrio profile yet.':'Esta espécie ainda não tem ficha no Equilíbrio.');
  return h('section',{className:'eq-rule'},h('strong',null,'Equilíbrio'),
   h('div',null,(en?'Scenarios · ':'Cenários · ')+c.areas.map(k=>areas[k]).join(' · ')),
   notes[c.id]&&h('details',null,h('summary',null,en?'Ecology · PT':'Nota ecológica'),h('p',null,notes[c.id])));
 }
 function Zoom({item,en,close}){
  const ref=React.useRef(null);
  React.useEffect(()=>{const el=ref.current;el.showModal();return ()=>el.close()},[]);
  return h('dialog',{className:'eq-zoom',ref,'aria-label':byId.get(item.id).name,
   onCancel:e=>{e.preventDefault();close()},onClick:e=>{if(e.target===ref.current)close()}},
   h(Support,{...item,en}),h('button',{className:'eq-close',type:'button',onClick:close},en?'Close':'Fechar'));
 }
 function SupportList({items,en}){
  const [current,setCurrent]=React.useState(null);
  return h(React.Fragment,null,
   h('div',{className:'eq-shelf'},items.map((item,i)=>h(Support,{...item,en,key:i,enlarge:()=>setCurrent(item)}))),
   current&&h(Zoom,{item:current,en,close:()=>setCurrent(null)}));
 }
 function Receipt({client,userId,lang,cards,free}){
  const en=lang==='en',v=useInventory(client,userId);
  const items=v.data&&forReceipt(v.data,cards,free);
  return h('section',{className:'eq-receipt'},h('strong',null,en?'Equilíbrio · Support cards':'Equilíbrio · Cartas de apoio'),
   !v.data?status(v,en):!items?h('p',null,en?'See your support cards in Collection → Equilíbrio.':'Confira seus apoios em Coleção → Equilíbrio.'):
   h(React.Fragment,null,h('p',null,(en?'Added to your support cards · ':'Apoios recebidos · ')+items.length),h(SupportList,{items,en})));
 }
 function Shelf({client,userId,en}){
  const v=useInventory(client,userId),[filter,set]=React.useState('all');
  const items=v.data?Array.from(v.data.counts,([id,copy])=>({id,copy})):[];
  const filtered=items.filter(x=>filter==='all'||byId.get(x.id).kind===filter);
  return h('details',{className:'eq-library'},h('summary',null,en?'My support cards':'Meus apoios',v.data&&' · '+items.length+' / '+edition.length),
   h('p',null,en?'Each free pack gives one support and each coin pack gives two. Past pack openings count. Your first support is a structure. One copy per deck.':'Cada pacote grátis dá um apoio e cada pacote comprado com moedas dá dois. Aberturas anteriores contam. O primeiro apoio é uma estrutura. Vale uma cópia de cada por baralho.'),
   h('p',null,en?'Choose Nova partida → Minha coleção in Equilíbrio. Supports stay on your account.':'No Equilíbrio, abra Nova partida e escolha Minha coleção. Apoios ficam na conta, sem troca, venda ou consumo.'),
   !v.data?status(v,en):items.length?h(React.Fragment,null,
    h('label',null,en?'Type ':'Tipo ',h('select',{value:filter,onChange:e=>set(e.target.value)},
     h('option',{value:'all'},en?'All':'Todos'),Object.keys(types).map(k=>h('option',{key:k,value:k},types[k])))),
    filtered.length?h(SupportList,{items:filtered,en}):h('p',null,en?'No cards of this type yet.':'Você ainda não tem cartas desse tipo.')):
    h('p',null,en?'Open a pack to start.':'Abra um pacote para começar.'));
 }
 globalThis.EmaeAcervo=Object.freeze({animal,stats,Fauna,details,Support,Shelf,Receipt,inventory,loadDeck,playable,forReceipt,collection,sequence});
})();
