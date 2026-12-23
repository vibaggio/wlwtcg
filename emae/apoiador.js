// Prévia informativa dos níveis atuais. Nenhuma seleção é gravada na conta.
(()=>{
 if(typeof React==='undefined'||typeof ApoiadorTab!=='function')return;
 const {createElement:h,useState,useRef,useEffect}=React;
 const tiers=[
  {name:['Semente','Seed'],price:9,uses:1,bonus:5},
  {name:['Broto','Sprout'],price:19,uses:2,bonus:10},
  {name:['Árvore','Tree'],price:29,uses:3,bonus:15},
  {name:['Floresta','Forest'],price:39,uses:5,bonus:20}
 ];
 const price=(level,en)=>'R$ '+level.price+(en?'.90':',90');
 const rows=[
  ['Mensalidade','Monthly price',price],
  ['Aplicações por mês','Applications per month',level=>level.uses],
  ['Bônus coletivo','Community bonus',level=>'+'+level.bonus+'%'],
  ['Aplicação extra por edição especial','Extra application per special event',()=>1]
 ];
 const lines={
  heart:'M20 5C17 2 13 4 12 7 10 3 6 3 4 5 0 9 4 15 12 21 20 15 24 9 20 5Z',
  compare:'M3 4h18v16H3zM12 4v16M3 9h18',
  close:'M5 5L19 19M5 19L19 5',
  check:'M4 12l5 5L20 6',
  seal:'M8 14 6 22l6-3 6 3-2-8M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M9 9l2 2 4-4',
  pack:'M4 2h16v20H4zM4 5h16M4 19h16M9 15q-1-6 6-6 0 6-6 6zm0 0 3-3',
  credits:'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-1a7 6 0 0 1 14 0v1M17 6h5m-5 4h5m-4 4h4',
  back:'M7 2h13v17H7zM4 6v16h12M13.5 6l3 4.5-3 4.5-3-4.5z',
  bird:'M2 18C13 18 10 5 17 5Q20 5 20 8L23 9 20 10Q18 19 7 19L3 22M11 11 4 7Q5 12 9 14M17 8h.2',
  frame:'M5 2h14v20H5zM8 5h8v14H8zM5 2l3 3m11-3-3 3M5 22l3-3m11 3-3-3',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7z',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-9 3v5m-2.5-2.5h5',
  style:'M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3q-4 7-8 0z',
  star:'M12 2l3 6.5L22 10l-5 5 .8 7-5.8-3.4L6 22l1-7-5-5 7-1.5z',
  fair:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6'
 };
 function icon(key){
  return h('svg',{viewBox:'0 0 24 24',width:21,height:21,fill:'none',stroke:'currentColor',strokeWidth:1.7,
   strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:lines[key]}));
 }
 // As ilustrações identificam o nível, sem aplicar insígnias ao perfil.
 const motifs=[
  ['M28 52C18 34 48 29 54 25 59 50 45 64 28 52Z','M23 59Q36 44 49 34M34 47 36 39M39 43 47 43M26 61Q40 65 54 58'],
  ['M38 47C24 47 19 39 18 29 30 29 39 35 38 47ZM41 39C41 24 52 20 63 20 63 31 57 41 41 39Z','M40 60Q36 37 55 27M39 51Q34 40 25 35M28 61Q40 57 52 61'],
  ['M40 15Q48 22 60 23C60 45 56 53 40 65 24 53 20 45 20 23Q32 22 40 15Z','M32 48Q30 31 50 29 51 48 32 48ZM29 52 44 36M39 40 39 35M37 43 43 43'],
  ['M40 18Q49 18 51 29C65 30 66 48 54 50H26C14 48 15 30 29 29Q31 18 40 18Z','M40 60V30M31 61Q40 57 49 61M40 48 28 36M40 44 52 33M40 39 34 33M40 49 49 42M25 20v6m-3-3h6M57 19v6m-3-3h6']
 ];
 function emblem(i){
  const [outline,detail]=motifs[i];
  return h('svg',{className:'ea-emblem',viewBox:'0 0 80 80',width:80,height:80,'aria-hidden':true,
    stroke:'#ffdc96',strokeWidth:1.5,strokeLinecap:'round',strokeLinejoin:'round',fill:'none'},
   h('circle',{cx:40,cy:40,r:39,fill:'var(--medal)',stroke:'none'}),
   h('circle',{cx:40,cy:40,r:35.5,strokeWidth:1}),
   h('circle',{cx:40,cy:40,r:31,strokeDasharray:'.4 4.47',strokeWidth:1.3,opacity:.76}),
   h('path',{d:'M40 1l4 4-4 4-4-4zm0 70 4 4-4 4-4-4zM1 40l4-4 4 4-4 4zm70 0 4-4 4 4-4 4z',fill:'#ffdc96',stroke:'none'}),
   h('path',{d:outline,fill:'var(--enamel)',strokeWidth:2}),
   h('path',{d:detail,strokeWidth:2}));
 }
 function Banner({en}){
  const [failed,fail]=useState(false);
  return h('header',{className:'ea-patron-banner'},
   !failed&&h('figure',null,
    h('img',{src:'brand/naturalismo/zorrilho.webp',alt:en?'Striped hog-nosed skunk':'Zorrilho',onError:()=>fail(true)}),
    h('figcaption',null,'© Felipe Peters')),
   h('div',null,h('strong',null,icon('heart'),en?'Coming soon':'Em breve'),
    h('h1',null,en?"Supporting Ema'ẽ":"Apoio ao Ema'ẽ"),
    h('p',null,en?'Preview the plans. Subscriptions are closed. You can already try frames in your collection for free.':
     'Conheça os planos antes da abertura das assinaturas. Já dá para experimentar as molduras na sua coleção de graça.')));
 }
 function Overview({active,en}){
  const level=tiers[active],n=level.uses,b='+'+level.bonus+'%';
  return h('section',{key:active,className:'ea-tier-list','aria-labelledby':'ea-tier-title'},
   h('div',null,h('h3',{id:'ea-tier-title'},level.name[+en]),h('span',null,price(level,en)+(en?' / month':' / mês'))),
   h('ul',null,
    h('li',null,h('span',null,icon('frame')),en?n+(n===1?' frame application':' frame applications')+' per month':n+(n===1?' aplicação de moldura':' aplicações de moldura')+' por mês'),
    h('li',null,h('span',null,icon('calendar')),en?'1 extra use of each event frame':'1 aplicação extra da moldura de cada edição especial'),
    h('li',null,h('span',null,icon('compass')),b+(en?' toward the shared Nature Cycles goal':' para a meta coletiva dos Ciclos da Natureza'))),
   h('details',null,h('summary',null,en?'How does it work?':'Como funciona?'),
    h('p',null,en?'Pick a Legacy copy in Collection and preview Atlas, Caderneta or Reserva. Once confirmed, the frame stays with the card in trades and sales.':'Na Coleção, escolha uma carta Legado e experimente Atlas, Caderneta ou Reserva. Após a confirmação, a moldura fica na carta para sempre, inclusive em trocas e vendas.'),
    h('p',null,en?'Active supporters get one extra application of the featured frame per event. Both balances carry over after cancellation.':'Quem tem apoio ativo durante o evento ganha uma aplicação da moldura em destaque. Os dois saldos acumulam e ficam disponíveis após o cancelamento.'),
    h('p',null,en?'The community bonus uses up to 80 points per person. All bonuses combined are capped at 10% of the goal. Personal rewards and rankings stay the same.':'O bônus usa até 80 pontos por pessoa. A soma dos bônus tem limite de 10% da meta. Pontuação pessoal, classificação e requisitos individuais continuam iguais.')));
 }
 function Compare({active,en,dismiss}){
  const ref=useRef(null);
  const [differences,filter]=useState(true);
  const [pair,setPair]=useState(()=>active===0?[0,1]:[active-1,active]);
  const query='(max-width: 660px)';
  const [compact,setCompact]=useState(()=>matchMedia(query).matches);
  useEffect(()=>{
   const size=matchMedia(query),update=()=>setCompact(size.matches);
   size.addEventListener('change',update);
   const dialog=ref.current;
   dialog.showModal();
   return ()=>{size.removeEventListener('change',update);dialog.close()};
  },[]);
  const columns=compact?pair:[0,1,2,3];
  function heading(index,pos){
   if(!compact)return tiers[index].name[+en];
   return h('select',{'aria-label':(en?'Level ':'Nível ')+(pos+1),value:index,
    onChange:e=>setPair(pair.map((n,j)=>pos===j?Number(e.target.value):n))},
    tiers.map((tier,i)=>h('option',{key:i,value:i,disabled:i===pair[1-pos]},tier.name[+en])));
  }
  const body=rows.map(([pt,eng,value])=>{
   const cells=columns.map(i=>value(tiers[i],en));
   if(compact&&differences&&cells[0]===cells[1])return null;
   return h('tr',{key:pt},h('th',{scope:'row'},en?eng:pt),cells.map((cell,i)=>h('td',{key:i},cell)));
  });
  const title=en?'Compare levels':'Comparar níveis';
  return h('dialog',{ref,className:'ea-tier-dialog','aria-labelledby':'ea-tier-heading',onClose:dismiss},
   h('header',null,h('h2',{id:'ea-tier-heading'},title),
    h('button',{type:'button','aria-label':en?'Close':'Fechar',onClick:()=>ref.current.close()},icon('close'))),
   compact&&h('label',{className:'ea-tier-filter'},
    h('input',{type:'checkbox',checked:differences,onChange:e=>filter(e.target.checked)}),
    en?'Show differences only':'Mostrar só as diferenças'),
   h('div',{className:'ea-tier-scroll',tabIndex:0,role:'region','aria-label':en?'Benefit comparison':'Comparação dos benefícios'},
    h('table',{'aria-label':title},
     h('thead',null,h('tr',null,h('th',{scope:'col'},en?'Benefit':'Benefício'),
      columns.map((i,pos)=>h('th',{scope:'col',key:pos},heading(i,pos))))),
     h('tbody',null,body))));
 }
 ApoiadorTab=function Supporter({lang}){
  const en=lang==='en',[active,pick]=useState(0),[comparing,compare]=useState(false);
  const title=en?'Support levels':'Níveis de apoio';
  return h('section',{className:'ea-patron'},
   h(Banner,{en}),
   h('div',{className:'ea-tier-head'},h('h2',{id:'ea-tier-label'},title),
    h('button',{type:'button',onClick:()=>compare(true),'aria-haspopup':'dialog'},icon('compare'),en?'Compare':'Comparar')),
   h('div',{className:'ea-tiers-pick',role:'radiogroup','aria-labelledby':'ea-tier-label'},
    tiers.map((tier,i)=>h('label',{key:i,'data-level':i},
     h('input',{type:'radio',name:'ea-support-level',checked:i===active,onChange:()=>pick(i)}),
     emblem(i),h('span',null,tier.name[+en]),i===active&&icon('check')))),
   h('div',{'aria-live':'polite'},h(Overview,{active,en})),
   h('div',{className:'ea-tier-fair'},icon('fair'),
    h('p',null,h('strong',null,en?'Fair play. ':'Jogo justo. '),en?
     'Everyone gets the same pack odds. Support lets you choose a specific frame. We keep paid rewards predictable so players and families know what they get.':
     'Os pacotes têm as mesmas chances para todos. No apoio, você escolhe a moldura sem sorteio. Assim, jogadores e famílias sabem de antemão o que vão receber.')),
   comparing&&h(Compare,{active,en,dismiss:()=>compare(false)}));
 };
})();
