'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const data=JSON.parse(read('data/field-notebook-ecology-profiles.json'));
const habitat=JSON.parse(read('data/habitat-catalog-pilot.json'));
const snapshot=JSON.parse(read('data/encounter-simulation-snapshot.json'));
const source=read('field-notebook-ecology.js'),notebook=read('field-notebook.js'),html=read('index.html');
const ctx={React:{createElement:(type,props,...children)=>({type,props:props||{},children})}};
vm.createContext(ctx);vm.runInContext(source,ctx);
const profiles=vm.runInContext('fieldNotebookEcologyProfiles',ctx),Note=ctx.FieldEcologyNote,lookup=ctx.fieldNotebookEcologyProfileForCard;
function flatten(node){if(Array.isArray(node))return node.flatMap(flatten);if(node==null||typeof node!=='object')return [];return [node,...(node.children||[]).flatMap(flatten)]}
test('all current Caderno profiles map to unique public catalog species',()=>{
 assert.equal(data.profiles.length,11);assert.equal(profiles.size,11);
 assert.deepEqual(JSON.parse(JSON.stringify([...profiles.values()])),data.profiles);
 const ids=new Set();
 for(const p of data.profiles){
  assert.ok(!ids.has(p.species_id));ids.add(p.species_id);
  const s=habitat.species.find(x=>x.species_id===p.species_id);assert.ok(s,p.common_name);
  assert.equal(s.common_name,p.common_name);
  assert.ok(s.scientific_name===p.scientific_name||s.accepted_scientific_name===p.accepted_scientific_name,p.scientific_name);
  assert.ok(snapshot.species.some(x=>x.species_id===p.species_id),'missing encounter snapshot '+p.scientific_name);
 }
});
test('synthetic database UUIDs resolve only by exact scientific or accepted scientific name',()=>{
 for(const p of data.profiles){
  assert.deepEqual(JSON.parse(JSON.stringify(lookup({species_id:'synthetic-'+p.common_name,scientific_name:p.scientific_name}))),p);
  assert.equal(Note({card:{species_id:'synthetic-'+p.common_name,scientific_name:p.scientific_name},lang:'pt'}).type,'details');
  if(p.accepted_scientific_name)assert.deepEqual(JSON.parse(JSON.stringify(lookup({species_id:'synthetic-another',scientific_name:p.accepted_scientific_name}))),p);
 }
 assert.equal(lookup({species_id:'synthetic',scientific_name:'unknown species'}),null);
 assert.equal(lookup({species_id:'synthetic',common_name:'Capivara'}),null,'never fuzzy-match a popular name');
});
test('the known Tuiuiu seed gap stays explicit and cannot become a playable profile by inference',()=>{
 const pending=data.pending_catalog_species.find(x=>x.scientific_name==='Jabiru mycteria');
 assert.ok(pending);assert.equal(pending.status,'not_in_current_55_species_catalog');
 assert.equal(habitat.species.some(x=>x.scientific_name==='Jabiru mycteria'||x.accepted_scientific_name==='Jabiru mycteria'),false);
 assert.equal(snapshot.species.some(x=>x.scientific_name==='Jabiru mycteria'),false);
 assert.equal(profiles.has(pending.species_id),false);
 assert.ok(pending.role.pt&&pending.observation.pt&&pending.sources.length>=2);
 for(const source of pending.sources)assert.equal(new URL(source.url).protocol,'https:');
 assert.equal(Note({card:{scientific_name:'Jabiru mycteria'},lang:'pt'}),null);
});
test('jaguar profile includes local Taiama sociality without generalizing to every population',()=>{
 const p=data.profiles.find(x=>x.scientific_name==='Panthera onca');
 assert.match(p.observation.pt,/Geralmente solitária/);
 assert.match(p.observation.pt,/Estação Ecológica de Taiamã/);
 assert.ok(p.sources.some(s=>s.url==='https://doi.org/10.1002/ecy.3543'&&/co-travelling/.test(s.supports)));
});
test('Sapajus cay profile does not infer species-level tool use from genus-level reports',()=>{
 const p=data.profiles.find(x=>x.scientific_name==='Sapajus cay');
 assert.match(p.observation.pt,/não documenta uso de ferramentas/);
 assert.ok(p.sources[0].supports.includes('not species-specific evidence'));
});
test('profiles have cited natural-history context, not game effects or encounter controls',()=>{
 for(const p of data.profiles){
  assert.ok(p.role.pt&&p.role.en&&p.observation.pt&&p.observation.en);
  assert.ok(Array.isArray(p.sources)&&p.sources.length);
  for(const s of p.sources){assert.equal(new URL(s.url).protocol,'https:');assert.ok(s.title&&s.supports)}
  for(const key of Object.keys(p))assert.ok(!/ability|points|score|weight|rarity|spawn|encounter_eligible|bonus/i.test(key),key);
 }
 assert.equal(data.purpose.includes('do not establish local occurrence'),true);
});
test('profile component is optional, collapsed by default and provides cited accessible links',()=>{
 const p=data.profiles[0],tree=Note({card:{species_id:p.species_id},lang:'pt'}),nodes=flatten(tree);
 assert.equal(tree.type,'details');assert.equal(tree.props.className,'field-ecology-note');assert.equal(tree.props.open,undefined);
 assert.ok(nodes.some(n=>n.type==='summary'&&n.children.includes('Na natureza')));
 assert.ok(nodes.some(n=>n.type==='strong'&&n.children.includes(p.role.pt)));
 assert.ok(nodes.some(n=>n.type==='p'&&n.children.includes(p.observation.pt)));
 assert.ok(nodes.some(n=>n.type==='a'&&n.props.href===p.sources[0].url&&n.props.rel==='noopener noreferrer'));
 assert.equal(Note({card:{species_id:'not-in-catalog'},lang:'pt'}),null);
 const english=flatten(Note({card:{species_id:p.species_id},lang:'en'}));
 assert.ok(english.some(n=>n.type==='summary'&&n.children.includes('In nature')));
 assert.ok(english.some(n=>n.type==='strong'&&n.children.includes(p.role.en)));
});
test('natural history stays in the species guide without the discontinued game',()=>{
 assert.match(read('app.min.js'),/EmaeEnciclopedia\.Detail/);
 assert.match(read('emae/enciclopedia-ra04.js'),/fieldNotebookEcologyProfileForCard\(row\)/);
 assert.doesNotMatch(notebook,/app_field_notebook|app_field_duel/);
 assert.ok(html.includes('field-notebook-ecology.js'));
 assert.doesNotMatch(source,/\.rpc\(|\.insert\(|\.update\(|\.delete\(|localStorage/);
 assert.ok(html.indexOf('field-notebook-ecology.js')<html.indexOf('field-notebook.js'));
 assert.ok(html.includes('field-notebook-ecology-profiles.json')===false);
});

test('a known catalog ID cannot inherit a different species note',()=>{
 const ids=habitat.species.map(row=>row.species_id).sort();
 assert.deepEqual(Array.from(vm.runInContext('fieldEcologyCatalogIds',ctx)).sort(),ids);
 for(const id of ids)for(const p of data.profiles){
  for(const key of ['scientific_name','accepted_scientific_name']){
   const result=lookup({species_id:id,[key]:p.scientific_name});
   assert.equal(result?.species_id,id===p.species_id?id:undefined);
  }
 }
 assert.equal(lookup({species_id:42,scientific_name:data.profiles[0].scientific_name}),null);
});
