/* Read-only expedition diary. The RPC determines ownership and masks unrevealed results. */
const diaryPageSize=20;
function normalizeExpeditionHistory(data){
 if(!data||!Number.isSafeInteger(data.total)||data.total<0||!Array.isArray(data.items)||data.items.length>diaryPageSize)throw Error("Invalid history");
 const stats=data.stats;
 if(!stats||!["outings","registered","biomes"].every(k=>Number.isSafeInteger(stats[k])&&stats[k]>=0)||stats.registered>stats.outings||stats.biomes>stats.outings||data.total>stats.outings||data.items.length>data.total)throw Error("Invalid history stats");
 const safe=(v,allowed)=>allowed.includes(v)?v:null;
 const items=data.items.map(r=>{
  if(!r||typeof r.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(r.day)||typeof r.registered!=="boolean"||typeof r.trail!=="string")throw Error("Invalid history entry");
  return {day:r.day,trail:r.trail,biome:typeof r.biome==="string"?r.biome:null,registered:r.registered,species:r.registered&&typeof r.species==="string"?r.species:null,gear:safe(r.gear,["basic","tripod","monopod","binoculars"]),strategy:safe(r.strategy,["wait","observe","approach"]),event:safe(r.event,["rain","fog"]),decision:safe(r.decision,["wait","detour"]),source:safe(r.source,["timed","legacy"])};
 });
 return {total:data.total,stats:{outings:stats.outings,registered:stats.registered,biomes:stats.biomes},items};
}
function ExpeditionDiary({userId,lang,revision,defaultOpen=false,onAlbums}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [open,setOpen]=React.useState(defaultOpen),[trail,setTrail]=React.useState(""),[outcome,setOutcome]=React.useState(""),[page,setPage]=React.useState(0),[attempt,retry]=React.useReducer(n=>n+1,0),[state,setState]=React.useState(null);
 const [expanded,setExpanded]=React.useState(false);
 const key=JSON.stringify([userId,trail,outcome,page,attempt,revision]);
 React.useEffect(()=>{let live=true;if(!open||!userId)return;
 setState(null);
 Promise.resolve().then(()=>db.rpc("app_expedition_history",{p_offset:page*diaryPageSize,p_limit:diaryPageSize,p_trail:trail||null,p_outcome:outcome||null})).then(r=>{if(r.error)throw r.error;const data=normalizeExpeditionHistory(r.data);if(live)setState({key,data});}).catch(()=>{if(live)setState({key,error:true});});
 return()=>{live=false};
 },[open,key]);
 const result=state?.key===key?state:null,data=result?.data;
 const label=(table,id)=>Object.hasOwn(table,id)?table[id][en?1:0]:t("Não registrado","Not recorded");
 const date=day=>en?day:day.split("-").reverse().join("/");
 if(!userId)return null;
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
 const filtered=!!(trail||outcome),preview=!filtered&&!page&&!expanded;
 const stat=(symbol,value,one,many)=>h("div",null,icon(symbol),h("strong",null,value),h("small",null,value===1?one:many));
 function record(r,i){
  const notes=[r.gear&&label(expeditionGear,r.gear),r.strategy&&label(fieldStrategies,r.strategy),
   r.source==="timed"&&r.event&&(r.event==="rain"?t("Chuva","Rain"):t("Neblina","Fog")),
   r.source==="timed"&&r.event&&r.decision&&(r.decision==="wait"?t("Esperou","Waited"):t("Mudou de ponto","Changed viewpoint"))].filter(Boolean);
  return h("li",{key:r.day+"/"+r.trail+"/"+i},
   h("details",{className:"ea-entry"},
    h("summary",null,
     h("span",{className:"ea-outcome","data-photo":r.registered},icon(r.registered?"camera":"steps")),
     h("span",null,h("strong",null,r.registered?r.species||t("Foto registrada","Photo taken"):t("Sem foto","No photo")),
      h("small",null,[label(FIELD_TRAILS,r.trail),r.biome].filter(Boolean).join(" · "))),
     h("time",{dateTime:r.day},date(r.day)),icon("down")),
    h("div",{className:"ea-notes"},
     notes.length>0&&h("small",null,notes.join(" · ")),
     (r.source==="legacy"||!Object.hasOwn(FIELD_TRAILS,r.trail))&&h("small",null,t("Registro antigo com poucos detalhes.","Limited details for this older record.")),
     typeof FieldHistoryObservation==="function"&&h(FieldHistoryObservation,{trail:r.trail,event:r.source==="timed"?r.event:null,decision:r.source==="timed"?r.decision:null,registered:r.registered,lang}),
     !r.registered&&h("p",{className:"ea-hint"},h("strong",null,t("Em Trilhas","In Trilhas"))," · ",
      t("Na saída livre, use Esconder perto de uma pista. Espere três segundos e toque em Vasculhar.",
        "On a free outing, use Esconder near a track. Wait three seconds and tap Vasculhar.")))));
 }
 return h("section",{className:"expedition-diary"},
  h("div",{className:"ea-diary-actions"},
   h("button",{type:"button",className:"diary-toggle","aria-expanded":open,onClick:()=>{setOpen(!open);if(!open)retry()}},
    icon("book"),t("Diário de campo","Field diary"),icon("down")),
   onAlbums&&h("button",{type:"button",onClick:onAlbums},icon("album"),t("Meus álbuns","My albums"),icon("arrow"))),
  open&&h("div",{className:"diary-content"},
   data&&data.stats.outings>0&&h("div",{className:"diary-stats","aria-label":t("Totais do diário","Diary totals"),role:"group"},
    stat("steps",data.stats.outings,t("Saída","Outing"),t("Saídas","Outings")),
    stat("camera",data.stats.registered,t("Foto","Photo"),t("Fotos","Photos")),
    stat("leaf",data.stats.biomes,t("Bioma","Biome"),t("Biomas","Biomes"))),
   (filtered||page>0||!result||data?.stats.outings>0)&&h("details",{className:"ea-filters"},
    h("summary",null,icon("filter"),filtered?t("Filtros ativos","Filters applied"):t("Filtrar saídas","Filter outings"),icon("down")),
    h("div",{className:"diary-filters"},
     h("label",null,t("Trilha","Trail"),h("select",{value:trail,onChange:e=>{setTrail(e.target.value);setPage(0)}},
      h("option",{value:""},t("Todas as trilhas","All trails")),...Object.keys(FIELD_TRAILS).map(id=>h("option",{key:id,value:id},label(FIELD_TRAILS,id)+" · "+(habitatRouteBiomes[id]||""))))),
     h("label",null,t("Resultado","Outcome"),h("select",{value:outcome,onChange:e=>{setOutcome(e.target.value);setPage(0)}},
      h("option",{value:""},t("Todos","All")),h("option",{value:"registered"},t("Com foto","With photo")),h("option",{value:"missed"},t("Sem foto","No photo")))))),
   !result?h("p",{role:"status"},t("Consultando seu histórico…","Checking your history…")):result.error?
    h("div",{role:"status"},h("p",null,t("Diário indisponível no momento.","Diary unavailable right now.")),h("button",{type:"button",onClick:retry},t("Tentar novamente","Retry"))):
    h(React.Fragment,null,
     data.items.length?h("ul",{className:"diary-records",key},data.items.slice(0,preview?3:diaryPageSize).map(record)):
      h("p",{role:"status"},filtered?t("Nenhuma saída com esses filtros.","No outings match these filters."):t("Nenhuma saída antiga por aqui. As fotos de Trilhas ficam disponíveis até o fim da partida.","No past outings here. Photos in Trilhas are available until you leave the game.")),
     h("div",{className:"ea-diary-footer"},
      !page&&!filtered&&data.items.length>3&&h("button",{type:"button","aria-expanded":expanded,onClick:()=>setExpanded(!expanded)},expanded?t("Mostrar menos","Show less"):t("Ver mais saídas","Show more outings")),
      (page>0||data.total>diaryPageSize)&&(!preview||data.items.length<=3)&&h("div",{className:"diary-pagination"},
       h("button",{type:"button",disabled:page===0,onClick:()=>setPage(p=>Math.max(0,p-1))},t("Anterior","Previous")),
       h("span",{role:"status"},t("Página ","Page ")+(page+1)),
       h("button",{type:"button",disabled:(page+1)*diaryPageSize>=data.total||(page+1)*diaryPageSize>10000,onClick:()=>setPage(p=>p+1)},t("Próxima","Next"))),
      h("button",{type:"button",onClick:()=>{setPage(0);retry()}},t("Atualizar","Refresh"))))));
}
