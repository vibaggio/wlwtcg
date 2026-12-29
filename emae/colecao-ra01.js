// RA01 • A organização pertence à entrada atual da navegação.
// Os exemplares, o inventário e as operações continuam nos componentes de origem.
(()=>{
  'use strict';
  const {createElement:h,createContext,useContext,useState,useLayoutEffect,useRef}=React;
  const Tools=createContext(null);

  function Layout({children,...props}){
    const trail=globalThis.EmaeMobile?.useNavigation()?.memo;
    const [open,setOpen]=useState(()=>!!(trail?.organizeOpen??trail?.filtersOpen));
    const [count,update]=useState(0);
    const trigger=useRef(null);
    useLayoutEffect(()=>{if(trail)trail.organizeOpen=open},[trail,open]);
    function escape(event){
      if(!open||event.defaultPrevented||event.key!=='Escape'||
        event.target.closest('dialog,[role=dialog],input,select,textarea')||
        !event.currentTarget.contains(event.target))return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
    return h(Tools.Provider,{value:{open,setOpen,count,update,trigger}},
      h('section',{...props,'data-organize':open?'open':'closed',onKeyDown:escape},children));
  }

  function Trigger({en}){
    const {open,setOpen,count,trigger}=useContext(Tools);
    const label=en?'Organize':'Organizar';
    const filters=en?'Active filters and sorting':'Filtros e ordenação ativos';
    const hint=en?'Filters, sorting, selection, backs, rarity, progress and Equilíbrio support cards':
      'Filtros, ordenação, seleção, versos, raridades, progresso e apoios do Equilíbrio';
    return h('button',{type:'button',className:'ea-organize',ref:trigger,
      'aria-expanded':open,title:hint,'aria-description':hint,
      'aria-label':count?label+' · '+filters+' ('+count+')':label,
      onClick:()=>setOpen(value=>!value)},
      h('svg',{viewBox:'0 0 20 20',width:18,height:18,fill:'none',stroke:'currentColor',
        strokeWidth:1.6,strokeLinecap:'round','aria-hidden':true},
        h('path',{d:'M2 6h3m5 0h8M2 14h8m5 0h3'}),
        h('circle',{cx:7.5,cy:6,r:2.5}),h('circle',{cx:12.5,cy:14,r:2.5})),
      label,count>0&&h('span',{'aria-hidden':true},count));
  }

  // A busca e Repetidas já estão à vista. Indique apenas os critérios recolhidos.
  function useIndicators(f){
    const update=useContext(Tools)?.update;
    const count=[f.art,f.rarity,f.biome,f.habitat,f.sort&&f.sort!=='recent'].filter(Boolean).length;
    useLayoutEffect(()=>{update?.(count)},[update,count]);
  }

  function unavailable(en,retry){
    return h('div',{className:'ea-collection-error'},
      h('p',{role:'alert'},en?'Could not load your collection.':'Não foi possível carregar sua coleção.'),
      h('button',{type:'button',onClick:retry},en?'Try again':'Tentar novamente'));
  }

  function selection(card,selected,toggle){
    return {role:'checkbox',tabIndex:0,'aria-checked':!!selected,
      'aria-label':[card.common_name,card.serial_number&&'#'+card.serial_number].filter(Boolean).join(' · '),
      onKeyDown:event=>{
        if(event.key!==' '&&event.key!=='Enter')return;
        event.preventDefault();
        if(!event.repeat)toggle(card.card_id);
      }};
  }
  globalThis.EmaeCollection=Object.freeze({Layout,Trigger,useIndicators,unavailable,selection});
})();
