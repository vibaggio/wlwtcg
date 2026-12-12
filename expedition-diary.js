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
function ExpeditionDiary({userId,lang,revision,defaultOpen=false}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [open,setOpen]=React.useState(defaultOpen),[trail,setTrail]=React.useState(""),[outcome,setOutcome]=React.useState(""),[page,setPage]=React.useState(0),[attempt,retry]=React.useReducer(n=>n+1,0),[state,setState]=React.useState(null);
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
 return h("section",{className:"expedition-diary"},
 h("button",{type:"button",className:"ghost diary-toggle","aria-expanded":open,onClick:()=>{setOpen(!open);if(!open)retry()}},open?t("Fechar meu diário","Close my diary"):t("Meu diário de expedições","My expedition diary")),
 open&&h("div",{className:"diary-content"},
 h("h3",null,t("Meu diário de campo","My field diary")),
 h("p",{className:"small muted"},t("Histórico das suas saídas concluídas. Fotografias obtidas não equivalem a cartas depositadas no álbum.","Your completed outings. Photographs obtained are not the same as cards deposited in the album.")),
 data&&h("div",{className:"diary-stats"},...[[t("Expedições","Outings"),data.stats.outings],[t("Fotografias","Photographs"),data.stats.registered],[t("Biomas","Biomes"),data.stats.biomes]].map(([name,value])=>h("div",{key:name},h("strong",null,value),h("small",null,name)))),
 h("div",{className:"field-controls diary-filters"},
 h("label",null,t("Trilha / bioma","Trail / biome"),h("select",{value:trail,onChange:e=>{setTrail(e.target.value);setPage(0)}},h("option",{value:""},t("Todas as trilhas","All trails")),...Object.keys(FIELD_TRAILS).map(id=>h("option",{key:id,value:id},label(FIELD_TRAILS,id)+" · "+(habitatRouteBiomes[id]||""))))),
 h("label",null,t("Resultado","Outcome"),h("select",{value:outcome,onChange:e=>{setOutcome(e.target.value);setPage(0)}},h("option",{value:""},t("Todos","All")),h("option",{value:"registered"},t("Com fotografia","With photograph")),h("option",{value:"missed"},t("Sem fotografia","Without photograph"))))),
 !result?h("p",{role:"status"},t("Consultando seu histórico…","Checking your history…")):result.error?h("div",{role:"status"},h("p",null,t("Diário indisponível no momento. Sua expedição não foi afetada.","Diary unavailable right now. Your expedition was not affected.")),h("button",{type:"button",className:"ghost",onClick:retry},t("Tentar novamente","Retry"))):
 h(React.Fragment,null,
 data.items.length?h("ul",{className:"diary-records"},data.items.map((r,i)=>h("li",{key:r.day+"/"+r.trail+"/"+i},
 h("strong",null,label(FIELD_TRAILS,r.trail)),h("small",{className:"muted"},[r.biome,date(r.day)].filter(Boolean).join(" · ")),
 h("p",{className:r.registered?"diary-registered":""},r.registered?t("Registro fotográfico obtido","Photograph obtained")+(r.species?" · "+r.species:""):t("Sem registro fotográfico","No photograph obtained")),
 (r.gear||r.strategy)&&h("small",null,[r.gear&&label(expeditionGear,r.gear),r.strategy&&label(fieldStrategies,r.strategy)].filter(Boolean).join(" · ")),
 r.event&&h("small",null,[r.event==="rain"?t("Chuva","Rain"):t("Neblina","Fog"),r.decision==="wait"?t("Decidiu esperar","Chose to wait"):r.decision==="detour"?t("Mudou de ponto","Changed viewpoint"):null].filter(Boolean).join(" · ")),
 r.source==="legacy"&&h("small",{className:"muted"},t("Registro antigo · detalhes limitados","Legacy record · limited details")),
 typeof FieldHistoryObservation==="function"&&h(FieldHistoryObservation,{trail:r.trail,event:r.source==="timed"?r.event:null,decision:r.source==="timed"?r.decision:null,registered:r.registered,lang})))):h("p",null,t("Nenhuma saída neste filtro.","No outings match this filter.")),
 h("div",{className:"field-row diary-pagination"},h("button",{type:"button",className:"ghost",disabled:page===0,onClick:()=>setPage(p=>Math.max(0,p-1))},t("Anterior","Previous")),h("span",{role:"status"},t("Página ","Page ")+(page+1)),h("button",{type:"button",className:"ghost",disabled:(page+1)*diaryPageSize>=data.total||(page+1)*diaryPageSize>10000,onClick:()=>setPage(p=>p+1)},t("Próxima","Next"))),
 h("button",{type:"button",className:"ghost",onClick:()=>{setPage(0);retry()}},t("Atualizar diário","Refresh diary")))));
}
