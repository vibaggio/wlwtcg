// Calendário de campo. The server supplies civil dates, claim status and activity.
// The calendar is mounted only when opened. Its private snapshot dies on close.
window.EmaeCalendar=(()=>{
 'use strict';
 const {createElement:h,Fragment,useState,useEffect,useLayoutEffect,useContext,useRef}=React;
 const ctx=React.createContext(null),useCalendar=()=>useContext(ctx);
 const zone='America/Sao_Paulo';
 const day=k=>new Date(k+'T12:00:00Z'),iso=d=>d.toISOString().slice(0,10);
 const first=d=>d.slice(0,7)+'-01';
 const shift=(d,n)=>iso(new Date(+day(d)+n*86400000));
 function move(d,n){const x=day(first(d));x.setUTCMonth(x.getUTCMonth()+n);return iso(x)}
 const ptDay=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,day:'2-digit',month:'2-digit',year:'numeric'});
 const time=new Intl.DateTimeFormat('pt-BR',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const short=d=>d.slice(8)+'/'+d.slice(5,7);
 const cap=s=>s[0].toUpperCase()+s.slice(1);
 const icon=(d,size=20)=>h('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor',strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d}));
 const tick=icon('M5 12l4 4 10-10',15);
 const button=(label,action,props)=>h('button',{type:'button',onClick:action,...props},label);
 function Icon({done}){
   return icon('M6 5H18Q21 5 21 8V18Q21 21 18 21H6Q3 21 3 18V8Q3 5 6 5M7 3v4M17 3v4M3 10h18'+
     (done?'M9 15l2 2 4-4':'M8 14h.5m3.5 0h.5m3.5 0h.5M8 17h.5m3.5 0h.5'),23)
 }
 function Trigger({en}){
   const c=useCalendar();if(!c)return null;
   const done=c.status?.can_checkin===false;
   const title=en?'Field calendar':'Calendário de campo';
   return button(h(Fragment,null,h(Icon,{done}),h('span',null,en?'Calendar':'Calendário')),c.open,{className:'fc-trigger ea-nav-circle',title,'aria-haspopup':'dialog',
     'aria-label':title+(done?(en?', checked in':', check-in feito'):'')});
 }
 async function rpc(name,args,signal){
   let q=db.rpc(name,args);
   if(signal&&q.abortSignal)q=q.abortSignal(signal);
   const {data,error}=await q;
   if(error||!data)throw Error('unavailable');
   return data
 }
 function Provider({account,lang,view,refresh,children}){
   const [status,setStatus]=useState(null),[opened,show]=useState(false),[busy,lock]=useState(false);
   const [rev,bump]=useState(0),[message,say]=useState('');
   const seq=useRef(0),mounted=useRef(true),writing=useRef(false);
   const en=lang==='en',t=(a,b)=>en?b:a;
   useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;seq.current++}},[]);
   useEffect(()=>{show(false);say('')},[view]);
   function sync(next){
     if(!mounted.current||writing.current)return;
     seq.current++;setStatus(next);
   }
   async function readStatus(){
     if(writing.current||!mounted.current)return;
     const id=++seq.current;
     try{
       const [s]=await rpc('app_checkin_status');
       if(typeof s?.can_checkin!=='boolean')throw Error();
       if(id===seq.current&&mounted.current)setStatus(s)
     }catch{
       if(id===seq.current&&mounted.current)setStatus({error:t('Tente novamente.','Try again.')})
     }
   }
   async function claim(){
     if(writing.current||!mounted.current||!status?.can_checkin)return '';
     writing.current=true;seq.current++;lock(true);say('');
     let result='';
     const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),16000);
     try{
       const auth=await db.auth.getSession();
       if(!mounted.current||auth?.data?.session?.user?.id!==account||abort.signal.aborted)throw Error();
       const [entry]=await rpc('app_checkin_receipt',{},abort.signal);
       if(!mounted.current||!entry||!Number.isFinite(entry.reward))throw Error();
       setStatus({...status,can_checkin:false,streak:entry.streak,longest:entry.longest});
       result=h(RewardReceipt,{coins:entry.reward,petals:entry.reward_petals,en,kind:'checkin'});
       window.FieldRewards?.notify();
     }catch{
       result=t('Confira o estado do check-in antes de tentar novamente.','Check your status before trying again.');
     }finally{
       clearTimeout(timeout);writing.current=false;
       if(mounted.current){
         say(result);lock(false);bump(n=>n+1);
         readStatus();Promise.resolve(refresh()).catch(()=>{});
       }
     }
     return result
   }
   const value={status,busy,claim,readStatus,open:()=>{say('');show(true)}};
   return h(ctx.Provider,{value},children,opened&&h(Sheet,{account,t,en,rev,sync,message,clearNotice:()=>say(''),close:()=>show(false)}))
 }
 function describe(x,en,t,clock){
   const cycle=x.kind==='cycle',a=new Date(x.start),b=new Date(Date.parse(x.end)-1);
   const start=ptDay.format(a),end=ptDay.format(b);
   const row=cycle?window.EmaeCycles?.events[x.code]:window.EmaeDateThemes?.[x.code]?.[en?'en':'pt'];
   const kind=cycle?t('Ciclo da Natureza','Nature cycle')+(x.level?t(' · Temporada ',' · Season ')+x.level:''):
     t('Dia de campo','Field Day')+(x.level?t(' · Coletivo',' · Community'):t(' · Individual',' · Solo'));
   const score=cycle&&x.goal?x.points+' / '+x.goal+' · '+(x.points>=x.goal?t('Meta alcançada','Goal reached'):
      x.ended?t('Meta não alcançada','Goal missed'):t('Meta coletiva','Community goal')):null;
   return {code:x.code,cycle,start,end,kind,score,phase:x.phase??0,key:x.code+'-'+start,opened:Date.parse(clock)>=a.getTime(),
     title:(cycle?row?.[+en]:row?.title)||kind,subtitle:cycle?row?.[2+Number(en)]:row?.occasion,
     span:short(start)+(time.format(a)==='00:00'?'':' '+time.format(a))+' – '+short(end)+' '+time.format(b)}
 }
 function Emblem({item,t}){
   const art=window.EmaeDateArt;
   if(item.cycle&&window.EmaeCycles?.Art)return h(EmaeCycles.Art,{id:item.code,phase:item.phase});
   if(!item.cycle&&!item.opened&&art)return h(art.Surprise,{t,stamp:true});
   const design=art?.design('data-'+item.code+'-'+item.start.slice(0,4),t);
   return design?h(art.Plate,{a:design,stamp:true}):h(Icon,{})
 }
 function Sheet({account,t,en,rev,sync,close,message,clearNotice}){
   const priorDay=useRef(null),dialog=useRef(null),detail=useRef(null),focus=useRef(null);
   const [request,ask]=useState({month:null,day:null}),[mode,tab]=useState('month');
   const [data,set]=useState(null),[failure,fail]=useState(false),[selection,pick]=useState(null);
   const [revision,reload]=useState(0);
   const {claim,busy,status}=useCalendar();
   const locale=en?'en-GB':'pt-BR',fmt=(k,options)=>day(k).toLocaleDateString(locale,{timeZone:'UTC',...options});
   const title=t('Calendário de campo','Field calendar');
   const retry=()=>reload(i=>i+1);
   useLayoutEffect(()=>{
     const el=dialog.current,trigger=document.activeElement;
     el.showModal();
     return ()=>{el.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})}
   },[]);
   useEffect(()=>{
     const resume=()=>{if(!document.hidden)retry()};
     document.addEventListener('visibilitychange',resume);window.addEventListener('online',resume);
     window.addEventListener('pageshow',resume);window.addEventListener('focus',resume);
     return ()=>{document.removeEventListener('visibilitychange',resume);window.removeEventListener('online',resume);
       window.removeEventListener('pageshow',resume);window.removeEventListener('focus',resume)}
   },[]);
   useEffect(()=>{
     let active=true,midnight;
     const handle=new AbortController(),timeout=setTimeout(()=>handle.abort(),13000);
     fail(false);
     rpc('app_field_calendar',{p_player:account,p_month:request.month},handle.signal).then(d=>{
       if(!active)return;
       const delay=Date.parse(d.reset)-Date.parse(d.clock);
       if(!d.days||!Array.isArray(d.events)||typeof d.status?.can_checkin!=='boolean'||!(delay>0)||
          !d.month||!d.today||(request.month&&request.month!==d.month))throw Error();
       sync(d.status);
       const previous=priorDay.current;
       priorDay.current=d.today;
       if(previous&&previous!==d.today)clearNotice();
       set(d);pick(k=>{
         if(k===previous&&first(d.today)===d.month)return d.today;
         if(k&&first(k)===d.month)return k;
         return request.day||(first(d.today)===d.month?d.today:d.month)
       });
       midnight=setTimeout(()=>{if(active){pick(null);retry()}},delay+250);
     }).catch(()=>{if(active){set(null);fail(true)}}).finally(()=>clearTimeout(timeout));
     return ()=>{active=false;handle.abort();clearTimeout(timeout);clearTimeout(midnight)}
   },[request,revision,rev]);
   useLayoutEffect(()=>{
     if(!data||!selection||!focus.current)return;
     const elem=dialog.current;
     if(focus.current==='day')elem.querySelector('[aria-pressed=true][data-day]')?.focus({preventScroll:true});
     if(focus.current==='detail'){
       detail.current?.focus({preventScroll:true});
       if(matchMedia('(max-width:745px)').matches)detail.current?.scrollIntoView({block:'start'});
     }
     focus.current=null
   },[selection,data,mode]);
   function page(month,date=null){
     dialog.current.scrollTop=0;
     pick(null);set(null);fail(false);ask({month,day:date})
   }
   function select(k,target='detail'){
     if(first(k)<data.min||first(k)>data.max)return;
     focus.current=target;tab('month');
     if(first(k)!==data.month)page(first(k),k);else pick(k)
   }
   function goToday(){
     tab('month');dialog.current.scrollTop=0;
     if(data.month===first(data.today))pick(data.today);else page(null)
   }
   const header=h('div',{className:'fc-cap'},
     h('div',null,h('small',null,t('Horário de Brasília','Brasília time')),h('h2',null,title)),
     button(icon('M6 6l12 12M6 18L18 6',23),close,{className:'fc-ic','aria-label':t('Fechar calendário','Close calendar')}));
   function body(){
     if(failure)return h('div',{className:'fc-note',role:'alert'},
       t('Não foi possível consultar o calendário.','Could not load the calendar.'),button(t('Tentar novamente','Retry'),retry,{className:'fc-pill'}));
     if(!data||!selection)return h('div',{className:'fc-note',role:'status'},t('Consultando o calendário…','Loading calendar…'));
     const {days,month,today}=data,k=selection;
     const last=shift(move(month,1),-1),checked=Object.keys(days).filter(d=>days[d].checkin).length;
     const entries=data.events.map(x=>describe(x,en,t,data.clock));
     const events=d=>entries.filter(e=>e.start<=d&&e.end>=d);
     const isToday=k===today,past=k<today,log=days[k]||{};
     const confirmed=isToday?(status?.can_checkin===false||!!log.checkin):!!log.checkin;
     const arrow=(n,name,d)=>button(icon(d),()=>page(move(month,n)),
       {className:'fc-ic','aria-label':name,disabled:n<0?month===data.min:month===data.max});
     const choices=[['month',t('Mês','Month')],['events',t('Eventos','Events')+' · '+entries.length],['history',t('Histórico','History')]];
     function grid(){
       const cells=Array.from({length:day(month).getUTCDay()},(_,i)=>h('i',{key:i}));
       for(let d=month;d<=last;d=shift(d,1)){
         const date=d,items=events(date),done=!!days[date]?.checkin;
         const label=[fmt(date,{dateStyle:'full'}),date===today?t('hoje','today'):'',done?t('check-in feito','checked in'):'',...items.map(e=>e.title)].filter(Boolean).join(', ');
         cells.push(button(h(Fragment,null,Number(date.slice(8)),done&&h('span',{className:'fc-mark'},tick),
           h('span',{className:'fc-symbols'},items.some(e=>!e.cycle)&&h('i',{className:'fc-dot'}),items.some(e=>e.cycle)&&h('i',{className:'fc-stripe'}))),
           ()=>select(date,'day'),{key:date,className:'fc-day','data-day':date,'aria-label':label,
             'data-check':done||undefined,'aria-current':date===today?'date':undefined,'aria-pressed':k===date,tabIndex:k===date?0:-1,
             onKeyDown:e=>{const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
               if(step){e.preventDefault();select(shift(date,step),'day')}}}))
       }
       return h(Fragment,null,h('div',null,h('div',{className:'fc-week','aria-hidden':true},
         t('DOM SEG TER QUA QUI SEX SÁB','SUN MON TUE WED THU FRI SAT').split(' ').map(s=>h('span',{key:s},s))),
         h('div',{className:'fc-grid'},cells)),h('div',{className:'fc-legend'},
          h('span',null,tick,'Check-in'),h('span',null,h('i',{className:'fc-dot'}),t('Dia de campo','Field Day')),
          h('span',null,h('i',{className:'fc-stripe'}),t('Ciclo','Cycle'))))
     }
     const labels={free:t('Pacote grátis','Free pack'),packs:t('Outros pacotes abertos','Other packs opened'),
       quiz:t('Quizzes concluídos','Completed quizzes'),match:t('Desafios de campo','Field challenges'),
       ranked:t('Partidas ranqueadas','Ranked matches'),guide:t('Duelos de guia','Guide duels'),
       notebook:t('Caderno de Campo · duelos','Field Notebook · duels'),
       outings:t('Expedições concluídas','Completed outings'),finds:t('Trilhas · novas descobertas','Trails · new discoveries'),
       album:t('Álbum · cartas coladas','Album · cards pasted'),achievements:t('Conquistas desbloqueadas','Achievements unlocked'),
       field:t('Dia de campo · participação','Field Day · entry'),missions:t('Missões resgatadas','Missions claimed'),
       bonus:t('Bônus de missões','Mission bonus')};
     const keys=row=>Object.keys(labels).filter(id=>row[id]>0);
     function history(){
       const dates=Object.keys(days).sort().reverse();
       return h('div',{className:'fc-list'},
         h('small',null,t('Seu histórico é privado. O ✓ indica check-in feito.','Your history is private. A ✓ marks a check-in.')),
         !dates.length&&h('p',null,month>first(today)?t('O mês ainda não começou.','This month has not started.'):t('Sem registros neste mês.','No records this month.')),
         dates.map(d=>{
           const row=days[d],names=keys(row);
           const summary=names.length?names.slice(0,2).map(id=>labels[id]).join(' · ')+(names.length>2?' +'+(names.length-2):''):'Check-in';
           return button(h(Fragment,null,h('strong',null,short(d)),h('span',null,summary),row.checkin&&tick,'›'),()=>select(d),
             {className:'fc-item',key:d,'data-log':d,'aria-pressed':k===d,'aria-label':short(d)+' '+summary+(row.checkin?t(', check-in feito',', checked in'):'')})
         }))
     }
     function tile(e,asButton){
       const inner=h(Fragment,null,h('span',{className:'fc-art'},h(Emblem,{item:e,t})),
         h('span',null,h('small',{className:'fc-kind'},e.kind),h('strong',null,e.title),
           e.subtitle&&h('small',null,e.subtitle),h('small',null,e.span),e.score&&h('small',null,e.score)),asButton&&'›');
       return asButton?button(inner,()=>select(month===first(today)&&e.start<=today&&today<=e.end?today:(e.start<month?month:e.start)),
         {key:e.key,className:'fc-item fc-event','aria-pressed':e.start<=k&&k<=e.end,'data-code':e.code}):
         h('div',{key:e.key,className:'fc-event','data-code':e.code},inner)
     }
     function listing(){
       return h('div',{className:'fc-list'},entries.length?entries.map(e=>tile(e,true)):
         h('p',null,t('Sem eventos programados para este mês.','No events scheduled this month.')))
     }
     function row(key,name,value){
       return h('div',{className:'fc-line',key},h('span',null,name),h('strong',null,value))
     }
     function activities(){
       const daily=data.missions,missionNames={pack:t('Abrir um pacote','Open a pack'),quiz:t('Completar um quiz','Complete a quiz'),
         match:t('Jogar um desafio de campo','Play a field challenge'),all:t('Bônus das 3 missões','All 3 missions bonus')};
       const extra=keys(log).filter(id=>!isToday||!['free','missions','bonus'].includes(id));
       if(!isToday&&!past)return h('small',{className:'fc-summary'},t('O progresso diário aparecerá quando o dia chegar.','Daily progress will appear when this day arrives.'));
       const complete=daily&&['quiz','match','pack'].filter(id=>daily[id]>0).length;
       return h('div',{className:'fc-summary'},
         h('b',null,isToday?t('Atividades de hoje','Today’s activity'):t('Registros do dia','Activity log')),
         isToday&&row('free',labels.free,log.free?t('Aberto','Opened'):t('Ainda não aberto','Not opened yet')),
         isToday&&daily&&h('details',null,h('summary',null,t('Missões do dia','Daily missions')+' · '+complete+'/3'),
           Object.keys(missionNames).map(id=>row(id,missionNames[id],daily[id]===2?t('Resgatada','Claimed'):daily[id]===1?t('Concluída','Completed'):t('Pendente','Pending')))),
         isToday&&data.returns&&row('active',t('Expedição em andamento','Active expedition'),
           Date.parse(data.returns)<=Date.parse(data.clock)?t('Ver expedição','Check expedition'):short(ptDay.format(new Date(data.returns)))+' · '+time.format(new Date(data.returns))),
         extra.map(id=>row(id,labels[id],id==='free'?t('Aberto','Opened'):log[id])),
         past&&!extra.length&&h('small',null,t('Nenhuma outra atividade registrada.','No other activity recorded.')),
         (extra.length>0||past)&&h('small',{className:'fc-help'},t('Resumo dos registros disponíveis. Cartas substituídas e salas expiradas podem deixar de aparecer.','Based on available records. Replaced cards and expired rooms may disappear.')))
     }
     const streak=data.status.streak;
     const selected=events(k);
     return h('div',{className:'fc-view'},
       h('section',{className:'fc-left','aria-label':title},
         h('div',{className:'fc-month'},h('h3',null,cap(fmt(month,{month:'long'}))+' '+month.slice(0,4)),
           button(t('Hoje','Today'),goToday,{className:'fc-now'}),
           arrow(-1,t('Mês anterior','Previous month'),'M15 6l-6 6 6 6'),arrow(1,t('Próximo mês','Next month'),'M9 6l6 6-6 6')),
         h('div',{className:'fc-tabs'},choices.map(([id,name])=>button(name,()=>tab(id),{key:id,'data-mode':id,'aria-pressed':mode===id}))),
         mode==='history'?history():mode==='events'?listing():grid(),
         h('div',{className:'fc-stats'},month>first(today)?t('Eventos previstos · Horário de Brasília','Upcoming events · Brasília time'):
           h(Fragment,null,h('b',null,checked+(checked===1?' check-in':' check-ins')),t(' no mês',' this month'),
           first(today)===month&&h(Fragment,null,' · ',t('Sequência','Streak'),' ',h('b',null,streak+(streak===1?t(' dia',' day'):t(' dias',' days'))))))),
       h('section',{className:'fc-right',ref:detail,tabIndex:-1,'aria-label':fmt(k,{dateStyle:'full'}),'aria-live':'polite'},
         h('div',{className:'fc-date'},h('div',null,h('small',null,(isToday?t('Hoje · ','Today · '):'')+cap(fmt(k,{weekday:'long'}))),
           h('h3',null,fmt(k,{day:'numeric',month:'long'}))),!isToday&&button(t('Voltar a hoje','Back to today'),goToday,{className:'fc-now'})),
         (isToday||past)&&h('div',{className:'fc-entry'},h('div',null,h('b',null,confirmed?t('✓ Check-in feito','✓ Checked in'):
           past?t('Sem check-in registrado','No check-in recorded'):t('Check-in diário','Daily check-in')),
           isToday&&!confirmed&&status?.can_checkin&&h('small',null,'+'+status.next_reward+t(' moedas',' coins'))),
           isToday&&!confirmed&&status?.can_checkin&&button(busy?t('Aguarde…','Wait…'):t('Fazer check-in','Check in'),claim,{className:'fc-pill',disabled:busy})),
         isToday&&message&&(typeof message==='string'?h('small',{role:'status'},message):message),
         selected.length?selected.map(e=>tile(e,false)):h('small',null,t('Sem evento programado para o dia.','No event scheduled for this day.')),
         activities()))
   }
   return h('dialog',{ref:dialog,id:'fc-sheet','aria-label':title,
     onCancel:e=>{e.preventDefault();close()},
     onClick:e=>{if(e.target===dialog.current){const r=e.target.getBoundingClientRect();
       if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}},
     header,body())
 }
 return {Icon,Trigger,Provider,useCalendar}
})();
