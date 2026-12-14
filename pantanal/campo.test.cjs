'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {options,resolve,start,animals,cards,preset,terrain,award}=require('./campo.js');
const bot=require('./bot.js');
const act=(g,u,t,i,h)=> {
 const m=options(g,u).find(m=>m.t===t&&(i===undefined||m.i===i)&&(!h||m.h===h));
 assert.ok(m,[g.h,u,t,i,h].join(' '));
 return m.key;
};
const single=(g,t,i=0)=>resolve(g,act(g,0,t,i),act(g,1,'foto'));
const presetKit=(k,idx=0)=>({...preset[idx],kit:['bateria','tripe',k]});
test('Os 11 animais compartilham UUID e locais do catálogo. Rejeita baralhos inválidos.',()=>{
 assert.equal(new Set(animals.map(a=>a.id)).size,11);
 for(const bad of [{team:[0,0,1]},{posts:['M','M']},{deck:[0,1,3,3,4]},
   {kit:['bateria','tripe','lente']},{kit:['bateria','bateria','poeira']},{kit:['lente','tripe','outro']}])
    assert.throws(()=>start({...preset[0],...bad}));
});
test('Tripé paga uma vez para outra espécie no mesmo local. A recarga ocorre depois da tarde.',()=>{
 const p=single(start(),'tripe');
 assert.equal(p.state.players[0].bat,2);
 const n=resolve(p.state,act(p.state,0,'mover',1,'C'),act(p.state,1,'foto'));
 assert.equal(n.results[0].score.total,3);
 assert.equal(n.state.players[0].tripod,'');
 assert.equal(n.state.players[0].bat,2);
 assert(!options(n.state,0).some(m=>m.t==='tripe'));
 assert.throws(()=>resolve(n.state,p.results[0].move.key,act(n.state,1,'foto')));
});
test('O registro básico e a bateria funcionam a zero. Uma carga não permite combinar duas ações.',()=>{
 const g=start();g.players[0].bat=0;
 const list=options(g,0);
 assert.deepEqual([...new Set(list.map(x=>x.t))],['foto','bateria','tripe']);
 const p=single(g,'bateria');assert.equal(p.state.players[0].bat,1);
 assert(!options(p.state,0).some(x=>x.t==='bateria'));
 g.players[0].bat=3;assert(!options(g,0).some(x=>x.t==='bateria'));
 assert.throws(()=>resolve(g,'0/0/C/foto+bateria/-1',act(g,1,'foto')));
});
test('Ambientes distintos devolvem cartas e cargas, duplicatas não acumulam. Valem só no próximo período.',()=>{
 const g=start();
 const rev=resolve(g,act(g,0,'capim'),act(g,1,'nevoa'));
 assert(rev.conflict);assert.equal(rev.state.weather,'');
 for(const p of rev.state.players){assert.deepEqual(p.discard,[]);assert.equal(p.bat,2)}
 const c=start(presetKit('ipe'),presetKit('ipe',1));
 const n=resolve(c,act(c,0,'ipe'),act(c,1,'ipe'));
 for(const p of n.state.players){assert.deepEqual(p.discard,['ipe']);assert.equal(p.bat,1)}
 assert.equal(n.state.weather,'ipe');assert.equal(single(n.state,'foto',1).state.weather,'');
});
test('Capinzal e ipê permitem luz compartilhada, respeitando o limite diário.',()=>{
 for(const [env,loc,i] of [['capim','C',0],['ipe','M',1]]){
  const g=start();g.weather=env;
  const m=options(g,i).find(x=>x.t==='foto'&&x.h===loc);
  assert.equal(award(g,i,m,true).total,2);g.players[i].lit=true;
  assert.equal(award(g,i,m,true).total,1);
 }
});
test('Cheia só libera deslocamento aquático. Neblina permite teleobjetiva. Poeira só afeta Detalhe no Campo.',()=>{
 const g=start(presetKit('cheia'),preset[1],3);g.weather='cheia';g.players[1].bat=0;
 assert.equal(options(g,1).find(m=>m.t==='mover'&&m.h==='R').c,0);
 assert(!options(g,1).some(m=>m.t==='trocar'||m.t==='mover'&&m.h==='C'));
 g.players[1].bat=2;g.weather='nevoa';
 const t=options(g,1).find(m=>m.t==='lente'&&m.h==='L');
 assert.equal(award(g,1,t,false).light,'Teleobjetiva');assert.equal(award(g,1,t,true).light,'Teleobjetiva');
 const d=single(start(presetKit('poeira')),'poeira',1).state;
 assert(options(d,0).some(m=>m.t==='contexto'&&m.h==='C'));
 assert(!options(d,0).some(m=>m.t==='detalhe'&&m.h==='C'));
 assert(options(d,1).some(m=>m.t==='detalhe'&&m.h==='L'));
});
test('165 trios × 5 rotações × 3 perfis. Jogadas legais, repetição, simetria e limites.',()=>{
 let seed=6134,n=0;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const played=new Set(),env=Object.keys(cards).filter(terrain);
 for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)for(let k=j+1;k<11;k++){
  const team=[i,j,k],deck=[...new Set([...team,0,1,2,3,4])].slice(0,5);
  for(let r=0;r<5;r++)for(let st=0;st<3;st++){
   const kit=[['bateria','tripe','lente'][st],['lente','bateria','tripe'][st],env[n%5]];
   let g=start({team,deck,posts:[animals[i].sites[0],animals[j].sites[0]],kit},preset[n%4],r);
   for(let h=0;h<10;h++){
    const list=options(g,0);
    assert(list.some(m=>m.t==='foto'));assert(!list.some(m=>m.i===g.players[0].am||m.c>g.players[0].bat));
    if(h===9)assert(!list.some(m=>terrain(m.t)||m.t==='bateria'));
    const a=list[Math.floor(rand()*list.length)].key,b=bot(g,st,rand);
    const old=JSON.stringify(g);
    const q=resolve(g,a,b),w=resolve({...g,players:[g.players[1],g.players[0]]},b,a);
    assert.equal(JSON.stringify(g),old);
    assert.deepEqual(q.results,[w.results[1],w.results[0]]);
    assert.equal(q.state.weather,w.state.weather);
    q.results.forEach(({after:p,move,score},u)=>{
     assert.equal(p.points,g.players[u].points+score.total);
     assert(p.bat>=0&&p.bat<=3&&p.pairs.length<=3&&p.pos.filter(Boolean).length===2);
     assert.equal(new Set(p.discard).size,p.discard.length);
     if(cards[move.t])played.add(move.t);
    });
    g=q.state;
   }
   assert.equal(options(g,0).length,0);assert.throws(()=>resolve(g,'',''));n++;
  }
 }
 assert.equal(n,2475);assert.equal(played.size,8);
});
test('O rival pode responder ao tripé. Não acumula com uma foto disputada.',()=>{
 const g=start(preset[0],preset[0]);
 const pm=resolve(g,act(g,0,'tripe',0),act(g,1,'foto',0)).state;
 const disputed=resolve(pm,act(pm,0,'mover',1,'C'),act(pm,1,'mover',1,'C'));
 assert(!disputed.results[0].score.why.some(([key])=>key==='Tripé'));
 assert.equal(disputed.results[0].score.total,disputed.results[1].score.total);
 assert.equal(disputed.state.players[0].tripod,'');
});
test('A bateria é de emergência. A lente protege a disputa, mas só há uma luz por dia.',()=>{
 const g=start(preset[1],preset[1]);
 for(const bat of [1,2,3]){
  g.players[0].bat=bat;
  assert(!options(g,0).some(m=>m.t==='bateria'));
 }
 g.players[0].bat=0;
 const clash=single(g,'lente');
 assert.equal(clash.results[0].score.light,'Teleobjetiva');
 assert.equal(clash.results[0].cost,0);
 assert.equal(clash.results[0].after.bat,0);
 const pm=clash.state;
 assert(options(pm,0).some(m=>m.t==='bateria'));
 assert(!options(pm,0).some(m=>m.t==='lente'));
 assert(!award(pm,0,options(pm,0)[0],false).light);
 assert(!options({...pm,h:9},0).some(m=>m.t==='bateria'));
});
test('Identidade visual não altera as escolhas, o estado nem a pontuação',()=>{
 const original=preset[0],special={...original,cards:{3:{float_score:1,rarity_tier:'lendaria',frame_key:'jade'}}};
 const a=start(original),b=start(special);
 assert.deepEqual(a,b);
 assert.deepEqual(options(a,0),options(b,0));
 assert.deepEqual(single(a,'tripe'),single(b,'tripe'));
});
