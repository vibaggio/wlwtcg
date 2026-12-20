// Presentation only. Read the active game's item, ownership and weather data.
const baseTrilhas=(()=>{
 const short={
  tripod:'Mira firme no vento. Foco mais lento.',
  monopod:'Foco rápido. Menos chance de encontro.',
  binoculars:'Veja pistas de longe e a espécie provável.',
  guia:'Sugere como investigar as pistas próximas.',
  capa:'Reduz pela metade a oscilação na chuva.',
  tele:'Comece com zoom de 1,6× no visor.',
  macro:'Zoom inicial de 2× para beija-flores, mocó e tuco-tuco.',
  rec:'Anota a hora dos chamados que você vê no visor.'
 };
 const hints={
  basic:'Câmera básica · Siga as marcas e vasculhe de perto.',
  tripod:'Tripé · Mira firme. Espere o foco completar.',
  monopod:'Monopé · Foco rápido para fotografar uma ação breve.',
  binoculars:'Binóculos · Ande até uma pista para ver a espécie provável.'
 };
 const active=g=>hints[g.id];
 const nearby=plano=>plano?.ids.includes('tripod')?'Se quiser firmar a mira, troque para o tripé antes de vasculhar.':'Vasculhe aqui.';
 function paint(c,region,zone,animal,x,y,scale=1,sunset=false){
  const ctx=c.getContext('2d');
  panorama(ctx,region,zone,sunset,0,51);
  if(animal)drawAnimal(ctx,animal,x,y,scale,0,false,0);
 }
 function mount(){
  paint($('v5-sunset'),0,1,'capivara',201,70,.9,true);
  paint($('trips').querySelector('canvas'),0,2,'tucano-toco',42,79);
  paint($('begin').querySelector('canvas'),3,2,'onca-pintada',42,84,.94);
  put('v5-tools',icon('bag',21)+'Equipamentos');
  put('caderno',icon('book',21)+'Caderno');
  btn('v5-weather',()=>traits());
  btn('v5-tools',()=>compare('tripod'));
 }
 function refresh(){
  put('v5-weather',icon(skies[weather],21)+'<span>'+periods[period]+'<small>'+weathers[weather]+'</small></span>');
  $('v5-weather').setAttribute('aria-label','Alterar condições. '+periods[period]+', '+seasons[bio][wet]+', '+weathers[weather]);
 }
 function wallet(){
  const n=banco54.estado.paid.length;
  put('v5-prize',icon('coin',15)+(n>=5?'Limite semanal atingido':n?(25-5*n)+' moedas ainda disponíveis na semana':'Até 25 moedas por semana'));
 }
 function suggest(){
  if(weather===1)return ['tripod','Vento na trilha. O tripé mantém a mira firme, mas o foco leva mais tempo.'];
  if(weather===2)return ['capa','Chuva no início. A capa reduz a oscilação da mira, mas a chuva ainda dificulta a busca.'];
  if(['grassland','scrub','savanna'].includes(trail)){
   const alvo={grassland:'o tuco-tuco',scrub:'o mocó',savanna:'um beija-flor'}[trail];
   return ['macro','Quer fotografar '+alvo+'? A macro abre em 2×. Você verá menos da cena ao redor.'];
  }
  return ['binoculars','Identifique pistas de longe. A chance de encontro continua igual.'];
 }
 const decimal=x=>x.toFixed(2).replace('.',',')+' s';
 function details(g,assist){
  const basic=gear[0];
  const delta=Math.abs(g.focus-basic.focus);
  const bonus=Math.round(Math.abs(g.bonus)*100);
  switch(g.id){
   case 'basic':return ['Siga as marcas e vasculhe de perto. A câmera está sempre disponível.','A mira livre oscila mais com vento. Use Assistir para acompanhar o animal.'];
   case 'binoculars':return ['Descubra a espécie provável de um sinal distante. A chance de encontro permanece igual.','Antes de vasculhar, troque para o tripé se quiser firmar a mira. Os binóculos mantêm o foco normal de '+decimal(g.focus)+'.'];
   case 'tripod':return ['Com o tripé em uso, a chance de encontro pode subir até '+bonus+' pontos percentuais.',(assist?'Com Assistir, a câmera básica também fica firme.':'Mesmo com vento, a mira livre fica firme.')+' O foco leva '+decimal(delta)+' a mais.'];
   case 'monopod':return ['Com o monopé em uso, a chance de encontro pode cair até '+bonus+' pontos percentuais.','A mira balança menos. O foco completa '+decimal(delta)+' antes, o que ajuda a registrar ações rápidas.'];
  }
 }
 // A short demonstration using the game's real focus times and aim offsets.
 // Detached screens never keep a render loop or a reference to the live camera.
 function demo(g,assist){
  const root=$('v5-window'),bin=g.id==='binoculars';
  const pair=g.id==='basic'?[g]:[gear[0],g];
  const views=pair.map(a=>{
   const subject=a.id==='binoculars';
   const box=document.createElement('figure');
   box.innerHTML='<div><canvas width="168" height="120" aria-hidden="true"></canvas><span>'+a.name+'</span></div>'+
    (bin?'':'<div class="v5-meter"><i></i></div>')+
    '<figcaption>'+(bin?(subject?'Possível capivara':'Origem incerta'):'Foco em '+decimal(a.focus))+'</figcaption>';
   const c=box.querySelector('canvas');
   paint(c,0,1,bin?'':'capivara',84,81,1.2);
   if(bin){
    const clue=document.createElement('b');clue.innerHTML=icon('paw',24);
    box.firstElementChild.append(clue);
   }
   root.append(box);
   return {a,c,meter:box.querySelector('i')};
  });
  if(bin)return;
  const start=performance.now();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frames=views.map(({a,c,meter})=>{
   const bg=canvas(c.width,c.height),ctx=c.getContext('2d'),idx=gear.indexOf(a);
   bg.getContext('2d').drawImage(c,0,0);
   return time=>{
    const x=84+Math.round(assist||reduced?0:aimOffset(time,idx,1)*168/240);
    ctx.drawImage(bg,0,0);
    ctx.fillStyle=time>=a.focus?'#b6ff87':'#fffef0';
    for(const dx of [-1,1])for(const dy of [-1,1]){
     ctx.fillRect(x+32*dx,81+23*dy,-dx*11,-dy*3);
     ctx.fillRect(x+32*dx,81+23*dy,-dx*3,-dy*11);
    }
    ctx.fillRect(x-5,80,11,2);ctx.fillRect(x-1,76,2,11);
    meter.style.transform='scaleX('+Math.min(1,time/a.focus)+')';
   };
  });
  function tick(t){
   if(!modal.open||!root.isConnected)return;
   const elapsed=reduced?4:Math.max(0,(t-start)/1000);
   frames.forEach(frame=>frame(elapsed));
   if(elapsed<3.3)requestAnimationFrame(tick);
  }
  tick(start);
 }
 function compare(id,resume){
  if(mode!=='camp')return;
  let assist=false;
  const back=()=>resume?resume():closeModal();
  function showTool(focusId){
   const top=focusId==='v5-assist'||focusId==='v5-replay'?modal.scrollTop:0;
   const g=gear.find(e=>e.id===id),bin=id==='binoculars';
   const item=WLMochila.itens.find(i=>i.id===id);
   const own=!item||banco54.propria([id]);
   const [search,shot]=details(g,assist);
   const selected=resume?.packed.includes(id);
   const label=!item?'Abrir a mochila':selected?'Voltar à mochila':own?'Levar na saída livre':'Treinar por empréstimo';
   const tab=key=>{
    const option=gear.find(e=>e.id===key);
    return '<button type="button" id="v5-tab-'+key+'" aria-pressed="'+(id===key)+'">'+icon(option.icon,25)+(option.short||option.name)+'</button>';
   };
   popup('Equipamentos','<section id="v5-compare" class="v5-page">'+
    '<div class="v5-tabs" role="group" aria-label="Comparar com a câmera básica">'+['basic','binoculars','tripod','monopod'].map(tab).join('')+'</div>'+
    '<div class="v5-line"><b>'+(bin?'A mesma pista':assist?'Vento · Assistir':'Mira livre com vento')+'</b>'+
    (bin?icon('bin',24):'<button id="v5-replay" class="v5-link">Repetir</button>')+'</div>'+
    '<div id="v5-window"></div>'+
    (id==='tripod'?'<button id="v5-assist" aria-pressed="'+assist+'">Assistir · '+(assist?'ligado':'desligado')+'</button>':'')+
    '<div class="v5-text" aria-live="polite"><b>Ao explorar</b><p>'+search+'</p><b>Ao fotografar</b><p>'+shot+'</p></div>'+
    '<div class="v5-note'+(own?'':' loan')+'">'+(item?item.custo+' de 6 espaços · '+(own?'Item próprio':'Empréstimo sem moedas'):'A câmera não ocupa espaço.')+'</div>'+
    '<button class="v5-gold" id="v5-take">'+label+' →</button></section>');
   btn('close',back);
   $('close').setAttribute('aria-label',resume?'Voltar à mochila':'Voltar à base');
   for(const option of gear){
    const tabId='v5-tab-'+option.id;
    btn(tabId,()=>{id=option.id;assist=false;showTool(tabId)});
   }
   if(!bin)btn('v5-replay',()=>showTool('v5-replay'));
   if(id==='tripod')btn('v5-assist',()=>{assist=!assist;showTool('v5-assist')});
   btn('v5-take',()=>{
    if(resume)return resume(item&&!selected?id:null);
    closeModal();expedicao.abrir(id);
   });
   demo(g,assist);
   modal.scrollTop=top;
   $(focusId||'v5-tab-'+id).focus({preventScroll:true});
  }
  showTool();
 }
 return {mount,refresh,wallet,active,nearby,short,suggest,compare,paint};
})();
