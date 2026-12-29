// O identificador caderno preserva favoritos e chamadas antigas da navegação.
// À mesa isolada só chegam números do catálogo e códigos visuais, sem identificadores da conta.
(() => {
 'use strict';
 const active=true;
 // Registrar antes do roteador da aplicação, que desmonta a mesa ao receber popstate.
 let interceptHistory=null;
 window.addEventListener('popstate',event=>interceptHistory?.(event),true);
 // A mesa nunca expõe a mão ao aplicativo. Só informa se há progresso a perder.
 function warnUnload(event){
  event.preventDefault();
  event.returnValue=true;
 }
 function protect(dialog){
  let here,index;
  let playing=false,pending=null;
  function update(value){
   if(playing===value)return;
   playing=value;
   if(value){
    here=history.state?.emae;
    index=window.navigation?.currentEntry?.index;
    window.addEventListener('beforeunload',warnUnload);
   }
   else window.removeEventListener('beforeunload',warnUnload);
  }
  function ask(leave,stay){
   if(!playing)return leave();
   if(pending)return;
   pending={leave,stay};
   dialog.showModal();
   dialog.querySelector('[data-keep]').focus({preventScroll:true});
  }
  function settle(leave){
   const action=pending;
   if(!action)return;
   pending=null;
   dialog.close();
   if(leave){
    update(false);
    action.leave();
   }else action.stay?.();
  }
  function cancel(event){
   event.preventDefault();
   settle(false);
  }
  // Rotas disponíveis fora do iframe. Desafios, manual e tamanho não descartam a mesa.
  function navigate(event){
   if(!playing||event.defaultPrevented)return;
   const button=event.target.closest('.ea-tabs button[data-group],.ea-nav-head button,button.ea-return');
   if(!button)return;
   // Voltar em uma rota interna passa por popstate. No atalho direto vai ao Início.
   if(button.matches('.ea-return')&&here?.id>0)return;
   event.preventDefault();
   event.stopImmediatePropagation();
   ask(()=>button.click());
  }
  function travel(event){
   const target=event.state?.emae;
   if(!playing||!here||!target||target.session!==here.session)return;
   if(target.id===here.id){
    if(pending?.stay)settle(false);
    return;
   }
   // O histórico mudou, mas a mesa continua montada. Em caso de dois gestos
   // consecutivos, recalcule a distância a partir da posição mais recente.
   event.stopImmediatePropagation();
   if(pending){settle(false);return}
   ask(()=>window.dispatchEvent(new PopStateEvent('popstate',{state:history.state})),()=>{
    const current=history.state?.emae;
    if(!current||current.id===here.id)return;
    const at=window.navigation?.currentEntry?.index;
    const delta=Number.isInteger(index)&&Number.isInteger(at)&&index!==at?
     index-at:Math.sign(here.id-current.id);
    history.go(delta);
   });
  }
  const keep=dialog.querySelector('[data-keep]'),leave=dialog.querySelector('[data-leave]');
  keep.onclick=()=>settle(false);
  leave.onclick=()=>settle(true);
  dialog.addEventListener('cancel',cancel);
  document.addEventListener('click',navigate,true);
  interceptHistory=travel;
  return {update,ask,dispose(){
   update(false);
   dialog.removeEventListener('cancel',cancel);
   document.removeEventListener('click',navigate,true);
   if(interceptHistory===travel)interceptHistory=null;
   keep.onclick=leave.onclick=null;
  }};
 }
 function Game({lang,onNavigate,userId,client,prepared}){
  const h=React.createElement,en=lang==='en';
  const frame=React.useRef(null),dialog=React.useRef(null),guard=React.useRef(null);
  const [full,expand]=React.useState(false),[status,setStatus]=React.useState('loading'),[attempt,reload]=React.useState(0);
  React.useLayoutEffect(()=>{
   const protection=guard.current=protect(dialog.current);
   let ready=false;
   const timeout=setTimeout(()=>setStatus('error'),15000);
   function receive(event){
    if(!frame.current||event.source!==frame.current.contentWindow||event.origin!=='null')return;
    if(ready){
     if(event.data==='eq-playing'||event.data==='eq-idle')protection.update(event.data==='eq-playing');
     if(event.data==='eq-reduce')expand(false);
     if(event.data==='eq-center'&&!frame.current.closest('[data-full=true]'))
      frame.current.scrollIntoView({block:'center',behavior:'instant'});
     return;
    }
    if(event.data!=='emae-equilibrio-ready')return;
    ready=true;
    clearTimeout(timeout);setStatus('ready');
   }
   window.addEventListener('message',receive);
   return ()=>{protection.dispose();clearTimeout(timeout);window.removeEventListener('message',receive)};
  },[attempt]);
  React.useEffect(()=>{
   if(status!=='ready'||!globalThis.EmaeAcervo||!userId)return;
   let current=true;
   const win=frame.current?.contentWindow;
   // O iframe tem origem opaca. O alvo não recebe exemplares, fotos ou dados do jogador.
   function send({ids,designs,copies,supportPrints}){
    if(!current||!win||win!==frame.current?.contentWindow)return;
    const payload={type:'eq-owned',ids,designs,copies,supportPrints};
    if(prepared){
     const {area,owned,cards}=prepared;
     if(typeof EmaeDadosEQ!=='undefined'&&['pantanal','cerrado','flores','laboratorio'].includes(area)&&typeof owned==='boolean'&&
      Array.isArray(cards)&&cards.length>=16&&cards.length<=20&&
      cards.every(id=>Number.isInteger(id)&&EmaeDadosEQ.cards.some(card=>card.id===id)))
       payload.plan={cards:[...cards],area,owned};
    }
    win.postMessage(payload,'*');
   }
   EmaeAcervo.loadDeck(client,userId).then(send,()=>send({ids:null}));
   return ()=>{current=false};
  },[client,userId,status,attempt,prepared]);
  React.useEffect(()=>{
   if(!full)return;
   const old=document.body.style.overflow;
   document.body.style.overflow='hidden';
   const exit=e=>{if(e.key==='Escape'&&!dialog.current.open&&!e.defaultPrevented)expand(false)};
   window.addEventListener('keydown',exit);
   return ()=>{document.body.style.overflow=old;window.removeEventListener('keydown',exit)};
  },[full]);
  const label=full?(en?'Exit full view':'Reduzir tela'):(en?'Full view':'Tela cheia');
  return h('section',{className:'ea-equilibrio','data-full':full,'aria-label':'Equilíbrio'},
   h('div',{className:'eq-tools'},
    h('span',null,en?'Local game in Portuguese · No rewards or collection changes':'Partida local · Sem prêmios ou alterações na coleção'),
    !full&&window.EmaeDiscoveries&&h(EmaeDiscoveries,{key:userId,mode:'game',lang}),
    h('button',{type:'button',className:'ghost','aria-pressed':full,onClick:()=>expand(!full)},label),
    !full&&h('button',{type:'button',className:'ghost',onClick:()=>guard.current.ask(()=>onNavigate('hoje'))},en?'Leave':'Sair')),
   status==='loading'&&h('p',{role:'status'},en?'Preparing the game…':'Preparando a partida…'),
   status==='error'&&h('p',{role:'alert'},en?'The board did not open. ':'A mesa não abriu. ',
     h('button',{type:'button',onClick:()=>{setStatus('loading');reload(n=>n+1)}},en?'Try again':'Tentar de novo')),
   h('dialog',{ref:dialog,className:'eq-exit','aria-labelledby':'eq-exit-title','aria-describedby':'eq-exit-info'},
    h('h2',{id:'eq-exit-title'},en?'Leave this game?':'Sair da partida?'),
    h('p',{id:'eq-exit-info'},en?'Your hand and progress will be lost. You can’t resume this game.':'Sua mão e seu progresso serão perdidos. A partida não fica salva.'),
    h('button',{type:'button','data-keep':''},en?'Keep playing':'Continuar jogando'),
    h('button',{type:'button','data-leave':''},en?'Leave game':'Abandonar partida')),
   h('iframe',{key:attempt,ref:frame,title:'Equilíbrio',src:'equilibrio/index.html?v=ra01-091-apoios1-frente2-frente-4-copias-1-foil-1-contato-1-decks1-eqbal1-herbario2-ra08a1-arte1-guard1',sandbox:'allow-scripts allow-downloads',referrerPolicy:'no-referrer'}));
 }
 window.EmaeEquilibrio=Object.freeze({active,Game});
})();
