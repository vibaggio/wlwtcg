// Projeção pessoal e transitória. O Álbum continua decidindo quais espaços têm carta.
window.EmaeBiomeJourney=(()=>{
 'use strict';
 const {createElement:h,useState,useEffect,useLayoutEffect,useRef}=React;
 const regions=new Map([
  ['Amazônia',['amazonia','Amazon']],['Caatinga',['caatinga','Caatinga']],
  ['Cerrado',['cerrado','Cerrado']],['Mata Atlântica',['mata','Atlantic Forest']],
  ['Pampa',['pampa','Pampa']],['Pantanal',['pantanal','Pantanal']]
 ]);
 const ranks=[null,['Visitante','Visitor'],['Caminhante','Walker'],['Observador','Observer'],
  ['Conhecedor','Connoisseur'],['Especialista','Specialist'],['Guardião','Guardian']];
 const number=v=>Number.isSafeInteger(v)&&v>=0?v:null;
 async function passport(){
  const {data,error}=await db.rpc('app_field_horizons',{});
  if(error||!data?.pages)throw Error();
  const counts=new Map();
  for(const [name,[id]] of regions){
   const p=data.pages[id];
   if(!p)continue;
   const species=number(p.species),total=number(p.total),stage=number(p.stage);
   if(species!=null&&total!=null&&species>total)continue;
   counts.set(name,{species,total:total||null,stage:stage<=6?stage:null});
  }
  return counts;
 }
 async function diary(){
  // Só a primeira página. Não ler nomes, identificadores, imagens ou resultados ocultos.
  const {data,error}=await db.rpc('app_expedition_history',{p_offset:0,p_limit:20,p_trail:null,p_outcome:null});
  if(error)throw Error();
  const {items,total,stats}=normalizeExpeditionHistory(data);
  const confirmed=items.filter(item=>item.registered).length;
  if((!items.length&&stats.outings)||total!==stats.outings||
     confirmed>stats.registered||items.length-confirmed>total-stats.registered)throw Error();
  const counts=new Map();
  let unknown=false;
  for(const item of items){
   if(!regions.has(item.biome)){unknown=true;continue}
   const row=counts.get(item.biome)||{visits:0,confirmed:0};
   row.visits++;
   if(item.registered)row.confirmed++;
   counts.set(item.biome,row);
  }
  return {counts,unknown,size:items.length,partial:items.length<total};
 }
 function useRead(read,enabled,ownerId){
  const [result,set]=useState(null),[attempt,again]=React.useReducer(n=>n+1,0);
  useEffect(()=>{
   if(!enabled)return;
   let live=true;
   set(null);
   read().then(async data=>{
    if(!live)return;
    const matches=await emaeSessionMatches(ownerId);
    if(live)set(matches?{data}:{error:true});
   },()=>{if(live)set({error:true})});
   return ()=>{live=false};
  },[enabled,attempt,read,ownerId]);
  return [result,again];
 }
 function Scene({id}){
  const ref=useRef(null);
  useLayoutEffect(()=>{
   const canvas=ref.current;
   canvas.hidden=true;
   if(!id||typeof window.EmaeStationArt!=='function')return;
   try{
    EmaeStationArt(canvas,{guardian:id,night:false,level:20,stage:0,character:{}});
    canvas.hidden=false;
   }catch{/* A ilustração do Passaporte é opcional. */}
  },[id]);
  return h('canvas',{ref,width:360,height:162,'aria-hidden':true});
 }
 function Journey({ownerId,rows,lang,target,onGoal,available,browse,resetSlice}){
  const en=lang==='en',t=(pt,eng)=>en?eng:pt;
  const [opened,start]=useState(false),[notes,explain]=useState(false);
  const [name,select]=useState(null);
  const slots=React.useMemo(()=>opened?new Map(available()):null,[opened,available]);
  const [pass,retryPass]=useRead(passport,opened,ownerId),[history,retryDiary]=useRead(diary,opened,ownerId);
  // Respeitar a escolha manual e a meta anterior antes de sugerir um espaço.
  const row=rows.find(r=>r.biome===name)||rows.find(r=>'biome:'+r.biome===target)||
   rows.find(r=>slots?.has(r.biome))||rows.find(r=>r.pasted<r.total)||rows[0];
  const {biome,total,pasted}=row;
  const [id]=regions.get(biome)||[];
  const label=b=>en?regions.get(b)?.[1]||b:b;
  const key='biome:'+biome,full=pasted===total;
  const started=rows.filter(r=>r.pasted>0).length;
  const summary=h('summary',null,h('strong',null,t('Jornada pelos biomas','Journey through biomes')),
   h('span',null,started+'/'+rows.length+t(' iniciados',' started')));
  const details={className:'panel wl-naturalist-journey jb',onToggle:e=>{if(e.currentTarget.open)start(true)}};
  if(!opened)return h('details',details,summary);
  const ready=slots.get(biome)||0;
  const local=pass?.data?.get(biome),log=history?.data;
  const field=log?.counts.get(biome),zero=log&&!log.unknown&&id?0:null;
  const count=(n,d)=>n==null?h('span',{'aria-label':t('Indisponível','Unavailable')},'—'):n+(d?' / '+d:'');
  const metric=(text,value)=>h('div',null,h('dt',null,text),h('dd',null,value));
  const failed=pass?.error||history?.error;
  const hint=ready?t('Ver onde colar','View slots'):full?t('Rever álbum','Review album'):t('Ver espaços','View slots');
  const rank=ranks[local?.stage]?.[+en];
  return h('details',details,summary,
   h('div',{className:'jb-grid'},
    h('div',{className:'jb-map'},
     h(Scene,{id}),
     h('label',null,h('span',null,t('Bioma','Biome')),
      h('select',{value:biome,onChange:e=>{resetSlice();select(e.target.value)}},rows.map(r=>
       h('option',{key:r.biome,value:r.biome},label(r.biome)+' · '+r.pasted+'/'+r.total))))),
    h('div',{className:'jb-plan'},
     h('div',{className:'jb-line'},h('h3',null,full?t('Álbum completo','Album complete'):t('No álbum','In album')),
      h('b',null,pasted+' / '+total)),
     h('progress',{value:pasted,max:total,'aria-label':label(biome)+t(' · Espaços preenchidos',' · Filled slots')}),
     h('p',null,full?t('Todos os espaços deste bioma estão preenchidos.','Every slot in this biome is filled.'):
      ready?ready===1?t('1 espaço com carta na coleção.','1 slot has a matching card.'):
       t('Há cartas para ','Cards match ')+ready+t(' espaços vazios.',' empty slots.'):
      t('Sem carta para colar aqui. Veja as espécies e escolha uma meta.','No matching cards yet. Browse species and choose a goal.')),
     h('div',{className:'jb-actions'},
      !full&&onGoal&&h('button',{type:'button','aria-pressed':target===key,onClick:()=>onGoal(key),
       'aria-label':(target===key?t('Meta ativa · ','Active goal · '):t('Definir meta de ','Set goal for '))+label(biome)},target===key?t('Meta ativa','Active goal'):t('Definir meta','Set goal')),
      h('button',{className:'jb-go',type:'button',onClick:e=>browse(biome,!!ready,e.currentTarget)},hint))),
    h('div',{className:'jb-facts','aria-live':'polite'},
     h('h4',null,t('Passaporte','Passport'),rank&&' · '+rank),
     h('dl',null,metric(t('Espécies descobertas','Species discovered'),count(local?.species,local?.total)),
      metric(t('Carimbos','Stamps'),count(local?.stage,6))),
     h('h4',null,t('Diário','Diary'),log?.partial&&t(' · últimas ',' · latest ')+log.size+t(' saídas',' outings')),
     h('dl',null,metric(t('Visitas','Visits'),count(field?.visits??zero)),
      metric(t('Fotos confirmadas','Confirmed photos'),count(field?.confirmed??zero))),
     (!pass||!history)?h('p',{role:'status'},t('Lendo seus registros…','Checking your records…')):
      failed?h('p',{role:'status'},t('Parte dos dados está indisponível.','Some data is unavailable.'),
       h('button',{type:'button',onClick:()=>{if(pass.error)retryPass();if(history.error)retryDiary()}},t('Tentar novamente','Try again'))):
      (local?.species==null||local?.stage==null||log.unknown||!id)&&h('p',null,t('— Indisponível. Saídas sem bioma identificado ficam de fora.','— Unavailable. Outings without an identified biome are excluded.'))),
    h('div',{className:'jb-guide'},
     h('button',{type:'button','aria-expanded':notes,onClick:()=>explain(!notes)},t('Como ler a jornada','How to read this journey'),notes?' −':' +'),
     notes&&h('ul',null,
      h('li',null,t('O Passaporte conta espécies descobertas, mesmo após devolver uma carta. Seus seis carimbos seguem as metas de Horizontes.',
       'The passport counts discoveries even after a card is returned. Its six stamps follow the goals in Horizons.')),
      h('li',null,t('Uma carta na coleção pode corresponder a um espaço vazio. Repetidas contam uma vez por espaço. Confira o exemplar e a proteção antes de colar.',
       'A card in your collection may match an empty slot. Duplicates count once per slot. Check the copy and its lock before pasting.')),
      h('li',null,t('Uma cópia colada ou um registro antigo preenche um espaço. A mesma espécie pode aparecer em vários biomas. O total do álbum conta cada espécie uma vez.',
       'A pasted copy or legacy entry fills a slot. A species can appear in multiple biomes. The album total counts it once.')),
      h('li',null,t('Cada saída do Diário com este bioma vale uma visita. Só as que têm foto confirmada contam na coluna ao lado. O catálogo não comprova um encontro em campo.',
       'Each diary outing in this biome counts as a visit. Only outings with a confirmed photo count in the next column. The catalog does not prove a field encounter.')))))
  );
 }
 return Journey;
})();
