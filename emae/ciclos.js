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
    set({...r,received:performance.now()});see(null);
    if(!guest&&nextEvent(r)?.code===r.edition)remember(r.upcoming?0:r.phase);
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
   if(Number.isFinite(next))timer=setTimeout(()=>read(panel.current&&data.active===data.edition?data.edition:null),Math.min(2147483000,next-now+100));
   const resume=()=>{if(!document.hidden)read(panel.current?data.edition:null)};
   document.addEventListener('visibilitychange',resume);
   return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',resume)}
  },[data,guest]);
  useLayoutEffect(()=>{
   if(open&&panel.current){panel.current.closest('dialog').scrollTop=0;panel.current.focus({preventScroll:true})}
  },[open,data?.edition]);
  if(guest){
   const r=events[data?.featured];
   return r?h('div',{className:'cy-post'},h(Art,{id:data.featured,phase:5}),h('div',null,h('small',null,t('Paisagem da comunidade','Community landscape')+' · '+r[2+l]),h('h3',null,r[l]))):null
  }
  const current=data?.edition,r=events[current],featured=data?.featured===current;
  const overview=data&&nextEvent(data);
  const status=item=>item.closed?t('Encerrado','Ended'):item.code===data.active?t('Em andamento','Active'):t('Agendado','Scheduled');
  const season=id=>(second.has(id)?t('Temporada 2','Season 2'):t('Temporada 1','Season 1'));
  const range=item=>when(item.start,false)+' → '+when(inclusiveEnd(item.end),false);
  const banner=events[overview?.code];
  const live=data&&data.active===current;
  const last=data?.calendar.filter(c=>c.closed&&c.goal&&events[c.code]).at(-1);
  const cap=data?.cap||80,min=data?.minimum||20;
  const eligible=data?.phase===5&&data.mine>=min&&data.eligible!==false;
  const pts=n=>Number(n).toLocaleString(en?'en-US':'pt-BR');
  const people=n=>pts(n)+(n===1?t(' participante',' participant'):t(' participantes',' participants'));
  const gap=n=>n===1?t('Falta 1 ponto','1 point left'):t('Faltam ','')+pts(n)+t(' pontos',' points left');
  const missed=n=>n===1?t('Faltou 1 ponto','1 point short'):t('Faltaram ','')+pts(n)+t(' pontos',' points short');
  const ratio=data?.goal?Math.min(100,Math.floor(data.points*100/data.goal)):0;
  function button(label,fn,cls='',props={}){
   return h('button',{type:'button',className:cls,onClick:fn,disabled:busy,...props},label)
  }
  function scoreboard(){
   const {points,goal,mine,participants,ended,phase}=data;
   const remaining=Math.max(0,goal-points),needed=Math.ceil(goal/cap);
   const elapsed=Date.parse(data.clock)-Date.parse(data.started);
   const duration=Date.parse(data.ends)-Date.parse(data.started);
   const projected=elapsed>=3600000&&participants!=null
    ?Math.min(participants*cap,Math.floor(points*duration/elapsed)):null;
   const shortfall=Math.max(0,needed-(participants||0));
   const next=phase<5?Math.ceil(goal*cuts[phase]/100):goal;
   const earned=mine>=min;
   const label=t('Meta coletiva','Community goal');
   return h('section',{className:'cy-score','aria-label':label},
    h('div',{className:'cy-total'},
     h('div',{className:'cy-row'},h('b',null,label),h('strong',null,ratio+'%')),
     h('div',{className:'cy-count'},pts(points),h('span',null,' / '+pts(goal)+t(' pontos',' points'))),
     h('progress',{max:goal,value:Math.min(goal,points),'aria-label':label}),
     h('div',{className:'cy-row'},
      participants!=null&&h('small',null,people(participants)),
      h('small',null,!remaining?t('Paisagem restaurada','Landscape restored'):ended?missed(remaining):gap(remaining)))),
    h('div',{className:'cy-personal'},
     h('div',{className:'cy-row'},h('b',null,t('Sua contribuição','Your contribution')),h('strong',null,pts(mine)+' / '+cap)),
     h('div',{className:'cy-track','aria-hidden':true},h('i',{style:{width:(100*mine/cap)+'%'}}),h('span',{style:{left:(100*min/cap)+'%'}})),
     h('small',null,eligible?t('Você conquistou a paisagem.','You earned the landscape.'):
      ended&&!remaining?t('Você precisava de 20 pontos para exibir esta paisagem.','You needed 20 points to display this landscape.'):
      ended?t('Seus pontos foram preservados nos Guardiões.','Your Guardians points are preserved.'):
      earned?t('Mínimo de 20 atingido. Falta a meta coletiva.','20-point minimum met. The community goal is still open.'):
      gap(min-mine)+t(' para atingir o mínimo de 20.',' to reach the 20-point minimum.')),
     mine>=cap&&h('small',null,t('Limite do ciclo atingido. Guardiões registra todos os seus pontos.','Cycle cap reached. Guardians keeps all your points.')+' · '+pts(data.personal??mine))),
    !ended&&remaining>0&&h('div',{className:'cy-pace'},
     h('div',{className:'cy-row'},h('b',null,t('Próximo marco','Next milestone')+' · '+cuts[phase]+'%'),h('strong',null,gap(next-points))),
     h('small',null,r[5+l][phase]+' · '+pts(next)+t(' pontos',' points')),
     participants!=null&&h('div',{className:'cy-forecast'},
      h('b',null,projected==null?t('Projeção após a primeira hora','Forecast after the first hour'):
       projected>=goal?t('No ritmo atual, a meta será alcançada.','On pace to reach the goal.'):
       t('Projeção final de ','Projected finish of ')+pts(projected)+t(' pontos',' points')),
      h('small',null,shortfall?t('Precisamos de pelo menos mais ','We need at least ')+people(shortfall)+t(' para chegar à meta.',' more to reach the goal.'):
       t('Já temos gente suficiente. Cada ponto conta.','Enough players have joined. Every point counts.')),
      projected!=null&&h('small',null,t('Estimativa pelo ritmo médio, com limite de 80 por participante atual.','Based on the average pace, capped at 80 per current participant.')))),
    ended&&remaining>0&&h('div',{className:'cy-report',role:'status'},
     h('b',null,t('A restauração ficou incompleta','Restoration incomplete')),
     h('p',null,t('A comunidade reuniu ','The community earned ')+pts(points)+t(' de ',' of ')+pts(goal)+t(' pontos. ', ' points. ')+missed(remaining)+'.'),
     h('p',null,t('A galeria guarda a última etapa alcançada. Esta edição ficou indisponível para o perfil.','The gallery keeps the final stage reached. This edition is unavailable for profiles.'))))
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
     h('div',null,h('small',null,season(current)+' · '+r[2+l]+' · '+(data.upcoming?t('Agendado','Scheduled'):data.ended?t('Encerrado','Ended'):t('Em andamento','Active'))),
      h('h3',null,r[l]),h('b',null,(preview!==null||data.upcoming?t('Prévia · ','Preview · '):'')+stage))),
    h('p',{className:'cy-date'},when(data.started,true)+' → '+when(inclusiveEnd(data.ends),true)+t(' · Brasília',' · Brasília time')),
    window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock:data.clock,received:data.received,start:data.started,end:data.ends,en}),
    window.EmaeDates?.Agenda&&h(EmaeDates.Agenda,{cycles:data.calendar.filter(c=>events[c.code]).map(c=>({...c,
     title:events[c.code][l],kind:season(c.code)+' · '+events[c.code][2+l],state:status(c),live:c.code===data.active,
     phase:c.closed?'past':c.code===data.active?'live':'scheduled'}))}),
    !data.upcoming?scoreboard():
     h('p',null,t('Na abertura, a meta será de 70 pontos por jogador ativo nos 14 dias anteriores, com mínimo de 500. Ela ficará fixa até o fim do ciclo.','At launch the goal is fixed at 70 points per active player over the previous 14 days, with a minimum of 500.')),
    h('div',{className:'cy-steps'},cuts.map((n,i)=>button(h(React.Fragment,null,h('b',null,n+'%'),data.goal&&h('small',null,pts(Math.ceil(n*data.goal/100)))),()=>see(preview===i+1?null:i+1),'',
     {key:n,disabled:busy||(data.ended&&i>=data.phase),'data-reached':i<data.phase,'aria-pressed':phase===i+1,'aria-label':n+'% · '+r[5+l][i]+(data.goal?' · '+Math.ceil(n*data.goal/100)+t(' pontos',' points'):'')}))),
    h('p',null,preview!==null?t('Prévia privada. Toque no mesmo marco para voltar.','Private preview. Choose the same milestone to go back.'):
     data.ended&&data.phase<5?t('Edição encerrada. A paisagem parou na etapa alcançada.','Closed edition. The landscape stays at the stage reached.'):
     t('Toque nos marcos para ver a paisagem mudar. Para exibi-la no perfil, a comunidade precisa chegar a 100% e você precisa somar pelo menos 20 pontos. Cada pessoa contribui com até 80 por ciclo.','Preview the stages. Displaying the landscape requires 100% from the community and at least 20 points from you. Each player contributes up to 80 per cycle.')),
    (eligible||featured)&&preview===null&&button(featured?t('Retirar paisagem do perfil','Remove landscape from profile'):t('Exibir esta paisagem no perfil público','Show on public profile'),
     ()=>read(current,!featured),'cy-action',{'aria-pressed':featured}),
    notice&&h('p',{role:'status'},notice),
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
        h('small',null,item.closed&&item.goal?(item.points>=item.goal?t('Restaurada','Restored'):missed(item.goal-item.points)):status(item))),
       ()=>read(item.code),'',{'aria-pressed':item.code===current,key:item.code,'data-event':item.code})
    })))
    }),
    h('h3',null,t('Como contribuir','How to contribute')),
    h('p',null,t('As ações registradas durante os 14 dias contam automaticamente, sem divulgar seu nome. Limites diários renovados à meia-noite de Brasília. Os pontos valem só para este ciclo.',
     'Actions recorded during the 14 days count automatically. Names are private. Daily limits reset at midnight in Brasília. Points apply only to this event.')),
    h('div',{className:'cy-lanes'},rows.map(([id,max,label,txt])=>h('div',{key:id},h('div',{className:'cy-row'},h('b',null,label),
     h('strong',null,live?(data.today[id]||0)+' / '+max+t(' hoje',' today'):max+t(' por dia',' per day'))),h('p',null,txt)))),
    button(t('Atualizar progresso','Refresh progress'),()=>read(current)))
  }
  const trigger=!data&&mode!=='hub'?null:button(banner?h(React.Fragment,null,h(Art,{id:overview.code,phase:!data.active&&!overview.closed?0:activePhase}),
    h('span',null,h('small',null,title+' · '+season(overview.code)+' · '+(data.active?t('Expedição coletiva','Community expedition'):overview.closed?t('Arquivo','Archive'):t('Próxima expedição','Next expedition'))),h('b',null,banner[l]),
     h('small',null,banner[2+l]+' · '+range(overview)),
     data.active&&overview.goal&&h('small',{className:'cy-brief'},pts(overview.points)+' / '+pts(overview.goal)+t(' pontos',' points')+(current===data.active&&data.participants!=null?' · '+people(data.participants):'')),
     !data.active&&last&&h('small',{className:'cy-brief'},events[last.code][l]+' · '+(last.points>=last.goal?t('Restaurada','Restored'):missed(last.goal-last.points))),
     window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock:data.clock,received:data.received,start:overview.start,end:overview.end,en})),h('span',null,t('Ver calendário','Calendar')+' →')):title,
    ()=>{show(true);read()},'cy-banner',{'aria-haspopup':'dialog'});
  return h(React.Fragment,null,trigger,open&&h(FieldProfileDialog,{title,close:()=>show(false),locked:busy,en},
   h('div',{className:'cy-book',ref:panel,tabIndex:-1},busy&&h('p',{role:'status'},t('Atualizando…','Updating…')),
    error&&h('div',{role:'alert'},t('Falha na conexão. ','Connection error. '),button(t('Recarregar ciclos','Reload cycles'),()=>read())),
    data&&body())))
 }
 Cycles.Art=Art;Cycles.events=events;
 return Cycles
})();
