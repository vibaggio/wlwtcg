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

const L=require('../emae/conexoes.js')(vm.runInContext('EmaeDadosEQ',ctx),D);
const plan=(...cards)=>({mode:'eq',name:'A',area:'laboratorio',cards});
test('probabilidades exatas para cinco cartas sem reposição',()=>{
 assert.equal(L.chance(4,1),null);
 assert.equal(L.chance(18,0),0);
 assert.equal(L.chance(8,5),1);
 assert.equal((100*L.chance(18,2)).toFixed(1),'49.0');
 assert.equal((100*L.chance(18,4)).toFixed(1),'76.6');
});
test('preserva o histórico e as contagens, sem versões recursivas',()=>{
 let d={...plan(1,56,56),record:[3,1,0]};
 assert.deepEqual(L.diff(d,plan(56,1,7)),{added:[[7,1]],removed:[[56,1]]});
 assert.deepEqual(L.revise(d,plan(56,1,56)).record,d.record);
 d=L.revise(d,plan(56,1,7));
 assert.equal(d.record,undefined);
 assert.deepEqual(d.versions[0].record,[3,1,0]);
 for(let i=1;i<=7;i++)d=L.revise(d,plan(i));
 assert.deepEqual(d.versions.map(d=>d.cards),[[6],[5],[4],[3],[2]]);
 assert.ok(d.versions.every(d=>!d.versions));
 assert.equal(L.revise(null,d).versions,undefined);
});
test('relações respeitam o cenário e as cartas do jogo',()=>{
 const pairs=L.matches({...plan(...cards.map(c=>c.id)),area:'flores'});
 assert.equal(pairs.length,14);
 assert.equal(pairs.filter(p=>p.source).length,5);
 assert.equal(L.matches(plan(56)).find(p=>p.b===1).missing,1);
 assert.ok(!L.matches({...plan(56),area:'pantanal'}).some(p=>p.b===1));
});
test('avisar pelo exemplar de Trunfo, pela última cópia e pelo lote',()=>{
 const decks=[plan(1),{mode:'st',name:'B',cards:['a']}];
 const check=ids=>L.affected(decks,ids,[{card_id:'a'},{card_id:'b'}],()=>({id:1}));
 assert.deepEqual(check(['a']),['B']);
 assert.deepEqual(check(['b']),[]);
 assert.deepEqual(check(['a','b']),['A','B']);
});
test('links públicos excluem nome, serial, ID, resultados e versões',()=>{
 const s={specimens:new Map([['secret',{id:1}],['other',{id:1}]])};
 const link=L.encode({...plan('secret','other'),mode:'st',record:[1,2,3],versions:[plan(7)]},s);
 assert.equal(link,'#deck=1.st.laboratorio.1.1');
 assert.equal(L.resolve(L.parse(link),s)[0].want,2);
 assert.equal(L.encode({...plan('absent'),mode:'st'},s),null);
 for(const code of ['st.laboratorio.56','eq.flores.1.1','eq.pantanal.1','eq.laboratorio.70','eq.flores.01','eq.flores.1%20','eq.flores.7&next=','eq.flores'+'.56'.repeat(21)])
  assert.equal(L.parse('#deck=1.'+code),null);
 assert.deepEqual(L.parse('#deck=1.eq.flores.56.56').cards,[56,56]);
});
