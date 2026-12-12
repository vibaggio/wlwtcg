/* Educational observation prompts only. Never infer a hidden encounter or issue gameplay actions. */
const fieldObservationTopics={
 river:[["Margens","Bank observation"],["Observe a lama e a vegetação próximas da água: marcas podem indicar passagem de animais, sem revelar qual deles.","Look at mud and vegetation near water: marks may indicate animal passage without identifying a species."]],
 forest:[["Estratos da mata","Forest layers"],["Observe o chão, os troncos e as copas. Diferentes animais utilizam diferentes alturas da mata.","Observe the ground, trunks and canopy. Animals use different forest layers."]],
 canopy:[["Sons da floresta","Forest sounds"],["Escutar vocalizações é uma forma de conhecer a fauna sem precisar se aproximar.","Listening to calls is a way to learn about wildlife without approaching."]],
 atlantic:[["Bordas e encostas","Edges and slopes"],["Observe mudanças na luz e na vegetação entre áreas abertas e fechadas.","Notice changes in light and vegetation between open and closed areas."]],
 savanna:[["Água e vegetação","Water and vegetation"],["Veredas ajudam a manter áreas úmidas no Cerrado. Observe a transição entre solo seco e úmido.","Palm wetlands sustain wet areas in the Cerrado. Observe the transition between dry and wet ground."]],
 scrub:[["Refúgios naturais","Natural shelter"],["Fendas, arbustos e sombra podem oferecer abrigo em ambientes secos.","Crevices, shrubs and shade can provide shelter in dry habitats."]],
 grassland:[["Horizontes abertos","Open horizons"],["Observe à distância e evite atravessar áreas de vegetação sensível.","Observe from a distance and avoid crossing sensitive vegetation."]]
};
const fieldObservationWeather={
 rain:[["Chuva","Rain"],["A chuva altera a visibilidade e a atividade de muitos animais. Na natureza, proteja o equipamento e evite áreas de risco.","Rain changes visibility and wildlife activity. In nature, protect equipment and avoid unsafe areas."]],
 fog:[["Neblina","Fog"],["A neblina reduz a visibilidade. A observação paciente e a atenção ao terreno são importantes.","Fog reduces visibility. Patient observation and attention to terrain are important."]]
};
function fieldObservationPrompt(trail,event){
 return (Object.hasOwn(fieldObservationWeather,event)?fieldObservationWeather[event]:null)||(Object.hasOwn(fieldObservationTopics,trail)?fieldObservationTopics[trail]:null);
}
function FieldObservation({trail,event,lang}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt,p=fieldObservationPrompt(trail,event);
 if(!p)return null;
 return h("aside",{className:"field-observation"},h("span",{className:"small muted"},t("Dica de observação · conteúdo educativo","Observation tip · educational content")),h("h4",null,p[0][en?1:0]),h("p",null,p[1][en?1:0]),h("small",null,t("Não é uma pista do animal sorteado e não altera o resultado.","Not a clue to the selected animal and does not change the result.")));
}
function FieldResultReflection({registered,lang}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 return h("aside",{className:"field-observation"},h("h4",null,t("Aprendizado de campo","Field learning")),h("p",null,registered?t("Uma fotografia registra um instante. Respeitar a distância e o ambiente é parte da observação responsável.","A photograph captures a moment. Respecting distance and habitat is part of responsible observation."):t("Nem toda saída termina com uma fotografia. A natureza tem seu próprio ritmo; observe sem perseguir os animais.","Not every outing ends with a photograph. Nature has its own pace; observe without pursuing animals.")));
}

/* Retrospective educational review of a completed outing. No claim of reading,
   identifying wildlife, or observing actual signs. Weather only with a recorded decision. */
function fieldHistoryTopics(trail,event,decision){
 const topics=[];
 const route=fieldObservationPrompt(trail,null);
 if(route)topics.push(route);
 if((decision==="wait"||decision==="detour")&&Object.hasOwn(fieldObservationWeather,event))topics.push(fieldObservationWeather[event]);
 return topics;
}
function FieldHistoryObservation({trail,event,decision,registered,lang}){
 const h=React.createElement,en=lang==="en",t=(pt,eg)=>en?eg:pt;
 if(typeof registered!=="boolean")return null;
 const topics=fieldHistoryTopics(trail,event,decision);
 if(!topics.length)return null;
 return h("details",{className:"field-observation"},
 h("summary",null,t("Revisar observações ecológicas","Review ecological observations")),
 h("p",{className:"small muted"},t("Conteúdo educativo relacionado a esta saída concluída. Não comprova avistamentos nem leitura anterior das dicas.","Educational content related to this completed outing. It does not establish wildlife sightings or previous reading of tips.")),
 ...topics.map((p,i)=>h("div",{key:i},h("h4",null,p[0][en?1:0]),h("p",null,p[1][en?1:0]))),
 h(FieldResultReflection,{registered,lang}));
}
