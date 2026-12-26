// Yearbook UI. The signed-in player is the only input to the annual report.
window.EmaeGuardians=(()=>{
 'use strict';
 const {createElement:h,Fragment:F,useState,useEffect,useRef,useContext}=React;
 const ctx=React.createContext(null),art=window.EmaeGuardianArt;
 const tiers=[5,10,20,30,40];
 const names=[['Observador da Natureza','Nature Observer'],['Naturalista de Campo','Field Naturalist'],['Explorador da Biodiversidade','Biodiversity Explorer'],['Guardião da Natureza','Nature Guardian'],['Embaixador da Biodiversidade','Biodiversity Ambassador']];
 const pins=[['Primeiro broto','First sprout'],['Lupa de jade','Jade lens'],['Serra azul','Blue ridge'],['Asas de coral','Coral wings'],['Estrela do campo','Field star']];
 function register(add){
  const reward=(slot,id,name,pt,en)=>add(slot,id,...name,'conquistas',pt,en);
  for(let i=0;i<tiers.length;i++){
   const n=tiers[i],note=['Participe de '+n+' eventos diferentes dos Guardiões de 2027.','Take part in '+n+' different Guardians of 2027 events.'];
   reward('title','g27title'+(i+1),names[i],...note);
   reward('stamp','g27pin'+(i+1),pins[i],...note)
  }
  reward('frame','g27frame',['Guardiões de 2027','Guardians of 2027'],'Evolui com 5, 10, 20, 30 e 40 eventos diferentes.','Grows at 5, 10, 20, 30 and 40 different events.');
  for(const s of [1,2])reward('stamp','g27cup'+s,['Troféu da temporada '+s,'Season '+s+' trophy'],'Pontue nos seis biomas da temporada '+s+'.','Score in all six biomes of season '+s+'.')
 }
 function Clock({clock,received,start,end,en}){
  const [tick,update]=useState(0),ref=useRef(null);
  if(ref.current?.clock!==clock)ref.current={clock,at:received??performance.now()};
  const now=Date.parse(clock)+performance.now()-ref.current.at;
  const early=now<Date.parse(start),delta=Date.parse(early?start:end)-now;
  useEffect(()=>{
    if(!(delta>0))return;
    const id=setTimeout(()=>update(x=>x+1),Math.min(delta+30,delta<3600000?1000:30000));
    return ()=>clearTimeout(id)
  },[tick,clock,start,end]);
  if(!(delta>0))return null;
  const left=Math.ceil(delta/1000),pad=x=>String(x).padStart(2,'0');
  const d=Math.floor(left/86400),hr=Math.floor(left/3600)%24,m=Math.floor(left/60)%60;
  return h('small',{className:'gg-clock','aria-live':'off'},early?(en?'Opens in ':'Abre em '):(en?'Closes in ':'Encerra em '),
   d?d+'d '+hr+'h':hr?hr+'h '+pad(m)+'min':m+'min '+pad(left%60)+'s')
 }
 function Provider({account,view,children}){
   const [data,set]=useState(null),[busy,wait]=useState(false),[error,fail]=useState(false);
   const job=useRef(),rerun=useRef(false),mounted=useRef(false);
   async function load(){
    if(!account||!mounted.current)return;
    if(job.current){rerun.current=true;return}
    const a=new AbortController();job.current=a;wait(true);fail(false);
    const timeout=setTimeout(()=>a.abort(),15000);
    try{
     let req=db.rpc('app_guardians_2027',{p_player:account});
     if(req.abortSignal)req=req.abortSignal(a.signal);
     const {data:r,error:bad}=await req;
     if(a!==job.current)return;
     if(bad||!Array.isArray(r?.cycles)||!Array.isArray(r?.dates)||!r.awards||!Number.isFinite(Date.parse(r.clock)))throw Error();
     set({...r,received:performance.now()});
    }catch{if(job.current===a)fail(true)}
    finally{
     clearTimeout(timeout);
     if(a===job.current){job.current=null;wait(false);if(rerun.current){rerun.current=false;load()}}
    }
   }
   useEffect(()=>{
    mounted.current=true;
    const change=()=>load();
    window.addEventListener('emae-year-credit',change);
    return ()=>{mounted.current=false;job.current?.abort();job.current=null;window.removeEventListener('emae-year-credit',change)}
   },[]);
   useEffect(()=>{if(['hoje','conquistas','conta'].includes(view))load()},[view]);
   useEffect(()=>{
    if(!data||!['hoje','conquistas','conta'].includes(view))return;
    const now=Date.parse(data.clock),bounds=data.cycles.concat(data.dates).flatMap(e=>[Date.parse(e.start),Date.parse(e.end)]);
    bounds.push(Date.parse('2027-12-01T03:00:00Z'),Date.parse('2028-01-01T03:00:00Z'));
    const next=Math.min(...bounds.filter(at=>at>now));
    const refresh=()=>{if(!document.hidden)load()};
    const id=Number.isFinite(next)?setTimeout(refresh,Math.max(500,Math.min(2147483000,next-now+data.received-performance.now()+150))):null;
    document.addEventListener('visibilitychange',refresh);
    return ()=>{clearTimeout(id);document.removeEventListener('visibilitychange',refresh)}
   },[data,view]);
   const wallet=FieldRewards.current(),updated=useRef('');
   useEffect(()=>{
    if(!data||!wallet?.data||wallet.busy)return;
    const pending=Object.keys(data.awards).filter(k=>data.awards[k]>(wallet.data.owned[k]||0));
    const key=JSON.stringify(data.awards);
    if(pending.length&&updated.current!==key){updated.current=key;FieldRewards.notify()}
   },[data,wallet?.data,wallet?.busy]);
   return h(ctx.Provider,{value:{data,load,busy,error}},children)
 }
 function Entry({lang,place,renderEntry}){
  const c=useContext(ctx),[open,show]=useState(false);
  if(!c||(!c.data&&place==='today'))return null;
  const en=lang==='en',t=(a,b)=>en?b:a,d=c.data,title=t('Guardiões de 2027','Guardians of 2027');
  const launch=()=>{show(true);c.load()};
  return h(F,null,renderEntry?renderEntry({
    title,summary:d?d.total+'/41 '+t('eventos','events'):t('Ver álbum','View album'),launch,stage:d?.tier||1
  }):h('button',{type:'button',className:'gg-entry','data-from':place,'aria-haspopup':'dialog',onClick:launch},
    h(art.Medal,{id:'g27pin'+(d?.tier||1)}),h('span',null,h('b',null,title),h('small',null,
     d?d.total+' / 41 '+t('eventos','events')+(d.tier?' · '+names[d.tier-1][+en]:''):t('Minhas conquistas anuais','My annual awards'))),
    h('span',null,t('Ver álbum','Album')+' →')),
    open&&h(FieldProfileDialog,{title,en,close:()=>show(false)},h(Book,{...c,en,t})))
 }
 const em=(id,stage=1)=>h('span',{className:'gg-badge'},h(art.Icon,{item:id,stage}));
 function Book({data:d,busy,load,error,en,t}){
  const [tab,change]=useState(0),[mode,filter]=useState(0),[selected,choose]=useState(null),[featured,highlight]=useState(''),[preview,see]=useState(null);
  const [msg,say]=useState(''),wallet=FieldRewards.current(),guard=useRef(false);
  const btn=(label,click,extras={})=>h('button',{type:'button',onClick:click,...extras},label);
  const lang=en?'en':'pt',L=+en,fmt=new Intl.DateTimeFormat(en?'en-GB':'pt-BR',{day:'2-digit',month:'short',timeZone:'America/Sao_Paulo'});
  const range=e=>fmt.format(new Date(e.start))+' – '+fmt.format(new Date(e.end)-1);
  const copy=e=>e.date?window.EmaeDateThemes[e.code]?.[lang]:null;
  const title=e=>copy(e)?.title||window.EmaeCycles?.events?.[e.code]?.[L]||e.code;
  const region=e=>window.EmaeCycles?.events?.[e.code]?.[2+L]||'';
  const yes=e=>e.date?e.stamp:e.mine>0;
  const warn=error?h('div',{role:'alert'},t('Falha ao atualizar o álbum.','Could not refresh your album.'),btn(t('Tentar de novo','Retry'),load)):null;
  if(!d)return warn||h('p',{role:'status'},t('Conferindo participações…','Checking attendance…'));
  const now=Date.parse(d.clock),all=d.cycles.concat(d.dates).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  const next=tiers[d.tier],restored=d.cycles.filter(e=>e.phase===5&&e.mine>=20);
  const status=e=>yes(e)?t('Participei','Joined'):now<Date.parse(e.start)?t('Em breve','Upcoming'):now>=Date.parse(e.end)?t('Encerrado','Closed'):t('Em andamento','Open');
  const line=(x,n)=>h('progress',{value:Math.min(x,n),max:n,'aria-label':x+' / '+n});
  const clock=e=>h(Clock,{clock:d.clock,received:d.received,start:e.start,end:e.end,en});
  function equip(id){
   const entry=FieldRewards.entries[id],wear=wallet?.wear?.[entry.slot]===id;
   const label=entry.name[L];
   return btn((wear?t('Retirar ','Remove '):t('Usar ','Wear '))+label,async()=>{
    if(guard.current||wallet.busy)return;
    guard.current=true;say('');
    try{
     const ok=await wallet.call(wear?'remove':'equip',id);
     say(ok?(wear?t('Retirado do perfil.','Removed from profile.'):t('Salvo no perfil.','Saved to profile.')):t('Confira sua conexão e tente novamente.','Check your connection and try again.'))
    }finally{guard.current=false}
   },{'data-equip':id,'aria-pressed':wear,disabled:!wallet?.data||wallet.busy||busy||!d.awards[id]})
  }
  function journey(){
   return h(F,null,
    h('div',{className:'gg-lead'},h('div',null,h('small',null,t('MEU ANO EM CAMPO','MY YEAR IN THE FIELD')),h('h3',null,d.tier?names[d.tier-1][L]:t('Primeiros passos','First steps')),
     h('strong',null,d.total+' / 41 '+t('eventos','events')),line(d.total,41),
     h('small',null,next?t('Próximo título com ','Next title at ')+next+' · '+names[d.tier][L]:t('Todos os níveis conquistados','All tiers earned'))),
     h('div',{className:'gg-preview'},h(art.Frame,{stage:preview??(d.tier||1)}),h('b',null,'2027'))),
    h('p',null,t('Cada evento vale uma participação. Some pelo menos um ponto no ciclo ou receba o selo na primeira tentativa de um Dia de campo. Retorno das águas conta desde dezembro de 2026.','Each event counts once. Score one point in a cycle or earn a stamp on your first Field Day attempt. Return of the waters counts from December 2026.')),
    h('h3',null,t('Moldura anual','Annual frame')),
    h('div',{className:'gg-stages'},tiers.map((n,i)=>btn(h(F,null,em('g27frame',i+1),h('b',null,(d.tier>i?'✓ ':'')+n)),()=>see(i+1),{key:n,'aria-pressed':(preview??(d.tier||1))===i+1,'aria-label':t('Prévia com ','Preview at ')+n}))),
    h('small',null,t('Prévia privada. A moldura equipada sempre usa a etapa mais alta que você conquistou.','Private preview. Your equipped frame always shows your highest earned stage.')),
    d.tier>0&&equip('g27frame'),
    h('h3',null,t('Títulos e selos de assiduidade','Attendance titles and pins')),
    tiers.map((n,i)=>h('div',{className:'gg-level',key:n,'data-unlocked':i<d.tier},
       em('g27pin'+(i+1)),h('div',null,h('small',null,n+t(' eventos · ',' events · ')+pins[i][L]),h('b',null,names[i][L]),
        i<d.tier?h('div',{className:'gg-actions'},equip('g27title'+(i+1)),equip('g27pin'+(i+1))):line(d.total,n)))),
    h('p',null,t('Só as peças que você escolher usar aparecem no perfil público. Você pode trocá-las em Recompensas.','Only items you choose to wear appear on your public profile. You can change them in Rewards.')))
  }
  function album(){
   const view=all.filter(e=>mode===0||(mode===1?yes(e):mode===2?!e.date:!!e.date));
   const opened=e=>now>=Date.parse(e.start);
   function photo(e){
    if(!e.date)return h(EmaeCycles.Art,{id:e.code,phase:e.phase});
    if(!opened(e))return h(EmaeDateArt.Surprise,{t,stamp:true,cls:'gg-seal'});
    return h(EmaeDateArt.Plate,{a:EmaeDateArt.design('data-'+e.code+'-2027',t),stamp:true,cls:'gg-seal'})
   }
   const info=view.find(e=>e.code===selected);
   return h(F,null,
    h('p',null,t('Toque em uma edição para rever seu registro. Os períodos seguem o horário de Brasília.','Select an edition to revisit your record. Play dates use Brasília time.')),
    h('div',{className:'gg-actions'},[t('Todos','All'),t('Participei','Joined'),t('Ciclos','Cycles'),t('Dias de campo','Field Days')].map((s,i)=>btn(s,()=>{filter(i);choose(null)},{key:i,'aria-pressed':mode===i}))),
    !view.length&&h('p',null,t('Seu primeiro registro aparecerá aqui.','Your first record will appear here.')),
    h('div',{className:'gg-list'},view.map(e=>h('div',{key:e.code,'data-joined':yes(e)},
     btn(h(F,null,photo(e),h('span',null,h('small',null,range(e)),h('b',null,title(e)),h('small',null,(yes(e)?'✓ ':'')+status(e)))),
      ()=>choose(e===info?null:e.code),{'aria-expanded':e===info,'data-edition-key':e.code}),
     e===info&&h('div',{className:'gg-info'},h('b',null,e.date?copy(e)?.occasion:region(e)),
      e.date?h(F,null,h('p',null,e.solved+t(' de 3 pistas resolvidas',' of 3 clues solved')),
       opened(e)&&h('div',{className:'gg-cards'},['','-ouro'].filter(x=>x?e.gold:e.solved===3).map(x=>h(EmaeDateArt.Plate,{key:x,cls:'gg-back',a:EmaeDateArt.design('data-'+e.code+'-2027'+x,t)}))),
       e.stamp&&h('small',null,t('Selo guardado','Stamp earned')+(e.gold?t(' · Edição ouro',' · Gold edition'):''))):
       h('p',null,t('Guardiões · ','Guardians · ')+e.mine+t(' pontos. Para o grupo · ',' points. Community · ')+Math.min(e.mine,80)+' / 80'),
      clock(e))))))
  }
  function cups(){
   return h(F,null,h('p',null,t('Some pontos nos seis biomas de uma mesma temporada para ganhar o troféu. A meta da comunidade é independente.','Score in all six biomes of one season to earn its trophy. Community goals are independent.')),
    [1,2].map(s=>h('section',{key:s,className:'gg-cup'},
      h('div',{className:'gg-level','data-unlocked':d['s'+s]===6},em('g27cup'+s),h('div',null,
       h('h3',null,t('Temporada ','Season ')+s),h('b',null,d['s'+s]+t(' / 6 biomas',' / 6 biomes')),line(d['s'+s],6))),
      h('div',{className:'gg-biomes'},d.cycles.filter(e=>e.season===s).map(e=>h('div',{key:e.code},
        h(EmaeCycles.Art,{id:e.code,phase:e.phase}),h('b',null,(e.mine?'✓ ':'')+region(e)),h('small',null,e.mine?e.mine+t(' pontos',' points'):status(e))))),
      d['s'+s]===6&&equip('g27cup'+s))))
  }
  function gallery(){
   const e=restored.find(x=>x.code===featured)||restored[0];
   return h(F,null,h('h3',null,restored.length+t(' / 12 paisagens desbloqueadas',' / 12 landscapes unlocked')),
    h('p',null,t('Alcance 20 pontos pessoais na edição e ajude o grupo a cumprir a meta. Escolha a paisagem em Ciclos da Natureza para exibi-la no perfil.','Score 20 points in the edition and help the group meet its goal. Choose the landscape in Nature Cycles to display it on your profile.')),
    e?h(F,null,h('figure',{className:'gg-land'},h(EmaeCycles.Art,{id:e.code,phase:5}),h('figcaption',null,h('b',null,title(e)),h('small',null,region(e)+' · '+e.points+' / '+e.goal))),
     h('div',{className:'gg-biomes'},restored.map(x=>btn(h(F,null,h(EmaeCycles.Art,{id:x.code,phase:5}),title(x)),()=>highlight(x.code),{key:x.code,'aria-pressed':e===x})))):null,
    d.cycles.filter(x=>(x.phase<5||x.mine<20)&&Date.parse(x.start)<=now).map(x=>h('div',{className:'gg-pending',key:x.code},
     h(EmaeCycles.Art,{id:x.code,phase:x.phase}),h('div',null,h('b',null,title(x)),h('small',null,x.points+' / '+x.goal+' · '+(x.phase===5?t('Meta alcançada · seus pontos ','Goal reached · your points ')+x.mine+' / 20':now<Date.parse(x.end)?t('Em recuperação','In progress'):t('Meta não alcançada · déficit de ','Goal missed · short by ')+(x.goal-x.points))),line(x.points,x.goal)))))
  }
  function recap(){
   const r=d.recap;
   if(!r)return h('div',{className:'gg-cover'},em('g27pin5'),h('h3',null,t('Seu ano em campo','Your year in the field')),
    h('p',null,t('A retrospectiva abre em 1º de dezembro de 2027. Até lá, acompanhe seus registros no álbum.','Your recap opens on 1 December 2027. Until then, see your records in the album.')));
   return h(F,null,h('div',{className:'gg-cover'},em('g27pin'+(d.tier||1)),h('h3',null,t('Meu ano em campo · 2027','My field year · 2027')),
    h('p',null,r.final?t('Retrospectiva concluída','Final recap'):t('Atualizada até o fim de dezembro','Updates through the end of December'))),
    h('div',{className:'gg-stats'},[[d.total,'participações','events joined'],[d.points,'pontos nos ciclos','cycle points'],[d.stamps,'selos de participação','event stamps'],[r.clues,'pistas resolvidas','clues solved'],[r.backs,'versos comuns','standard backs'],[r.gold,'versos de ouro','gold backs'],[r.species,'espécies registradas nas trilhas','species recorded on trails'],[r.achievements,'conquistas do jogo','game achievements'],[Number(d.s1===6)+Number(d.s2===6),'troféus de temporada','season trophies']].map(([n,a,b])=>h('div',{key:a},h('b',null,n),h('small',null,t(a,b))))),
    h('p',null,t('Eventos incluem toda a primeira temporada. Espécies e conquistas usam registros datados de 2027.','Events include all of season one. Species and achievements use records dated in 2027.')))
  }
  const tabs=[t('Progresso','Progress'),t('Álbum','Album'),t('Troféus','Trophies'),t('Galeria','Gallery'),t('Retrospectiva','Recap')];
  return h('div',{className:'gg-book'},
   h('div',{className:'gg-actions',role:'group','aria-label':t('Seções','Sections')},tabs.map((s,i)=>btn(s,()=>{change(i);say('')},{'aria-pressed':tab===i,'data-gtab':i,key:i}))),
   warn,msg&&h('div',{className:'gg-message',role:'status'},msg),
   [journey,album,cups,gallery,recap][tab](),
   h('div',{className:'gg-actions'},btn(busy?t('Atualizando…','Refreshing…'):t('Atualizar registros','Refresh records'),load,{disabled:busy}),
    h('small',null,t('Álbum privado','Private album'))))
 }
 return {Provider,Entry,Clock,register,tiers}
})();
