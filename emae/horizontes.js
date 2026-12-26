// Horizontes. Previews are local. The server owns the stamps, firsts and public choices.
window.EmaeHorizons=(()=>{
 'use strict';
 const h=React.createElement,{useEffect,useLayoutEffect,useRef,useState}=React;
 const regions={
  amazonia:['Amazônia','Amazon','Palafita dos igapós','Flooded forest stilt house','Copas da floresta','#216658'],
  caatinga:['Caatinga','Caatinga','Casa dos mandacarus','Cactus house','Sertão pedregoso','#a54e2f'],
  cerrado:['Cerrado','Cerrado','Refúgio da vereda','Palm grove refuge','Vereda dos buritis','#86571c'],
  mata:['Mata Atlântica','Atlantic Forest','Cabana das araucárias','Araucaria cabin','Trilha da serra','#296257'],
  pampa:['Pampa','Pampa','Casa dos campos','Grassland cottage','Campos do sul','#55682f'],
  pantanal:['Pantanal','Pantanal','Porto dos tuiuiús','Jabiru landing','Margens do rio · Mata ciliar','#3b5884']
 };
 const ranks=[['Sem carimbo','No stamp'],['Visitante','Visitor'],['Caminhante','Walker'],['Observador','Observer'],['Conhecedor','Connoisseur'],['Especialista','Specialist'],['Guardião','Guardian']];
 const entries={
  card:['A primeira carta','First card','Obtenha sua primeira carta.','Obtain your first card.','card'],
  photo:['Primeiro clique','First shot','Fotografe uma espécie em uma saída livre de Trilhas.','Photograph a species on a free outing in Trilhas.','photo'],
  win:['Primeira vitória','First victory','Vença no Super Trunfo contra a Natureza ou no ranking.','Win at Top Trumps against Nature or in ranked play.','cup'],
  legend:['Primeira lendária','First legendary','Obtenha uma carta lendária ou lendária reversa.','Obtain a legendary or reverse legendary card.','star'],
  quiz:['Primeira resposta certa','First correct answer','Conclua um Quiz regular com pelo menos um acerto.','Finish a regular Quiz with at least one correct answer.','pen'],
  press:['Na Revista','In print','Publique pela primeira vez na Revista de Trilhas.','Make your first publication in Revista.','book'],
  eco:['Conexões na natureza','Natural connections','Resolva um desafio de ambientes em Descobertas.','Solve a habitat challenge in Discoveries.','leaf'],
  album:['Álbum completo','Full album','Preencha todos os espaços de um álbum de bioma.','Fill every slot in a biome album.','book'],
  year:['Uma volta ao Sol','One trip round the sun','Complete um ano de conta.','Reach your first account anniversary.','sun'],
  guardian:['Guardião de um bioma','Guardian of a biome','Obtenha os seis carimbos de um bioma.','Collect all six stamps for a biome.','badge']
 };
 for(let n of [10,25,50,100])entries['species'+n]=[n+' espécies',n+' species',
   'Descubra '+n+' espécies na Coleção.','Discover '+n+' species in Collection.','track'];
 const emblems={
  card:'M20 22h23v29H20z M23 25h17v14H23z M24 37l5-6 5 4 3-3 3 4 M25 43h13 M25 47h7 M17 47l-6-24 24-7 1 3',
  photo:'M13 25h10l3-6h12l3 6h10v22H13z M40 36a8 8 0 1 1-16 0 8 8 0 0 1 16 0 M29 34l3-2 M44 29h3',
  cup:'M22 20h20v8q0 12-10 12T22 28z M22 23h-7q0 12 9 12 M42 23h7q0 12-9 12 M32 40v6 M25 49l3-3h8l3 3z M27 25h10',
  star:'M32 14l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z M29 30l3-5 3 5',
  pen:'M17 49l18-18 M21 43q-1-21 25-26-1 10-5 15l-7 2 4 2q-5 6-17 7z M30 48h16',
  book:'M32 24q-9-6-18-3v24q10-3 18 3 8-6 18-3V21q-9-3-18 3v24 M19 28l8 2 M19 34l8 2 M37 30l8-2 M37 36l8-2',
  leaf:'M18 47l16-16 M23 42Q17 21 46 18q2 25-23 24 M29 36v-8 M29 36h9',
  sun:'M42 33a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M32 15v4 M32 47v4 M14 33h4 M46 33h4 M19 20l3 3 M42 43l3 3 M19 46l3-3 M42 23l3-3',
  badge:'M32 16q7 6 15 6v9q0 11-15 19-15-8-15-19v-9q8 0 15-6 M25 32l5 5 10-11',
  track:'M21 40q11-19 22 0c5 11-5 5-11 5S16 51 21 40 M21 30a3 4 0 1 1-6 0 3 4 0 1 1 6 0 M30 23a3 5 0 1 1-6 0 3 5 0 1 1 6 0 M40 23a3 5 0 1 1-6 0 3 5 0 1 1 6 0 M49 30a3 4 0 1 1-6 0 3 4 0 1 1 6 0'
 };
 function Seal({icon}){
  return h('svg',{viewBox:'0 0 64 64',fill:'none',stroke:'currentColor',strokeWidth:2.4,strokeLinejoin:'round',strokeLinecap:'round','aria-hidden':true,className:'hz-seal'},
   h('circle',{cx:32,cy:32,r:30,strokeWidth:1.6,strokeDasharray:'2 3'}),h('circle',{cx:32,cy:32,r:26,strokeWidth:1.4}),
   h('path',{d:emblems[icon]}))
 }
 function Scene({id,night=false,character}){
   const ref=useRef();
   useLayoutEffect(()=>{window.EmaeStationArt?.(ref.current,{guardian:id,night,level:20,stage:0,character:character||{}})},[id,night,character]);
   return h('canvas',{ref,width:360,height:162,'aria-hidden':true})
 }
 function Horizons({lang,actor,username,onStation,character,mode='owner',renderEntry}){
  const en=lang==='en',l=+en,t=(a,b)=>en?b:a,visitor=mode==='public',compact=mode==='awards';
  const [data,set]=useState(null),[error,fail]=useState(false),[busy,wait]=useState(false),[msg,say]=useState('');
  const [tab,open]=useState(''),[area,select]=useState(''),[night,light]=useState(false),[chosen,pick]=useState([]);
  const lock=useRef(false),serial=useRef(0),top=useRef();
  const home=data?.home,earned=data?.memories||{},pages=data?.pages||{},page=pages[area],label=regions[area];
  const shown=(data?.highlights||[]).filter(x=>Object.hasOwn(entries,x));
  useEffect(()=>{
   const r=regions[home];onStation?.(r?{id:home,name:r[l],title:r[2+l],actor}:null)
  },[home,l,actor,onStation]);
  const title=t('Horizontes','Horizons'),journey=t('Memórias da jornada','Journey memories'),passport=t('Passaporte dos biomas','Biome passport');
  const change=chosen.join()!==shown.join();
  async function sync(args={}){
   if(lock.current||visitor&&!username)return;
   const seq=++serial.current;lock.current=true;wait(true);fail(false);say('');
   try{
    const {data:r,error:err}=await db.rpc('app_field_horizons',visitor?{p_username:username}:args);
    if(seq!==serial.current)return;
    if(err||!Array.isArray(r?.highlights)||(!visitor&&!Object.keys(regions).every(k=>Number.isInteger(r.pages?.[k]?.stage))))throw Error();
    set(r);pick(r.highlights);
    if(args.p_home!=null)say(r.home?t('Estação de Guardião ativada no perfil.','Guardian station active on your profile.'):t('Estação anterior restaurada.','Previous station restored.'));
    if(args.p_highlights)say(r.highlights.length?t('Memórias publicadas no perfil.','Memories featured on your profile.'):t('O diário agora está privado.','Your journal is now private.'));
   }catch{if(seq===serial.current)fail(true)}
   finally{if(seq===serial.current){lock.current=false;wait(false)}}
  }
  useEffect(()=>{if(!compact)sync();return ()=>{serial.current++;lock.current=false}},[mode,username,actor]);
  useLayoutEffect(()=>{if(tab&&top.current){top.current.closest('dialog').scrollTop=0;top.current.focus({preventScroll:true})}},[tab,area]);
  function button(txt,fn,cls='',extra={}){
   return h('button',{type:'button',className:cls,disabled:busy,onClick:fn,...extra},txt)
  }
  function show(k,id=''){
   open(k);select(id);say('');light(false);fail(false);
   if(!tab){pick(shown);sync()}
  }
  function feedback(){
   return error?h('div',{role:'alert',className:'hz-msg'},t('Não foi possível sincronizar.','Could not sync.'),' ',
     button(t('Recarregar Horizontes','Reload Horizons'),()=>sync())):
     h('div',{role:'status',className:'hz-msg'},busy?t('Atualizando…','Updating…'):msg)
  }
  function stampStrip(n){
   return h('span',{className:'hz-stamps','aria-hidden':true},['leaf','track','photo','book','pen','badge'].map((icon,i)=>
    h('span',{key:icon,'data-active':i<n},h(Seal,{icon}))))
  }
  function overview(){
   return h('div',{className:'hz-col'},
    h('p',null,t('Cada bioma tem seis carimbos. Os registros antigos contam e as etapas avançam em ordem. Toque em um bioma para ver suas metas e a estação de Guardião.',
     'Each biome has six stamps. Past records count and stages advance in order. Pick a biome to see your goals and the Guardian station.')),
    h('div',{className:'hz-grid'},Object.entries(regions).map(([id,r])=>{
     const n=pages[id].stage;
     return button(h(React.Fragment,null,h(Scene,{id,character}),h('span',{className:'hz-caption'},
       h('strong',null,home===id?'★ '+r[l]:r[l]),h('span',null,ranks[n][l]+' · '+n+'/6'),stampStrip(n))),
       ()=>show('pass',id),'hz-place',{key:id,style:{'--hz-color':r[5]},'data-region':id})
    })))
  }
  function detail(){
   const n=page.stage,active=home===area;
   const s=t('espécies descobertas','species discovered'),ph=t('espécies fotografadas','species photographed');
   const levels=[
    [[s,page.species,5]],
    [[t('trilha registrada','recorded trail'),page.trails,1]],
    [[ph,page.photos,10]],
    [[s,page.species,page.target]],
    [[t('perguntas distintas acertadas','different questions correct'),page.quiz,15],[t('desafios do Equilíbrio','Equilíbrio puzzles'),page.eco,5]],
    [[s,page.species,page.total],[ph,page.photos,15]]
   ];
   return h('div',{className:'hz-col',style:{'--hz-color':label[5]}},
    h('div',{className:'hz-line'},button('‹ '+t('Seis biomas','Six biomes'),()=>show('pass'),'hz-back'),
     button(night?t('Ver de dia','Day view'):t('Ver à noite','Night view'),()=>light(!night))),
    h('div',{className:'hz-picture'},h(Scene,{id:area,night,character}),
     h('div',{className:'hz-line'},h('div',null,h('small',null,label[l]+' · '+(active?t('Em uso','Active'):t('Prévia','Preview'))),h('h3',null,label[2+l])),
      h('b',null,ranks[n][l]+' · '+n+'/6'))),
    n===6?button(active?t('Restaurar minha estação de Raízes','Restore my Roots station'):t('Usar esta estação no perfil público','Use this station on my public profile'),
      ()=>sync({p_home:active?'':area}),'hz-primary',{'aria-pressed':active}):
     h('p',null,t('O sexto carimbo libera esta estação. Sua planta, seu personagem e a decoração de Raízes acompanham a mudança.',
      'The sixth stamp unlocks this station. Your plant, character and Roots decorations come along.')),
    h('ol',{className:'hz-goals'},levels.map((row,i)=>
     h('li',{key:i,'data-state':n>i?'done':n===i?'next':'later'},h(Seal,{icon:['leaf','track','photo','book','pen','badge'][i]}),
      h('div',null,h('b',null,(n>i?'✓ ':'')+ranks[i+1][l]+(n===i?t(' · Próximo carimbo',' · Next stamp'):'')),
       row.map(([name,v,g])=>h('div',{className:'hz-meter',key:name},h('span',null,name),h('strong',null,v>g?v+t(' · meta ',' · goal ')+g:v+' / '+g),
        h('progress',{value:Math.min(v,g),max:g,'aria-label':name}))))))),
    h('div',{className:'hz-notes'},h('b',null,label[4]),
     h('p',null,t('Revele uma expedição ou fotografe na saída livre. Para as metas de fotografia, cada espécie conta uma vez por bioma nas saídas livres.',
       'Reveal an expedition or take a free outing photo. Each photographed species counts once per biome on free outings.')),
     page.seek?.length>0&&page.photos<15&&h('p',null,h('b',null,t('Para fotografar · ','To photograph · ')),page.seek.join(' · ')),
     page.missing?.length>0&&h('p',null,h('b',null,t('Na coleção ainda faltam · ','Missing from your collection · ')),page.missing.join(' · ')),
     h('p',null,t('Para Especialista, conclua sessões regulares do Quiz e desafios em Descobertas → Equilíbrio sobre espécies do bioma.',
       'For Specialist, finish regular Quiz sessions and solve puzzles under Discoveries → Equilíbrio about species of this biome.'))))
  }
  function memory(id){
   const entry=entries[id],pos=chosen.indexOf(id),on=pos>=0,info=earned[id];
   const date=info?.day?new Date(info.day+'T12:00:00Z').toLocaleDateString(en?'en-GB':'pt-BR',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}):'';
   const icon=h(Seal,{icon:entry[4]});
   if(visitor)return h('div',{className:'hz-post',key:id},icon,h('b',null,entry[l]));
   if(!info)return h('div',{key:id,className:'hz-post hz-locked'},icon,h('div',null,h('b',null,entry[l]),h('small',null,entry[2+l]),id==='species100'&&h('small',null,t('Disponível quando o catálogo chegar a 100 espécies.','Available when the catalog reaches 100 species.'))));
   return button(h(React.Fragment,null,icon,h('span',null,h('b',null,entry[l]),
    h('small',null,date||t('Registro sem data','Undated record')),
    h('small',null,on?t('★ Destaque ','★ Featured ')+(pos+1):t('Escolher','Select')))),
    ()=>{say('');pick(on?chosen.filter(x=>x!==id):[...chosen,id])},'hz-post',
    {key:id,'aria-pressed':on,'data-memory':id,disabled:busy||(!on&&chosen.length>=3)})
  }
  function diary(){
   const list=Object.keys(entries).filter(k=>earned[k]).sort((a,b)=>(earned[b].day||'').localeCompare(earned[a].day||''));
   return h('div',{className:'hz-col'},
    h('div',{className:'hz-line'},h('h3',null,journey),h('strong',null,list.length+' / '+Object.keys(entries).length)),
    h('p',null,t('O diário é privado. Escolha até três memórias na ordem em que devem aparecer no perfil público. As datas ficam só com você.',
     'Your journal is private. Choose up to three memories in the order to show on your public profile. Only you see dates.')),
    list.length?h('div',{className:'hz-journal'},list.map(memory)):h('p',null,t('Sua primeira carta pode abrir este diário.','Your first card can start this journal.')),
    h('div',{className:'hz-line hz-save'},h('b',null,chosen.length+t(' de 3 destaques',' of 3 featured')),
     button(t('Limpar seleção','Clear choices'),()=>{pick([]);say('')},'',{disabled:busy||!chosen.length}),
     button(t('Salvar destaques','Save highlights'),()=>sync({p_highlights:chosen}),'hz-primary',{disabled:busy||!change})),
    feedback(),
    h('p',null,t('As datas correspondem aos primeiros registros preservados. Algumas conquistas antigas não têm data.','Dates refer to the earliest surviving records. Some older milestones are undated.')),
    h('h3',null,t('Ainda por viver','Still ahead')),
    h('div',{className:'hz-journal'},Object.keys(entries).filter(k=>!earned[k]).map(memory)))
  }
  if(visitor)return shown.length?h('section',{className:'hz-public'},h('h3',null,journey),h('div',{className:'hz-journal'},shown.map(memory))):null;
  const dialog=tab&&h(FieldProfileDialog,{title,close:()=>open(''),en,locked:busy},h('section',{className:'hz-book',tabIndex:-1,ref:top},
   h('div',{className:'hz-switch'},button(passport,()=>show('pass'),'',{'aria-pressed':tab==='pass'}),
    button(journey,()=>show('journal'),'',{'aria-pressed':tab==='journal'})),
   (tab==='pass'||!data)&&feedback(),data&&(tab==='journal'?diary():page?detail():overview())));
  if(compact)return h(React.Fragment,null,button(title,()=>show('pass'),'ghost hz-launch',{'aria-haspopup':'dialog'}),dialog);
  const total=Object.values(pages).reduce((n,p)=>n+p.stage,0);
  if(renderEntry)return h(React.Fragment,null,renderEntry({
   title,summary:data?total+t('/36 carimbos','/36 stamps'):passport,launch:()=>show('pass'),busy
  }),dialog);
  return h('div',{className:'hz-root'},
   h('div',{className:'hz-cover'},h(Seal,{icon:'badge'}),
    h('div',null,h('small',null,t('ESTAÇÃO DE CAMPO  /  03','FIELD STATION  /  03')),h('h3',null,title),
     h('p',null,data?total+t('/36 carimbos · ','/36 stamps · ')+Object.keys(earned).length+t(' memórias',' memories'):passport)),
    h('div',{className:'hz-choices'},button(t('Passaporte','Passport'),()=>show('pass'),'hz-primary',{'aria-haspopup':'dialog'}),
      button(t('Memórias','Memories'),()=>show('journal'),'',{'aria-haspopup':'dialog'}))),
   !tab&&error&&feedback(),dialog)
 }
 Horizons.regions=regions;
 return Horizons
})();
