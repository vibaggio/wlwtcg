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
  const icon=name=>h(CleanNavIcon,{name:name==='jornada'?'colecao':name});
  function Strip({items,current,pick,label,badges,en}){
    return h('div',{className:'atlas-mobile-icons'},h('div',{className:'atlas-strip ea-tabs'},items.map(group=>{
      const key=group.key,children=group.items||[group];
      const active=children.some(item=>item.key===current)||current==='menu-'+key||
        (key==='mais'&&['jogador','diario','jornada'].includes(current))||(key==='jogar'&&current==='expedition');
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
    if(key==='accounts')return h('span',{className:'ea-art','aria-hidden':true},
      h('svg',{width:24,height:24,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.65,strokeLinecap:'round',strokeLinejoin:'round'},
        h('path',{d:'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6m-6 4h6m-6 4h3'})));
    if(key==='calendar')return h('span',{className:'ea-art','aria-hidden':true},h(EmaeCalendar.Icon,{}));
    if(key==='photographer')return h('span',{className:'ea-art','aria-hidden':true},
      h('svg',{viewBox:'0 0 24 24',stroke:'currentColor',strokeWidth:1.7,fill:'none',strokeLinecap:'round'},
        h('path',{d:'M12 21v-7C12 7 16 4 22 4c0 6-3 10-10 10Zm0 3C5 17 2 13 2 7c6 0 10 4 10 10ZM8 21h8'})));
    if(key==='profile')return h('span',{className:'ea-art','aria-hidden':true},icon('conta'));
    if(key==='loja')return h('span',{className:'ea-art ea-look','aria-hidden':true},h(PersonalLook,{character:profile?.character}));
    if(key==='versos'||key==='mine')return h('span',{className:'ea-art ea-fan','aria-hidden':true},
      ...['guara','legado','nascente'].map(id=>thumb('emae/versos/artes/mini/'+id+'.webp')));
    if(key==='pacotes')return h('span',{className:'ea-art ea-pack-art'},h('span',{className:'ea-pack-mini'},thumb('brand/packs/arara-fechado-v1.webp'),h(JournalMark,{className:'ea-pack-band'})));
    // Small field symbols stay legible without landscape thumbnails.
    const mark={
      trilhas:'M4 10h6l3-4h10l3 4h6v19H4Z M25 19a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M28 14h.3',
      quiz:'M8 27a13 13 0 1 1 6 3L6 32Z M14 14a4 4 0 1 1 6 3.5Q18 19 18 21 M18 25v.3',
      jogar:'M11 10l-6 2 5 19 5-1 M16 6h15v22H16Z M23.5 12l4 5-4 5-4-5Z',
      caderno:'M18 30V19 M11 30h14 M18 22C7 22 5 17 4 10q14 0 14 12Z M18 18C18 8 24 6 32 5q0 13-14 13Z'
    }[key];
    return h('span',{className:'ea-art'+(mark?' ea-game-mark':''),'aria-hidden':true},mark?
      h('svg',{viewBox:'0 0 36 36',fill:'none',stroke:'currentColor',strokeWidth:2.1,strokeLinejoin:'round',strokeLinecap:'round'},h('path',{d:mark})):icon(key));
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
  // Informational only. No checkout, payment SDK, offer selection or network calls.
  function PetalPreview({en}){
    const dialog=useRef(null),t=(pt,eng)=>en?eng:pt;
    const soon=t('Em breve','Coming soon'),title=t('Comprar Pétalas','Buy Petals');
    const flower=(x,y,k,angle)=>h('g',{transform:'translate('+x+' '+y+') rotate('+angle+') scale('+k+')'},
      [0,72,144,216,288].map((a,i)=>h('g',{key:a,transform:'rotate('+a+')'},
        h('path',{d:'M0 3C-22 -7 -20 -35 -5 -30Q0 -26 5 -30C20 -35 22 -7 0 3',fill:i%2?'#f58f9d':'#ffb5b0',stroke:'#af465e',strokeWidth:.85}),
        h('path',{d:'M0 1Q-8 -10 -6 -20L0 -9L5 -22Q9 -9 0 1',fill:'#d45272'}))),
      h('circle',{r:8,fill:'#843447'}),
      [0,60,120,180,240,300].map(a=>h('circle',{key:a,cx:5,cy:0,r:2.3,fill:'#ffd778',transform:'rotate('+a+')'})),
      h('circle',{r:3,fill:'#fff2bd'}));
    const art=small=>h('svg',{'aria-hidden':true,viewBox:small?'0 0 80 80':'0 0 200 130'},
      small?flower(40,41,1.1,16):h('g',null,
        h('path',{fill:'#599378',d:'M192 140Q119 118 75 36Q143 44 192 140M138 101Q112 52 166 3Q176 64 138 101M122 105Q75 66 7 99Q70 136 122 105'}),
        h('path',{fill:'none',stroke:'#b4cf97',strokeWidth:2,d:'M190 134Q105 90 33 101M138 101Q140 67 160 24M184 132L90 52'}),
        flower(78,70,1.48,-18),flower(145,76,.92,27),flower(121,23,.52,8)));
    return h(React.Fragment,null,
      h('button',{type:'button',className:'ea-petal-entry','aria-haspopup':'dialog',onClick:()=>{
        dialog.current.showModal();dialog.current.scrollTop=0;
      }},art(true),h('strong',null,title),h('span',null,soon),h('i',{'aria-hidden':true},'›')),
      h('dialog',{className:'ea-petal-preview',ref:dialog,'aria-labelledby':'ea-petal-title',
        onClick:e=>{if(e.target===dialog.current)dialog.current.close()}},
        h('div',{className:'ea-petal-banner'},art(false),
          h('button',{type:'button','aria-label':t('Fechar','Close'),onClick:()=>dialog.current.close()},'×'),
          h('span',null,soon),h('h2',{id:'ea-petal-title'},title)),
        h('div',{className:'ea-petal-copy'},
          h('p',null,t('Use Pétalas para escolher molduras, versos de cartas e efeitos de abertura.','Use Petals to choose frames, card backs and pack opening effects.')),
          h('ul',{'aria-label':t('Quantidades previstas de Pétalas','Planned Petal amounts')},
            [100,200,400,1000].map(n=>h('li',{key:n},h('strong',null,n.toLocaleString(en?'en-US':'pt-BR')),t('Pétalas','Petals')))),
          h('p',null,t('A compra por Pix ou cartão ainda não está disponível.','Purchases by Pix or card aren’t available yet.')),
          h('aside',null,h('strong',null,t('Você já pode ganhar Pétalas','You can already earn Petals')),
            t('Faça o check-in e participe das atividades do dia. Seus ganhos gratuitos continuam.','Check in and take part in daily activities. Free rewards will continue.')))));
  }

  function Destinations({items,showMarketNotice=false,current,pick,label,badges,en,profile,account,diary}){
    const calendar=window.EmaeCalendar?.useCalendar();
    const {backs,back,previous}=useNavigation();
    if(current==='hoje')return null;
    const hub=current.startsWith('menu-')?current.slice(5):null;
    const collection=['colecao','especies','albuns'].includes(current);
    const group=items.find(item=>item.key===(hub||'colecao'));
    const t=(pt,eng)=>en?eng:pt;
    const name=key=>key==='diario'?t('Diário de campo','Field diary'):key==='jornada'?t('Minha jornada','My journey'):label('tab_'+key);
    const title=hub?label('nav_'+hub):['diario','jornada'].includes(current)?name(current):null;
    const from=!previous||previous==='hoje'?t('Início','Home'):previous.startsWith('menu-')?label('nav_'+previous.slice(5)):previous==='jogador'?t('Perfil','Profile'):
      previous==='expedition'?t('Expedição','Expedition'):name(previous||'hoje');
    const heading=h('div',{className:'ea-route'},
      h('button',{type:'button',className:'ea-return',onClick:back,'aria-label':t('Voltar para ','Back to ')+from},
        h('span',{className:'ea-nav-circle','aria-hidden':true},'‹'),!hub&&t('Voltar','Back')),
      title&&h('h1',null,title),
      hub==='mais'&&h('emae-instalar',{lang:en?'en':'pt-BR',hidden:true}));
    if(collection)return h(React.Fragment,null,heading,h('nav',{className:'atlas-flyout ea-destinations ea-segments','aria-label':label('nav_colecao')},
      group.items.map(({key,disabled})=>h('button',{type:'button',key,disabled,'data-to':key,'aria-current':key===current?'page':undefined,
        onClick:()=>pick(key)},name(key)))));
    if(!hub||!group)return heading;
    const options=new Map(group.items.map(item=>[item.key,item]));
    const subtitles={
      photographer:t('Fotografia, arte e propostas','Photography, art and proposals'),
      jogar:t('Super Trunfo · Compare cinco cartas','Super Trump · Compare five cards'),trilhas:t('Siga pistas e fotografe os animais','Follow clues and photograph wildlife'),
      quiz:t('Reconheça a fauna, a sós ou em duelo','Identify wildlife solo or in a duel'),caderno:t('Proteja seu habitat em seis rodadas','Protect your habitat in six rounds (PT)'),
      pacotes:t('Abrir e descobrir cartas','Open and discover cards'),loja:t('Experimentar conjuntos','Try on sets'),
      versos:t('Testar nas suas cartas','Try on your cards'),
      apoiador:t('Apoiar o projeto','Support the project'),
      conta:t('Acesso e família','Sign-in and family')
    };
    function row(key,title,action,sub){
      const count=badges[key]||0,ready=key==='conquistas'&&count>0;
      if(ready)sub=t('Para resgatar','Ready to claim');
      return h('button',{key,type:'button',className:'ea-destination'+(ready?' ea-claimable':''),'data-to':key,disabled:options.get(key)?.disabled,
        'aria-haspopup':['mine','calendar','accounts'].includes(key)?'dialog':undefined,
        'aria-label':title+(count?' ('+count+')':'')+(ready?' · '+sub:''),onClick:action},art(key,profile),
        h('span',{className:'ea-dest-copy'},h('strong',null,title),sub&&h('small',null,sub)),
        h('span',{'aria-hidden':true,className:'ea-arrow'},count||'›'));
    }
    const item=key=>options.has(key)&&row(key,name(key),()=>pick(key),subtitles[key]);
    let body;
    if(hub==='mais'){
      const section=(title,...rows)=>h('section',{className:'ea-link-group'},h('h2',null,title),...rows);
      const extras=group.items.filter(x=>!['conquistas','ranking','conta','instrucoes'].includes(x.key));
      body=h(React.Fragment,null,
        section(t('Atalhos','Shortcuts'),
          row('profile',t('Meu perfil','My profile'),()=>pick('conta'),t('Personagem, avatares e estação','Character, avatars and station')),
          item('conquistas'),
          calendar&&row('calendar',t('Calendário de campo','Field calendar'),calendar.open,t('Check-ins, eventos e atividades','Check-ins, events and activity')),
          options.has('instrucoes')&&row('instrucoes',name('instrucoes'),()=>pick('instrucoes'),t('Ajuda e primeiros passos','Help and getting started'))),
        section(t('Progresso e coleção','Progress and collection'),
          row('jornada',name('jornada'),()=>pick('jornada'),t('Última carta, estúdio e objetivo','Latest card, studio and goal')),
          row('especies',t('Diário de campo','Field diary'),diary,t('Histórico de expedições','Past outings')),
          item('ranking'),
          window.EmaeVersos&&row('mine',t('Meus versos','My card backs'),()=>backs(),t('Padrão e escolhas por carta','Default and individual choices'))),
        section(t('Conta e projeto','Account and project'),
          options.has('conta')&&row('conta',name('conta'),()=>typeof fieldAccountNav!=='undefined'&&fieldAccountNav?fieldAccountNav.edit(pick):pick('conta'),subtitles.conta),
          window.EmaeAccounts&&row('accounts',t('Transparência','Transparency'),()=>window.EmaeAccounts.open(en),
            t('As contas do Ema’ẽ','Ema’ẽ finances')),...extras.map(x=>item(x.key))),
        account(()=>{},true));
    }else if(hub==='loja'){
      body=h(React.Fragment,null,window.FieldRewards?.Wallet&&h(FieldRewards.Wallet),
        h('div',{className:'ea-store-tiles'},
        ['pacotes','loja','versos'].map(item)),
        ...group.items.filter(x=>!['pacotes','loja','versos'].includes(x.key)).map(x=>item(x.key)),
        showMarketNotice&&h(PetalPreview,{en}),
        showMarketNotice&&h('div',{className:'ea-market-notice',role:'note'},
          h('div',null,h('strong',null,t('Mercado em reais','Market in Brazilian reais')),
            h('span',null,t('Em breve','Coming soon'))),
          h('p',null,t('Compra e venda de cartas via Pix para pessoas de 18 anos ou mais. As vendas por moedas foram encerradas.',
            'Card sales via Pix for players aged 18 and over. Sales for game coins have ended.'))));
    }else if(hub==='jogar'&&window.EmaeModos){
      body=h(window.EmaeModos,{items:group.items,en,name,pick,item});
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
  function CollectionTools({en,scope,setScope,f,setF,hasPack,locked,children}){
    const search=en?'Search by name':'Buscar por nome';
    const filter=(value,name)=>h('button',{type:'button','data-filter':value,'aria-pressed':scope===value,
      disabled:locked,onClick:()=>setScope(value===scope?'all':value)},name);
    return h('div',{className:'ea-card-tools'},
      h('input',{type:'search','aria-label':search,placeholder:children?(en?'Search':'Buscar'):search,value:f.q,
        onChange:e=>setF({...f,q:e.target.value})}),
      h('div',{role:'group','aria-label':en?'Show cards':'Exibir cartas'},
        hasPack&&filter('all',en?'All':'Todas'),filter('repeats',en?'Duplicates':'Repetidas'),
        hasPack&&filter('pack',en?'From pack':'Do pacote')),children);
  }
  window.EmaeMobile={scopeCards,CollectionTools,useRoutes,useNavigation,Shell,Strip,NewsLink,Destinations};
})();
