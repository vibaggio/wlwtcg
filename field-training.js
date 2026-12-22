// O componente só é montado no lobby autenticado, fora das salas por código.
(() => {
  'use strict';
  const h = React.createElement;
  const href = 'pantanal.html?v=031-contato-1-visual2';
  function Training({userId, client, cards, failed, busy, lang}) {
    const en = lang === 'en';
    const t = (pt, eng) => en ? eng : pt;
    const cache='wildlens.field-duel.v3.'+userId;
    const [saved,remember]=React.useState(()=>{
      try{const code=localStorage.getItem(cache)||'';return /^P[A-F0-9]{11}$/.test(code)?code:''}catch{return ''}
    });
    const save=code=>{
      try{if(code)localStorage.setItem(cache,code);else localStorage.removeItem(cache)}catch{}
      remember(code);
    };
    const [open, setOpen] = React.useState(false);
    const online=!!open && open!=='local';
    function launch(kind){setOpen(kind)}
    const [slow, setSlow] = React.useState(false);
    const [broken, setBroken] = React.useState(false);
    const [mounted, setMounted] = React.useState(null);
    const dialog = React.useRef(null);
    const ctrl = React.useRef(null);
    const didAutoOpen = React.useRef(false);
    const supported = !!(window.HTMLDialogElement?.prototype.showModal && window.structuredClone && window.CSS?.supports('width','1cqw'));
    const loading = cards == null && !failed && !slow;
    React.useEffect(() => {
      if (!loading) return;
      const timer = setTimeout(() => setSlow(true), 6500);
      return () => clearTimeout(timer);
    }, [loading]);
    React.useEffect(() => {
      if (didAutoOpen.current || busy || !supported || loading) return;
      didAutoOpen.current = true;
      const query=new URLSearchParams(location.search);
      if(query.get('duelo')==='pantanal')launch(saved?'resume':'menu');
      else if(query.get('treino')==='pantanal')launch('local');
    }, [loading, busy, supported]);
    React.useEffect(() => {
      if (!open) return;
      const modal = dialog.current;
      const overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      modal.showModal();
      const timer = setTimeout(() => { if (!ctrl.current) setBroken(true); }, 15000);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = overflow;
        ctrl.current?.dispose?.();
        ctrl.current = null;
        modal.close();
      };
    }, [open]);
    function shutdown() {
      ctrl.current?.dispose?.();
      ctrl.current = null;
      setMounted(null);
      setOpen(false);
      setBroken(false);
      const link = new URL(location.href);
      if (link.searchParams.get('treino') === 'pantanal' || link.searchParams.get('duelo')==='pantanal') {
        link.searchParams.delete('duelo');
        link.searchParams.delete('treino');
        history.replaceState(history.state,'',link);
      }
    }
    function exit() {
      if (ctrl.current && !broken) ctrl.current.leave();
      else shutdown();
    }
    function ready(event) {
      const frame = event.currentTarget.contentWindow;
      try {
        if (frame.location.href !== new URL(href,document.baseURI).href || !frame.openPantanal) throw Error();
        const doc = frame.document;
        ctrl.current = frame.openPantanal({
          // Não passar o cliente, credenciais, perfil ou permissões para a mesa.
          duel:online?{
            mode:open, saved, save,
            async call(action,code=null,step=null,data=null,signal) {
              const request=client.rpc('app_field_duel',{p_action:action,p_code:code,p_step:step,p_data:data});
              const result=await (request.abortSignal?request.abortSignal(signal):request);
              if(result.error||!result.data){
                const e=new Error(result.error?.message||'Sem resposta.');
                e.rule=result.error?.code==='P0001';throw e;
              }
              return result.data;
            }
          }:null,
          cards: Array.isArray(cards) ? cards : [],
          unavailable: cards == null,
          close: shutdown,
          paint: slots => setMounted({doc,slots}),
          review: async ({score, topic, note, summary}) => {
            const {data,error} = await client.rpc('app_send_feedback', {
              p_category: topic === 'Erro' ? 'problema' : 'sugestao',
              p_area: 'Caderno de Campo',
              p_message: [online?'[Pantanal 0.3 · sala]':'[Pantanal 0.3]', score + '/5', topic, note].filter(Boolean).join(' · '),
              p_context: {source:online?'caderno_duelo_03':'caderno_pantanal_03',score,topic,...(summary ? {partida:summary} : {})}
            });
            return !!data && !error;
          }
        });
        setBroken(false);
      } catch {
        setBroken(true);
      }
    }
    function portals() {
      if (!mounted || broken) return null;
      const {doc,slots} = mounted;
      const symbols = window.WildLensCards?.Symbols;
      return h(React.Fragment, null,
        symbols && ReactDOM.createPortal(h(symbols),doc.getElementById('marks'),'marks'),
        slots.map(({node, card, back, habitat, ability},i) => {
          const cell = (value,label) => h('div',{className:'stat'},h('div',{className:'v'},value),h('div',{className:'l'},label));
          const info = h('div',{className:'statrow notebook-statrow'},cell(habitat,'Habitat'),cell(ability,'Habilidade'));
          return ReactDOM.createPortal(back ? h(CardBack) : h(CardFace,{c:card,lang:'pt',fieldInfo:info}),node,'face'+i);
        }));
    }
    return h(React.Fragment,null,
      h('section',{className:'ptl-invite','aria-label':t('Treino do Pantanal','Pantanal practice')},
        h('div',null,
          h('h2',null,t('Treino local','Local practice')),
          h('p',null,t('Jogue em modo solo ou em dupla neste aparelho.','Play alone or share a device. The game is in Portuguese.')),
          h('details',null,h('summary',null,t('Sobre o treino','About practice')),
            h('small',null,t('Monte um baralho de 12 cartas com oito espécies, dois equipamentos e dois ambientes. Experimente o disparo especial em cinco dias no Pantanal. Use suas cartas ou empréstimos. Sem custo, recompensas ou ranking.',
              'Play with eight species, two pieces of gear and two habitats. Try the special shot over five days in the Pantanal. Use your cards or loan cards. No fees, rewards or ranking.')))),
        h('div',null,h('button',{type:'button',disabled:loading||!supported||busy,onClick:()=>launch('local')},
          loading?t('Carregando cartas…','Loading cards…'):t('Jogar treino','Play practice')),
          !supported && h('small',null,t('Atualize o navegador para jogar o treino.','Update your browser to play.')))),
      h('section',{className:'ptl-online','aria-label':t('Duelos do Pantanal','Pantanal duels')},
        h('div',null,h('span',null,t('Alfa · 2 jogadores · 12 cartas','Alpha · 2 players · 12 cards')),
          h('h2',null,t('Sala por código','Private room')),
          h('p',null,t('Escolham as fotos em segredo. Quando os dois confirmarem, a mesa revela os registros e o placar.',
            'Choose in secret. Both photos and scores appear together. The game is in Portuguese.')),
          h('small',null,t('Coleção ou empréstimos · Sem custo ou ranking','Collection or loan cards · Free, unranked'))),
        h('div',{className:'ptl-choices'},
          saved&&h('button',{disabled:loading||!supported||busy,onClick:()=>launch('resume')},t('Retomar sala · ','Resume room · ')+saved),
          h('button',{disabled:loading||!supported||busy,onClick:()=>launch('create')},t('Criar sala','Create room')),
          h('button',{disabled:loading||!supported||busy,onClick:()=>launch('join')},t('Entrar com código','Enter code')))),
      open && ReactDOM.createPortal(
        h('dialog',{className:'ptl-player',ref:dialog,'aria-label':online?'Duelo do Pantanal':'Treino do Pantanal',
          onCancel:e=>{e.preventDefault();exit();}},
          h('div',{className:'ptl-bar'},
            h('strong',null,online?"Ema'ẽ · Duelo":"Ema'ẽ · Treino"),
            h('button',{type:'button',disabled:!mounted||broken,onClick:()=>ctrl.current?.evaluate()},'Avaliar'),
            h('button',{type:'button',onClick:exit},'Sair')),
          broken ? h('div',{className:'ptl-failure',role:'alert'},
            h('h2',null,'A mesa não carregou.'),
            h('p',null,'Volte ao Caderno e tente novamente. Seu baralho da sala continua disponível.'),
            h('button',{type:'button',onClick:shutdown},'Voltar ao Caderno')) :
            h('iframe',{src:href,onLoad:ready,title:'Mesa do Pantanal',referrerPolicy:'no-referrer'}),
          portals()),document.body));
  }
  window.WildLensTraining = Training;
})();
