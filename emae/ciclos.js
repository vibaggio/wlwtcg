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
   ['Small ponds','Flowering grass','Wetlands','Flock in flight','Resting birds']],
  vazante:['Baías da vazante','Pools of the ebb tide','Pantanal','Pantanal','Margens do rio · Mata ciliar',
   ['O rio recua','Bancos de areia','Aguapés em flor','Garças sobre a baía','Família de capivaras'],
   ['Receding river','Sandbanks','Water hyacinths','Egrets over the bay','Capybara family']],
  orvalho:['Serra das bromélias','Bromeliad ridge','Mata Atlântica','Atlantic Forest','Trilha da serra',
   ['Névoa entre serras','Fios de água','Bromélias em flor','Gotas de orvalho','Beija-flor na encosta'],
   ['Valley mist','Rivulets','Bromeliad bloom','Dew drops','Hillside hummingbird']],
  castanhas:['Sentinelas da floresta','Forest sentinels','Amazônia','Amazon','Copas da floresta',
   ['Luz na copa','Cipós','Frutos no chão','Sementes à vista','Cutia no castanhal'],
   ['Canopy light','Vines','Fallen fruit','Exposed seeds','Agouti in the grove']],
  florada:['Jardim dos campos','Grassland garden','Cerrado','Cerrado','Vereda dos buritis',
   ['Brotações','Capins dourados','Flores do campo','Borboletas','Tamanduá na vereda'],
   ['Green shoots','Golden grasses','Wildflowers','Butterflies','Giant anteater']],
  luar:['Luar entre mandacarus','Moonlit cacti','Caatinga','Caatinga','Sertão pedregoso',
   ['Primeiras estrelas','Nasce a Lua','Botões nos cactos','Flores noturnas','Morcegos em voo'],
   ['First stars','Moonrise','Cactus buds','Night flowers','Bats in flight']],
  campinas:['Vento nas coxilhas','Wind on the hills','Pampa','Pampa','Campos do sul',
   ['Verde nas colinas','Espigas ao vento','Flores do campo','Aves no horizonte','Ema com filhotes'],
   ['Green hills','Swaying seed heads','Grassland flowers','Birds on the horizon','Rhea with chicks']]

 };
 const second=new Set(['vazante','orvalho','castanhas','florada','luar','campinas']);
 const nextEvent=r=>r.calendar.find(x=>x.code===r.active)||r.calendar.find(x=>!x.closed)||r.calendar.at(-1);
 const inclusiveEnd=value=>new Date(Date.parse(value)-1);
 const cuts=[10,25,50,75,100];
 function Art({id,phase}){
  const ref=useRef();
  useLayoutEffect(()=>{window.EmaeCycleArt?.(ref.current,id,phase)},[id,phase]);
  return h('canvas',{width:320,height:120,ref,'aria-hidden':true})
 }
 function Cycles({lang,mode='hub',username,home,onNavigate,renderHub}){
  const en=lang==='en',l=+en,t=(pt,eng)=>en?eng:pt,guest=mode==='public';
  const [data,set]=useState(null),[open,show]=useState(false),[preview,see]=useState(null);
  const [tab,pick]=useState(0),[summary,summarize]=useState(null);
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
    const request=db.rpc('app_nature_cycle',args),controller=new AbortController();
    let timer,response;
    try{
     response=await Promise.race([request.abortSignal?request.abortSignal(controller.signal):request,
      new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error())},15000)})])
    }finally{clearTimeout(timer)}
    const {data:r,error:err}=response;
    if(seq!==serial.current)return;
    if(err||!r||!guest&&(!events[r.edition]||!Array.isArray(r.calendar)))throw Error();
    if(renderHub&&(!r.calendar.length||!Number.isFinite(Date.parse(r.clock))||
      !(Date.parse(r.ends)>Date.parse(r.started))||r.calendar.some(x=>!(Date.parse(x.end)>Date.parse(x.start)))))throw Error();
    set({...r,received:performance.now()});see(null);
    if(!guest&&nextEvent(r)?.code===r.edition){
     remember(r.upcoming?0:r.phase);
     if(home)summarize({...r,received:performance.now()})
    }
    if(share!=null)say(share?t('Paisagem no perfil público.','Landscape shown on public profile.'):t('Paisagem retirada do perfil.','Landscape removed.'));
   }catch{if(seq===serial.current)fail(true)}
   finally{if(seq===serial.current){guard.current=false;wait(false)}}
  }
  useEffect(()=>{set(null);read();return ()=>{serial.current++;guard.current=false}},[username,mode]);
  useEffect(()=>{
   if(!data||guest)return;
   const now=Date.parse(data.clock);
   const next=Math.min(...data.calendar.flatMap(c=>[Date.parse(c.start),Date.parse(c.end)]).filter(at=>at>now));
   let timer;
   if(Number.isFinite(next))timer=setTimeout(()=>read(),Math.min(2147483000,next-now+100));
   const resume=()=>{if(!document.hidden)read(panel.current?data.edition:null)};
   document.addEventListener('visibilitychange',resume);
   return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',resume)}
  },[data,guest]);
  useLayoutEffect(()=>{
   if(open&&panel.current){panel.current.closest('dialog').scrollTop=0;panel.current.focus({preventScroll:true})}
  },[open,data?.edition]);
  if(guest){
   const r=events[data?.featured];
   return h(React.Fragment,null,data?.honours?.length>0&&h(EmaeCycleBoard.Honours,{items:data.honours,lang}),r?h('div',{className:'cy-post'},h(Art,{id:data.featured,phase:5}),h('div',null,h('small',null,t('Paisagem da comunidade','Community landscape')+' · '+r[2+l]),h('h3',null,r[l]))):null)
  }
  const current=data?.edition,r=events[current],featured=data?.featured===current;
  const overview=data&&nextEvent(data);
  const status=item=>item.closed&&item.goal?(item.points>=item.goal?t('Meta alcançada','Goal reached'):t('Meta não alcançada','Goal missed')):item.closed?t('Encerrado','Ended'):item.code===data.active?t('Em andamento','Active'):t('Agendado','Scheduled');
  const season=id=>(second.has(id)?t('Temporada 2','Season 2'):t('Temporada 1','Season 1'));
  const range=item=>when(item.start,false)+' → '+when(inclusiveEnd(item.end),false);
  const banner=events[overview?.code];
  const live=data&&data.active===current;
  const ratio=data?.goal?Math.min(100,Math.floor(data.points*1000/data.goal)/10).toLocaleString(en?'en-US':'pt-BR'):0;
  function button(label,fn,cls='',props={}){
   return h('button',{type:'button',className:cls,onClick:fn,disabled:busy,...props},label)
  }
  function score(){
   const {goal,points,mine,participants=0,minimum=20,cap=80,projection,ended,phase}=data;
   const contribution=data.contribution??Math.min(mine,cap);
   const gap=Math.max(0,goal-points),need=Math.max(0,minimum-mine),missing=Math.max(0,Math.ceil(goal/cap)-participants);
   const pts=n=>n+(n===1?t(' ponto',' point'):t(' pontos',' points'));
   const people=n=>n+(n===1?t(' participante',' participant'):t(' participantes',' participants'));
   const next=phase<5?Math.ceil(cuts[phase]*goal/100):0;
   const victory=points>=goal;
   const projectedEnd=projection>=goal&&projection>0?new Date(Date.parse(data.started)+(Date.parse(data.ends)-Date.parse(data.started))*goal/projection):null;
   const progress=t('Meta coletiva','Community goal');
   const message=ended?(victory?t('Meta alcançada','Goal reached'):t('Meta não alcançada','Goal missed')):
     victory?t('Paisagem restaurada','Landscape restored'):progress;
   return h('section',{className:'cy-score','aria-label':progress,'data-outcome':victory?'won':ended?'missed':'live'},
     h('div',{className:'cy-row'},h('strong',null,message),h('span',{className:'cy-count'},people(participants))),
     h('div',{className:'cy-row cy-total'},h('div',null,h('b',null,points),h('span',null,' / '+goal+' '+t('pontos','points'))),h('strong',null,ratio+'%')),
     h('progress',{max:goal,value:Math.min(goal,points),'aria-label':progress}),
     data.support_bonus>0&&h('small',{className:'cy-rule'},t('O total já inclui o bônus coletivo de apoio · ','Total includes the community support bonus · '),pts(data.support_bonus)),
     !victory&&h('div',{className:'cy-row cy-gap'},
       h('b',null,ended?(en?pts(gap)+' short':(gap===1?'Faltou ':'Faltaram ')+pts(gap)):
         (en?pts(gap)+' left':(gap===1?'Falta ':'Faltam ')+pts(gap))),
       !ended&&h('span',null,r[5+l][phase]+' · '+pts(next))),
     live&&!victory&&h('div',{className:'cy-estimate'},
      h('strong',null,t('Projeção','Projection')),
      h('span',null,projection==null?t('Disponível após as primeiras 6 horas.','Available after the first 6 hours.'):
       projectedEnd?t('Meta por volta de ','Goal around ')+when(projectedEnd,false)+t(', se o ritmo continuar.',' at the current pace.'):
        t('No ritmo atual, ','At this pace, ')+pts(projection)+t(' até o fim.',' by closing time.')),
      missing>0&&h('small',null,en?'At least '+missing+' more '+(missing===1?'person is':'people are')+' needed to reach the goal.':
       (missing===1?'Precisamos de pelo menos mais uma pessoa.':'Precisamos de pelo menos mais '+missing+' pessoas.'))),
     h('div',{className:'cy-split'},
      h('div',null,h('small',null,t('Sua contribuição','Your contribution')),h('b',null,contribution+' / '+cap)),
      h('div',null,h('small',null,t('Seus pontos nos Guardiões','Your Guardian points')),h('b',null,mine))),
     h('div',{className:'cy-award'},h('b',null,t('Paisagem do perfil','Profile landscape')),
      h('span',null,ended&&!victory?t('A paisagem ficou no último estágio alcançado. Seus pontos pessoais e itens foram mantidos.','The final stage reached is on record. Your personal points and items are safe.'):
       data.eligible?t('Desbloqueada. Você já pode exibi-la no perfil.','Unlocked. You can now feature it on your profile.'):
       need>0?(ended?t('Sua pontuação ficou abaixo do mínimo de ','You scored below the minimum of ')+pts(minimum)+'.':
        (en?'Earn '+pts(need)+' more':'Some mais '+pts(need))+(victory?t(' para desbloquear.',' to unlock it.'):t(' e ajude o grupo a atingir a meta.',' and help the group reach the goal.'))):
        t('Você atingiu o mínimo pessoal. Falta o grupo completar a meta.','You reached the personal minimum. The group still needs to meet the goal.'))),
     h('small',{className:'cy-rule'},t('A paisagem exige 20 pontos pessoais e a meta coletiva completa. Até 80 dos seus pontos contam para o grupo. Todos ficam nos Guardiões.','The landscape requires 20 personal points and a completed goal. Up to 80 of your points count for the group. Guardians keeps all of them.')))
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
    h('div',{className:'cy-hero','data-preview':preview!==null},h(Art,{id:current,phase}),
     h('div',null,h('small',null,season(current)+' · '+r[2+l]+' · '+(data.upcoming?t('Agendado','Scheduled'):data.ended?t('Encerrado','Ended'):t('Em andamento','Active'))),
      h('h3',null,r[l]),h('b',null,(preview!==null||data.upcoming?t('Prévia · ','Preview · '):'')+stage))),
    live&&onNavigate&&h('div',{className:'nh-modes'},[['trilhas',t('Jogar Trilhas','Play Trails')],['quiz',t('Jogar quiz','Play quiz')],['jogar','Super Trunfo']].map(([id,label])=>button(label,()=>{show(false);onNavigate(id)},'',{key:id}))),
    h('div',{className:'cy-steps'},cuts.map((n,i)=>button(h(React.Fragment,null,
     h('b',null,n+'%'),data.goal&&h('small',null,Math.ceil(n*data.goal/100))),()=>see(preview===i+1?null:i+1),'',
     {key:n,'data-reached':i<data.phase,'aria-pressed':preview===i+1,'aria-label':n+'% · '+r[5+l][i]+(data.goal?' · '+Math.ceil(n*data.goal/100)+t(' pontos',' points'):'')+(i<data.phase?t(' · alcançado',' · reached'):'')}))),
    h('p',{className:'cy-caption','aria-live':'polite'},preview!==null?t('Prévia privada de ','Private preview of ')+stage+t('. Toque de novo para voltar.','. Select again to return.'):
     t('Toque em um marco para ver a paisagem dessa etapa.','Select a milestone to preview its landscape.')),
    h('p',{className:'cy-date'},when(data.started,true)+' → '+when(inclusiveEnd(data.ends),true)+t(' · Brasília',' · Brasília time')),
    window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock:data.clock,received:data.received,start:data.started,end:data.ends,en}),
    !data.upcoming?score():
     h('p',{className:'cy-formula'},t('Na abertura, cada jogador ativo nos 14 dias anteriores acrescenta 70 pontos à meta, com um mínimo de 500. A meta fica fixa até o fim.','At launch each active player in the previous 14 days adds 70 points to the target, with a minimum of 500. The goal stays fixed throughout.')),
    data.eligible&&data.phase===5&&preview===null&&!error&&button(featured?t('Retirar paisagem do perfil','Remove landscape from profile'):t('Exibir esta paisagem no perfil público','Show on public profile'),
     ()=>read(current,!featured),'cy-action',{'aria-pressed':featured}),
    notice&&h('p',{role:'status'},notice),
    window.EmaeDates?.Agenda&&h(EmaeDates.Agenda,{cycles:data.calendar.filter(c=>events[c.code]).map(c=>({...c,
     title:events[c.code][l],kind:season(c.code)+' · '+events[c.code][2+l],state:status(c),live:c.code===data.active,
     phase:c.closed?'past':c.code===data.active?'live':'scheduled'}))}),
    h('div',{className:'cy-row'},h('h3',null,t('Calendário','Calendar')),button(data.active?t('Voltar ao ciclo atual','Show current cycle'):overview.closed?t('Último ciclo','Last cycle'):t('Próxima expedição','Next expedition'),()=>read(),'',{disabled:busy||current===overview.code})),
    ...[false,true].map(isSecond=>{
     const subset=data.calendar.filter(x=>second.has(x.code)===isSecond&&events[x.code]);
     if(!subset.length)return null;
     return h('section',{className:'cy-volume',key:String(isSecond)},
      h('h4',null,season(subset[0].code)+' · '+(isSecond?t('Encontros com a fauna','Wildlife encounters'):t('Paisagens do Brasil','Brazilian landscapes'))),
      h('div',{className:'cy-calendar'},subset.map((item,i)=>{
      const text=events[item.code];
      return !text?null:button(h(React.Fragment,null,h('small',null,String(i+1).padStart(2,'0')+' · '+text[2+l]),h('b',null,text[l]),
        h('span',null,range(item)),
        h('small',null,status(item)),item.goal&&h('small',null,item.points+' / '+item.goal)),
       ()=>read(item.code),'',{'aria-pressed':item.code===current,key:item.code,'data-event':item.code})
    })))
    }),
    h('h3',null,t('Como contribuir','How to contribute')),
    h('p',null,t('As ações registradas durante os 14 dias contam automaticamente, com seu nome oculto por padrão. Limites diários renovados à meia-noite de Brasília. Os pontos valem só para este ciclo.',
     'Actions recorded during the 14 days count automatically. Names are private by default. Daily limits reset at midnight in Brasília. Points apply only to this event.')),
    h('div',{className:'cy-lanes'},rows.map(([id,max,label,txt])=>h('div',{key:id},h('div',{className:'cy-row'},h('b',null,label),
     h('strong',null,live?(data.today[id]||0)+' / '+max+t(' hoje',' today'):max+t(' por dia',' per day'))),h('p',null,txt)))),
    button(t('Atualizar progresso','Refresh progress'),()=>read(current)))
  }
  const trigger=renderHub?h(renderHub,{en,banner,overview,season:overview&&season(overview.code),active:data?.active,
    phase:activePhase,error,busy,Art,clock:data?.clock,received:data?.received,open:()=>{pick(0);show(true);read()}}):home?h(home,{en,onNavigate,summary,overview,banner,error,busy,range,
    open:()=>{pick(0);show(true);read()},reload:()=>read()}):!data&&!error&&mode!=='hub'?null:button(banner?h(React.Fragment,null,h(Art,{id:overview.code,phase:overview.phase??(!data.active&&!overview.closed?0:activePhase)}),
    h('span',null,h('small',null,title+' · '+season(overview.code)+' · '+(data.active?t('Expedição coletiva','Community expedition'):overview.closed?t('Arquivo','Archive'):t('Próxima expedição','Next expedition'))),h('b',null,banner[l]),
     h('small',null,banner[2+l]+' · '+range(overview)),
     overview.goal&&h('small',{className:'cy-mini'},overview.points+' / '+overview.goal+t(' pontos',' points')),
     window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock:data.clock,received:data.received,start:overview.start,end:overview.end,en})),h('span',null,t('Ver calendário','Calendar')+' →')):title,
    ()=>{pick(0);show(true);read()},'cy-banner',{'aria-haspopup':'dialog'});
  return h(React.Fragment,null,trigger,open&&h(FieldProfileDialog,{title,close:()=>show(false),locked:busy,en},
   h('div',{className:'cy-book',ref:panel,tabIndex:-1},busy&&h('p',{role:'status'},t('Atualizando…','Updating…')),
    error&&h('div',{role:'alert'},t('Falha na conexão. ','Connection error. '),button(t('Recarregar ciclos','Reload cycles'),()=>read())),
    data&&h('nav',{className:'cp-tabs','aria-label':title},(en?['Landscape','Standings','Rewards','History']:['Paisagem','Classificação','Recompensas','Histórico']).map((x,i)=>
      button(x,()=>pick(i),'',{key:i,'data-cp-tab':i,'aria-pressed':tab===i}))),
    data&&(tab?h(EmaeCycleBoard,{key:data.edition,tab,pick,data,lang,select:read,when}):body()))))
 }
 Cycles.Art=Art;Cycles.events=events;
 return Cycles
})();
