// Profile UI mounted only when the server supplies the versioned showcase.
window.EmaeVitrine=(()=>{
'use strict';
// Shared vector symbols. Button names are real text or explicit accessible labels.
const {createElement:h,Fragment:F,useState:state,useLayoutEffect:layout,useRef:ref}=React;
const paths={
 leaf:'M20 3C9 3 3 8 4 18c9 2 16-3 16-15ZM2 22 17 6M9 15l-1-5m5 1 4 1',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 moon:'M21 14A9 9 0 0 1 10 3a9.25 9.25 0 1 0 11 11ZM17 3v6m-3-3h6',
 gear:'m10 2-.7 2.3-2 .9-2.2-1-2.4 4 1.9 1.7v4.2l-1.9 1.7 2.4 4 2.2-1 2 .9L10 22h4l.7-2.3 2-.9 2.2 1 2.4-4-1.9-1.7V9.9l1.9-1.7-2.4-4-2.2 1-2-.9L14 2Zm5.3 10a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
 present:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13m0-13C11-1 1 3 6 7q2 1 6 1Zm0 0c1-9 11-5 6-1q-2 1-6 1Z',
 edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4M4 16l4 4',
 eye:'M2 12Q12-3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 cabin:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7M4 21h16M15 5V3h3v5',
 portrait:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v4m-5 2 2-2h6l2 2Z',
 book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15',
 paw:'M7 14q5-7 10 0 6 10-5 6-11 4-5-6ZM5 10a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 5 10ZM22.4 10a1.7 2.3 0 1 1-3.4 0 1.7 2.3 0 1 1 3.4 0ZM10 6a1.7 2.6 0 1 1-3.4 0 1.7 2.6 0 1 1 3.4 0Zm7.4 0A1.7 2.6 0 1 1 14 6a1.7 2.6 0 1 1 3.4 0Z',
 star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.3-6 3.3 1-7-5-5 7-1Z',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 mountain:'M2 19 10 5l5 8 3-4 5 10H2Zm5-9 2 2 2-2 2 1',
 feather:'m3 21 13-13M6 18Q5 4 18 3q4 0 3 5l-1 4-6 2 4 1q-3 4-12 3Z',
 check:'m4 12 5 5L20 6',back:'M21 12H4m7-7-7 7 7 7',next:'m9 5 7 7-7 7',close:'M5 5l14 14M5 19 19 5',
 reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
 pin:'M12 22Q4 14 4 9a8 8 0 0 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 phone:'M6 2h12v20H6Zm5 17h2',desktop:'M2 3h20v14H2Zm10 14v4m-5 0h10',
 sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 cards:'m3 14 2-10 8 1m-6 14 1-12 9 1m-6 13 1-10 9 1-1 10z',
 plus:'M4 12h16M12 4v16',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
};
function icon(id,size=20,fill='none'){
 return h('svg',{width:size,height:size,viewBox:'0 0 24 24',strokeWidth:1.8,stroke:'currentColor',fill,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,className:'ep-icon'},h('path',{d:paths[id]}))
}
const metals={
 diamond:['#458591','#7ee7ee','#edffff','#aeffff','#296076'],
 gold:['#ad6121','#f3bd56','#fff4b7','#ffdf83','#834715'],
 silver:['#668596','#bdcfda','#faffff','#d9eef5','#516477'],
 bronze:['#954530','#d58a56','#ffdeb6','#ffc49a','#84442b']
};
function Medal({entry}){
 const [id,,sign,tier,tone]=entry,uid=React.useId().replace(/:/g,'x'),colors=metals[tier];
 return h('svg',{viewBox:'0 0 80 86',className:'ep-medal','aria-hidden':true},
  h('defs',null,h('linearGradient',{id:uid,x1:0,y1:0,x2:'.55',y2:1},colors.map((c,k)=>h('stop',{key:k,offset:[0,.19,.43,.71,1][k],stopColor:c})))),
  h('g',{strokeWidth:1.5,stroke:'#30230e90'},[1,-1].map(s=>h('g',{key:s,transform:s===1?'':'translate(80 0) scale(-1 1)'},
   h('path',{d:'M19 46 8 79 24 75 33 85 42 53Z',fill:tone}),h('path',{d:'M24 47 14 76M37 51 30 80',stroke:colors[3],opacity:.85})))),
  h('circle',{cx:40,cy:37,r:35,fill:'url(#'+uid+')',stroke:colors[4],strokeWidth:2}),
  h('circle',{cx:40,cy:37,r:30,stroke:colors[4],fill:'none',strokeWidth:2,strokeDasharray:'1 3'}),
  h('circle',{cx:40,cy:37,r:26,stroke:colors[2],fill:tone,strokeWidth:2}),
  h('path',{d:paths[sign],transform:'translate(23 20) scale(1.42)',stroke:colors[2],fill:'none',strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round'}),
  h('path',{d:'M40 58l3 5-3 5-3-5z',fill:colors[2]}))
}
function Art({code,stage=5}){
 const canvas=ref(null);
 layout(()=>{if(code!=='g27')EmaeDiscoveryArt(canvas.current,code,stage)},[code,stage]);
 return h('span',{className:'ep-art','aria-hidden':true},code==='g27'?h(EmaeGuardianArt.Frame,{stage}):h('canvas',{width:124,height:82,ref:canvas}))
}
function Plot({model}){
 const canvas=ref(null);
 layout(()=>{EmaeStationArt(canvas.current,model)},[JSON.stringify(model)]);
 return h('canvas',{width:360,height:162,ref:canvas,className:'ep-land rz-land','aria-hidden':true})
}

function button(cls,label,action,props={}){
 return h('button',{type:'button',className:cls,onClick:action,...props},label)
}
function tool(sign,label,action,extra='',props={}){
 return button('ep-tool '+extra,icon(sign),action,{title:label,'aria-label':label,...props})
}
function word(sign,label){return h(F,null,icon(sign,18),h('span',null,label))}
const popup={'aria-haspopup':'dialog'};
function switcher(mode,set,t){
 return h('div',{className:'ep-switch',role:'group','aria-label':t('Enquadramento','View')},
  [['station','cabin',t('Estação','Station')],['portrait','portrait',t('Retrato','Portrait')]].map(([id,s,label])=>
   button('',word(s,label),()=>set(id),{key:id,'aria-pressed':mode===id})))
}
function Progress({stats,open,guest,t}){
 if(!stats.length)return null;
 return h('section',{className:'ep-progress','aria-label':t('Progresso','Progress')},
  stats.map(([s,name,count,sub,tag],i)=>{
   const content=h(F,null,h('span',{className:'ep-stat-icon'},icon(s,24)),
    h('span',{className:'ep-stat-copy'},h('span',null,name),h('span',{className:'ep-numbers'},h('strong',null,count,h('small',null,sub)),h('span',null,tag))));
   return guest?h('div',{className:'ep-stat',key:name},content):button('ep-stat',content,()=>open('metric',i),{...popup,key:name})
  }))
}
function ChoiceIcon({entry,kind}){
 return kind==='seals'?h(FieldSeal,{code:entry[0]}):h(Medal,{entry})
}
function Case({data,guest,open,t,awards,seals,display,account,record,lang}){
 const {featured}=data;
 if(guest&&!featured.card&&!featured.medals.length&&!featured.seals.length)return null;
 function row(kind,title,all){
  const ids=featured[kind];
  if(guest&&!ids.length)return null;
  return h('div',{className:'ep-row'},
   h('h3',null,title),
   h('div',{className:'ep-icons '+kind},
    ids.map(id=>{
     const entry=all.find(m=>m[0]===id);if(!entry)return null;
     return button('ep-prize',h(ChoiceIcon,{kind,entry}),()=>open('detail',{kind,entry}),
      {key:id,...popup,'aria-label':entry[1],title:entry[1]})
    }),
    !guest&&ids.length<(kind==='medals'?5:3)&&tool('plus',t('Adicionar ','Add ')+title.toLowerCase(),()=>open('manage',kind),'ep-more',popup)))
 }
 return h('section',{className:'ep-case ep-panel','data-display':display},
  h('header',null,h('h2',null,guest?t('Vitrine','Showcase'):t('Minha vitrine','My showcase')),
    !guest&&button('ep-link',word('edit',t('Organizar','Arrange')),()=>open('manage','medals'),popup)),
  featured.card?button('ep-photo',h(Photo,{card:featured.card,t}),()=>open('photo',featured.card),popup):
   !guest&&button('ep-empty',word('plus',t('Destacar uma carta','Choose a favorite card')),()=>open('manage','card'),popup),
  row('medals',t('Insígnias','Insignias'),awards),row('seals',t('Selos','Seals'),seals),
  !guest&&record.is_me===true&&record.user_id&&record.user_id===account.session?.user?.id&&globalThis.EmaeExposicao&&
   h(EmaeExposicao,{key:record.user_id,owner:record.user_id,lang,onNavigate:account.onNavigate}))
}
function Segments({name,entries,choice,onPick}){
 return h('div',{className:'ep-segments',role:'group','aria-label':name},
  entries.map(([id,label])=>button('',label,()=>onPick(id),{key:id,'aria-pressed':id===choice})))
}
  const scenes = [
    ['Pantanal', 'Pantanal'],
    ['Mata', 'Forest'],
    ['Anoitecer', 'Nightfall'],
    ['Amazônia na chuva', 'Amazon rain'],
    ['Caatinga em flor', 'Caatinga in bloom'],
    ['Cerrado dourado', 'Golden Cerrado'],
    ['Pampa de geada', 'Frosty Pampa'],
    ['Serra das Araucárias', 'Araucaria highlands'],
    ['Manguezal ao luar', 'Moonlit mangrove'],
  ];
const sealText={
 founder:['Naturalista Fundador','Founding Naturalist','Jogou em três ou mais modos no Alfa Fechado, descobriu 30 espécies e colou pelo menos 10 no álbum. A onça-pintada marca os primeiros passos da comunidade.','Played at least three modes in closed alpha, discovered 30 species and added at least 10 to the album. The jaguar marks the community’s first steps.'],
 pioneer:['Naturalista Pioneiro','Pioneer Naturalist','Explorou pelo menos três modos em sete ou mais dias do Alfa Aberto e completou as metas de coleção.','Explored at least three modes over seven or more days of open alpha and met the collection goals.'],
 alpha:['Participação no alfa','Alpha participation','Ajudou a dar vida ao jogo desde os primeiros dias.','Helped bring the game to life in its first days.'],
 photo:['Fotografia parceira','Photography partner','Compartilhou uma fotografia com a comunidade.','Shared a photograph with the community.'],
 field:['Caderno de Campo','Field notebook','Contribuiu com observações para melhorar o jogo.','Contributed observations to improve the game.'],
 quiz:['Destaque do Quiz','Quiz highlight','Venceu o torneio de Quiz.','Won the quiz tournament.']
};
const symbols={arena:['trophy','#813738'],bioma:['leaf','#195841'],colecao:['cards','#295b76'],
 completo:['star','#704121'],especie:['paw','#465744'],familia:['feather','#663b30'],saber:['book','#514576']};
function readBadge(row,en){
 const [shape,tone]=symbols[row.icon]||symbols.completo;
 const metal=({bronze:'bronze',prata:'silver',ouro:'gold',diamante:'diamond'})[row.tier]||'bronze';
 return [row.id,FieldStudio.awardTitle(row.title,en),shape,metal,tone,row.description,insTierLabel(row.tier,en)]
}
function readSeal(id,en){
 const words=sealText[id];
 return words?[id,words[+en],words[2+Number(en)]]:[id,id,'']
}
function scores(r,t,en){
 const n=value=>Number(value).toLocaleString(en?'en-US':'pt-BR');
 const pos=value=>value==null?'':en?'#'+n(value):n(value)+'º lugar';
 return [
  r.distinct_species!=null&&r.total_species>0&&['paw',t('Espécies','Species'),n(r.distinct_species),'/'+n(r.total_species),
   Math.round(100*r.distinct_species/r.total_species)+'%',t('Espécies diferentes nas suas cartas e álbuns.','Distinct species in your cards and albums.')],
  r.education_points!=null&&['book',t('Conhecimento','Knowledge'),n(r.education_points),'',pos(r.knowledge_pos),
   t('Seus pontos e sua posição no ranking de conhecimento.','Your points and position in the knowledge ranking.')],
  r.ranked_rating!=null&&['trophy','Arena',n(r.ranked_rating),'',pos(r.arena_pos),t('Pontuação e posição na Arena.','Your rating and rank in the Arena.')]
 ].filter(Boolean)
}
function Picture({data,mode}){
 const {wear,station,character,caption,still,t}=data;
 const cfg={...character,camera:wear.camera},scene=FieldStudio.sceneOf(cfg);
 const portrait=mode==='portrait';
 const visitor=FieldRewards.entries[wear.visitor]?.name[+data.en];
 const label=portrait?[t('Retrato','Portrait'),data.sceneName,visitor]:
  [caption,station.night?t('Noite','Night'):t('Dia','Day'),data.plantName,data.phase,data.resident,visitor];
 return h('div',{className:portrait?'ep-image fs-postcard':'ep-image',role:'img','aria-label':label.filter(Boolean).join(' · ')},
  portrait?h(F,null,h(FieldSprites.Pixel,{className:'fs-land',token:scene,draw:()=>fieldPostcard(scene)}),
   h('span',{className:'fs-shadow'}),h(FieldSprites.Character,{cfg})):
   h(Plot,{model:{...station,guardian:data.guardian?.id,character:cfg,visitor:wear.visitor,cover:true}}),
  h(FieldRewardArt.Layer,{visitor:portrait?wear.visitor:null,effect:wear.effect,scene:portrait?scene:station.night?2:0,still}))
}
function Nameplate({data,guest,open}){
 const {wear,t,en,guardian,station}=data;
 const portrait=h(FieldSprites.Portrait,{akey:data.avatar,frame:wear.frame,stage:wear.stage,size:84,still:data.still});
 const biome=guardian?.name||(station?(station.habitat==='mata'?t('Mata Atlântica','Atlantic Forest'):'Pantanal'):'');
 const title=FieldRewards.entries[wear.title]?.name[+en];
 const stamp=FieldRewards.entries[wear.stamp]?.name[+en];
 const subtitle=guardian?t('Guardião '+(['mata','amazonia','caatinga'].includes(guardian.id)?'da ':'do ')+biome,biome+' Guardian'):biome;
 return h('div',{className:'ep-nameplate'},
  guest?h('div',{className:'ep-face'},portrait):
   button('ep-face',portrait,()=>open('avatar'),{...popup,'aria-label':t('Escolher avatar','Choose avatar')}),
  h('div',{className:'ep-who'},
   h('div',{className:'ep-name'},h('h2',null,h('bdi',null,data.name)),
    h('span',{className:'ep-level'},t('Nível ','Level ')+data.level),
    stamp&&h('span',{className:'ep-stamp',title:stamp,role:'img','aria-label':stamp},h(FieldRewardArt.Icon,{item:wear.stamp}))),
   (title||biome)&&h('div',{className:'ep-sub'},icon('leaf',17),title?[title,biome].filter(Boolean).join(' · '):subtitle),
   window.EmaeRios&&wear.signature&&h(EmaeRios.Signature,{item:wear.signature,still:data.still})))
}
function Frame({data,mode,set,open,guest,changeTime,pin,busy}){
 const {t,station,cover}=data,portrait=mode==='portrait',chosen=cover===mode;
 return h('section',{className:'ep-frame','aria-label':portrait?t('Retrato','Portrait'):t('Estação de Campo','Field station')},
  h('div',{className:'ep-canvas'},
   h(Picture,{data,mode}),
   button('ep-hit ep-hit-bg',null,()=>open('contemplate'),{...popup,'aria-label':portrait?t('Ampliar retrato','Enlarge portrait'):t('Contemplar estação','View station')}),
   !portrait&&button('ep-hit ep-hit-person',null,e=>{
    if(!e.detail)e.currentTarget.closest('.ep-frame').querySelector('.ep-switch button:last-child').focus({preventScroll:true});
    set('portrait')
   },{'aria-label':t('Ver personagem de perto','View character up close')}),
   !guest&&tool('star',chosen?t('Alterar capa do perfil','Change profile cover'):t('Usar como capa do perfil','Set as profile cover'),pin,
    'ep-float ep-pin',{'aria-pressed':chosen,disabled:busy}),
   !guest&&!portrait&&tool(station.night?'sun':'moon',station.night?t('Prévia de dia','Day preview'):t('Prévia à noite','Night preview'),changeTime,'ep-float'),
   h('span',{className:'ep-caption','aria-hidden':true},icon(portrait?'camera':'pin',15),portrait?data.sceneName:data.caption)),
  h('div',{className:'ep-framebar'},switcher(mode,set,t),
   button('ep-see',word('expand',t('Contemplar','Expand')),()=>open('contemplate'),{...popup,'aria-label':t('Contemplar em tela cheia','Expand to full screen')})))
}
function CoverPhoto({card,t}){
 const [failed,fail]=state('');
 const x=card.focal_x??50,y=card.focal_y??35;
 return card.image_url&&card.image_available!==false&&failed!==card.image_url?
  h(globalThis.EmaeMedia?.Thumb||'img',{src:card.image_url,alt:'',loading:'lazy',decoding:'async',referrerPolicy:'no-referrer',
   style:{objectPosition:x+'% '+y+'%'},onError:()=>fail(card.image_url)}):
  h('span',{className:'ep-no-photo',role:'img','aria-label':t('Foto indisponível','Photo unavailable')},icon('leaf',36))
}
function Photo({card,t}){
 return h(F,null,h(CoverPhoto,{card,t}),h('span',{className:'ep-photo-fade'}),
  h('span',{className:'ep-photo-label'},icon('star',13,'currentColor'),t('Carta favorita','Favorite card')),
  h('span',{className:'ep-caption-photo'},h('strong',null,card.common_name),h('i',null,card.scientific_name),
   h('small',null,[serialOf(card)?'#'+serialOf(card):t('Sem número','Unnumbered'),card.photographer&&'© '+cardAuthor(card.photographer)].filter(Boolean).join(' · '))),
  h('span',{className:'ep-photo-arrow'},icon('expand',18)))
}
function Book({id,title,summary,launch,stage,art,busy}){
 return button('ep-book ep-'+id,h(F,null,h(Art,{code:art||id,stage}),
  h('span',null,h('strong',null,title),h('small',null,summary)),icon('next',19)),launch,{...popup,disabled:busy})
}
// Dialogs keep the game's existing layout and event handlers. Only the three
// launch buttons are mounted inside the showcase using the same React context.
function Journey({account,lang,character,onStation,slots}){
 const entry=id=>info=>ReactDOM.createPortal(h(Book,{...info,id}),slots[id]);
 const actor=account.session.user.id;
 return h(F,null,
  window.EmaeDiscoveries&&h(EmaeDiscoveries,{lang,renderEntry:entry('field')}),
  window.EmaeHorizons&&h(EmaeHorizons,{lang,actor,character,onStation,renderEntry:entry('explore')}),
  window.EmaeGuardians&&h(EmaeGuardians.Entry,{lang,place:'profile',renderEntry:entry('g27')}))
}
function ActionBar({t,busy,close,save,label,blocked=false,saving=busy}){
 return h('footer',{className:'ep-save'},
  button('ep-neutral',t('Cancelar','Cancel'),close,{disabled:busy}),
  button('ep-gold',saving?t('Salvando…','Saving…'):label,save,{disabled:busy||blocked}))
}
// Um fieldset tem uma caixa interna própria. Deixe a rolagem com o contêiner flexível.
function ScrollForm({busy,children}){
 return h('div',{className:'ep-scroll'},
  h('fieldset',{className:'ep-body',disabled:busy},children))
}
function Config({account,data,close,save,busy,lang,settings,live}){
 const {t}=data;
 const [draft,change]=state({...settings,animate:!live?.still});
 const [privacy,inspect]=state(false);
 if(privacy)return h('div',{className:'ep-body'},
  h('h3',null,t('Privacidade da coleção','Collection privacy')),
  h('p',null,t('Essa alteração é salva imediatamente e vale apenas para a coleção completa.','Changes here are saved immediately and only apply to your full collection.')),
  h(CardsPublicToggle,{session:account.session,lang}),
  button('ep-neutral',word('back',t('Voltar às preferências','Back to preferences')),()=>inspect(false)));
 const toggle=(key,label)=>h('label',{className:'ep-toggle'},label,
  h('input',{type:'checkbox',checked:draft[key],disabled:busy,onChange:e=>change({...draft,[key]:e.target.checked})}));
 return h(F,null,h(ScrollForm,{busy},
  account.section&&h('div',{className:'ep-shortcuts'},
   [['access',t('Acesso','Sign-in')],['family',t('Família','Family')]].map(([id,title])=>
    button('ep-neutral',title,()=>{close();account.section(id)},{key:id,disabled:busy}))),
  h('h3',null,t('Capa do perfil público','Public profile cover')),
  switcher(draft.cover,cover=>change({...draft,cover}),t),
  h('p',null,t('A estrela também define a primeira cena que suas visitas verão.','The star also sets the first view visitors see.')),
  h('div',{className:'ep-options'},toggle('show_stats',t('Mostrar progresso no perfil','Show progress on profile')),
   toggle('show_card',t('Mostrar minha carta favorita','Show my favorite card'))),
  h('p',null,t('Os rankings e as cartas em destaque da Coleção mantêm sua própria visibilidade.','Rankings and cards showcased in Collection keep their own visibility.')),
  button('ep-neutral',word('lock',t('Privacidade da coleção','Collection privacy')),()=>inspect(true),{disabled:busy}),
  live?.reduced?h('p',null,t('Movimento reduzido pelo sistema','Reduced motion by system setting')):live&&toggle('animate',t('Animações neste dispositivo','Animation on this device')),
  !account.section&&button('ep-neutral',word('gear',t('Editar conta','Edit account')),()=>{close();account.edit()},{disabled:busy}),
  account.navigation&&window.EmaeVersos&&button('ep-neutral',t('Meus versos','My card backs'),()=>{close();account.navigation.backs()},{disabled:busy})),
  h(ActionBar,{t,busy,close,label:t('Salvar preferências','Save preferences'),save:()=>{
   const {animate,...prefs}=draft;
   save(prefs,()=>{if(live&&!live.reduced&&animate===live.still)live.motion()})
  }}))
}
function serialOf(card){
 const value=String(card.serial_number??'').trim();
 return /^\d+$/.test(value)?value:''
}
async function inventoryPage(term,page,owner){
 const response=await fieldResult(db.rpc('app_vitrine_cards',{p_search:term,p_page:page}));
 const choices=fieldRows(response?.cards);
 const ids=choices.map(row=>row.card_id);
 if(ids.some(id=>!id)||new Set(ids).size!==ids.length)throw Error('invalid copies');
 if(!ids.length)return response;
 // A vitrine ordena as cópias, mas só a coleção traz emissão, acabamento e atributos.
 const rows=fieldRows(await fieldResult(db.from('v_card_full').select('*').in('card_id',ids)));
 if(!await emaeSessionMatches(owner))throw Error('session');
 const byId=new Map();
 for(const row of rows){
  if(!ids.includes(row.card_id))continue;
  if(byId.has(row.card_id)||row.owner_id!==owner)throw Error('invalid copy');
  byId.set(row.card_id,row);
 }
 const cards=choices.flatMap(choice=>{
  const row=byId.get(choice.card_id);
  return row?[globalThis.EmaeMedia?.card?.(row,choice)||{...row,image_url:null,photographer:null}]:[];
 });
 if(!cards.length)throw Error('missing cards');
 return {...response,cards}
}
function Inventory({t,en,selected,choose,owner}){
 const [query,type]=state(''),[term,search]=state(''),[page,go]=state(0);
 React.useEffect(()=>{
  const timer=setTimeout(()=>{search(query.trim().replace(/^#(?=\d+$)/,''));go(0)},280);
  return ()=>clearTimeout(timer)
 },[query]);
 const result=useFieldProfile(()=>inventoryPage(term,page,owner),JSON.stringify([owner,page,term]));
 const entries=result.data?.cards;
 return h(F,null,
  h('label',{className:'ep-find'},t('Buscar espécie ou número','Find species or number'),
   h('input',{type:'search',value:query,maxLength:80,onChange:e=>type(e.target.value)})),
  selected&&button('ep-neutral',word('close',t('Retirar ','Remove ')+selected.common_name),()=>choose(null)),
  h(FieldStatus,{state:result,en}),
  entries&&!entries.length&&h('p',null,t('Nenhuma carta encontrada.','No cards found.')),
  h('div',{className:'ep-choices ep-card-choices'},entries?.map(row=>{
   const active=row.card_id===selected?.card_id;
   const serial=serialOf(row);
   const label=[row.common_name,row.scientific_name,serial?'#'+serial:t('Sem número','Unnumbered')].filter(Boolean).join(' · ');
   return h('div',{className:'ep-copy',key:row.card_id},
    h('div',{'aria-hidden':true},h(CardFace,{c:serial?row:{...row,serial_number:null},lang:en?'en':'pt'})),
    button('ep-pick',active&&h('span',{className:'ep-count'},icon('check',16)),
     ()=>choose(active?null:row),{'aria-label':label,'aria-pressed':active}))
  })),
  (page>0||result.data?.more)&&h('div',{className:'ep-pager'},
   button('ep-neutral',t('Anterior','Previous'),()=>go(page-1),{disabled:page===0||result.loading}),
   h('span',null,page+1),button('ep-neutral',t('Próxima','Next'),()=>go(page+1),{disabled:!result.data?.more})))
}
function NaturalistProgress({t,en}){
 const [progress,set]=state(null);
 React.useEffect(()=>{
  let active=true;
  (async()=>{
   try{
    const {data,error}=await db.rpc('app_naturalist_progress');
    if(active)set(error||!data?false:data)
   }catch{if(active)set(false)}
  })();
  return ()=>{active=false}
 },[]);
 const phase=progress?.seal;
 const current=['founder','pioneer'].includes(phase);
 const goals=[
  ['days',t('Dias de jogo','Days played'),7],
  ['activities',t('Atividades','Activities'),24],
  ['modes',t('Modos com 3 atividades','Modes with 3 activities'),3],
  ['species',t('Espécies descobertas','Species discovered'),30],
  ['album',t('Espécies coladas no álbum','Species in your album'),10]
 ];
 const modes=[['quiz','Quiz'],['match',t('Desafios de Campo','Field Challenges')],['arena','Arena'],
  ['outing',t('Expedições','Expeditions')],['trail',t('Trilhas','Trails')]];
 return h('details',{className:'ep-naturalist'},
  h('summary',null,current&&h('span',{'aria-hidden':true},h(FieldSeal,{code:phase})),
   current?sealText[phase][+en]:t('Selos de naturalista','Naturalist seals')),
  h('p',null,t('A onça marca o Alfa Fechado e o tucano, o Alfa Aberto. Suas espécies e seu álbum acompanham você. Os dias e as atividades contam separadamente em cada fase.',
   'The jaguar marks closed alpha and the toucan marks open alpha. Your species and album carry over. Days and activities count separately in each phase.')),
  h('ul',null,goals.map(([key,label,target])=>h('li',{key},
   h('span',null,label),h('strong',null,(current?progress[key]+' / ':'')+target)))),
  h('p',null,t('Jogue em 7 dias diferentes, sem precisar de sequência. Das 24 atividades, faça pelo menos 3 em cada um de 3 modos à sua escolha.',
    'Play on 7 different days. No streak needed. Of the 24 activities, complete at least 3 in each of 3 modes you choose.')),
  current&&h('ul',null,modes.map(([key,label])=>h('li',{key},label,h('strong',null,progress.breakdown?.[key]||0)))),
  h('p',null,t('Vale terminar um Quiz normal com algum acerto, concluir um Desafio de Campo, jogar na Arena por iniciativa sua, revelar uma expedição ou fotografar uma espécie nova naquela trilha. Não precisa vencer nem comprar nada.',
    'Finish a regular quiz with a correct answer, complete a Field Challenge, initiate an Arena match, reveal an expedition or photograph a new species on that trail. No wins or purchases required.')),
  !current&&h('p',{role:'status'},progress===null?t('Conferindo seu progresso…','Checking progress…'):progress===false?t('Não foi possível consultar o progresso. Reabra esta aba para tentar de novo.','Progress unavailable. Reopen this tab to try again.'):t('Nenhuma fase em andamento.','No active phase.')))
}
function Manage({data,awards,seals,initial,busy,close,save,open,settings,account,record,preview,cache,refresh,error,warn}){
 const {t,en}=data;
 const [kind,select]=state(initial),[draft,set]=state(data.featured);
 const [resume,offer]=state(()=>cache.current),[problem,issue]=state(''),[checking,check]=state(false);
 const task=ref(0),trigger=ref(null);
 const owner=account.session.user.id;
 const card=kind==='card',limit=kind==='medals'?5:3,list=kind==='medals'?awards:seals;
 const selected=draft[kind]||[],full=selected.length>=limit;
 const api=window.EmaeVitrinePrevia;
 layout(()=>()=>{task.current++},[]);
 function edit(next,base=data.featured,revision=record.vitrine.revision,tab=kind){
  set(next);offer(null);warn('');
  if(problem!=='stale')issue('');
  cache.current={revision,kind:tab,draft:next,base};
 }
 function toggle(id){
  const next=selected.includes(id)?selected.filter(n=>n!==id):[...selected,id];
  if(next.length<=limit)edit({...draft,[kind]:next})
 }
 const values=()=>({badges:draft.medals,seals:draft.seals,favorite:draft.card?.card_id||null});
 async function run(action){
  if(busy||task.current)return;
  if(!api){issue('failed');return}
  const ticket=++task.current;
  check(true);issue('');warn('');
  try{
   if(action==='refresh'){
    const fresh=await api.read(owner,record.username);
    if(task.current!==ticket)return;
    // Só reaplicar partes editadas. Uma mudança de selo em outra aba deve sobreviver à escolha da foto.
    const base=cache.current?.base||data.featured;
    const current={medals:fresh.vitrine.badges||[],seals:(fresh.seals||[]).map(s=>s.code),card:fresh.vitrine.favorite};
    const merge=key=>JSON.stringify(draft[key])===JSON.stringify(base[key])?current[key]:draft[key];
    const validBadges=new Set((fresh.insignias||[]).map(item=>item.id));
    const validSeals=new Set([...current.seals,...(fresh.owned_seals||[])]);
    const next={medals:merge('medals').filter(id=>validBadges.has(id)),
     seals:merge('seals').filter(id=>validSeals.has(id)),
     card:draft.card?.card_id===base.card?.card_id?current.card:draft.card};
    refresh(fresh);edit(next,current,fresh.vitrine.revision);
    issue('recovered');return;
   }
   const publicView=await api.validate(owner,record,draft);
   if(task.current!==ticket)return;
   if(action==='preview')preview(publicView,trigger.current);
   else await save(values(),()=>{cache.current=null});
  }catch(err){
   if(task.current===ticket)issue(['removed','stale'].includes(err?.message)?err.message:'failed');
  }finally{
   if(task.current===ticket){task.current=0;check(false)}
  }
 }
 const locked=busy||checking;
 const stale=problem==='stale'||error?.includes(t('outra aba','another tab'));
 const message=error||({
  stale:t('A versão salva mudou. Atualize a base e revise suas escolhas antes de salvar.','The saved version changed. Refresh and review your choices before saving.'),
  removed:t('Esta carta não está mais disponível. Retire a favorita ou escolha outra.','This card is no longer available. Remove it or choose another.'),
  failed:t('Não foi possível verificar o perfil. Seu rascunho continua aqui.','Could not verify the profile. Your draft is still here.'),
  recovered:t('Rascunho recuperado sobre a versão atual. Confira a seleção antes de salvar.','Draft restored over the latest version. Check your choices before saving.')
 })[problem];
 return h(F,null,h(ScrollForm,{busy:locked},
  resume&&h('div',{className:'ep-resume'},
   button('ep-link',word('reset',t('Retomar rascunho','Resume draft')),()=>{
    select(resume.kind);edit(resume.draft,resume.base,resume.revision,resume.kind);
    if(resume.revision!==record.vitrine.revision)issue('stale')
   }),button('ep-link',t('Descartar','Discard'),()=>{cache.current=null;offer(null)})),
  h(Segments,{name:t('Parte da vitrine','Section'),entries:[['medals',t('Insígnias','Insignias')],['seals',t('Selos','Seals')],['card',t('Carta','Card')]],choice:kind,onPick:select}),
  card?h(F,null,
   !settings.show_card?h('p',null,t('Só você verá a favorita. Para exibi-la, abra as configurações do perfil.','Only you can see your favorite. Show it in profile settings.')):
    (!draft.card||record.cards_public===true)&&h('p',null,t('A favorita aparece no seu perfil público.','Your favorite appears on your public profile.')),
   h(Inventory,{t,en,owner,selected:draft.card,choose:value=>edit({...draft,card:value})})):
   h(F,null,h('p',{role:'status',className:'ep-instructions'},
    h('strong',null,selected.length+t(' de ',' of ')+limit+'. '),
    full?t('Retire uma peça para colocar outra. Marque novamente para movê-la ao fim da fila.','Remove an item to add another. Select it again to move it to the end.'):
     t('A ordem dos toques define a posição. Toque de novo para retirar.','Tap in display order. Tap again to remove.')),
    !list.length&&h('p',null,kind==='medals'?t('As insígnias que você conquistar aparecerão aqui.','Earned insignias will appear here.'):
     t('Faça check-in e jogue em três dias diferentes para ganhar o selo de participação no alfa.','Check in and play on three days to earn the alpha participation seal.')),
    h('div',{className:'ep-choices'},list.map(entry=>{
     const id=entry[0],index=selected.indexOf(id),active=index>=0;
     return button('ep-choice',h(F,null,
      h('span',{className:'ep-token'},h(ChoiceIcon,{kind,entry})),
      h('span',null,entry[1],entry[6]&&h('small',null,entry[6])),
      active&&h('span',{className:'ep-count'},h('span',{className:'ep-sr'},t('Posição ','Position ')),index+1)),
      ()=>toggle(id),{key:id,'aria-pressed':active,disabled:!active&&full})
    })),
    kind==='seals'&&h(NaturalistProgress,{t,en}),
    kind==='medals'&&button('ep-link',word('trophy',t('Ver todas as insígnias','View all insignias')),()=>open('ladder'),popup))),
  h('div',{className:'ep-draft-tools'},
   message&&h('div',{className:'ep-warning',role:problem==='recovered'?'status':'alert'},message,
    stale&&button('ep-link',t('Atualizar e recuperar rascunho','Refresh and restore draft'),()=>run('refresh'),{disabled:locked})),
   settings.show_card&&draft.card&&record.cards_public!==true&&
    h('p',{className:'ep-disclosure'},icon('eye',17),t('A favorita será pública mesmo com a coleção privada.','Your favorite will be public even with a private collection.')),
   api&&button('ep-review',word('eye',checking?t('Conferindo…','Checking…'):t('Como ficará para visitantes','Preview as a visitor')),
    ()=>run('preview'),{...popup,ref:trigger,disabled:locked||stale,'aria-live':'polite'})),
  h(ActionBar,{t,busy:locked,saving:busy,close,label:t('Salvar vitrine','Save showcase'),save:()=>run('save'),blocked:stale||problem==='removed'}))
}
function Detail({initial,open,guest,data}){
 const {kind,entry}=initial,{t}=data;
 return h('div',{className:'ep-body ep-focus'},
  h('div',{className:'ep-glow'},h(ChoiceIcon,{kind,entry})),
  h('div',null,h('strong',{className:'ep-kicker'},kind==='medals'?entry[6]:t('Selo','Seal')),h('h3',null,entry[1])),
  h('p',null,kind==='medals'?entry[5]:entry[2]),
  !guest&&button('ep-neutral',word('edit',t('Organizar vitrine','Arrange showcase')),()=>open('manage',kind),popup))
}
function Animal({initial:card,open,guest,data}){
 const {t}=data;
 return h('figure',{className:'ep-body ep-animal'},
  h(CoverPhoto,{card,t}),h('figcaption',null,h('h3',null,card.common_name),
   h('p',null,h('i',null,card.scientific_name),card.family&&' · '+card.family),
   h('p',null,serialOf(card)?t('Carta nº ','Card #')+serialOf(card):t('Sem número','Unnumbered')),
   card.photographer&&h('small',null,t('Foto · ','Photo · '),card.photographer)),
  !guest&&button('ep-neutral',word('edit',t('Trocar carta favorita','Change favorite card')),()=>open('manage','card'),popup))
}
function Metric({initial,data}){
 const [symbol,,count,sub,tag,description]=data.stats[initial];
 return h('div',{className:'ep-body ep-focus'},icon(symbol,48),h('strong',{className:'ep-score'},count+sub),
  h('strong',{className:'ep-kicker'},tag),h('p',null,description))
}
function Wide({mode,data,close}){
 const [clean,hide]=state(false),[frame,show]=state(mode),{t}=data;
 return h('div',{className:'ep-cinema'},
  button('ep-theater',h(Picture,{mode:frame,data}),()=>hide(!clean),{
   'aria-label':clean?t('Mostrar controles','Show controls'):t('Ocultar controles','Hide controls'),'aria-pressed':clean}),
  !clean&&h('div',{className:'ep-bar'},switcher(frame,show,t),tool('close',t('Fechar','Close'),close)),
  !clean&&h('p',{className:'ep-hint'},h('span',null,t('Gire o celular para ampliar. ','Rotate your phone for a larger view. ')),
    t('Toque na cena para ocultar os controles.','Tap the scene to hide controls.')))
}
const sheets={
 manage:['Organizar vitrine','Arrange showcase',Manage],settings:['Configurações','Settings',Config],
 detail:['Vitrine','Showcase',Detail],photo:['Carta favorita','Favorite card',Animal],metric:['Progresso','Progress',Metric],
 contemplate:['Contemplar','Full view',Wide]
};
function Sheet(props){
 const {kind,initial,data:{t,stats},busy,close,error}=props;
 const [pt,en,Content]=sheets[kind],wide=kind==='contemplate';
 const el=ref(null);
 layout(()=>{
  const modal=el.current,trigger=document.activeElement;
  modal.showModal();
  modal.querySelector('h2, .ep-theater')?.focus({preventScroll:true});
  return ()=>{modal.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})}
 },[]);
 const label=kind==='metric'?stats[initial][1]:t(pt,en);
 return ReactDOM.createPortal(h('div',{className:'ep-layer'},
  h('dialog',{ref:el,className:'ep-dialog ep-d-'+kind,'aria-label':label,
    onCancel:e=>{e.preventDefault();e.stopPropagation();if(!busy)close()},
    onClick:e=>{e.stopPropagation();if(e.currentTarget===e.target&&!busy)close()}},
   h('div',{className:'ep-sheet'},
    !wide&&h('header',{className:'ep-dialog-top'},h('h2',{tabIndex:-1},label),tool('close',t('Fechar','Close'),close,'',{disabled:busy})),
    kind!=='manage'&&error&&h('div',{className:'ep-warning',role:'alert'},error,
     props.account&&button('ep-link',t('Recarregar','Reload'),props.account.reload)),
    h(Content,props)))),document.body)
}
function Profile(props){
 if(!props.account&&!window.EmaeVitrinePrevia?.project)
  return h('p',{role:'alert'},props.lang==='en'?'Reload to see the showcase.':'Recarregue para ver a vitrine.');
 return h(ProfileView,props);
}
function ProfileView({record,lang,account,decor,guardian}){
 const en=lang==='en',t=(a,b)=>en?b:a,guest=!account;
 const live=FieldRewards.current(),wear=(guest?decor:live?.wear)||{};
 const [local,update]=state(record),[home,setHome]=state(null);
 const cache=ref(null),back=ref(null);
 const [visitor,showVisitor]=state(null);
 const r=guest?window.EmaeVitrinePrevia.project(record):local,v=r.vitrine;
 function previewDraft(view,button){
  const scroller=button.closest('.ep-sheet').querySelector('.ep-scroll');
  back.current={button,scroller,top:scroller.scrollTop};
  showVisitor(view)
 }
 layout(()=>{
  if(visitor||!back.current)return;
  const {button,scroller,top}=back.current;back.current=null;
  if(button.isConnected){scroller.scrollTop=top;button.focus({preventScroll:true})}
 },[visitor]);
 const settings={cover:v.cover,show_stats:v.show_stats!==false,show_card:v.show_card!==false};
 const [mode,view]=state(v.cover),[preview,light]=state(null),[panel,show]=state(null);
 const [error,warn]=state(''),[notice,tell]=state(''),[busy,wait]=state(false);
 const [books,mountBooks]=state(null),slots=ref({}),[ladder,inspect]=state(false);
 layout(()=>{if(!guest)mountBooks({...slots.current})},[guest]);
 const lock=ref(false),timer=ref(null),active=ref(true);
 React.useEffect(()=>{active.current=true;return ()=>{active.current=false;clearTimeout(timer.current)}},[]);
 const character=account?.profile.character||r.character||{};
 const selected=guest?guardian:home;
 const station=EmaeRoots.useCover(r.username,!guest,en);
 const scene=FieldStudio.sceneOf(character);
 const savedNight=station.data?.plant?station.data.night:[2,8].includes(scene);
 const awards=(r.insignias||[]).map(row=>readBadge(row,en));
 const ids=(r.seals||[]).map(s=>s.code);
 const seals=Array.from(new Set([...ids,...(!guest?r.owned_seals||[]:[])])).map(id=>readSeal(id,en));
 const data={
  name:r.username,level:r.account_level??1,avatar:guest?r.avatar||wear.avatar:wear.avatar||account.profile.avatar||r.avatar,
  character,sceneName:scenes[scene][+en],wear,still:live?.still,guardian:selected,t,en,
  caption:selected?.title||station.title,plantName:station.plantName,phase:station.phase,resident:station.resident,
  station:station.data&&{level:station.data.level,plant:station.data.plant,stage:station.data.stage,
   photos:station.data.photos,habitat:station.data.habitat,books:station.data.books,mast:station.data.mast,night:preview??savedNight},
  cover:v.cover,
  stats:guest&&!settings.show_stats?[]:scores(r,t,en),
  featured:{medals:v.badges||[],seals:ids,card:guest&&!settings.show_card?null:
    v.favorite&&(globalThis.EmaeMedia?.card?.(v.favorite)||{...v.favorite,image_url:null,photographer:null})}
 };
 const hasCase=!guest||data.featured.card||data.featured.medals.length||ids.length;
 function notify(message){
  clearTimeout(timer.current);tell(message);timer.current=setTimeout(()=>tell(''),3000)
 }
 function open(kind,value){
  if(lock.current)return;
  if(kind==='ladder'){inspect(true);return}
  warn('');tell('');show({kind,value})
 }
 function close(){if(!lock.current){warn('');showVisitor(null);show(null)}}
 async function save(change,after){
  if(guest||lock.current)return;
  lock.current=true;wait(true);warn('');
  try{
   await window.EmaeVitrinePrevia.ensureOwner(record.user_id);
   if(!active.current)return;
   const result=await fieldResult(db.rpc('app_save_vitrine',{p_revision:v.revision,p_change:change}));
   if(!active.current)return;
   if(!result?.is_me||result.user_id!==record.user_id||result.vitrine?.revision!==v.revision+1)throw Error();
   update(result);show(null);
   if(change.cover&&change.cover!==v.cover)view(change.cover);
   after?.();
   notify(change.cover?t('Preferências salvas.','Preferences saved.'):t('Vitrine atualizada.','Showcase updated.'))
  }catch(e){
   if(!active.current)return;
   if(e?.message?.includes('vitrine_conflict')){
    warn(t('O perfil mudou em outra aba. Recarregue antes de salvar.','Profile changed in another tab. Reload before saving.'))
   }else warn(e?.message?.includes('card_unavailable')?
    t('A carta saiu da coleção. Escolha outra.','This card left your collection. Pick another.'):
    t('Não foi possível confirmar a alteração. Tente novamente.','Could not confirm your changes. Please try again.'))
  }finally{lock.current=false;if(active.current)wait(false)}
 }
 const pin=()=>mode===v.cover?open('settings'):save({cover:mode});
 const studio=panel&&['character','avatar','station'].includes(panel.kind);
 const actions=!guest&&h('div',{className:'ep-actions'},
  button('ep-neutral',word('eye',t('Como me veem','Public view')),()=>open('public'),popup),
  button('ep-gold',word('edit',t('Personalizar','Customize')),()=>open(mode==='station'?'station':'character'),popup));
 const tools=!guest&&h('div',{className:'ep-tools'},
  live&&(live.data||live.fault)&&tool('present',live.fault?t('Recarregar recompensas','Reload rewards'):t('Recompensas','Rewards'),
    ()=>live.fault?live.call():live.open('mata'),'',popup),
  tool('gear',t('Configurações do perfil','Profile settings'),()=>open('settings'),'',popup));
 const ctx={t,account,data,open,close,guest,settings,mode,live,lang,awards,seals,save,busy,error,warn,cache,record:r,refresh:update,preview:previewDraft};
 return h(F,null,
  h('div',{className:'ep-host'},
   h('div',{className:'ep-screen','data-rest':live?.still||undefined},
    h('div',{className:'ep-grid'+(!hasCase?' ep-solo':'')},
     h('div',{className:'ep-person'},h(Nameplate,ctx),tools),actions,
     station.data?h(Frame,{...ctx,set:view,changeTime:()=>{
      light(!data.station.night);notify(t('Prévia local. Para guardar o horário, use Personalizar.','Preview only. Use Customize to save the time.'))
     },pin}):h('div',{className:'ep-frame ep-pending'},station.error?
      h(F,null,t('Estação indisponível.','Station unavailable.'),button('ep-link',t('Tentar novamente','Retry'),station.reload)):
      h('p',{role:'status'},t('Preparando a estação…','Preparing the station…'))),
     h(Progress,{stats:data.stats,open,guest,t}),
     h(Case,{...ctx,display:wear.display}),
     !guest&&h('section',{className:'ep-journey'},
      h('div',{className:'ep-heading'},h('h2',null,t('Minha trajetória','My journey')),
       button('ep-link',word('trophy',t('Conquistas','Achievements')),()=>account.onNavigate('conquistas'))),
      h('div',{className:'ep-books'},['field','explore','g27'].map(id=>
       h('div',{key:id,ref:node=>{slots.current[id]=node}},null))))),
    h('div',{className:'ep-notice',role:'status'},notice),
    !panel&&error&&h('div',{role:'alert',className:'ep-warning'},error,
     button('ep-link',t('Recarregar','Reload'),account.reload)))),
  !guest&&books&&h(Journey,{account,lang,character,onStation:setHome,slots:books}),
  !guest&&window.EmaeDates&&h(EmaeDates.Trigger,{place:'profile'}),
  h(FieldRewards.Details,{wear,en,cfg:character}),
  studio?h(CharacterPanel,{profileData:{...r,character},initial:panel.kind,mode:'avatar',
    onChanged:account.onProfileChanged,lang,onClose:()=>{light(null);close()}}):
   panel?.kind==='public'?h(PublicProfileModal,{username:r.username,onClose:close,lang}):
   panel&&h(Sheet,{...ctx,key:panel.kind,kind:panel.kind,initial:panel.value}),
  visitor&&!guest&&h(EmaeVitrinePrevia.Preview,{record:visitor,lang,close:()=>showVisitor(null)}),
  ladder&&h(InsigniasModal,{lang,onClose:()=>inspect(false)}))
}
return {Profile};
})();
