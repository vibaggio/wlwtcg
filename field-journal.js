// The journey is a live view of existing album deposits, not a new reward ledger.
function calculateNaturalistJourney(species,deposits){
 const byBiome=new Map(),seen=new Map();
 for(const sp of species||[]){
  if(sp?.species_id==null||String(sp.species_id)==="")continue;
  const id=String(sp.species_id);
  const memberships=Array.isArray(sp.biomes)?sp.biomes.filter(b=>typeof b==="string"&&b.trim()):[];
  if(!memberships.length&&typeof sp.primary_biome==="string"&&sp.primary_biome.trim())memberships.push(sp.primary_biome);
  for(const biome of new Set(memberships)){
   if(!byBiome.has(biome))byBiome.set(biome,new Set());
   byBiome.get(biome).add(id);
  }
 }
 for(const d of deposits||[]){
  if(d?.species_id==null||!byBiome.get(d.biome)?.has(String(d.species_id)))continue;
  if(!seen.has(d.biome))seen.set(d.biome,new Set());
  seen.get(d.biome).add(String(d.species_id));
 }
 return Array.from(byBiome,([biome,ids])=>({biome,total:ids.size,pasted:seen.get(biome)?.size||0}));
}
function NaturalistJourney({species,deposits,target,onGoal,lang,personal}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const rows=calculateNaturalistJourney(species,deposits).sort((a,b)=>a.biome.localeCompare(b.biome,en?"en":"pt-BR"));
 if(!rows.length)return null;
 if(personal&&globalThis.EmaeBiomeJourney)return h(EmaeBiomeJourney,{...personal,rows,target,onGoal,lang});
 const started=rows.filter(r=>r.pasted>0).length;
 return h("details",{className:"panel wl-naturalist-journey"},
  h("summary",null,h("strong",null,t("Jornada pelos biomas","Journey through biomes")),h("span",null,started+"/"+rows.length+" "+t("iniciados","started"))),
  h("p",{className:"muted small"},t("Progresso do álbum no catálogo atual.","Album progress in the current catalog.")),
  h("ul",{className:"wl-naturalist-biomes"},rows.map(row=>{
   const key="biome:"+row.biome,complete=row.pasted===row.total;
   return h("li",{key:row.biome,className:"wl-naturalist-biome"},
    h("div",{className:"wl-naturalist-biome-label"},h("strong",null,row.biome),h("span",null,row.pasted+"/"+row.total+" "+t("coladas","pasted"))),
    h("progress",{max:row.total,value:row.pasted,"aria-label":row.biome+" · "+t("Espécies coladas","Species pasted")}),
    complete?h("span",{className:"wl-naturalist-complete"},t("Completo no catálogo atual","Current catalog complete")):onGoal&&h("button",{type:"button",className:"ghost","aria-pressed":target===key,"aria-label":t("Definir meta de ","Set goal for ")+row.biome,onClick:()=>onGoal(key)},target===key?t("Meta ativa","Active goal"):t("Definir meta","Set goal")));
  })));
}
// A filter changes which slots are visible, never the denominators or the underlying book.
function albumSections(book,group,query,readyOnly){
 const fold=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const needle=fold(query.trim()),pages=new Map(),catalog=new Set(),collected=new Set();
 let readyCount=0;
 for(const sp of book?.species||[]){
  if(sp?.species_id==null||sp.species_id===""||catalog.has(sp.species_id))continue;
  catalog.add(sp.species_id);
  const pasted=book.bySpecies.get(sp.species_id);
  if(pasted)collected.add(sp.species_id);
  const biomes=Array.isArray(sp.biomes)?sp.biomes.filter(b=>typeof b==="string"&&b.trim()):[];
  const keys=group==="family"?[sp.family||"—"]:(biomes.length?biomes:[sp.primary_biome||"—"]);
  for(const key of new Set(keys)){
   if(!pages.has(key))pages.set(key,{key,total:0,count:0,items:[]});
   const page=pages.get(key),id=sp.species_id+"|"+key;
   const deposit=group==="family"?pasted:book.deposits.get(id);
   const available=group==="biome"&&!deposit&&book.ready.has(id);
   page.total++;
   if(deposit)page.count++;
   if(available)readyCount++;
   if(readyOnly&&!available)continue;
   if(needle&&![sp.common_name,sp.family,key].some(value=>fold(value).includes(needle)))continue;
   page.items.push({sp,deposit,available});
  }
 }
 return {total:catalog.size,count:collected.size,readyCount,pages:[...pages.values()].filter(page=>page.items.length)};
}
function albumIcon(name){
 const paths={
  visit:"M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21v-2a7 6 0 0 1 12-4m4-3v8m-4-4h8",
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  flag:"M5 21V4c5-4 8 3 15 0v10c-7 3-10-4-15 0",
  leaf:"M5 19Q1 3 21 3q0 20-16 16ZM2 22 16 8m-6 6v-4m0 4h4",
  plus:"M5 12h14M12 5v14",check:"m4 12 5 5L20 6",
  card:"M8 3h12v16H8zM4 6v16h12"
 };
 return React.createElement("svg",{"aria-hidden":true,width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"},React.createElement("path",{d:paths[name]}));
}
function FieldAlbums({lang,target,onNavigate,setTarget,userId}){
 const memo=globalThis.EmaeMobile?.useNavigation()?.memo;
 const filters=memo?.album;
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [input,write]=React.useState(""),[owner,visit]=React.useState(""),[revision,refresh]=React.useReducer(n=>n+1,0);
 const [loaded,setBook]=React.useState(null),[error,fail]=React.useState(""),[group,groupBy]=React.useState(filters?.group||"biome");
 const book=loaded?.owner===owner&&loaded.userId===userId?loaded:null;
 const worn=FieldRewards.useWear(),covers=FieldRewards.useDisplays([owner&&book?.title]);
 const [picker,choose]=React.useState(null),[saving,lock]=React.useState(false),[message,notify]=React.useState("");
 const [query,setQuery]=React.useState(filters?.query||""),[onlyReady,setOnlyReady]=React.useState(filters?.onlyReady||false);
 React.useLayoutEffect(()=>{if(memo&&!owner)memo.album={query,onlyReady,group}},[memo,owner,query,onlyReady,group]);
 const guard=React.useRef(false),focusAfterPaste=React.useRef(null);
 React.useEffect(()=>{
  let live=true;setBook(null);fail("");choose(null);notify("");
  (async()=>{
   const [catalog,entries,inventory]=await Promise.all([goalReadAll("v_species_catalog","species_id,common_name,family,biomes,primary_biome",["species_id"]),
    owner?db.rpc("app_visit_stickers",{p_username:owner}):goalReadAll("album_entries","species_id,biome,deposited_card",["id"],userId),
    owner?Promise.resolve({data:[]}):db.from("v_card_full").select("species_id,primary_biome")]);
   if(!live)return;
   if(catalog.error||entries.error||inventory.error||!await emaeSessionMatches(userId))throw Error();
   if(!live)return;
   if(owner&&!entries.data?.available){fail(t("O álbum é privado ou o perfil não foi encontrado.","Private album or player not found."));return}
   const deposits=new Map(),bySpecies=new Map(),ready=new Set(inventory.data.map(c=>c.species_id+"|"+c.primary_biome));
   const used=new Set();
   for(const raw of owner?entries.data.stickers:entries.data){
    const key=raw.species_id+"|"+raw.biome;
    const original=owner?raw.card:raw.deposited_card;
    if(deposits.has(key))throw Error("duplicate slot");
    if(original?.card_id){
     if(used.has(original.card_id)||(!owner&&original.owner_id!=null&&original.owner_id!==userId)||
        (original.species_id!=null&&original.species_id!==raw.species_id))throw Error("invalid deposit");
     used.add(original.card_id);
    }
    const projected=original&&(globalThis.EmaeMedia?.card?.(original,raw)||
     {...original,image_url:null,photographer:null,image_available:false});
    const entry={species_id:raw.species_id,biome:raw.biome,[owner?"card":"deposited_card"]:projected};
    deposits.set(key,entry);
    if(!bySpecies.has(entry.species_id))bySpecies.set(entry.species_id,[]);bySpecies.get(entry.species_id).push(entry);
   }
   setBook({owner,userId,species:catalog.data,deposits,bySpecies,ready,title:owner?entries.data.username:null,ownAlbumUser:owner?null:userId});
  })().catch(()=>{if(live)fail(t("Não foi possível carregar o álbum.","Could not load the album."))});
  return ()=>{live=false};
 },[owner,revision,lang,userId]);
 React.useEffect(()=>{if(book&&window.__albumBiome){document.getElementById("album-"+window.__albumBiome)?.scrollIntoView();delete window.__albumBiome}},[book]);
 React.useEffect(()=>{
  const pending=focusAfterPaste.current;
  if(!book||!pending||book===pending.book)return;
  focusAfterPaste.current=null;
  if(owner||pending.book.userId!==userId)return;
  const card=document.getElementById("album-copy-"+pending.id)?.querySelector(".deposit-face");
  const next=card||document.querySelector(".wl-album-page .ea-ready-only");
  next?.focus({preventScroll:true});
  next?.scrollIntoView({block:"nearest"});
 },[book,owner,userId]);
 async function options(sp,biome,previous=null){
  const request={sp,cards:null,previous,biome};notify("");choose(request);
  try{const r=await db.from("v_card_full").select("*").eq("species_id",sp.species_id).eq("primary_biome",biome);
   if(r.error||!Array.isArray(r.data)||!await emaeSessionMatches(userId))throw Error("copies");
   const ids=new Set();
   const cards=r.data.map(c=>{
    if(!c?.card_id||ids.has(c.card_id)||c.card_id===previous||c.owner_id!==userId||
       c.species_id!==sp.species_id||c.primary_biome!==biome)throw Error("invalid copy");
    ids.add(c.card_id);
    return globalThis.EmaeMedia?.card?.(c)||{...c,image_url:null,photographer:null,image_available:false};
   });
   choose(current=>current===request?{...request,cards}:current);
  }catch{choose(current=>current===request?{...request,failed:true}:current)}
 }
 async function paste(review){
  if(owner||!book||book.ownAlbumUser!==userId||guard.current)return;
  guard.current=true;lock(true);
  try{
   const card=picker.selected;
   if(card.species_id!==picker.sp.species_id||card.primary_biome!==picker.biome){
    notify(t("O espaço do álbum mudou. Confira a espécie e o bioma.","The slot changed. Check the species and biome."));
    return;
   }
   const result=await globalThis.EmaeConfirmacaoAlbum.commit(db,userId,card.card_id,review);
   if(result.cancelled)return;
   if(!result.ok){
    notify(result.warning||t("O álbum mudou ou a carta não está disponível. Confira o álbum.","The album changed or the card is unavailable. Check your album."));
    return;
   }
   focusAfterPaste.current={book,id:card.card_id};
   choose(null);refresh();window.dispatchEvent(new Event("wl-album-updated"));
  }catch{notify(t("Confira seu álbum antes de tentar de novo.","Check your album before trying again."))}
  finally{guard.current=false;lock(false)}
 }
 const readyOnly=!owner&&group==="biome"&&onlyReady;
 // Recorte temporário. Manter busca, agrupamento e filtros do jogador intactos.
 const [slice,inspect]=React.useState(null),returnTo=React.useRef(null),back=React.useRef(null);
 const available=React.useCallback(()=>albumSections(book,"biome","",true).pages.map(p=>[p.key,p.items.length]),[book]);
 const scoped=slice&&slice.book===book&&!owner&&book?.ownAlbumUser===userId;
 const {pages:allPages,total,count,readyCount}=scoped?
  albumSections(book,"biome","",slice.ready):albumSections(book,group,query,readyOnly);
 const pages=scoped?allPages.filter(page=>page.key===slice.biome):allPages;
 React.useLayoutEffect(()=>{
  if(!slice)return;
  if(!scoped){inspect(null);returnTo.current=null;return}
  back.current?.focus({preventScroll:true});
  back.current?.scrollIntoView({block:"start"});
 },[slice,scoped]);
 function browse(biome,ready,button){
  returnTo.current=button;
  inspect({book,biome,ready});
 }
 function returnJourney(){
  inspect(null);
  const button=returnTo.current;returnTo.current=null;
  if(button?.isConnected){
   button.closest("details").open=true;
   button.focus({preventScroll:true});button.scrollIntoView({block:"center"});
  }
 }
 const percent=total?Math.round(count/total*100):0;
 const goalSpecies=book?.species.find(sp=>String(sp.species_id)===target);
 const resetFilters=()=>{setQuery("");setOnlyReady(false)};
 function changeAlbum(next){
  resetFilters();groupBy("biome");visit(next);refresh();notify("");
  if(!next)write("");
 }
 function goalButton(id,name,compact=false){
  if(owner||!setTarget)return null;
  const active=target===id;
  const title=(active?t("Remover meta de ","Clear goal for "):t("Definir meta de ","Set goal for "))+name;
  return h("button",{type:"button",className:"ghost ea-goal"+(compact?" ea-pin":""),title,"aria-label":title,
   "aria-pressed":active,onClick:()=>setTarget(active?"":id)},
   albumIcon(active?"check":"flag"),!compact&&(active?t("Meta ativa","Active goal"):t("Definir meta","Set goal")));
 }
 function slot({sp,deposit,available},key){
  const stickers=deposit?(Array.isArray(deposit)?deposit:[deposit]):[];
  const canPaste=!owner&&available;
  const state=deposit?"deposited":canPaste?"ready":"empty";
  return h("div",{className:"albent "+(deposit?"has":canPaste?"ready":"dim"),"data-state":state,key:sp.species_id},
   deposit?stickers.map(sticker=>{
    const original=sticker.card||sticker.deposited_card;
    return original?.card_id?h("div",{className:"ea-deposit",key:original.card_id,id:"album-copy-"+original.card_id},
      h(DepositedCard,{card:original,lang}),
      !owner&&h("button",{type:"button",className:"pastebtn","aria-label":t("Trocar carta de ","Replace card for ")+sp.common_name+" · "+sticker.biome,
       onClick:()=>options(sp,sticker.biome,original.card_id)},t("Trocar carta","Replace card"))):
      h("div",{key:sticker.biome,className:"album-archive-mark",title:t("Registro antigo · exemplar não preservado","Legacy entry · original unavailable")},
       albumIcon("leaf"),h("small",null,t("Registro alfa","Alpha record")));
   }):h("div",{className:"miss"},
     goalButton(String(sp.species_id),sp.common_name,true),
     canPaste?h("button",{type:"button",className:"pastebtn","aria-label":t("Colar carta de ","Paste card for ")+sp.common_name+" · "+key,
       onClick:()=>options(sp,key)},albumIcon("plus"),t("Colar","Paste")):
       h("span",{className:"ea-absent",role:"img","aria-label":t("Espaço vazio","Empty slot")},albumIcon("leaf"))),
   h("div",{className:"nm"},sp.common_name));
 }
 return h("section",{className:"sticker-book wl-album-page"},
  h("header",{className:"wl-album-hero","data-cover":owner?covers[book?.title]?.cover:worn.cover},
   h("figure",null,h("img",{src:"brand/naturalismo/rabo-branco.webp",
    alt:t("Rabo-branco-de-garganta-rajada pousado em um galho","Scale-throated hermit perched on a branch"),
    onError:event=>{event.currentTarget.parentElement.hidden=true}}),h("figcaption",null,"© Alan da Costa")),
   h("div",{className:"ea-album-title"},
    h("h1",null,owner?t("Álbum de ","Album · ")+ (book?.title||owner):t("Meu álbum","My album")),
    book&&h("div",{className:"wl-album-progress"},
     h("div",null,h("strong",null,count+" / "+total)," ",t("espécies coladas","species pasted")),
     h("div",{className:"wl-album-progress-track",role:"progressbar","aria-valuenow":percent,"aria-valuemin":0,"aria-valuemax":100,
      "aria-label":t("Progresso do álbum","Album progress")},h("span",{style:{width:percent+"%"}}))))),
  h("div",{className:"ea-album-links"},
   !owner&&!error&&book?.ownAlbumUser===userId&&h(NaturalistJourney,{species:book.species,deposits:Array.from(book.deposits.values()),target,onGoal:setTarget,lang,
    personal:userId&&{key:userId,ownerId:userId,browse,resetSlice:()=>{inspect(null);returnTo.current=null},available}}),
   h("details",{className:"ea-visit",key:"visit"},
    h("summary",null,albumIcon("visit"),t("Visitar álbum","Visit album")),
    h("form",{className:"field-row",onSubmit:e=>{e.preventDefault();if(input.trim())changeAlbum(input.trim())}},
     h("label",null,t("Nome no jogo","In-game name"),h("input",{value:input,onChange:e=>write(e.target.value),maxLength:100,autoComplete:"off"})),
     h("button",{disabled:!input.trim()},t("Visitar","Visit")))),
   owner&&h("button",{type:"button",className:"ghost ea-return",onClick:()=>changeAlbum("")},t("Voltar ao meu álbum","Back to my album"))),
  error?h("p",{role:"alert"},error," ",h("button",{type:"button",onClick:refresh},t("Atualizar","Retry"))):
   !book?h("p",{role:"status"},t("Carregando álbum…","Loading album…")):
   h(React.Fragment,null,
    scoped?h("div",{className:"jb-return"},
     h("button",{type:"button",ref:back,onClick:returnJourney},"‹ "+t("Voltar à jornada","Back to journey")),
     h("span",null,slice.ready?t("Espaços com carta na coleção","Slots with a card in your collection"):t("Todos os espaços","All slots"))):
    h("div",{className:"wl-album-controls"},
     h("div",{className:"wl-album-group-switch",role:"group","aria-label":t("Agrupar por","Group by")},
      [["biome","Por bioma","By biome"],["family","Por família","By family"]].map(([id,pt,eg])=>
       h("button",{type:"button",key:id,"aria-pressed":group===id,onClick:()=>{groupBy(id);setOnlyReady(false)}},t(pt,eg)))),
     h("label",{className:"ea-album-search"},albumIcon("search"),
      h("input",{type:"search",value:query,onChange:e=>setQuery(e.target.value),
       "aria-label":t("Buscar no álbum","Search album"),placeholder:t("Buscar","Search")})),
     !owner&&group==="biome"&&h("button",{type:"button",className:"ea-ready-only",title:t("Espaços vazios com cartas na coleção","Empty slots with cards in your collection"),"aria-pressed":readyOnly,onClick:()=>setOnlyReady(v=>!v)},
      albumIcon("card"),t("Na coleção","In collection"),h("b",null,readyCount))),
    !owner&&target&&h("div",{className:"ea-album-goal"},
     albumIcon("flag"),h("strong",null,t("Meta","Goal")," · ",goalSpecies?.common_name||(/^(biome|family):/.test(target)?target.slice(target.indexOf(":")+1):t("Espécie fora do catálogo","Species outside the catalog"))),
     goalSpecies&&h("button",{type:"button",onClick:()=>{window.__focusSpecies=goalSpecies.common_name;onNavigate("especies")}},
      t("Enciclopédia","Encyclopedia")),
     setTarget&&h("button",{type:"button",onClick:()=>setTarget("")},t("Remover meta","Clear goal"))),
    !pages.length&&h("div",{className:"ea-album-empty",role:"status"},
     h("p",null,!total?t("O catálogo está vazio.","The catalog is empty."):readyOnly&&!readyCount?
      t("Nenhuma carta da coleção preenche um espaço vazio.","No cards in your collection match an empty slot."):t("Nenhum resultado no álbum.","No matching entries.")),
     (query||readyOnly)&&h("button",{type:"button",onClick:resetFilters},t("Ver tudo","Show all"))),
    pages.sort((a,b)=>a.key.localeCompare(b.key,lang)).map(({key,items,count,total})=>
     h("section",{key,id:"album-"+key,className:"wl-album-group"},
      h("header",null,h("h2",{className:"wl-album-group-title"},key,h("span",null,count+"/"+total)),
       key!=="—"&&goalButton(group+":"+key,key)),
      h("div",{className:"albumgrid wl-album-grid"},items.map(item=>slot(item,key)))))),
 !owner&&book&&picker&&h(SealPopup,{title:picker.sp.common_name,onDismiss:()=>choose(null),locked:saving},
  picker.selected&&globalThis.EmaeConfirmacaoAlbum?
   h(EmaeConfirmacaoAlbum.Review,{card:picker.selected,ownerId:userId,previous:picker.previous,en,
    selection:picker.selection,old:book.deposits.get(picker.sp.species_id+"|"+picker.biome)?.deposited_card,
    run:paste,busy:saving,cancel:()=>choose(null),warning:message}):
  h(React.Fragment,null,
  h("div",{className:"ea-album-context"},picker.biome),
  picker.previous&&h("p",{className:"wl-permanent-note"},t("A troca é definitiva. A carta atual não volta para a coleção.","This is permanent. The old card will not return to your collection.")),
  h(React.Fragment,null,h("p",null,picker.previous?t("Escolha o exemplar que quer ver no álbum.","Choose the copy to display in your album."):t("Escolha o exemplar. Ao colar, ele sai da coleção e fica neste espaço.","Choose a copy. Pasting moves it from your collection into this slot.")),
   picker.failed?h("div",{role:"alert"},t("Não foi possível carregar as cartas.","Could not load cards.")," ",
    h("button",{type:"button",onClick:()=>options(picker.sp,picker.biome,picker.previous)},t("Tentar novamente","Retry"))):
   picker.cards===null?h("p",{role:"status"},t("Carregando exemplares…","Loading copies…")):!picker.cards.length?h("p",{role:"status"},t("Nenhum exemplar disponível. Cartas à venda não podem ser coladas.","No available copies. Cards listed for sale cannot be pasted.")):h("div",{className:"choosegrid"},picker.cards.map(c=>h("div",{key:c.card_id},h(CardFace,{c,lang}),h("button",{disabled:saving,
    "aria-label":[t("Selecionar esta carta","Select this card"),globalThis.EmaeConfirmacaoAlbum?.describe(c,en)].filter(Boolean).join(" · "),
    onClick:event=>globalThis.EmaeConfirmacaoAlbum?choose({...picker,selected:c,
     selection:event.detail?{time:event.timeStamp,x:event.clientX,y:event.clientY}:null
    }):notify(t("Verificação indisponível. Recarregue o álbum.","Check unavailable. Reload the album."))},t("Selecionar esta carta","Select this card")))))),
  message&&h("p",{role:"alert"},message),h("button",{className:"ghost",disabled:saving,onClick:()=>choose(null)},t("Cancelar","Cancel")))));
}
const FIELD_TRAILS={
  river:["Margem do rio","Riverbank"],forest:["Mata ciliar","Riparian forest"],
  canopy:["Trilha do dossel","Canopy trail"],atlantic:["Trilha da serra","Highland trail"],
  savanna:["Vereda","Palm wetland"],scrub:["Trilha da caatinga","Scrub trail"],grassland:["Campos abertos","Open grasslands"]
};
const FIELD_GEAR={
  wait:["Tripé · esperar em silêncio","Tripod · wait quietly"],
  observe:["Binóculos · observar à distância","Binoculars · observe from afar"],
  approach:["Monopé · mudar de ponto","Monopod · change viewpoint"]
};
const expeditionGear={basic:["Câmera básica","Basic camera"],tripod:["Tripé","Tripod"],monopod:["Monopé","Monopod"],binoculars:["Binóculos","Binoculars"]};
const fieldStrategies={wait:["Esperar em silêncio","Wait quietly"],observe:["Observar à distância","Observe from afar"],approach:["Mudar de ponto","Change viewpoint"]};
function EquipmentStore(props){
 return React.createElement(FieldStudio.FieldEquipment,props);
}
function ExpeditionShop(props){return React.createElement(React.Fragment,null,React.createElement(EquipmentStore,{lang:props.lang,onPurchase:()=>props.onChanged?.()}),React.createElement(CharacterPanel,props))}

function useFieldWeather(user,enabled){
 const [report,setReport]=React.useState(null);
 React.useEffect(()=>{if(!enabled)return;
 let live=true,seq=0;
 async function update(){if(document.hidden)return;const ticket=++seq;
 try{const {data,error}=await db.rpc("app_field_weather");if(live&&ticket===seq&&!error&&data)setReport(data)}catch{}}
 update();const timer=setInterval(update,30000);document.addEventListener("visibilitychange",update);window.addEventListener("wl-expedition-start",update);
 return()=>{live=false;clearInterval(timer);document.removeEventListener("visibilitychange",update);window.removeEventListener("wl-expedition-start",update)}
 },[user,enabled]);return enabled?report:null;
}
function WeatherNotice({report,lang,go}){
 const route=report.routes[0],en=lang==="en";
 return React.createElement("aside",{className:"weather-note"},React.createElement("button",{className:"ghost",onClick:()=>go(route.id)},(route.kind==="rain"?(en?"Rain":"Chuva"):(en?"Fog":"Neblina"))+" · "+FIELD_TRAILS[route.id][en?1:0]+" →"))
}
// Each landscape is an illustration. Only server routes can be selected.
const trailArt = {
  river: "river", forest: "forest", canopy: "canopy", atlantic: "atlantic",
  savanna: "savanna", scrub: "scrub", grassland: "grassland"
};
function trailBackground(id) {
  return Object.hasOwn(trailArt,id) ? {"--landscape":"url(brand/trilhas/"+trailArt[id]+".webp)"} : {};
}
const expeditionIcons = {
  compass:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5L16 8Z",
  map:"M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3ZM8 2v17m8-14v17",
  trail:"M4 18c0-6 16 1 16-6S4 13 4 6m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm0 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
  basic:"M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  tripod:"M6 3h12v8H6ZM12 11v10m0-10L4 21m8-10 8 10M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  monopod:"M6 3h12v8H6ZM12 11v10m-2 0h4M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  binoculars:"M2 15 6 4h4v13m4 0V4h4l4 11M10 9h4M2 17a4 4 0 1 0 8 0 4 4 0 0 0-8 0Zm12 0a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z",
  eye:"M1 12Q12-4 23 12 12 28 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  paw:"M6 17q6-12 12 0c2 6-4 2-6 2s-8 4-6-2ZM3 12a1.6 2.4 0 1 0 0-4.8 1.6 2.4 0 0 0 0 4.8ZM9 8a1.7 2.7 0 1 0 0-5.4A1.7 2.7 0 0 0 9 8ZM15 8a1.7 2.7 0 1 0 0-5.4A1.7 2.7 0 0 0 15 8ZM21 12a1.6 2.4 0 1 0 0-4.8 1.6 2.4 0 0 0 0 4.8Z",
  book:"M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15",
  info:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.5",
  rain:"M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 1 7Zm2 3-2 4m7-4-2 4m7-4-2 4",
  fog:"M3 6h14M6 10h15M3 14h15M7 18h14",
  arrow:"M3 12h18m-7-7 7 7-7 7"
};
function trailIcon(name) {
  const h=React.createElement;
  return h("svg",{className:"trail-icon",viewBox:"0 0 24 24",width:22,height:22,fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},
    h("path",{d:expeditionIcons[name]}));
}
// Illustrative biome references, never specimen locations or player coordinates.
const trailLocator = {
  river:[87,124],forest:[87,124],canopy:[65,59],atlantic:[151,143],
  savanna:[122,101],scrub:[177,71],grassland:[106,188]
};
function TrailLocator({route,en}) {
  const h=React.createElement;
  if(!route||!Object.hasOwn(trailLocator,route.id))return null;
  const [x,y]=trailLocator[route.id];
  return h("aside",{className:"trail-locator"},
    h("svg",{viewBox:"0 0 220 212","aria-hidden":true},
      h("path",{fill:"#445a32",stroke:"#e9be6a",strokeWidth:2,strokeLinejoin:"round",
        d:"M3 81l9-8 8-2 5-12 11-4 4-23-6-3 2-7 14 3 10-5 7 5 6-6-4-6 9 3 9-2 8-10 4 19 8 4 13-6 6 4 8-14 9 16-5 11 10-3 2 5 6-5 14 11 9-2 8 5 10 9 18 3 2 11-6 10-12 8-6 13 1 7-8 7-1 10-9 14-8 1-7 7-12 1-12 7-3 9-1 11-10 14-14 16-13-10-10-4 11-11 10-5-7-3 2-10-7-2-2-13-9 1-4-13 2-15-9 1-6-11-16-2-1-6-11-2-6 5-11-1 2-8-8 2Z"}),
      h("path",{stroke:"#a2c7b4",strokeWidth:2,fill:"none",d:"M19 71Q38 53 64 58T111 45L141 34M64 57L48 38M84 53L63 80M98 52l-1 26M131 41l-7 31"}),
      h("circle",{cx:x,cy:y,r:15,fill:"#fbd78755",stroke:"#ffe6a2"}),
      h("circle",{cx:x,cy:y,r:7,fill:"#ffcf66",stroke:"#233319",strokeWidth:2})),
    h("div",null,h("strong",null,route.biome),
      h("small",null,en?"Illustrative map of Brazil":"Mapa ilustrativo do Brasil")));
}
function TrailAtlas({routes,current,title,choose,en}) {
  const h=React.createElement, dialog=React.useRef(null);
  const [highlight,show]=React.useState(current);
  const heading=en?"Trail map":"Mapa de trilhas";
  return h(React.Fragment,null,
    h("button",{type:"button",className:"trail-open","aria-label":heading,"aria-haspopup":"dialog",
      onClick:()=>{show(current);dialog.current.showModal()}},trailIcon("map"),en?"Map":"Mapa"),
    h("dialog",{className:"trail-atlas",ref:dialog,"aria-label":heading},
      h("header",null,h("h3",null,heading),
        h("button",{type:"button",className:"trail-close","aria-label":en?"Close":"Fechar",onClick:()=>dialog.current.close()},"×")),
      h(TrailLocator,{route:routes.find(r=>r.id===highlight),en}),
      h("div",{className:"trail-sites"},routes.map(r=>
        h("button",{type:"button",key:r.id,className:"trail-site","aria-pressed":r.id===current,
          onFocus:()=>show(r.id),onPointerEnter:()=>show(r.id),onClick:()=>{choose(r.id);dialog.current.close()}},
          h("span",{className:"trail-thumb",style:trailBackground(r.id),"aria-hidden":true}),
          h("span",null,h("small",null,r.biome),h("strong",null,title(r.id))),
          r.id===current?h("span",{"aria-hidden":true},"✓"):trailIcon("arrow"))))));
}
function FieldScene({biome,gear,character,active,departure,fog,lang,trail,title,atlas}){
  const h=React.createElement;
  const camera=globalThis.FieldRewards?.useWear?.()?.camera;
  const cls="field-scene"+(fog?" foggy":active?.event==="rain"?" rainy":"")+(departure?" depart":"");
  return h("figure",{className:cls,style:trailBackground(trail),"data-trail":trail},
    h("figcaption",{className:"expedition-scene-title","aria-live":"polite"},
      h("strong",null,biome),h("span",null,title(trail))),
    atlas,
    departure&&h("div",{className:"field-walker","aria-hidden":true},
      h(PixelCharacter,{cfg:{...character,camera},scale:3}),trailIcon(gear)));
}
function expeditionRequestId(){if(typeof crypto.randomUUID==="function")return crypto.randomUUID();const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;const x=Array.from(a,b=>b.toString(16).padStart(2,"0")).join("");return [x.slice(0,8),x.slice(8,12),x.slice(12,16),x.slice(16,20),x.slice(20)].join("-")}
// WildLens Trilhas. O servidor da mesma origem valida a sessão e a revisão
// novamente na entrada. A publicação estática não oferece essa rota.
const trailPractice = (() => {
  const enabled = false;
  if (!enabled) return null;

  let profile = null, generation = 0;
  const grants = new WeakMap();
  function closePractice() {
    try {
      const channel = new BroadcastChannel("wl-ensaio39");
      try { channel.postMessage("encerrar"); } finally { channel.close(); }
    } catch {}
    try {
      localStorage.setItem("wl.trilhas.fim40","1");
      localStorage.removeItem("wl.trilhas.fim40");
    } catch {}
  }
  function watchSession() {
    try {
      db.auth.onAuthStateChange((event, session) => {
        const next = event === "SIGNED_OUT" ? null : session?.user?.id || null;
        if (event === "SIGNED_OUT" || next !== profile) {
          generation++;
          if (profile || event === "SIGNED_OUT") closePractice();
          profile = next;
        }
      });
    } catch { profile = null; }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",watchSession,{once:true});
  else watchSession();
  window.addEventListener("pageshow",event => {
    if (!event.persisted) return;
    profile = null;
    generation++;
    document.body.hidden = true;
    location.reload();
  });

  const current = id => !!id && profile === id;
  async function read(id) {
    if (!current(id) || typeof AbortController !== "function") return null;
    const start = generation, controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),5500);
    try {
      const response = await fetch("/trilhas/estado",{
        credentials:"same-origin", cache:"no-store", redirect:"error",
        headers:{"X-WL-Perfil":id}, signal:controller.signal
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (!current(id) || start !== generation || data?.active !== null ||
          !Array.isArray(data.owned) || !data.owned.every(item => typeof item === "string") ||
          !Number.isSafeInteger(data.used) || data.used < 0 ||
          !Number.isSafeInteger(data.finished) || data.finished < 0 ||
          !(data.routes === null || Array.isArray(data.routes)) ||
          !(Date.parse(data.now) < Date.parse(data.reset))) return null;
      if (data.practiceAllowed === true && Number.isSafeInteger(data.practiceRevision) && data.practiceRevision > 0) {
        grants.set(data,{id,generation,revision:data.practiceRevision});
      }
      return data;
    } catch { return null; }
    finally { clearTimeout(timeout); }
  }

  async function visit(action,args,id) {
    if (action === "status" || action === "sync") {
      const data = await read(id);
      if (data) return {data,error:null};
    }
    // Uma falha do treino nunca repete uma ação da expedição automática.
    const result = await db.rpc("app_timed_expedition",args);
    const data = result?.data;
    if (!data || result.error) return result;
    if (action === "start" && data.active && current(id)) closePractice();
    if (action === "reveal" && data.active === null) {
      const updated = await read(id);
      const grant = grants.get(updated);
      if (grant && updated.used === data.used && updated.finished === data.finished &&
          updated.reset === data.reset && JSON.stringify(updated.owned) === JSON.stringify(data.owned)) {
        const copy = {...data};
        grants.set(copy,grant);
        return {...result,data:copy};
      }
    }
    return result;
  }

  function invite({h,t,state,userId,busy,error,expired,pending,offset}) {
    const grant = grants.get(state);
    const valid = () => grant && grant.generation === generation && grant.id === userId &&
      current(userId) && state.active === null && !pending.current &&
      Date.now() + offset.current < Date.parse(state.reset);
    if (busy || error || expired || !valid()) return null;
    function enter(event) {
      const button = event.currentTarget;
      if (button.disabled || !valid()) return;
      const visitId = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      button.disabled = true;
      const restore = () => { button.disabled = false; };
      window.addEventListener("pageshow",restore,{once:true});
      try {
        location.assign("/trilhas/index.html?wlEntrada="+visitId+"&wlRevisao="+grant.revision);
      } catch {
        window.removeEventListener("pageshow",restore);
        restore();
      }
    }
    return h("aside",{className:"panel","data-treino":"trilhas"},
      h("h3",null,"WildLens Trilhas"),
      h("p",{className:"small"},t(
        "Treino de 3 minutos. As fotos ficam nesta visita. Não consome saídas diárias nem concede recompensas.",
        "Three-minute practice in Portuguese. Photos last for this visit. No daily outing used or rewards granted.")),
      h("button",{type:"button",className:"ghost",style:{minHeight:44},onClick:enter},
        t("Treinar na trilha","Practice on the trail")));
  }
  return Object.freeze({visit,invite,current});
})();

function FieldExpedition({lang,openCollection,onChanged,character,initialTrail,userId,target,onNavigate,resumeOnly=false}) {
  const h=React.createElement, en=lang==="en", t=(pt,eg)=>en?eg:pt, label=pair=>pair[en?1:0];
  const [state,setState]=React.useState(null),[busy,setBusy]=React.useState(false),[error,setError]=React.useState(false);
  const [trail,setTrail]=React.useState(initialTrail||"river"),[gear,setGear]=React.useState("basic"),[strategy,setStrategy]=React.useState("wait"),[weather,setWeather]=React.useState("detour"),[quote,setQuote]=React.useState(null),[retry,refresh]=React.useReducer(n=>n+1,0),[clock,setClock]=React.useState(Date.now);
  const pending=React.useRef(false),offset=React.useRef(0),request=React.useRef(null);
  const [departure,setDeparture]=React.useState(null),[diaryRevision,refreshDiary]=React.useReducer(n=>n+1,0),[panel,setPanel]=React.useState(""),[failedAction,setFailedAction]=React.useState(null);
  React.useEffect(()=>{if(!departure)return;const id=setTimeout(()=>setDeparture(null),1100);return()=>clearTimeout(id)},[departure]);
  async function visit(action="status",choice=null) {
    if(pending.current)return;pending.current=true;if(action!=="sync"){setBusy(true);setError(false);setFailedAction(null);}
    try {
      let args={};
      if(action==="start"){
        if(resumeOnly||!preview||active||expired||error||state.used>=3||Date.now()+offset.current>=Date.parse(state.reset))return;
        if(!request.current)request.current=expeditionRequestId();
        args={p_action:"start_v2",p_id:request.current,p_trail:route.id,p_tactic:[strategy,gear,weather].join('/')};
      } else if(action==="decide")args={p_action:action,p_id:state.active.id,p_tactic:choice};
      else if(action==="reveal")args={p_action:action,p_id:state.active.id};
      const {data,error:rpcError}=trailPractice
        ? await trailPractice.visit(action,args,userId)
        : await db.rpc("app_timed_expedition",args);
      if(rpcError||!data||(data.routes!==null&&!Array.isArray(data.routes))||!Array.isArray(data.owned)||!Number.isFinite(data.used)||!Number.isFinite(Date.parse(data.now))||!Number.isFinite(Date.parse(data.reset)))throw Error("expedition_response");
      if(action==="start"&&!data.active)throw Error("start_not_confirmed");
      if(action==='start' && data.active?.id===args.p_id){setDeparture(data.active.id);window.dispatchEvent(new Event('wl-expedition-start'))}
      if(action==="decide"||action==="reveal")window.dispatchEvent(new Event("wl-expedition-start"));
      if(action==="start"||data.active)request.current=null;offset.current=Date.parse(data.now)-Date.now();setClock(Date.now()+offset.current);setState(data);if(action==="reveal"&&!data.active){refreshDiary();onChanged?.();}
    }catch{if(action!=="sync"){setError(true);setFailedAction(action);}}finally{pending.current=false;setBusy(false);}
  }
  React.useEffect(()=>{visit();const tick=setInterval(()=>setClock(Date.now()+offset.current),1000);return ()=>clearInterval(tick);},[]);
  React.useEffect(()=>{
    if(!trailPractice || !state || state.active || !trailPractice.current(userId))return;
    const resume=()=>{if(!document.hidden && !pending.current)visit("status")};
    document.addEventListener("visibilitychange",resume);
    return ()=>document.removeEventListener("visibilitychange",resume);
  },[state,userId]);
  const expired=state && clock>=Date.parse(state.reset);
  React.useEffect(()=>{if(!expired)return;const refreshDay=()=>{if(!pending.current)visit()};refreshDay();const timer=setInterval(refreshDay,5000);return()=>clearInterval(timer)},[expired]);
  const routes=state?.routes||[],route=routes.find(r=>r.id===trail)||routes[0],active=state?.active;
  React.useEffect(()=>{if(!active?.id||active.event)return;const sync=()=>{if(!document.hidden&&!pending.current)visit("sync")};const timer=setInterval(sync,30000);document.addEventListener("visibilitychange",sync);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",sync)}},[active?.id,active?.event]);
  const biomes=[...new Set(routes.map(r=>r.biome))];
  const activeRoute=routes.find(r=>r.id===active?.trail);
  const title=id=>FIELD_TRAILS[id]?label(FIELD_TRAILS[id]):id;
  const seconds=active?Math.max(0,Math.ceil((Date.parse(active.ready)-clock)/1000)):0;
  const lens=state?.finished>=3;
  const key=[route?.id,strategy,gear,weather,state?.used,state?.finished,state?.reset,retry].join('/');
  const preview=expired?null:expeditionPreviewFor(quote,key,route,gear,strategy,weather);
  React.useEffect(()=>{let live=true;setQuote(null);if(resumeOnly||!route||active||expired||state.used>=3||error)return;
   const timer=setTimeout(()=>{db.rpc("app_timed_expedition",{p_action:"preview",p_trail:route.id,p_tactic:[strategy,gear,weather].join("/")}).then(r=>{if(!live)return;const candidate={key,data:r.data?.preview||null,error:!!r.error};setQuote(expeditionPreviewFor(candidate,key,route,gear,strategy,weather)?candidate:{key,error:true})}).catch(()=>{if(live)setQuote({key,error:true})})},180);return ()=>{live=false;clearTimeout(timer)}
  },[key,active?.id,expired,error,resumeOnly]);
  const loaded=!!state;
  const pageRef=React.useRef(null),resultRef=React.useRef(null);
  React.useEffect(()=>{
    const page=pageRef.current;
    if(page && loaded && matchMedia("(max-width:850px)").matches)page.scrollIntoView({block:"start"});
  },[loaded]);
  React.useEffect(()=>{
    if(!diaryRevision||!resultRef.current)return;
    resultRef.current.open=true;
    resultRef.current.querySelector("summary").focus({preventScroll:true});
    resultRef.current.scrollIntoView({block:"nearest"});
  },[diaryRevision]);
  const activeGear=active?.tactic?.replace(/^kit_/,"");
  const toggle=name=>setPanel(p=>p===name?"":name);
  const actionLabel=failedAction==="start"?t("Não foi possível confirmar a partida.","Could not confirm departure."):failedAction==="decide"?t("Não foi possível confirmar a decisão.","Could not confirm your decision."):failedAction==="reveal"?t("Não foi possível confirmar o registro.","Could not confirm the result."):t("Não foi possível consultar a expedição.","Could not retrieve the expedition.");
  const recover=()=>{if(!pending.current){refresh();visit("status")}};
  const shownRoute=active?activeRoute:route;
  const legacyKit={wait:"tripod",observe:"binoculars",approach:"monopod"};
  const shownGear=active?.preparation?.gear||legacyKit[activeGear]||gear;
  const shownStrategy=active?.preparation?.strategy||activeGear||strategy;
  const selectField=(icon,name,value,change,options)=>{
    const selection=options.find(o=>(o.props.value??o.props.children)===value);
    return h("label",null,h("span",null,trailIcon(icon),name),
      h("span",{className:"trail-value","aria-hidden":true},selection?.props.children),
      h("select",{"aria-label":name,value,onChange:e=>change(e.target.value)},options));
  };
  const lastOuting=!active&&state?.last&&h("details",{className:"expedition-last",ref:resultRef},h("summary",null,trailIcon("basic"),t("Última saída","Last outing")),state.last.card?h(React.Fragment,null,h("p",null,t("Carta adicionada à coleção","Card added to collection")+" · "+state.last.species),h("button",{onClick:openCollection},t("Ver coleção","View collection"))):h("p",null,t("O animal escapou da foto.","The animal slipped away.")),h(FieldResultReflection,{registered:!!state.last.card,lang}));
  // An outing started before the menu change still locks Trilhas until revealed.
  // Leave no path back to the planner after reveal, including across tabs.
  if(resumeOnly&&state&&!active)return h("section",{className:"panel field-page ea-outing-end",ref:pageRef},
    lastOuting||h("p",{role:"status"},t("Nenhuma saída em andamento.","No outing in progress.")),
    h("button",{type:"button",onClick:()=>onNavigate("trilhas")},t("Jogar Trilhas","Play Trilhas")));
  return h("section",{className:"panel field-page expedition-compact trail-page",ref:pageRef},
    h("header",{className:"expedition-head"},h("h2",null,trailIcon("compass"),t("Expedição fotográfica","Photo expedition")),!resumeOnly&&state&&h("span",{className:"expedition-quota"},Math.max(0,3-state.used)+"/3 "+t("saídas","outings"))),
    error&&h("div",{className:"expedition-error",role:"alert"},h("p",null,actionLabel),h("button",{type:"button",className:"ghost",disabled:busy,onClick:recover},t("Tentar novamente","Try again"))),
    !state&&!error&&h("p",{role:"status"},t("Consultando expedição…","Checking expedition…")),
    active&&h(FieldScene,{biome:activeRoute?.biome||t("Em campo","In the field"),trail:active.trail,title,gear:shownGear,character,active,departure:!!departure&&departure===active?.id,fog:active?.event==="fog",lang}),
    !resumeOnly&&trailPractice?.invite({h,t,state,userId,busy,error,expired,pending,offset}),
    diaryRevision>0&&lastOuting,
    state&&!active&&route&&state.used<3&&h("div",{className:"expedition-scene-preview"},
      h(FieldScene,{biome:route.biome,gear,character,active:null,departure:false,lang,trail:route.id,title,
        atlas:routes.length>1&&!busy&&h(TrailAtlas,{routes,current:route.id,title,choose:setTrail,en})})),
    state&&!active&&state.used<3&&route&&h("fieldset",{className:"expedition-plan",disabled:busy},
      h("legend",null,t("Prepare sua saída","Plan your outing")),
      h("div",{className:"field-controls expedition-selects"},
        selectField("map",t("Bioma","Biome"),route.biome,b=>{const next=routes.find(r=>r.biome===b);if(next)setTrail(next.id)},biomes.map(b=>h("option",{key:b},b))),
        selectField("trail",t("Trilha","Trail"),route.id,setTrail,routes.filter(r=>r.biome===route.biome).map(r=>h("option",{key:r.id,value:r.id},title(r.id)))),
        selectField(gear,t("Equipamento","Equipment"),gear,setGear,Object.entries(expeditionGear).filter(([id])=>id==="basic"||state.owned.includes(id)).map(([id,pair])=>h("option",{key:id,value:id},label(pair)))),
        selectField("eye",t("Estratégia","Strategy"),strategy,setStrategy,Object.entries(fieldStrategies).map(([id,pair])=>h("option",{key:id,value:id},label(pair))))),
      preview&&h(ExpeditionForecast,{preview,route,lang,lens}),
      !preview&&h("div",{className:"expedition-preview-status",role:"status"},quote?.key===key&&quote.error?t("Previsão indisponível.","Forecast unavailable."):error?t("Atualize o estado da expedição.","Refresh expedition status."):t("Consultando previsão…","Checking forecast…"),quote?.key===key&&quote.error&&h("button",{type:"button",className:"ghost",onClick:refresh},t("Consultar previsão novamente","Retry forecast"))),
      h("button",{type:"button",className:"expedition-primary",disabled:!preview||busy||!!error||!!expired,onClick:()=>{setPanel("");visit("start")}},busy?t("Confirmando…","Confirming…"):t("Iniciar expedição","Start expedition"),trailIcon("arrow"))),
    state&&!active&&!routes.length&&h("p",null,t("Nenhuma trilha disponível agora.","No trails available right now.")),
    active&&h("div",{className:"field-picker expedition-active"},h("h3",{role:"status"},t("Em campo","In the field")),
      h("p",{className:"small"},[active.preparation?[(expeditionGear[active.preparation.gear]||expeditionGear.basic)[en?1:0],(fieldStrategies[active.preparation.strategy]||fieldStrategies.wait)[en?1:0]].join(" · "):activeGear&&FIELD_GEAR[activeGear]&&label(FIELD_GEAR[activeGear]),active.chance+"%"].filter(Boolean).join(" · ")),
      active.event?h("div",{role:"status"},h("h3",null,trailIcon(active.event),active.event==="rain"?t("Chuva na trilha","Rain on the trail"):t("Neblina na trilha","Fog on the trail")),h("div",{className:"expedition-actions"},h("button",{disabled:busy||!!error,onClick:()=>visit("decide","wait")},t("Esperar (+5 min)","Wait (+5 min)")),h("button",{disabled:busy||!!error,onClick:()=>visit("decide","detour")},t("Mudar de ponto (−2 p.p.)","Change viewpoint (−2 pp)")))):
      seconds>0?h("div",{className:"expedition-timer",role:"timer","aria-label":t("Tempo restante","Time remaining")},h("small",null,t("Registro disponível em","Result available in")),h("strong",null,Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"))):h("button",{className:"expedition-primary",disabled:busy||!!error,onClick:()=>visit("reveal")},trailIcon("basic"),t("Revelar registro","Reveal result")),
      h("details",null,h("summary",null,t("Observação de campo","Field observation")),h(FieldObservation,{trail:active.trail,event:active.event,lang}),!departure&&h("button",{type:"button",className:"ghost",onClick:()=>setDeparture(active.id)},t("Rever partida","Replay departure")))),
    state?.used>=3&&!active&&h("p",{className:"small"},t("Novas saídas à meia-noite (Brasília).","Outings reset at midnight (Brasília).")),
    h("nav",{className:"expedition-secondary","aria-label":t("Mais opções da expedição","More expedition options")},
      !active&&route&&h("button",{type:"button",className:"trail-tool","aria-expanded":panel==="inhabitants",onClick:()=>toggle("inhabitants")},trailIcon("paw"),t("Habitantes","Inhabitants")),
      !active&&h("button",{type:"button",className:"trail-tool","aria-expanded":panel==="equipment",onClick:()=>toggle("equipment")},trailIcon("binoculars"),t("Equipamentos","Equipment")),
      h("button",{type:"button",className:"trail-tool","aria-expanded":panel==="diary",onClick:()=>toggle("diary")},trailIcon("book"),t("Meu diário","My diary")),
      shownRoute&&h("button",{type:"button",className:"trail-tool","aria-expanded":panel==="details",onClick:()=>toggle("details")},trailIcon("info"),t("Detalhes","Details"))),
    panel==="inhabitants"&&!active&&route&&h(HabitatTrailGuide,{key:route.id,userId,route,lang,target,defaultOpen:true}),
    panel==="equipment"&&!active&&h(EquipmentStore,{lang,onPurchase:(data,item)=>{setState(data);setGear(item);onChanged?.()}}),
    panel==="diary"&&h("div",{className:"expedition-diary-panel"},h(ExpeditionDiary,{key:userId,userId,lang,defaultOpen:true,revision:diaryRevision+":"+(state?.finished??"")})),
    panel==="details"&&shownRoute&&h("div",{className:"expedition-extra"},h("p",null,expeditionTrailNotes[shownRoute.id]&&label(expeditionTrailNotes[shownRoute.id])),h("p",null,label(expeditionGearNotes[shownGear]||expeditionGearNotes.basic)),h("p",null,label(expeditionStrategyNotes[shownStrategy]||expeditionStrategyNotes.wait)),h("p",{className:"small"},lens?t("Teleobjetiva equipada","Telephoto lens equipped"):t("Teleobjetiva após três saídas concluídas","Telephoto lens after three completed outings")+" · "+state.finished+"/3"),!active&&preview&&h("p",{className:"small"},t("Conhecimento regional","Regional knowledge")+" · "+preview.hits+" · +"+preview.knowledge+" p.p."),!active&&preview?.hint&&fieldStrategies[preview.hint]&&h("p",{className:"expedition-clue"},t("Pista dos binóculos","Binocular clue")+" · "+label(fieldStrategies[preview.hint])),target&&h(ExpeditionGoalGuide,{key:userId,userId,target,biome:shownRoute.biome,lang})),
    diaryRevision===0&&lastOuting,
    !trailPractice && window.WildLensTrailPages && onNavigate && userId && state?.active===null && !busy && !error && !expired &&
      h(window.WildLensTrailPages.Shortcut,{lang,limit:state.used>=3,onNavigate:()=>{
        if(!pending.current && Date.now()+offset.current<Date.parse(state.reset))onNavigate?.("trilhas");
      }}));

}

async function goalReadAll(table,columns,order,userId){
 if(table==="album_entries"&&!userId)throw Error("Missing album owner");
 const rows=[];for(let offset=0;offset<100000;offset+=200){let q=db.from(table).select(columns);if(table==="album_entries")q=q.eq("user_id",userId);for(const col of order)q=q.order(col);const r=await q.range(offset,offset+199);if(r.error)throw r.error;rows.push(...(r.data||[]));if((r.data||[]).length<200)return {data:rows};}throw Error("Album pagination limit");
}
function calculateAlbumGoal(target,species,deposits){
   const group=String(target).startsWith("biome:")?"biome":String(target).startsWith("family:")?"family":"species";
   const key=group==="species"?String(target):String(target).slice(group.length+1);
   const biomes=sp=>sp.biomes?.length?sp.biomes:sp.primary_biome?[sp.primary_biome]:[];
   const selected=species.filter(sp=>group==="species"?String(sp.species_id)===key:group==="family"?sp.family===key:biomes(sp).includes(key));
   const deposited=new Set(deposits.filter(d=>group!=="biome"||d.biome===key).map(d=>String(d.species_id)));
   const missing=selected.filter(sp=>!deposited.has(String(sp.species_id)));
 return {selected,missing,key,group};
}
function AlbumGoalToday({target,setTarget,lang,onNavigate,userId,focusRequested}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [state,setState]=React.useState(null),[error,fail]=React.useState(false),[revision,retry]=React.useReducer(n=>n+1,0);
 React.useEffect(()=>{
  let live=true;setState(null);fail(false);
  if(!target)return;
  (async()=>{
   const [catalog,entries]=await Promise.all([
    goalReadAll("v_species_catalog","species_id,common_name,biomes,primary_biome,family",["species_id"]),
    goalReadAll("album_entries","species_id,biome",["id"],userId)
   ]);
   if(catalog.error||entries.error)throw Error();
   const species=catalog.data||[],deposits=entries.data||[];
   const {selected,missing,key,group}=calculateAlbumGoal(target,species,deposits);
   if(live)setState({selected,missing,key,group});
  })().catch(()=>{if(live)fail(true)});
  return()=>{live=false};
 },[target,revision,userId]);
 React.useEffect(()=>{const update=()=>retry();window.addEventListener("focus",update);window.addEventListener("wl-album-updated",update);return()=>{window.removeEventListener("focus",update);window.removeEventListener("wl-album-updated",update)}},[]);
 const heading=React.useRef(null),focusPending=React.useRef(focusRequested);
 React.useEffect(()=>{
   // O conteúdo de Hoje muda de tamanho na primeira leitura. Posicione a meta
   // quando o resultado aparecer, sem mover o foco em futuras atualizações.
   if(!focusPending.current||(!state&&!error))return;
   focusPending.current=false;
   heading.current.focus({preventScroll:true});
   heading.current.scrollIntoView({block:"start",behavior:"instant"});
 },[state,error]);
 const title=state?.group==="species"?state.selected[0]?.common_name:state?.key;
 const showSpecies=sp=>{
   window.__focusSpecies=sp.common_name;
   onNavigate("especies");
 };
 const speciesButton=sp=>h("button",{type:"button",className:"ghost",onClick:()=>showSpecies(sp)},t("Ver na Enciclopédia","View in encyclopedia"));
 const done=state?state.selected.length-state.missing.length:0;
 const goalComplete=t("Objetivo concluído!","Goal completed!");
 function progress(){
   if(!target)return h("p",null,t("Escolha uma espécie, bioma ou família no álbum.","Choose a species, biome or family in your album."));
   if(error)return h("p",{role:"alert"},t("Não foi possível carregar a meta.","Could not load goal.")," ",h("button",{onClick:retry},t("Tentar novamente","Retry")));
   if(!state)return h("p",null,t("Carregando…","Loading…"));
   if(!state.selected.length)return h("p",null,t("Meta indisponível no catálogo.","Goal unavailable in catalog."));
   const missing=state.missing.length;
   if(state.group==="species")return h(React.Fragment,null,
     h("strong",null,title),
     h("p",null,missing?t("Falta colar esta espécie no álbum.","Paste this species into your album."):goalComplete));
   return h(React.Fragment,null,
     h("strong",null,title),
     h("p",null,done+" / "+state.selected.length+" "+t("no álbum","in your album")),
     h("progress",{max:state.selected.length,value:done,"aria-label":t("Progresso no álbum","Album progress"),style:{width:"100%"}}),
     !missing?h("p",null,goalComplete):h("details",{className:"today-goal-details"},
       h("summary",null,missing+" "+t(missing===1?"espécie pendente":"espécies pendentes","species remaining")),
       h("ul",{className:"today-goal-list"},state.missing.map(sp=>{
         const habitats=sp.biomes?.length?sp.biomes:sp.primary_biome?[sp.primary_biome]:[];
         return h("li",{key:sp.species_id},h("strong",null,sp.common_name),
           h("div",{className:"muted small"},habitats.join(", ")),speciesButton(sp));
       }))));
 }
 return h("section",{className:"panel today-goal"},
   h("h3",{ref:heading,tabIndex:-1},t("Meu objetivo","My goal")),progress(),
   h("div",{className:"ea-goal-links"},
     h("button",{type:"button",onClick:()=>onNavigate("albuns")},t("Ver álbum","View album")),
     state?.group==="species"&&state.selected.length>0&&speciesButton(state.selected[0]),
     target&&h("button",{type:"button",className:"ghost ea-goal-remove",onClick:()=>setTarget("")},t("Remover meta","Clear goal"))));
}
