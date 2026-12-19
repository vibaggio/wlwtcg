'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const c=require('../pantanal/campo.js'),bot=require('../pantanal/bot.js');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const code='P12345ABCDEF';
function transport(){
 let latest,queue=[],errors=[],stopped=0,ready=0,saved;
 const tab=new EventTarget(),doc=new EventTarget(),ticks=new Map();
 const space={window:tab,document:doc,AbortController,
  setTimeout(cb,delay){ticks.set(cb,delay);return cb},clearTimeout(key){ticks.delete(key)}};
 vm.createContext(space);
 const start=vm.runInContext(read('pantanal/duelo.js')+'\nconectarDuelo',space);
 const api={save:value=>saved=value,call:(action,code,n,data,signal)=>new Promise((accept,reject)=>{
   queue.push({action,code,n,data,signal,accept,reject});
 })};
 const client=start(api,{freeze:()=>{},status:()=>{},update:r=>{ready++;latest=r},warn:t=>errors.push(t),expired:()=>stopped++});
 return {client,ticks,tab,doc,queue,errors,report:()=>({latest,ready,stopped,saved})};
}
const room=(rev,step=0)=>({code,step,rev,closedBy:null});
test('Retomada lê o servidor. Uma leitura antiga não substitui a foto já confirmada',async()=>{
 const {client,queue,ticks,report}=transport();
 const enter=client.request('resume',code);assert.equal(queue[0].action,'state');
 queue[0].accept(room(2));await enter;
 const old=client.request('state',code,2);
 const send=client.request('move',code,0,{key:'0/3/C/foto'});
 await client.request('move',code,0,{key:'0/4/R/foto'});
 assert.equal(queue.length,3);assert.ok(queue[1].signal.aborted);
 const lock={...room(3),mine:'0/3/C/foto'};
 queue[2].accept(lock);await send;
 queue[1].accept(room(2));await old;
 assert.deepEqual(report(),{latest:lock,ready:2,stopped:0,saved:code});
 assert.deepEqual([...ticks.values()],[1500]);
 const late=client.request('state',code,3);queue[3].accept(room(2));await late;
 assert.equal(report().latest,lock);client.dispose();assert.equal(ticks.size,0);
});
test('Falha de rede preserva a sala. Uma atualização repetida mantém a escolha. Encerramento para o relógio',async()=>{
 const {client,ticks,queue,report}=transport();
 let op=client.request('join',code);queue[0].accept(room(2));await op;
 op=client.request('move',code,0,{key:'0/3/C/foto'});queue[1].reject(Error('rede'));await op;
 assert.equal(report().saved,code);assert.equal(report().ready,1);assert.equal(ticks.size,1);
 op=client.request('state',code,2);queue[2].accept({code,same:true,rev:2});await op;assert.equal(report().ready,1);
 op=client.request('state',code,2);queue[3].accept({...room(3),closedBy:1});await op;
 assert.equal(report().saved,'');assert.equal(ticks.size,0);client.dispose();
});
test('A sala expirada libera a retomada. O fim do duelo não deixa consultas nem atualizações após sair',async()=>{
 const a=transport();const expired=a.client.request('resume',code);
 a.queue[0].reject(Object.assign(Error('Sala indisponível.'),{rule:true}));await expired;
 assert.equal(a.report().stopped,1);assert.equal(a.report().saved,'');assert.equal(a.ticks.size,0);
 const b=transport();const final=b.client.request('resume',code);b.queue[0].accept(room(22,10));await final;
 assert.equal(b.ticks.size,0);b.client.dispose();
 const d=transport();const late=d.client.request('join',code);d.client.dispose();
 d.queue[0].accept(room(2));await late;assert.equal(d.report().ready,0);assert.equal(d.ticks.size,0);
});
test('O convidado reconstitui as dez fotos na perspectiva inversa sem lançar o dado novamente',()=>{
 const fixed=()=>.99999;
 let a=c.start(c.preset[0],c.preset[1],0,fixed),b=c.start(c.preset[1],c.preset[0],0,fixed);
 for(let h=0;h<10;h++){
  const keys=h===0?['0/3/C/foto','0/0/R/foto']:h===1?['1/4/R/contexto/especial','1/5/R/contexto/especial']:
   [0,1].map(u=>bot(a,1,fixed,u));
  let dice=[0,.99];const resolved=c.resolve(a,...keys,()=>dice.shift());
  const rec={keys:keys.reverse(),dice:resolved.results.map(x=>x.score.die).reverse(),totals:resolved.results.map(x=>x.score.total).reverse()};
  if(h===1)assert.deepEqual(rec.dice,[6,1]);
  const replay=c.replay(b,rec);assert.deepEqual(replay.results,resolved.results.slice().reverse());
  assert.throws(()=>c.replay(b,{...rec,totals:[-1,0]}));
  a=resolved.state;b=replay.state;
 }
});
