function chooseTrip(returnSeed){
 if(mode!=='camp')return;
 const first=fieldTrips.find(t=>t.title==='Frutos na mata');
 const row=f=>'<button class="v5-trip" type="button" data-trip="'+fieldTrips.indexOf(f)+'" aria-describedby="pistas29">'+
  '<canvas width="90" height="72" aria-hidden="true"></canvas><span><strong>'+f.title+'</strong>'+
  '<small>'+biomes[f.bio]+' · '+periods[f.period??0]+'</small><span>'+f.clue+'</span></span></button>';
 popup('Saída guiada','<section class="v5-page" id="v5-guided">'+
  '<div class="v5-note"><b>Treino · até 3 min</b>Binóculos incluídos. Sem moedas, cartas ou desgaste. O tempo começa na chegada.</div>'+
  '<div><h2>Para começar</h2><p id="pistas29">Siga a marca dourada e toque em Vasculhar. A pista indica quando usar os binóculos.</p></div>'+
  row(first)+
  '<details id="v5-trips"><summary>Outros '+(fieldTrips.length-1)+' roteiros</summary>'+
  '<div class="v5-list">'+fieldTrips.filter(f=>f!==first).map(row).join('')+'</div></details>'+
  '<details><summary>Treinar direto no visor</summary>'+cenaMargem.escolher()+'</details>'+
  '<details><summary>Pesquisa e desafios</summary><div class="extras29">'+pesquisa.entrada()+desafios.entrada()+'</div></details></section>');
 pesquisa.ligar();desafios.ligar();cenaMargem.ligar();
 for(const el of modal.querySelectorAll('[data-trip]')){
  const f=fieldTrips[Number(el.dataset.trip)];
  baseTrilhas.paint(el.querySelector('canvas'),f.bio,f.zone,f.id,45,43,.87,!!f.period);
  el.onclick=()=>{if(mode==='camp'&&modal.open&&el.isConnected)abrirRoteiro(f,null,true)};
  if(returnSeed===f.seed){
   if(f!==first)$('v5-trips').open=true;
   el.focus();
  }
 }
}
