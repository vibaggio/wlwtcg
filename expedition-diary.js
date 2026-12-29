/* Read-only expedition diary. The RPC determines ownership and masks unrevealed results. */
const diaryPageSize=20;
function normalizeExpeditionHistory(data){
 if(!data||!Number.isSafeInteger(data.total)||data.total<0||!Array.isArray(data.items)||data.items.length>diaryPageSize)throw Error("Invalid history");
 const stats=data.stats;
 if(!stats||!["outings","registered","biomes"].every(k=>Number.isSafeInteger(stats[k])&&stats[k]>=0)||stats.registered>stats.outings||stats.biomes>stats.outings||data.total>stats.outings||data.items.length>data.total)throw Error("Invalid history stats");
 const safe=(v,allowed)=>allowed.includes(v)?v:null;
 const items=data.items.map(r=>{
  if(!r||typeof r.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(r.day)||typeof r.registered!=="boolean"||typeof r.trail!=="string")throw Error("Invalid history entry");
  const date=new Date(r.day+'T00:00:00Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==r.day)throw Error("Invalid history date");
  return {day:r.day,trail:r.trail,biome:typeof r.biome==="string"?r.biome:null,registered:r.registered,species:r.registered&&typeof r.species==="string"?r.species:null,gear:safe(r.gear,["basic","tripod","monopod","binoculars"]),strategy:safe(r.strategy,["wait","observe","approach"]),event:safe(r.event,["rain","fog"]),decision:safe(r.decision,["wait","detour"]),source:safe(r.source,["timed","legacy"])};
 });
 return {total:data.total,stats:{outings:stats.outings,registered:stats.registered,biomes:stats.biomes},items};
}

// A rota do Alfa conserva somente a seleção dos controles em memória.
// Não salvar linhas, fotos ou nomes no histórico do navegador.
const diaryControls=new WeakMap();
function ExpeditionDiary(props){
 return props.userId?React.createElement(DiaryReader,{...props,key:props.userId}):null;
}
function DiaryReader({userId,lang,revision,defaultOpen=false,onAlbums}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const memo=window.EmaeMobile?.useNavigation?.()?.memo;
 const saved=onAlbums&&memo&&diaryControls.get(memo);
 const initial=saved?.owner===userId?saved:{};
 const [open,setOpen]=React.useState(initial.open??defaultOpen);
 const [trail,setTrail]=React.useState(initial.trail||""),[outcome,setOutcome]=React.useState(initial.outcome||"");
 const [page,setPage]=React.useState(initial.page||0),[expanded,setExpanded]=React.useState(!!initial.expanded);
 const [attempt,retry]=React.useReducer(n=>n+1,0),[state,setState]=React.useState(null);
 const [memory,setMemory]=React.useState(null);
 React.useEffect(()=>{
  if(!open||memory)return;
  let live=true;
  import("./emae/memoria-ra04.js?v=1").then(module=>{
   if(live)setMemory(module);
  }).catch(()=>{}); // O histórico e os filtros funcionam sem a ilustração.
  return()=>{live=false};
 },[open,memory]);
 const filters=React.useRef(null),list=React.useRef(null),pendingFocus=React.useRef(false);
 const [showFilters,setShowFilters]=React.useState(!!initial.filters);
 const key=JSON.stringify([trail,outcome,page,attempt,revision]);
 const result=state?.key===key?state:null,data=result?.data;
 const filtered=!!(trail||outcome),preview=!filtered&&!page&&!expanded;
 const label=(table,id)=>Object.hasOwn(table,id)?table[id][en?1:0]:t("Não registrado","Not recorded");
 const date=day=>en?day:day.split("-").reverse().join("/");
 const serial=React.useRef(0);
 React.useEffect(()=>{
  if(!open)return;
  let live=true;
  setState(null);
  Promise.resolve().then(()=>db.rpc("app_expedition_history",{
   p_offset:page*diaryPageSize,p_limit:diaryPageSize,p_trail:trail||null,p_outcome:outcome||null
  })).then(r=>{
   if(!live)return;
   if(r.error)throw r.error;
   const data=normalizeExpeditionHistory(r.data);
   // Chaves descartáveis de renderização. Mesmo linhas idênticas ganham
   // novas instâncias a cada resposta, sem tentar reconhecer a mesma saída.
   const rows=data.items.map(item=>({item,token:++serial.current}));
   setState({key,data,rows});
  }).catch(()=>{if(live)setState({key,error:true})});
  return()=>{live=false};
 },[open,key]);
 function point(el){
  el?.focus({preventScroll:true});
  el?.scrollIntoView({block:"start",behavior:"instant"});
 }
 React.useLayoutEffect(()=>{
  if(!pendingFocus.current||!result)return;
  pendingFocus.current=false;
  point(list.current?.querySelector("summary")||list.current);
 },[result]);
 function refresh(){pendingFocus.current=true;setPage(0);retry()}
 function turn(delta){pendingFocus.current=true;setPage(p=>p+delta)}
 function returnFilters(){
  setShowFilters(true);
  point(filters.current?.querySelector("summary"));
 }
 function albums(){
  if(memo)diaryControls.set(memo,{owner:userId,open,trail,outcome,page,expanded,filters:showFilters});
  onAlbums();
 }
 const icons={
  book:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  album:"M4 3h16v18H4zM8 3v18m4-13h5m-5 4h3",
  steps:"M8 20h8a4 4 0 0 0 0-8H8a4 4 0 0 1 0-8h6m-2-2 3 2-3 2M8 20a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  camera:"M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  leaf:"M5 19Q1 3 21 3q0 20-16 16ZM2 22 16 8m-6 6v-4m0 4h4",
  arrow:"M4 12h16m-6-6 6 6-6 6",down:"m6 9 6 6 6-6",
  filter:"M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0"
 };
 const icon=name=>h("svg",{viewBox:"0 0 24 24",width:22,height:22,fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:icons[name]}));
 const stat=(symbol,value,one,many)=>h("div",null,icon(symbol),h("strong",null,value),h("small",null,value===1?one:many));
 function adjacent(button,direction){
  const row=button.closest("li"),target=row[direction]?.querySelector(".ea-entry");
  if(!target)return;
  row.querySelector(".ea-entry").open=false;
  target.open=true;
  point(target.querySelector("summary"));
 }
 function record({item:r,token}){
  const Stamp=memory?.Landscape;
  const known=Object.hasOwn(FIELD_TRAILS,r.trail);
  const route=known?label(FIELD_TRAILS,r.trail):t("Trilha não registrada","Trail not recorded");
  const biome=Object.values(habitatRouteBiomes).includes(r.biome)?r.biome:null;
  const place=[route,biome].filter(Boolean).join(" · ");
  const title=r.registered?r.species?.trim()||t("Foto confirmada","Photo confirmed"):t("Sem foto confirmada","No confirmed photo");
  const weather=r.source==="timed"?r.event:null;
  const gear=r.gear&&label(expeditionGear,r.gear);
  const strategy=r.strategy&&label(fieldStrategies,r.strategy);
  const conditions=weather&&[
   weather==="rain"?t("Chuva","Rain"):t("Neblina","Fog"),
   r.decision&&(r.decision==="wait"?t("Esperou","Waited"):t("Mudou de ponto","Changed viewpoint"))
  ].filter(Boolean).join(" · ");
  const discovery=r.registered&&!!r.species?.trim();
  return h("li",{key:token},
   h("details",{className:"ea-entry"},
    h("summary",null,
     h("span",{className:"ea-outcome","data-photo":r.registered},Stamp&&h(Stamp,{stamp:true,trail:known?r.trail:null}),icon(r.registered?"camera":"steps")),
     h("span",{className:"ed-caption"},
      h("span",{className:"ed-date"},h("time",{dateTime:r.day},date(r.day)),gear&&" · "+gear),
      h("strong",null,title),h("small",null,place)),
     icon("down")),
    h("div",{className:"ea-notes"},
     discovery&&h("strong",{className:"ed-confirmed"},t("Foto confirmada","Photo confirmed")),
     strategy&&h("p",null,strategy),
     conditions&&h("p",null,conditions),
     (r.source==="legacy"||!known)&&h("small",null,t("Registro antigo com poucos detalhes.","Limited details for this older record.")),
     memory&&h(memory.FieldMemory,{en,title,place,day:r.day,date:date(r.day),
      preparation:[gear,strategy].filter(Boolean).join(" · "),conditions,trail:known?r.trail:null,discovery}),
     typeof FieldHistoryObservation==="function"&&h(FieldHistoryObservation,{trail:known?r.trail:null,event:weather,decision:weather?r.decision:null,registered:r.registered,lang}),
     !r.registered&&h("p",{className:"ea-hint"},h("strong",null,t("Em Trilhas","In Trilhas"))," · ",
      t("Na saída livre, use Esconder perto de uma pista. Espere três segundos e toque em Vasculhar.",
        "On a free outing, use Esconder near a track. Wait three seconds and tap Vasculhar.")),
     h("div",{className:"ed-browse"},
      h("button",{type:"button",onClick:e=>adjacent(e.currentTarget,"previousElementSibling")},t("Saída anterior","Previous outing")),
      h("button",{type:"button",onClick:e=>adjacent(e.currentTarget,"nextElementSibling")},t("Próxima saída","Next outing"))),
     h("button",{type:"button",className:"ed-fold",onClick:e=>{
      const details=e.currentTarget.closest("details");
      details.open=false;point(details.querySelector("summary"));
     }},t("Recolher saída","Collapse outing")))));
 }
 return h("section",{className:"expedition-diary ed-reader"},
  h("div",{className:"ea-diary-actions"},
   h("button",{type:"button",className:"diary-toggle","aria-expanded":open,onClick:()=>{
    pendingFocus.current=false;setOpen(!open);if(!open)retry();
   }},icon("book"),open?t("Minhas saídas","My outings"):t("Abrir saídas","Open outings"),icon("down")),
   onAlbums&&h("button",{type:"button",onClick:albums},icon("album"),t("Meus álbuns","My albums"),icon("arrow"))),
  open&&h("div",{className:"diary-content"},
   data&&data.stats.outings>0&&h("div",{className:"diary-stats","aria-label":t("Totais do diário","Diary totals"),role:"group"},
    stat("steps",data.stats.outings,t("Saída","Outing"),t("Saídas","Outings")),
    stat("camera",data.stats.registered,t("Foto","Photo"),t("Fotos","Photos")),
    stat("leaf",data.stats.biomes,t("Bioma","Biome"),t("Biomas","Biomes"))),
   (filtered||page>0||!result||data?.stats.outings>0)&&h("details",{className:"ea-filters",ref:filters,open:showFilters,
    onToggle:e=>setShowFilters(e.currentTarget.open)},
    h("summary",null,icon("filter"),filtered?t("Filtros ativos","Filters applied"):t("Filtrar saídas","Filter outings"),icon("down")),
    h("div",{className:"diary-filters"},
     h("label",null,t("Trilha","Trail"),h("select",{value:trail,onChange:e=>{setTrail(e.target.value);setPage(0)}},
      h("option",{value:""},t("Todas as trilhas","All trails")),...Object.keys(FIELD_TRAILS).map(id=>h("option",{key:id,value:id},label(FIELD_TRAILS,id)+" · "+(habitatRouteBiomes[id]||""))))),
     h("label",null,t("Resultado","Outcome"),h("select",{value:outcome,onChange:e=>{setOutcome(e.target.value);setPage(0)}},
      h("option",{value:""},t("Todos","All")),h("option",{value:"registered"},t("Com foto","With photo")),h("option",{value:"missed"},t("Sem foto","No photo")))))),
   h("div",{className:"ed-results",ref:list,tabIndex:-1},
    !result?h("p",{role:"status"},t("Consultando seu histórico…","Checking your history…")):result.error?
     h("div",{role:"status"},h("p",null,t("Diário indisponível no momento.","Diary unavailable right now.")),
      h("button",{type:"button",onClick:()=>{pendingFocus.current=true;retry()}},t("Tentar novamente","Retry"))):
     h(React.Fragment,null,
      filtered&&h("p",{role:"status"},t("Saídas encontradas","Matching outings")+" · "+data.total),
      !filtered&&data.items.length>0&&memory&&h("small",{className:"ed-tip"},t("Abra uma saída para ver a lembrança.","Open an outing to preview a memory.")),
      data.items.length?h("ul",{className:"diary-records"},result.rows.slice(0,preview?3:diaryPageSize).map(record)):
       h("p",{role:"status"},page?t("Não há saídas nesta página.","No outings on this page."):filtered?t("Nenhuma saída com esses filtros.","No outings match these filters."):t("Nenhuma saída antiga por aqui. As fotos de Trilhas ficam disponíveis até o fim da partida.","No past outings here. Photos in Trilhas are available until you leave the game.")),
      h("div",{className:"ea-diary-footer"},
       !page&&!filtered&&data.items.length>3&&h("button",{type:"button","aria-expanded":expanded,onClick:()=>{
        setExpanded(!expanded);
        if(!expanded)requestAnimationFrame(()=>point(list.current?.querySelector("li:nth-child(4) summary")));
       }},expanded?t("Mostrar menos","Show less"):t("Ver mais saídas","Show more outings")),
       (page>0||data.total>diaryPageSize)&&(!preview||data.items.length<=3)&&h("div",{className:"diary-pagination"},
        h("button",{type:"button",disabled:page===0,onClick:()=>turn(-1)},t("Anterior","Previous")),
        h("span",{role:"status"},t("Página ","Page ")+(page+1)),
        h("button",{type:"button",disabled:(page+1)*diaryPageSize>=data.total||(page+1)*diaryPageSize>10000,onClick:()=>turn(1)},t("Próxima","Next"))),
       (data.stats.outings>0||filtered||page>0)&&h("button",{type:"button",className:"ed-return",onClick:returnFilters},t("Voltar aos filtros","Back to filters")),
       h("button",{type:"button",onClick:refresh},t("Atualizar","Refresh")))))));
}
