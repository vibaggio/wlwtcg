// Rotas da sessão autenticada. O histórico recebe apenas dois números, nunca
// filtros, nomes, credenciais ou escolhas de compra. O menu vem de Main.
(()=>{
  if(typeof React==='undefined')return;
  const {createElement:h,useState,useRef,useLayoutEffect,useCallback,useContext}=React;
  const Context=React.createContext(null);
  const media='(max-width:850px), (pointer:coarse) and (max-width:1024px) and (max-height:500px)';
  const isMobile=()=>window.matchMedia(media).matches;
  const dialogs='dialog[open],[role="dialog"][aria-modal="true"]:not(dialog)';
  function topLayer(){
    const active=document.activeElement?.closest(dialogs);
    return active || [...document.querySelectorAll(dialogs)].filter(el=>el.getClientRects().length).pop();
  }
  function dismiss(layer){
    // Deixe a própria tela tratar a saída. Isso conserva bloqueios durante
    // gravações, a confirmação de Trilhas e a ordem de modais sobrepostos.
    if(layer.matches('dialog')){
      if(layer.requestClose)layer.requestClose();
      else if(layer.dispatchEvent(new Event('cancel',{cancelable:true})))layer.close();
    }else{
      layer.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
    }
  }
  function savePosition(entry){
    entry.y=window.scrollY;
    const button=document.activeElement?.closest('button,[role=button]');
    if(button?.closest('main')&&!button.closest(dialogs)){
      entry.focus=button.getAttribute('aria-label')||button.textContent;
    }
  }
  function showPosition(entry,returning){
    const main=document.querySelector('.wl-book main.revista-page');
    if(!main)return;
    const y=returning?entry.y||0:0;
    const focus=returning&&entry.focus;
    main.focus({preventScroll:true});
    // Aguarde a lista real, inclusive imagens tardias. O primeiro gesto do
    // usuário encerra a restauração para nunca disputar a rolagem com ele.
    let observer,timer;
    const stop=()=>{
      clearTimeout(timer);
      observer?.disconnect();
      for(const key of ['pointerdown','touchstart','wheel','keydown'])window.removeEventListener(key,stop,true);
    };
    const restore=()=>{
      if(topLayer()){stop();return}
      const button=focus&&Array.from(main.querySelectorAll('button,[role=button]')).find(b=>
        (b.getAttribute('aria-label')||b.textContent)===focus&&!b.disabled&&b.getClientRects().length);
      if(button)button.focus({preventScroll:true});
      window.scrollTo({top:y,behavior:'instant'});
      if((button||!focus)&&Math.abs(window.scrollY-y)<2)stop();
    };
    if(y||focus){
      observer=new ResizeObserver(restore);
      observer.observe(main);
      timer=setTimeout(stop,3500);
      for(const key of ['pointerdown','touchstart','wheel','keydown'])window.addEventListener(key,stop,{capture:true,passive:true});
    }
    restore();
    return stop;
  }
  function useRoutes(initial){
    const [mobile,setMobile]=useState(isMobile);
    const [entry,setEntry]=useState(()=>({id:0,view:initial(),memo:{}}));
    const routes=useRef(null);
    if(!routes.current)routes.current={session:Date.now(),stack:[entry],cursor:0,serial:0,returning:false};
    const memory=routes.current;
    const active=()=>memory.stack[memory.cursor];
    function write(method,sheet=false){
      try{
        history[method]({...history.state,emae:{session:memory.session,id:active().id,sheet}},'');
      }catch{memory.local=true}
    }
    const go=useCallback((view,details)=>{
      if(!view)return;
      if(active().view===view){
        window.scrollTo({top:0,behavior:'instant'});
        return;
      }
      savePosition(active());
      const next={id:++memory.serial,view,memo:details||{}};
      memory.stack.splice(++memory.cursor,Infinity,next);
      // A navegação feita de dentro de um diálogo substitui a entrada dele.
      write(history.state?.emae?.sheet?'replaceState':'pushState');
      memory.returning=false;
      setEntry(next);
    },[]);
    function visit(index){
      if(index===memory.cursor||index<0)return;
      savePosition(active());
      memory.cursor=index;
      memory.returning=true;
      setEntry(active());
    }
    const back=useCallback(()=>{
      if(memory.cursor===0)go('hoje');
      else if(memory.local)visit(memory.cursor-1);
      else history.back();
    },[]);
    useLayoutEffect(()=>{
      const query=matchMedia(media);
      const resize=()=>setMobile(query.matches);
      query.addEventListener('change',resize);
      const previous=history.scrollRestoration;
      history.scrollRestoration='manual';
      write('replaceState');
      const checkLayer=()=>{
        const state=history.state?.emae;
        if(memory.local||state?.session!==memory.session||state.id!==active().id)return;
        const layer=topLayer();
        if(layer&&!state.sheet)write('pushState',true);
        if(!layer&&state.sheet&&!memory.closing){
          memory.closing=true;
          history.back();
        }
      };
      function onHistory(event){
        memory.closing=false;
        const state=event.state?.emae;
        if(state?.session!==memory.session)return;
        const layer=topLayer();
        if(layer&&!state.sheet&&state.id===active().id){
          dismiss(layer);
          requestAnimationFrame(checkLayer);
          return;
        }
        // Forward nunca repete uma ação nem reabre uma confirmação.
        if(state.sheet&&!layer){
          if(memory.cursor<memory.stack.length-1)history.forward();
          else history.back();
          return;
        }
        visit(memory.stack.findIndex(row=>row.id===state.id));
      }
      function rememberTrigger(event){
        const button=event.target.closest('main button,main [role=button]');
        if(button&&!button.closest(dialogs))active().focus=button.getAttribute('aria-label')||button.textContent;
      }
      document.addEventListener('click',rememberTrigger,true);
      window.addEventListener('popstate',onHistory);
      const modals=new MutationObserver(changes=>{
        if(changes.some(change=>change.type==='attributes'||[...change.addedNodes,...change.removedNodes].some(n=>
          n.nodeType===1&&(n.matches('dialog,[aria-modal]')||n.querySelector('dialog,[aria-modal]')))))checkLayer();
      });
      modals.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','aria-modal']});
      checkLayer();
      return ()=>{
        modals.disconnect();
        query.removeEventListener('change',resize);
        document.removeEventListener('click',rememberTrigger,true);
        window.removeEventListener('popstate',onHistory);
        history.scrollRestoration=previous;
      };
    },[]);
    useLayoutEffect(()=>{
      if(entry.id===0&&!memory.returning)return;
      return showPosition(entry,memory.returning);
    },[entry]);
    const wardrobe=useRef({});
    return [entry.view,go,{mobile,back,memo:entry.memo,wardrobe,previous:memory.stack[memory.cursor-1]?.view}];
  }
  function Shell({navigation,children,...props}){
    return h(Context.Provider,{value:navigation},h('div',props,children));
  }
  const useNavigation=()=>useContext(Context);
  const icon=name=>h(CleanNavIcon,{name});
  function Strip({items,current,pick,label,badges,en}){
    return h('div',{className:'atlas-mobile-icons'},h('div',{className:'atlas-strip ea-tabs'},items.map(group=>{
      const key=group.key,children=group.items||[group];
      const active=children.some(item=>item.key===current)||current==='menu-'+key||
        (key==='mais'&&current==='jogador')||(key==='jogar'&&current==='expedition');
      const alerts=children.some(item=>badges[item.key]>0);
      const name=key==='hoje'?(en?'Home':'Início'):label('nav_'+key);
      const destination=key==='hoje'||key==='colecao'?key:'menu-'+key;
      return h('button',{type:'button',key,'data-group':key,'data-active':active,'aria-current':active?'page':undefined,
        'aria-label':name+(alerts?(en?', updates available':', há novidades'):''),
        onClick:()=>pick(destination)},h('span',{className:'ea-tab-icon'},icon(key)),h('span',null,name),
        alerts&&h('i',{'aria-hidden':true}));
    })));
  }
  const thumb=(src)=>h('img',{src,alt:'',decoding:'async',onError:e=>{e.currentTarget.hidden=true}});
  function PersonalLook({character}){
    const camera=globalThis.FieldRewards?.useWear?.()?.camera;
    return h(PixelCharacter,{cfg:{...character,camera},scale:2});
  }
  function art(key,profile){
    if(key==='calendar')return h('span',{className:'ea-art','aria-hidden':true},h(EmaeCalendar.Icon,{}));
    if(key==='profile')return h('span',{className:'ea-art','aria-hidden':true},icon('conta'));
    if(key==='personal'||key==='loja')return h('span',{className:'ea-art ea-look','aria-hidden':true},h(PersonalLook,{character:profile?.character}));
    if(key==='versos'||key==='mine')return h('span',{className:'ea-art ea-fan','aria-hidden':true},
      ...['guara','legado','nascente'].map(id=>thumb('emae/versos/artes/mini/'+id+'.webp')));
    if(key==='pacotes')return h('span',{className:'ea-art ea-pack-art'},thumb('brand/packs/arara-fechado-v1.webp'));
    const scene={trilhas:'atlantic',quiz:'river',jogar:'savanna',caderno:'canopy'}[key];
    return h('span',{className:'ea-art'+(scene?' ea-land':'')},scene&&thumb('brand/trilhas/'+scene+'.webp'),icon(key));
  }
  function NewsLink({en}){
    return h(React.Fragment,null,window.EmaeCalendar&&h(EmaeCalendar.Trigger,{en}),h(Bell,{en}));
  }
  function Bell({en}){
    function read(){
      const news=document.querySelector('main details.today-news');
      if(!news)return;
      news.open=true;
      news.querySelector('summary')?.focus({preventScroll:true});
      news.scrollIntoView({block:'start'});
    }
    return h('button',{type:'button',className:'ea-nav-circle ea-bell',onClick:read,'aria-label':en?'News':'Novidades'},
      window.EmaeDates&&h(EmaeDates.Badge),
      h('svg',{width:23,height:23,viewBox:'0 0 24 24',stroke:'currentColor',fill:'none',strokeWidth:1.8,strokeLinecap:'round','aria-hidden':true},
        h('path',{d:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Zm6 3q2 3 4 0M12 2v1'})));
  }
  function QuickLinks({en,profile,onNavigate,slot}){
    const {personal,backs}=useNavigation();
    const quick=(key,title,action)=>h('button',{type:'button',onClick:action,
      'aria-label':key==='trilhas'?(en?'Play Trilhas':'Jogar Trilhas'):undefined,
      'aria-haspopup':key==='personal'||key==='versos'?'dialog':undefined},art(key,profile),title);
    return h(React.Fragment,null,h('div',{className:'ea-quick'},
      h('div',{className:'ea-free-slot',ref:slot}),
      h('h2',null,en?'Shortcuts':'Atalhos'),
      h('div',{className:'ea-shortcuts'},quick('trilhas','Trilhas',()=>onNavigate('trilhas')),
        quick('personal',en?'Customize':'Personalizar',personal),
        window.EmaeVersos?quick('versos',en?'My card backs':'Meus versos',()=>backs()):quick('colecao',en?'Collection':'Coleção',()=>onNavigate('colecao')))),
      EmaeMobile.TodayEvents&&h(EmaeMobile.TodayEvents,{lang:en?'en':'pt'}),
      h('h2',{className:'ea-journey'},en?'Your journey':'Sua jornada'));
  }
  function FreePack({en,ready,opened,onNavigate,wait}){
    const text=opened?(en?'Opened today':'Aberto hoje'):ready?(en?'Available now':'Disponível agora'):wait;
    const action=opened?(en?'View cards':'Ver cartas'):ready?(en?'Open':'Abrir'):(en?'Packs':'Pacotes');
    return h('div',{className:'ea-daily'},art('pacotes'),
      h('span',null,h('strong',null,en?'Free pack':'Pacote grátis'),h('small',null,text)),
      h('button',{type:'button',onClick:()=>onNavigate(opened?'colecao':'pacotes')},action));
  }
  function Destinations({items,current,pick,label,badges,en,profile,account,diary}){
    const calendar=window.EmaeCalendar?.useCalendar();
    const {personal,avatar,backs,back,previous}=useNavigation();
    if(current==='hoje')return null;
    const hub=current.startsWith('menu-')?current.slice(5):null;
    const collection=['colecao','especies','albuns'].includes(current);
    const group=items.find(item=>item.key===(hub||'colecao'));
    const t=(pt,eng)=>en?eng:pt;
    const name=key=>key==='trocas'?t('Trocas','Trades'):label('tab_'+key);
    const title=hub?label('nav_'+hub):null;
    const from=!previous||previous==='hoje'?t('Início','Home'):previous.startsWith('menu-')?label('nav_'+previous.slice(5)):previous==='jogador'?t('Perfil','Profile'):
      previous==='expedition'?t('Expedição','Expedition'):name(previous||'hoje');
    const heading=h('div',{className:'ea-route'},
      h('button',{type:'button',className:'ea-return',onClick:back,'aria-label':t('Voltar para ','Back to ')+from},
        h('span',{className:'ea-nav-circle','aria-hidden':true},'‹'),!hub&&t('Voltar','Back')),
      title&&h('h1',null,title));
    if(collection)return h(React.Fragment,null,heading,h('nav',{className:'atlas-flyout ea-destinations ea-segments','aria-label':label('nav_colecao')},
      group.items.map(({key,disabled})=>h('button',{type:'button',key,disabled,'data-to':key,'aria-current':key===current?'page':undefined,
        onClick:()=>pick(key)},name(key)))));
    if(!hub||!group)return heading;
    const options=new Map(group.items.map(item=>[item.key,item]));
    const subtitles={
      jogar:t('Super Trunfo · 5 cartas','Super Trump · 5 cards'),trilhas:t('Fotografia de natureza','Wildlife photography'),
      quiz:t('Individual ou em duelo','Solo or head-to-head'),caderno:globalThis.EmaeEquilibrio?.active?t('Conservação','Conservation · PT'):'Pantanal',
      pacotes:t('Abrir e descobrir cartas','Open and discover cards'),loja:t('Experimentar conjuntos','Try on sets'),
      versos:t('Testar nas suas cartas','Try on your cards'),mercado:t('Comprar e anunciar','Buy and list cards'),
      trocas:t('Negociar com outras pessoas','Trade with players'),apoiador:t('Apoiar o projeto','Support the project'),
      conta:t('Perfil, acesso e família','Profile, sign-in and family')
    };
    function row(key,title,action,sub){
      const count=badges[key]||0;
      return h('button',{key,type:'button',className:'ea-destination','data-to':key,disabled:options.get(key)?.disabled,
        'aria-haspopup':['personal','avatar','mine','calendar'].includes(key)?'dialog':undefined,
        'aria-label':title+(count?' ('+count+')':''),onClick:action},art(key,profile),
        h('span',{className:'ea-dest-copy'},h('strong',null,title),sub&&h('small',null,sub)),
        h('span',{'aria-hidden':true,className:'ea-arrow'},count||'›'));
    }
    const item=key=>options.has(key)&&row(key,name(key),()=>pick(key),subtitles[key]);
    const customize=row('personal',t('Personalizar','Customize'),personal,t('Personagem e avatar','Character and avatar'));
    const owned=window.EmaeVersos&&row('mine',t('Meus versos','My card backs'),()=>backs(),t('Padrão e escolhas por carta','Default and individual choices'));
    let body;
    if(hub==='mais'){
      const section=(title,...rows)=>h('section',{className:'ea-link-group'},h('h2',null,title),...rows);
      const extras=group.items.filter(x=>!['conquistas','ranking','conta','instrucoes'].includes(x.key));
      body=h(React.Fragment,null,
        section(t('Perfil e visual','Profile and appearance'),
          row('profile',t('Meu perfil','My profile'),()=>pick('conta'),profile.username),customize,
          row('avatar',t('Avatares','Avatars'),avatar),owned),
        section(t('Progresso','Progress'),item('conquistas'),item('ranking'),
          calendar&&row('calendar',t('Calendário de campo','Field calendar'),calendar.open,t('Check-ins, eventos e atividades','Check-ins, events and activity')),
          row('especies',t('Diário de campo','Field diary'),diary,t('Histórico de expedições','Past outings'))),
        section(t('Conta e ajuda','Account and help'),
          options.has('conta')&&row('conta',name('conta'),()=>typeof fieldAccountNav!=='undefined'&&fieldAccountNav?fieldAccountNav.edit(pick):pick('conta'),subtitles.conta),
          item('instrucoes'),...extras.map(x=>item(x.key))),
        account(()=>{},true));
    }else if(hub==='loja'){
      body=h(React.Fragment,null,h('div',{className:'ea-store-tiles'},
        ['pacotes','loja','versos','mercado'].map(item)),
        ...group.items.filter(x=>!['pacotes','loja','versos','mercado'].includes(x.key)).map(x=>item(x.key)),
        h('h2',null,t('Usar o que já tenho','Use what I own')),customize,owned);
    }else body=group.items.map(x=>item(x.key));
    return h(React.Fragment,null,heading,h('nav',{className:'atlas-flyout ea-destinations ea-hub ea-hub-'+hub,'aria-label':title},body));
  }
  function scopeCards(cards,scope,ids){
    if(scope==='pack'){
      const opened=new Set(ids);
      return cards.filter(c=>opened.has(c.card_id));
    }
    if(scope==='repeats'){
      const counts=new Map();
      for(const c of cards)if(c.species_id)counts.set(c.species_id,(counts.get(c.species_id)||0)+1);
      return cards.filter(c=>counts.get(c.species_id)>1);
    }
    return cards;
  }
  function CollectionTools({en,scope,setScope,f,setF,hasPack,locked}){
    const search=en?'Search by name':'Buscar por nome';
    const filter=(value,name)=>h('button',{type:'button','data-filter':value,'aria-pressed':scope===value,
      disabled:locked,onClick:()=>setScope(value===scope?'all':value)},name);
    return h('div',{className:'ea-card-tools'},
      h('input',{type:'search','aria-label':search,placeholder:search,value:f.q,
        onChange:e=>setF({...f,q:e.target.value})}),
      h('div',{role:'group','aria-label':en?'Show cards':'Exibir cartas'},
        hasPack&&filter('all',en?'All':'Todas'),filter('repeats',en?'Duplicates':'Repetidas'),
        hasPack&&filter('pack',en?'From pack':'Do pacote')));
  }
  window.EmaeMobile={scopeCards,CollectionTools,useRoutes,useNavigation,Shell,Strip,NewsLink,QuickLinks,FreePack,Destinations};
})();
