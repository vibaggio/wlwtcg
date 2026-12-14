'use strict';
// Os números são índices locais de uma edição congelada. As espécies levam o UUID de origem.
const Campo = (() => {
  const fauna = typeof module === 'undefined' ? catalog : require('./dados.js').catalog;
  const names = { R:'Rio', L:'Lagoa', C:'Campo', M:'Mata' };
  const cycle = ['CM','MR','RLCM','RL','LC'];
  const animals = [
    [1,'Grupo na água','Quando o rival fotografa no mesmo local.'],
    [6,'Grupo na lagoa','Na Lagoa.'],
    [9,'Margem sazonal','À tarde, se você mudar de local em relação à manhã.'],
    [13,'Bando no campo','À tarde no Campo.'],
    [19,'Poleiro','À tarde no local usado pelo rival de manhã.'],
    [25,'Travessia','Ligue o Rio e a Lagoa no mesmo dia.'],
    [31,'Forrageio','À tarde, após uma manhã na Mata.'],
    [32,'Grupo no campo','No Campo.'],
    [33,'Água rasa','Quando os dois escolhem a Lagoa.'],
    [38,'Tocaia','À tarde no local usado pelo rival de manhã.'],
    [42,'Grupo na mata','Na Mata.']
  ].map(([art,ability,when]) => {
    const {id,name,sci,sites}=fauna[art];
    return {id,name,sci,sites,art,ability,when};
  });

  // Um único espaço de preparação por foto. O identificador é estável em toda a partida.
  const cards = {
    bateria:{title:'Bateria reserva',kind:'Equipamento',cost:0,
      text:'Com a câmera zerada, recupere 1 carga para a próxima foto.'},
    tripe:{title:'Tripé',kind:'Equipamento',cost:0,
      text:'Instale de manhã. Volte ao mesmo local à tarde e ganhe +1 se o rival estiver em outro local.'},
    lente:{title:'Teleobjetiva',kind:'Equipamento',cost:0,
      text:'Recupere uma luz ausente, até sob neblina ou com o rival no mesmo local. Máximo de uma luz por dia.'},
    cheia:{title:'Cheia do Pantanal',kind:'Bioma',cost:1,
      text:'No próximo período, mover um posto entre Rio e Lagoa custa zero para ambos. Ainda ocupa a preparação.'},
    ipe:{title:'Ipê-amarelo',kind:'Árvore',cost:1,
      text:'No próximo período, a Mata dá luz aos dois, mesmo se coincidirem.'},
    capim:{title:'Capinzal',kind:'Vegetação',cost:1,
      text:'No próximo período, o Campo dá luz aos dois, mesmo se coincidirem.'},
    nevoa:{title:'Neblina',kind:'Clima',cost:1,
      text:'No próximo período, Rio e Lagoa perdem a luz natural. Habilidades e teleobjetiva continuam disponíveis.'},
    poeira:{title:'Poeira na lente',kind:'Clima',cost:1,
      text:'Jogue de manhã. Na tarde de hoje, ninguém pode usar Detalhe no Campo. Contexto e registro seguem livres.'}
  };
  const terrain = x => !!cards[x] && cards[x].kind!=='Equipamento';
  const labels = {foto:'Registro',mover:'Deslocamento',trocar:'Reserva',poder:'Habilidade',
    detalhe:'Detalhe',contexto:'Contexto', ...Object.fromEntries(Object.entries(cards).map(([k,c])=>[k,c.title]))};
  const preset = [
    {deck:[3,1,0,4,7],team:[3,1,0],posts:['C','L'],kit:['bateria','tripe','capim']},
    {deck:[10,5,9,6,2],team:[10,5,9],posts:['M','L'],kit:['bateria','lente','nevoa']},
    {deck:[8,7,4,3,1],team:[8,7,4],posts:['L','C'],kit:['bateria','lente','cheia']},
    {deck:[9,10,6,5,0],team:[9,10,6],posts:['R','M'],kit:['tripe','lente','poeira']}
  ];
  const distinct=(v,n)=>Array.isArray(v)&&v.length===n&&new Set(v).size===n;
  function player({deck,team,posts,kit}) {
    if (!distinct(deck,5)||!deck.every(i=>Number.isInteger(i)&&animals[i])||
        !distinct(team,3)||!team.every(i=>deck.includes(i))||
        !Array.isArray(posts)||posts.length!==2||!posts.every((h,i)=>Object.hasOwn(names,h)&&animals[team[i]].sites.includes(h))||
        !distinct(kit,3)||!kit.every(k=>typeof k==='string'&&Object.hasOwn(cards,k))||kit.filter(terrain).length!==1)
      throw Error('Baralho, equipe, postos ou apoios inválidos.');
    return {ids:[...team],pos:[...posts,''],kit:[...kit],discard:[],bat:2,used:false,stay:false,
      lit:false,am:-1,site:'',tripod:'',pairs:[],points:0};
  }
  function start(a=preset[0],b=preset[1],rotation=0) {
    if (!Number.isInteger(rotation)||rotation<0||rotation>=5) throw Error('Calendário inválido.');
    return {players:[player(a),player(b)],h:0,sky:cycle.slice(rotation).concat(cycle.slice(0,rotation)),weather:''};
  }
  const pair=(a,b)=>a<b?a+''+b:b+''+a;
  const lightSites = (sun,env) => {
    if (env==='nevoa') return sun.replace(/[RL]/g,'');
    const plus=env==='ipe'?'M':env==='capim'?'C':'';
    return sun.includes(plus)?sun:sun+plus;
  };
  function trigger(p,r,m,clash) {
    const h=m.h,pm=p.am>=0;
    return [clash,h==='L',pm&&p.site!==h,pm,pm&&r.site===h,pm&&p.site!==h&&'RL'.includes(p.site),
      pm&&p.site==='M',h==='C',clash&&h==='L',pm&&r.site===h,h==='M'][p.ids[m.i]];
  }
  function award(g,u,m,clash) {
    const p=g.players[u],r=g.players[1-u],pm=p.am>=0,env=g.weather;
    const shared=env==='ipe'&&m.h==='M'||env==='capim'&&m.h==='C';
    let light='';
    if (!p.lit) {
      if (shared) light=cards[env].title;
      else if (!clash&&lightSites(g.sky[g.h>>1],env).includes(m.h)) light='Luz natural';
      else if (pm&&!p.stay&&m.h===p.site) light='Permanência';
      else if (m.t==='poder'&&trigger(p,r,m,clash)) light='Habilidade';
      else if (m.t==='lente') light='Teleobjetiva';
    }
    const series=pm&&!p.pairs.includes(pair(p.am,m.i));
    const why=[['Registro',1]];
    if (light) why.push([light,1]);
    if (series) why.push(['Nova série',1]);
    if (m.t==='detalhe'&&!clash) why.push(['Detalhe',2]);
    if (m.t==='contexto'&&clash) why.push(['Contexto',1]);
    if (pm&&p.tripod===m.h&&!clash) why.push(['Tripé',1]);
    return {why,light,series,total:why.reduce((s,x)=>s+x[1],0)};
  }
  function options(g,u) {
    if(g.h>=10)return [];
    const p=g.players[u],pm=p.am>=0,out=[];
    p.ids.forEach((id,i)=>{
      if(i===p.am)return;
      const loc=p.pos[i];
      for(const h of animals[id].sites) {
        const add=(t,c=1,off=-1)=>{
          if(c<=p.bat) out.push({key:[g.h,i,h,t,off].join('/'),i,h,t,c,off});
        };
        if(!loc) {
          p.pos.forEach((z,j)=>{if(z)add('trocar',1,j)});
        } else if(loc!==h) {
          add('mover',g.weather==='cheia'&&'RL'.includes(loc)&&'RL'.includes(h)?0:1);
        } else {
          add('foto',0);
          if(!p.used&&!p.lit&&[false,true].some(c=>award(g,u,{h,i,t:'poder'},c).light==='Habilidade'))add('poder');
          if(pm) {
            if(g.weather!=='poeira'||h!=='C')add('detalhe');
            add('contexto');
          }
          for(const k of p.kit) {
            if(p.discard.includes(k))continue;
            if(k==='bateria'&&(g.h===9||p.bat>0))continue;
            if(k==='lente'&&![true,false].some(c=>award(g,u,{h,i,t:k},c).light==='Teleobjetiva'))continue;
            if((k==='tripe'||k==='poeira')&&pm)continue;
            if(terrain(k)&&g.h===9)continue;
            add(k,cards[k].cost);
          }
        }
      }
    });
    return out;
  }
  // Se dois ambientes diferentes forem propostos, devolvemos ambas as cartas e as cargas.
  // Em caso de duplicata, os dois pagam e o efeito é aplicado uma única vez.
  function resolve(g,first,second) {
    const moves=[first,second].map((key,u)=>options(g,u).find(m=>m.key===key));
    if(moves.some(m=>!m))throw Error('Escolha inválida, repetida ou fora do período.');
    const clash=moves[0].h===moves[1].h;
    const proposals=new Set(moves.map(m=>m.t).filter(terrain));
    const conflict=proposals.size>1;
    const weather=conflict?'':([...proposals][0]||'');
    const results=moves.map((m,u)=>{
      const p=g.players[u],q=structuredClone(p),score=award(g,u,m,clash);
      const cost=conflict&&terrain(m.t)?0:m.c;
      q.points+=score.total;
      q.bat-=cost;
      if(cards[m.t]&&!conflict)q.discard.push(m.t);
      if(m.t==='bateria')q.bat++;
      if(m.t==='poder')q.used=true;
      if(m.t==='tripe')q.tripod=m.h;
      if(m.off>=0)q.pos[m.off]='';
      q.pos[m.i]=m.h;
      if(score.light==='Permanência')q.stay=true;
      if(p.am===-1){
        q.am=m.i;q.site=m.h;q.lit=!!score.light;
      } else {
        if(score.series)q.pairs.push(pair(p.am,m.i));
        q.am=-1;q.site='';q.lit=false;q.tripod='';
        if(g.h<9)q.bat=Math.min(3,q.bat+1);
      }
      return {after:q,move:m,cost,score};
    });
    return {state:{h:g.h+1,players:results.map(x=>x.after),sky:g.sky,weather},conflict,clash,results};
  }
  return {animals,names,labels,cycle,cards,preset,terrain,player,start,lightSites,options,award,resolve,pair};
})();
if(typeof module!=='undefined')module.exports=Campo;
