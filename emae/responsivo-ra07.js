// A altura do teclado pode mudar só a janela visual. Não mover a página
// durante a leitura, um gesto de zoom, um diálogo ou a troca de titular.
(()=>{
 'use strict';
 const fields='#root .wl-book main[data-view=colecao] .ea-card-tools input,'+
  '#root .wl-book main[data-view=especies] .wl-species-search input';
 const view=window.visualViewport;
 let frame;
 function fit(){
  const field=document.activeElement;
  if(!field?.matches(fields))return;
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   if(document.activeElement!==field||!field.isConnected||view&&view.scale!==1||document.querySelector('dialog[open]'))return;
   const book=field.closest('.wl-book'),head=book.querySelector('.atlas-nav'),tabs=book.querySelector('.ea-tabs');
   const offset=view?.offsetTop||0;
   const top=Math.max(offset,head?.getBoundingClientRect().bottom||0)+8;
   const bottom=Math.min(offset+(view?.height||innerHeight),
    tabs&&getComputedStyle(tabs).position==='fixed'?tabs.getBoundingClientRect().top:innerHeight)-8;
   const rect=field.getBoundingClientRect();
   if(bottom-top<rect.height||rect.top>=top&&rect.bottom<=bottom)return;
   window.scrollBy({top:rect.top-(top+bottom-rect.height)/2,behavior:'instant'});
  });
 }
 window.addEventListener('resize',fit);
 view?.addEventListener('resize',fit);
 document.addEventListener('focusin',fit);
})();
