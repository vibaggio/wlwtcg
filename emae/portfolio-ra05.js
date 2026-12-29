// Portfólio pessoal da Enciclopédia. Nenhum índice de pessoas, URL ou foto fora da montagem atual.
(()=>{
  'use strict';
  const {createElement:h,useLayoutEffect,useMemo,useRef,useState}=React;
  const icon=path=>h('svg',{viewBox:'0 0 24 24',width:20,height:20,fill:'none',stroke:'currentColor',
    strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path}));
  const art='M7 3h14v14H7zM3 7v14h14M7 14l5-5 4 4 2-2 3 3M17 7h.1';
  const expand='M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6';
  const button=(cls,label,fn,child,attrs)=>h('button',{className:'pf-'+cls,type:'button',onClick:fn,
    'aria-label':label,...attrs},child||label);
  const sameOwner=ownerId=>emaeSessionMatches(ownerId);
  // Retém a grafia completa. Identidade de foto é o par espécie/foto, nunca a posição.
  function matching(catalog,credit){
    const entries=[];
    if(!credit?.trim())return entries;
    for(const row of catalog){
      if(row.photoError||row.species_id==null)continue;
      for(const item of row.photos){
        if(item.credit!==credit||!item.src||!EmaeMedia.approved(item.src))continue;
        entries.push({row,item});
      }
    }
    return entries;
  }
  // Nunca usar o fallback automático de miniatura para o arquivo original no portfólio.
  function preview(src,size){
    const derivative=EmaeMedia.url(src,size);
    if(derivative!==src)return derivative;
    const url=new URL(src,location.href);
    if(url.origin===location.origin&&/^\/brand\/naturalismo\/[\w-]+\.webp$/.test(url.pathname))return src;
    if(url.origin==='https://media.wildlens.com.br'&&/-(miniatura|carta)\.webp$/.test(url.pathname))return src;
    return null;
  }
  // O resumo e a galeria também usam somente prévias. Full continua reservado à ampliação.
  function Thumb(props){
    const src=preview(props.src,'miniatura');
    return src?h('img',{...props,src}):icon(art);
  }
  function Card(props){
    const src=preview(props.src,'carta');
    return src?h('img',{...props,src}):h('span',{className:'ex-unavailable'},icon(art),props.alt);
  }
  function Photo({entry,en,small=false}){
    const [failed,fail]=useState(false);
    const src=preview(entry.item.src,small?'miniatura':'carta');
    if(failed||!src)return h('span',{className:'pf-placeholder'},icon(art),
      !small&&(en?'Preview unavailable. Open photograph.':'Prévia indisponível. Abrir fotografia.'));
    return h('img',{src,alt:small?'':entry.row.common_name,decoding:'async',referrerPolicy:'no-referrer',onError:()=>fail(true)});
  }

  function Entry({catalog,ownerId,item,row,en,project,setCatalog,invalidate,progress,counts,Credit,Science,Viewer}){
    const t=(pt,eng)=>en?eng:pt;
    const entries=useMemo(()=>matching(catalog,item.credit),[catalog,item.credit]);
    const [open,show]=useState(false),[busy,wait]=useState(false),[error,warn]=useState(false);
    const [focus,select]=useState({species:row.species_id,id:item.id}),[details,read]=useState(false),[full,zoom]=useState(null);
    const dialog=useRef(),launcher=useRef(),back=useRef(),reader=useRef(),position=useRef(0);
    const latest=useRef(),image=useRef(),sequence=useRef(0),isReading=useRef(false);
    const index=entries.findIndex(e=>e.row.species_id===focus.species&&e.item.id===focus.id);
    const current=entries[index],name=t('Fotos com este crédito','Photos with this credit');
    const keyOf=e=>JSON.stringify([e.row.species_id,e.item.id,e.item.src]);
    const point=e=>({species:e.row.species_id,id:e.item.id});
    const closePanel=()=>{
      read(false);
      ++sequence.current;
      show(false);wait(false);warn(false);zoom(null);
    };

    const dismiss=()=>details?read(false):closePanel();

    // Uma leitura só de permissões de fotos ao entrar, retomar a página ou pedir ampliação.
    // Reutiliza a mesma projeção e os mesmos critérios de ambiguidade da galeria.
    async function verify(enlarge=false){
      const token=++sequence.current;
      const valid=()=>sequence.current===token;
      wait(true);warn(false);
      if(!await sameOwner(ownerId)){if(valid())invalidate();return}
      if(!valid())return;
      try{
        const result=await db.rpc('app_encyclopedia_photos');
        if(!valid())return;
        if(!await sameOwner(ownerId)){if(valid())invalidate();return}
        if(!valid())return;
        if(result?.error||!Array.isArray(result?.data))throw Error('photos');
        const next=project({data:catalog},result).data;
        const matches=matching(next,item.credit);
        const retained=matches.find(e=>e.row.species_id===focus.species&&e.item.id===focus.id);
        setCatalog(next);
        if(!retained){read(false);zoom(null)}
        else if(enlarge&&current&&retained.item.src===current.item.src)zoom(true);
      }catch{
        if(valid()){warn(true);read(false);zoom(null)}
      }finally{if(valid())wait(false)}
    }
    useLayoutEffect(()=>{latest.current=verify});
    useLayoutEffect(()=>()=>{++sequence.current},[]);
    useLayoutEffect(()=>{
      if(!open)return;
      const el=dialog.current,origin=launcher.current,summary=origin.closest('article')?.querySelector('.wl-species-summary');
      const y=window.scrollY;
      el.showModal();
      function visibility(){
        if(document.hidden){
          ++sequence.current;zoom(null);wait(true);
        }else latest.current();
      }
      document.addEventListener('visibilitychange',visibility);
      return ()=>{
        document.removeEventListener('visibilitychange',visibility);
        el.close();
        const dest=origin.isConnected?origin:summary;
        if(dest?.isConnected){
          dest.focus({preventScroll:true});
          window.scrollTo({top:y,behavior:'instant'});
          queueMicrotask(()=>{
            if(!dest.isConnected&&summary?.isConnected)summary.focus({preventScroll:true});
          });
        }
      };
    },[open]);
    useLayoutEffect(()=>{
      if(!open||busy||error||!current)return;
      if(details){
        dialog.current.scrollTop=0;
        back.current.focus({preventScroll:true});
      }else if(isReading.current){
        dialog.current.scrollTop=position.current;
        reader.current.focus({preventScroll:true});
      }
      isReading.current=details;
    },[details,open,busy,error,current]);
    if(!open&&entries.length<2)return null;
    function launch(e){
      launcher.current=e.currentTarget;
      isReading.current=false;
      select({species:row.species_id,id:item.id});
      show(true);verify();
    }
    function move(i){
      if(document.activeElement?.classList.contains('pf-pick')&&Math.floor(((i+entries.length)%entries.length)/4)!==start/4)
        image.current?.focus({preventScroll:true});
      select(point(entries[(i+entries.length)%entries.length]));
    }
    function explore(){
      position.current=dialog.current.scrollTop;
      read(true);
    }
    const close=t('Fechar','Close'),go=t('Ver espécie','View species'),previous=t('Foto anterior','Previous photo'),next=t('Próxima foto','Next photo');
    const unavailable=t('Esta fotografia não está mais disponível.','This photograph is no longer available.');
    const label=current?.row.common_name,latin=current?.row.scientific_name;
    const start=Math.floor(index/4)*4;
    const title=h('div',{className:'pf-name'},h('strong',null,label),latin&&h('em',{lang:'la'},latin));
    const paging=entries.length>1;
    const ready=!busy&&!error&&current;
    return h(React.Fragment,null,
      button('launch',name,launch,h(React.Fragment,null,icon(art),h('span',null,name),icon('M9 5l7 7-7 7')),
        {'aria-haspopup':'dialog',ref:launcher}),
      open&&h('dialog',{ref:dialog,className:'pf-panel','aria-label':details&&label?label:name,
        onCancel:e=>{if(e.target===dialog.current){e.preventDefault();dismiss()}},
        onClick:e=>{if(e.target===dialog.current)dismiss()},
        onKeyDown:e=>{
          if(!ready||details||full||!paging||e.altKey||e.metaKey||e.ctrlKey)return;
          if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
            e.preventDefault();move(index+(e.key==='ArrowRight'?1:-1));
          }
        }},
        h('div',{className:'pf-page'},
          h('header',null,
            details?button('back',t('Voltar à foto','Back to photo'),dismiss,
              h(React.Fragment,null,icon('M19 12H4m7-7-7 7 7 7'),t('Voltar à foto','Back to photo')),{ref:back}):
              h('h2',null,name),
            button('close',close,closePanel,icon('M5 5l14 14M19 5 5 19'))),
          busy?h('p',{role:'status'},t('Conferindo suas descobertas…','Checking your discoveries…')):
          error?h('div',{role:'alert'},h('p',null,t('Não foi possível conferir suas fotos.','Could not check your photos.')),
            button('retry',t('Tentar novamente','Try again'),()=>verify())):
          !current?h('p',{role:'status'},unavailable):
          h(React.Fragment,null,
          details&&h('div',{className:'pf-sheet'},title,
            h(Science,{row:current.row,habitats:current.row.biomes,stats:progress?.[current.row.species_id],
              counts,progressOK:!!progress,en})),
          h('div',{className:'pf-content',hidden:details},
            h('div',{className:'pf-byline'},h(Credit,{item:current.item,en}),
              h('span',null,t('Suas descobertas','Your discoveries'))),
            button('image',t('Ampliar foto de ','Enlarge photo of ')+label,()=>verify(true),
              h(React.Fragment,null,h(Photo,{key:keyOf(current),entry:current,en}),icon(expand)),{'aria-haspopup':'dialog',ref:image}),
            h('div',{className:'pf-caption'},
              h('div',{'aria-live':'polite','aria-atomic':true},title,
                h('small',null,(index+1)+t(' de ',' of ')+entries.length)),
              button('read',go,explore,h(React.Fragment,null,go,icon('M9 5l7 7-7 7')),{ref:reader})),
            paging&&h('div',{className:'pf-controls'},
              button('prev',previous,()=>move(index-1),icon('M15 5l-7 7 7 7')),
              h('div',{className:'pf-strip'},entries.slice(start,start+4).map((e,i)=>
                button('pick',t('Foto ','Photo ')+(start+i+1)+' · '+e.row.common_name,()=>move(start+i),
                  h(Photo,{entry:e,small:true,en}),{key:keyOf(e),'aria-pressed':index===start+i}))),
              button('next',next,()=>move(index+1),icon('M9 5l7 7-7 7'))),
            h('p',{className:'pf-note'},t('Fotos agrupadas pela grafia do crédito. Pessoas diferentes podem usar o mesmo nome.',
              'Photos are grouped by the exact credit. Different people may use the same name.')))),
          full&&ready&&h(Viewer,{item:current.item,row:current.row,en,trigger:null,close:()=>{zoom(null);requestAnimationFrame(()=>image.current?.focus({preventScroll:true}))}}))));
  }
  globalThis.EmaePortfolio=Object.freeze({Entry,sameOwner,Thumb,Card});
})();
