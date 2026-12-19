// Uso local. Não acessa a rede, nem utiliza contas ou feedback do alfa.
'use strict';
const assert=require('node:assert/strict');
const c=require('../pantanal/campo.js'),bot=require('../pantanal/bot.js');
function rng(x){
 return ()=>{
  x=(x+0x6D2B79F5)|0;
  let z=Math.imul(x^(x>>>15),1|x);
  z=(z+Math.imul(z^(z>>>7),61|z))^z;
  return ((z^(z>>>14))>>>0)/4294967296;
 };
}
function shuffle(input,r){
 const a=[...input];
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(r()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function sample(r){
 const animals=shuffle(c.animals.keys(),r).slice(0,8);
 const kit=[...shuffle(['bateria','tripe','lente'],r).slice(0,2),...shuffle('RLCM',r).slice(0,2)];
 return {deck:shuffle(animals,r),kit:shuffle(kit,r)};
}
const N=30000;
const stats={species:0,attempts:0,rolls:0,tiesWithout:0,ties:0,reversed:0,becameTie:0,brokeTie:0};
for(let j=0;j<N;j++){
 const r=rng(1200000+j),dice=rng(5000000+j);
 // O sorteio das duas pilhas de cada lado já ocorreu em sample.
 let g=c.start(sample(r),sample(r),j%5,()=>.999999);
 let without=0;
 for(let h=0;h<10;h++){
  const faces=[dice(),dice()],queue=[];
  const keys=[0,1].map(u=>bot(g,j%3,r,u));
  const moves=keys.map((key,u)=>c.options(g,u).find(m=>m.key===key));
  const clash=moves[0].h===moves[1].h;
  for(const [u,m] of moves.entries()){
   // Fixar as decisões permite isolar o efeito do dado, inclusive em tentativas simultâneas.
   const fixed=c.award(g,u,{...m,risk:false},clash);
   without+=fixed.total*(u?-1:1);
   if(m.risk){
    stats.attempts++;
    if(fixed.hit)queue.push(faces[u]);
   }
  }
  stats.rolls+=queue.length;
  g=c.resolve(g,...keys,()=>queue.shift()).state;
  assert.equal(queue.length,0);
 }
 const [a,b]=g.players,delta=a.points-b.points;
 stats.species+=a.used.length+b.used.length;
 if(without===0)stats.tiesWithout++;
 if(delta===0)stats.ties++;
 if(without*delta<0)stats.reversed++;
 if(without!==0&&delta===0)stats.becameTie++;
 if(without===0&&delta!==0)stats.brokeTie++;
}
console.log({matches:N,...stats,meanSpecies:stats.species/(2*N)});
assert.deepEqual(stats,{species:457806,attempts:40257,rolls:25790,tiesWithout:4580,ties:4326,reversed:600,becameTie:1392,brokeTie:1646});

// Todos os pares de listas prontas, com os mesmos 1.500 cenários por par.
// Cada lista joga 4.500 vezes. Empate conta como meia vitória no aproveitamento.
const totals=c.preset.map(({name})=>({name,wins:0,ties:0,games:0}));
for(let i=0;i<c.preset.length;i++)for(let j=i+1;j<c.preset.length;j++){
 let wins=0,ties=0;
 for(let k=0;k<1500;k++){
  const r=rng(9000000+k);
  let g=c.start(c.preset[i],c.preset[j],k%5,r,true);
  for(let h=0;h<10;h++)g=c.resolve(g,bot(g,k%3,r,0),bot(g,k%3,r,1),r).state;
  const delta=g.players[0].points-g.players[1].points;
  if(delta>0)wins++;
  if(delta===0)ties++;
 }
 totals[i].wins+=wins;totals[j].wins+=1500-wins-ties;
 for(const side of [i,j]){totals[side].ties+=ties;totals[side].games+=1500}
 console.log(c.preset[i].name,'×',c.preset[j].name,{wins,ties,losses:1500-wins-ties});
}
console.table(totals.map(t=>({...t,percent:((t.wins+t.ties/2)*100/t.games).toFixed(2)})));
assert.deepEqual(totals.map(t=>[t.wins,t.ties]),[[1959,628],[1868,617],[1853,583],[2112,588]]);
