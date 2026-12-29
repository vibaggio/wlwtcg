// Atalhos da coleção. A navegação pelo menu deve continuar no topo da página.
(()=>{
  if(typeof React==='undefined'||typeof SpeciesTab!=='function'||typeof AlbumGoalToday!=='function')return;
  const {createElement:h,useLayoutEffect,useState,useCallback}=React;
  const Catalog=SpeciesTab,Goal=AlbumGoalToday;
  let pendingGoal=null;

  // Os atalhos de objetivos solicitam foco, o menu normal continua no topo.
  function withGoalLink(Screen,destination='hoje'){
    return function GoalLink({onNavigate,...props}){
      const follow=useCallback(view=>{
        pendingGoal=view===destination?props.target:null;
        onNavigate(pendingGoal?'jornada':view);
      },[onNavigate,props.target,destination]);
      return h(Screen,{...props,onNavigate:onNavigate?follow:onNavigate});
    };
  }
  if(typeof MatchDiscoveries==='function')MatchDiscoveries=withGoalLink(MatchDiscoveries,'jornada');
  if(typeof HomeTab==='function')HomeTab=withGoalLink(HomeTab);
  if(typeof PackContextualProgress==='function')PackContextualProgress=withGoalLink(PackContextualProgress);

  AlbumGoalToday=function GoalDestination(props){
    const [focusRequested]=useState(()=>!!pendingGoal&&pendingGoal===props.target);
    useLayoutEffect(()=>{pendingGoal=null},[]);
    return h(Goal,{...props,focusRequested});
  };

  SpeciesTab=withGoalLink(function Encyclopedia(props){
    const [requested]=useState(()=>window.__focusSpecies);
    useLayoutEffect(()=>{
      if(!requested)return;
      const page=document.querySelector('#root main[data-view="especies"]');
      if(!page)return;
      // O catálogo resolve o ID ou o nome legado. Espere a lista, inclusive depois de uma
      // falha e nova tentativa, sem duplicar a consulta nem usar temporizadores.
      const observer=new MutationObserver(reveal);
      function reveal(){
        const list=page.querySelector('.wl-species-list');
        if(!list)return;
        observer.disconnect();
        const card=list.querySelector('.wl-species-card.is-open');
        if(!card||(typeof requested==='string'&&card.querySelector('.wl-species-name')?.textContent!==requested))return;
        card.querySelector('.wl-species-summary').focus({preventScroll:true});
        card.scrollIntoView({block:'start',behavior:'instant'});
      }
      observer.observe(page,{childList:true,subtree:true});
      reveal();
      return ()=>{
        observer.disconnect();
        // Uma consulta abandonada não deve reabrir a ficha na visita seguinte.
        if(window.__focusSpecies===requested)window.__focusSpecies=null;
      };
    },[requested]);
    return h(Catalog,props);
  });
})();
