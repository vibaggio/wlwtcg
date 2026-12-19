'use strict';
// Os três perfis do estudo usam só a própria mão e as pistas públicas.
function escolherFoto(g,style=1,random=Math.random,u=1){
  const c=typeof module==='undefined'?Campo:require('./campo.js');
  const p=g.players[u],q=g.players[1-u],pm=g.h%2===1,fauna=c.ready(p);
  const sun=g.sky[g.h>>1],risks={};
  let sum=0,best,top=-Infinity;
  for(const h of Object.keys(c.names)){
    const w=(sun.includes(h)?1.4:1)+(pm?(q.active===h||p.active===h?2.1:0)+(q.active==='tripe'&&q.site===h?1.8:0):0);
    risks[h]=w;sum+=w;
  }
  const opts=c.options(g,u);
  for(const m of opts){
    if(m.risk)continue;
    const {h,t,i,cost}=m,prob=style===0?.22:risks[h]/sum;
    const a=c.award(g,u,m,false),b=c.award(g,u,m,true);
    let val=(1-prob)*a.total+prob*b.total;
    if(pm){
      const price=g.h===9?0:p.bat===3?.08:style===0?.10:style===1?.37:.43;
      val-=cost*price;
      if(style===2)val+=prob*.82;
      if(style>0&&t==='contexto'&&q.active===h)val+=.25;
    }else{
      const other=fauna.filter(j=>j!==i),can=x=>other.some(j=>c.animals[j].sites.includes(x));
      if(t==='bateria')val+=.70;
      if(t==='tripe')val+=can(h)?.55:.03;
      if(t==='lente')val+=sun.includes(h)?.035:.62;
      if(c.terrain(t))val+=can(t)?(style===2?.41:.34):-.15;
      if(style>0&&other.some(j=>!p.used.includes(j)&&[...c.animals[j].sites].some(k=>!p.series.includes(c.route(h,k)))))val+=.23;
    }
    if(p.used.includes(i))val+=style>0&&(p.skill||(!a.skill&&!b.skill))?.09:-.06;
    val+=.32*(random()-.5);
    if(val>top){top=val;best=m}
  }
  if(!best)throw Error('Partida encerrada.');
  const risky=opts.find(m=>m.key===best.key+'/especial');
  return risky&&p.points<q.points?risky.key:best.key;
}
if(typeof module!=='undefined')module.exports=escolherFoto;
