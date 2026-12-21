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
 const factors=['Água','Refúgio','Conexão','Teia'];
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
 async function playable(client,owner){
  if(!owner)throw Error('session');
  const [support,animals]=await Promise.all([inventory(client,owner),pages(()=>client.from('v_card_full')
    .select('card_id,owner_id,scientific_name').eq('owner_id',owner).order('card_id'))]);
  const ids=new Set(support.counts.keys());
  for(const c of animals)if(c.owner_id===owner&&animal(c))ids.add(animal(c).id);
  return Array.from(ids).sort((a,b)=>a-b);
 }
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
 // O preço pertence à faixa de fatores. A mesma frente serve ao acervo e à abertura de pacotes.
 function face(c,en){
  const words=en?['Water','Shelter','Link','Web']:factors;
  const label=(en?'Energy ':'Energia ')+c.energy;
  const length=c.effect.length<73?'short':c.effect.length<115?'medium':'long';
  return h('div',{className:'eq-face','data-length':length},
   h('div',{className:'statrow eq-stats'},
    c.points.map((v,i)=>h('div',{className:'stat',key:i,'data-factor':i,'data-empty':!v},
     h('div',{className:'v'},v),h('div',{className:'l'},words[i]))),
    h('span',{className:'eq-cost',role:'img','aria-label':label,title:label},
     h('svg',{viewBox:'0 0 12 18','aria-hidden':true},h('path',{fill:'currentColor',d:'M7 0 0 10h5l-1 8 8-11H7.2L9 0Z'})),c.energy)),
   c.ability!==c.name&&h('strong',{className:'eq-skill'},c.ability),
   h('div',{className:'eq-effect'},c.effect));
 }
 function stats(card,lang){
  const c=animal(card),en=lang==='en';
  return c?face(c,en):en?'No Equilíbrio profile yet':'Ainda sem ficha do Equilíbrio';
 }
 function details(card,lang){
  const c=animal(card),en=lang==='en';
  if(!c)return h('p',null,en?'No Equilíbrio profile yet.':'Esta espécie ainda não tem ficha no Equilíbrio.');
  return h('section',{className:'eq-rule'},h('strong',null,'Equilíbrio'),
   h('div',null,(en?'Scenarios · ':'Cenários · ')+c.areas.map(k=>areas[k]).join(' · ')),
   notes[c.id]&&h('details',null,h('summary',null,en?'Ecology · PT':'Nota ecológica'),h('p',null,notes[c.id])));
 }
 // Ilustrações vetoriais próprias. A silhueta central identifica a função da carta.
 const motifs={
  56:'M0 22V-4 M0 4L-14-9 M0 0L14-12 M-17 0Q-33-5-18-17Q-12-31 0-22Q14-29 19-14Q31-3 15 0Z',
  57:'M0 22V0 M0 10Q-20 10-22-9Q-4-12 0 10 M0 4Q1-18 20-18Q21 0 0 4 M-12 20H12',
  58:'M-17 22V-21L-28-2H-7L-17-21 M12 22V-19L1 0H23L12-19 M-28 13Q-20 6-12 13T4 13T20 13T32 13',
  59:'M-21 21H24 M0 20Q-3-8-20-17 M-12 20Q-13 2-27 1 M7 20Q5-11 22-21 M13 20Q20 1 27 3 M0-13V-23',
  60:'M-20 21L0 5L20 21 M-13 15L-21 8 M13 15L21 8 M0 5V-7 M-17-7Q0-39 17-7Z',
  61:'M-26 1Q-17-30-7 1Z M-17 2V16 M-7-6Q11-39 27-6Z M10-6V20 M-25 21H24',
  62:'M0-22C-28 6-11 20 0 20C11 20 28 6 0-22 M-8 4Q-7 10-1 11 M-28 20H-16 M17 20H28',
  63:'M-30 10Q0-28 30 10 M-30 19Q0-16 30 19 M0-9V-25 M-9-15L0-24L9-15',
  64:'M0 23C-25 21-25 0-8-8L-9 2Q3-8-1-24C29 0 20 21 0 23 M-9 17L0 8L9 17',
  65:'M0-23Q8-16 20-17V-1Q20 13 0 24Q-20 13-20-1V-17Q-8-16 0-23 M-10 0L-3 7L11-7',
  66:'M-18 22V-21H12L20-13V22Z M-10-9H8 M-10-2H3 M-8 10L-2 15L11 3',
  67:'M-30 13L-11-15L3 3L11-7L29 16 M-13 20Q-3 6 6 15T26 20 M-21 5L-13 0L-5 6',
  68:'M0-12Q-11-22-26-16V16Q-11 10 0 20Q11 10 26 16V-16Q11-22 0-12V20 M-18-7L-8-5 M8-5L18-7',
  69:'M-29 0Q0-35 29 0Q0 35-29 0 M-9 0A9 9 0 1 0 9 0A9 9 0 1 0-9 0',
  76:'M-19-12H19V22H-19Z M-22-20H22V-12H-22Z M0 15V3Q-11 5-11-3Q0-6 0 3Q4-6 12-5Q12 4 0 6',
  77:'M-27 1Q0 10 27 1L16-5L9-19H-9L-16-5Z M-14 12L0 21L14 12 M-15-5Q0 0 15-5',
  78:'M-28 11H28 M-22 21V11 M22 21V11 M-14 2L-5-7L-14-16 M4 2L13-7L4-16',
  79:'M-29 18Q-23 12-15 18T1 18T17 18T31 18 M-13 11V-20 M3 11V-12 M17 12V-18 M-19-9L-13-15L-7-9 M11-6L17-12L23-6',
  80:'M-27 17Q-24 4-13 5 M27 17Q24 4 13 5 M-13 21Q0-9 13 21 M-8-10A8 8 0 1 0 8-10A8 8 0 1 0-8-10 M-24-8A4 4 0 1 0-16-8A4 4 0 1 0-24-8 M24-8A4 4 0 1 0 16-8A4 4 0 1 0 24-8',
  81:'M-22-5A16 16 0 1 0 10-5A16 16 0 1 0-22-5 M6 7L22 22 M-10-2Q-11-13 2-12Q0 1-10-2L-14 3',
  84:'M0 0C-21-39 21-39 0 0C39-21 39 21 0 0C21 39-21 39 0 0C-39 21-39-21 0 0 M-5 0A5 5 0 1 0 5 0A5 5 0 1 0-5 0',
  85:'M0 22Q-17 19-28-1Q-7 1 0 22Q7 1 28-1Q17 19 0 22 M0 8Q-16-7-17-18Q-1-9 0 8Q1-9 17-18Q16-7 0 8 M0 4V-24',
  86:'M-10 23Q5 13 3-3Q-11-4-16-21Q0-13 20-21Q16-5 3-3 M1 9Q14 1 21 7Q16 16-3 16',
  87:'M-19-19V-4Q-10 12 0-4V-19 M-10 4V10Q-5 28 11 16L16 3 M10-4A6 6 0 1 0 22-4A6 6 0 1 0 10-4 M-21-19H-15 M-4-19H2',
  88:'M-24 4V-14H7V16H-24Z M7-6H17L26 5V15H7 M-8-9V5 M-15-2H-1 M-19 20H-10 M10 20H19',
  89:'M-23-11H23V20H-23Z M-9-11V-20H9V-11 M0-4V13 M-8 4H8',
  90:'M-24 21V-3L0-22L24-3V21Z M0 21V6Q-13 7-13-3Q0-6 0 6Q4-5 13-4Q13 8 0 9',
  91:'M-25 21H25V-6H14V-21H-14V-6H-25Z M0-14V-2 M-6-8H6 M-6 21V8H6V21 M-18 2H-14 M14 2H18',
  92:'M-13-9H13V22H-13Z M-8-9V-23 M-6-1H6 M-6 5H6 M0 14H1 M3-15Q11-17 12-10 M3-22Q18-24 20-10',
  93:'M-22-15L-8-18L0-4L8-18L22-15L17 22H-17Z M0-4V21 M-12 6H-6 M6 6H12 M9-9V0 M5-5H13'
 };
 const palettes={estrutura:['#95472d','#e39658'],equipe:['#224c4e','#78afa1'],equipamento:['#4b4274','#b49ac2'],paisagem:['#255775','#75b7bd'],fungo:['#785036','#d7a762'],flora:['#326037','#91b962']};
 function illustration(c){
  const [ink,tint]=palettes[c.kind],path=(d,fill)=>h('path',{d,fill});
  return h('svg',{viewBox:'0 0 240 100','aria-hidden':true,preserveAspectRatio:'xMidYMid slice'},
   h('rect',{width:240,height:100,fill:tint}),h('circle',{cx:184,cy:30,r:19,fill:'#ffdd98'}),
   path('M0 47Q38 18 89 58T172 57T240 45V100H0Z','#ffffff42'),
   path('M0 42Q53 52 75 76Q140 103 240 47V100H0Z',ink),
   path('M0 91Q77 50 147 86Q216 103 240 78V100H0Z','#142f2d88'),
   h('g',{stroke:'#fff3d0',fill:'none',strokeWidth:2,opacity:.78},h('path',{d:'M16 26Q24 22 29 30Q33 23 42 25M42 16Q48 14 52 19Q58 14 63 16M192 80h16m-4 6h20M10 88h28m-10-5h18'})),
   h('circle',{cx:120,cy:50,r:39,fill:ink,stroke:'#fff2d5',strokeWidth:2}),
   h('path',{transform:'translate(120 50)',d:motifs[c.id],strokeWidth:3.1,stroke:'#fff4d7',fill:'none',strokeLinecap:'round',strokeLinejoin:'round'}));
 }
 function Support({id,copy,en,enlarge}){
  const c=byId.get(id);
  return h('article',{className:'eq-support','data-kind':c.kind,style:{'--eq-ink':palettes[c.kind][0]}},
   h('div',{className:'eq-caption'},h('span',null,types[c.kind]),h('span',null,'Equilíbrio')),
   illustration(c),h('div',{className:'eq-copy'},h('strong',null,c.name),face(c,en),
    h('small',null,c.areas.length===1?areas[c.areas[0]]:en?'All scenarios':'Todos os cenários')),
   h('div',{className:'eq-stamp'},h('span',null,'EQ · '+String(id).padStart(3,'0')),h('b',null,copy>1?'× '+copy:en?'Collected':'Obtida')),
   enlarge&&h('button',{className:'eq-enlarge',type:'button',onClick:enlarge,
    'aria-label':(en?'Enlarge card ':'Ampliar carta ')+c.name,'aria-haspopup':'dialog'}));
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
 globalThis.EmaeAcervo=Object.freeze({animal,stats,details,Support,Shelf,Receipt,inventory,playable,forReceipt,collection,sequence});
})();
