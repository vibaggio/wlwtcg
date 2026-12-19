const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../field-journal.js'),'utf8');
const {albumSections}=vm.runInNewContext(source.slice(source.indexOf('function albumSections('),source.indexOf('function albumIcon('))+';({albumSections})');
function fixture(){
 const species=[
  {species_id:'a',common_name:'Gato-maracajá',family:'Felidae',biomes:['Mata Atlântica','Pantanal','Pantanal']},
  {species_id:'b',common_name:'Jaguarundi',family:'Felidae',biomes:[],primary_biome:'Mata Atlântica'},
  {species_id:'c',common_name:'Quati',family:'Procyonidae',primary_biome:'Pantanal'}
 ];
 const a={species_id:'a',biome:'Mata Atlântica'};
 return {species:[...species,species[0],{species_id:null}],bySpecies:new Map([['a',[a]],['obsolete',[{}]]]),
   deposits:new Map([['a|Mata Atlântica',a]]),ready:new Set(['a|Mata Atlântica','a|Pantanal','b|Pantanal','c|Pantanal'])};
}
test('Álbum conta cada espécie uma vez e cada espaço no respectivo bioma',()=>{
 const book=fixture(),s=albumSections(book,'biome','',false);
 assert.deepEqual([s.count,s.total,s.readyCount],[1,3,2]);
 assert.deepEqual(Array.from(s.pages,p=>[p.key,p.count,p.total]),[['Mata Atlântica',1,2],['Pantanal',0,2]]);
 assert.equal(s.pages[0].items[0].available,false);
 assert.equal(s.pages[0].items[1].available,false);
 assert.equal(s.pages[1].items[0].available,true);
});
test('Busca sem acentos e filtro da coleção preservam os totais',()=>{
 const book=fixture(),s=albumSections(book,'biome',' MARACAJA ',true);
 assert.equal(s.pages.length,1);
 assert.equal(s.pages[0].key,'Pantanal');
 assert.deepEqual([s.count,s.total,s.readyCount,s.pages[0].items.length,s.pages[0].total],[1,3,2,1,2]);
 assert.equal(albumSections(book,'biome','atlantica',false).pages[0].items.length,2);
 assert.equal(albumSections(book,'biome','ausente',false).pages.length,0);
 assert.equal(book.ready.size,4);
});
test('Família preserva exemplares de dois biomas sem duplicar a espécie',()=>{
 const book=fixture(),second={species_id:'a',biome:'Pantanal'};
 book.bySpecies.get('a').push(second);
 book.deposits.set('a|Pantanal',second);
 const s=albumSections(book,'family','felidae',false);
 assert.equal(s.pages.length,1);
 assert.deepEqual([s.count,s.total,s.readyCount,s.pages[0].count,s.pages[0].total],[1,3,0,1,2]);
 assert.equal(s.pages[0].items[0].deposit.length,2);
 assert.equal(s.pages[0].items[1].available,false);
});
test('Álbum em carregamento, catálogo vazio e visita sem inventário',()=>{
 const book=fixture();
 for(const value of [null,{...book,species:[]}]){
  const s=albumSections(value,'biome','',false);
  assert.deepEqual([s.total,s.count,s.readyCount,s.pages.length],[0,0,0,0]);
 }
 book.ready.clear();
 assert.equal(albumSections(book,'biome','',false).readyCount,0);
});
