// RA02 • diálogo isolado. A coleção mantém a propriedade das cartas e dos filtros.
(()=>{
  'use strict';
  const {createElement:h,useMemo,useState,useRef,useLayoutEffect,useEffect}=React;
  const pageSize=12;
  const button=(label,onClick,props)=>h('button',{type:'button',onClick,...props},label);
  const path=(d)=>h('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
    strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d}));
  const serial=c=>/^[1-9]\d*$/.test(String(c.serial_number))?'#'+c.serial_number:null;
  // A posição pertence à lista filtrada desta espécie. Não é um número de série.
  const copyLabel=(c,index,en)=>serial(c)||(en?'Copy ':'Cópia ')+(index+1);
  function design(c,en){
    if(!globalThis.EmaeAcervo?.animal?.(c))return null;
    if(typeof EmaeFrenteEQ==='undefined')return null;
    const model=EmaeFrenteEQ.visualModel(c);
    return model==='herbario'?'Herbário':model==='legacy'?(en?'Original Legacy':'Legado original'):null;
  }
  const credit=c=>cardAuthor(c.photographer);
  const score=(c,en)=>globalThis.EmaeAcervo?.floatText(c.float_score,en)||'—';
  const frame=(c,en)=>globalThis.WildLensCards?.modelName(c.frame_key||'legacy',en);
  const finish=(c,en)=>globalThis.EmaeAcervo?.finishLabel(c.art_style_key,en)||
    (c.art_style_key==='common_frame'?(en?'Standard':'Comum'):c.art_style);
  const rarity=(c,en)=>packRarityPresentation(c,en?'en':'pt')?.label;
  const name=(c,en)=>(en&&c.english)||c.common_name||c.scientific_name;
  function attribute(c,key,en){
    const a=c.attributes?.[key];
    if(a?.value==null||!String(a.value).trim()||!Number.isFinite(Number(a.value)))return '—';
    const n=String(a.value).replace('.',en?'.':',');
    const unit=key==='lifespan'&&['anos','years','yr'].includes(a.unit)?attrUnitLabel(key,a.unit,en):a.unit;
    return [n,unit].filter(Boolean).join(' ');
  }

  // Mesmo contrato de leitura do planejador. Equilíbrio e versões antigas não
  // comprovam que o exemplar está em uso. Uma falha não significa "fora do deck".
  function useDecks(client,owner){
    const [used,set]=useState(null);
    useEffect(()=>{
      let live=true;
      async function read(){
        try{
          const {data,error}=await client.rpc('app_card_planner',{p_owner:owner,p_revision:0,p_content:null});
          if(!live||error||!Number.isInteger(data?.revision)||!globalThis.EmaeDecks?.valid(data.content))return;
          set(new Set(data.content.decks.filter(d=>d.mode==='st').flatMap(d=>d.cards)));
        }catch{/* Comparar independe do serviço de decks. */}
      }
      if(owner&&globalThis.EmaeDecks)read();
      return ()=>{live=false};
    },[owner,client]);
    return used;
  }

  function groupsFor(scoped,filters,owner){
    const groups=new Map(),seen=new Set();
    for(const c of filterCards(scoped,filters)){
      if(!owner||c.owner_id!==owner||!c.card_id||!c.species_id||seen.has(c.card_id))continue;
      seen.add(c.card_id);
      if(!groups.has(c.species_id))groups.set(c.species_id,[]);
      groups.get(c.species_id).push(c);
    }
    for(const [key,items] of groups)if(items.length<2)groups.delete(key);
    return groups;
  }

  function Photo({c,en,size,open,side,label}){
    const [failed,setFailed]=useState(null);
    if(!c.image_url||failed===c.image_url)return h('span',{className:'ec-missing'},en?'Photo unavailable':'Foto indisponível');
    const image=h(globalThis.EmaeMedia?.[size]||'img',{src:c.image_url,alt:size==='Thumb'?'':name(c,en),
      loading:size==='Thumb'?'lazy':'eager',decoding:'async',referrerPolicy:'no-referrer',onError:()=>setFailed(c.image_url)});
    return open?button(h(React.Fragment,null,image,h('span',null,path('M16 16l5 5M7 10h6m-3-3v6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'))),
      open,{className:'ec-photo','aria-label':(en?'Enlarge photo ':'Ampliar foto ') +side+' · '+name(c,en)+' · '+label}):image;
  }

  function Pair({cards,labels,en,showcase,used,zoom,change}){
    const t=(pt,eng)=>en?eng:pt;
    const inUse=c=>[Object.hasOwn(showcase,c.card_id)&&showcase[c.card_id]===true&&t('Na vitrine','On display'),
      used?.has(c.card_id)&&t('Deck de Super Trunfo','Super Trump deck')].filter(Boolean).join(' · ');
    const rows=[
      ['Float',c=>score(c,en)],
      [t('Massa','Mass'),c=>attribute(c,'mass',en)],
      [t('Comprimento','Length'),c=>attribute(c,'length',en)],
      [t('Longevidade','Lifespan'),c=>attribute(c,'lifespan',en)],
      [t('Bioma','Biome'),c=>c.primary_biome],
      [t('Acabamento','Finish'),c=>finish(c,en)],
      ...(cards.some(c=>design(c,en))?[[t('Modelo visual','Visual design'),c=>design(c,en)]]:[]),
      [t('Moldura','Frame'),c=>frame(c,en)],
      [t('Raridade','Rarity'),c=>rarity(c,en)]
    ];
    if(cards.some(inUse))rows.push([t('Uso confirmado','Confirmed use'),inUse]);
    return h('section',{className:'ec-pair'},
      h('h3',null,name(cards[0],en)),h('i',{lang:'la'},cards[0].scientific_name),
      h('div',{className:'ec-pictures'},cards.map((c,i)=>h('figure',{key:c.card_id},
        h('b',null,i?'B':'A',' · ',labels[i]),
        h(Photo,{c,en,size:'Card',label:labels[i],side:i?'B':'A',open:e=>zoom(i,e.currentTarget)}),
        h('figcaption',null,credit(c)?'© '+credit(c):t('Crédito indisponível','Credit unavailable'))))),
      h('p',{className:'ec-note'},t('Atributos do jogo. Valores baixos também podem ser estratégicos.','Game attributes. Low values can be strategic too.')),
      h('dl',null,rows.map(([label,get])=>h('div',{key:label},
        h('dt',null,label),cards.map((c,i)=>h('dd',{key:c.card_id},
          h('span',{className:'ec-sr'},i?'B, ':'A, '),get(c)||'—'))))),
      button(t('Escolher outro par','Choose another pair'),change,{className:'ec-reset'}));
  }

  function Window({owner,client,scoped,filters,showcase,en,exit}){
    const t=(pt,eng)=>en?eng:pt;
    const dialog=useRef(),body=useRef(),title=useRef(),previous=useRef();
    const groups=useMemo(()=>groupsFor(scoped,filters,owner),[scoped,filters,owner]);
    const [species,select]=useState(()=>groups.keys().next().value);
    const [ids,pick]=useState([]),[page,move]=useState(0),[zoom,expand]=useState(null);
    const used=useDecks(client,groups.size?owner:null);
    const items=groups.get(species)||[];
    // Reencontrar ambas por ID a cada atualização, inclusive durante a ampliação.
    const cards=ids.map(id=>items.find(c=>c.card_id===id));
    const lost=cards.some(c=>!c);
    const pair=!lost&&cards.length===2;
    const labels=pair?cards.map(c=>copyLabel(c,items.indexOf(c),en)):null;
    const full=pair&&zoom!==null?cards[zoom]:null;
    const pages=Math.ceil(items.length/pageSize),current=Math.max(0,Math.min(page,pages-1));
    const start=current*pageSize;
    function reset(next){
      select(next);pick([]);move(0);expand(null);previous.current=null;
    }
    function leave(){
      if(full)expand(null);
      else exit();
    }
    useLayoutEffect(()=>{
      const el=dialog.current;
      el.showModal();
      return ()=>el.close();
    },[]);
    useLayoutEffect(()=>{
      if(pair&&!full&&previous.current){
        body.current.scrollTop=previous.current.y;
        previous.current.button.focus({preventScroll:true});
        previous.current=null;
      }else{
        body.current.scrollTop=0;
        title.current.focus({preventScroll:true});
      }
    },[pair,!!full,lost,current]);
    const header=full?t('Fotografia','Photograph'):pair?t('Lado a lado','Side by side'):t('Comparar cópias','Compare copies');
    function picker(){
      if(lost||(!items.length&&groups.size>0))return h('div',{role:'alert'},
        h('p',null,t('Uma das cópias não está mais disponível.','One of the copies is no longer available.')),
        groups.size>0&&button(t('Escolher novamente','Choose again'),()=>reset(groups.keys().next().value)));
      if(!groups.size)return h('p',{role:'status'},t('Nenhum par com estes filtros. Ajuste a busca ou os filtros.',
        'No pairs match. Adjust the search or filters.'));
      return h(React.Fragment,null,
        h('label',null,t('Espécie','Species'),
          h('select',{value:species,onChange:e=>reset([...groups.keys()][e.target.selectedIndex])},
            [...groups].map(([key,list])=>h('option',{key,value:key},name(list[0],en)+' · '+list.length)))),
        h('p',{role:'status'},cards.length?
          copyLabel(cards[0],items.indexOf(cards[0]),en)+
            t(' selecionada. Escolha a segunda.',' selected. Choose the second copy.'):
          t('Escolha duas cópias para ver lado a lado.','Choose two copies to view side by side.')),
        h('div',{className:'ec-list'},items.slice(start,start+pageSize).map((c,i)=>{
          const active=ids.includes(c.card_id),model=design(c,en);
          const border=model&&(!c.frame_key||c.frame_key==='legacy')?null:frame(c,en);
          return button(h(React.Fragment,null,
            h('span',{className:'ec-thumb'},h(Photo,{c,en,size:'Thumb'})),
            h('span',null,h('b',null,copyLabel(c,start+i,en)),
              credit(c)&&h('small',null,'© '+credit(c)),
              h('small',null,[model,border,finish(c,en)].filter(Boolean).join(' · ')),
              h('small',null,[rarity(c,en),'Float '+score(c,en)].filter(Boolean).join(' · '))),
            h('span',{'aria-hidden':true},active?'✓':'+')),
            ()=>pick(active?[]:[...ids,c.card_id]),{key:c.card_id,'aria-pressed':active});
        })),
        pages>1&&h('div',{className:'ec-pages'},
          button(t('Anterior','Previous'),()=>move(current-1),{disabled:current===0}),
          h('span',null,(current+1)+' / '+pages),
          button(t('Próxima','Next'),()=>move(current+1),{disabled:current===pages-1})));
    }
    return h('dialog',{className:'ec-window',ref:dialog,'aria-labelledby':'ec-title',
      onCancel:e=>{e.preventDefault();leave()}},
      h('div',{className:'ec-head'},h('h2',{id:'ec-title',ref:title,tabIndex:-1},header),
        button(full?path('M20 12H4m7-7-7 7 7 7'):path('M6 6l12 12M6 18 18 6'),leave,
          {'aria-label':full?t('Voltar à comparação','Back to comparison'):t('Fechar','Close')})),
      h('div',{className:'ec-body',ref:body,tabIndex:0},
        pair?h('div',{hidden:!!full},h(Pair,{cards,labels,en,showcase,used,
          zoom:(index,button)=>{previous.current={button,y:body.current.scrollTop};expand(index)},
          change:()=>reset(species)})):picker(),
        full&&h('figure',{className:'ec-full'},h(Photo,{c:full,en,size:'Full'}),
          h('figcaption',null,[zoom?'B':'A',name(full,en),labels[zoom],credit(full)&&'© '+credit(full)].filter(Boolean).join(' · ')))));
  }

  if(typeof document.createElement('dialog').showModal!=='function')return;
  globalThis.EmaeCompare=React.memo(function Compare(props){
    const [open,set]=useState(false),trigger=useRef();
    const label=props.en?'Compare':'Comparar';
    return h(React.Fragment,null,
      button(h(React.Fragment,null,path('M2 4h8v16H2zM14 4h8v16h-8z'),h('span',null,label)),
        ()=>set(true),{className:'ec-launch',ref:trigger,'aria-label':label,title:label,'aria-haspopup':'dialog'}),
      open&&h(Window,{...props,exit:()=>{set(false);trigger.current?.focus({preventScroll:true})}}));
  });
})();
