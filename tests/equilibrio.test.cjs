const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..','equilibrio',file),'utf8');
const context=vm.createContext({structuredClone});
const run=source=>vm.runInContext(source,context);
for(const source of ['cartas.js','motor.js'])run(read(source));
const json=source=>JSON.parse(JSON.stringify(run(source)));

test('Equilíbrio tem cartas locais, eventos exclusivos do sistema e mesa isolada',()=>{
 assert.deepEqual(json('[Object.keys(book.dict).length,definitions.length,new Set(definitions.map(x=>x.key)).size]'),[87,16,16]);
 assert.equal(run('Object.values(book.dict).every(c=>c.key==="carta-"+c.id && [1,2,3].includes(price(c.id)))'),true);
 for(const file of ['cartas.js','motor.js','mesa.js','index.html']){
  assert.doesNotMatch(read(file),/\bfetch\s*\(|localStorage|supabase|XMLHttpRequest|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/i);
 }
 assert.match(read('index.html'),/default-src 'none'/);
 assert.match(read('../emae/equilibrio.js'),/sandbox:'allow-scripts allow-downloads'/);
});
for(const area of json('Object.keys(book.sets)')){
 test('Baralhos, energia e repetição fiel em '+area,()=>{
  const data=json(`(()=>{
   const area='${area}',all=tableLists(area,true,true),sample=all.Rede;
   const config={area,seed:40,decks:[sample,all.Arrancada],energy:true,rehab:true};
   for(const deck of Object.values(all))start({...config,decks:[sample,deck]});
   const invalid=[sample.slice(0,15),poolFor(area,true,true).slice(0,21),sample.concat(sample[0])];
   const rejected=invalid.filter(deck=>{try{start({...config,decks:[sample,deck]});return false}catch{return true}});
   const g=start(config);
   const games=['duelo','cooperacao'].map(mode=>{
    const log=match({...config,mode},['previsor','controle'],[12,15],true);
    return [log.version,log.result,replay(log).result,log.players.every(p=>p.energy>=0&&p.energy<=3)];
   });
   return [rejected.length,g.players[0].energy,g.players[0].hand.length,new Set(g.calendar).size,games];
  })()`);
  assert.deepEqual(data.slice(0,4),[3,3,5,6]);
  for(const [version,result,replayed,ok] of data[4]){
   assert.equal(version,'0.9.1');assert.deepEqual(result,replayed);assert.ok(ok);
  }
 });
}
