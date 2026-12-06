function FieldAlbums(props){
 const h=React.createElement,en=props.lang==="en",[tab,set]=React.useState("mine");
 return h("section",{className:"sticker-book"},h("nav",{className:"field-tabs"},[["mine","Meu álbum","My album"],["visit","Visitar álbum","Visit an album"],["exhibit","Exposição","Exhibit"]].map(([id,pt,eng])=>h("button",{type:"button",key:id,"aria-pressed":tab===id,onClick:()=>set(id)},en?eng:pt))),
 tab==="mine"?h(AlbumsTab,props):tab==="visit"?h(StickerVisit,{lang:props.lang}):h(VisitingAlbum,{lang:props.lang}));
}
function StickerVisit({lang}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [name,setName]=React.useState(""),[pages,setPages]=React.useState(null),[title,setTitle]=React.useState(""),[error,fail]=React.useState(""),[busy,lock]=React.useState(false);
 const seq=React.useRef(0);
 React.useEffect(()=>()=>{seq.current++},[]);
 async function visit(event){
  event.preventDefault();if(!name.trim())return;
  const ticket=++seq.current;lock(true);fail("");setPages(null);
  try{
   const [album,catalog]=await Promise.all([db.rpc("app_visit_stickers",{p_username:name.trim()}),db.from("v_species_catalog").select("species_id,common_name,primary_biome,biomes").order("common_name")]);
   if(ticket!==seq.current)return;
   if(album.error||catalog.error)throw album.error||catalog.error;
   if(!album.data?.available){fail(t("Álbum privado ou jogador não encontrado.","Private album or player not found."));return}
   const groups=new Map(),deposits=new Map(album.data.stickers.map(s=>[s.species_id+"|"+s.biome,s]));
   for(const species of catalog.data){
    for(const biome of species.biomes?.length?species.biomes:[species.primary_biome].filter(Boolean)){
     if(!groups.has(biome))groups.set(biome,[]);
     groups.get(biome).push({species,sticker:deposits.get(species.species_id+"|"+biome)});
    }
   }
   setTitle(album.data.username);setPages(Array.from(groups).sort(([a],[b])=>a.localeCompare(b,lang)));
  }catch{if(ticket===seq.current)fail(t("Não foi possível carregar o álbum. Tente novamente.","Could not load the album. Please try again."))}
  finally{if(ticket===seq.current)lock(false)}
 }
 return h(React.Fragment,null,h("form",{onSubmit:visit,className:"panel field-row"},h("label",null,t("Nome do jogador","Player name"),h("input",{value:name,onChange:e=>setName(e.target.value),maxLength:100})),h("button",{disabled:busy||!name.trim()},busy?"…":t("Visitar","Visit"))),error&&h("p",{role:"status"},error),pages&&h("h2",null,t("Álbum de ","Album · ")+title),pages?.map(([biome,slots])=>h("section",{className:"panel",key:biome},h("h3",null,biome+" · "+slots.filter(x=>x.sticker).length+"/"+slots.length),h("div",{className:"albumgrid"},slots.map(({species,sticker})=>h("div",{key:species.species_id,className:"albent "+(sticker?"has":"dim")},sticker?.card?h(DepositedCard,{card:sticker.card,lang}):h("div",{className:"miss","aria-label":sticker?t("Colada","Pasted"):t("Falta","Missing")},sticker?"✓":"+"),h("div",{className:"nm"},species.common_name)))))));
}
function VisitingAlbum({lang}) {
  const h=React.createElement, en=lang==="en", t=(pt,eg)=>en?eg:pt;
  const [name,setName]=React.useState(""), [target,setTarget]=React.useState(null);
  const [album,setAlbum]=React.useState(null), [error,setError]=React.useState("");
  const [revision,refresh]=React.useReducer(n=>n+1,0);
  const [picker,setPicker]=React.useState(false), [opened,setOpened]=React.useState(null);
  const [saving,setSaving]=React.useState(false), [biome,setBiome]=React.useState("");
  React.useEffect(()=>{
    let live=true;
    setAlbum(null); setError(""); setPicker(false); setOpened(null);
    db.rpc("app_visit_album",{p_username:target}).then(({data,error})=>{
      if(!live)return;
      if(error || !data)setError(t("Erro ao carregar o álbum.","Could not load the album."));
      else setAlbum(data);
    }).catch(()=>{if(live)setError(t("Sem conexão.","Connection unavailable."));});
    return ()=>{live=false};
  },[target,revision,lang]);
  async function save(card,remove=false) {
    setSaving(true); setError("");
    try {
      const {error}=await db.rpc("app_album_exhibit",{p_card:card.card_id,p_remove:remove});
      if(error)throw error;
      setPicker(false); refresh();
    } catch {setError(t("Não foi possível atualizar esse exemplar. Confira se ele continua na coleção.","Could not update this copy. Check that it is still in your collection."));}
    finally {setSaving(false);}
  }
  const members=biome && album?.biomes?.[biome];
  const visibleCards=(album?.cards||[]).filter(c=>!members || members.includes(c.species_id));
  return h("section",{className:"panel field-page"},
    h("h2",null, target ? t("Álbum de ","Album · ")+(album?.username || target) : t("Meu álbum visitável","My visiting album")),
    h("form",{className:"field-row",onSubmit:e=>{e.preventDefault(); if(name.trim()){setTarget(name.trim());refresh();}}},
      h("label",null,t("Visitar jogador","Visit a player"),h("input",{value:name,maxLength:100,onChange:e=>setName(e.target.value),placeholder:t("Nome de jogador","Username")})),
      h("button",{disabled:saving||!name.trim()},t("Visitar","Visit")),
      target && h("button",{className:"ghost",type:"button",disabled:saving,onClick:()=>{setTarget(null);setName("");}},t("Meu álbum","My album"))),
    error && h("p",{role:"alert"},error," ",h("button",{className:"ghost",onClick:refresh},t("Tentar novamente","Retry"))),
    !album && !error && h("p",{role:"status"},t("Carregando álbum…","Loading album…")),
    album && !album.available && h("p",{role:"status"},t("Álbum privado ou jogador não encontrado.","Private album or player not found.")),
    album?.available && h(React.Fragment,null,
      h("div",{className:"field-summary"},h("strong",null,visibleCards.length+" / "+(members?members.length:album.total)+" "+t("espécies","species")),
        album.mine && h("span",null,album.visible?t("Visível a outros jogadores","Visible to other players"):t("Privado · visibilidade no perfil","Private · visibility in profile"))),
      h("label",null,t("Filtrar por bioma","Filter by biome"),h("select",{value:biome,onChange:e=>setBiome(e.target.value)},
        h("option",{value:""},t("Todos os biomas","All biomes")),Object.keys(album.biomes||{}).sort().map(b=>h("option",{key:b},b)))),
      album.mine && h("p",null,t("Escolha um exemplar por espécie. Ele continua na coleção e sai da exposição se for vendido ou trocado.","Choose one copy per species. It stays in your collection and leaves the exhibit if sold or traded.")),
      album.mine && h("button",{disabled:saving,"aria-expanded":picker,onClick:()=>setPicker(!picker)},picker?t("Fechar seleção","Close selection"):t("Escolher exemplar","Choose a copy")),
      picker && album.mine && h(ExhibitPicker,{lang,saving,save,inspect:setOpened}),
      !visibleCards.length && h("p",{className:"muted"},t("Nenhum exemplar em exposição.","No copies on display.")),
      h("div",{className:"field-cards"},visibleCards.map(c=>h("article",{key:c.card_id},
        h("button",{className:"field-thumb",onClick:()=>setOpened(c)},c.image_url && h("img",{src:c.image_url,alt:"",loading:"lazy",style:{objectPosition:(c.focal_x??50)+"% "+(c.focal_y??50)+"%"}}),h("strong",null,c.common_name)),
        h("small",null,[c.primary_biome,c.art_style].filter(Boolean).join(" · ")),
        album.mine && h("button",{className:"ghost",disabled:saving,onClick:()=>save(c,true)},t("Retirar da exposição","Remove from exhibit")))))),
    opened && h(CardModal,{c:opened,lang,onClose:()=>setOpened(null)}));
}

