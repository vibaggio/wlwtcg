const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.resolve(__dirname,'../equilibrio',name+'.js'),'utf8');
const ctx=vm.createContext({structuredClone});
vm.runInContext(source('cartas')+'\n'+source('motor'),ctx);
const {cards,pool,rehabLists}=vm.runInContext('({cards:EmaeDadosEQ.cards,pool:poolFor,rehabLists})',ctx);
const D=require('../emae/decks.js')({cards,rehabLists});
const stock={specimens:new Map(),copies:new Map([[56,2],[7,3],[8,4]])};
const inspect=cards=>D.inspect({mode:'eq',area:'laboratorio',cards},stock);
test('mesmas cartas da mesa nos quatro cenários, inclusive apoios e cartas exclusivas',()=>{
 assert.equal(cards.length,87);
 for(const area of D.areas){
  const allowed=new Set(pool(area,true,true));
  for(const c of cards)assert.equal(c.areas.includes(area),allowed.has(c.id));
  const all={copies:new Map(cards.map(c=>[c.id,2]))};
  const deck=D.suggestion(area,all);
  assert.equal(deck.length,18);assert.equal(new Set(deck).size,18);
  assert.ok(D.inspect({mode:'eq',area,cards:deck},all).ready);
 }
});
test('um lugar por espécie e uma vaga por cópia de apoio, sem consumir exemplares',()=>{
 const v=inspect([7,56,56,56]);
 assert.equal(v.missing,1);assert.equal(v.needs.get(56),1);
 assert.deepEqual(inspect([7,7]).outside,[7]);
 assert.deepEqual(D.suggestion('laboratorio',stock).sort((a,b)=>a-b),[7,8,56,56]);
 assert.equal(stock.copies.get(56),2);
 assert.ok(inspect(Array(16).fill(56)).legal);
 assert.ok(!inspect(Array(15).fill(56)).legal);
 assert.ok(!inspect(Array(21).fill(56)).legal);
});
test('Super Trunfo distingue duas cópias e identifica a carta que saiu da coleção',()=>{
 const rows=['a','b','c','d','e'].map(card_id=>({owner_id:'me',card_id}));
 const deck={mode:'st',cards:rows.map(r=>r.card_id)};
 const read=()=>D.inventory(rows,{counts:new Map()},'me',()=>({id:7}));
 assert.ok(D.inspect(deck,read()).ready);
 assert.ok(!D.inspect({...deck,cards:['a','b','b','c','d']},read()).ready);
 rows[1].owner_id='other';
 assert.equal(D.inspect(deck,read()).missing,1);
 assert.equal(read().copies.get(7),4);
});
test('simular mão preserva o rascunho e conta cada custo e fator individualmente',()=>{
 const ids=[7,56,56,8,2,3],copy=ids.slice(),v=inspect(ids);
 assert.equal(D.draw(ids,()=>0).length,5);assert.deepEqual(ids,copy);
 assert.equal(v.curve.reduce((a,b)=>a+b),ids.length);
 v.factors.forEach((x,i)=>assert.equal(x,ids.reduce((n,id)=>n+D.catalog.get(id).points[i],0)));
 assert.equal(D.norm('  Conexão  '),'conexao');
 assert.equal(D.valid({decks:[],wishes:[7,7]}),false);
 assert.equal(D.valid({decks:[],wishes:[71]}),false);
});
