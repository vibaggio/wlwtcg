const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.min.js'),'utf8');
const shop=fs.readFileSync(path.join(__dirname,'..','shop-and-album.js'),'utf8');
const start=app.indexOf('function packRewardStats('),end=app.indexOf('function PackReveal(',start);
assert.ok(start>=0&&end>start);
const ctx={React:{createElement:(type,props,...children)=>({type,props,children}),Fragment:'fragment'}};
vm.runInNewContext(app.slice(start,end),ctx);
const stats=(cards,summary)=>JSON.parse(JSON.stringify(ctx.packRewardStats(cards,summary)));
const cards=[{card_id:'a',species_id:'sp1'},{card_id:'b',species_id:'sp1',alt_art:true},{card_id:'c',species_id:'sp2'},{card_id:'d',species_id:'sp3'}];
test('mixed rewards distinguish exact discovery IDs, not species-wide novelty or alternate art',()=>{
 assert.deepEqual(stats(cards,{discoveries:['a','c'],discoveriesKnown:true}),{known:true,states:['new','additional','new','additional'],newSpecies:2,newCards:2,additional:2});
});
test('unique species counted once even if multiple first-record IDs are returned',()=>{
 assert.deepEqual(stats(cards,{discoveries:['a','a','b','unrelated']}),{known:true,states:['new','new','additional','additional'],newSpecies:1,newCards:2,additional:2});
});
test('successful empty discovery response means additional specimens; failure means unknown',()=>{
 assert.equal(stats(cards,{discoveries:[]}).additional,4);
 for(const summary of [{discoveries:[],discoveriesKnown:false},{discoveries:null},null]){
 const s=stats(cards,summary);assert.equal(s.known,false);assert.equal(s.additional,0);assert.ok(s.states.every(x=>x==='unknown'));
 }
 assert.equal(ctx.PackRewardLabel({state:'unknown',lang:'pt'}),null);
});
test('zero cards, all new and neutral bilingual labels',()=>{
 assert.deepEqual(stats([],{discoveries:[]}),{known:true,states:[],newSpecies:0,newCards:0,additional:0});
 assert.equal(stats(cards,{discoveries:cards.map(c=>c.card_id)}).additional,0);
 assert.equal(ctx.PackRewardLabel({state:'additional',lang:'pt'}).children[0],'Exemplar adicional');
 assert.equal(ctx.PackRewardLabel({state:'additional',lang:'en'}).children[0],'Additional specimen');
});
test('both existing reward paths preserve confirmation status and the first-pack flow',()=>{
 assert.match(app,/discoveriesKnown=false/);assert.match(app,/discoveries=result\.data;discoveriesKnown=true/);
 assert.match(app,/setPackSummary\(\{names,alts,biome,count,discoveries,discoveriesKnown,/);
 assert.match(shop,/summary:\{discoveries,discoveriesKnown,/);assert.match(shop,/discoveries=discoveriesKnown\?found:\[\]/);
 assert.match(app,/allRevealed&&React.createElement\(React.Fragment,null,React.createElement\(FirstPackNext/);
 new vm.Script(app);new vm.Script(shop);
});
