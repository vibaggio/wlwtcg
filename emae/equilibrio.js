// O identificador caderno preserva favoritos e chamadas antigas da navegação.
// À mesa isolada só chegam números do catálogo e códigos visuais, sem identificadores da conta.
(() => {
 'use strict';
 const active=true;
 function Game({lang,onNavigate,userId,client,prepared}){
  const h=React.createElement,en=lang==='en';
  const frame=React.useRef(null);
  const [full,expand]=React.useState(false),[status,setStatus]=React.useState('loading'),[attempt,reload]=React.useState(0);
  React.useLayoutEffect(()=>{
   let timeout=setTimeout(()=>setStatus('error'),15000);
   function receive(event){
    if(event.source!==frame.current?.contentWindow||event.data!=='emae-equilibrio-ready')return;
    clearTimeout(timeout);setStatus('ready');
   }
   window.addEventListener('message',receive);
   return ()=>{clearTimeout(timeout);window.removeEventListener('message',receive)};
  },[attempt]);
  React.useEffect(()=>{
   if(status!=='ready'||!globalThis.EmaeAcervo||!userId)return;
   let current=true;
   const win=frame.current?.contentWindow;
   // O iframe tem origem opaca. O alvo não recebe exemplares, fotos ou dados do jogador.
   function send({ids,designs,copies,supportPrints}){
    if(current&&win&&win===frame.current?.contentWindow)win.postMessage({type:'eq-owned',ids,designs,copies,supportPrints,...(prepared?{plan:{cards:prepared.cards,area:prepared.area,owned:prepared.owned}}:{})},'*');
   }
   EmaeAcervo.loadDeck(client,userId).then(send,()=>send({ids:null}));
   return ()=>{current=false};
  },[client,userId,status,attempt,prepared]);
  React.useEffect(()=>{
   if(!full)return;
   const old=document.body.style.overflow;
   document.body.style.overflow='hidden';
   const exit=e=>{if(e.key==='Escape')expand(false)};
   window.addEventListener('keydown',exit);
   return ()=>{document.body.style.overflow=old;window.removeEventListener('keydown',exit)};
  },[full]);
  const label=full?(en?'Exit full view':'Reduzir tela'):(en?'Full view':'Tela cheia');
  return h('section',{className:'ea-equilibrio','data-full':full,'aria-label':'Equilíbrio'},
   h('div',{className:'eq-tools'},
    h('span',null,en?'Local game in Portuguese · No rewards or collection changes':'Partida local · Sem prêmios ou alterações na coleção'),
    !full&&window.EmaeDiscoveries&&h(EmaeDiscoveries,{key:userId,mode:'game',lang}),
    h('button',{type:'button',className:'ghost','aria-pressed':full,onClick:()=>expand(!full)},label),
    !full&&h('button',{type:'button',className:'ghost',onClick:()=>onNavigate('hoje')},en?'Leave':'Sair')),
   status==='loading'&&h('p',{role:'status'},en?'Preparing the game…':'Preparando a partida…'),
   status==='error'&&h('p',{role:'alert'},en?'The board did not open. ':'A mesa não abriu. ',
     h('button',{type:'button',onClick:()=>{setStatus('loading');reload(n=>n+1)}},en?'Try again':'Tentar de novo')),
   h('iframe',{key:attempt,ref:frame,title:'Equilíbrio',src:'equilibrio/index.html?v=091-apoios1-frente2-frente-4-copias-1-foil-1-contato-1-decks1-eqbal1-herbario2-arte1',sandbox:'allow-scripts allow-downloads',referrerPolicy:'no-referrer'}));
 }
 window.EmaeEquilibrio=Object.freeze({active,Game});
})();
