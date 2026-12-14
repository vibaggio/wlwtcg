'use strict';
function escolherFoto(g,style=1,random=Math.random) {
  const rules=typeof module==='undefined'?Campo:require('./campo.js');
  const [r,p]=g.players;
  const board=r.pos.filter((v,i)=>v&&i!==r.am);
  const pm=g.h%2===1;
  const reachable=(pl,h)=>pl.ids.some((id,i)=>i!==pl.am&&rules.animals[id].sites.includes(h));
  const picks=rules.options(g,1);
  let best=-Infinity,pool=[];
  for(const m of picks) {
    const seen=board.filter(h=>h===m.h).length/board.length;
    const prob=!style?0.18:seen*.72+(reachable(r,m.h)?.12:0);
    const points=clash=>rules.award(g,1,m,clash).total;
    let score=points(false)*(1-prob)+points(true)*prob;
    const next=i=>[0,1,2].filter(j=>j!==i);
    if(style===2&&pm&&r.bat)score+=seen*1.15;
    if(style&&!pm&&next(m.i).some(i=>p.pos[i]&&!p.pairs.includes(rules.pair(i,m.i))))score+=.28;
    if(m.t==='bateria')score+=1.15;
    if(m.t==='tripe'&&next(m.i).some(i=>p.pos[i]===m.h||
        (p.bat>1&&rules.animals[p.ids[i]].sites.includes(m.h))))score+=.72*(1-prob);
    const sun=g.sky[(g.h+1)>>1]||'';
    if(m.t==='nevoa'&&board.some(s=>'RL'.includes(s)&&sun.includes(s)))score+=.49;
    if(m.t==='poeira'&&board.includes('C')&&r.bat>0)score+=.56;
    if(m.t==='cheia'&&p.ids.some(i=>rules.animals[i].sites.includes('RL')))score+=.42;
    if((m.t==='ipe'||m.t==='capim')&&next(m.i).some(i=>rules.animals[p.ids[i]].sites.includes(m.t==='ipe'?'M':'C')))score+=.48;
    score-=m.c*(g.h===9?0:p.bat===1?.32:.12);
    if(score>best+1e-9){best=score;pool=[]}
    if(Math.abs(score-best)<1e-9)pool.push(m);
  }
  if(!pool.length)throw Error('Partida encerrada.');
  return pool[Math.floor(random()*pool.length)].key;
}
if(typeof module!=='undefined')module.exports=escolherFoto;
