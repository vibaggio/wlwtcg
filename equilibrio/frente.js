'use strict'
// As duas gerações do Legado compartilham os mesmos textos e valores.
// O construtor h é React.createElement no site e um criador de nós inertes na mesa.
const EmaeFrenteEQ=(()=>{
 // No iframe, apenas índices validados. A posição zero é o modelo legado.
 // Herbário é o modelo de apresentação. Nunca faz parte dos índices de emissão.
 const defaultModel='herbario'
 const frames=Object.freeze(['legacy','atlas','kraft','jade','film','water','sun'])
 const formats=Object.freeze(['common_frame','holographic','full_art','holo_full_art'])
 const frameIndex=key=>Math.max(0,frames.indexOf(key))
 // Corte de emissão em 21/12/2026 às 16h04 de Brasília. Cópias antigas e
 // instantâneos sem uma data confiável conservam o desenho original.
 const legacyCutoff=Date.parse('2026-12-21T19:04:00Z')
 const originalIndex=7
 function original(minted){
  const time=typeof minted==='string'&&/(Z|[+-]\d\d:?\d\d)$/i.test(minted)?Date.parse(minted):NaN
  return !Number.isFinite(time)||time<legacyCutoff
 }
 // Não deduzir a idade de uma cópia a partir da conta ou do relógio local.
 function visualModel(card,frame=card.frame_key){
  if(frameIndex(frame)!==0)return defaultModel
  const sample=!card.card_id&&!card.owner_id&&card.serial_number==null&&!card.frame_key&&!('minted_at' in card)
  return !sample&&original(card.minted_at)?'legacy':defaultModel
 }
 function issuedIndex(card){
  const frame=frameIndex(card.frame_key)
  return frame===0&&original(card.minted_at)?originalIndex:frame
 }
 const formatIndex=key=>Math.max(0,formats.indexOf(key))
 function design(frame,format){
  if(!Number.isInteger(format)||!formats[format])return null
  if(frame===originalIndex)return {frame:'legacy',format:formats[format],original:true}
  if(Number.isInteger(frame)&&frames[frame])
   return {frame:frames[frame],format:formats[format]}
  return null
 }
 const byId=new Map(EmaeDadosEQ.cards.map(c=>[c.id,c]))
 const kinds={flora:'Flora',paisagem:'Paisagem',fungo:'Fungo',equipe:'Equipe',estrutura:'Estrutura',equipamento:'Equipamento',fauna:'Fauna'}
 const areas={pantanal:'Pantanal',cerrado:'Cerrado',laboratorio:'Acervo misto',flores:'Flores e visitantes'}
 const paths={
  leaf:'M10 48Q4 7 53 6Q55 51 10 48ZM3 56Q24 29 47 12M21 35L22 21M21 35L40 33M33 23L44 22',
  water:'M12 2C10 6 4.9 10.6 4.9 14.7a7.1 7.1 0 0 0 14.2 0C19.1 10.6 14 6 12 2ZM8.4 14.5c0 2.1 1.2 3.3 2.9 3.7',
  shelter:'M1.7 19.5 10.1 4a2.2 2.2 0 0 1 3.8 0l8.4 15.5H1.7ZM8.5 19.5v-3.8a3.5 3.5 0 0 1 7 0v3.8',
  link:'M8 8H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2M16 16h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M6.5 14.5c4 0 7-5 11-5',
  web:'M11 5.4 4.5 16M13 5.4 19.5 16M6.2 18.6l4.2-4.6m7.4 4.6L13.6 14M12 6v4.2',
  energy:'m13.6 2-10 11.5h7.1L9 22 20.4 9.6H13Z',
  healthy:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM7 12l3 3 6-7',
  weak:'M10.3 4.5a2 2 0 0 1 3.4 0L22 19a1.3 1.3 0 0 1-1 2H3a1.3 1.3 0 0 1-1-2ZM12 9v5m0 3v.15'
 }
 function icon(h,key){
  return h('svg',{viewBox:key==='leaf'?'0 0 60 60':'0 0 24 24',fill:key==='energy'?'currentColor':'none',
   stroke:'currentColor',strokeWidth:key==='leaf'?3.25:1.9,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
   h('path',{d:paths[key]}),key==='web'&&[[12,4],[12,12.5],[4,19],[20,19]].map(([cx,cy])=>
    h('circle',{key:cy+'-'+cx,cx,cy,r:2.55,fill:'currentColor',stroke:'none'})))
 }
 const description={56:'Figueira à beira do riacho, com um ramo de frutos em primeiro plano.',90:'Arara no poleiro diante de um viveiro e de uma profissional com prancheta.',91:'Sala veterinária com mesa de exame e foco cirúrgico.',87:'Veterinário examina um jabuti.',88:'A equipe transporta uma caixa ventilada fechada.',89:'Socorrista prepara gaze junto à maleta de emergência.',63:'Uma faixa de mata acompanha o curso de água entre fragmentos florestais.',64:'Brigadistas no campo, com fogo ao longe.',
57:'Arbusto com cachos de frutos alaranjados.',58:'Rio sombreado por árvores nas duas margens.',59:'Gramíneas douradas e flores silvestres sobre colinas.',60:'Rede de filamentos entre as raízes de uma planta.',61:'Fungos em um tronco em decomposição.',62:'Aves brancas na lagoa cercada de mata.',84:'Flor e fruto amarelo de maracujá.',85:'Inflorescência pendente de uma bromélia.',86:'Flores vermelhas tubulares de ruélia.',
65:'Equipe de fiscalização examina toras de madeira.',66:'Conferência de registros com lupa e calculadora.',67:'Plantio de uma muda junto à nascente.',68:'Anotação de uma observação em um diário de campo.',69:'Armadilha fotográfica presa ao tronco de uma árvore.',76:'Sementes armazenadas em frascos no laboratório.',77:'Guarda-parque com binóculos observa a mata.',80:'Moradores reunidos em torno de um mapa.',81:'Inspeção de um caramujo com lupa.',78:'Anta atravessa uma passagem de vegetação sobre uma estrada.',79:'Garça entre juncos e espelhos de água.',92:'Rádio portátil diante de um vale.',93:'Técnica acompanha a soltura de um quati.'}
 function face(h,c,en,cost=c.energy){
  const labels=en?['Water','Shelter','Link','Web']:['Água','Refúgio','Conexão','Teia']
  const axes=['water','shelter','link','web'],energy=en?'Energy':'Energia'
  const highlight=/(saudável|sem debilidade|debilitado)/g
  const effect=c.effect.split(highlight).map((s,i)=>i%2?h('strong',{key:i,className:s==='debilitado'?'eq-warn':'eq-good'},s):s)
  return h('span',{className:'eq-face cs-field'},
   h('span',{className:'eq-stats card-factors'},
    labels.map((s,i)=>h('span',{key:i,className:'eq-factor stat',role:'img','aria-label':s+' '+c.points[i],'data-factor':i},
     h('b',null,icon(h,axes[i]),c.points[i]),h('span',null,s))),
    cost!=null&&h('span',{className:'eq-factor eq-cost coin',role:'img','aria-label':energy+' '+cost},
     h('b',null,icon(h,'energy'),cost))),
   h('span',{className:'eq-rules',lang:'pt-BR'},
    c.ability!==c.name&&h('b',{className:'eq-skill'},c.ability),
    h('span',{className:'eq-effect'},effect)))
 }
 function condition(h,c,en){
  if(c.areas.length===1)return h('span',{className:'eq-end'},areas[c.areas[0]])
  if([87,90,91].includes(c.id))return h('span',{className:'eq-end eq-tag'},icon(h,'healthy'),
   c.id===90?'Sem debilidade':c.id===91?'Alta saudável':'Volta saudável')
  if([88,89].includes(c.id))return h('span',{className:'eq-end eq-tag eq-warn'},icon(h,'weak'),'Debilitado sem Centro')
  return h('span',{className:'eq-end'},en?'All scenarios':'Todos os cenários')
 }
 function biome(value){
  return (value||'').split(',')[0].trim().replace('Atlantica','Atlântica').replace('Amazonia','Amazônia')
 }
 function print(h,c,opt={}){
  const {en=false,frame=c.kind==='fauna'?'legacy':'atlas',copy,signal,meta={},props={},enlarge,board=false}=opt
  const fauna=c.kind==='fauna',name=meta.name||c.name,latin=meta.latin||c.latin
  const herbarium=fauna&&frame==='legacy'&&!opt.original
  const skin=meta.format||'common_frame'
  const full=skin==='full_art'||skin==='holo_full_art'
  const foil=skin==='holographic'||skin==='holo_full_art'
  const src=fauna?meta.src:(board?'':'equilibrio/')+'pixel/'+c.id+'.webp'
  const focus=/^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/.exec(meta.position||'')
  const mask=foil&&focus?{'--focus-x':focus[1]+'%','--focus-y':focus[2]+'%'}:undefined
  const credit=fauna?(meta.credit||''):'Apoio · Pixel art (IA)'
  const code=(fauna?'Nº ':'EQ ')+String(c.id).padStart(3,'0')
  const serial=meta.serial?'#'+meta.serial+(meta.supply?'/'+meta.supply:''):copy>1?'× '+copy:''
  const alt=fauna?[name,meta.credit].filter(Boolean).join(' · '):'Pixel art provisória. '+description[c.id]
  const info=fauna?[
   h('i',{key:1},latin),h('span',{className:'eq-end',key:2},meta.family),
   meta.status&&h('span',{className:'eq-status',role:'img','aria-label':(en?'Catalog conservation status · ':'Conservação no catálogo · ')+(meta.statusLabel||meta.status),key:3},meta.status)
  ]:h('span',{className:'eq-type'},h('b',null,kinds[c.kind]),en?' · Support':' · Apoio')
  return h(board?'span':fauna?'div':'article',{...props,
   className:['eq-print',herbarium&&'eq-herbario',fauna&&!board?'tcard cs-'+frame:fauna?'eq-wild':'eq-support',props.className].filter(Boolean).join(' '),
   'data-model':opt.original?'legacy':defaultModel,'data-frame':frame,'data-style':skin,'data-edition':opt.original?'original':undefined,
   'data-biome':opt.original?biome(meta.biome):undefined,'data-kind':c.kind,'data-eq':c.id,
   'data-short':String(c.effect.length<75),'aria-label':board||fauna?undefined:kinds[c.kind]+' · '+name},
   full&&src&&h(globalThis.EmaeMedia?.Card||'img',{className:'eq-bleed',src,alt:'','aria-hidden':true,loading:'lazy',
    decoding:'async',referrerPolicy:'no-referrer',onError:opt.imageError,style:{objectPosition:meta.position||'50% 50%'}}),
   h('span',{className:'eq-photo',style:mask},
    h('span',{className:'eq-placeholder','aria-hidden':true},icon(h,'leaf'),fauna?(en?'Wildlife record':'Registro de fauna'):kinds[c.kind]),
    src&&h(globalThis.EmaeMedia?.Card||'img',{key:src,src,alt,loading:'lazy',decoding:'async',referrerPolicy:'no-referrer',
     style:{objectPosition:meta.position||'50% 50%'},onError:opt.imageError}),
    opt.foil||(foil&&h('span',{className:'eq-glint','aria-hidden':true}))),
   herbarium&&meta.biome&&h('span',{className:'eq-biome'},biome(meta.biome)),
   fauna&&globalThis.EmaeAmbientes?.badge(h,c.latin,en),
   h('span',{className:'eq-trim','aria-hidden':true},opt.engraving,
    opt.emblem&&h('span',{className:'eq-emblem'},opt.emblem)),
   h('span',{className:'eq-identity'},
    h('b',{className:'eq-title'+(name.length>24?' eq-long':name.length>18?' eq-wide':'')},name),
    h('span',{className:'eq-byline','data-dense':String(fauna&&(latin.length+(meta.family||'').length)>36)},
     info,!fauna&&condition(h,c,en))),
   opt.panel||face(h,c,en,opt.cost),
   h('span',{className:'eq-stamp'},
    h('span',{className:'eq-number'},h('span',null,code),serial&&h('b',null,serial)),
    signal?h('b',{className:'eq-signal'},signal):h('span',{className:'eq-word cs-wl-lock'},
     h('svg',{'aria-hidden':true,viewBox:'0 0 720 1000'},
      h('image',{href:(board?'../':'')+'emae/semente.svg',width:720,height:1000})),"Ema'ẽ"),
    h('span',{className:'eq-credit','data-dense':String(credit.length>24)},
     fauna&&credit?'© ':'',fauna?h('span',{className:'cs-author'},credit):credit)),
   enlarge&&h('button',{className:'eq-enlarge',type:'button',onClick:enlarge,'aria-haspopup':'dialog',
    'aria-label':(en?'Enlarge card ':'Ampliar carta ')+name}))
 }
 return Object.freeze({defaultModel,visualModel,print,face,kinds,areas,frameIndex,formatIndex,original,issuedIndex,design,get:id=>byId.get(id)})
})()
