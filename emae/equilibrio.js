// O identificador caderno preserva favoritos e chamadas antigas da navegação.
// A mesa é autônoma e não recebe conta, coleção, código de sala ou cliente de dados.
(() => {
 'use strict';
 const active=document.documentElement.dataset.campo==='equilibrio';
 function Game({lang,onNavigate}){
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
    h('button',{type:'button',className:'ghost','aria-pressed':full,onClick:()=>expand(!full)},label),
    !full&&h('button',{type:'button',className:'ghost',onClick:()=>onNavigate('hoje')},en?'Leave':'Sair')),
   status==='loading'&&h('p',{role:'status'},en?'Preparing the game…':'Preparando a partida…'),
   status==='error'&&h('p',{role:'alert'},en?'The board did not open. ':'A mesa não abriu. ',
     h('button',{type:'button',onClick:()=>{setStatus('loading');reload(n=>n+1)}},en?'Try again':'Tentar de novo')),
   h('iframe',{key:attempt,ref:frame,title:'Equilíbrio',src:'equilibrio/index.html?v=091',sandbox:'allow-scripts allow-downloads',referrerPolicy:'no-referrer'}));
 }
 window.EmaeEquilibrio=Object.freeze({active,Game});
})();
