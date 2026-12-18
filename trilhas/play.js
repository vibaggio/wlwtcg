(() => {
  'use strict';
  const asset = 'trilhas/campo-v1.json';
  const digest = '594e9042b4645057688cfecb880d5206d1142920238c3f5cf1542a2bf0386835';
  const available = ['tripod','monopod','binoculars'];
  const endKey = 'wl.trilhas.fim40';

  // A partida é local. O cliente da conta fica exclusivamente nesta página.
  async function check(client,userId,signal) {
    const {data:identity,error:authError} = await client.auth.getUser();
    if (signal.aborted || !userId || authError || identity?.user?.id !== userId) throw Error('session');
    const pending = client.rpc('app_timed_expedition',{p_action:'status'});
    const {data,error} = await (pending.abortSignal ? pending.abortSignal(signal) : pending);
    if (signal.aborted || error || !data || !Array.isArray(data.owned) ||
        !Number.isSafeInteger(data.used) || data.used < 0 ||
        !Number.isSafeInteger(data.finished) || data.finished < 0 ||
        !(Date.parse(data.now) < Date.parse(data.reset))) throw Error('status');
    if (data.active !== null) throw Error(data.active ? 'outing' : 'status');
    return available.filter(item => data.owned.includes(item)).join(',');
  }

  async function readGame(signal) {
    const response = await fetch(asset,{signal,credentials:'omit',redirect:'error'});
    if (!response.ok) throw Error('load');
    const bytes = await response.arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if (Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('') !== digest) throw Error('load');
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (payload.version !== 1 || !payload.document.includes('__WL_EQUIPMENT__')) throw Error('load');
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

  function Trilhas({client,userId,lang,onNavigate}) {
    const h = React.createElement, t = (pt,en) => lang === 'en' ? en : pt;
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
      let closed = false, validating = false, kit, channel, subscription;
      let request, timer, watchdog, loaded = false;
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
      function message(event) {
        if (closed || !frame.current || event.source !== frame.current.contentWindow) return;
        if (event.data === 'wl-trilhas:exit') stop();
        if (event.data === 'wl-trilhas:ask') ask();
        if (event.data === 'wl-trilhas:ready') {
          loaded = true;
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
          const current = await check(client,userId,control.signal);
          if (closed || control.signal.aborted) return;
          if (kit !== undefined && current !== kit) return stop('changed');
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
          const html = await readGame(life.signal);
          if (!closed) setSource(html.replace('__WL_EQUIPMENT__',kit));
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

    const supported = !!window.HTMLDialogElement?.prototype.showModal && !!window.crypto?.subtle;
    return h(React.Fragment,null,
      h('section',{className:'trails-intro','aria-labelledby':'trails-name'},
        h('div',{className:'trails-landscape'},
          h('div',null,h('span',null,t('Fotografia · Até 3 min por saída','Photography · Up to 3 min per outing')),h('h1',{id:'trails-name',ref:heading,tabIndex:-1},'Trilhas'))),
        h('div',{className:'trails-copy'},
          h('div',null,
            h('h2',null,t('Sua primeira foto','Your first shot')),
            h('p',null,t('No Caderno de campo, aceite os objetivos ou jogue sem eles. Na base, abra Saída guiada e escolha Frutos na mata. Siga a marca dourada e use Vasculhar.',
              'The game is in Portuguese. Choose Aceitar objetivos or Jogar sem objetivos. At camp, open Saída guiada and pick Frutos na mata. Go to the gold marker and select Vasculhar.'))),
          h('div',{className:'trails-action'},
            h('button',{type:'button',className:'trails-start',ref:trigger,disabled:!supported||playing,
              'aria-haspopup':'dialog','aria-describedby':'trails-notice',onClick:()=>{setIssue('');setPlaying(true);}},
              h('svg',{viewBox:'0 0 24 24',width:23,height:23,fill:'none',stroke:'currentColor',strokeWidth:1.8,'aria-hidden':true},
                h('path',{d:'M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z'}),h('circle',{cx:12,cy:13,r:4})),
              t('Jogar Trilhas','Play Trilhas')),
            !supported && h('p',{role:'alert'},t('Atualize o navegador para jogar.','Update your browser to play.'))),
          issue && h('div',{className:'trails-alert',role:'alert'},h('p',null,labels[issue]),
            issue==='outing' && h('button',{type:'button',onClick:()=>onNavigate('expedition')},t('Ver expedição','View expedition'))),
          h('p',{id:'trails-notice'},
            h('strong',null,t('Treino temporário.','Temporary practice.')),' ',
            t('Fotos, edições da Revista, cartas e moedas de teste somem ao sair ou recarregar. O treino não consome saídas diárias nem altera seu saldo ou ranking.',
              'Photos, magazine issues, practice cards and test coins disappear on exit or reload. Practice uses no daily outings and does not affect your balance or ranking.'))),
        window.WildLensTrailPages && h(window.WildLensTrailPages.Guide,{lang,onNavigate})),
      playing && ReactDOM.createPortal(h(React.Fragment,null,
        h('dialog',{ref:player,className:'trails-player','aria-label':t('Trilhas · Treino','Trilhas · Practice')},
          h('div',{className:'trails-bar'},h('strong',null,t('Trilhas · Treino','Trilhas · Practice')),
            h('button',{type:'button','data-exit':''},t('Sair','Exit'))),
          (!ready||paused) && h('p',{role:'status'},paused?t('Conferindo sessão…','Checking session…'):t('Preparando a trilha…','Preparing the trail…')),
          source && h('iframe',{ref:frame,style:{visibility:paused?'hidden':''},inert:paused?'':undefined,title:'WildLens Trilhas',lang:'pt-BR',sandbox:'allow-scripts',
            referrerPolicy:'no-referrer',srcDoc:source})),
        h('dialog',{ref:leave,className:'trails-leave','aria-labelledby':'trails-leave-title','aria-describedby':'trails-leave-detail'},
          h('h2',{id:'trails-leave-title'},t('Sair da trilha?','Leave the trail?')),
          h('p',{id:'trails-leave-detail'},t('Você perderá as fotos, as edições da Revista e os itens de teste desta visita.','You will lose this visit’s photos, magazine issues and practice items.')),
          h('button',{type:'button','data-keep':''},t('Continuar jogando','Keep playing')),
          h('button',{type:'button','data-confirm':''},t('Sair do treino','Exit practice')))),document.body));
  }
  window.WildLensTrilhas = Trilhas;
})();
