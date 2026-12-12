/* Personal photographic history, independent of the album and expedition controls. */
const speciesDiaryPageSize=20;
function normalizeSpeciesFieldHistory(data){
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 if(!data||!integer(data.total)||!integer(data.unresolved)||!Array.isArray(data.items)||data.items.length>speciesDiaryPageSize||data.items.length>data.total)throw Error("Invalid species history");
 const ids=new Set();
 const items=data.items.map(r=>{
  if(!r||typeof r.species_id!=="string"||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r.species_id)||ids.has(r.species_id.toLowerCase())||typeof r.common_name!=="string"||!r.common_name.trim()||typeof r.scientific_name!=="string"||!integer(r.photographs)||r.photographs===0||!date(r.first_day)||!date(r.last_day)||r.first_day>r.last_day||typeof r.in_album!=="boolean"||!Array.isArray(r.biomes)||r.biomes.some(b=>!["Pantanal","Amazônia","Mata Atlântica","Cerrado","Caatinga","Pampa"].includes(b)))throw Error("Invalid species record");
  ids.add(r.species_id.toLowerCase());
  return {species_id:r.species_id,common_name:r.common_name,scientific_name:r.scientific_name,photographs:r.photographs,first_day:r.first_day,last_day:r.last_day,biomes:[...new Set(r.biomes)],in_album:r.in_album};
 });
 return {total:data.total,unresolved:data.unresolved,items};
}
function SpeciesFieldDiary({userId,lang,revision}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [open,setOpen]=React.useState(false),[page,setPage]=React.useState(0),[state,setState]=React.useState(null),[attempt,retry]=React.useReducer(n=>n+1,0);
 const key=JSON.stringify([userId,revision,page,attempt]);
 React.useEffect(()=>{let live=true;if(!open||!userId)return;
 setState(null);
 Promise.resolve().then(()=>db.rpc("app_species_field_history",{p_offset:page*speciesDiaryPageSize,p_limit:speciesDiaryPageSize})).then(r=>{if(r.error)throw r.error;const data=normalizeSpeciesFieldHistory(r.data);if(live)setState({key,data})}).catch(()=>{if(live)setState({key,error:true})});
 return()=>{live=false};
 },[open,key]);
 if(!userId)return null;
 const result=state?.key===key?state:null,data=result?.data;
 const date=d=>en?d:d.split("-").reverse().join("/");
 const biome=b=>en?({"Amazônia":"Amazon","Mata Atlântica":"Atlantic Forest"}[b]||b):b;
 return h("section",{className:"expedition-diary"},
 h("button",{type:"button",className:"ghost diary-toggle","aria-expanded":open,onClick:()=>{setOpen(!open);if(!open){setPage(0);retry()}}},open?t("Fechar registros por espécie","Close species records"):t("Meus registros por espécie","My species records")),
 open&&h("div",{className:"diary-content"},
 h("h3",null,t("Diário naturalista","Naturalist diary")),
 h("p",{className:"small muted"},t("Fotografias obtidas nas suas expedições concluídas. O depósito no álbum é um progresso separado.","Photographs from your completed expeditions. Album deposits are separate progress.")),
 !result?h("p",{role:"status"},t("Consultando seus registros…","Loading your records…")):result.error?h("div",{role:"status"},h("p",null,t("Registros indisponíveis. Sua expedição não foi afetada.","Records unavailable. Your expedition was not affected.")),h("button",{type:"button",className:"ghost",onClick:retry},t("Tentar novamente","Retry"))):
 h(React.Fragment,null,
 h("p",{role:"status"},t("Espécies fotografadas: ","Species photographed: ")+data.total),
 data.unresolved>0&&h("p",{className:"small muted"},t("Registros antigos sem identificação recuperável: ","Legacy records without recoverable identification: ")+data.unresolved),
 data.items.length?h("ul",{className:"diary-records"},data.items.map(r=>h("li",{key:r.species_id},
 h("strong",null,r.common_name),h("small",null,h("em",null,r.scientific_name)),
 h("p",null,t("Registros fotográficos: ","Photographic records: ")+r.photographs),
 h("small",null,t("Primeiro registro: ","First record: ")+date(r.first_day)),
 h("small",null,t("Último registro: ","Latest record: ")+date(r.last_day)),
 h("small",null,t("Biomas registrados: ","Recorded biomes: ")+(r.biomes.length?r.biomes.map(biome).join(" · "):t("Não identificado","Unknown"))),
 h("p",{className:r.in_album?"diary-registered":""},r.in_album?t("Presente no álbum","In album"):t("Ainda não depositada no álbum","Not yet deposited in album"))))):h("p",null,t("Nenhum registro nesta página.","No records on this page.")),
 h("div",{className:"field-row diary-pagination"},h("button",{type:"button",className:"ghost",disabled:page===0,onClick:()=>setPage(p=>Math.max(0,p-1))},t("Anterior","Previous")),h("span",{role:"status"},t("Página ","Page ")+(page+1)),h("button",{type:"button",className:"ghost",disabled:(page+1)*speciesDiaryPageSize>=data.total||(page+1)*speciesDiaryPageSize>10000,onClick:()=>setPage(p=>p+1)},t("Próxima","Next"))),
 h("button",{type:"button",className:"ghost",onClick:()=>{setPage(0);retry()}},t("Atualizar registros","Refresh records")))));
}
