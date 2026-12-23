// Raízes • first chapter. Server decides which stage is earned. The nursery
// can preview a future drawing, but only preferences are submitted.
window.EmaeRoots=(()=>{
 'use strict';
 const h=React.createElement,{useState,useEffect,useLayoutEffect,useRef}=React;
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
   'Conclua e resgate missões diárias em Hoje. O bônus do dia completo não conta como outra missão.',
   'Complete and claim daily missions in Today. The daily bonus does not count as an extra mission.','mariposa','moth'],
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
 function Station({data,decor,lang,owner=false,guardian}){
  const en=lang==='en',t=(a,b)=>en?b:a,live=FieldRewards.current(),wear=(owner?live?.wear:decor)||{};
  const [report,set]=useState(null),[retry,again]=useState(0),[status,tell]=useState('loading');
  const [plant,pick]=useState(null),[night,light]=useState(false),[habitat,place]=useState('pantanal');
  const [preview,see]=useState(null),[future,visit]=useState(null),version=useRef(0),lock=useRef(false);
  const name=data.username,anchor=useRef(null);
  useEffect(()=>{
   const id=++version.current;
   set(null);tell('loading');lock.current=false;
   request(owner?{}:{p_username:name},owner).then(r=>{
    if(version.current!==id)return;
    pick(r.plant||(owner?'ipe':null));light(r.plant?r.night:[2,8].includes(FieldStudio.sceneOf(data.character)));
    place(r.habitat);set(r);tell('')
   }).catch(()=>{if(version.current===id)tell('load-error')});
   return ()=>{version.current++}
  },[retry,owner,name]);
  if(!report){
   if(!owner||status!=='load-error')return null;
   return h('div',{className:'ea-message'},t('Estação de Campo indisponível.','Field station unavailable.'),
     h('button',{type:'button',onClick:()=>again(n=>n+1)},t('Tentar novamente','Retry')))
  }
  const busy=status==='saving',record=report.plants?.[plant],earned=record?.stage??report.stage;
  const stage=preview??earned,level=future??report.level,checking=preview!==null||future!==null;
  const changed=plant!==report.plant||night!==report.night||habitat!==report.habitat;
  const area=future===50?'mata':habitat;
  const reserve=future===null?guardian:null;
  const bio=reserve?reserve.name:area==='mata'?t('Mata Atlântica','Atlantic Forest'):'Pantanal';
  const phasesNow=phases(plant,en),next=builds.find(row=>row[0]>report.level);
  const info=flora[plant],activity=info?.[2+Number(en)],namePlant=info?.[+en];
  const model={level,night,guardian:reserve?.id,habitat:area,plant,stage,character:{...data.character,camera:wear.camera},visitor:wear.visitor,
    books:report.books||0,mast:report.mast||0,photos:report.photos||0};
  function clear(){see(null);visit(null);tell('')}
  function button(text,fn,props={}){
   return h('button',{type:'button',disabled:busy,onClick:()=>{if(!lock.current)fn()},...props},text)
  }
  async function save(){
   if(lock.current||!changed||checking)return;
   lock.current=true;tell('saving');
   const id=version.current;
   try{
    const r=await request({p_plant:plant,p_night:night,p_habitat:habitat},true);
    if(r.plant!==plant||r.night!==night||r.habitat!==habitat)throw Error();
    if(version.current===id){set(r);tell('saved')}
   }catch{if(version.current===id)tell('error')}
   finally{if(version.current===id)lock.current=false}
  }
  function measure(label,val,goal){
   return h('div',{className:'rz-measure'},h('div',null,h('span',null,label),h('strong',null,val>goal?val+t(' · meta ',' · goal ')+goal:val+' / '+goal)),
    h('progress',{max:goal,value:Math.min(val,goal),'aria-label':label}))
  }
  function nursery(){
   const index=Math.min(4,preview!==null?Math.max(0,preview-1):earned);
   const end=earned===5,heading=preview!==null?t('Prévia','Preview')+' · '+phasesNow[preview]:
     end?t('Ciclo completo','Fully grown'):t('Próxima fase','Next stage')+' · '+phasesNow[earned+1];
   return h('div',{className:'rz-controls'},
    h('div',{className:'rz-line'},h('h3',null,t('Meu viveiro','My nursery')),
     h('span',{className:'rz-note'},t('As sete plantas crescem juntas.','All seven plants grow together.'))),
    h('div',{className:'rz-picks',role:'group','aria-label':t('Escolher planta','Choose a plant')},
     Object.entries(flora).map(([id,v])=>button(h(React.Fragment,null,
       h(Picture,{small:true,model:{plant:id}}),h('span',null,v[+en]),h('small',null,phases(id,en)[report.plants[id].stage])),
       ()=>{clear();pick(id)},{key:id,'data-plant':id,'aria-pressed':plant===id}))),
    h('div',{className:'rz-line'},h('strong',null,heading),
     h('span',{className:'rz-note'},t('Etapa ','Stage ')+(earned+1)+'/6')),
    measure(activity,record.value,record.goals[index]),
    record.regions&&measure(t('biomas explorados','biomes explored'),report.biomes,record.regions[index]),
    h('p',{className:'rz-tip'},info[4+Number(en)]),
    h('div',{className:'rz-line rz-actions'},
     h('div',{className:'rz-save',role:'status'},
      checking?t('Prévia privada. A conquista ainda depende do seu progresso.','Private preview. Your progress determines unlocks.'):
      status==='error'?t('Não foi possível salvar. Confira a conexão e tente novamente.','Save failed. Check the connection and try again.'):
      status==='saved'?t('Estação salva no perfil.','Station saved on your profile.'):
      changed?t('Ao salvar, o perfil exibe a planta e a decoração. Suas contagens ficam privadas.','Saving displays the plant and decorations. Your counts stay private.'):
      t('Esta é a Estação que aparece no seu perfil.','Your profile displays this station.')),
     checking?button(t('Voltar à minha estação','Back to my station'),clear,{className:'ea-primary'}):
     button(busy?t('Salvando…','Saving…'):changed?t('Salvar estação','Save station'):t('Estação salva','Station saved'),save,
      {className:'ea-primary rz-submit',disabled:busy||!changed})),
    h('details',{className:'rz-more'},h('summary',null,t('Ver evolução da planta e da estação','View plant and station milestones')),
     h('p',null,t('Toque em uma etapa para ver o desenho. Nenhuma prévia altera a conta.','Choose a stage to preview its artwork. Previews do not change your account.')),
     h('h3',null,namePlant),
     h('div',{className:'rz-levels'},phasesNow.map((v,i)=>button(h(React.Fragment,null,h('b',null,v),
      h('small',null,i===0?t('Início','Start'):record.goals[i-1]+' '+activity+(record.regions?' · '+record.regions[i-1]+t(' bioma(s)',' biome(s)'):''))),
       ()=>previewArt(i,null),{key:v,'aria-pressed':i===stage,'data-done':i<=earned}))),
     h('h3',null,t('Nível da conta','Account level')),
     h('div',{className:'rz-levels'},builds.map(([n,pt,eng])=>button(h(React.Fragment,null,h('b',null,t(pt,eng)),
      h('small',null,t('Nível ','Level ')+n)),()=>previewArt(null,n),{key:n,'aria-pressed':title(level,en)===t(pt,eng),'data-done':report.level>=n}))),
     h('h3',null,t('Detalhes conquistados','Earned details')),
     h('ul',null,
      h('li',null,t('Varal · 5, 10 e 20 espécies fotografadas. As luzes da última etapa também pedem 5 espécies publicadas.',
      'Photo line · 5, 10 and 20 species photographed. Lights at the final stage also require 5 published species.')),
      h('li',null,t('Biblioteca · 10, 50 e 100 perguntas diferentes acertadas no Quiz.','Library · 10, 50 and 100 different quiz questions answered correctly.')),
      h('li',null,t('Mastro · 5, 10 e 30 missões diárias de partida resgatadas.','Mast · 5, 10 and 30 daily match missions claimed.')+' ('+report.matches+')')),
     h('p',null,t('Só entram registros preservados pelo jogo. Não há perda por ausência ou por trocar a planta.','Only records retained by the game count. Switching plants or taking a break never costs progress.'))))
  }
  function previewArt(i,n){
   see(i);visit(n);tell('');
   anchor.current?.scrollIntoView({block:'start'})
  }
  return h('section',{className:'rz-station','aria-label':t('Estação de Campo','Field station')},
    h('div',{className:'rz-head',ref:anchor},
     h('div',null,h('span',{className:'rz-label'},(checking?t('Prévia','Preview'):t('Raízes','Roots'))+' · '+bio),
       h('h2',null,t('Estação de Campo','Field station'))),
     owner&&button(night?t('Ver de dia','See daylight'):t('Ver à noite','See at night'),()=>{light(!night);tell('')},{className:'rz-day'})),
    h('div',{className:'rz-art'},
     h(Picture,{model,label:[bio,title(level,en),night?t('Noite','Night'):t('Dia','Day'),plant&&namePlant,plant&&phasesNow[stage]].filter(Boolean).join(' · ')}),
     wear.effect&&h(FieldRewardArt.Layer,{scene:night?2:0,effect:wear.effect,still:live?.still})),
    h('div',{className:'rz-strip','aria-live':'polite'},
     h('div',null,h('small',null,t('Nível ','Level ')+level),h('strong',null,reserve?.title||title(level,en))),
     plant&&h('div',null,h('small',null,phasesNow[stage]),h('strong',null,namePlant))),
    plant&&stage>=4&&h('p',{className:'rz-resident'},t('Visitante da planta','Plant visitor')+' · '+info[6+Number(en)]),
    checking&&h('div',{className:'rz-preview'},button(t('Sair da prévia','Close preview'),clear,{className:'ea-gold'})),
    owner&&next&&h('p',{className:'rz-next'},t('No nível ','At level ')+next[0]+' · '+next[en?2:1]),
    owner&&!reserve&&report.level>=50&&h('div',{className:'rz-sites'},['pantanal','mata'].map(k=>button(k==='mata'? 'Mata Atlântica':'Pantanal',
     ()=>{clear();place(k)},{key:k,'aria-pressed':habitat===k}))),
    owner&&nursery())
 }
 return Station
})();
