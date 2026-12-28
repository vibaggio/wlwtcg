const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx=vm.createContext({structuredClone,assert});
const run=s=>vm.runInContext(s,ctx);
for(const file of ['cartas','motor'])run(fs.readFileSync(path.join(__dirname,'..','equilibrio',file+'.js'),'utf8'));

test('15 ajustes regionais, mais 19 espécies em dois modelos mistos',()=>run(`(()=>{
 const before=new Set(),after=new Set();
 for(const [area,n] of Object.entries({pantanal:5,cerrado:7,flores:3,laboratorio:0})){
  const key=area==='cerrado'?area:'pantanal'
  const old={...rehabLists[key],Posto:station[key],...decksFor(area)},all=tableLists(area,true,true)
  assert.equal(Object.keys(old).filter(k=>String(old[k])!==String(all[k])).length,n)
  assert.equal(Object.keys(all).length,Object.keys(old).length+(area==='laboratorio'?2:0))
  for(const deck of Object.values(old))for(const id of deck)if(id<=55)before.add(id)
  for(const deck of Object.values(all)){
   start({area,seed:1,energy:true,rehab:true,decks:[deck,deck]})
   for(const id of deck)if(id<=55)after.add(id)
  }
 }
 const {Rastros,Abrigos}=tableLists('laboratorio',true,true)
 const added=[...after].filter(id=>!before.has(id))
 assert.equal(added.length,19)
 assert.ok(added.every(id=>Rastros.includes(id)||Abrigos.includes(id)))
 assert.equal(after.size,55)
})()`));

test('Preá lê o rival, Rato-do-mato exige Água na Estiagem e Zorrilho exige exatamente 1',()=>run(`(()=>{
 const count=(id,first,other,k=0,pos=1)=>skill(book.dict[id],{first:book.dict[first],otherFirst:book.dict[other],k,pos}).add.join('')
 assert.equal(count(40,62,78),'0100')
 assert.equal(count(40,78,62),'0000')
 assert.equal(count(40,62,78,0,0),'0000')
 assert.equal(count(48,62,62),'0100')
 assert.equal(count(48,62,62,1),'0000')
 assert.equal(count(48,78,62),'0000')
 assert.equal(count(55,78,62),'0010')
 assert.equal(count(55,6,62),'0000')
})()`));

test('Catita como reforço escolhe bônus e contribuição de forma independente',()=>run(`(()=>{
 const {Rede}=tableLists('laboratorio',true,true)
 const g=start({area:'laboratorio',seed:1,decks:[Rede,Rede],energy:true,rehab:true})
 g.phase='close';g.first=[{id:6},{id:6}]
 const p=g.players[0];p.hand=[62,9]
 const move={id:62,plus:[{id:9,axis:3,choice:2}]}
 validateMove(g,0,move,book)
 const pair=[book.dict[6],book.dict[62]]
 const result=prepare(p,pair,pair,1,book,profile04,'livre','vivo','integral',supports(g.first[0],move))
 assert.equal(result.extra[2],1)
 assert.equal(result.base[3],1)
 move.plus[0].choice=0
 assert.throws(()=>validateMove(g,0,move,book),/Escolha inválida/)
})()`));

test('a probabilidade de abertura conta a Lagoa uma única vez',()=>{
 const data=run('EmaeDadosEQ'),D=require('../emae/decks.js')(data);
 const {openingCoverage}=require('../emae/conexoes.js')(data,D);
 assert.ok(Math.abs(openingCoverage([62,14,14,14,14,14])-5/6)<1e-12);
 assert.equal(openingCoverage([6,9,14,40,55]),0);
 assert.equal(openingCoverage([6,9,14,40,62]),1);
});

test('partida 0.9 mantém o resultado anterior mesmo com novas condições',()=>{
 const result=run(`replay({"version":"0.9","config":{"area":"laboratorio","decks":[[18,40,45,46,47,48,49,51,54,33,58,62,64,68,78,79],[13,19,21,22,25,32,33,35,37,42,50,55,62,64,65,78]],"seed":42,"energy":true,"rehab":true},"turns":[[{"swap":[]},{"swap":[]}],[{"id":33},{"id":35}],[{"id":64,"reserve":true},{"id":78,"reserve":true}],[{"id":54,"field":2},{"id":22}],[{"id":51},{"id":37,"field":2}],[{"id":40},{"id":21}],[{"id":47,"plus":[{"id":78,"axis":2}]},{"id":55}],[null,{"id":50,"axis":2}]]}).result`);
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{seals:[5,6],progress:[17,18],managed:[5,2],winner:1,rounds:6});
});
