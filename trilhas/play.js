(() => {
  'use strict';
  const asset = 'trilhas/campo-v10.json?v=passaporte1';
  const digest = '1948405291e901017f82d18f3a4813fae0c015de68a493f66158ca37fb369f2f';
  const available = ['tripod','monopod','binoculars'];
  const endKey = 'wl.trilhas.fim40';

  // A partida é local. O cliente da conta fica exclusivamente nesta página.
  async function check(client,userId,signal,receive) {
    const {data:identity,error:authError} = await client.auth.getUser();
    if (signal.aborted || !userId || authError || identity?.user?.id !== userId) throw Error('session');
    const pending = client.rpc('app_timed_expedition',receive ? {p_action:'status',p_tactic:'field_ecology'} : {p_action:'status'});
    const {data,error} = await (pending.abortSignal ? pending.abortSignal(signal) : pending);
    if (signal.aborted || error || !data || !Array.isArray(data.owned) ||
        !Number.isSafeInteger(data.used) || data.used < 0 ||
        !Number.isSafeInteger(data.finished) || data.finished < 0 ||
        !(Date.parse(data.now) < Date.parse(data.reset))) throw Error('status');
    if (data.active !== null) throw Error(data.active ? 'outing' : 'status');
    if (receive) receive(data.fieldFactors || {});
    return available.filter(item => data.owned.includes(item)).join(',');
  }

  async function additionalSpecies(client,signal){
    // Compatibilidade com instalações anteriores. Uma indisponibilidade não bloqueia a base original.
    const ctrl=new AbortController(),cancel=()=>ctrl.abort();
    signal.addEventListener('abort',cancel,{once:true});
    const timeout=setTimeout(cancel,4500);
    try{
      const call=client.rpc('app_species_expansion',{p_mode:'trilhas'});
      const {data,error}=await (call.abortSignal?call.abortSignal(ctrl.signal):call);
      return !error&&Array.isArray(data)?data:[];
    }catch{return []}
    finally{clearTimeout(timeout);signal.removeEventListener('abort',cancel)}
  }

  async function readGame(signal) {
    const response = await fetch(asset,{signal,credentials:'omit',redirect:'error'});
    if (!response.ok) throw Error('load');
    const bytes = await response.arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if (Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('') !== digest) throw Error('load');
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (payload.version !== 10 || !payload.document.includes('__WL_LOOK__') || !payload.document.includes('__WL_SPECIES__') || !payload.document.includes('__WL_EQUIPMENT__') || !payload.document.includes('__WL_ECO__') || !payload.document.includes('__WL_WALLET__')) throw Error('load');
    return payload.document;
  }

  // A saída automática pode começar em outra aba enquanto o treino está aberto.
  window.addEventListener('wl-expedition-start',()=>{
    try {
      const channel = new BroadcastChannel('wl-trilhas');
      try { channel.postMessage('end'); } finally { channel.close(); }
    } catch {}
    try { localStorage.setItem(endKey,'1'); localStorage.removeItem(endKey); } catch {}
  });

  const names = Object.freeze({tripod:'Tripé',monopod:'Monopé',binoculars:'Binóculos',capa:'Capa de chuva',
    rec:'Gravador',tenda:'Tenda de fotografia',macro:'Lente macro',tele:'Teleobjetiva'});
  const errors = ['funds','restricted','expired','used','quote','gear','session','outing'];
  const id = v => typeof v === 'string' && /^[a-f0-9-]{36}$/.test(v);
  async function wallet(client,userId,signal,action='status',item=null,request=null,payload={}) {
    const call = action==='publish'
      ? client.rpc('app_trilhas_publish_receipt',{p_profile:userId,p_request:request,p_data:payload})
      : client.rpc('app_trilhas_wallet',{p_profile:userId,p_action:action,p_item:item,p_request:request,p_data:payload});
    const {data:d,error} = await (call.abortSignal ? call.abortSignal(signal) : call);
    if (error || signal.aborted || !d) throw Error(errors.includes(error?.message) ? error.message : 'status');
    const key = {start:'run',sight:'ticket',capture:'photo'}[action];
    if (key) {
      if (!id(d[key])) throw Error('status');
      return {[key]:d[key]};
    }
    if (!Number.isSafeInteger(d.balance) || d.balance<0 || !Array.isArray(d.owned) ||
        !Array.isArray(d.paid) || d.paid.length>5 || d.paid.some(s=>typeof s!=='string'||!/^[a-z0-9-]{1,90}$/.test(s)) ||
        !Object.keys(names).every(k=>Number.isSafeInteger(d.prices?.[k]) && d.prices[k]>0) ||
        (action==='publish' && ![0,5].includes(d.award)) || (action==='buy' && !d.owned.includes(item))) throw Error('status');
    return {balance:d.balance,owned:Object.keys(names).filter(k=>d.owned.includes(k)),paid:d.paid,
      canBuy:d.canBuy===true,showShop:d.showShop===true,award:d.award===5?5:0,
      ...(action==='publish'&&Number.isSafeInteger(d.reward_petals)&&d.reward_petals>=0?{reward_petals:d.reward_petals}:{}),
      prices:Object.fromEntries(Object.keys(names).map(k=>[k,d.prices[k]]))};
  }

  // A confirmação é criada no documento do site. O jogo não pode acioná-la nem escolher o preço.
  function confirmPurchase(name,price,balance,signal,t) {
    return new Promise(resolve=>{
      const el=document.createElement('dialog');
      el.className='trails-leave trails-purchase';
      el.setAttribute('aria-labelledby','trails-purchase-title');
      el.setAttribute('aria-describedby','trails-purchase-info');
      const add=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;el.appendChild(n);return n;};
      add('h2',t('Comprar ','Buy ')+name+'?').id='trails-purchase-title';
      add('p',t('Você vai gastar '+price+' moedas da carteira WildLens. Seu saldo passará de '+balance+' para '+(balance-price)+' moedas. O equipamento fica na conta.',
        'Spend '+price+' WildLens coins? Your balance will change from '+balance+' to '+(balance-price)+'. This item stays in your account.')).id='trails-purchase-info';
      const cancel=add('button',t('Cancelar','Cancel')),buy=add('button',t('Comprar por '+price+' moedas','Buy for '+price+' coins'));
      cancel.type=buy.type='button';
      cancel.autofocus=true;
      const abort=()=>done(false);
      const timeout=setTimeout(abort,80000);
      function done(result){
        clearTimeout(timeout);
        signal.removeEventListener('abort',abort);
        document.removeEventListener('visibilitychange',abort);
        el.close();el.remove();resolve(result);
      }
      cancel.onclick=abort;
      buy.onclick=e=>{if(e.isTrusted && el.open && !document.hidden)done(true);};
      el.oncancel=e=>{e.preventDefault();abort();};
      signal.addEventListener('abort',abort,{once:true});
      document.addEventListener('visibilitychange',abort,{once:true});
      document.body.appendChild(el);
      el.showModal();
    });
  }

  function Trilhas({client,userId,lang,onNavigate,onChanged,character}) {
    const [balance,setBalance] = React.useState(null);
    const h = React.createElement, t = (pt,en) => lang === 'en' ? en : pt;
    const camera = window.FieldRewards?.current()?.wear?.camera;
    const [playing,setPlaying] = React.useState(false);
    const [issue,setIssue] = React.useState('');
    const [source,setSource] = React.useState('');
    const [ready,setReady] = React.useState(false);
    const [paused,setPaused] = React.useState(false);
    const player = React.useRef(null), frame = React.useRef(null), leave = React.useRef(null);
    const trigger = React.useRef(null), heading = React.useRef(null);
    React.useEffect(()=>{
      if (!document.querySelector('dialog[open]')) heading.current?.focus({preventScroll:true});
    },[]);
    const labels = {
      outing:t('Você já está em uma expedição automática. Conclua essa saída para jogar Trilhas.',
        'Finish your current automatic expedition before playing Trilhas.'),
      session:t('A sessão mudou. Entre novamente para jogar.','Your session changed. Sign in again to play.'),
      status:t('Não foi possível conferir sua expedição. Tente novamente.','Could not check your expedition. Try again.'),
      changed:t('Seu equipamento mudou. Abra a trilha novamente.','Your gear changed. Reopen the trail.'),
      load:t('Não foi possível abrir a trilha. Confira sua conexão e tente novamente.',
        'Could not load the trail. Check your connection and try again.')
    };

    React.useEffect(()=>{
      if (!playing) return;
      const modal = player.current, dismiss = leave.current;
      const previous = document.body.style.overflow;
      const life = new AbortController();
      let closed = false, validating = false, kit, channel, subscription, factors = {};
      let request, timer, watchdog, loaded = false;
      let account, writing=false, generation=0;
      const send=(seq,data,error)=>frame.current?.contentWindow?.postMessage({type:'wl:wallet:reply',seq,data,error},'*');
      function sync(data,notify=true) {
        const changed=account && account.balance!==data.balance;
        account=data;
        setBalance(data.balance);
        if (changed) Promise.resolve(onChanged?.()).catch(()=>{});
        if (notify && loaded) send(0,data);
      }
      async function transact({seq,action,params}) {
        if (!loaded || document.hidden || !Number.isSafeInteger(seq) || seq<=0 || !params ||
            !['start','sight','capture','buy','publish'].includes(action)) return;
        const write=action==='buy'||action==='publish';
        if (write && writing) return send(seq,null,'busy');
        if (write) {writing=true;generation++;}
        let item=null, request=null, payload;
        const ctrl=new AbortController(),abort=()=>ctrl.abort();
        life.signal.addEventListener('abort',abort,{once:true});
        let timeout;
        try {
          if (action==='buy') {
            item=params.item;
            if (!Object.hasOwn(names,item) || !account.showShop || !account.canBuy) throw Error('restricted');
            if (account.owned.includes(item)) throw Error('quote');
            const price=account.prices[item],balance=account.balance;
            if (price!==params.price || params.balance!==balance) throw Error('quote');
            if (balance<price) throw Error('funds');
            if (!await confirmPurchase(names[item],price,balance,ctrl.signal,t)) throw Error('cancel');
            request=crypto.randomUUID();
            payload={price,balance};
          } else {
            if (action!=='start') {
              if (!id(params.run)) throw Error('expired');
              request=params.run;
            }
            if (action==='start') payload={trail:params.trail,bag:params.bag};
            if (action==='sight') payload={species:params.species,subject:params.subject,kit:params.kit};
            if (action==='capture') payload={ticket:params.ticket,digest:params.digest,score:params.score,ms:params.ms};
            if (action==='publish') payload={photo:params.photo};
          }
          if (closed || ctrl.signal.aborted || document.hidden || JSON.stringify(payload).length>1024) throw Error('status');
          timeout=setTimeout(abort,12500);
          const result=await wallet(client,userId,ctrl.signal,action,item,request,payload);
          if (closed) return;
          if (write) sync(result,false);
          if(action==='capture')void passport();
          send(seq,result);
          if(action==='capture'||action==='publish')window.FieldRewards?.notify();
        } catch(e) {
          if (closed) return;
          if (['session','outing'].includes(e.message)) return stop(e.message);
          send(seq,null,errors.concat('cancel').includes(e.message)?e.message:'status');
        } finally {
          life.signal.removeEventListener('abort',abort);
          clearTimeout(timeout);
          if (write) {
            writing=false;generation++;
            if (!closed && !document.hidden) refresh();
          }
        }
      }
      function stop(reason='') {
        if (closed) return;
        closed = true;
        life.abort();
        request?.abort();
        clearTimeout(timer);
        clearTimeout(watchdog);
        if (frame.current) frame.current.hidden = true;
        setPlaying(false);
        setSource('');
        setReady(false);
        setPaused(false);
        setIssue(reason);
      }
      function ask() {
        if (!loaded) return stop();
        if (!dismiss.open) dismiss.showModal();
      }
      let passportQueue=Promise.resolve();
      function passport(seq=0,params={}) {
        const task=async()=>{
          if(closed)return null;
          const controller=new AbortController(),cancel=()=>controller.abort();
          const timer=setTimeout(cancel,6500);
          life.signal.addEventListener('abort',cancel,{once:true});
          let result=null;
          try{
            const rpc=client.rpc('app_trilhas_passaporte',{p_profile:userId,p_bio:params.bio??null,p_question:params.question??null,p_option:params.option??null});
            const {data,error}=await (rpc.abortSignal?rpc.abortSignal(controller.signal):rpc);
            if(!error&&data?.rows?.length===6)result=data;
          }catch{}finally{
            clearTimeout(timer);
            life.signal.removeEventListener('abort',cancel);
          }
          if(!closed&&seq>=0)frame.current?.contentWindow?.postMessage({type:'wl:pass:reply',seq,result},'*');
          return result?.rows||null;
        };
        passportQueue=passportQueue.then(task,task);
        return passportQueue;
      }
      function message(event) {
        if (closed || !frame.current || event.source !== frame.current.contentWindow) return;
        if(loaded&&event.origin==='null'&&event.data?.type==='wl:pass'&&Number.isSafeInteger(event.data.seq)&&event.data.seq>0){
          void passport(event.data.seq,event.data);
          return;
        }
        if (event.data?.type==='wl:wallet' && event.origin==='null') void transact(event.data);
        if (event.data === 'wl-trilhas:exit') stop();
        if (event.data === 'wl-trilhas:ask') ask();
        if (event.data === 'wl-trilhas:ready') {
          loaded = true;
          send(0,account);
          clearTimeout(watchdog);
          setReady(true);
          if (!document.hidden && !dismiss.open && !frame.current.inert) frame.current.focus();
        }
      }
      function conceal() {
        clearTimeout(timer);
        request?.abort();
        validating = false;
        if (frame.current) {
          frame.current.inert = true;
          frame.current.style.visibility = 'hidden';
        }
        setPaused(true);
      }
      async function refresh() {
        if (closed || validating || document.hidden) return;
        validating = true;
        clearTimeout(timer);
        const control = request = new AbortController();
        const timeout = setTimeout(()=>stop('status'),10000);
        control.signal.addEventListener('abort',()=>clearTimeout(timeout),{once:true});
        try {
          const prior=generation;
          const current = await check(client,userId,control.signal,kit===undefined ? value=>{factors=value} : undefined);
          const snapshot = await wallet(client,userId,control.signal);
          if (closed || control.signal.aborted) return;
          if (!writing && prior===generation) sync(snapshot);
          kit = current;
          if (frame.current) {
            frame.current.inert = false;
            frame.current.style.visibility = '';
          }
          setPaused(false);
          timer = setTimeout(refresh,30000);
        } catch (e) {
          if (!control.signal.aborted) stop(e.message==='outing' || e.message==='session' ? e.message : 'status');
        } finally {
          clearTimeout(timeout);
          if (control === request) validating = false;
        }
      }
      let starting = false;
      async function start() {
        await refresh();
        if (closed || starting || kit === undefined || document.hidden) return;
        starting = true;
        watchdog = setTimeout(()=>stop('load'),30000);
        try {
          const [html,extra,progress] = await Promise.all([readGame(life.signal),additionalSpecies(client,life.signal),passport(-1)]);
          const look=typeof FieldSprites!=='undefined' && FieldSprites.trailFrames ?
            FieldSprites.trailFrames({...character,camera}) : null;
          if (!closed) setSource(html.replace('__WL_PASS__',encodeURIComponent(JSON.stringify(progress))).replace('__WL_LOOK__',()=>encodeURIComponent(JSON.stringify(look))).replace('__WL_SPECIES__',()=>encodeURIComponent(JSON.stringify(extra))).replace('__WL_THEME__',document.documentElement.dataset.theme==='dark'?'dark':'light').replace('__WL_ECO__',encodeURIComponent(JSON.stringify(factors))).replace('__WL_EQUIPMENT__',kit).replace('__WL_WALLET__',encodeURIComponent(JSON.stringify(account))));
        } catch { if (!closed) stop('load'); }
      }
      const onVisibility = () => document.hidden ? conceal() : start();
      const onDeparture = () => stop('outing');
      const onStorage = e => { if (e.key===endKey && e.newValue) onDeparture(); };
      const onHide = () => stop();
      const cancel = e => { e.preventDefault(); ask(); };
      let canSignal = false;
      try {
        channel = new BroadcastChannel('wl-trilhas');
        channel.onmessage = e => { if (e.data === 'end') onDeparture(); };
        canSignal = true;
      } catch {}
      try { localStorage.getItem(endKey); canSignal = true; } catch {}
      modal.showModal();
      document.body.style.overflow = 'hidden';
      modal.addEventListener('cancel',cancel);
      window.addEventListener('message',message);
      window.addEventListener('pagehide',onHide);
      window.addEventListener('storage',onStorage);
      window.addEventListener('wl-expedition-start',onDeparture);
      document.addEventListener('visibilitychange',onVisibility);
      try {
        subscription = client.auth.onAuthStateChange((event,session)=>{
          if (event === 'SIGNED_OUT' || session?.user?.id !== userId) stop('session');
        }).data.subscription;
        if (!canSignal) stop('status');
        else start();
      } catch { stop('session'); }
      const exit = () => stop();
      const back = () => { dismiss.close(); };
      const restore = () => {
        if (!closed && !document.hidden && frame.current && !frame.current.inert) frame.current.focus();
      };
      dismiss.addEventListener('close',restore);
      modal.querySelector('[data-exit]').addEventListener('click',ask);
      dismiss.querySelector('[data-confirm]').addEventListener('click',exit);
      dismiss.querySelector('[data-keep]').addEventListener('click',back);
      return () => {
        closed = true;
        life.abort(); request?.abort();
        clearTimeout(timer); clearTimeout(watchdog);
        subscription?.unsubscribe();
        channel?.close();
        modal.removeEventListener('cancel',cancel);
        window.removeEventListener('message',message);
        window.removeEventListener('pagehide',onHide);
        window.removeEventListener('storage',onStorage);
        window.removeEventListener('wl-expedition-start',onDeparture);
        document.removeEventListener('visibilitychange',onVisibility);
        modal.querySelector('[data-exit]')?.removeEventListener('click',ask);
        dismiss.querySelector('[data-confirm]')?.removeEventListener('click',exit);
        dismiss.querySelector('[data-keep]')?.removeEventListener('click',back);
        dismiss.removeEventListener('close',restore);
        dismiss.close(); modal.close();
        document.body.style.overflow = previous;
        trigger.current?.focus({preventScroll:true});
      };
    },[playing,client,userId]);

    const supported = !!window.HTMLDialogElement?.prototype.showModal && !!window.crypto?.subtle && !!window.crypto?.randomUUID;
    return h(React.Fragment,null,
      window.FieldRewards&&h(FieldRewards.Hint),
      h('section',{className:'trails-intro','aria-labelledby':'trails-name'},
        h('div',{className:'trails-landscape'},
          h('div',null,h('span',null,t('Fotografia · Até 3 min por saída','Photography · Up to 3 min per outing')),h('h1',{id:'trails-name',ref:heading,tabIndex:-1},'Trilhas'))),
        h('div',{className:'trails-copy'},
          h('div',null,
            h('h2',null,t('Sua primeira foto','Your first shot')),
            h('p',null,t('Para aprender, escolha Saída guiada e toque em Frutos na mata. Para explorar por conta própria, abra Saída livre. Você pode comparar os equipamentos na base e ativar objetivos no Caderno.',
              'The game is in Portuguese. Learn with Saída guiada → Frutos na mata or explore on your own with Saída livre. At camp, compare gear in Equipamentos or turn on optional goals in Caderno.'))),
          h('div',{className:'trails-action'},
            h('p',{id:'trails-notice'},h('strong',null,t(
              'Sair ou recarregar apaga as fotos e cartas de treino.',
              'Leaving or reloading clears practice photos and cards.'))),
            h('button',{type:'button',className:'trails-start',ref:trigger,disabled:!supported||playing,
              'aria-haspopup':'dialog','aria-describedby':'trails-notice trails-rules',onClick:()=>{setIssue('');setPlaying(true);}},
              h('svg',{viewBox:'0 0 24 24',width:23,height:23,fill:'none',stroke:'currentColor',strokeWidth:1.8,'aria-hidden':true},
                h('path',{d:'M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z'}),h('circle',{cx:12,cy:13,r:4})),
              t('Jogar Trilhas','Play Trilhas')),
            !supported && h('p',{role:'alert'},t('Atualize o navegador para jogar.','Update your browser to play.'))),
          issue && h('div',{className:'trails-alert',role:'alert'},h('p',null,labels[issue]),
            issue==='outing' && h('button',{type:'button',onClick:()=>onNavigate('expedition')},t('Ver expedição','View expedition'))),
          h('p',{id:'trails-rules'},
            t('Compras usam moedas da conta. Na saída livre sem empréstimos, publicar uma espécie nova na Revista rende 5 moedas, até 25 por semana. Trilhas não consome saídas diárias da conta nem dá cartas para a coleção ou pontos no ranking.',
              'Purchases use your account balance. On free outings without borrowed gear, Revista pays 5 coins per new species, up to 25 per week. Trilhas uses no daily account outings and awards no collectible cards or ranking points.'))),
        window.WildLensTrailPages && h(window.WildLensTrailPages.Guide,{lang,onNavigate})),
      playing && ReactDOM.createPortal(h(React.Fragment,null,
        h('dialog',{ref:player,className:'trails-player','aria-label':'Trilhas'},
          h('div',{className:'trails-bar'},h('strong',null,'Trilhas'),
            balance!==null && h('span',{'aria-live':'polite',className:'trails-balance'},balance+t(balance===1?' moeda':' moedas',balance===1?' coin':' coins')),
            h('button',{type:'button','data-exit':''},t('Sair','Exit'))),
          (!ready||paused) && h('p',{role:'status'},paused?t('Conferindo sessão…','Checking session…'):t('Preparando a trilha…','Preparing the trail…')),
          source && h('iframe',{ref:frame,style:{visibility:paused?'hidden':''},inert:paused?'':undefined,title:'WildLens Trilhas',lang:'pt-BR',sandbox:'allow-scripts',
            referrerPolicy:'no-referrer',srcDoc:source})),
        h('dialog',{ref:leave,className:'trails-leave','aria-labelledby':'trails-leave-title','aria-describedby':'trails-leave-detail'},
          h('h2',{id:'trails-leave-title'},t('Sair da trilha?','Leave the trail?')),
          h('p',{id:'trails-leave-detail'},t('As fotos e as cartas de treino desta visita serão apagadas. Seu saldo e os equipamentos comprados ficam na conta WildLens.','This visit’s photos and practice cards will be deleted. Your balance and purchased gear stay in your WildLens account.')),
          h('button',{type:'button','data-keep':''},t('Continuar jogando','Keep playing')),
          h('button',{type:'button','data-confirm':''},t('Sair de Trilhas','Exit Trilhas')))),document.body));
  }
  window.WildLensTrilhas = Trilhas;
})();
