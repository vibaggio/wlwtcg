// A mesma carta em Hoje, Coleção, Álbuns e Pacotes. As operações pertencem à tela de origem.
(()=>{
  if(typeof CardModal!=='function'||typeof React==='undefined'||typeof HTMLDialogElement==='undefined'||
     !HTMLDialogElement.prototype.showModal)return;
  const {createElement:h,useRef,useState,useLayoutEffect}=React;
  const previous=CardModal;
  const symbols={
    close:'M5 5l14 14M19 5 5 19',flip:'M4 8h15l-4-4M20 16H5l4 4',
    photo:'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M16 8h.1',
    zoom:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    book:'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2Zm0 0v15',
    star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
    album:'M5 3h15v18H5zM3 8h4m-4 8h4m3-4h7m-3.5-3.5v7',
    card:'M5 2h14v20H5zM8 5h8v8H8zM8 17h5',back:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3'
  };
  const icon=(name,filled=false)=>h('svg',{viewBox:'0 0 24 24',width:19,height:19,fill:filled?'currentColor':'none',
    'aria-hidden':true,stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round'},h('path',{d:symbols[name]}));

  function useDialog(){
    const ref=useRef(null);
    useLayoutEffect(()=>{
      const node=ref.current;
      node.showModal();
      return ()=>node.close();
    },[]);
    return ref;
  }
  function dismiss(event,close){
    event.stopPropagation();
    if(event.target!==event.currentTarget)return;
    if(event.type==='cancel'){event.preventDefault();close();return}
    const rect=event.currentTarget.getBoundingClientRect();
    if(event.clientY<rect.top||event.clientY>rect.bottom||event.clientX<rect.left||event.clientX>rect.right)close();
  }
  function Confirm({card,kind,t,busy,cancel,run,ownerId,en}){
    const dialog=useDialog(),id=React.useId(),paste=kind==='paste';
    if(paste)return h('dialog',{ref:dialog,className:'ea-spec-confirm','aria-label':t('Colar no álbum?','Paste into album?'),
      onCancel:e=>dismiss(e,cancel),onClick:e=>dismiss(e,cancel)},
      globalThis.EmaeConfirmacaoAlbum
        ? h(EmaeConfirmacaoAlbum.Review,{card,ownerId,en,busy,cancel,shortcut:true,run:review=>run(kind,review)})
        : h('button',{type:'button',onClick:cancel},t('Verificação indisponível. Fechar','Check unavailable. Close')));
    const title=t('Devolver carta?','Return card?');
    const coins=scrapOf(card.rarity_tier);
    return h('dialog',{ref:dialog,className:'ea-spec-confirm','aria-labelledby':id,'aria-describedby':id+'-message',
      onCancel:e=>dismiss(e,cancel),onClick:e=>dismiss(e,cancel)},
      h('h3',{id},title),
      h('p',{id:id+'-message'},h('b',null,card.common_name,card.serial_number?' · #'+card.serial_number:''),
          t(' sai da coleção e você recebe '+coins+' moedas.',' will leave your collection and you will receive '+coins+' coins.')),
      h('div',null,
        h('button',{type:'button',disabled:busy,onClick:cancel},t('Cancelar','Cancel')),
        h('button',{type:'button',disabled:busy,className:'ea-spec-danger',onClick:()=>run(kind)},
          busy?t('Aguarde…','Please wait…'):t('Confirmar','Confirm'))));
  }
  function Facts({card,lang,notebook,t}){
    const en=lang==='en',values=card.attributes||{},review=globalThis.EmaeRC03,held=review?.held(card);
    function unit(key,attr){
      const raw=typeof attr.unit==='string'?attr.unit.trim():'';
      if(!raw)return t('Sem unidade','No unit');
      return key==='lifespan'&&['anos','years','yr'].includes(raw)?attrUnitLabel(key,raw,en):raw;
    }
    const local=(value,exact=false)=>{
      if(value==null || !/^\d+(\.\d+)?$/.test(String(value)) || !Number.isFinite(Number(value)))return '—';
      return (exact?String(value):fmtCardValue(value)).replace('.',en?'.':',');
    };
    const labels={mass:t('Massa','Mass'),length:t('Comprimento','Length'),lifespan:t('Vida','Lifespan')};
    const score=globalThis.EmaeAcervo?.floatText
      ?EmaeAcervo.floatText(card.float_score,en)
      :card.float_score!=null&&Number.isFinite(Number(card.float_score))?String(card.float_score).replace('.',en?'.':','):null;
    const finish=globalThis.EmaeAcervo?.finishLabel(card.art_style_key,en)||card.art_style;
    const author=cardAuthor(card.photographer);
    const row=(key,value)=>value&&h('div',null,h('dt',null,key),h('dd',null,value));
    return h(React.Fragment,null,
      !notebook&&ATTR_ORDER.some(k=>values[k])&&h('h3',null,t('Valor da carta','Card value')),
      notebook?h('div',{className:'ea-spec-field'},notebookDetails(notebook,card)):
      ATTR_ORDER.some(k=>values[k])&&h('dl',{className:'ea-spec-stats'},ATTR_ORDER.map(key=>{
        const attr=values[key];
        return attr&&h('div',{key},h('dt',null,h('span',null,h(AttrIcon,{attrKey:key,size:'1.2em'})),labels[key]),
          h('dd',null,local(attr.value),local(attr.value)!=='—'&&h('span',null,' ',unit(key,attr))));
      })),
      h('dl',{className:'ea-spec-data'},
        !held&&row(t('Ambientes do jogo','Game habitats'),globalThis.EmaeAmbientes?.list(h,card.scientific_name,en)),
        row(t('Bioma do jogo','Game biome'),card.primary_biome),
        row(t('Família','Family'),card.family),
        ...(held?[]:globalThis.EmaeEnciclopedia?.assessments?.(card,en)||
          [[t('Conservação no catálogo','Catalog conservation status'),conservLabel(card.conservation_status,lang)]]).map(([key,value])=>row(key,value)),
        author&&h('div',null,h('dt',null,t('Fotografia','Photo')),h('dd',{className:'photocred ea-author'},author))),
      !notebook&&ATTR_ORDER.some(k=>values[k])&&h('p',{className:'ea-spec-note'},
        t('Os valores são sorteados para a carta e não medem o animal da foto. A raridade não indica o risco de extinção da espécie.',
          'The card draw does not measure the animal in the photo. Card rarity does not indicate the species’ extinction risk.')),
      review&&h(review.Panel,{row:card,en}),
      !held&&!notebook&&globalThis.EmaeBiometria?.version==='rc04.1'&&h(EmaeBiometria.Panel,{row:card,en}),
      h('details',{className:'ea-spec-edition'},
        h('summary',null,t('Detalhes da carta','Card details')),
        h('dl',{className:'ea-spec-data'},
          globalThis.EmaeAcervo?.animal(card)&&row(t('Modelo visual','Visual design'),
            EmaeFrenteEQ.visualModel(card)==='legacy'?t('Legado original','Original Legacy'):'Herbário'),
          row(t('Moldura','Frame'),globalThis.WildLensCards?.modelName?.(card.frame_key||'legacy',en)),
          row(t('Acabamento','Finish'),finish),
          row(t('Número de série','Serial number'),card.serial_number?'#'+card.serial_number+(card.max_supply?' / '+card.max_supply:''):null),
          !notebook&&ATTR_ORDER.map(key=>{
            const attr=values[key];
            if(!attr||local(attr.value,true)===local(attr.value))return null;
            return h('div',{key},h('dt',null,labels[key]),h('dd',null,local(attr.value,true),' ',unit(key,attr)));
          }),
          row('Float',score)),
        score&&h('p',null,t('A barra mostra a média das posições de massa, comprimento e vida nas faixas de jogo da espécie. Abaixo de 0,06, a carta é lendária reversa. A partir de 0,94, é lendária. O brilho holográfico é um acabamento independente.',
          'The bar shows the average position of mass, length and lifespan within the game ranges for this species. Below 0.06 the card is reverse legendary. At 0.94 or above it is legendary. Holographic foil is a separate finish.'))));
  }

  // A prévia usa a mesma frente da coleção. Só o servidor pode alterar o exemplar.
  function FramePicker({card,lang,t,cancel,saved}){
    const dlg=useDialog(),title=React.useId(),sending=useRef(false),back=useRef(null);
    const [wallet,setWallet]=useState(null),[model,choose]=useState('legacy');
    const [review,ask]=useState(false),[busy,wait]=useState(false),[issue,error]=useState('');
    const [retry,again]=useState(0);
    const name=key=>WildLensCards.modelName(key,lang==='en');
    const special=['water','film','sun'];
    const pool=special.includes(model)?model:'regular';
    const left=wallet?.[pool]||0;
    const models=['legacy','atlas','kraft','jade',...special.filter(key=>wallet?.[key]>0)];
    React.useEffect(()=>{
      let active=true;
      (async()=>{
        try{
          const result=await db.rpc('app_frame_wallet');
          if(result.error||!Number.isInteger(result.data?.regular))throw Error();
          if(active)setWallet(result.data);
        }catch{if(active)error(t('Saldo indisponível.','Balance unavailable.'))}
      })();
      return ()=>{active=false};
    },[retry]);
    useLayoutEffect(()=>{if(review)back.current?.focus()},[review]);
    function close(){if(!sending.current){if(review)ask(false);else cancel()}}
    async function apply(){
      if(!review||sending.current||model==='legacy'||left<1)return;
      sending.current=true;wait(true);error('');
      try{
        if(!await emaeSessionMatches(card.owner_id)){
          error(t('A sessão mudou. Confira sua coleção.','Session changed. Check your collection.'));
          return;
        }
        const {data,error:failed}=await db.rpc('app_apply_frame',{p_card:card.card_id,p_model:model});
        if(!await emaeSessionMatches(card.owner_id)){
          error(t('A sessão mudou. Confira sua coleção.','Session changed. Check your collection.'));
          return;
        }
        if(failed||!data)throw Error();
        if(data.frame===model){saved(model);return}
        const messages={
          busy:t('Esta carta está ocupada. Tente novamente.','This card is busy. Try again.'),
          permanent:t('Este exemplar já tem uma moldura definitiva.','This copy already has a permanent frame.'),
          unavailable:t('Este exemplar saiu da sua coleção.','This copy is no longer in your collection.'),
          empty:t('Saldo insuficiente para esta moldura.','Insufficient balance for this frame.')
        };
        error(messages[data.error]||t('Confira sua coleção.','Check your collection.'));
      }catch{error(t('Não foi possível confirmar. Confira a coleção antes de repetir.','Could not confirm. Check your collection before trying again.'))}
      finally{sending.current=false;wait(false);ask(false)}
    }
    const btn=(label,click,opts={})=>h('button',{type:'button',disabled:busy,onClick:click,...opts},label);
    return h('dialog',{className:'ea-spec-confirm ef-editor',ref:dlg,'aria-labelledby':title,
      onCancel:e=>dismiss(e,close),onClick:e=>dismiss(e,close)},
      h('h3',{id:title},review?t('Tornar esta moldura definitiva?','Make this frame permanent?'):t('Personalizar moldura','Customize frame')),
      h('section',{className:'ef-grid'},
        h('section',{className:'cs-print'},h(WildLensCards.Face,{c:card,lang,model,notebookView:React.useContext(NotebookView)})),
        h('section',{className:'ef-controls'},
          h('strong',null,card.common_name,card.serial_number?' · #'+card.serial_number:''),
          review?h('p',null,t('Você vai usar 1 aplicação de ','You will use 1 application of '),h('b',null,name(model)),
            t('. A moldura ficará nesta carta para sempre.','. This frame stays on this copy forever.')):
          h(React.Fragment,null,
            h('label',null,t('Prévia','Preview'),
              h('select',{value:model,onChange:e=>choose(e.target.value)},
               models.map(k=>h('option',{key:k,value:k},name(k))))),
            wallet?h('p',{role:'status'},pool==='regular'?t('Saldo comum','Standard balance'):name(pool),' · ',left,
             left===0&&t(' — você pode experimentar sem gastar.',' — preview for free.')):
             !issue&&h('p',{role:'status'},t('Consultando saldo…','Loading balance…')),
            h('small',null,t('A escolha só se torna permanente após sua confirmação.','Your choice becomes permanent only after you confirm.'))),
          issue&&h('p',{role:'alert'},issue),
          h('footer',null,btn(review?t('Voltar','Back'):t('Fechar','Close'),close,{ref:back}),
            review?btn(busy?t('Aguarde…','Please wait…'):t('Confirmar aplicação','Confirm frame'),apply,{className:'ea-spec-primary'}):
            issue&&!wallet?btn(t('Tentar novamente','Retry'),()=>{error('');again(n=>n+1)}):
            !issue&&left>0&&model!=='legacy'&&btn(t('Aplicar moldura','Apply frame'),()=>ask(true),{className:'ea-spec-primary'})))));
  }
  function Specimen({c:original,lang,protection,onClose,onNavigate,manage,showcase,onToggleShowcase,onPaste,onRelease}){
    const notebook=React.useContext(NotebookView),dialog=useDialog(),scene=useRef(null),scroll=useRef(null);
    const id=React.useId(),lock=useRef(false),zoomButton=useRef(null),closeButton=useRef(null);
    const [editing,edit]=useState(false),[applied,setApplied]=useState('');
    const card=applied?{...original,frame_key:applied}:original;
    function saved(model){
      setApplied(model);edit(false);showPhoto(false);flip(false);
      window.dispatchEvent(new CustomEvent('emae:frame',{detail:{id:card.card_id,model}}));
      closeButton.current?.focus();
    }
    const [picking,pick]=useState(false);
    const [back,flip]=useState(false),[photo,showPhoto]=useState(false),[broken,fail]=useState(false);
    const [zoom,enlarge]=useState(false),[confirm,ask]=useState(null),[busy,wait]=useState(false),[error,report]=useState('');
    const t=(pt,en)=>lang==='en'?en:pt;
    const rank=packRarityPresentation(card,lang);
    const blocked=manage&&protection?.status(card.card_id)!=='livre';
    useLayoutEffect(()=>{
      if(blocked&&confirm&&!busy){ask(null);closeButton.current?.focus({preventScroll:true})}
    },[blocked,confirm,busy]);
    const hasPhoto=card.image_url&&!broken,author=cardAuthor(card.photographer);
    const stop=()=>{if(!lock.current)ask(null)};
    const zoomChanged=useRef(false);
    useLayoutEffect(()=>{
      if(!zoomChanged.current)return;
      zoomChanged.current=false;
      const box=scroll.current;
      box.scrollTo(zoom?(box.scrollWidth-box.clientWidth)/2:0,0);
      (zoom?closeButton:zoomButton).current?.focus({preventScroll:true});
    },[zoom]);
    function changeZoom(next){
      zoomChanged.current=true;
      enlarge(next);
    }
    function close(){
      if(confirm)stop();
      else if(zoom)changeZoom(false);
      else if(!lock.current)onClose();
    }
    function tilt(e){
      const node=scene.current;
      if(!node||e.pointerType!=='mouse'||node.closest('.cs-reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const r=e.currentTarget.getBoundingClientRect();
      node.style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*14+'deg) rotateX('+(0.5-(e.clientY-r.top)/r.height)*14+'deg)';
    }
    const restore=useRef(null);
    useLayoutEffect(()=>{
      if(!busy&&restore.current){
        restore.current.focus({preventScroll:true});
        restore.current=null;
      }
    },[busy,confirm]);
    async function run(kind,review){
      if(lock.current||!manage)return;
      lock.current=true;wait(true);report('');
      restore.current=dialog.current.querySelector('[data-operation="'+kind+'"]');
      try{
        const key=card.card_id;
        if(kind==='showcase'){await onToggleShowcase(key,!showcase);return}
        if(kind==='paste'){
          const result=await onPaste(key,review);if(result?.cancelled)return;
          if(result?.warning){report(result.warning);return}
          if(result?.ok){onClose();return}
          report(result?.error==='ja_no_album'?t('Essa espécie neste bioma já está no seu álbum.','This species in this biome is already in your album.'):
            t('Não foi possível colar a carta.','Could not paste the card.'));
        }else if(kind==='return'){
          const result=await onRelease(key);if(result?.cancelled)return;
          if(result)onClose();
          else report(t('Não foi possível devolver a carta.','Could not return the card.'));
        }
      }catch(err){report(err?.message||t('Não foi possível concluir a ação.','Could not complete the action.'))}
      finally{lock.current=false;wait(false);ask(null)}
    }
    const action=(name,label,click,options={})=>h('button',{type:'button',disabled:busy,onClick:click,...options},
      icon(name,name==='star'&&showcase),label);
    const minimize=t('Reduzir','Zoom out');
    const magnify=photo?t('Ampliar foto','Enlarge photo'):t('Ampliar carta','Enlarge card');
    return h('dialog',{ref:dialog,className:'modal ea-specimen','aria-labelledby':id,'data-zoom':zoom,
      onClick:e=>dismiss(e,close),onCancel:e=>dismiss(e,close)},
      h('div',{className:'ea-spec-bar'},
        h('span',{className:'ea-spec-tier',style:{'--tier-color':rank?.color}},
          rank&&globalThis.WildLensCards?.editionIcon?.(rank.tier),rank?.label||t('Raridade indisponível','Rarity unavailable')),
        card.serial_number&&h('span',null,'#',card.serial_number,card.max_supply?' / '+card.max_supply:''),
        action('close',zoom?minimize:t('Fechar','Close'),close,{ref:closeButton})),
      h('div',{className:'ea-spec-scroll',ref:scroll},
        h('section',{className:'ea-spec-visual','aria-label':t('Visualização','View')},
          photo?h('figure',{className:'ea-spec-photo'},
            hasPhoto?h(globalThis.EmaeMedia?.Card||'img',{src:card.image_url,alt:card.common_name,referrerPolicy:'no-referrer',onError:()=>fail(true)}):
              h('p',{role:'status'},t('Fotografia indisponível.','Photo unavailable.')),
            hasPhoto&&author&&h('figcaption',{className:'photocred'},author)):
          h('div',{className:'scene',onPointerMove:tilt,onPointerLeave:()=>{if(scene.current)scene.current.style.transform=''},
            onErrorCapture:e=>{if(e.target.tagName==='IMG'&&e.target.getAttribute('src')===card.image_url)fail(true)}},
            h('div',{className:'tiltwrap',ref:scene},
              h('div',{className:'flip3d'+(back?' flipped':'')},
                h('div',{className:'face front','aria-hidden':back},h(CardFace,{c:broken?{...card,image_url:null}:card,lang})),
                h('div',{className:'face back','aria-hidden':!back},manage&&window.EmaeVersos?h(EmaeVersos.Back,{card,manage,lang}):h(CardBack))))),
          h('div',{className:'ea-spec-tools'},
            !photo&&action('flip',back?t('Ver a frente','See front'):t('Ver o verso','See back'),()=>flip(!back)),
            action(photo?'card':'photo',photo?t('Ver a carta','See card'):t('Ver a foto','See photo'),()=>showPhoto(!photo)),
            (!photo||hasPhoto)&&action('zoom',null,()=>changeZoom(!zoom),{ref:zoomButton,'aria-label':zoom?minimize:magnify,title:zoom?minimize:magnify,'aria-pressed':zoom})),
          !photo&&!back&&window.WildLensCards&&h(WildLensCards.Inspector,{card,scene,lang})),
        h('section',{className:'ea-spec-info',hidden:zoom},
          h('h2',{id},globalThis.EmaeRC03?.popular(card)||card.common_name),card.scientific_name&&!globalThis.EmaeRC03?.held(card)&&h('em',null,globalThis.EmaeRC03?.scientific(card,lang==='en')||card.scientific_name),
          card.alt_art&&h('span',{className:'ea-spec-alt'},t('Arte alternativa','Alternate art')),
          manage&&(protection?.controls([card.card_id],busy)??h('p',{role:'alert'},t('Proteção indisponível','Protection unavailable'))),
          h(Facts,{card,notebook,lang,t}),
          applied&&h('p',{role:'status'},t('Moldura definitiva aplicada · ','Permanent frame applied · '),WildLensCards.modelName(applied,lang==='en')),
          h('div',{className:'ea-spec-actions'},
            onNavigate&&action('book',t('Ver na Enciclopédia','View in the Encyclopedia'),()=>{
              window.__focusSpecies=card.species_id!=null?{id:card.species_id}:card.common_name;onNavigate('especies');onClose();
            },{className:'ea-spec-primary'}),
            manage&&card.owner_id&&card.frame_key==='legacy'&&window.WildLensCards?.modelName&&
              action('card',t('Personalizar moldura','Customize frame'),()=>edit(true),{'aria-haspopup':'dialog'}),
            manage&&card.owner_id&&window.EmaeVersos&&action('card',t('Verso desta carta','Back for this card'),()=>pick(true),{'aria-haspopup':'dialog'}),
            manage&&onToggleShowcase&&action('star',showcase?t('Tirar dos destaques','Remove from showcase'):t('Destacar carta','Showcase card'),()=>run('showcase'),{'data-operation':'showcase','aria-pressed':!!showcase}),
            manage&&onPaste&&action('album',t('Colar no álbum','Paste into album'),()=>{report('');ask('paste')},{disabled:busy||blocked,'data-operation':'paste','aria-haspopup':'dialog'}),
            manage&&onRelease&&action('back',t('Devolver carta','Return card'),()=>{report('');ask('return')},{disabled:busy||blocked,'data-operation':'return',className:'ea-spec-return','aria-haspopup':'dialog'})),
          error&&h('p',{role:'alert'},error))),
      editing&&h(FramePicker,{card,lang,t,cancel:()=>edit(false),saved}),
      picking&&h(EmaeVersos.Picker,{userId:card.owner_id,card,lang,close:()=>pick(false),onSave:()=>{showPhoto(false);flip(true)}}),
      confirm&&h(Confirm,{card,t,kind:confirm,busy,run,cancel:stop,ownerId:onPaste?.ownerId,en:lang==='en'}));
  }
  CardModal=function CardDetail(props){
    const root=document.querySelector('#root .wl-book');
    if(!root)return h(previous,props);
    return ReactDOM.createPortal(h(Specimen,{...props,key:props.c.card_id}),root);
  };
})();
