'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {animals,preset,valid,start,options,resolve,hand,gear,archived,ready,award,route}=require('./campo.js');
const {loans}=require('./colecao.js');
const bot=require('./bot.js');
const ordered=()=>.99999;
const noRoll=()=>{throw Error('Rolagem indevida')};
const game=(a=preset[0],b=preset[1],allow=true)=>start(a,b,0,ordered,allow);
const act=(g,u,i,h,t='foto',risk=false)=>{
 const m=options(g,u).find(x=>x.i===i&&x.h===h&&x.t===t&&x.risk===risk);
 assert.ok(m,[g.h,u,i,h,t,risk].join('/'));
 return m.key;
};
const pair=(g,a,b,r=noRoll)=>resolve(g,act(g,0,...a),act(g,1,...b),r);
const afternoon=()=>pair(game(),[3,'C'],[0,'R']).state;
const has=(score,label)=>score.why.some(([name])=>label===name);
test('Cada espécie tem foto oficial. O baralho exige 8 espécies + 2 equipamentos + 2 ambientes distintos',()=>{
 assert.equal(new Set(animals.map(a=>a.id)).size,11);
 for(const [i,a] of animals.entries()){
  assert.ok(a.sites.length&&a.ability&&a.when);
  assert.ok(loans[i].length&&loans[i].every(c=>c.image_url&&c.species_id===a.id));
 }
 assert.equal(preset.length,4);assert.ok(preset.every(valid));
 for(const key of [null,undefined,'a',{},3])assert.ok(!valid(key));
 for(const bad of [{deck:[1,2,3]}, {deck:[0,0,1,2,3,4,5,6]}, {deck:[0,1,2,3,4,5,6,11]},
  {deck:[0,1,2,3,4,5,6,'7']},{deck:Array(8)},{kit:['R','R','tripe','lente']},
  {kit:['L','R','C','tripe']},{kit:['tripe','lente','bateria','L']},{kit:['L','C','lente','nevoa']}]){
  assert.throws(()=>game({...preset[0],...bad}));assert.throws(()=>game(preset[1],{...preset[0],...bad}));
 }
 assert.throws(()=>start(preset[0],preset[1],5));assert.throws(()=>start(preset[1],preset[0],0,()=>1));
});
test('O visual da cópia não altera pontos. Aberturas independentes e mão renovada só na estreia',()=>{
 const p=preset[0],fancy={...p,cards:{3:{float_score:1,rarity_tier:'lendaria',frame_key:'jade'}}};
 const a=game(p),b=game(fancy);
 assert.deepEqual(a,b);
 assert.deepEqual(pair(a,[3,'C'],[0,'R']),pair(b,[3,'C'],[0,'R']));
 let calls=0;
 const random=start(p,p,0,()=>++calls<=10?.999:0);
 assert.notDeepEqual(hand(random.players[0]),hand(random.players[1]));
 assert.notDeepEqual(gear(random.players[0],0),gear(random.players[1],0));
 assert.deepEqual(hand(a.players[0]),[3,4,7]);assert.deepEqual(gear(a.players[0],0),['bateria','lente']);
 const pm=afternoon();
 assert.deepEqual(hand(pm.players[0]),[4,7,8]);assert.deepEqual(archived(pm.players[0]),[]);
 assert.throws(()=>resolve(pm,'1/3/C/foto','1/1/C/foto'));
 const day2=pair(pm,[4,'L'],[1,'C']).state;
 assert.deepEqual(gear(day2.players[0],2),['bateria','lente','C']);
 const pm2=pair(day2,[3,'C'],[5,'R']).state;
 assert.deepEqual(hand(day2.players[0]),hand(pm2.players[0]));
 assert.deepEqual(archived(pm2.players[0]),[4]);assert.ok(!ready(pm2.players[0]).includes(3));
 const day3=pair(pm2,[4,'R'],[0,'L']);
 assert.equal(day3.results[0].score.skill,false);assert.equal(day3.results[0].score.line,false);
 assert.equal(gear(day3.state.players[0],4).length,4);
});
test('Seis faces substituem só o bônus. O dado tem média +2, não é rolado na previsão e só vale uma vez',()=>{
 const pm=afternoon(),snapshot=structuredClone(pm);
 const ref=pair(pm,[4,'M','detalhe'],[5,'L']).results[0].score;
 assert.equal(ref.gain,2);
 let sum=0;
 for(let i=0;i<6;i++){
  const next=pair(pm,[4,'M','detalhe',true],[5,'L'],()=>i/6);
  const {score,after}=next.results[0];
  assert.equal(score.die,i+1);assert.equal(score.gain,[0,2,2,2,3,3][i]);
  assert.equal(score.total,ref.total-2+score.gain);
  assert.ok(after.lostRisk);assert.equal(after.bat,1);
  const again=pair(next.state,[7,'C'],[1,'L']).state;
  assert.ok(!options(again,0).some(m=>m.risk));
  sum+=score.gain;
 }
 assert.equal(sum/6,2);assert.deepEqual(pm,snapshot);
 assert.throws(()=>pair(pm,[4,'M','detalhe',true],[5,'L'],()=>NaN));
});
test('Erro consome a tentativa e paga bateria sem rolar. Duas apostas corretas têm sorteios independentes',()=>{
 const pm=afternoon();
 const miss=pair(pm,[4,'R','detalhe',true],[5,'R','detalhe',true]);
 for(const {score,after} of miss.results){
  assert.ok(after.lostRisk&&score.total>=1);assert.equal(score.gain,0);
  assert.equal(score.die,null);assert.equal(after.bat,1);
 }
 const faces=[0,.99],duel=pair(pm,[4,'R','contexto',true],[5,'R','contexto',true],()=>faces.shift());
 assert.deepEqual(duel.results.map(r=>[r.score.die,r.score.gain]),[[1,0],[6,3]]);
 assert.equal(faces.length,0);
 const wrong=pair(pm,[4,'M','contexto',true],[5,'R']);
 assert.equal(wrong.results[0].score.die,null);assert.equal(wrong.results[0].after.bat,2);
});
test('Sem dado no Registro, na manhã, com a opção desligada ou na capa. Só a técnica certa ganha +3 na capa',()=>{
 const off=pair(game(preset[0],preset[1],false),[3,'C'],[0,'R']).state;
 const pm=afternoon(),cap={...pm,h:9};
 for(const g of [game(),off,cap])assert.ok(!options(g,0).some(m=>m.risk));
 assert.throws(()=>resolve(off,'1/4/M/detalhe/especial','1/5/R/foto'));
 assert.throws(()=>resolve(pm,'1/4/M/foto/especial','1/5/R/foto'));
 assert.throws(()=>resolve(cap,'9/4/M/detalhe/especial','9/5/R/foto'));
 assert.ok(options({...pm,h:7},0).some(m=>m.risk));
 const end=pair(cap,[4,'R','contexto'],[5,'R','detalhe']);
 assert.deepEqual(end.results.map(r=>r.score.gain),[3,0]);assert.equal(end.results[1].after.bat,0);
 assert.equal(pair(cap,[4,'M','detalhe'],[5,'R']).results[0].score.gain,3);
 assert.deepEqual(options(end.state,0),[]);assert.throws(()=>bot(end.state));
});
test('Economia de carga, tripé e lente respeitam a luz do dia, a disputa e o descarte',()=>{
 const g=game();assert.ok(!options(g,0).some(m=>m.t==='bateria'));
 g.players[0].bat=1;
 const am=pair(g,[3,'C','bateria'],[0,'R','tripe']);
 assert.ok(!am.results[0].score.lit);assert.equal(am.results[0].after.bat,2);
 const day2=pair(am.state,[4,'M','detalhe'],[5,'R']);
 assert.ok(day2.results[0].score.lit);assert.ok(has(day2.results[1].score,'Tripé'));
 assert.ok(!has(pair(am.state,[4,'R'],[5,'R']).results[1].score,'Tripé'));
 assert.equal(day2.results[1].after.bat,3);
 assert.ok(!options(day2.state,0).some(m=>m.t==='bateria'));
 assert.ok(!options(day2.state,1).some(m=>m.t==='tripe'));
 const pm=pair(game(),[4,'R','lente'],[0,'R']).state;
 assert.ok(has(pair(pm,[7,'L'],[1,'L']).results[0].score,'Teleobjetiva'));
 const lit=pair(game(),[3,'C','lente'],[0,'R']).state;
 assert.ok(!pair(lit,[7,'L'],[1,'L']).results[0].score.lit);
 pm.players[0].bat=1;assert.ok(!options(pm,0).some(m=>m.t==='detalhe'));
 pm.players[0].bat=0;assert.ok(options(pm,0).every(m=>m.t==='foto'));
});
test('Ambientes iguais não acumulam. Todo ambiente vale para ambos e termina no mesmo dia',()=>{
 const deck={...preset[0],kit:['L','C','tripe','lente']};
 for(const k of ['L','C']){
  const pm=pair(game(deck,deck),[3,'C','L'],[3,'C',k]).state;
  const duel=pair(pm,[7,'L'],[8,'L']);
  for(const {score,after} of duel.results){
   assert.equal(score.why.filter(([s])=>s==='Aguapé').length,1);assert.equal(after.active,null);
  }
  if(k==='C'){
   const different=pair(pm,[7,'C'],[8,'L']);
   assert.ok(has(different.results[0].score,'Capinzal'));assert.ok(has(different.results[1].score,'Aguapé'));
  }
 }
});
test('As onze habilidades têm condição própria. Apenas uma por dia e nenhuma na revisita',()=>{
 const cases=[['R',true,'C','C'],['L',false,'C','C'],['L',false,'C','C'],['C',false,'C','R'],
 ['M',false,'R','M'],['L',false,'R','C'],['M',false,'M','C'],['C',false,'L','R'],
 ['L',true,'R','L'],['R',false,'M','C'],['M',false,'C','L']];
 for(const [i,[h,clash,site,rival]] of cases.entries()){
  const g=afternoon(),[p,q]=g.players;
  p.site=site;q.site=rival;p.used=[];p.skill=false;
  const m={i,h,t:'foto',cost:0};
  assert.ok(animals[i].sites.includes(h));assert.ok(award(g,0,m,clash).skill);
  p.skill=true;assert.equal(award(g,0,m,clash).skill,false);
  p.skill=false;p.used=[i];assert.equal(award(g,0,m,clash).skill,false);
 }
 assert.deepEqual(['RR','RL','CM','CR','ML'].map(x=>route(...x)),[0,1,1,2,2]);
});
test('Reprodução do estudo. A última foto transforma 27 × 29 em 33 × 31. Outra escolha termina em 30 × 33',()=>{
 let g=game({deck:[7,3,6,2,0,4,8,10],kit:['bateria','L','C','lente']},
            {deck:[5,2,9,4,7,1,8,0],kit:['R','tripe','bateria','L']});
 for(const [a,b] of [
  [[7,'C'],[2,'C','R']],[[3,'C','detalhe'],[9,'M','detalhe']],[[6,'M','L'],[7,'C','bateria']],
  [[4,'L','contexto'],[4,'L','contexto']],[[0,'R','C'],[1,'L','tripe']],[[2,'C','contexto'],[0,'L','detalhe']],
  [[10,'M','bateria'],[8,'L','L']],[[4,'L','contexto'],[0,'L','contexto']],[[6,'M','lente'],[7,'L']]
 ])g=pair(g,a,b).state;
 const points=g=>g.players.map(p=>p.points);
 assert.deepEqual(points(g),[27,29]);
 assert.deepEqual(points(pair(g,[8,'C','detalhe'],[5,'R','contexto']).state),[33,31]);
 assert.deepEqual(points(pair(g,[8,'C','detalhe'],[1,'C','contexto']).state),[30,33]);
});
test('O computador ignora a mão rival. O motor rejeita escolhas antigas, locais inválidos e efeitos forjados',()=>{
 const g=game(),old=act(g,0,3,'C'),b=act(g,1,0,'R');
 for(const bad of ['0/3/L/foto','0/3/C/bateria','0/3/C/foto/especial','0/1/L/foto'])assert.throws(()=>resolve(g,bad,b));
 const pm=resolve(g,old,b).state,orig=structuredClone(pm);
 assert.throws(()=>resolve(pm,old,b));assert.deepEqual(pm,orig);
 pm.players[0].deck.reverse();pm.players[0].kit.reverse();
 for(let i=0;i<3;i++)assert.equal(bot(pm,i,ordered),bot(orig,i,ordered));
});
test('165 seleções de oito espécies × 5 calendários × 3 perfis. Dez fotos legais sem travamento',()=>{
 let seed=143,rounds=0;
 const draw=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let i=0;i<9;i++)for(let j=i+1;j<10;j++)for(let k=j+1;k<11;k++){
  const deck=[...animals.keys()].filter(x=>![i,j,k].includes(x));
  for(let d=0;d<5;d++)for(let s=0;s<3;s++){
   let g=start({deck,kit:preset[rounds%4].kit},preset[(rounds+1)%4],d,draw,rounds%2===0);
   for(let h=0;h<10;h++){
    const a=bot(g,s,draw,0),b=bot(g,s,draw,1);
    const r1=draw(),r2=draw(),faces=[r1,r2];
    const rec=resolve(g,a,b,()=>faces.shift());
    if(d===0&&s===0){
     const reverse=rec.results.map(x=>x.score.die).reverse().filter(Boolean).map(x=>(x-.5)/6);
     const mirror=resolve({...g,players:g.players.slice().reverse()},b,a,()=>reverse.shift());
     assert.deepEqual(rec.results,mirror.results.reverse());
    }
    g=rec.state;
    for(const p of g.players){
     assert.ok(p.bat>=0&&p.bat<=3);assert.ok(hand(p).length<=3);
     assert.ok(p.twice.length<=4&&new Set(p.twice).size===p.twice.length);
     assert.equal(p.used.length+p.twice.length,h+1);
     assert.equal(new Set(p.series).size,p.series.length);
     assert.ok(p.am===null||!ready(p).includes(p.am));
    }
   }
   for(const p of g.players)assert.ok(p.used.length>=6&&p.used.length<=8&&p.points>=10);
   rounds++;
  }
 }
 assert.equal(rounds,2475);
});
