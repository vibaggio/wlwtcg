const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const local=f=>path.join(__dirname,'..',f);
const read=f=>fs.readFileSync(local(f),'utf8');
test('O treino antigo não é uma página, importação ou opção de jogo',()=>{
 for(const f of ['pantanal.html','pantanal','field-training.js'])assert.equal(fs.existsSync(local(f)),false);
 for(const f of ['index.html','sw.js','app.min.js','field-notebook.js','card-studio.js','emae/ajuda.js','emae/mobile.js']){
  assert.doesNotMatch(read(f),/pantanal\.html|field-training\.js|app_field_(duel|notebook)|\bFieldNotebook\b|Como jogo o Caderno de Campo/);
 }
 assert.match(read('app.min.js'),/globalThis\.EmaeEquilibrio\.Game/);
 assert.match(read('emae/equilibrio.js'),/equilibrio\/index\.html/);
});
test('Diário de expedições, álbuns, ecologia e Trilhas continuam disponíveis',()=>{
 for(const f of ['field-journal.js','expedition-diary.js','field-notebook-ecology.js','trilhas/play.js']){
  assert.ok(fs.existsSync(local(f)));
  assert.ok(read('index.html').includes(f),f);
 }
});
