const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(require.resolve('../app.min.js'),'utf8');
const start=src.indexOf('const norm=value=>String(value||"").normalize("NFD")',src.indexOf('function QuizTab('));
const end=src.indexOf('async function delivered(',start);
assert.ok(start>=0 && end>start);
const show=vm.runInNewContext(src.slice(start,end)+';showSpecies');
const q=(species,...options)=>({species,options:options.map(option_text=>({option_text}))});
test('Quiz oculta a pista da espécie com nome popular ou científico entre parênteses',()=>{
 for(const item of [q('Onça-pintada','Puma','Onca pintada (Panthera onca)'),q('Onça-pintada (Panthera onca)','Panthera onca','Jaguatirica'),q('Panthera onca','ONÇA-PINTADA (Panthera onca)'),q('Quati','QUATI')]){
   assert.equal(show(item,null),false);
   assert.equal(show(item,{unknown:true}),false);
   assert.equal(show(item,{unknown:false}),true);
 }
});
test('Quiz mantém o contexto se a pergunta é sobre habitat e não inventa espécie',()=>{
 assert.equal(show(q('Onça-pintada','Mata Atlântica','Pampa'),null),true);
 assert.equal(show(q('','Cerrado'),{unknown:false}),false);
});
