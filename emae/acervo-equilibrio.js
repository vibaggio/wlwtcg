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
 // Um resultado por abertura, inclusive em lotes. Os 32 primeiros bits do
 // UUID v4 sorteado pelo servidor são uniformes e independem da origem.
 const drawStart=Date.parse('2026-12-21T22:47:00Z');
 function supportCount(row){
  if(!/^\d{4}-\d{2}-\d{2}T/.test(row.opened_at)||!(Date.parse(row.opened_at)>=drawStart))return row.source==='free'?1:2;
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(row.id))throw Error('opening id');
  return parseInt(row.id.slice(0,8),16)/4294967296<.7?1:2;
 }
 // As duas metades do último bloco do UUID v4 têm 24 bits aleatórios
 // cada, separados entre si e dos bits que determinam a quantidade.
 const finishStart=Date.parse('2026-12-21T23:21:00Z');
 function supportFormat(row,index){
  if(!(Date.parse(row.opened_at)>=finishStart))return 'common_frame';
  const offset=24+6*index;
  const draw=parseInt(row.id.slice(offset,offset+6),16)/16777216;
  return draw<.92?'common_frame':draw<.965?'holographic':draw<.99?'full_art':'holo_full_art';
 }
 function finishLabel(format,en){
  switch(format){
   case 'holographic':return en?'Holographic':'Holográfica';
   case 'full_art':return en?'Full art':'Arte completa';
   case 'holo_full_art':return en?'Holographic full art':'Arte completa holográfica';
   default:return '';
  }
 }
 function collection(rows,owner){
  const counts=new Map(),items=[],variants=new Map(),seen=new Set();
  let series;
  for(const row of rows){
   if(row.user_id!==owner||!['free','purchased'].includes(row.source))continue;
   if(typeof row.id!=='string'||!row.id||typeof row.opened_at!=='string')throw Error('opening');
   if(seen.has(row.id))continue;
   seen.add(row.id);
   series??=sequence(row.id);
   const amount=supportCount(row);
   for(let i=0;i<amount;i++){
    const id=series[items.length%series.length],copy=(counts.get(id)||0)+1;
    counts.set(id,copy);
    const format=supportFormat(row,i),key=id+':'+format;
    const variant=variants.get(key)||{id,format,copy:0};
    variant.copy++;
    variants.set(key,variant);
    items.push({id,format,copy,opening:row.id,slot:i+1,when:row.opened_at,source:row.source});
   }
  }
  return {counts,items,variants};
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
  // Uma vaga por espécie. Para os apoios a mesa só precisa da quantidade
  // utilizável, nunca dos identificadores das aberturas ou do proprietário.
  const copies=Array.from(support.counts,([id,n])=>[id,Math.min(n,20)]).filter(([,n])=>n>1);
  // Na seleção por título, mostrar as edições especiais primeiro.
  // Enviar somente índices numéricos, até o limite de cartas do baralho.
  const finishes=new Map();
  for(const {id,copy,format} of support.variants.values()){
   const code=EmaeFrenteEQ.formatIndex(format);
   if(!code)continue;
   const list=finishes.get(id)||[];
   list.push(...Array(Math.min(20,copy)).fill(code));
   finishes.set(id,list);
  }
  const supportPrints=Array.from(finishes,([id,list])=>[id,list.sort((a,b)=>b-a).slice(0,20)]);
  return {ids:Array.from(ids).sort((a,b)=>a-b),designs,...(copies.length?{copies}:{}),
   ...(supportPrints.length?{supportPrints}:{})};
 }
 async function playable(client,owner){return (await loadDeck(client,owner)).ids}
 function forReceipt(data,animals,free){
  if(!animals.length||animals.length%5!==0||!animals[0].minted_at||animals.some(c=>c.minted_at!==animals[0].minted_at))return null;
  const matched=data.items.filter(item=>item.when===animals[0].minted_at&&item.source===(free?'free':'purchased'));
  return new Set(matched.map(x=>x.opening)).size===animals.length/5?matched:null;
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
 // Raridade e acabamento são dados independentes da emissão. Não deduzir
 // um nível da cor da moldura ou de uma aproximação do float.
 function placeRank(rank,meter){
  if(!rank)return {marks:null,meter};
  const symbol=globalThis.WildLensCards?.editionIcon?.(rank.tier,true);
  if(!symbol)return {marks:null,meter};
  const badge=h('span',{className:'ea-rank','data-rank':rank.tier,style:{'--tier':rank.color},
   role:'img','aria-label':rank.label},symbol);
  // O símbolo fica fora da escala e tem seu próprio nome para leitores de tela.
  if(meter)return {marks:null,meter:h('span',{className:'ea-float-row'},meter,badge)};
  return {marks:h('span',{className:'ea-series-mark'},badge),meter};
 }
 function floatValue(value){
  if(typeof value!=='number'&&typeof value!=='string')return null;
  if(typeof value==='string'&&!/^\d+(?:\.\d+)?$/.test(value.trim()))return null;
  const n=Number(value);
  return Number.isFinite(n)&&n>=0&&n<=1?n:null;
 }
 function floatText(value,en){
  const n=floatValue(value);
  return n===null?null:n.toFixed(6).replace('.',en?'.':',');
 }
 function meterFor(card,en,rank,original){
  const n=floatValue(card.float_score);
  if(n===null)return null;
  return h('span',{className:original?'ea-float floatbar':'ea-float',role:'meter',
    'aria-label':'Float','aria-valuemin':0,'aria-valuemax':1,'aria-valuenow':n,
    'aria-valuetext':floatText(n,en),style:{'--tier':rank?.color||'currentColor'}},
   h('b',{'aria-hidden':true},'Float'),
   h('span',{className:'ea-track'},h('span',{className:'ea-fill',style:{width:Math.round(n*1e6)/1e4+'%'}})));
 }
 function trump(card,en,meter){
  const labels=en?['Mass','Length','Lifespan']:['Massa','Comprimento','Vida'];
  return h('span',{className:'ea-trump'},
   h('span',{className:'ea-trump-values'},ATTR_ORDER.map((key,i)=>{
    const attr=card.attributes?.[key],value=fmtCardValue(attr?.value);
    const raw=typeof attr?.unit==='string'?attr.unit.trim():'';
    const unit=attr?.value==null?'':key==='lifespan'&&['anos','years','yr'].includes(raw)
     ?attrUnitLabel(key,raw,en):raw;
    return h('span',{className:'ea-stat',key,'data-attr':key},
     h('span',{className:'ea-stat-label'},h(AttrIcon,{attrKey:key,size:'5cqw'}),labels[i]),
     h('b',{'data-digits':value.length>7?'long':value.length>5?'medium':'short'},value),
     h('span',{className:'ea-stat-unit'},unit));
   })),
   meter);
 }
 function Fauna({card,lang,frame='legacy',props,foil,engraving,emblem,reveal,equilibrio=true}){
  const c=animal(card);
  if(!c)return null;
  const en=lang==='en';
  const original=EmaeFrenteEQ.visualModel(card,frame)==='legacy'&&typeof ClassicFace==='function';
  const rank=typeof packRarityPresentation==='function'?packRarityPresentation(card,lang):null;
  const {marks,meter}=placeRank(rank,(original||!equilibrio)?meterFor(card,en,rank,original):null);
  const panel=equilibrio?EmaeFrenteEQ.face(h,c,en):trump(card,en,original?null:meter);
  // O modelo antigo conserva a fotografia, o medidor e a cor de origem.
  if(original){
   const fieldInfo=h('div',{className:'eq-classic','data-eq':c.id,'data-short':String(c.effect.length<=125)},panel);
   const habitats=globalThis.EmaeAmbientes?.badge(h,c.latin,en);
   return h(ClassicFace,{c:card,lang,reveal,fieldInfo,habitats,marks,meter});
  }
  const meta={
   name:card.common_name,latin:card.scientific_name,family:card.family,
   status:iucnBadge(card.conservation_status)?.code,statusLabel:card.conservation_status,
   biome:card.primary_biome,credit:cardAuthor(card.photographer),serial:card.serial_number,
   supply:card.max_supply,format:card.art_style_key,src:card.image_url,
   position:(card.focal_x??50)+'% '+(card.focal_y??50)+'%'
  };
  const content=marks?h(React.Fragment,null,marks,panel):panel;
  return EmaeFrenteEQ.print(h,c,{meta,en,frame,props,foil,engraving,emblem,imageError,panel:content});
 }
 function Support({id,copy,en,enlarge,format='common_frame'}){
  const finish=globalThis.WildLensCards?.supportFinish?.(format);
  return EmaeFrenteEQ.print(h,byId.get(id),{copy,en,enlarge,imageError,meta:{format},...finish});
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
   h('div',{className:'eq-shelf'},items.map(item=>{
    const label=finishLabel(item.format,en);
    const caption=label&&h('span',{className:'eq-finish'},label);
    if(!item.opening)return h('div',{className:'eq-variant',key:item.id+':'+item.format},
     h(Support,{...item,en,enlarge:()=>setCurrent(item)}),caption);
    // Uma posição no recibo representa uma unidade. A quantidade total
    // de exemplares do mesmo título aparece somente na estante.
    const single={id:item.id,format:item.format};
    return h('div',{className:'eq-award',key:item.opening+'-'+item.slot},
     h(Support,{...single,en,enlarge:()=>setCurrent(single)}),caption,
     h('span',{className:item.copy===1?'pack-new':'pack-extra'},
      item.copy===1?(en?'New support':'Novo apoio'):(en?'Copy #':'Cópia nº ')+item.copy));
   })),
   current&&h(Zoom,{item:current,en,close:()=>setCurrent(null)}));
 }
 function Opening({client,userId,cards,summary,children}){
  const v=useInventory(client,userId),items=v.data&&forReceipt(v.data,cards,summary.eqPack.free);
  // A arte dos apoios pode carregar enquanto o jogador revela a fauna.
  React.useEffect(()=>{
   if(!items)return;
   for(const id of new Set(items.map(x=>x.id))){
    const image=new Image();
    image.src='equilibrio/pixel/'+id+'.webp';
   }
  },[v.data,cards]);
  return children({items:items||[],loading:!v.data&&!v.error,failed:v.error||items===null,retry:v.retry});
 }
 function Receipt({receipt,en}){
  const {items,loading,failed,retry}=receipt;
  return h('section',{className:'eq-receipt'},
   loading?h('p',{role:'status'},en?'Checking support cards…':'Consultando cartas de apoio…'):
   failed?h('p',{role:'alert'},en?'Support cards could not be confirmed. ':'Não foi possível confirmar os apoios. ',
    h('button',{type:'button',className:'ghost',onClick:retry},en?'Check again':'Consultar novamente')):
   h(React.Fragment,null,h('strong',null,(en?'Equilíbrio supports · ':'Apoios do Equilíbrio · ')+items.length),
    h(SupportList,{items,en})));
 }
 function Shelf({client,userId,en}){
  const v=useInventory(client,userId),[filter,set]=React.useState('all');
  const items=v.data?Array.from(v.data.variants.values()):[];
  const filtered=items.filter(x=>filter==='all'||byId.get(x.id).kind===filter);
  return h('details',{className:'eq-library'},h('summary',null,en?'My support cards':'Meus apoios',v.data&&' · '+v.data.counts.size+' / '+edition.length+(en?' types · ':' tipos · ')+v.data.items.length+(en?' cards':' cartas')),
   h('p',null,en?'After five wildlife cards, each free or coin pack gives one support (70%) or two (30%). The first support is a structure. In New game → My collection, use + and − to choose your copies. Playing keeps them in your collection.':
    'Depois das cinco cartas de fauna, cada pacote grátis ou de moedas traz um apoio (70%) ou dois (30%). O primeiro é uma estrutura. Em Nova partida → Minha coleção, use + e − para escolher quantas cópias levar. Jogar mantém todas na coleção.'),
   !v.data?status(v,en):items.length?h(React.Fragment,null,
    h('label',null,en?'Type ':'Tipo ',h('select',{value:filter,onChange:e=>set(e.target.value)},
     h('option',{value:'all'},en?'All':'Todos'),Object.keys(types).map(k=>h('option',{key:k,value:k},types[k])))),
    filtered.length?h(SupportList,{items:filtered,en}):h('p',null,en?'No cards of this type yet.':'Você ainda não tem cartas desse tipo.')):
    h('p',null,en?'Open a pack to start.':'Abra um pacote para começar.'));
 }
 globalThis.EmaeAcervo=Object.freeze({animal,stats,Fauna,floatText,details,Support,Shelf,Opening,Receipt,drawStart,supportCount,finishStart,finishLabel,inventory,loadDeck,playable,forReceipt,collection,sequence});
})();
