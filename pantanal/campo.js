'use strict';
// Pantanal 0.3. O motor só conhece espécies. Nenhum acabamento entra no cálculo.
const Campo = (() => {
  const fauna = typeof module === 'undefined' ? catalog : require('./dados.js').catalog;
  const names = {R:'Rio', L:'Lagoa', C:'Campo', M:'Mata'};
  const cycle = ['CM','MR','RLCM','RL','LC'];
  const series = ['Permanência','Trajeto','Transição'];
  const animals = [
    [1,'Grupo na água','Em disputa no mesmo local.'],
    [6,'Grupo na lagoa','Na Lagoa.'],
    [9,'Margem sazonal','À tarde, em local diferente da sua manhã.'],
    [13,'Bando no campo','À tarde no Campo.'],
    [19,'Poleiro','À tarde, no local da manhã do rival.'],
    [25,'Travessia','À tarde, ligue Rio e Lagoa, em qualquer ordem.'],
    [31,'Forrageio','Manhã sem disputa ou tarde após uma manhã na Mata.'],
    [32,'Grupo no campo','No Campo.'],
    [33,'Água rasa','Na Lagoa, em disputa ou após uma manhã no Campo.'],
    [38,'Tocaia','À tarde, siga o local da manhã do rival ou passe da Mata para o Rio.'],
    [42,'Grupo na mata','Na Mata.']
  ].map(([art,ability,when])=>({...fauna[art],art,ability,when}));
  const cards = {
    bateria:{title:'Bateria reserva',icon:'bateria',text:'Com 1 carga, ganhe outra. A manhã não rende luz.'},
    tripe:{title:'Tripé',icon:'tripe',text:'À tarde, +1 no local da manhã se não houver disputa.'},
    lente:{title:'Teleobjetiva',icon:'lente',text:'Garanta a luz à tarde se ainda não a marcou, mesmo em disputa.'},
    R:{title:'Cheia',icon:'cheia'},L:{title:'Aguapé',icon:'aguape'},
    C:{title:'Capinzal',icon:'capim'},M:{title:'Mata de ipês',icon:'ipe'}
  };
  const terrain=k=>Object.hasOwn(names,k);
  for (const [k,c] of Object.entries(cards)) {
    c.kind=terrain(k)?'Ambiente':'Equipamento';
    if(terrain(k))c.text='À tarde, +1 para quem fotografar '+(k==='C'||k==='R'?'no ':'na ')+names[k]+'. Vale para ambos.';
  }
  const labels={foto:'Registro',detalhe:'Detalhe',contexto:'Contexto',...Object.fromEntries(Object.entries(cards).map(([k,v])=>[k,v.title]))};
  const preset=[
    {name:'Aves e bordas',deck:[3,4,7,8,2,6,0,10],kit:['bateria','lente','C','L']},
    {name:'Margens',deck:[0,5,1,8,4,9,7,2],kit:['tripe','bateria','R','L']},
    {name:'Mata',deck:[6,9,4,10,3,2,0,5],kit:['tripe','lente','M','C']},
    {name:'Travessias',deck:[1,2,3,7,10,9,6,5],kit:['bateria','tripe','M','L']}
  ];
  const unique=(xs,n)=>Array.isArray(xs)&&xs.length===n&&new Set(xs).size===n;
  function valid(v){
    return !!v&&unique(v.deck,8)&&[...v.deck].every(i=>Number.isInteger(i)&&animals[i])&&
      unique(v.kit,4)&&[...v.kit].every(k=>typeof k==='string'&&Object.hasOwn(cards,k))&&v.kit.filter(terrain).length===2;
  }
  function rand(r,n){
    const x=r();
    if(!Number.isFinite(x)||x<0||x>=1)throw Error('Sorteio inválido');
    return Math.floor(n*x);
  }
  function shuffle(a,r){
    const v=[...a];
    for(let i=v.length-1;i>0;i--){const j=rand(r,i+1);[v[i],v[j]]=[v[j],v[i]]}
    return v;
  }
  function start(a=preset[0],b=preset[1],rotation=0,r=Math.random,allowRisk=true){
    if(!valid(a)||!valid(b)||!Number.isInteger(rotation)||rotation<0||rotation>=5)throw Error('Baralho ou calendário inválido');
    return {h:0,sky:cycle.slice(rotation).concat(cycle.slice(0,rotation)),allowRisk:!!allowRisk,players:[a,b].map(v=>({
      deck:shuffle(v.deck,r),kit:shuffle(v.kit,r),discard:[],used:[],twice:[],series:[],points:0,
      bat:2,lostRisk:false,am:null,site:null,active:null,lit:false,skill:false
    }))};
  }
  const hand=p=>p.deck.slice(0,p.used.length+3).filter(i=>!p.used.includes(i));
  const archived=p=>p.used.filter(i=>i!==p.am&&!p.twice.includes(i));
  const ready=p=>hand(p).concat(p.twice.length<4?archived(p):[]);
  const gear=(p,h)=>p.kit.slice(0,2+(h>>1)).filter(k=>!p.discard.includes(k));
  const route=(a,b)=>a===b?0:'RL'.includes(a)==='RL'.includes(b)?1:2;
  function trigger(p,q,i,h,clash){
    const pm=p.am!==null;
    return [clash,h==='L',pm&&p.site!==h,pm,pm&&q.site===h,pm&&'RL'.includes(p.site)&&p.site!==h,
      pm?p.site==='M':!clash,h==='C',h==='L'&&(clash||p.site==='C'),
      pm&&(q.site===h||p.site==='M'&&h==='R'),h==='M'][i];
  }
  function options(g,u){
    if(g.h>=10)return [];
    const p=g.players[u],pm=!!(g.h%2),out=[];
    const actions=pm?['foto',...(p.bat>=2?['detalhe']:[]),...(p.bat?['contexto']:[])]:
      ['foto',...gear(p,g.h).filter(t=>t!=='bateria'||p.bat===1)];
    for(const i of ready(p))for(const h of animals[i].sites)for(const t of actions){
      const cost=t==='detalhe'?2:t==='contexto'?1:0;
      const key=[g.h,i,h,t].join('/');
      out.push({i,h,t,cost,key,risk:false});
      if(cost&&g.allowRisk&&!p.lostRisk&&g.h<9)out.push({i,h,t,cost,key:key+'/especial',risk:true});
    }
    return out;
  }
  // Sem face, a previsão usa o valor esperado do dado. Só a resolução consome o sorteio.
  function award(g,u,m,clash,die=null){
    const p=g.players[u],q=g.players[1-u],pm=!!(g.h%2),{i,h,t}=m,first=!p.used.includes(i);
    const lit=!p.lit&&t!=='bateria'&&((!clash&&g.sky[g.h>>1].includes(h))||(pm&&p.active==='lente'));
    const skill=first&&!p.skill&&trigger(p,q,i,h,clash);
    const row=pm?route(p.site,h):null;
    const line=pm&&first&&!p.series.includes(row);
    const hit=t==='detalhe'&&!clash||t==='contexto'&&clash;
    const gain=hit?(g.h===9?3:m.risk&&die!==null?[0,2,2,2,3,3][die-1]:2):0;
    const why=[['Registro',1]];
    if(lit)why.push([pm&&p.active==='lente'&&(clash||!g.sky[g.h>>1].includes(h))?'Teleobjetiva':'Luz',1]);
    if(skill)why.push([animals[i].ability,1]);
    if(line)why.push([series[row],1]);
    if(pm&&p.active==='tripe'&&p.site===h&&!clash)why.push(['Tripé',1]);
    if(pm&&(p.active===h||q.active===h))why.push([labels[h],1]);
    if(m.cost)why.push([labels[t]+(g.h===9?' de capa':''),gain]);
    return {why,lit,skill,line,row,hit,gain,die,first,total:why.reduce((sum,x)=>sum+x[1],0)};
  }
  function resolve(g,first,second,r=Math.random){
    const moves=[first,second].map((key,u)=>options(g,u).find(m=>m.key===key));
    if(moves.some(m=>!m))throw Error('Escolha inválida ou fora do período.');
    return settle(g,moves,()=>1+rand(r,6));
  }
  // No duelo online, o histórico já traz as faces. Não há novo sorteio na reconexão.
  function replay(g,rec){
    const moves=rec.keys.map(key=>{
      const [,i,h,t,risk]=key.split('/');
      return {i:Number(i),h,t,cost:t==='detalhe'?2:t==='contexto'?1:0,key,risk:!!risk};
    });
    const result=settle(g,moves,u=>rec.dice[u]);
    if(result.results.some(({score},u)=>score.total!==rec.totals[u]||score.die!==rec.dice[u]))
      throw Error('Resultado incompatível.');
    return result;
  }
  function settle(g,moves,roll){
    const clash=moves[0].h===moves[1].h;
    const results=moves.map((m,u)=>{
      const p=g.players[u],q=structuredClone(p);
      let score=award(g,u,m,clash);
      if(m.risk&&score.hit)score=award(g,u,m,clash,roll(u));
      if(m.risk)q.lostRisk=true;
      q.points+=score.total;
      q.bat-=m.cost;
      if(score.first)q.used.push(m.i);else q.twice.push(m.i);
      if(score.line)q.series.push(score.row);
      if(g.h%2===0){
        q.am=m.i;q.site=m.h;q.active=m.t;q.lit=score.lit;q.skill=score.skill;
        if(m.t!=='foto')q.discard.push(m.t);
        if(m.t==='bateria')q.bat++;
      }else{
        q.am=q.site=q.active=null;q.lit=q.skill=false;
        if(g.h<9)q.bat=Math.min(3,q.bat+1);
      }
      return {move:m,score,after:q};
    });
    return {state:{...g,h:g.h+1,players:results.map(x=>x.after)},clash,results};
  }
  return {animals,names,cycle,cards,labels,preset,series,terrain,valid,start,hand,archived,ready,gear,route,options,award,resolve,replay};
})();
if(typeof module!=='undefined')module.exports=Campo;
