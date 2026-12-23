// This module has no embedded account data or service keys. Supabase returns
// counts only; report exports are built in memory on explicit administrator action.
const {createElement:h,Fragment:F,useState,useEffect,useRef,useId}=React;
const icons={
 finance:'M4 3h16v18l-4-2-4 2-4-2-4 2ZM8 8h8m-8 4h8m-8 4h3',
 overview:'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
 users:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4q6 3 0 7M18 14q4 1 4 6',
 cards:'M8 6h13v15H8zM4 18L2 4l13-2M14 10l3 3-3 3-3-3z',
 coins:'M15 9a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M18 9a6.5 6.5 0 1 1-9 9M8.5 6v6M16 14v4',
 play:'M7 6H17Q20 6 21 11L22 17Q21 21 17 17L15 15H9L7 17Q3 21 2 17L3 11Q4 6 7 6M6 11h4M8 9v4M15 12h.1M18 10h.1',
 nature:'M3 21 16 8M4 17Q-1 5 21 3Q19 25 7 20M9 15v-5M12 12h4',
 content:'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 pages:'M3 4h18v16H3zM3 8h18M10 11l7 4-3 1-1 3z',
 ops:'M4 6h5m4 0h7M9 4v4h4V4zM4 17h10m4 0h2M14 15v4h4v-4z',
 reload:'M20 11a8 8 0 1 0-2 7M20 4v7h-7',down:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
 date:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15h1m3 0h1m3 0h1',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.3Q12 12 12 14M12 17h.01',
 right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18L18 6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 pulse:'M2 13h5l3-9 4 16 3-7h5',pack:'M3 4h18v16H3zM3 8h18M3 16h18M9 12h6',
 check:'M4 12l5 5L20 6',chart:'M3 3v18h18M7 15l5-6 4 3 5-7',table:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11'
};
const icon=(name,size=19)=>h('svg',{viewBox:'0 0 24 24',width:size,height:size,stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round',fill:'none','aria-hidden':true},h('path',{d:icons[name]}));
const btn=(label,action,props={})=>h('button',{type:'button',onClick:action,...props},label);
const opt=(v,label)=>h('option',{key:v,value:v},label);
const number=(x,digits=1)=>x==null||!Number.isFinite(+x)?'—':Number(x).toLocaleString('pt-BR',{maximumFractionDigits:digits});
const pct=(n,d)=>d?number(100*n/d)+'%':'—';
const sum=(list,k)=>list.reduce((v,x)=>v+Number(x[k]||0),0);
const zone='America/Sao_Paulo';
const date=(d,year=false)=>d?d.slice(8,10)+'/'+d.slice(5,7)+(year?'/'+d.slice(0,4):''):'—';
const stamp=iso=>new Date(iso).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:zone});
const offset=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const tabs={overview:'Visão geral',users:'Jogadores',cards:'Cartas e álbum',coins:'Economia',play:'Partidas e quiz',nature:'Campo e eventos',content:'Comunidade',pages:'Uso da plataforma',finance:'Transparência',ops:'Ferramentas'};
const labels={active:'Jogadores ativos',registrations:'Novas contas',checkins:'Check-ins',packs:'Pacotes abertos',issued:'Cartas emitidas',quizzes:'Quizzes concluídos',matches:'Desafios concluídos',duels:'Duelos e ranqueadas',album:'Colagens mantidas',missions:'Missões e bônus resgatados',expeditions:'Expedições concluídas',achievements:'Conquistas',finds:'Descobertas em Trilhas',fielddays:'Entradas em Dias de Campo',feedback:'Feedbacks recebidos',orders:'Pedidos de pacotes',earned:'Moedas creditadas',spent:'Moedas debitadas',offers:'Exibições da oferta',views:'Aberturas de tela'};
const dictionary={comum:'Comum',incomum:'Incomum',rara:'Rara',epica:'Épica',lendaria:'Lendária',facil:'Fácil',media:'Média',dificil:'Difícil',extremo:'Extremo',daily_checkin:'Check-in',match_reward:'Desafios',mission:'Missões',conquista:'Conquistas',quiz_reward:'Prêmios do quiz',level_up:'Subida de nível',cosmetic:'Cosméticos',alpha:'Alfa',expedition:'Expedições',admin:'Administração',market_sale:'Vendas no mercado',market_buy:'Compras no mercado',trilhas:'Trilhas',card_back:'Versos',buy_pack:'Compra de pacotes',free:'Gratuito',purchased:'Comprado',achievement:'Conquista',other:'Outros',legacy:'Legado',sun:'Sol',jade:'Jade',atlas:'Atlas',water:'Água',kraft:'Kraft',film:'Filme',quiz:'Quiz',match:'Desafio de campo',pack:'Pacote',all:'Bônus das três',checkin:'Check-in',field:'Dia de Campo',album:'Álbum',find:'Trilhas',orders:'Pedidos na loja',backs:'Versos',cosmetics:'Cosméticos',guide:'Guia',ranked:'Ranqueadas',notebook:'Caderno de Campo',discovery:'Descobertas',river:'Rio',grassland:'Campo',forest:'Floresta',savanna:'Cerrado',canopy:'Copas',atlantic:'Mata Atlântica',scrub:'Caatinga',novo:'Novo',visto:'Visto',resolvido:'Resolvido'};
const name=k=>Object.hasOwn(dictionary,k)?dictionary[k]:String(k||'Outros').replaceAll('_',' ');
const palette=['#65e4ba','#8ab7ff','#eab77a','#bca2ff','#4acedf','#ef8199','#b6db80'];
const rowsOf=obj=>Object.entries(obj||{}).map(([k,n])=>[name(k),Number(n)]).sort((a,b)=>b[1]-a[1]);
const note=text=>h('p',{className:'ao-note'},text);
const empty=(message='Sem registros no período.')=>h('p',{className:'ao-empty'},message);
function panel(title,sub,children,action,cls=''){
 return h('section',{className:'ao-panel '+cls},h('div',{className:'ao-heading'},h('div',null,h('h3',null,title),sub&&h('p',null,sub)),action),children)
}
function grid(...children){return h('div',{className:'ao-grid'},...children)}
function delta(n,b){
 if(!b)return !n?'Sem variação':'Sem base anterior';
 const p=(n-b)/b*100;
 return (p>0?'+':'')+number(p)+'%'
}
function Tiles({items}){
 return h('div',{className:'ao-tiles'},items.map(([title,value,caption,symbol,diff],i)=>
   h('div',{className:'ao-tile',key:title,style:{'--tone':palette[i%4]}},
     h('div',null,h('span',null,title),icon(symbol||'pulse',18)),h('strong',null,typeof value==='number'?number(value):value),
     h('small',null,diff!=null&&h('b',null,diff+' '),caption))))
}
const tiles=(...items)=>h(Tiles,{items});
function Bars({rows,max=9,percent=false}){
 const [more,expand]=useState(false);
 if(!rows.length)return empty();
 const high=Math.max(1,...rows.map(r=>r[1])),total=rows.reduce((s,r)=>s+r[1],0);
 return h('div',{className:'ao-bars'},rows.slice(0,more?rows.length:max).map(([label,n,desc],i)=>
   h('div',{className:'ao-bar',key:label+i},h('span',null,label),h('strong',null,number(n),percent&&total>0&&h('small',null,' · '+pct(n,total))),
     h('div',null,h('i',{style:{width:n*100/high+'%',background:palette[i%palette.length]}})),desc&&h('small',null,desc))),
   rows.length>max&&btn(more?'Mostrar menos':'Ver todos ('+rows.length+')',()=>expand(!more),{className:'ao-link'}))
}
const bars=(rows,percent=false,max=8)=>h(Bars,{rows,percent,max});
function Donut({rows,unit}){
 const total=rows.reduce((s,r)=>s+r[1],0);if(!total)return empty();
 const segments=rows.length>5?[...rows.slice(0,4),['Demais',rows.slice(4).reduce((s,r)=>s+r[1],0)]]:rows;
 let previous=0;
 const gradient=segments.map(([,value],i)=>{const start=previous;previous+=100*value/total;return palette[i]+' '+start+'% '+previous+'%'}).join(',');
 return h('div',{className:'ao-donut-box'},h('div',{className:'ao-ring',style:{background:'conic-gradient('+gradient+')'}},
   h('div',null,h('strong',null,number(total)),h('small',null,unit))),
   h('div',{className:'ao-key'},segments.map(([k,n],i)=>h('div',{key:i},h('i',{style:{background:palette[i]}}),h('span',null,k),h('b',null,number(n)),h('small',null,pct(n,total))))))
}
const donut=(rows,unit)=>h(Donut,{rows,unit});
function Matrix({cols,rows,search,limit=9,order=-1}){
 const [filter,set]=useState(''),[page,move]=useState(0),[sort,by]=useState([order,-1]);
 const norm=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const matches=filter?rows.filter(row=>row.some(x=>norm(x).includes(norm(filter)))):[...rows];
 const [index,direction]=sort;
 if(index>=0)matches.sort((a,b)=>direction*(typeof a[index]==='number'&&typeof b[index]==='number'?a[index]-b[index]:String(a[index]).localeCompare(String(b[index]),'pt-BR',{numeric:true})));
 const pages=Math.ceil(matches.length/limit),at=Math.min(page,Math.max(0,pages-1));
 return h('div',{className:'ao-matrix'},search&&h('label',{className:'ao-search'},icon('search',17),h('input',{type:'search',placeholder:search,'aria-label':search,value:filter,onChange:e=>{set(e.target.value);move(0)}})),
   !matches.length?empty(filter?'Nenhum resultado para a busca.':undefined):
   h('div',{className:'ao-scroll',tabIndex:0,role:'region','aria-label':'Tabela de '+cols[0]},
   h('table',null,h('thead',null,h('tr',null,cols.map((col,i)=>h('th',{key:i,scope:'col','aria-sort':index===i?(direction>0?'ascending':'descending'):'none'},
     btn(col+(i===index?(direction>0?' ↑':' ↓'):' ↕'),()=>{by([i,i===index?-direction:i===0?1:-1]);move(0)}))))),
     h('tbody',null,matches.slice(at*limit,at*limit+limit).map((row,r)=>h('tr',{key:r},row.map((v,i)=>h('td',{key:i},v==null?'—':typeof v==='number'?number(v):v))))))),
   pages>1&&h('div',{className:'ao-pager'},h('span',null,(1+at*limit)+'–'+Math.min((at+1)*limit,matches.length)+' de '+matches.length),
     btn(icon('left'),()=>move(at-1),{disabled:at===0,'aria-label':'Página anterior'}),btn(icon('right'),()=>move(at+1),{disabled:at+1===pages,'aria-label':'Próxima página'})))
}
const table=(cols,rows,search,limit,order)=>h(Matrix,{cols,rows,search,limit,order});
function Chart({current,prior,initial}){
 const [metric,change]=useState(initial),[compare,toggle]=useState(true),[point,focus]=useState(null),[detail,show]=useState(false);
 const id=useId().replace(/:/g,''),ref=useRef(null),[w,size]=useState(560);
 useEffect(()=>{const target=ref.current;if(!target)return;
   const r=new ResizeObserver(()=>{if(target.clientWidth)size(Math.round(target.clientWidth))});r.observe(target);return ()=>r.disconnect()},[detail]);
 const count=current.length,now=Math.min(point??count-1,count-1);
 const scale=Math.max(1,...current.map(x=>x[metric]),...prior.map(x=>compare?x[metric]:0));
 const max=scale<=4?4:Math.ceil(scale/4)*4;
 const W=Math.max(220,w),H=214,L=String(max).length>4?50:35,R=W-19;
 const X=i=>count===1?(R+L)/2:L+(R-L)*i/(count-1),Y=n=>14+158*(1-n/max);
 const coords=list=>list.map((d,i)=>(i?'L':'M')+X(i)+' '+Y(d[metric])).join(' ');
 const position=e=>{const b=e.currentTarget.getBoundingClientRect();focus(Math.max(0,Math.min(count-1,Math.round(((e.clientX-b.left)*W/b.width-L)/(R-L)*(count-1)))))};
 const step=Math.max(1,Math.ceil((count-1)/Math.max(1,Math.floor((R-L)/63))));
 const readout=date(current[now].day)+', '+labels[metric]+', '+number(current[now][metric]);
 return panel('Evolução diária','Toque em um ponto ou use as setas para consultar o dia.',
   h(F,null,h('div',{className:'ao-chart-head'},h('div',null,h('strong',null,number(current[now][metric])),h('span',null,date(current[now].day,true))),
     compare&&h('small',null,date(prior[now].day)+' · '+number(prior[now][metric])),
     btn(icon(detail?'chart':'table',18),()=>show(!detail),{'aria-label':detail?'Mostrar gráfico':'Mostrar tabela',className:'ao-control'})),
   detail?table(['Data',labels[metric],'Data anterior','Valor anterior'],current.map((v,i)=>[date(v.day,true),v[metric],date(prior[i].day,true),prior[i][metric]]),null,7):
   h('div',{ref,className:'ao-chart'},h('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',height:H,role:'slider',tabIndex:0,'aria-label':labels[metric],
     'aria-valuemin':1,'aria-valuemax':count,'aria-valuenow':now+1,'aria-valuetext':readout,
     onPointerMove:e=>{if(e.pointerType==='mouse'||e.buttons)position(e)},onPointerDown:position,onKeyDown:e=>{
       if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();focus(e.key==='Home'?0:e.key==='End'?count-1:e.key==='ArrowLeft'?Math.max(now-1,0):Math.min(now+1,count-1))}}},
     h('defs',null,h('linearGradient',{id,x1:'0',y1:'0',x2:'0',y2:'1'},h('stop',{offset:'0%',stopColor:palette[0],stopOpacity:.35}),h('stop',{offset:'100%',stopColor:palette[0],stopOpacity:.015}))),
     [0,1,2,3,4].map(n=>h('g',{key:n},h('line',{x1:L,y1:Y(n*max/4),x2:R,y2:Y(n*max/4),stroke:'#2a434b',strokeDasharray:'3 4'}),
       h('text',{x:L-8,y:Y(n*max/4)+4,textAnchor:'end'},number(n*max/4)))),
     h('path',{d:coords(current)+' L'+X(count-1)+' 172L'+X(0)+' 172Z',fill:'url(#'+id+')'}),
     compare&&h('path',{d:coords(prior),stroke:palette[1],strokeWidth:2,strokeDasharray:'5 5',fill:'none'}),
     h('path',{d:coords(current),stroke:palette[0],strokeWidth:2.7,strokeLinejoin:'round',fill:'none'}),
     current.map((v,i)=>h('g',{key:i},(i===0||i===count-1||i%step===0&&count-1-i>=step)&&h('text',{x:X(i),y:196,textAnchor:'middle'},date(v.day)),
       count<20&&h('circle',{cx:X(i),cy:Y(v[metric]),r:2.7,fill:palette[0]}))),
     h('path',{d:'M'+X(now)+' 10V175',stroke:'#a3c7bf',opacity:.55}),
     compare&&h('circle',{cx:X(now),cy:Y(prior[now][metric]),r:3.5,fill:palette[1]}),
     h('circle',{cx:X(now),cy:Y(current[now][metric]),r:5,fill:palette[0],stroke:'#103038',strokeWidth:2}))),
     h('div',{className:'ao-legend'},h('span',null,'Período selecionado'),h('label',null,h('input',{type:'checkbox',checked:compare,onChange:e=>toggle(e.target.checked)}),'Período anterior'))),
   h('select',{'aria-label':'Métrica do gráfico',value:metric,onChange:e=>{change(e.target.value);focus(null)}},Object.entries(labels).filter(([k])=>k in current[0]).map(([k,v])=>opt(k,v))),'ao-trend')
}
function groups(d,key){
 const result=new Map();
 function add(k,n,owned,removed){
   const v=result.get(k)||[k,0,0,0,0];
   v[1]+=n+removed;v[2]+=owned;v[3]+=n-owned;v[4]+=removed;result.set(k,v)
 }
 for(const row of [...d.inventory,...d.removed]){
   const k=key===3?[row[0],name(row[1]),row[2]].join(' · '):key===1?name(row[1]):row[key];
   if(row.length===5)add(k,row[3],row[4],0);else add(k,0,0,row[3])
 }
 return [...result.values()].sort((a,b)=>b[1]-a[1])
}
function CardTable({cards}){
 const [key,set]=useState(0);
 const modes=['Espécie','Raridade','Arte','Espécie × raridade × arte'];
 return panel('Distribuição das cartas','Acervo atual e registros arquivados. Clique em uma coluna para ordenar.',
   h(Matrix,{key,cols:[modes[key],'Total','Com dono','Sem dono','Removidas'],rows:groups(cards,key),search:'Filtrar distribuição',order:1}),
   h('select',{value:key,'aria-label':'Agrupar cartas',onChange:e=>set(+e.target.value)},modes.map((v,i)=>opt(i,v))))
}
const cycleCols=['Ciclo','Situação','Coletivo','Meta','Faltam','Participantes','Com 20 ou mais','Pontos pessoais','Projeção final','Início','Fim'];
function cycleRows(d){
 return d.cycles.map(x=>{
   const scheduled=Date.parse(x.starts)>Date.parse(d.clock),ended=Date.parse(x.ends)<=Date.parse(d.clock);
   const state=scheduled?'Agendado':x.goal&&x.collective>=x.goal?'Meta alcançada':ended?'Meta não alcançada':'Em andamento';
   return [areaCode(x.code),state,scheduled?null:x.collective,x.goal,
     x.goal&&x.collective!=null?Math.max(0,x.goal-x.collective):null,x.players,x.qualified,x.points,x.projection,stamp(x.starts),stamp(x.ends)]
 })
}
function areaCode(c){return window.EmaeCycles?.events?.[c]?.[0]||name(c)}
function eventName(c){return window.EmaeDateThemes?.[c]?.pt?.title||name(c)}
const daysText=(a,b)=>date(a,true)+' a '+date(b,true);
const tipActivity='Conta com pelo menos uma ação registrada, como check-in, abertura de pacote, jogo concluído, resgate, colagem ou descoberta. Só entrar ou trocar de tela não conta.';
const tipHistory='A contagem usa os registros mantidos. Colagens substituídas, salas expiradas e dados anteriores ao início dos registros podem estar ausentes.';
function Ops({Tools,section,select}){
 const ref=useRef();
 useEffect(()=>{
   if(!section)return;
   const node=ref.current;
   const el=section==='original'?node.querySelector('div.panel'):section==='photos'?node.querySelector('.ep-admin'):Array.from(node.querySelectorAll('.section-title')).find(e=>e.textContent.includes(section==='feedback'?'Feedback':'Atendimento'))?.parentElement;
   if(el)requestAnimationFrame(()=>{node.closest('.ao-work')?.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true})})
 },[section]);
 return h('div',{className:'ao-tools'},h('div',{className:'ao-tools-nav'},...[['photos','Fotografias'],['service','Atendimento'],['feedback','Feedback'],['original','Resumo 24h']].map(([k,n])=>btn(n,()=>select(k),{key:k,'aria-pressed':(section||'photos')===k}))),
   h('div',{ref,className:'ao-original','data-area':section||'photos'},h(Tools)))
}
function Page({d,tab,go}){
 const {cards:c,queue:q,snapshot:s}=d;
 const current=d.daily.filter(x=>x.day>=d.from),prior=d.daily.filter(x=>x.day<d.from);
 const total=k=>sum(current,k),before=k=>sum(prior,k);
 const activity=current.at(-1).active,days=total('active'),modes=rowsOf(d.modes);
 const change=(k,ico)=>[labels[k],total(k),'vs. anterior',ico,delta(total(k),before(k))];
 const chart=initial=>h(Chart,{current,prior,initial});
 const queue=()=>panel('Fila de trabalho','Pendências atuais',h('div',{className:'ao-queue'},
   ...[['content','Feedback novo',q.feedback,'feedback'],['nature','Envios para curadoria',q.incoming,'photos'],['content','Fotos pendentes',q.review,'photos'],['users','Credenciamentos',q.partners,'photos'],['users','Atendimento ao jogador',null,'service']].map(([i,k,n,target])=>
    btn(h(F,null,icon(i),h('span',null,k),n!==null&&h('b',{'data-urgent':n>0},n),icon('right',15)),()=>go('ops',target),{key:k})),
    q.requests>0&&note('Solicitações de dados com status novo: '+q.requests+'. Consulte o fluxo de privacidade.')));
 const activeTile=['Ativos no período',d.active,'vs. anterior','users',delta(d.active,d.previousActive)];
 const snapshot=(title,value,sub,icon)=>[title,value,sub+' · agora',icon];
 const item=(k,v)=>h('div',{className:'ao-stat',key:k},h('span',null,k),h('strong',null,v));
 const stats=(...pairs)=>h('div',{className:'ao-stats'},...pairs.map(p=>item(...p)));
 const best=c.species.slice(0,6).map(x=>[x.name,x.copies,x.owners+' contas com a espécie']);
 if(tab==='overview')return h(F,null,
   tiles(activeTile,change('checkins','check'),change('issued','cards'),change('packs','pack')),
   grid(chart('active'),panel('Ritmo de uso','Contas com ação até '+date(d.to,true),
     h(F,null,h('div',{className:'ao-highlight'},h('strong',null,pct(activity,d.month)),h('span',null,'dos ativos em 30 dias tiveram uma ação no último dia')),
       stats(['Último dia',number(activity)],['Últimos 7 dias',number(d.week)],['Últimos 30 dias',number(d.month)],['Check-ins por dia ativo',pct(total('checkins'),days)]),
       btn('Explorar jogadores →',()=>go('users'),{className:'ao-link'})))),
   h('div',{className:'ao-three'},panel('Acervo','Posição atual',stats(['Contas',number(s.users)],['Cartas com dono',number(c.owned)],['Colagens no álbum',number(c.album)],['Espécies',number(c.species.length)],['Fotos aprovadas',number(s.photos)]),
     btn(icon('right'),()=>go('cards'),{'aria-label':'Abrir acervo',className:'ao-control'})),
     panel('Participação','Jogadores únicos por atividade',bars(modes,false,5)),queue()),
   note(tipActivity));
 if(tab==='users')return h(F,null,
   tiles(snapshot('Contas',s.users,s.admins+' admin(s)','users'),change('registrations','users'),activeTile,['Ativos em 2+ dias',pct(d.repeaters,d.active),number(d.repeaters)+' contas no período','pulse']),
   grid(chart('checkins'),panel('Frequência','Uma conta em dois dias soma dois dias ativos.',stats(['Ativos no último dia',number(activity)],['Ativos em 7 dias',number(d.week)],['Ativos em 30 dias',number(d.month)],['Fizeram check-in',number(d.checkers)],['Dias ativos por jogador',d.active?number(days/d.active):'—'],['Dias ativos com check-in',pct(total('checkins'),days)]))),
   panel('Retenção por dia de cadastro','Somente contas criadas no período que já tiveram o dia inteiro para retornar. O dia atual fica fora.',
     table(['Quando','Elegíveis','Com atividade','Taxa'],d.retention.map(x=>[x.k?'D+'+x.k:'Mesmo dia',x.eligible,x.returned,pct(x.returned,x.eligible)]))),
   grid(panel('Níveis das contas','Distribuição atual · mediana '+number(s.medianLevel),bars(Object.entries(d.levels).map(([x,n])=>['Nível '+x,n]),true)),
     panel('Sequência de check-in','Sequências ativas até hoje ou ontem',bars(rowsOf(d.streaks),true))),
   panel('Alcance de cada atividade','Uma mesma conta pode estar em várias linhas.',table(['Atividade','Contas','Dos ativos'],modes.map(([k,v])=>[k,v,pct(v,d.active)]))),
   note(tipActivity+' '+tipHistory));
 if(tab==='cards'){
   const rarities=groups(c,1).map(v=>[v[0],v[2]]).sort((a,b)=>b[1]-a[1]),removed=c.removed.reduce((v,r)=>v+r[3],0);
   return h(F,null,tiles(change('issued','cards'),snapshot('Com dono',c.owned,c.holders+' colecionadores','users'),snapshot('Removidas',removed,'arquivo histórico','cards'),snapshot('No álbum',c.album,'colagens mantidas','content')),
    grid(chart('issued'),panel('Raridades','Cartas com dono · agora',donut(rarities,'cartas'))),
    h('div',{className:'ao-three'},panel('Modelos','Cartas com dono',bars(rowsOf(c.frames),true)),panel('Biomas das cartas','Cartas com dono',bars(rowsOf(c.biomes),true)),panel('Coleção','Posição atual',
      stats(['Emissões registradas',number(c.minted)],['Sem dono',number(c.instances-c.owned)],['Em destaque',number(c.showcase)],['Para troca',number(c.forTrade)],['Float médio',number(c.float,4)],['Espécies com dono',number(c.unique)+' / '+c.species.length]))),
    h(CardTable,{cards:c}),
    panel('Catálogo de espécies','Inventário atual, cobertura por jogador e presença no álbum.',
      table(['Espécie','Nome científico','Família','Conservação','Cópias','Donos','Colagens','Fotos'],c.species.map(x=>[x.name,x.scientific,x.family,x.conservation,x.copies,x.owners,x.pasted,x.photos]),'Buscar por espécie, família ou estado de conservação',10,4)),
    note('A emissão vem das transações de criação. Cartas removidas podem corresponder a colagens. Somar as colagens novamente duplicaria parte do acervo.'))
 }
 if(tab==='coins'){
   const net=total('earned')-total('spent'),m=d.market;
   return h(F,null,tiles(change('earned','coins'),change('spent','coins'),['Fluxo líquido',(net>0?'+':'')+number(net),'Créditos menos débitos','pulse'],snapshot('Saldo total',s.wealth,'moedas do jogo','coins')),
    grid(chart('earned'),panel('Loja de pacotes','Pedidos registrados no período',stats(['Compradores únicos',number(d.buyers)],['Pedidos',number(total('orders'))],['Pacotes comprados',number(d.orders.units)],['Moedas pagas',number(d.orders.cost)],['Média por pedido',total('orders')?number(d.orders.cost/total('orders')):'—'],['Mediana das carteiras hoje',number(s.medianWallet)]))),
    grid(panel('Origem dos pacotes','Aberturas no período',donut(rowsOf(d.sources),'aberturas')),
     panel('Mercado','Vendas com registro de taxas',stats(['Anúncios ativos agora',number(s.listings)],['Vendas',number(m.sales)],['Valor bruto',number(m.volume)],['Taxas',number(m.fees)],['Fotógrafos',number(m.photo)],['Conservação',number(m.nature)],['Plataforma',number(m.company)]))),
    d.petals&&panel('Pétalas','Saldo atual e movimentos do período. A concessão inicial aparece na data de implantação.',
      stats(['Saldo em Pétalas',number(d.petals.balance)],['Recebidas',number(d.petals.earned)],['Usadas',number(d.petals.spent)],
        ['Jogadores que receberam',number(d.petals.earners)],['Jogadores que usaram',number(d.petals.buyers)])),
    panel('Movimentação de moedas','Débitos em valor absoluto. Transferências entre jogadores podem aparecer nos dois lados.',
     table(['Origem','Registros','Entradas','Saídas','Líquido'],d.ledger.map(x=>[name(x.source),x.n,x.credit,x.debit,x.credit-x.debit]),'Filtrar origem',12)),
    note('Todos os valores são moedas virtuais. As compras consideram os recibos disponíveis. Aberturas, compras e recompensas têm registros distintos.'))
 }
 if(tab==='play'){
   const g=d.games,Q=d.quiz,answers=sum(d.difficulty,'n');
   return h(F,null,tiles(change('quizzes','play'),['Acerto por resposta',pct(sum(d.difficulty,'correct'),answers),number(answers)+' respostas','check'],change('matches','play'),['Vitórias',pct(g.wins,total('matches')),number(g.wins)+' vitórias','pulse']),
    grid(chart('quizzes'),panel('Desafios de campo','Resultados de partidas concluídas',donut([['Vitórias',g.wins],['Derrotas',g.losses],['Empates',g.draws]],'partidas'))),
    grid(panel('Questões por dificuldade','Classificação atual das questões respondidas no período.',
      table(['Nível','Respostas','Acertos','Taxa','Tempo médio','Expiradas'],d.difficulty.map(r=>[name(r.name),r.n,r.correct,pct(r.correct,r.n),r.seconds==null?'—':number(r.seconds)+' s',r.expired]))),
      panel('Sessões de quiz','Iniciadas no período, com desfecho atual',stats(['Sessões',number(Q.started)],['Modo de prática',number(Q.practice)],['Concluídas',number(Q.completed)],['Conclusão',pct(Q.completed,Q.started)],['Duração média',Q.meanSeconds==null?'—':number(Q.meanSeconds)+' s'],['Questões ativas hoje',number(s.questions)]))),
    grid(panel('Missões e bônus','Resgates por tipo',bars(rowsOf(d.missions))),panel('Outras partidas','Atividade registrada no período',
      stats(['Desafios premiados',number(g.rewards)],['Ranqueadas e duelos de Caderno',number(total('duels'))],['Jogadores em ranqueadas',number(d.modes.ranked||0)],['Jogadores em Caderno',number(d.modes.notebook||0)]))),note(tipHistory))
 }
 if(tab==='nature')return h(F,null,tiles(change('expeditions','nature'),['Com carta',pct(sum(d.outings,'won'),total('expeditions')),number(sum(d.outings,'won'))+' expedições','cards'],change('finds','nature'),change('fielddays','date')),
   grid(chart('expeditions'),panel('Trilhas','Novas descobertas por rota',bars(rowsOf(d.trailFinds)))),
   panel('Expedições por rota','A data segue o diário de expedições.',table(['Rota','Jogadores','Concluídas','Com carta','Taxa'],d.outings.map(r=>[name(r.trail),r.players,r.n,r.won,pct(r.won,r.n)]))),
   panel('Ciclos da Natureza','Até 80 pontos por participante no coletivo. Os Guardiões preservam o total pessoal. A projeção usa o ritmo médio após 6 horas.',
     table(cycleCols,cycleRows(d),'Buscar ciclo',6)),
   panel('Dias de Campo','Participação acumulada por edição. O mural coletivo só se aplica a edições com meta.',
     table(['Edição','Abertura','Entradas','Três pistas','Mural','Meta'],d.events.map(x=>[eventName(x.code),stamp(x.opening),x.entered,x.completed,x.goal?x.points:null,x.goal||null]),'Buscar evento',8)))
 if(tab==='content')return h(F,null,tiles(change('feedback','content'),snapshot('Fotógrafos',s.photographers,s.photos+' fotos aprovadas','content'),snapshot('Notícias publicadas',s.news,'conteúdo','content'),change('achievements','check')),
   grid(chart('feedback'),queue()),grid(panel('Feedback recebido','Por categoria e situação atual',table(['Categoria','Situação','Mensagens'],d.feedback.map(x=>[name(x.category),name(x.status),x.n]))),
     panel('Operação','Apenas volumes, sem dados do jogador',stats(['Feedback já visto',number(q.seen)],['Solicitações de dados novas',number(q.requests)],['Ações administrativas no período',number(d.adminActions)],['Eventos de segurança no período',number(d.securityEvents)],['Insígnias concedidas até hoje',number(s.seals)]))),
   panel('Espécies em coleções','Espécies com mais cópias em inventários agora',bars(best)));
 if(tab==='pages')return pagesPanel(d,current,prior,chart);
}
function pagesPanel(d,current,prior,chart){
 const {shop,layout,pilot}=d.pages;
 const overlap=d.from<='2027-01-04'&&d.to>='2026-12-22';
 return h(F,null,
    tiles(['Exibições da oferta',shop.views,'Por oferta, conta e dia','pages'],['Alcance da oferta',shop.people,'Contas distintas','users'],['Compraram a oferta',shop.converted,'Contas alcançadas','pack'],['Conversão observada',pct(shop.converted,shop.people),'No mesmo período','chart']),
    grid(chart('offers'),panel('Preferência de mão','Por jogador · uso acumulado',donut([['Lista',layout.list],['Deck',layout.deck],['Uso igual',layout.tie]],'jogadores'))),
    note('Uma exibição conta uma vez por jogador, produto, versão e dia. A conversão considera compras da mesma oferta a partir desse dia. Não indica causalidade.'),
    grid(panel('Piloto de Trilhas','Contas distintas no período selecionado, limitado a 22/12/2026–04/01/2027.',
     overlap?bars([['Acessaram o Início',pilot.home],['Iniciaram uma trilha',pilot.started],['Registro de foto',pilot.photo],['Marca da capivara',pilot.capybara]]):empty('Selecione datas dentro do piloto.')),
     panel('Descobertas dos jogadores','Soma das descobertas individuais mantidas até agora.',
       bars([['Espécies descobertas',d.pages.species],['Fotos descobertas',d.pages.photos]]))),
    note('Estas medições são específicas de cada recurso. A atividade de jogo não mede visitantes únicos do site.'))
}
function reportText(d){
 const now=d.daily.filter(x=>x.day>=d.from),before=d.daily.filter(x=>x.day<d.from),s=d.snapshot,c=d.cards;
 const lines=['# Ema’ẽ · Relatório da administração','','Gerado em '+stamp(d.clock)+' (Brasília).',
 'Período de '+daysText(d.from,d.to)+'. Comparação de '+daysText(before[0].day,before.at(-1).day)+'.',
 d.today===d.to?'O dia de hoje ainda está em andamento. A comparação anterior inclui dias inteiros.':'',
 'Os dados de contas incluem administradores e contas de teste quando presentes na base.',tipActivity,tipHistory,
 'A posição atual independe das datas selecionadas. Um valor ausente não equivale a zero.'];
 const clean=x=>String(x??'—').replace(/[|<>\r\n]/g,' ');
 function section(title,head,rows){
   lines.push('','## '+title,'');
   if(!rows.length){lines.push('Sem registros.');return}
   lines.push('| '+head.join(' | ')+' |','| '+head.map(()=> '---').join(' | ')+' |',
      ...rows.map(r=>'| '+r.map(clean).join(' | ')+' |'))
 }
 section('Atividade',['Métrica','Período','Anterior'],[['Contas distintas com ação',d.active,d.previousActive],
   ...Object.keys(labels).filter(k=>k in now[0]&&k!=='active').map(k=>[labels[k],sum(now,k),sum(before,k)])]);
 section('Contas e coleção',['Indicador','Valor'],[
   ['Total de contas agora',s.users],['Ativos no dia final',now.at(-1).active],['Ativos em 7 dias',d.week],['Ativos em 30 dias',d.month],
   ['Contas com check-in no período',d.checkers],['Contas ativas em dois dias ou mais',d.repeaters],
   ['Cartas emitidas até hoje',c.minted],['Em inventários',c.owned],['Sem dono',c.instances-c.owned],['Removidas',c.removed.reduce((a,v)=>a+v[3],0)],
   ['Colagens mantidas',c.album],['Saldo atual de moedas',s.wealth],['Mediana de saldo',s.medianWallet],
   ['Pacotes comprados por recibo',d.orders.units],['Compradores distintos',d.buyers],['Custo dos pedidos',d.orders.cost],
   ['Vendas no mercado',d.market.sales],['Volume em moedas',d.market.volume],['Vitórias em desafios',d.games.wins],['Derrotas',d.games.losses],
   ['Fotógrafos',s.photographers],['Fotos aprovadas',s.photos],['Notícias publicadas',s.news]]);
 section('Retorno exato de novos cadastros em dias já encerrados',['Dia','Elegíveis','Com ação','Taxa'],d.retention.map(r=>['D+'+r.k,r.eligible,r.returned,pct(r.returned,r.eligible)]));
 section('Contas por nível agora',['Nível','Contas'],Object.entries(d.levels));
 section('Participação',['Atividade','Jogadores'],rowsOf(d.modes));
 section('Cartas por raridade',['Raridade','Total','Com dono','Sem dono','Removidas'],groups(c,1));
 section('Modelos nos inventários',['Modelo','Cópias'],rowsOf(c.frames));
 section('Espécies agora',['Espécie','Cópias com dono','Donos','Colagens','Fotos'],c.species.map(r=>[r.name,r.copies,r.owners,r.pasted,r.photos]));
 section('Economia em moedas do jogo',['Origem','Registros','Créditos','Débitos'],d.ledger.map(x=>[name(x.source),x.n,x.credit,x.debit]));
 if(d.petals)section('Pétalas',['Saldo atual','Recebidas','Usadas','Receberam','Usaram'],[[d.petals.balance,d.petals.earned,d.petals.spent,d.petals.earners,d.petals.buyers]]);
 section('Pacotes por origem',['Origem','Aberturas'],rowsOf(d.sources));
 section('Missões e bônus',['Tipo','Resgates'],rowsOf(d.missions));
 section('Respostas por dificuldade atual',['Nível','Respostas','Certas','Expiradas','Segundos em média'],d.difficulty.map(x=>[name(x.name),x.n,x.correct,x.expired,x.seconds]));
 section('Expedições',['Rota','Expedições','Com carta'],d.outings.map(x=>[name(x.trail),x.n,x.won]));
 section('Ciclos completos até a consulta',cycleCols,cycleRows(d));
 section('Dias de Campo até a consulta',['Edição','Data','Entradas','Concluíram'],d.events.map(x=>[eventName(x.code),x.edition,x.entered,x.completed]));
 section('Fila atual',['Assunto','Quantidade'],[['Feedback novo',d.queue.feedback],['Feedback visto',d.queue.seen],['Fotos enviadas',d.queue.incoming],['Credenciamentos',d.queue.partners],['Fotos pendentes',d.queue.review],['Pedidos de dados',d.queue.requests]]);
 if(d.pages)section('Uso da plataforma',['Indicador','Contagem'],[['Exibições da oferta',d.pages.shop.views],['Viram a oferta',d.pages.shop.people],['Compraram a oferta vista',d.pages.shop.converted],['Preferem lista',d.pages.layout.list],['Preferem deck',d.pages.layout.deck],['Trilhas iniciadas · contas do piloto',d.pages.pilot.started],['Foto · contas do piloto',d.pages.pilot.photo]]);
 if(d.pages?.screens)section('Aberturas de telas desde '+date(d.pages.since,true),['Tela','Aberturas'],rowsOf(d.pages.screens));
 const keys=Object.keys(labels).filter(k=>k in now[0]);
 section('Evolução diária',['Dia',...keys.map(k=>labels[k])],now.map(r=>[r.day,...keys.map(k=>r[k])]));
 return lines.join('\n')+'\n'
}
function download(d,type){
 const fields=Object.keys(labels).filter(k=>k in d.daily[0]);
 const file=type==='md'?reportText(d):type==='json'?JSON.stringify(d,null,2):
   '\ufeff'+[['Data',...fields.map(k=>labels[k])],...d.daily.filter(r=>r.day>=d.from).map(r=>[r.day,...fields.map(k=>Number(r[k]))])].map(x=>x.join(';')).join('\r\n');
 const anchor=document.createElement('a');
 const url=URL.createObjectURL(new Blob([file],{type:({csv:'text/csv',md:'text/markdown',json:'application/json'})[type]+';charset=utf-8'}));
 anchor.href=url;anchor.download='Emae-Admin-'+d.from+'_'+d.to+'.'+type;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function Dialog({close,title,children}){
 const ref=useRef();
 useEffect(()=>{const el=ref.current;el.showModal();return ()=>el.close()},[]);
 return h('dialog',{ref,className:'ao-dialog','aria-label':title,onCancel:e=>{e.preventDefault();close()},
   onClick:e=>{if(e.target===ref.current){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}},
   h('div',{className:'ao-heading'},h('h3',null,title),btn(icon('close'),close,{'aria-label':'Fechar',className:'ao-control'})),children)
}
function Export({d,close}){
 return h(Dialog,{close,title:'Exportar relatório'},note(daysText(d.from,d.to)+' · Brasília'),
   ...[['md','Relatório para análise','Texto e tabelas para ler ou enviar à IA.'],['csv','Planilha diária','Uma linha por dia do período selecionado.'],['json','Dados agregados','Inclui o período anterior e a posição atual.']].map(([type,label,desc])=>
     btn(h(F,null,h('b',null,type.toUpperCase()),h('span',null,h('strong',null,label),h('small',null,desc)),icon('down')),()=>{download(d,type);close()},{className:'ao-file',key:type})),
   note('Os arquivos não incluem nomes de jogadores, contatos ou mensagens. Guarde o relatório em local privado.'))
}
function Filters({d,apply,close}){
 const [a,one]=useState(d.from),[b,two]=useState(d.to);
 const ok=a&&b&&a<=b&&a>='2026-06-01'&&b<=d.today&&offset(a,89)>=b;
 return h(Dialog,{close,title:'Escolher período'},h('div',{className:'ao-inputs'},h('label',null,'De',h('input',{value:a,type:'date',min:'2026-06-01',max:d.today,onChange:e=>one(e.target.value)})),
   h('label',null,'Até',h('input',{type:'date',value:b,max:d.today,min:'2026-06-01',onChange:e=>two(e.target.value)}))),
   note(ok?'O comparativo usa os '+(Math.round((Date.parse(b)-Date.parse(a))/86400000)+1)+' dias imediatamente anteriores.':'Escolha até 90 dias consecutivos, sem incluir datas futuras.'),
   btn('Aplicar período',()=>{apply(a,b);close()},{className:'ao-control ao-primary',disabled:!ok}))
}
function Glossary({close}){
 return h(Dialog,{title:'Leitura dos indicadores',close},
  ...[['Ativos',tipActivity],['Períodos','Dias de Brasília, inclusive as duas datas. Hoje é parcial. O comparativo usa a mesma quantidade de dias anteriores completos. Os cartões marcados “agora” mostram a posição atual.'],
    ['Retenção','D+7 mede quantas contas criadas no intervalo tiveram atividade exatamente sete dias depois. Só entram cadastros com esse dia completo até o fim da seleção. Traço indica falta de base.'],
    ['Contas e testes','Contas administrativas e de teste existentes no banco entram nos totais. Os acessos à administração ficam fora das ações de jogo.'],
    ['Cartas', 'As emissões vêm das transações de criação. Inventário, cartas sem dono e arquivo de removidas mostram a situação atual. A distribuição preserva o arquivo de removidas.'],
    ['Histórico',tipHistory],['Privacidade','Os indicadores são agregados. A busca individual continua na área de atendimento. Relatórios só são gerados quando você escolhe exportar.']].map(([k,v])=>h('div',{key:k,className:'ao-explain'},h('strong',null,k),note(v))))
}
function AccountsDesk(props){
 const [view,set]=useState(null);
 useEffect(()=>{
   let alive=true;
   import('./contas-admin.js?v=1').then(m=>{if(alive)set(()=>m.default)}).catch(()=>{if(alive)set(false)});
   return ()=>{alive=false};
 },[]);
 return view?h(view,props):h('p',{role:'status'},view===false?'Não foi possível abrir as contas. Recarregue a página.':'Abrindo as contas…');
}
export default function Dashboard({client,Tools,deny}){
 const [tab,choose]=useState('overview'),[modal,open]=useState(null),[tool,select]=useState(null);
 const [request,load]=useState({preset:14}),[d,set]=useState(null),[busy,wait]=useState(true),[error,fail]=useState(false);
 const [menu,drop]=useState(false),anchor=useRef(null);
 useEffect(()=>{
   const ctrl=new AbortController();let live=true;const timeout=setTimeout(()=>ctrl.abort(),20000);
   wait(true);fail(false);
   (async()=>{
     try{
       const args={p_from:request.from||null,p_to:request.to||null};
       let q=client.rpc('app_admin_dashboard',args);
       if(q.abortSignal)q=q.abortSignal(ctrl.signal);
       const {data,error}=await q;
       if(!live)return;
       if(error?.code==='42501'||error?.code==='PGRST301'){set(null);deny();return}
       if(error||data?.version!==1||!Array.isArray(data.daily)||!data.cards||!data.snapshot)throw Error();
       if(data.pages?.daily){const byDay=new Map(data.pages.daily);data.daily=data.daily.map(r=>({...r,offers:byDay.get(r.day)??0}))}
       set(data)
     }catch{if(live){set(null);fail(true)}}finally{clearTimeout(timeout);if(live)wait(false)}
   })();
   return ()=>{live=false;clearTimeout(timeout);ctrl.abort()}
 },[request]);
 function go(next,target=null){
   choose(next);drop(false);select(target);
   if(!target)requestAnimationFrame(()=>{anchor.current?.scrollIntoView({block:'start'});anchor.current?.focus({preventScroll:true})});
 }
 const apply=(from,to,preset=0)=>load({from,to,preset});
 const close=()=>open(null);
 const refresh=()=>load({...request});
 const nav=h('nav',{className:'ao-nav'+(menu?' expanded':''),'aria-label':'Seções do painel'},
   ...Object.entries(tabs).filter(([k])=>k!=='pages'||d?.pages).map(([k,title])=>btn(h(F,null,icon(k),h('span',null,title)),()=>go(k),{key:k,'data-section':k,'aria-current':k===tab?'page':undefined})));
 const title=h('div',{className:'ao-title'},h('div',{className:'ao-brand'},h('div',{className:'ao-emblem'},icon('pulse',26)),
    h('div',null,h('div',{className:'ao-kicker'},icon('lock',12),'Administração'),h('h2',null,'Painel de gestão'))),
   tab!=='finance'&&h('div',{className:'ao-controls'},btn(icon('help'),()=>open('help'),{className:'ao-control',title:'Entender indicadores','aria-label':'Entender indicadores'}),
      btn(icon('reload'),refresh,{className:'ao-control',disabled:busy,title:'Atualizar dados','aria-label':'Atualizar dados'}),
      btn(h(F,null,icon('down',17),h('span',null,'Exportar')),()=>open('export'),{className:'ao-control ao-primary','aria-label':'Exportar relatório',disabled:!d||busy})));
 const toolbar=tab!=='finance'&&tab!=='ops'&&d&&h('div',{className:'ao-filter'},h('div',{className:'ao-presets'},...[1,7,14,30,90].map(n=>btn(n===1?'Hoje':n+'d',()=>apply(offset(d.today,1-n),d.today,n),{key:n,disabled:busy,'aria-pressed':request.preset===n}))),
    btn(h(F,null,icon('date',16),date(d.from)+' – '+date(d.to,true)),()=>open('filter'),{className:'ao-control ao-range','aria-label':'Intervalo personalizado','aria-pressed':!request.preset,disabled:busy}));
 const chooseSection=btn(h(F,null,icon(tab),tabs[tab],icon('right',17)),()=>drop(!menu),{className:'ao-select','aria-expanded':menu});
 const message=error?h('div',{className:'ao-state',role:'alert'},'A consulta não foi concluída.',btn('Tentar novamente',refresh,{className:'ao-control'})):
   busy&&h('div',{className:'ao-state',role:'status'},h('span',{className:'ao-loader'}),'Consultando indicadores…');
 return h('section',{className:'ao-shell',ref:anchor,tabIndex:-1,'aria-label':'Painel de gestão'},title,
   h('div',{className:'ao-frame'},h('aside',null,chooseSection,nav),h('div',{className:'ao-work'},
    h('div',{className:'ao-toolbar'},h('div',null,h('h2',null,tabs[tab]),tab!=='finance'&&d&&h('small',null,'Atualizado em '+stamp(d.clock)+' · Brasília')),toolbar),
    tab==='finance'?h(AccountsDesk,{client,deny}):tab==='ops'?h(Ops,{Tools,section:tool,select}):h(F,null,message,!busy&&d&&h(F,null,
     h('div',{className:'ao-compare'},h('span',null,'Comparado a '+daysText(d.daily[0].day,d.daily[d.daily.length/2-1].day)),d.to===d.today&&h('span',null,'Hoje em andamento')),
     h(Page,{d,tab,go,key:tab+d.from+d.to}))))),
    modal==='help'&&h(Glossary,{close}),modal==='export'&&d&&h(Export,{d,close}),modal==='filter'&&d&&h(Filters,{d,apply,close}))
}
