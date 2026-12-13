const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','field-notebook.js'),'utf8');
const ctx={React:{createElement:()=>null,createContext:()=>({})}};
vm.runInNewContext(source,ctx);
const {fieldDeckProfile:profile,fieldDeckMatches:matches,fieldDeckSupportSites:support}=ctx;
const copy=x=>JSON.parse(JSON.stringify(x));
const card=(id,species,habitats,ability='none',extra={})=>({card_id:id,species_id:species,habitats,ability,...extra});
const otter=card('a1','a',['Rio','Lagoa'],'search'),capy=card('b1','b',['Lagoa','Campo inundável'],'lagoon'),coati=card('c1','c',['Mata ciliar','Campo inundável'],'forest');
test('empty selection and a complete complementary deck reflect official rules',()=>{
 assert.deepEqual(copy(profile([])),{sites:['Rio','Lagoa','Campo inundável','Mata ciliar'].map(site=>({site,count:0,support:0})),covered:0,simultaneous:0,support:0});
 const p=copy(profile([otter,capy,coati]));
 assert.equal(p.covered,4);assert.equal(p.simultaneous,3);assert.equal(p.support,3);
 assert.deepEqual(p.sites,[{site:'Rio',count:1,support:1},{site:'Lagoa',count:2,support:2},{site:'Campo inundável',count:2,support:0},{site:'Mata ciliar',count:1,support:1}]);
});
test('distinct site assignment is not the same as total habitat coverage',()=>{
 const a=card('x','x',['Rio']),b=card('y','y',['Rio']),c=card('z','z',['Lagoa','Mata ciliar','Campo inundável']);
 const p=profile([a,b,c]);assert.equal(p.covered,4);assert.equal(p.simultaneous,2);
 assert.equal(profile([a,card('d','d',['Rio','Lagoa']),card('e','e',['Lagoa','Mata ciliar'])]).simultaneous,3);
});
test('support is counted only at the habitat where the existing rule works',()=>{
 for(const [ability,expected] of [['none',[]],['search',['Rio','Lagoa','Campo inundável','Mata ciliar']],['lagoon',['Lagoa']],['flood',['Campo inundável']],['forest',['Mata ciliar']]]){
  assert.deepEqual(copy(support(card('x','x',['Rio','Lagoa','Campo inundável','Mata ciliar'],ability))),expected);
 }
 assert.equal(profile([card('x','x',['Rio'],'lagoon')]).support,0);
});
test('exact copies and rarity do not alter strategic evaluation',()=>{
 const alt={...capy,card_id:'b2',alt_art:true,rarity_tier:'lendaria',float_score:.99};
 assert.deepEqual(copy(profile([otter,capy])),copy(profile([otter,alt])));
 assert.equal(profile([capy,alt]),null);assert.equal(profile([capy,{...otter,card_id:capy.card_id}]),null);
});
test('unknown or malformed data never becomes an invented habitat or ability',()=>{
 for(const bad of [null,{...capy,ability:'constructor'},{...capy,ability:null},{...capy,ability:['lagoon']},{...capy,habitats:['Pantanal']},{...capy,habitats:[]},{...capy,habitats:['Rio','Rio']},{...capy,species_id:null}]){
  assert.equal(profile([bad]),null);assert.equal(matches(bad,'missing',[],profile([])),false);
 }
 assert.equal(profile([otter,capy,coati,card('d','d',['Rio'])]),null);
});
test('habitat filters are advisory, combine with current selection, and never propose a duplicate species',()=>{
 const selected=[capy],p=profile(selected),alt={...capy,card_id:'b2',habitats:['Rio']};
 assert.equal(matches(otter,'Rio',selected,p),true);assert.equal(matches(capy,'Rio',selected,p),false);
 assert.equal(matches(otter,'missing',selected,p),true);assert.equal(matches(coati,'missing',selected,p),true);
 assert.equal(matches(alt,'missing',selected,p),false);assert.equal(matches(alt,'all',selected,p),true);
 assert.equal(matches(otter,'missing',[otter,capy,coati],profile([otter,capy,coati])),false);
 assert.equal(matches(otter,'missing',selected,null),false);
 assert.equal(matches(otter,'missing',[],profile([])),true);
});
test('guide uses existing selection and preserves authoritative RPC payloads',()=>{
 assert.match(source,/h\(FieldDeckGuide, \{selected, profile:deckProfile, lang, onInspect:card => inspect\(card,'collection'\)\}\)/);
 assert.match(source,/send\('create', \{p_cards: ids\}\)/);assert.match(source,/send\('join', \{p_cards: ids, p_code: invite\}\)/);
 const guide=source.slice(source.indexOf('// Advisory deck preparation'),source.indexOf('function FieldCard('));
 assert.doesNotMatch(guide,/\.rpc\(|localStorage|\.insert\(|\.update\(/);
});

test('selected specimen serial uses the accessible muted token in light and dark themes',()=>{
 const css=fs.readFileSync(path.join(__dirname,'..','field-notebook.css'),'utf8');
 assert.match(css,/\.field-deck-serial\s*\{\s*color:\s*var\(--muted\);/);
 const styles=fs.readFileSync(path.join(__dirname,'..','styles.css'),'utf8');
 assert.match(styles,/:root\[data-theme=dark\][^{]*\{[^}]*--muted:\s*#b4c8bd/i);
});
