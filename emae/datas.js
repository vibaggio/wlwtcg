// Dias de campo · one authenticated snapshot for Today, the bell, News
// and Achievements. Nothing from the device clock decides eligibility.
window.EmaeDates=(()=>{
 'use strict';
 const {createElement:h,Fragment,useRef,useState,useEffect,useLayoutEffect,useContext}=React;
 const themes=window.EmaeDateThemes,art=window.EmaeDateArt;
 if(!themes||!art)return null;
 const ctx=React.createContext(null),zone='America/Sao_Paulo';
 const live=e=>['open','live','last'].includes(e.phase);
 const revealed=e=>live(e)||e.phase==='result'||e.phase==='past';
 const stamp=e=>Array.isArray(e.solved),score=e=>e.solved?.length||0;
 const won=e=>score(e)===3,gold=e=>e.goal>0&&e.points>=e.goal&&score(e)>0;
 const key=e=>e.date+'/'+e.phase;
 const byPriority=(a,b)=>Number(live(b))-Number(live(a))||Number(b.phase==='result')-Number(a.phase==='result')||a.date.localeCompare(b.date);
 const id=(e,g=false)=>'data-'+e.code+'-'+e.date.slice(0,4)+(g?'-ouro':'');
 function dictionary(lang){
   const en=lang==='en',t=(pt,eng)=>en?eng:pt,locale=en?'en-GB':'pt-BR';
   const fmt=new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone});
   const date=new Intl.DateTimeFormat(locale,{day:'2-digit',month:'short',year:'numeric',timeZone:zone});
   const statuses={scheduled:t('No calendário','Scheduled'),preview:t('Em breve','Coming up'),open:t('Rodada aberta','Now open'),
    live:t('Em campo','In progress'),last:t('Último dia','Last day'),result:t('Resultado','Results'),past:t('Encerrado','Closed')};
   const short=new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit',timeZone:zone});
   return {en,t,span:e=>short.format(new Date(e.start))+' – '+short.format(new Date(e.end)-1),name:t('Dias de campo','Field Days'),date:e=>date.format(new Date(e.date+'T12:00:00Z')),
    when:value=>fmt.format(new Date(value)),status:e=>statuses[e.phase],copy:e=>themes[e.code][en?'en':'pt'],
    mode:e=>e.goal?t('Em comunidade','Community'):t('Individual','Solo'),
    windowText:e=>t('De ','From ')+fmt.format(new Date(e.start))+t(' até ',' until ')+fmt.format(new Date(e.end)-1)+t(' · Brasília',' · Brasília time')};
 }
 function Provider({children,account,view,lang}){
   const [snapshot,set]=useState(null),[error,fail]=useState(false),[busy,lock]=useState(false);
   const [seen,mark]=useState(()=>{try{const value=JSON.parse(localStorage.getItem('emae-dates:'+account));return Array.isArray(value)?value:[]}catch{return []}});
   const [watch,observe]=useState(false);
   const run=useRef(null),mounted=useRef(false),pending=useRef(false);
   const active=view==='hoje'||view==='conquistas'||view==='conta';
   async function load(play){
     if(!mounted.current)return;
     if(run.current){
       if(!play){pending.current=true;return}
       return 'busy';
     }
     const handle=new AbortController(),began=performance.now();
     run.current=handle;lock(true);
     const timeout=setTimeout(()=>handle.abort(),12000);
     try{
       let q=db.rpc('app_field_dates',{p_player:account,...play});
       if(typeof q.abortSignal==='function')q=q.abortSignal(handle.signal);
       const {data,error:err}=await q;
       if(run.current!==handle||!mounted.current)return;
       if(err||!Array.isArray(data?.items)||!Number.isFinite(Date.parse(data.next)-Date.parse(data.clock)))throw Error('unavailable');
       const known=data.items.filter(e=>Object.hasOwn(themes,e.code));
       const items=known.filter(e=>Date.parse(e.end)>Date.parse(e.start)&&Number.isFinite(Date.parse(e.date)));
       const incomplete=items.length!==known.length;
       if(incomplete&&!items.length)throw Error('unavailable');
       const until=Date.parse(data.next)-Date.parse(data.clock)-(performance.now()-began);
       if(until<=0){set(null);pending.current=true;return}
       set({items,incomplete,clock:data.clock,received:performance.now(),pin:data.pin,expires:performance.now()+until});fail(false);
       if(play?.p_clue&&['correct','retry','already'].includes(data.status))window.dispatchEvent(new Event('emae-year-credit'));
       return data.status;
     }catch{
       if(mounted.current&&run.current===handle){set(null);fail(true)}
     }finally{
       clearTimeout(timeout);
       if(run.current===handle){
         run.current=null;
         if(mounted.current){
           lock(false);
           if(pending.current){pending.current=false;load()}
         }
       }
     }
   }
   useEffect(()=>{
     mounted.current=true;
     return ()=>{mounted.current=false;run.current?.abort();run.current=null}
   },[]);
   useEffect(()=>{
     if(!active)return;
     load();
     function resume(){if(!document.hidden)load()}
     document.addEventListener('visibilitychange',resume);
     window.addEventListener('pageshow',resume);
     window.addEventListener('online',resume);
     return ()=>{
       document.removeEventListener('visibilitychange',resume);
       window.removeEventListener('pageshow',resume);
       window.removeEventListener('online',resume)
     }
   },[active,view]);
   useEffect(()=>{
     if(!snapshot||!active)return;
     const ms=snapshot.expires-performance.now();
     const timer=setTimeout(()=>{
       if(performance.now()>=snapshot.expires-10)set(null);
       if(!document.hidden)load()
     },Math.max(0,Math.min(2147483000,ms+15)));
     return ()=>clearTimeout(timer)
   },[snapshot,active]);
   const items=snapshot&&snapshot.expires>performance.now()?snapshot.items:[],notices=items.filter(e=>e.posted).sort(byPriority);
   const observing=active&&watch&&items.some(e=>live(e)&&e.goal>e.points);
   useEffect(()=>{
     if(!observing)return;
     const timer=setInterval(()=>{if(!document.hidden&&!run.current)load()},60000);
     return ()=>clearInterval(timer)
   },[observing]);
   useEffect(()=>{
     function sync(event){
       if(event.key!=='emae-dates:'+account)return;
       try{const list=JSON.parse(event.newValue);mark(Array.isArray(list)?list:[])}catch{}
     }
     window.addEventListener('storage',sync);
     return ()=>window.removeEventListener('storage',sync)
   },[account]);
   function read(e){
     let saved=[];
     try{const list=JSON.parse(localStorage.getItem('emae-dates:'+account));if(Array.isArray(list))saved=list}catch{}
     const next=notices.map(key).filter(k=>k===key(e)||seen.includes(k)||saved.includes(k));
     mark(next);try{localStorage.setItem('emae-dates:'+account,JSON.stringify(next))}catch{}
   }
   const value={...dictionary(lang),account,lang,clock:snapshot?.clock,received:snapshot?.received,items,notices,incomplete:snapshot?.incomplete,load,error,read,busy,observe,pin:snapshot?.pin,
    unread:notices.filter(e=>!seen.includes(key(e)))};
   return h(ctx.Provider,{value},window.EmaeGuardians?h(EmaeGuardians.Provider,{account,view,key:account},children):children)
 }
 function Badge(){
   const c=useContext(ctx);
   return c?.unread.length?h('span',{className:'dt-badge',role:'status','aria-label':c.t('Avisos novos','New notices')+' · '+c.unread.length},c.unread.length):null
 }
 function Plate({e,seal=false,foil=false}){
   const {t}=useContext(ctx),cls=seal?'dt-seal':'dt-print';
   if(!revealed(e))return h(art.Surprise,{t,stamp:seal,gold:foil,cls});
   return h(art.Plate,{a:art.design(id(e,foil),t),stamp:seal,cls})
 }
 function Trigger({place,renderHub}){
   const c=useContext(ctx),[chosen,choose]=useState(null);
   if(!c)return null;
   const {name,t,status,span,mode,copy,when,notices,items,busy,error,load,read,unread}=c;
   // Results stay in News while another event may already need the Today banner.
   const launch=notices.find(e=>live(e)&&e.goal>0)||notices.find(e=>live(e)||e.phase==='preview');
   const next=launch||notices[0]||items.find(e=>e.phase==='scheduled')||items.at(-1);
   function open(e){
     if(e?.posted)read(e);
     choose(e?.date||'auto');
     if(!busy)load()
   }
   const today=place==='today',news=place==='news',pinned=items.find(x=>x.date===c.pin&&stamp(x));
   function button(e,feed=false){
     const b=copy(e),result=e.phase==='result';
     if(feed){
       const left=3-score(e);
       const days=new Intl.DateTimeFormat(c.en?'en-GB':'pt-BR',{timeZone:zone,day:'numeric',month:'long'});
       const until=new Date(Date.parse(e.end)-1);
       const range=days.formatRange?.(new Date(e.start),until)||span(e);
       const hour=until.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone});
       const action=result?t('Ver resultado','See results'):!live(e)?t('Ver a prévia','Preview'):
         won(e)?t('Ver meu verso','See my card back'):stamp(e)?t('Continuar','Continue'):t('Jogar','Play');
       const text=result?(won(e)?t('Você resolveu as três pistas. O verso já está na sua coleção.','You solved all three clues. Your card back is in your collection.'):
          t('Seu selo está guardado. Você acertou ','Your stamp is safe. You solved ')+score(e)+t(' de 3 pistas.',' of 3 clues.')):
         won(e)?t('Três acertos! Você já pode usar o verso desta edição.','All three solved! You can use this edition’s card back now.'):
         stamp(e)?(left===1?t('Falta uma pista para ganhar o verso.','One more clue earns the card back.'):
           t('Seu selo já está guardado. Faltam ','Your stamp is safe. Just ')+left+t(' pistas para ganhar o verso.',' clues left to earn the card back.')):
         b.note;
       return h('button',{className:'dt-banner dt-info',key:e.date,type:'button','aria-haspopup':'dialog',
        'data-edition':e.date,'data-phase':e.phase,onClick:()=>open(e)},
        h(Plate,{e,seal:true}),h('span',{className:'dt-story'},
         h('small',null,unread.includes(e)&&h('i',{'aria-label':t('Novo','New')}),status(e),' · ',b.occasion),
         h('b',null,b.title),h('span',null,text),
         gold(e)&&h('strong',null,t('Você também ganhou a edição ouro.','You also earned the gold edition.')),
         !result&&h('span',{className:'dt-when'},range,t(' · até ',' · until '),c.en?hour:hour.replace(':','h'),t(' de Brasília',' Brasília time')),
         h('time',{dateTime:e.posted},t('Aviso de ','Posted '),when(e.posted),t(' · Brasília',' · Brasília time'))),
        h('span',null,action,' →'))
     }
     return h('button',{className:'dt-banner',key:e.date,type:'button','aria-haspopup':'dialog',
       'data-edition':e.date,'data-phase':e.phase,onClick:()=>open(e)},
       h(Plate,{e,seal:true}),h('span',null,
        h('small',null,name+' · '+status(e)),
        h('b',null,b.title),h('span',null,b.occasion+' · '+span(e)+' · '+mode(e)),
        live(e)&&e.goal>0&&h('span',{className:'nh-clues'},
          h('strong',null,e.points+' / '+e.goal+t(' acertos da turma',' community answers')),
          h('progress',{'aria-label':t('Acertos da comunidade','Community matches'),max:e.goal,value:Math.min(e.points,e.goal)}),
          gold(e)?t('O verso ouro já é seu!','The gold back is yours!'):
          won(e)?t('Você acertou as três! Quem mais pode ajudar?','You solved all three! Who else can help?'):
          e.points>=e.goal?t('A turma conseguiu! Resolva uma pista para ganhar o verso ouro.','The group did it! Solve a clue to earn the gold back.'):
          score(e)?t('Vamos tentar mais uma pista?','Ready for another clue?'):t('Quem da sua turma vai descobrir a primeira pista?','Who will crack the first clue?')),
        window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock:c.clock,received:c.received,start:e.start,end:e.end,en:c.en})),
       h('span',null,unread.includes(e)&&h('i',{'aria-label':t('Novo','New')}),live(e)?t('Jogar','Play'):t('Ver','View'),' →'))
   }
   const current=renderHub&&items.filter(live);
   const event=renderHub&&(current[0]||next);
   const hub=renderHub?h(renderHub,{en:c.en,title:event&&copy(event).title,status:event&&status(event),
    start:event?.start,end:event?.end,active:current.length,busy,error,incomplete:c.incomplete,score:event&&revealed(event)&&stamp(event)?score(event):null,
    open:()=>open(event)}):h('button',{type:'button',className:'dt-link',onClick:()=>open(next),'aria-haspopup':'dialog'},
     place==='news'?t('Calendário e selos','Calendar and stamps'):name+' · '+t('Calendário e selos','Calendar and stamps'),' →');
   return h(Fragment,null,
     place==='profile'?(pinned&&h('button',{type:'button',className:'dt-pin',onClick:()=>open(pinned),'aria-haspopup':'dialog'},
       h(Plate,{e:pinned,seal:true}),h('span',null,h('small',null,t('Meu broche · Só eu vejo','My pin · Private')),
        h('b',null,copy(pinned).title+' · '+pinned.date.slice(0,4))))):
     today?(launch?button(launch):null):
     news?h(Fragment,null,notices.map(e=>button(e,true)),next&&hub):
     (renderHub||next||error?hub:null),
     chosen&&h(FieldProfileDialog,{title:name,en:c.en,close:()=>choose(null)},
       h(Book,{initial:chosen})))
 }
 function Book({initial}){
   const {clock,received,items,copy,status,mode,date,span,t,account,lang,when,windowText,load,read,busy,error,observe,pin}=useContext(ctx);
   const [selection,pick]=useState(initial),[filter,show]=useState('all'),[back,wear]=useState('');
   const top=useRef();
   const e=items.find(x=>x.date===selection)||items.find(live)||items.find(x=>x.phase!=='past')||items.at(-1);
   useEffect(()=>{observe(true);return ()=>observe(false)},[]);
   useLayoutEffect(()=>{
     if(top.current){top.current.closest('dialog').scrollTop=0;top.current.focus({preventScroll:true})}
   },[selection]);
   function button(text,fn,attrs={}){
     return h('button',{type:'button',onClick:fn,...attrs},text)
   }
   if(!e)return h('div',{className:'dt-book'},error?
     h('p',{role:'alert'},t('Sem conexão com o calendário. Confira o progresso antes de repetir a jogada. ','Calendar unavailable. Check your progress before playing again. '),
       button(t('Recarregar','Retry'),()=>load(),{disabled:busy})):
     h('p',{role:'status'},t('Conferindo horários…','Checking times…')));
   const b=copy(e),group=e.goal>0,ended=['past','result'].includes(e.phase);
   const list=items.filter(x=>filter==='all'||(filter==='stamps'?stamp(x):filter==='group'?x.goal:!x.goal));
   const surprise=!revealed(e);
   const title=t('Verso comemorativo','Commemorative back'),special=surprise?t('Verso de ouro','Gold card back'):t('Edição ouro','Gold edition');
   function prize(g,earned){
     return h('div',{className:'dt-prize','data-earned':earned},
       h(Plate,{e,foil:g}),h('div',null,h('b',null,g?special:title),
        h('small',null,earned?t('Na sua coleção','In your collection'):g?
         t('Acerte uma pista e ajude a comunidade a chegar a seis acertos.','Solve one clue and help the community reach six matches.'):
         t('Resolva as três pistas.','Solve all three clues.')),
        earned?button(t('Usar verso','Use back'),()=>wear(id(e,g)),{className:'dt-use'}):
          !surprise&&h('small',null,ended?t('Não conquistado','Not earned'):t('Prévia','Preview'))))
   }
   return h('div',{className:'dt-book',ref:top,tabIndex:-1},
    h('div',{className:'dt-hero',style:surprise?undefined:{background:'linear-gradient(115deg,'+themes[e.code].colors.slice(0,2).join(',')+')'}},
     h(Plate,{e,seal:true}),h('div',null,h('small',null,status(e)+' · '+mode(e)),h('h3',null,b.title),
      h('span',null,b.occasion+' · '+date(e)))),
    h('div',{className:'dt-hours'},h('strong',null,windowText(e)),h('small',null,Number.isFinite(Date.parse(e.announce))?
      t('Aviso inicial em ','First notice on ')+when(e.announce)+t(' · Brasília',' · Brasília time'):
      t('Data do aviso indisponível','Notice date unavailable'))),
    window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock,received,start:e.start,end:e.end,en:lang==='en'}),
    e.date==='2027-01-01'&&Date.parse(e.start)===Date.parse('2027-01-06T00:00:00-03:00')&&h('p',null,t('A edição de Ano-Novo abre em 6 de janeiro, depois do ciclo Retorno das águas.','The New Year event opens on 6 January, after Return of the waters.')),
    h('p',null,b.note),
    ['2027-02-02','2027-06-10','2027-08-19'].includes(e.date)&&h('p',null,
      h('b',null,({brejo:'Várzea',serie:'Jubileu',foto:'Fotograma'})[e.code]+' · '),
      t('Durante esta rodada, cada carta de pacote tem 0,5% de chance de vir com esta moldura. Legado passa a 96,5%. As outras chances permanecem iguais.',
        'During this round, each pack card has a 0.5% chance of this frame. Legacy drops to 96.5%. Other odds stay the same.')),
    group&&h('div',{className:'dt-progress'},h('div',null,
     h('strong',null,e.points>=e.goal?t('Meta alcançada','Goal reached'):t('Meta da comunidade','Community goal')),
     h('b',null,e.points+' / '+e.goal)),h('progress',{value:e.points,max:e.goal,'aria-label':t('Acertos da comunidade','Community matches')}),
     h('small',null,t('Até 3 acertos por pessoa. Jogue no seu tempo, sem formar equipe.','Up to 3 per person. Play at your own pace, no team setup needed.')),
     gold(e)&&h('strong',{role:'status'},t('Edição ouro guardada na sua coleção.','Gold edition added to your collection.')),
     live(e)&&button(t('Atualizar placar','Refresh score'),()=>load(),{disabled:busy})),
    live(e)&&h(Puzzle,{e,key:e.date}),
    surprise&&h('strong',{className:'dt-reveal'},t('A arte de cada prêmio é surpresa até a abertura da rodada.','The artwork for each reward will be revealed when the round opens.')),
    h('div',{className:'dt-stamp','data-earned':stamp(e)},h(Plate,{e,seal:true}),
      h('div',null,h('b',null,stamp(e)?t('Selo guardado','Stamp collected'):ended?t('Sem participação','No participation'):t('Selo de participação','Participation stamp')),
       h('small',null,stamp(e)||ended?t('Suas pistas · ','Your clues · ')+score(e)+' / 3':
        t('O selo é seu na primeira tentativa, mesmo se errar.','Your first try earns the stamp, even if you miss.')),
       stamp(e)&&button(pin===e.date?t('Retirar broche do meu perfil','Remove pin from my profile'):t('Usar como broche privado','Wear as a private pin'),
        ()=>load({p_edition:e.date,p_pin:pin!==e.date}),{className:'dt-pin-btn',disabled:busy,'aria-pressed':pin===e.date}))),
    h('div',{className:'dt-prizes'},prize(false,won(e)),group&&prize(true,gold(e))),
    h('small',null,t('Os selos e versos conquistados ficam com você. Veja os versos também em Meus versos.','Keep every stamp and card back you earn. Find your backs under My card backs.')),
    h('h3',null,t('Calendário','Calendar')),
    h('div',{className:'dt-filters'},[['all',t('Todos','All')],['solo',t('Individuais','Solo')],['group',t('Coletivos','Community')],['stamps',t('Meus selos','My stamps')+' · '+items.filter(stamp).length]].map(([k,label])=>button(label,()=>show(k),{key:k,'aria-pressed':filter===k}))),
    h('div',{className:'dt-dates'},list.map(x=>button(h(Fragment,null,
      h('small',null,date(x)+' · '+mode(x)),h('b',null,copy(x).occasion),
      h('span',null,t('Participação · ','Play · ')+span(x)),
      h('span',null,status(x)+(stamp(x)?t(' · Selo ✓',' · Stamp ✓'):''))),
      ()=>{if(x.posted)read(x);pick(x.date);if(selection===x.date)top.current.closest('dialog').scrollTop=0},
      {key:x.date,'data-day':x.date,'aria-pressed':x.date===e.date}))),
    !list.length&&h('p',null,t('Seu primeiro selo vai aparecer aqui.','Your first stamp will appear here.')),
    back&&h(EmaeVersos.Picker,{userId:account,lang,initial:back,close:()=>wear('')}))
 }
 function Puzzle({e}){
   const {load,copy,busy,t}=useContext(ctx),b=copy(e);
   const [note,tell]=useState(''),guard=useRef(false);
   const clue=[1,2,3].find(n=>!e.solved?.includes(n));
   async function answer(n){
     if(guard.current||busy)return;
     guard.current=true;tell('');
     try{
       const result=await load({p_edition:e.date,p_clue:clue,p_choice:n});
       if(result==='retry')tell(t('Ainda não. Seu selo está guardado. Tente outra opção.','Not yet. Your stamp is safe. Try another answer.'));
       else if(result==='correct'||result==='already')tell(t('Pista resolvida!','Clue solved!')+' '+b.labels[n-1]+'.')
     }finally{guard.current=false}
   }
   return h('section',{className:'dt-play','aria-live':'polite'},
    clue?h(Fragment,null,h('small',null,t('Pista ','Clue ')+clue+' / 3 · '+t('Tente quantas vezes quiser','Try as often as you like')),
      h('h4',null,b.clues[clue-1]),h('div',null,b.labels.map((label,i)=>h('button',{type:'button',key:label,
       disabled:busy,onClick:()=>answer(i+1)},label))),note&&h('p',{role:'status'},note)):
     h('strong',{role:'status'},t('Três acertos! Seu verso já está na coleção.','Three matches! Your back is in the collection.')))
 }
 // Read both already loaded calendars without requesting or changing any progress.
 function Agenda({cycles}){
   const c=useContext(ctx);
   const [month,pick]=useState('');
   if(!c||!c.items.length||!cycles?.length)return null;
   const {t,copy,en,mode,status}=c;
   const day=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
   const label=new Intl.DateTimeFormat(en?'en-GB':'pt-BR',{timeZone:zone,month:'long',year:'numeric'});
   const fmt=new Intl.DateTimeFormat(en?'en-GB':'pt-BR',{timeZone:zone,day:'2-digit',month:'2-digit'});
   const calendar=cycles.concat(c.items.map(e=>({code:e.date,start:e.start,end:e.end,
     title:copy(e).title,kind:copy(e).occasion+' · '+mode(e),state:status(e),live:live(e),phase:e.phase})))
    .sort((a,b)=>Date.parse(a.start)-Date.parse(b.start)).map(e=>({...e,
      first:day.format(new Date(e.start)).slice(0,7),last:day.format(new Date(e.end)-1).slice(0,7)}));
   const months=[...new Set(calendar.flatMap(e=>[e.first,e.last]))].sort();
   const now=calendar.find(e=>e.live)||calendar.find(e=>['scheduled','preview'].includes(e.phase));
   // The cycle can start in another month. The API clock takes priority over the device clock.
   const current=c.clock?day.format(new Date(c.clock)).slice(0,7):null;
   const selected=month==='*'||months.includes(month)?month:months.includes(current)?current:now?.first||'*';
   const list=calendar.filter(e=>selected==='*'||e.first<=selected&&selected<=e.last);
   return h('details',{className:'cy-guide'},
    h('summary',null,t('Agenda completa · Ciclos e Dias de campo','Full schedule · Nature Cycles and Field Days')),
    h('label',null,t('Mês de participação','Play month'),
     h('select',{value:selected,onChange:e=>pick(e.target.value)},
      h('option',{value:'*'},t('Todos os meses','All months')),
      months.map(m=>h('option',{key:m,value:m},label.format(new Date(m+'-01T12:00:00Z')))))),
    h('small',null,t('Datas de participação em Brasília. Os avisos podem chegar antes da abertura.','Play dates in Brasília time. Notices may arrive before opening.')),
    h('ol',null,list.map(e=>h('li',{key:e.code,'data-live':!!e.live},
      h('strong',null,fmt.format(new Date(e.start))+' – '+fmt.format(new Date(e.end)-1)),
      h('div',null,h('b',null,e.title),h('small',null,e.kind+' · '+e.state)))))
   )
 }
 return {Provider,Trigger,Badge,Agenda};
})();
