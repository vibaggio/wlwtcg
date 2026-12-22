// Calendar follows server time. The client never submits scores, dates or thresholds.
window.EmaeCycles=(()=>{
 'use strict';
 const h=React.createElement,{useState,useRef,useLayoutEffect,useEffect}=React;
 const events={
  aguas:['Retorno das águas','Return of the waters','Pantanal','Pantanal','Margens do rio · Mata ciliar',
   ['Primeiras poças','Margens verdes','O rio se espalha','Flores aquáticas','Planície revitalizada'],
   ['First pools','Green banks','Rising waters','Water lilies','Revived floodplain']],
  chuvas:['Chuvas no sertão','Rains in the backlands','Caatinga','Caatinga','Sertão pedregoso',
   ['Pancada de chuva','Brotos verdes','Riacho temporário','Mandacarus em flor','Revoada'],
   ['First shower','Green shoots','Seasonal stream','Cactus flowers','Birds in flight']],
  igapo:['Caminhos do igapó','Flooded forest paths','Amazônia','Amazon','Copas da floresta',
   ['Poças entre raízes','Copas verdes','Floresta inundada','Jardins flutuantes','Araras sobre a mata'],
   ['Pools among roots','Green canopy','Flooded forest','Floating gardens','Macaws overhead']],
  neblina:['Brumas da serra','Highland mist','Mata Atlântica','Atlantic Forest','Trilha da serra',
   ['Orvalho','Cachoeira','Águas da serra','Flores na encosta','Aves na margem'],
   ['Dew','Waterfall','Mountain waters','Hillside flowers','Birds at the shore']],
  veredas:['Ipês da vereda','Flowering ipês','Cerrado','Cerrado','Vereda dos buritis',
   ['Olhos d’água','Buritis verdes','Córrego','Ipê-amarelo em flor','Céu colorido'],
   ['Springs','Green palms','Stream','Yellow blossoms','Colourful skies']],
  voos:['Rotas de migração','Migration routes','Pampa','Pampa','Campos do sul',
   ['Pequenas lagoas','Capim em flor','Área alagada','Bando em voo','Pouso na margem'],
   ['Small ponds','Flowering grass','Wetlands','Flock in flight','Resting birds']]
 };
 const cuts=[10,25,50,75,100];
 function Art({id,phase}){
  const ref=useRef();
  useLayoutEffect(()=>{window.EmaeCycleArt?.(ref.current,id,phase)},[id,phase]);
  return h('canvas',{width:320,height:120,ref,'aria-hidden':true})
 }
 function Cycles({lang,mode='hub',username}){
  const en=lang==='en',l=+en,t=(pt,eng)=>en?eng:pt,guest=mode==='public';
  const [data,set]=useState(null),[open,show]=useState(false),[preview,see]=useState(null);
  const [activePhase,remember]=useState(0);
  const [busy,wait]=useState(false),[error,fail]=useState(false),[notice,say]=useState('');
  const serial=useRef(0),guard=useRef(false),panel=useRef();
  const title=t('Ciclos da Natureza','Nature Cycles');
  function when(date,full){
   return new Date(date).toLocaleString(en?'en-GB':'pt-BR',{day:'2-digit',month:'short',year:full?'numeric':undefined,
    hour:full?'2-digit':undefined,minute:full?'2-digit':undefined,timeZone:'America/Sao_Paulo'})
  }
  async function read(code=null,share=null){
   if(guard.current||guest&&!username)return;
   const seq=++serial.current;
   guard.current=true;wait(true);fail(false);say('');
   try{
    const args=guest?{p_username:username}:{...(code?{p_code:code}:{}),...(share!=null?{p_show:share}:{})};
    const {data:r,error:err}=await db.rpc('app_nature_cycle',args);
    if(seq!==serial.current)return;
    if(err||!r||!guest&&(!events[r.edition]||!Array.isArray(r.calendar)))throw Error();
    set(r);see(null);
    if(!guest&&(r.active===r.edition||!r.active&&r.edition===r.calendar.at(-1)?.code))remember(r.phase);
    if(share!=null)say(share?t('Paisagem no perfil público.','Landscape shown on public profile.'):t('Paisagem retirada do perfil.','Landscape removed.'));
   }catch{if(seq===serial.current)fail(true)}
   finally{if(seq===serial.current){guard.current=false;wait(false)}}
  }
  useEffect(()=>{set(null);read();return ()=>{serial.current++;guard.current=false}},[username,mode]);
  useEffect(()=>{
   if(!data||guest)return;
   const active=data.calendar.find(x=>x.code===data.active);
   const until=active?Date.parse(active.end)-Date.parse(data.clock):0;
   if(until<=0)return;
   const id=setTimeout(()=>read(),Math.min(2147483000,until+1000));
   return ()=>clearTimeout(id)
  },[data,guest]);
  useLayoutEffect(()=>{
   if(open&&panel.current){panel.current.closest('dialog').scrollTop=0;panel.current.focus({preventScroll:true})}
  },[open,data?.edition]);
  if(guest){
   const r=events[data?.featured];
   return r?h('div',{className:'cy-post'},h(Art,{id:data.featured,phase:5}),h('div',null,h('small',null,t('Paisagem da comunidade','Community landscape')+' · '+r[2+l]),h('h3',null,r[l]))):null
  }
  const current=data?.edition,r=events[current],featured=data?.featured===current;
  const overview=data?.calendar.find(c=>c.code===(data?.active||data?.calendar.at(-1).code));
  const banner=events[overview?.code];
  const live=data&&data.active===current;
  const ratio=data?.goal?Math.min(100,Math.floor(data.points*100/data.goal)):0;
  function button(label,fn,cls='',props={}){
   return h('button',{type:'button',className:cls,onClick:fn,disabled:busy,...props},label)
  }
  function body(){
   const phase=preview??data.phase;
   const stage=phase?r[5+l][phase-1]:t('Início do ciclo','Beginning');
   const rows=[
    ['trail',6,t('Trilhas','Trails'),t('2 por expedição revelada ou espécie nova fotografada nas saídas livres da região.','2 per revealed expedition or newly photographed species on regional free outings.')+' '+r[4]+'.'],
    ['quiz',3,'Quiz',t('1 por pergunta diferente acertada sobre a fauna do bioma. Conclua a sessão regular.','1 per distinct correct answer on local species in a finished regular session.')],
    ['press',6,'Revista',t('3 pela primeira publicação de cada espécie do bioma na Revista de Trilhas.','3 for the first publication of each local species in Revista.')],
    ['match',3,'Super Trunfo',t('1 por partida concluída com ao menos uma rodada vencida no bioma, contra a Natureza ou no ranking.','1 per finished game with a round won in this biome, against Nature or in ranked play.')]
   ];
   return h(React.Fragment,null,
    h('div',{className:'cy-hero'},h(Art,{id:current,phase}),
     h('div',null,h('small',null,r[2+l]+'   /   '+(data.upcoming?t('Agendado','Scheduled'):data.ended?t('Encerrado','Ended'):t('Em andamento','Active'))),
      h('h3',null,r[l]),h('b',null,(preview!==null||data.upcoming?t('Prévia · ','Preview · '):'')+stage))),
    h('p',{className:'cy-date'},when(data.started,true)+' → '+when(data.ends,true)+t(' · Brasília',' · Brasília time')),
    !data.upcoming?h('div',{className:'cy-score'},
     h('div',{className:'cy-row'},h('b',null,t('Meta coletiva','Community goal')),h('strong',null,data.points+' / '+data.goal+' · '+ratio+'%')),
     h('progress',{max:data.goal,value:Math.min(data.goal,data.points),'aria-label':t('Meta coletiva','Community goal')}),
     h('small',null,t('Sua contribuição · ','Your contribution · ')+data.mine+t(' pontos',' points'))):
     h('p',null,t('A meta será definida na abertura, conforme a atividade dos 14 dias anteriores.','The target is set at launch based on activity over the previous 14 days.')),
    h('div',{className:'cy-steps'},cuts.map((n,i)=>button((i<data.phase?'✓ ':'')+n+'%',()=>see(preview===i+1?null:i+1),'',
     {key:n,'aria-pressed':phase===i+1,'aria-label':n+'% · '+r[5+l][i]}))),
    h('p',null,preview!==null?t('Prévia privada. Toque no mesmo marco para voltar.','Private preview. Choose the same milestone to go back.'):
     data.phase===5?t('Meta alcançada! Todos podem guardar esta paisagem no perfil.','Goal reached! Everyone can display this landscape.'):
     data.ended?t('Este ciclo foi encerrado. O progresso ficou registrado.','This cycle has ended. Its progress is preserved.'):
     t('Toque nas porcentagens para ver a paisagem mudar. Em 100%, toda a comunidade recebe a paisagem comemorativa.','Select percentages to preview the landscape. At 100%, the entire community earns it.')),
    data.phase===5&&preview===null&&button(featured?t('Retirar paisagem do perfil','Remove landscape from profile'):t('Exibir esta paisagem no perfil público','Show on public profile'),
     ()=>read(current,!featured),'cy-action',{'aria-pressed':featured}),
    notice&&h('p',{role:'status'},notice),
    h('div',{className:'cy-row'},h('h3',null,t('Calendário','Calendar')),button(t('Voltar ao ciclo atual','Show current cycle'),()=>read(),'',{disabled:busy||!data.active||live})),
    h('div',{className:'cy-calendar'},data.calendar.map((item,i)=>{
      const text=events[item.code];
      return !text?null:button(h(React.Fragment,null,h('small',null,'0'+(i+1)+' · '+text[2+l]),h('b',null,text[l]),
        h('span',null,when(item.start,false)+' → '+when(item.end,false)),
        h('small',null,item.closed?t('Encerrado','Ended'):item.code===data.active?t('Em andamento','Active'):t('Agendado','Scheduled'))),
       ()=>read(item.code),'',{'aria-pressed':item.code===current,key:item.code,'data-event':item.code})
    })),
    h('h3',null,t('Como contribuir','How to contribute')),
    h('p',null,t('As ações registradas durante os 14 dias contam automaticamente, sem divulgar seu nome. Limites diários renovados à meia-noite de Brasília. Os pontos valem só para este ciclo.',
     'Actions recorded during the 14 days count automatically. Names are private. Daily limits reset at midnight in Brasília. Points apply only to this event.')),
    h('div',{className:'cy-lanes'},rows.map(([id,max,label,txt])=>h('div',{key:id},h('div',{className:'cy-row'},h('b',null,label),
     h('strong',null,live?(data.today[id]||0)+' / '+max+t(' hoje',' today'):max+t(' por dia',' per day'))),h('p',null,txt)))),
    button(t('Atualizar progresso','Refresh progress'),()=>read(current)))
  }
  if(!data&&mode!=='hub')return null;
  const trigger=button(banner?h(React.Fragment,null,h(Art,{id:overview.code,phase:activePhase}),
    h('span',null,h('small',null,title+' · '+(data.active?t('Expedição coletiva','Community expedition'):t('Arquivo','Archive'))),h('b',null,banner[l]),
     h('small',null,banner[2+l]+' · '+when(overview.start,false)+' → '+when(overview.end,false))),h('span',null,t('Ver calendário','Calendar')+' →')):title,
    ()=>{show(true);read()},'cy-banner',{'aria-haspopup':'dialog'});
  return h(React.Fragment,null,trigger,open&&h(FieldProfileDialog,{title,close:()=>show(false),locked:busy,en},
   h('div',{className:'cy-book',ref:panel,tabIndex:-1},busy&&h('p',{role:'status'},t('Atualizando…','Updating…')),
    error&&h('div',{role:'alert'},t('Falha na conexão. ','Connection error. '),button(t('Recarregar ciclos','Reload cycles'),()=>read())),
    data&&body())))
 }
 return Cycles
})();
