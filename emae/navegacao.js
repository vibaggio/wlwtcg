// Atalhos da coleção. A navegação pelo menu deve continuar no topo da página.
(()=>{
  if(typeof React==='undefined'||typeof SpeciesTab!=='function'||typeof AlbumGoalToday!=='function')return;
  const {createElement:h,useLayoutEffect,useState,useCallback}=React;
  const Catalog=SpeciesTab,Goal=AlbumGoalToday;
  let pendingGoal=null;

  // Só estes três contextos usam "hoje" para acompanhar uma meta.
  function withGoalLink(Screen){
    return function GoalLink({onNavigate,...props}){
      const follow=useCallback(view=>{
        pendingGoal=view==='hoje'?props.target:null;
        onNavigate(pendingGoal?'jornada':view);
      },[onNavigate,props.target]);
      return h(Screen,{...props,onNavigate:onNavigate?follow:onNavigate});
    };
  }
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
      // O catálogo resolve o nome. Espere a lista, inclusive depois de uma
      // falha e nova tentativa, sem duplicar a consulta nem usar temporizadores.
      const observer=new MutationObserver(reveal);
      function reveal(){
        const list=page.querySelector('.wl-species-list');
        if(!list)return;
        observer.disconnect();
        const card=list.querySelector('.wl-species-card.is-open');
        if(card?.querySelector('.wl-species-name')?.textContent!==requested)return;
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