function ExhibitPicker({lang,saving,save,inspect}) {
  const h=React.createElement, en=lang==="en", t=(pt,eg)=>en?eg:pt;
  const [cards,setCards]=React.useState(null),[page,setPage]=React.useState(0),[retry,again]=React.useReducer(n=>n+1,0);
  const [failed,setFailed]=React.useState(false);
  const size=12;
  React.useEffect(()=>{
    let live=true; setCards(null);setFailed(false);
    (async()=>{
      try {
        const {data:{user},error:authError}=await db.auth.getUser();
        if(authError||!user)throw Error();
        const {data,error}=await db.from("v_card_full").select("*").eq("owner_id",user.id)
          .order("common_name").order("card_id").range(page*size,(page+1)*size);
        if(error)throw error;if(live)setCards(data);
      } catch {if(live)setFailed(true);}
    })();
    return ()=>{live=false};
  },[page,retry]);
  return h("section",{className:"field-picker"},
    h("h3",null,t("Exemplares da coleção","Copies in your collection")),
    failed ? h("button",{onClick:again},t("Tentar novamente","Retry")) : !cards ? h("p",{role:"status"},t("Carregando…","Loading…")) :
    h(React.Fragment,null,!cards.length && h("p",null,t("Nenhuma carta nesta página.","No cards on this page.")),
      h("ul",null,cards.slice(0,size).map(c=>h("li",{key:c.card_id},
        h("button",{className:"ghost",onClick:()=>inspect(c)},c.common_name," · ",c.art_style," · #",c.serial_number??"—"," · ",Number(c.float_score).toLocaleString(lang)),
        h("button",{disabled:saving,onClick:()=>save(c)},t("Expor","Display"))))),
      h("div",{className:"field-row"},page>0 && h("button",{disabled:saving,onClick:()=>setPage(page-1)},t("Anterior","Previous")),
        cards.length>size && h("button",{disabled:saving,onClick:()=>setPage(page+1)},t("Próxima","Next")))));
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
function EquipmentStore({lang,onPurchase}){
 const h=React.createElement,en=lang==="en",idx=en?1:0;
 const [state,set]=React.useState(null),[error,fail]=React.useState(""),[busy,lock]=React.useState(false);
 async function fetchItems(item){
 lock(true);fail("");
 try{const r=await db.rpc("app_timed_expedition",item?{p_action:"buy",p_tactic:item}:{});
 if(r.error)throw r.error;set(r.data);if(item)onPurchase?.(r.data,item);
 }catch(e){fail(e.message)}finally{lock(false)}}
 React.useEffect(()=>{fetchItems()},[]);
 return h("section",{className:"field-picker"},h("h3",null,en?"Field equipment":"Equipamentos de campo"),
 h("p",null,en?"Permanent accessories. Bring one per outing.":"Acessórios permanentes. Leve um por saída."),
 state&&Object.keys(expeditionGear).slice(1).map((id,i)=>h("div",{key:id,className:"field-summary"},h("span",null,expeditionGear[id][idx]," · ",(en?["+5 min, +3 pp","−5 min, −3 pp","Reveals a strategy clue"]:["+5 min, +3 p.p.","−5 min, −3 p.p.","Revela uma pista de estratégia"])[i]),state.owned.includes(id)?h("strong",null,en?"Owned":"Adquirido"):h("button",{disabled:busy,onClick:()=>fetchItems(id)},(en?"Buy · ":"Comprar · ")+state.price+(en?" coins":" moedas")))),
 error&&h("p",{role:"alert"},error," ",h("button",{onClick:()=>fetchItems()},en?"Retry":"Atualizar")))}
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
const FIELD_PALETTES={
 "Pantanal":["#b1dad8","#749d80","#428481","wet"],"Amazônia":["#aad4bd","#4d8268","#275d4b","forest"],
 "Mata Atlântica":["#bddae1","#668f92","#326d62","mountain"],"Cerrado":["#f5d8a2","#b79361","#88894e","savanna"],
 "Caatinga":["#efd0a4","#be8c60","#a36d46","cactus"],"Pampa":["#d3e2d7","#a9b988","#799666","grass"]
};
function FieldScene({biome,gear,character,active,departure,fog,lang}){
 const h=React.createElement,[sky,hills,ground,kind]=FIELD_PALETTES[biome]||FIELD_PALETTES.Pantanal;
 const flora=Array.from({length:22},(_,i)=>{let x=i*32,y=100+(i*17%20);
 const path=kind==="cactus"?"M0 0v-31h4v16h5v-9h3v13H4V0z":kind==="grass"||kind==="wet"?"M0 0l-7-15 8 8 4-16 1 19 8-9-8 14z":kind==="savanna"?"M0 0l3-21-14-3-8-9 15-5 13 3 16-2 5 7-8 6-14 2-3 22z":"M0 0v-15q-18 0-16-15-3-14 8-17 5-14 17-6 15-2 14 12 12 15-5 24l-13 2V0z";
 return h("path",{key:i,d:path,transform:"translate("+x+" "+y+") scale("+(.55+i%4*.16)+")",fill:hills})});
 const cls="field-scene"+(fog?" foggy":"")+(departure?" depart "+(active?.preparation?.weather||""):"");
 return h("figure",{className:cls},h("svg",{viewBox:"0 0 680 150",preserveAspectRatio:"xMidYMid slice","aria-hidden":true},
 h("rect",{width:680,height:150,fill:sky}),h("circle",{cx:546,cy:32,r:17,fill:"#fff1c3"}),
 h("path",{d:kind==="mountain"?"M0 100L100 45 160 88 300 24 390 78 490 38 680 92V150H0Z":"M0 95Q125 48 233 82T472 78T680 83V150H0Z",fill:hills,opacity:.55}),
 flora,h("path",{d:"M0 118Q165 96 310 108T680 102V150H0Z",fill:ground}),
 h("path",{d:"M310 106q65 4 23 14t65 30h-94q-23-15 13-24t-7-20",fill:kind==="wet"?"#9bd1cd":"#dec89b",opacity:.8})),
 (!active||departure)&&h("div",{className:"field-walker"},h(PixelCharacter,{cfg:character,scale:3}),h("span",{className:"gear-prop","aria-hidden":true},({basic:"📷",tripod:"📷",monopod:"📷",binoculars:h("svg",{viewBox:"0 0 32 24",width:26,height:20,fill:"none"} ,h("path",{d:"M4 13 8 4h5v10h6V4h5l4 9v6H4Z",fill:"#43534b",stroke:"#17251d",strokeWidth:2}),h("path",{d:"M13 9h6",stroke:"#c1bf91",strokeWidth:3}),[8,24].map(x=>h("circle",{key:x,cx:x,cy:17,r:6,fill:"#8ed2da",stroke:"#293a32",strokeWidth:3})))})[gear]),(gear==="tripod"||gear==="monopod")&&h("i",{className:"stand "+gear})),
 h("figcaption",null,biome+" · "+(expeditionGear[gear]||expeditionGear.basic)[lang==="en"?1:0]));
}

function FieldExpedition({lang,openCollection,onChanged,character,initialTrail}) {
  const h=React.createElement, en=lang==="en", t=(pt,eg)=>en?eg:pt, label=pair=>pair[en?1:0];
  const [state,setState]=React.useState(null),[busy,setBusy]=React.useState(false),[error,setError]=React.useState(false);
  const [trail,setTrail]=React.useState(initialTrail||"river"),[gear,setGear]=React.useState("basic"),[strategy,setStrategy]=React.useState("wait"),[weather,setWeather]=React.useState("detour"),[quote,setQuote]=React.useState(null),[retry,refresh]=React.useReducer(n=>n+1,0),[clock,setClock]=React.useState(Date.now);
  const pending=React.useRef(false),offset=React.useRef(0),request=React.useRef(null);
  const [departure,setDeparture]=React.useState(null);
  React.useEffect(()=>{if(!departure)return;const id=setTimeout(()=>setDeparture(null),1100);return()=>clearTimeout(id)},[departure]);
  async function visit(action="status",choice=null) {
    if(pending.current)return;pending.current=true;if(action!=="sync"){setBusy(true);setError(false);}
    try {
      let args={};
      if(action==="start"){
        if(!request.current)request.current=crypto.randomUUID();
        args={p_action:"start_v2",p_id:request.current,p_trail:route.id,p_tactic:[strategy,gear,weather].join('/')};
      } else if(action==="decide")args={p_action:action,p_id:state.active.id,p_tactic:choice};
      else if(action==="reveal")args={p_action:action,p_id:state.active.id};
      const {data,error}=await db.rpc("app_timed_expedition",args);
      if(error||!data)throw Error();
      if(action==='start' && data.active?.id===args.p_id){setDeparture(data.active.id);window.dispatchEvent(new Event('wl-expedition-start'))}
      if(action==="decide"||action==="reveal")window.dispatchEvent(new Event("wl-expedition-start"));
      request.current=null;offset.current=Date.parse(data.now)-Date.now();setClock(Date.now()+offset.current);setState(data);
    }catch{if(action!=="sync")setError(true);}finally{pending.current=false;setBusy(false);}
  }
  React.useEffect(()=>{visit();const tick=setInterval(()=>setClock(Date.now()+offset.current),1000);return ()=>clearInterval(tick);},[]);
  const expired=state && clock>=Date.parse(state.reset);
  React.useEffect(()=>{if(expired)visit();},[expired]);
  const routes=state?.routes||[],route=routes.find(r=>r.id===trail)||routes[0],active=state?.active;
  React.useEffect(()=>{if(!active?.id||active.event)return;const sync=()=>{if(!document.hidden&&!pending.current)visit("sync")};const timer=setInterval(sync,30000);document.addEventListener("visibilitychange",sync);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",sync)}},[active?.id,active?.event]);
  const biomes=[...new Set(routes.map(r=>r.biome))];
  const activeRoute=routes.find(r=>r.id===active?.trail);
  const title=id=>FIELD_TRAILS[id]?label(FIELD_TRAILS[id]):id;
  const seconds=active?Math.max(0,Math.ceil((Date.parse(active.ready)-clock)/1000)):0;
  const lens=state?.finished>=3;
  const key=[route?.id,strategy,gear,weather].join('/');
  const preview=quote?.key===key?quote.data:null;
  React.useEffect(()=>{let live=true;if(!route||active||state.used>=3)return;
   db.rpc("app_timed_expedition",{p_action:"preview",p_trail:route.id,p_tactic:[strategy,gear,weather].join("/")}).then(r=>{if(live)setQuote({key,data:r.data?.preview||null,error:!!r.error})}).catch(()=>{if(live)setQuote({key,error:true})});return ()=>{live=false}
  },[key,active?.id,state?.used,retry]);
  const activeGear=active?.tactic?.replace(/^kit_/,"");
  return h("section",{className:"panel field-page"},
    h("h2",null,t("Expedição fotográfica","Photo expedition")),
    route && h(FieldScene,{biome:(activeRoute||route).biome,gear:active?.preparation?.gear||gear,character,active,departure:!!departure&&departure===active?.id,fog:active?.event==="fog",lang}),
    state && h("div",{className:"field-summary"},h("strong",null,Math.max(0,3-state.used)+"/3 "+t("saídas hoje","outings left today")),
      h("span",null,lens?t("Teleobjetiva equipada","Telephoto lens equipped"):t("Câmera básica","Basic camera"))),
    state && !lens && h("p",{className:"muted"},t("Teleobjetiva após três saídas concluídas","Telephoto lens after three completed outings")+" · "+state.finished+"/3"),
    state && !active && state.used<3 && route && h("fieldset",{disabled:busy},h("legend",null,t("Preparar saída","Plan outing")),
      h("div",{className:"field-controls"},
        h("label",null,t("Bioma","Biome"),h("select",{value:route.biome,onChange:e=>setTrail(routes.find(r=>r.biome===e.target.value).id)},biomes.map(b=>h("option",{key:b},b)))),
        h("label",null,t("Trilha","Trail"),h("select",{value:route.id,onChange:e=>setTrail(e.target.value)},routes.filter(r=>r.biome===route.biome).map(r=>h("option",{key:r.id,value:r.id},title(r.id))))),
        h("label",null,t("Equipamento de campo","Field equipment"),h("select",{value:gear,onChange:e=>setGear(e.target.value)},Object.entries(expeditionGear).filter(([id])=>id==="basic"||state.owned.includes(id)).map(([id,pair])=>h("option",{key:id,value:id},label(pair))))),
        h("label",null,t("Estratégia","Strategy"),h("select",{value:strategy,onChange:e=>setStrategy(e.target.value)},Object.entries(fieldStrategies).map(([id,pair])=>h("option",{key:id,value:id},label(pair)))))),
      preview?.hint && h("p",null,t("Pista dos binóculos","Binocular clue")+" · "+label(fieldStrategies[preview.hint])),
      preview && h("p",null,t("Conhecimento regional","Regional knowledge")+" · "+preview.hits+" "+t("acertos distintos","distinct correct answers")+" · +"+preview.knowledge+" p.p."),
      preview && h("details",null,h("summary",null,t("Composição da chance","Chance breakdown")),h("p",null,[route.base+"% "+t("base","base"),preview.strategy_bonus+" "+t("estratégia","strategy"),preview.gear_bonus+" "+t("equipamento","gear"),preview.knowledge+" quiz",(lens?10:0)+" "+t("teleobjetiva","telephoto"),(preview.fog&&weather==="detour"?-2:0)+" "+t("clima","weather")].join(" · "))),
      quote?.key===key&&quote.error&&h("button",{onClick:refresh},t("Consultar previsão novamente","Retry forecast")),
      h("div",{className:"field-row"},h("strong",null,preview?preview.chance+"% · "+preview.minutes+" min":t("Consultando previsão…","Checking forecast…")),
        h("button",{disabled:!preview,onClick:()=>visit("start")},t("Iniciar expedição","Start expedition")))),
    state && !active && !routes.length && h("p",null,t("Nenhuma trilha disponível agora.","No trails available right now.")),
    !active && h(EquipmentStore,{lang,onPurchase:(data,item)=>{setState(data);setGear(item);onChanged?.()}}),
    active && h("div",{className:"field-picker"},h("h3",null,[activeRoute?.biome,title(active.trail)].filter(Boolean).join(" · ")),
      h("p",null,[active.preparation?label(expeditionGear[active.preparation.gear])+" · "+label(fieldStrategies[active.preparation.strategy]):activeGear && FIELD_GEAR[activeGear] && label(FIELD_GEAR[activeGear]),active.chance+"%"].filter(Boolean).join(" · ")),
      !departure && h("button",{className:"ghost",onClick:()=>setDeparture(active.id)},t("Rever partida","Replay departure")),
      active.event ? h("div",{role:"status"},h("h3",null,active.event==="rain"?t("Começou a chover na trilha","Rain on the trail"):t("A neblina chegou à trilha","Fog on the trail")),
      h("button",{disabled:busy,onClick:()=>visit("decide","wait")},t("Esperar (+5 min)","Wait (+5 min)"))," ",
      h("button",{disabled:busy,onClick:()=>visit("decide","detour")},t("Mudar de ponto (−2 p.p.)","Change viewpoint (−2 pp)"))) :
      seconds>0?h("p",null,t("Volte para revelar o registro em ","Return to reveal the result in ")+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")):
      h("button",{disabled:busy,onClick:()=>visit("reveal")},t("Revelar registro","Reveal result"))),
    !active && state?.last && h("div",{role:"status"},h("h3",null,t("Última saída","Last outing")),state.last.card?h(React.Fragment,null,h("p",null,t("Carta adicionada à coleção","Card added to collection")+" · "+state.last.species),h("button",{onClick:openCollection},t("Ver coleção","View collection"))):h("p",null,t("O animal escapou da foto.","The animal slipped away."))),
    state?.used>=3 && h("p",null,t("As saídas se renovam à meia-noite, horário de Brasília.","Outings reset at midnight, Brasília time.")),
    busy && h("p",{role:"status"},t("Consultando diário…","Checking journal…")),
    error && h("p",{role:"alert"},t("Não foi possível consultar a expedição.","Could not retrieve the expedition.")," ",h("button",{onClick:()=>visit()},t("Consultar diário","Check journal"))));
}
