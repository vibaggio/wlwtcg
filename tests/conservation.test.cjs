'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
test('Jaguarundi • separar a avaliação global da brasileira e preservar o exemplar',()=>{
 const ctx={React:{createElement(){}}};
 vm.runInNewContext(read('emae/enciclopedia-ra04.js'),ctx);
 const row=Object.freeze({...JSON.parse(read('data/habitat-catalog-pilot.json')).species.find(s=>s.scientific_name==='Herpailurus yagouaroundi'),conservation_status:'LC'});
 const assess=ctx.EmaeEnciclopedia.assessments;
 for(const en of [false,true]){
  const a=assess(row,en);
  assert.match(a[0][0],/IUCN 2026/);assert.match(a[0][1],/^NT /);
  assert.match(a[1][0],/MMA 2026/);assert.match(a[1][1],/^VU /);
  assert.match(a[1][1],en?/Vulnerable/:/Vulnerável/);
  assert.equal(assess({...row,species_id:'other'},en),null);
  assert.equal(assess({...row,scientific_name:'Panthera onca'},en),null);
 }
 assert.equal(row.conservation_status,'LC');
 const info=vm.runInNewContext(read('equilibrio/fauna.js')+';EmaeFaunaEQ[27]');
 assert.equal(info.status,'NT');assert.match(info.statusLabel,/VU .*MMA/);
});
