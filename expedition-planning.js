/* Presentation only. The server remains authoritative for availability, chance and duration. */
const expeditionTrailNotes={
 river:["Margens de rios e canais, com água e vegetação ribeirinha.","Riverbanks and channels, with water and riparian vegetation."],
 forest:["Vegetação ribeirinha, com sombra e diferentes estratos de mata.","Riparian vegetation, shade and different forest layers."],
 canopy:["Estratos arbóreos da floresta; observe também acima da linha dos olhos.","Forest canopy layers; look above eye level too."],
 atlantic:["Encostas e ambientes florestais de serra.","Mountain slopes and forest habitats."],
 savanna:["Ambiente úmido do Cerrado, frequentemente associado a buritis.","A Cerrado wetland habitat often associated with buriti palms."],
 scrub:["Vegetação sazonalmente seca, arbustos e áreas abertas.","Seasonally dry vegetation, shrubs and open areas."],
 grassland:["Campos com vegetação baixa e horizontes amplos.","Grasslands with low vegetation and wide horizons."]
};
const expeditionGearNotes={
 basic:["Sem modificador de equipamento.","No equipment modifier."],
 tripod:["+3 pontos percentuais de chance; +5 minutos.","+3 percentage points to chance; +5 minutes."],
 monopod:["−3 pontos percentuais de chance; −5 minutos.","−3 percentage points to chance; −5 minutes."],
 binoculars:["Revela a pista de estratégia, sem bônus direto de chance.","Reveals the strategy clue, with no direct chance bonus."]
};
const expeditionStrategyNotes={
 wait:["Observe um ponto com paciência.","Watch one spot patiently."],
 observe:["Explore visualmente sem se aproximar.","Scan visually without approaching."],
 approach:["Mude de ponto de observação, sem perseguir animais.","Change viewpoint without pursuing animals."]
};
function expeditionPreviewFor(quote,key,route,gear,strategy,weather){
 const p=quote?.key===key&&!quote.error?quote.data:null;
 return p&&p.trail===route?.id&&p.gear===gear&&p.strategy===strategy&&p.weather===weather&&Number.isFinite(p.chance)&&p.chance>=0&&p.chance<=100&&Number.isFinite(p.minutes)&&p.minutes>0?p:null;
}
function expeditionGoalSummary(target,species,deposits,biome){
 if(!target||!biome)return null;
 const goal=calculateAlbumGoal(target,species,deposits);
 if(!goal.selected.length)return null;
 const missing=goal.missing.filter(sp=>(sp.biomes?.length?sp.biomes:sp.primary_biome?[sp.primary_biome]:[]).includes(biome));
 return {title:goal.group==="species"?goal.selected[0].common_name:goal.key,remaining:goal.missing.length,compatible:missing.length,names:missing.slice(0,3).map(sp=>sp.common_name)};
}
function ExpeditionGoalGuide({userId,target,biome,lang}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 const [state,setState]=React.useState(null);
 const key=JSON.stringify([userId,target,biome]);
 React.useEffect(()=>{let live=true;setState(null);if(!userId||!target||!biome)return;
 Promise.all([goalReadAll("v_species_catalog","species_id,common_name,biomes,primary_biome,family",["species_id"]),goalReadAll("album_entries","species_id,biome",["id"],userId)])
 .then(([catalog,entries])=>{if(live)setState({key,summary:expeditionGoalSummary(target,catalog.data,entries.data,biome)})}).catch(()=>{if(live)setState({key,error:true})});
 return()=>{live=false};
 },[key]);
 if(!target||state?.key!==key)return null;
 if(state.error)return h("p",{className:"small muted"},t("Não foi possível consultar a meta. A expedição continua disponível.","Could not check your goal. Expedition remains available."));
 const g=state.summary;if(!g)return null;
 return h("aside",{className:"expedition-goal-guide"},h("strong",null,t("Meu objetivo","My goal")+" · "+g.title),h("p",null,!g.remaining?t("Objetivo já concluído.","Goal already completed."):g.compatible?g.compatible+" "+t("espécies pendentes associadas a este bioma","pending species associated with this biome")+(g.names.length?" · "+g.names.join(", "):""):t("Nenhuma espécie pendente associada a este bioma.","No pending species associated with this biome.")),h("small",null,t("Compatibilidade de bioma, não de trilha. Não garante encontrar uma espécie.","Biome compatibility, not trail compatibility. Does not guarantee a species encounter.")));
}
function ExpeditionForecast({preview,route,lang,lens}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 if(!preview)return null;
 const points=(n)=>Number.isFinite(n)?(n>0?"+":"")+n+" "+t("p.p.","pp"):"—";
 return h("section",{className:"expedition-forecast","aria-label":t("Previsão da saída","Outing forecast")},
 h("div",{className:"expedition-metrics",role:"status","aria-live":"polite"},
 h("div",null,h("small",null,t("Chance de registro","Capture chance")),h("strong",null,preview.chance+"%")),
 h("div",null,h("small",null,t("Duração prevista","Estimated duration")),h("strong",null,preview.minutes+" min"))),
 h("progress",{value:preview.chance,max:100,"aria-label":t("Chance de registro","Capture chance")}),
 h("p",{className:"small muted"},t("Previsão do servidor. Eventos durante a saída podem alterar o tempo ou a chance. Não é a chance de encontrar uma espécie específica.","Server forecast. Events may change time or chance. This is not the chance of finding a particular species.")),
 h("details",null,h("summary",null,t("Entenda sua previsão","Understand your forecast")),
 h("dl",{className:"expedition-breakdown"},
 ...[[t("Base da trilha","Trail base"),route.base+"%"],[t("Estratégia","Strategy"),points(preview.strategy_bonus)],[t("Equipamento","Equipment"),points(preview.gear_bonus)],[t("Conhecimento regional","Regional knowledge"),points(preview.knowledge)],[t("Teleobjetiva","Telephoto lens"),points(lens?10:0)],[t("Clima na previsão","Forecast weather"),points(preview.fog&&preview.weather==="detour"?-2:0)]].flatMap(([k,v])=>[h("dt",{key:k},k),h("dd",{key:k+"v"},v)]))));
}
