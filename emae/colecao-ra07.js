// RA07 • Conservar a posição e o controle de cada cópia. Só a face é descartável.
(()=>{
  'use strict';
  if(typeof IntersectionObserver!=='function'||!globalThis.React)return;
  const {createElement:h,memo,useState,useRef,useLayoutEffect}=React;
  const renders=new WeakMap();
  let observer,count=0;
  function watch(slot,update){
    if(!observer)observer=new IntersectionObserver(entries=>{
      for(const entry of entries)renders.get(entry.target)?.(entry.isIntersecting);
    },{rootMargin:'440px 0px'});
    const focus=()=>update(true);
    slot.addEventListener('focus',focus);
    renders.set(slot,update);
    observer.observe(slot);
    count++;
    return ()=>{
      slot.removeEventListener('focus',focus);
      observer.unobserve(slot);
      renders.delete(slot);
      if(!--count){observer.disconnect();observer=null}
    };
  }
  const paper={width:'100%',aspectRatio:'63 / 88',borderRadius:'4.1% / 3%',background:'var(--ea-tint)'};
  globalThis.EmaeGridFace=memo(function GridFace({initial,...props}){
    const [near,show]=useState(initial);
    const marker=useRef(null);
    useLayoutEffect(()=>watch(marker.current.parentElement,show),[]);
    return h(React.Fragment,null,
      near?h(CardFace,props):h('div',{style:paper,'aria-hidden':true}),
      h('span',{hidden:true,ref:marker,'aria-hidden':true}));
  });
})();
