// Raízes • first chapter. Server decides which stage is earned. The nursery
// can preview a future drawing, but only preferences are submitted.
window.EmaeRoots=(()=>{
 'use strict';
 const h=React.createElement,{useState,useEffect,useLayoutEffect,useRef}=React;
 const updates=new EventTarget();
 const flora={
  ipe:['Ipê-amarelo','Yellow ipê','espécies descobertas','species discovered',
   'Descubra espécies na Coleção. As descobertas registradas continuam valendo ao colar ou devolver cartas.',
   'Discover species in Collection. Recorded discoveries still count after pasting or returning cards.','borboleta-azul','blue butterfly'],
  araucaria:['Araucária','Paraná pine','dias de atividade','active days',
   'Faça o check-in ou jogue em dias diferentes. Os dias não precisam ser seguidos.',
   'Check in or play on different days. No streak required.','gralha-azul','azure jay'],
  vitoria:['Vitória-régia','Giant water lily','espécies publicadas','published species',
   'Contribua com a Revista nas saídas livres de Trilhas. Uma publicação da mesma espécie em outra semana não soma de novo.',
   'Contribute to Revista in free outings. Publishing the same species in another week does not add to your total.','libélula','dragonfly'],
  mandacaru:['Mandacaru','Mandacaru','missões resgatadas','missions claimed',
   'Conclua e resgate missões diárias no Início. O bônus do dia completo não conta como outra missão.',
   'Complete and claim daily missions on Home. The daily bonus does not count as an extra mission.','mariposa','moth'],
  bromelia:['Bromélia','Bromeliad','espécies fotografadas','species photographed',
   'Fotografe espécies diferentes em saídas livres de Trilhas. Cada espécie conta uma vez, mesmo em trilhas diferentes.',
   'Photograph different species on free outings. Each species counts once, even on different trails.','perereca','tree frog'],
  buriti:['Buriti','Buriti palm','registros por bioma','species by biome',
   'Fotografe nas saídas livres. A mesma espécie pode contar em outro bioma. As duas trilhas do Pantanal formam um só bioma.',
   'Take photos on free outings. A species counts again in a different biome. Both Pantanal trails share one biome.','ave da vereda','wetland bird'],
  quaresmeira:['Quaresmeira','Glory tree','perguntas diferentes','different questions',
   'Acerte perguntas diferentes e conclua as rodadas de Quiz. Treinos e acertos repetidos ficam de fora.',
   'Answer different questions correctly and finish the quizzes. Practice and repeat answers do not count.','borboleta-laranja','orange butterfly']
 };
 const builds=[
  [1,'Acampamento','Camp'],[10,'Varanda','Veranda'],[20,'Mirante','Lookout'],[30,'Bancada de pesquisa','Research bench'],
  [40,'Galeria de campo','Field gallery'],[50,'Segunda estação','Second station'],[75,'Estação histórica','Heritage station'],[100,'Reserva natural','Nature reserve']
 ];
 function title(level,en){return builds.filter(row=>level>=row[0]).at(-1)?.[en?2:1]||''}
 function phases(plant,en){
  const end=plant==='araucaria'?['Pinhas','Cones']:plant==='buriti'?['Frutificação','Fruiting']:['Floração','Flowering'];
  return [...(en?['Seed','Sprout','Seedling','Growth','Maturity']:['Semente','Germinação','Muda','Crescimento','Maturidade']),end[+en]]
 }
 function Picture({model,small,label}){
  const ref=useRef(null);
  useLayoutEffect(()=>{window.EmaeStationArt(ref.current,model,small)},[JSON.stringify(model),small]);
  return h('canvas',{ref,width:small?100:360,height:small?116:162,className:small?'rz-plant':'rz-land',
   role:small?undefined:'img','aria-label':label,'aria-hidden':small||undefined})
 }
 async function request(args,owner){
  const {data:r,error}=await db.rpc('app_field_station',args);
  if(error||!Number.isInteger(r?.level)||r.level<1||r.plant!=null&&!Object.hasOwn(flora,r.plant)||
   (owner&&!Object.keys(flora).every(k=>r.plants?.[k]?.goals?.length===5&&Number.isInteger(r.plants[k].stage))))throw Error('station');
  return r
 }
 function Station({data,decor,lang,owner=false,guardian,onEdit,editor=false,markStation,lockStation}){
  const en=lang==='en',t=(a,b)=>en?b:a,live=FieldRewards.current(),wear=(owner?live?.wear:decor)||{};
  const [report,set]=useState(null),[retry,again]=useState(0),[status,tell]=useState('loading');
  const [plant,pick]=useState(null),[night,light]=useState(false),[habitat,place]=useState('pantanal');
  const [preview,see]=useState(null),[future,visit]=useState(null),version=useRef(0),lock=useRef(false);
  const name=data.username;
  const [tab,open]=useState('cabin'),[region,tour]=useState(null),[passport,stamps]=useState(null);
  const [original,compare]=useState(false),[milestone,group]=useState('station');
  const [loadError,problem]=useState(false);
  const regions=window.EmaeHorizons?.regions;
  const home=passport?.home, active=regions?.[home];
  const current=editor?(active?{id:home,name:active[+en],title:active[2+Number(en)]}:null):guardian;
  useEffect(()=>{
   if(!owner||editor)return;
   // Reuse the confirmed server response without unmounting the focus target.
   const update=({detail})=>{
    if(detail.name!==name)return;
    version.current++;
    const r=detail.report;
    pick(r.plant);light(r.night);place(r.habitat);set(r);tell('')
   };
   updates.addEventListener('saved',update);
   return ()=>updates.removeEventListener('saved',update)
  },[owner,editor,name]);
  useEffect(()=>{
   if(!editor)return;
   let live=true;
   problem(false);
   db.rpc('app_field_horizons',{}).then(({data:r,error})=>{
    if(!live)return;
    if(error||!Object.keys(regions).every(k=>Number.isInteger(r?.pages?.[k]?.stage)))throw Error();
    stamps(r)
   }).catch(()=>{if(live)problem(true)});
   return ()=>{live=false};
  },[editor,retry,name]);
  const changed=!!report&&(plant!==report.plant||night!==report.night||habitat!==report.habitat);
  const dirty=changed&&!!(report.plant||plant!=='ipe'||night!==[2,8].includes(FieldStudio.sceneOf(data.character))||habitat!==report.habitat);
  useLayoutEffect(()=>{markStation?.(dirty)},[dirty,markStation]);
  useLayoutEffect(()=>{lockStation?.(status==='saving')},[status,lockStation]);
  useEffect(()=>{
   const id=++version.current;
   set(null);tell('loading');lock.current=false;
   request(owner?{}:{p_username:name},owner).then(r=>{
    if(version.current!==id)return;
    pick(r.plant||(editor?'ipe':null));light(r.plant?r.night:[2,8].includes(FieldStudio.sceneOf(data.character)));
    place(r.habitat);set(r);tell('')
   }).catch(()=>{if(version.current===id)tell('load-error')});
   return ()=>{version.current++}
  },[retry,owner,name]);
  if(!report||editor&&!passport){
   if(!owner)return null;
   if(status!=='load-error'&&!loadError)return editor?h('p',{role:'status'},t('Carregando estação…','Loading station…')):null;
   return h('div',{className:'ea-message',role:'alert'},t('Estação de Campo indisponível.','Field station unavailable.'),
     h('button',{type:'button',onClick:()=>again(n=>n+1)},t('Tentar novamente','Retry')))
  }
  const busy=status==='saving',record=report.plants?.[plant],earned=record?.stage??report.stage;
  const stage=preview??earned,level=future??report.level,checking=preview!==null||future!==null||!!region;
  const comparing=original&&(checking||changed);
  const area=future===50?'mata':habitat;
  const reserve=region?{id:region,name:regions[region][+en],title:regions[region][2+Number(en)]}:future===null?current:null;
  const bio=reserve?reserve.name:area==='mata'?t('Mata Atlântica','Atlantic Forest'):'Pantanal';
  const phasesNow=phases(plant,en),next=builds.find(row=>row[0]>report.level);
  const info=flora[plant],activity=info?.[2+Number(en)],namePlant=info?.[+en];
  const model={level,night,guardian:reserve?.id,habitat:area,plant,stage,character:{...data.character,camera:wear.camera},visitor:wear.visitor,
    books:report.books||0,mast:report.mast||0,photos:report.photos||0};
  function clear(){see(null);visit(null);tour(null);compare(false);tell('')}
  function button(text,fn,props={}){
   return h('button',{type:'button',disabled:busy,onClick:()=>{if(!lock.current)fn()},...props},text)
  }
  async function save(){
   if(lock.current||!changed||checking||comparing)return;
   lock.current=true;tell('saving');
   const id=version.current;
   try{
    const r=await request({p_plant:plant,p_night:night,p_habitat:habitat},true);
    if(r.plant!==plant||r.night!==night||r.habitat!==habitat)throw Error();
    if(version.current===id){
     set(r);tell('saved');
     updates.dispatchEvent(new CustomEvent('saved',{detail:{name,report:r}}))
    }
   }catch{if(version.current===id)tell('error')}
   finally{if(version.current===id)lock.current=false}
  }
  function measure(label,val,goal){
   return h('div',{className:'rz-measure'},h('div',null,h('span',null,label),h('strong',null,val>goal?val+t(' · meta ',' · goal ')+goal:val+' / '+goal)),
    h('progress',{max:goal,value:Math.min(val,goal),'aria-label':label}))
  }
  function nursery(){
   const index=Math.min(4,preview!==null?Math.max(0,preview-1):earned);
   const heading=earned===5?t('Ciclo completo','Fully grown'):t('Próxima fase · ','Next stage · ')+phasesNow[earned+1];
   return h(React.Fragment,null,
    h('div',{className:'fs-between'},h('h3',null,t('Meu viveiro','My nursery')),h('small',null,t('7 plantas','7 plants'))),
    h('div',{className:'rz-picks',role:'group','aria-label':t('Escolher planta','Choose a plant')},
     Object.entries(flora).map(([id,v])=>button(h(React.Fragment,null,
       h(Picture,{small:true,model:{plant:id}}),h('span',null,v[+en]),h('small',null,phases(id,en)[report.plants[id].stage])),
       ()=>{clear();pick(id)},{key:id,'data-plant':id,'aria-pressed':plant===id}))),
    h('div',{className:'fs-between'},h('strong',null,heading),h('small',null,t('Etapa ','Stage ')+(earned+1)+'/6')),
    measure(activity,record.value,record.goals[index]),
    record.regions&&measure(t('biomas explorados','biomes explored'),report.biomes,record.regions[index]),
    h('p',null,info[4+Number(en)]),
    h('p',null,t('As sete plantas crescem juntas.','All seven plants grow together.')))
  }
  function cabins(){
   return h(React.Fragment,null,
    !current&&report.level>=50&&h('div',{className:'rz-sites'},
     ['pantanal','mata'].map(k=>button(regions[k][+en],()=>{clear();place(k)},{key:k,'aria-pressed':habitat===k}))),
    h('div',{className:'fs-between'},h('h3',null,t('Cabanas dos biomas','Biome cabins')),h('small',null,t('Prévia privada','Private preview'))),
    h('div',{className:'rz-cabins'},Object.entries(regions).map(([id,r])=>{
     const n=passport.pages[id].stage;
     return button(h(React.Fragment,null,
      h(Picture,{model:{...model,guardian:id,level:report.level},label:r[2+Number(en)]}),
      h('span',null,r[+en]),h('small',null,id===home?t('Em uso','In use'):n===6?t('Disponível','Available'):n+t('/6 carimbos','/6 stamps'))),
      ()=>{clear();tour(id===home?null:id)},{key:id,'data-cabin':id,'aria-pressed':reserve?.id===id})
    })),
    h('p',null,t('Os seis carimbos de um bioma liberam sua estação. Para ativar ou retirar, abra Perfil → Horizontes → Passaporte.',
      'All six stamps unlock a biome station. To use or remove it, open Profile → Horizons → Passport.')),
    !current&&report.level<50&&h('p',null,t('No nível 50, você também pode trocar o local da estação de Raízes.','At level 50 you can also move your Roots station.')))
  }
  function evolution(){
   const tree=milestone==='plant';
   return h(React.Fragment,null,
    h('div',{className:'rz-sites'},button(t('Estação','Station'),()=>{clear();group('station')},{'aria-pressed':!tree}),
      button(namePlant,()=>{clear();group('plant')},{'aria-pressed':tree})),
    h('div',{className:'rz-levels'},tree?phasesNow.map((v,i)=>button(h(React.Fragment,null,h('b',null,v),
      h('small',null,i===0?t('Início','Start'):record.goals[i-1]+' '+activity+(record.regions?' · '+record.regions[i-1]+t(' bioma(s)',' biome(s)'):''))),
       ()=>{clear();see(i)},{key:v,'aria-pressed':i===stage,'data-done':i<=earned,'data-stage':i})):
      builds.map(([n,pt,eng])=>button(h(React.Fragment,null,h('b',null,t(pt,eng)),
       h('small',null,t('Nível ','Level ')+n)),()=>{clear();visit(n)},
       {key:n,'aria-pressed':title(level,en)===t(pt,eng),'data-done':report.level>=n,'data-level':n}))),
    h('p',null,t('Experimente cada etapa aqui. As prévias não alteram seu progresso.','Preview each stage here. Your progress stays the same.')),
    h('details',{className:'rz-more'},h('summary',null,t('Varal, biblioteca e mastro','Photo line, library and mast')),
    h('h3',null,t('Detalhes conquistados','Earned details')),
     h('ul',null,
      h('li',null,t('Varal · 5, 10 e 20 espécies fotografadas. As luzes da última etapa também pedem 5 espécies publicadas.',
      'Photo line · 5, 10 and 20 species photographed. Lights at the final stage also require 5 published species.')),
      h('li',null,t('Biblioteca · 10, 50 e 100 perguntas diferentes acertadas no Quiz.','Library · 10, 50 and 100 different quiz questions answered correctly.')),
      h('li',null,t('Mastro · 5, 10 e 30 missões diárias de partida resgatadas.','Mast · 5, 10 and 30 daily match missions claimed.')+' ('+report.matches+')')),
     h('p',null,t('Só entram registros preservados pelo jogo. Não há perda por ausência ou por trocar a planta.','Only records retained by the game count. Switching plants or taking a break never costs progress.'))
    ))
  }
  function workshop(){
   const savedPlant=report.plant;
   const saved={...model,plant:savedPlant,stage:report.plants?.[savedPlant]?.stage??report.stage,
     guardian:current?.id,habitat:report.habitat,level:report.level,
     night:savedPlant?report.night:[2,8].includes(FieldStudio.sceneOf(data.character))};
   const shown=comparing?saved:model;
   const placeName=comparing?current?.title||title(shown.level,en):reserve?.title||title(level,en);
   const areaName=comparing?current?.name||regions[report.habitat]?.[+en]:bio;
   const tree=shown.plant&&flora[shown.plant],state=comparing?t('Salva','Saved'):checking?t('Simulação','Simulation'):
     changed?t('Prévia','Preview'):t('Em uso','In use');
   const phase=tree&&phases(shown.plant,en)[shown.stage];
   const label=[state,placeName,areaName,shown.night?t('Noite','Night'):t('Dia','Day'),tree?.[+en],phase].filter(Boolean).join(' · ');
   const sections=[['cabin',t('Cabana','Cabin')],['plants',t('Viveiro','Nursery')],['steps',t('Evolução','Growth')]];
   const alert=status==='error'?t('Não foi possível salvar. Tente novamente.','Could not save. Try again.'):
     status==='saved'?t('Estação salva no perfil.','Station saved on your profile.'):
     checking?t('Simulação privada. Seu perfil continua igual.','Private preview. Your profile is unchanged.'):
     changed?t('Ao salvar, a estação aparece no perfil.','Saving shows the station on your profile.'):
     t('Suas contagens são privadas.','Your counts are private.');
   return h('div',{className:'fs-layout rz-editor'},
    h('div',{className:'rz-stage'},
     h('div',{className:'rz-frame'},
      h('div',{className:'rz-art'},h(Picture,{model:shown,label}),
       h(FieldStudio.Enlarge,{en,changed:checking||changed,render:isSaved=>{
         const item=isSaved?saved:model;
         const titleLine=[isSaved ? current?.title||title(item.level,en) : reserve?.title||title(item.level,en),
          item.plant&&flora[item.plant][+en],item.night?t('Noite','Night'):t('Dia','Day')].filter(Boolean).join(' · ');
         return h(React.Fragment,null,h('div',{className:'rz-art'},h(Picture,{model:item,label:titleLine}),
          wear.effect&&h(FieldRewardArt.Layer,{scene:item.night?2:0,effect:wear.effect,still:true})),h('small',null,titleLine))
       }}),
       wear.effect&&h(FieldRewardArt.Layer,{scene:shown.night?2:0,effect:wear.effect,still:live?.still})),
      h('div',{className:'rz-caption','aria-live':'polite', 'aria-atomic':true},
       h('div',null,h('small',null,state+' · '+areaName),h('strong',null,placeName)),
       tree&&h('div',null,h('small',null,phase),h('b',null,tree[+en])))),
     h('div',{className:'rz-tools'},
      button(shown.night?t('Ver de dia','Day view'):t('Ver à noite','Night view'),()=>{compare(false);light(!shown.night);tell('')},{className:'fs-plain rz-day'}),
      button(comparing?t('Ver prévia','Show preview'):t('Ver salva','Show saved'),()=>compare(!comparing),
        {className:'fs-plain fs-compare','aria-pressed':comparing,disabled:busy||(!changed&&!checking)}),
      checking?button(t('Sair da prévia','Exit preview'),clear,{className:'fs-primary rz-exit'}):
       button(busy?t('Salvando…','Saving…'):t('Salvar estação','Save station'),save,{className:'fs-primary rz-submit',disabled:busy||!changed||comparing})),
     h('small',{className:'rz-message',role:status==='error'?'alert':'status'},alert)),
    h('div',{className:'fs-rack'},
     h('div',{className:'rz-tabs',role:'group','aria-label':t('Estação de Campo','Field station')},
      sections.map(([k,n])=>button(n,()=>{if(k!==tab){clear();open(k)}},{key:k,'aria-pressed':k===tab,'data-section':k}))),
     h('div',{className:'fs-scroll',key:tab,role:'region',tabIndex:0,'aria-label':sections.find(([k])=>k===tab)[1]},
      tab==='cabin'?cabins():tab==='plants'?nursery():evolution(),
      tree&&shown.stage>=4&&h('p',{className:'rz-resident'},t('Visitante da planta · ','Plant visitor · ')+tree[6+Number(en)]),
      h('small',null,t('Nível ','Level ')+report.level+(next?t(' · A seguir, ',' · Up next, ')+next[en?2:1]+' ('+next[0]+')':'')))))
  }

  if(editor)return workshop();
  return h('section',{className:'rz-station','aria-label':t('Estação de Campo','Field station')},
    h('div',{className:'rz-head'},
     h('div',null,h('span',{className:'rz-label'},'Raízes · '+bio),
       h('h2',null,t('Estação de Campo','Field station'))),
     owner&&onEdit&&button(t('Personalizar estação','Customize station'),onEdit,{'aria-haspopup':'dialog',className:'ea-primary'})),
    h('div',{className:'rz-art'},
     h(Picture,{model,label:[bio,reserve?.title||title(level,en),night?t('Noite','Night'):t('Dia','Day'),plant&&namePlant,plant&&phasesNow[stage]].filter(Boolean).join(' · ')}),
     wear.effect&&h(FieldRewardArt.Layer,{scene:night?2:0,effect:wear.effect,still:live?.still})),
    h('div',{className:'rz-strip','aria-live':'polite'},
     h('div',null,h('small',null,t('Nível ','Level ')+level),h('strong',null,reserve?.title||title(level,en))),
     plant&&h('div',null,h('small',null,phasesNow[stage]),h('strong',null,namePlant))),
    plant&&stage>=4&&h('p',{className:'rz-resident'},t('Visitante da planta','Plant visitor')+' · '+info[6+Number(en)]),
    owner&&next&&h('p',{className:'rz-next'},t('No nível ','At level ')+next[0]+' · '+next[en?2:1]))
 }
 // Shared station events let the new profile reuse the confirmed save without
 // putting a second editor or a second set of private metrics on the page.
 Station.useCover=function useCover(name,owner,en){
  const [data,set]=useState(null),[error,fail]=useState(false),[retry,again]=useState(0);
  useEffect(()=>{
   let active=true;
   const saved=({detail})=>{
    if(detail.name===name){active=false;fail(false);set(detail.report)}
   };
   if(owner)updates.addEventListener('saved',saved);
   fail(false);
   request(owner?{}:{p_username:name},owner)
    .then(r=>{if(active)set(r)}).catch(()=>{if(active)fail(true)});
   return ()=>{active=false;updates.removeEventListener('saved',saved)}
  },[name,owner,retry]);
  const plant=flora[data?.plant];
  return {data,error,reload:()=>again(n=>n+1),title:data?title(data.level,en):'',
    plantName:plant?.[+en],phase:plant&&phases(data.plant,en)[data.stage],
    resident:data?.stage>=4?plant?.[6+Number(en)]:null}
 };
 return Station
})();
