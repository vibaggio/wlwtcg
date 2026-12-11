/* Advisory-only discoveries: never read opponent hands, reserves or private match tables. */
function revealedSpecies(card){
 if(!card||card.support)return null;
 const id=card.species_id==null?"":String(card.species_id);
 const name=typeof (card.common_name||card.name)==="string"?(card.common_name||card.name).trim():"";
 return id||name?{id,name}:null;
}
function mergeRevealed(previous,cards){
 const map=new Map(previous.map(c=>[(c.id?"id:"+c.id:"name:"+c.name),c]));
 for(const card of cards){const c=revealedSpecies(card);if(c)map.set(c.id?"id:"+c.id:"name:"+c.name,c)}
 return Array.from(map.values());
}
function notebookRevealed(room){
 if(!room||room.waiting||!Array.isArray(room.players))return [];
 return room.players.flatMap(player=>Object.values(player.sites||{}).map(site=>site?.card).filter(Boolean));
}
function resolveMatchDiscoveries(seen,catalog,deposits){
 const byId=new Map(),byName=new Map(),owned=new Set(deposits.map(d=>String(d.species_id))),found=new Map();
 for(const sp of catalog){const id=String(sp.species_id);byId.set(id,sp);const name=sp.common_name;const group=byName.get(name)||[];group.push(sp);byName.set(name,group)}
 for(const card of seen){
  const sp=card.id?byId.get(card.id):((byName.get(card.name)||[]).length===1?byName.get(card.name)[0]:null);
  if(sp&&(!card.name||card.name===sp.common_name)&&!owned.has(String(sp.species_id)))found.set(String(sp.species_id),sp);
 }
 return Array.from(found.values());
}
function MatchDiscoveries({seen,userId,lang,target,setTarget,onNavigate}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [state,setState]=React.useState(null),[error,fail]=React.useState(false),[rev,retry]=React.useReducer(n=>n+1,0),[pending,confirm]=React.useState(null);
 const signature=JSON.stringify(seen||[]);
 React.useEffect(()=>{
  let live=true;setState(null);fail(false);confirm(null);
  if(!userId||!seen?.length){setState([]);return}
  Promise.all([
   goalReadAll("v_species_catalog","species_id,common_name,biomes,primary_biome",["species_id"]),
   goalReadAll("album_entries","species_id",["id"],userId)
  ]).then(([catalog,entries])=>{if(live)setState(resolveMatchDiscoveries(seen,catalog.data||[],entries.data||[]))}).catch(()=>{if(live)fail(true)});
  return()=>{live=false};
 },[signature,userId,rev]);
 if(!seen?.length)return null;
 function choose(sp){const id=String(sp.species_id);if(target&&String(target)!==id)confirm(id);else{setTarget(id);confirm(null)}}
 return h("section",{className:"match-discoveries panel"},h("h3",null,t("Continue sua descoberta","Continue your discovery")),
 error?h("p",{role:"status"},t("Não foi possível consultar seu álbum. A partida não foi afetada.","Could not check your album. Your match was not affected.")," ",h("button",{type:"button",className:"ghost",onClick:retry},t("Tentar novamente","Retry"))):
 state===null?h("p",{role:"status"},t("Consultando seu álbum…","Checking your album…")):
 !state.length?h("p",null,t("Nenhuma nova sugestão de espécie para o álbum nesta partida.","No new album suggestions from this match.")):
 h(React.Fragment,null,h("p",{className:"small muted"},t("Espécies vistas na partida que ainda não estão no seu álbum.","Species seen in this match that are not yet in your album.")),
 h("div",{className:"match-discovery-list"},state.map(sp=>{
 const id=String(sp.species_id),habitats=sp.biomes?.length?sp.biomes:sp.primary_biome?[sp.primary_biome]:[];
 return h("article",{key:id,className:"match-discovery-item"},h("strong",null,sp.common_name),h("p",{className:"small muted"},habitats.join(" · ")),String(target)===id?h("p",{role:"status"},t("Objetivo ativo","Active goal")):h("button",{type:"button",className:"ghost",onClick:()=>choose(sp)},t("Definir como objetivo","Set as goal")),
 pending===id&&h("div",{role:"group","aria-label":t("Confirmar troca de objetivo","Confirm goal replacement")},h("p",null,t("Substituir seu objetivo atual?","Replace your current goal?")),h("button",{type:"button",onClick:()=>{setTarget(id);confirm(null)}},t("Substituir","Replace"))," ",h("button",{type:"button",className:"ghost",onClick:()=>confirm(null)},t("Cancelar","Cancel"))),
 String(target)===id&&h("button",{type:"button",className:"ghost",onClick:()=>onNavigate("hoje")},t("Ver objetivo e rotas em Hoje","View goal and routes in Today")));
 }))));
}
