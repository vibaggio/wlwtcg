(()=>{
 'use strict';
 const el=tag=>document.querySelector(tag);
 const plan=EmaeLab.parse(location.hash);
 window.addEventListener('hashchange',()=>location.reload());
 if(!plan){
  el('h1').textContent='Link de deck inválido';
  el('#about').textContent='Peça a quem montou o deck que copie o link completo novamente.';
  return;
 }
 const eq=plan.mode==='eq',n=plan.cards.length;
 const setting={laboratorio:'Acervo misto',pantanal:'Pantanal',cerrado:'Cerrado',flores:'Flores e visitantes'};
 el('h1').textContent=eq?'Equilíbrio':'Super Trunfo';
 el('#about').textContent=(eq?setting[plan.area]+' · ':'')+n+(n===1?' carta':' cartas')+
  (!eq?' · Os exemplares e atributos ficam na conta de origem.':n<16?' · Faltam '+(16-n)+' para jogar.':' · Pronto para testar.');
 el('a').href='/'+location.hash;
 el('a').textContent='Comparar com minha coleção';
 for(const id of new Set(plan.cards)){
  const c=EmaeDecks.catalog.get(id),item=document.createElement('li'),subtitle=document.createElement('small');
  const k=plan.cards.filter(i=>i===id).length;
  item.textContent=c.name+(k===1?'':' × '+k);
  subtitle.textContent=eq?'Energia '+c.energy:c.latin;
  item.append(subtitle);
  el('ul').append(item);
 }
 if(!eq||n<16)return;
 const test=el('button');
 test.hidden=false;
 let frame;
 test.onclick=()=>{
  if(frame){
   frame.remove();frame=null;test.textContent='Testar no modo livre';return;
  }
  frame=document.createElement('iframe');
  frame.title='Equilíbrio no modo livre';
  frame.sandbox='allow-scripts allow-downloads';
  frame.referrerPolicy='no-referrer';
  frame.src='equilibrio/index.html?v=091-apoios1-frente2-frente-4-copias-1-foil-1-contato-1-decks1-eqbal1-arte1';
  el('#table').append(frame);
  test.textContent='Fechar a mesa';
  frame.scrollIntoView({block:'nearest'});
 };
 window.addEventListener('message',e=>{
  if(frame&&e.source===frame.contentWindow&&e.data==='emae-equilibrio-ready'){
   frame.contentWindow.postMessage({type:'eq-owned',ids:[],plan:{area:plan.area,cards:plan.cards,owned:false}},'*');
  }
 });
})();
