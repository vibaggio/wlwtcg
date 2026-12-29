// RA06 · Leitura pessoal das cópias em destaque. Sem estado persistente ou rota pública.
(()=>{
  'use strict';
  const {createElement:h,useState,useRef,useLayoutEffect}=React;
  const line=d=>h('svg',{width:21,height:21,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
    strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d}));
  const art='M5 4h14v16H5zM2 7v10M22 7v10M5 16l5-6 4 5 2-2 3 3M15 8h.1';
  const next='m9 5 7 7-7 7',prev='m15 5-7 7 7 7',expand='M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6';
  const text=v=>typeof v==='string'&&v.trim()?v:'';
  const number=v=>/^[1-9]\d*$/.test(String(v))?String(v):'';
  const tiers=['comum','incomum','rara','lendaria','lendaria_reversa'];
  function rows(result){
    if(result?.error||!Array.isArray(result?.data))throw Error('read');
    return result.data;
  }
  function unique(list,key){
    const map=new Map();
    for(const row of list){
      const id=text(row?.[key]);
      if(id)map.set(id,map.has(id)?null:row);
    }
    return map;
  }

  // Não usar a favorita da vitrine nem completar o catálogo com descobertas da espécie.
  function project(c,flag){
    const media=globalThis.EmaeMedia;
    const ok=media?.visible?.(flag)&&media.visible(c)&&media.approved(c.image_url);
    const card={id:c.card_id,name:text(c.common_name),latin:text(c.scientific_name),
      serial:number(c.serial_number),supply:number(c.max_supply),frame:text(c.frame_key),
      finish:text(c.art_style_key),tier:tiers.includes(c.rarity_tier)?c.rarity_tier:'',
      score:c.float_score,stats:[]};
    for(const k of ['mass','length','lifespan']){
      const a=c.attributes?.[k];
      if(!text(a?.unit)||!/^\d+(\.\d+)?$/.test(String(a?.value))||!Number.isFinite(Number(a.value)))continue;
      card.stats.push({key:k,unit:a.unit,value:String(a.value)});
    }
    if(ok){
      card.src=c.image_url;
      card.credit=text(c.photographer);
      const point=v=>v!=null&&String(v).trim()&&Number(v)>=0&&Number(v)<=100?Number(v):50;
      card.focus=point(c.focal_x)+'% '+point(c.focal_y)+'%';
    }
    return card;
  }
  async function read(owner,live){
    async function guard(){
      if(!live()||!await emaeSessionMatches(owner)||!live())throw Error('identity');
    }
    await guard();
    const flags=unique(rows(await db.from('card_instances').select('id, showcase').eq('showcase',true)),'id');
    await guard();
    const ids=Array.from(flags.keys()).filter(id=>flags.get(id)?.showcase===true);
    if(!ids.length)return [];
    // Limitar o tamanho da URL e revalidar a conta entre lotes.
    const loaded=[];
    for(let i=0;i<ids.length;i+=64){
      const batch=ids.slice(i,i+64);
      const response=await db.from('v_card_full').select('*').eq('owner_id',owner).in('card_id',batch);
      await guard();
      for(const card of rows(response))if(batch.includes(card?.card_id))loaded.push(card);
    }
    const cards=unique(loaded,'card_id');
    const result=[];
    for(const id of ids){
      const c=cards.get(id),flag=flags.get(id);
      if(c?.owner_id!==owner||('owner_id' in flag&&flag.owner_id!==owner)||('showcase' in c&&c.showcase!==true))continue;
      result.push(project(c,flag));
    }
    return result;
  }
  function variant(src,size){
    const url=EmaeMedia.url(src,size);
    if(url!==src)return url;
    const u=new URL(src,location.href);
    if(u.origin===location.origin&&/^\/brand\/naturalismo\/[\w-]+\.webp$/.test(u.pathname))return src;
    if(u.origin==='https://media.wildlens.com.br'&&/-(miniatura|carta)\.webp$/.test(u.pathname))return src;
    return null;
  }
  function Photo({card,t,wide,zoom}){
    const [failed,fail]=useState(false);
    if(!card.src)return h('div',{className:'mx-absent'},line(art),t('Fotografia indisponível','Photograph unavailable'));
    const src=wide?card.src:variant(card.src,'carta');
    const content=failed||!src?h('span',{className:'mx-absent'},line(art),
       wide?t('Não foi possível abrir a fotografia.','Could not open the photograph.'):
        t('Abrir fotografia','Open photograph')):
      h(wide?EmaeMedia.Full:'img',{src,alt:card.name,style:{objectPosition:card.focus},
        decoding:'async',referrerPolicy:'no-referrer',onError:()=>fail(true)});
    return h('figure',null,
      wide?h('div',{className:'mx-picture'},content):
        h('button',{type:'button',className:'mx-picture',onClick:zoom,'aria-label':t('Ampliar fotografia','Enlarge photograph')+' · '+card.name},
          content,line(expand)),
      h('figcaption',null,line('M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0'),
        h('span',{className:'photocred',key:card.credit},card.credit||t('Crédito não informado','Credit not provided'))));
  }
  function Specimen({card:c,t,en}){
    const labels={mass:t('Massa','Mass'),length:t('Comprimento','Length'),lifespan:t('Longevidade','Lifespan')};
    const values=c.stats.map(a=>[labels[a.key],a.value.replace('.',en?'.':',')+' '+(en&&a.unit==='anos'?'yr':a.unit)]);
    const known=['legacy','atlas','kraft','jade','film','water','sun'];
    const frame=known.includes(c.frame)?globalThis.WildLensCards?.modelName?.(c.frame,en)||c.frame:c.frame;
    const finish=c.finish==='common_frame'?t('Comum','Common'):globalThis.EmaeAcervo?.finishLabel?.(c.finish,en);
    const score=globalThis.EmaeAcervo?.floatText?.(c.score,en);
    const facts=[...values,['Float',score],[t('Moldura','Frame'),frame],[t('Acabamento','Finish'),finish]].filter(([,v])=>v);
    return h('section',{className:'mx-copy'},
      h('div',{className:'mx-tags'},
        h('strong',null,c.serial?'#'+c.serial+(c.supply?' / '+c.supply:''):t('Sem número','Unnumbered')),
        c.tier&&h('span',null,en?rarityLabel(c.tier,en)+' card':'Carta '+rarityLabel(c.tier,en).toLocaleLowerCase('pt-BR'))),
      h('details',null,h('summary',null,t('Dados do exemplar','Card details'),line('m5 9 7 7 7-7')),
        facts.length>0&&h('dl',null,facts.map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))),
        h('p',null,t('Os atributos são valores do jogo. A raridade da carta não indica o risco de extinção da espécie.',
          'Attributes are game values. Card rarity does not indicate the species’ extinction risk.'))));
  }

  function Gallery({owner,en,t,close,trigger,onNavigate}){
    const modal=useRef(),ticket=useRef(0),touch=useRef(),order=useRef([]),chosen=useRef(),waiting=useRef(false);
    const [view,set]=useState({status:'busy'}),[busy,pending]=useState(false);
    const [slow,notify]=useState(false);
    React.useEffect(()=>{
      if(!busy){notify(false);return}
      const timer=setTimeout(()=>notify(true),350);
      return ()=>clearTimeout(timer);
    },[busy]);
    const {status,card,wide,index,total}=view;
    const title=t('Minha exposição','My exhibition');
    const name=card?.name||t('Nome não informado','Name not provided');
    function leave(){++ticket.current;close()}
    async function load(step=0,large=false){
      if(waiting.current)return;
      waiting.current=true;
      const id=++ticket.current,live=()=>id===ticket.current;
      const previous=chosen.current;
      pending(true);
      try{
        const cards=await read(owner,live);
        if(!live())return;
        const map=new Map(cards.map(c=>[c.id,c]));
        const old=order.current;
        const ids=old.filter(key=>map.has(key)).concat([...map.keys()].filter(key=>!old.includes(key)));
        order.current=ids;
        if(!ids.length){
          set({status:previous?'removed':'empty'});
          return;
        }
        const removed=!!previous&&!map.has(previous);
        const base=removed?Math.max(0,old.indexOf(previous)):Math.max(0,ids.indexOf(previous));
        const pos=(base+(removed?0:step)+ids.length)%ids.length;
        const current=map.get(ids[pos]);
        chosen.current=current.id;
        const enlarge=!!(large&&!removed&&current.src&&card?.src===current.src);
        set({status:'ready',card:current,index:pos,total:ids.length,wide:enlarge,removed});
      }catch(e){
        if(live())set({status:e.message==='identity'?'identity':'error'});
      }finally{
        if(live()){waiting.current=false;pending(false)}
      }
    }
    useLayoutEffect(()=>{
      const el=modal.current,y=scrollY;
      el.showModal();
      el.querySelector('.mx-close').focus({preventScroll:true});
      function visibility(){
        ++ticket.current;waiting.current=false;pending(false);
        set({status:'busy'});
        if(!document.hidden)load();
      }
      document.addEventListener('visibilitychange',visibility);
      if(!document.hidden)load();
      return ()=>{
        ++ticket.current;
        document.removeEventListener('visibilitychange',visibility);
        el.close();
        if(trigger.isConnected){trigger.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'})}
      };
    },[]);
    const wasWide=useRef(false),scroll=useRef(0);
    useLayoutEffect(()=>{
      const el=modal.current;
      if(status==='ready'){
        el.scrollTop=wasWide.current&&!wide?scroll.current:0;
        if(wide!==wasWide.current){
          const dest=el.querySelector(wide?'.mx-back':'.mx-picture');
          if(dest?.tagName==='BUTTON')dest.focus({preventScroll:true});
        }
      }
      if(el.open&&!el.contains(document.activeElement))el.querySelector('.mx-close').focus({preventScroll:true});
      wasWide.current=wide===true;
    },[view]);
    function back(){
      if(wide)set({...view,wide:false});
      else leave();
    }
    const movable=total>1&&!wide&&!busy;
    function key(e){
      if(!movable||e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();load(e.key==='ArrowRight'?1:-1);
    }
    function swipe(e){
      const p=touch.current;touch.current=null;
      if(!p||!movable||e.changedTouches.length!==1)return;
      const delta=e.changedTouches[0].clientX-p.clientX;
      if(Math.abs(delta)>55&&Math.abs(delta)>2*Math.abs(e.changedTouches[0].clientY-p.clientY)){
        e.preventDefault();load(delta<0?1:-1);
      }
    }
    const action=(cls,label,fn,content)=>h('button',{className:'mx-'+cls,type:'button',onClick:fn,'aria-label':label},content||label);
    const empty=status==='empty'||status==='removed';
    const caption=status==='identity'?t('A conta mudou. Reabra seu perfil.','Account changed. Reopen your profile.'):
      status==='busy'?t('Conferindo destaques…','Checking featured cards…'):
      status==='removed'?t('Esta carta saiu dos destaques.','This card is no longer featured.'):
      empty?t('Escolha sua primeira carta','Choose your first card'):t('Não foi possível conferir os destaques.','Could not check featured cards.');
    return ReactDOM.createPortal(h('dialog',{ref:modal,className:'mx-room','aria-label':title,'data-wide':!!wide,
      onCancel:e=>{e.preventDefault();e.stopPropagation();back()},onKeyDown:key,
      onClick:e=>{e.stopPropagation();if(e.target===modal.current)back()}},
      h('div',{className:'mx-canvas'},
        h('header',null,wide?action('back',t('Voltar à exposição','Back to exhibition'),back,
          h(React.Fragment,null,line(prev),t('Voltar','Back'))):h('h2',null,title),
          busy&&slow&&card&&h('span',{role:'status',className:'mx-wait'},t('Conferindo…','Checking…')),
          action('close',t('Fechar','Close'),leave,line('m5 5 14 14M19 5 5 19'))),
        status!=='ready'?h('section',{className:'mx-message',role:status==='error'||status==='identity'?'alert':'status'},
          line(art),h('h3',null,caption),
          empty&&h('p',null,t('Na Coleção, abra uma carta e toque em “Destacar carta”. Os destaques também aparecem no perfil público.',
            'In Collection, open a card and choose “Showcase card”. Featured cards also appear on your public profile.')),
          empty&&onNavigate&&action('go',t('Ir à Coleção','Go to Collection'),()=>{leave();onNavigate('colecao')}),
          status==='error'&&action('go',t('Tentar novamente','Try again'),()=>load())):
        h('div',{className:'mx-work','aria-busy':busy},
          h('div',{className:'mx-stage',onTouchStart:e=>{touch.current=e.touches.length===1?e.touches[0]:null},
            onTouchCancel:()=>{touch.current=null},onTouchEnd:swipe},
            h(Photo,{card,t,wide,zoom:()=>{scroll.current=modal.current.scrollTop;load(0,true)},key:JSON.stringify([card.id,card.src,wide])})),
          h('div',{className:'mx-label'},
            h('div',{className:'mx-pagination'},
              total>1&&!wide&&action('prev',t('Anterior','Previous'),()=>load(-1),line(prev)),
              h('div',{'aria-live':'polite','aria-atomic':true},
                h('small',null,t('Destaque ','Featured ')+(index+1)+t(' de ',' of ')+total),
                h('h3',null,name),card.latin&&h('em',{lang:'la'},card.latin)),
              total>1&&!wide&&action('next',t('Próxima','Next'),()=>load(1),line(next))),
            view.removed&&h('p',{role:'status'},t('A seleção mudou.','Selection updated.')),
            !wide&&h(Specimen,{key:card.id,card,t,en}),
            !wide&&h('p',{className:'mx-privacy'},line('M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3'),
              t('Só você pode abrir a exposição. As cartas em destaque podem aparecer no perfil público.',
                'Only you can open this exhibition. Featured cards may appear on your public profile.')))))),document.body);
  }
  globalThis.EmaeExposicao=function Entry({owner,lang,onNavigate}){
    const en=lang==='en',t=(pt,eg)=>en?eg:pt;
    const [trigger,open]=useState(null);
    return h(React.Fragment,null,h('button',{type:'button',className:'mx-open','aria-haspopup':'dialog',
      onClick:e=>open(e.currentTarget)},line(art),h('span',null,h('strong',null,t('Minha exposição','My exhibition')),
        h('small',null,t('Ver cartas em destaque','View featured cards'))),line(next)),
      trigger&&h(Gallery,{owner,en,t,trigger,close:()=>open(null),onNavigate}));
  };
})();
