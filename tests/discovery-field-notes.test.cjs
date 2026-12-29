const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.min.js'),'utf8');
const start=app.indexOf('function discoveryCardFacts('),end=app.indexOf('function PackReveal(',start);
assert.ok(start>=0&&end>start);
const ctx={React:{createElement:(type,props,...children)=>({type,props,children})},conservLabel:(status,lang)=>lang==='en'?'Least Concern':status,rarityLabel:(tier,en)=>en?'Common':'Comum',window:{}};
vm.runInNewContext(app.slice(start,end),ctx);
const card={card_id:'a',common_name:'Capivara',scientific_name:'Hydrochoerus hydrochaeris',family:'Caviidae',primary_biome:'Pantanal',conservation_status:'Pouco preocupante',rarity_tier:'comum'};
const facts=(c,l)=>JSON.parse(JSON.stringify(ctx.discoveryCardFacts(c,l)));
test('uses official fields and separates game rarity from catalog conservation status',()=>{
 assert.deepEqual(facts(card,'pt'),[['Nome científico','Hydrochoerus hydrochaeris'],['Família','Caviidae'],['Bioma principal','Pantanal'],['Conservação no catálogo','Pouco preocupante'],['Raridade da carta','Comum']]);
 assert.deepEqual(facts(card,'en').slice(-2),[['Catalog conservation status','Least Concern'],['Card rarity','Common']]);
});
test('missing or malformed fields do not fabricate scientific facts or rarity',()=>{
 assert.deepEqual(facts({scientific_name:' ',family:[],primary_biome:null,rarity_tier:'unknown'},'pt'),[]);
});
test('optional native disclosure and encyclopedia only with explicit navigation',()=>{
 const noNav=ctx.DiscoveryFieldNote({card,lang:'pt'});assert.equal(noNav.type,'details');assert.equal(noNav.children[0].type,'summary');assert.equal(noNav.children.at(-1),false);
 let destination;const view=ctx.DiscoveryFieldNote({card,lang:'en',onNavigate:v=>destination=v});const button=view.children.at(-1);assert.equal(button.type,'button');button.props.onClick();assert.equal(destination,'especies');assert.equal(ctx.window.__focusSpecies,card.common_name);
});
test('only confirmed discoveries show notes, including reveal-all summary',()=>{
 assert.match(app,/status==="new"&&h\(DiscoveryFieldNote/);
 assert.match(app,/rewardStats\.known&&rewardStats\.newCards>0&&React\.createElement\("section"/);
 assert.match(app,/rewardStats\.states\[i\]==="new"/);
 new vm.Script(app);
});
