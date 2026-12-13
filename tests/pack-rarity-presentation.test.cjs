const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.min.js'),'utf8');
const slice=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i+1);assert.ok(i>=0&&j>i);return app.slice(i,j)};
const ctx={React:{createElement:(type,props,...children)=>({type,props,children})}};
vm.runInNewContext('const '+slice('RARITY={','const SCRAP=')+'; const rarityOf=tier=>RARITY[tier]||RARITY.comum;'+slice('function packRarityPresentation(','function PackReveal('),ctx);
test('all five official rarity tiers retain official colors and bilingual names',()=>{
 const expected=[['comum','Comum','Common','#9aa0a6'],['incomum','Incomum','Uncommon','#3fb950'],['rara','Rara','Rare','#4493f8'],['lendaria','Lendária','Legendary','#f0b429'],['lendaria_reversa','Lendária reversa','Reverse legendary','#a855f7']];
 for(const [tier,pt,en,color] of expected){assert.equal(ctx.packRarityPresentation({rarity_tier:tier},'pt').label,pt);const v=ctx.packRarityPresentation({rarity_tier:tier},'en');assert.equal(v.label,en);assert.equal(v.color,color)}
});
test('unknown rarity never becomes common; art and conservation never determine rarity',()=>{
 for(const tier of [null,undefined,'epica','constructor','__proto__'])assert.equal(ctx.packRarityPresentation({rarity_tier:tier,alt_art:true,conservation_status:'CR'},'pt'),null);
 const v=ctx.PackRarityLabel({card:{alt_art:true,conservation_status:'CR'},lang:'pt',celebrate:true});assert.equal(v.children[0],null);assert.equal(v.children[1].children[0],'Arte alternativa');
 assert.equal(ctx.PackRarityLabel({card:{},lang:'pt'}),null);
});
test('celebration is only for the three existing higher rarities during individual reveal',()=>{
 for(const tier of ['comum','incomum','rara','lendaria','lendaria_reversa']){
 const card={rarity_tier:tier,alt_art:true},special=['rara','lendaria','lendaria_reversa'].includes(tier);
 assert.equal(ctx.PackRarityLabel({card,lang:'en',celebrate:true}).children[0].props.className.includes('pack-rarity-celebrate'),special);
 assert.equal(ctx.PackRarityLabel({card,lang:'en'}).children[0].props.className.includes('pack-rarity-celebrate'),false);
 }
 assert.match(app,/prefers-reduced-motion:reduce\)\{\.pack-opening \.pack-rarity-celebrate\{animation:none\}/);
 assert.match(app,/wl-rarity-emphasis \.55s ease-out 1/);
});
test('both reveal paths use the same rarity presentation without altering CardFace',()=>{
 const stage=slice('function PackStage(','function packRewardStats(');
 assert.match(stage,/h\("div",\{key:"face:"\+card\.card_id,className:"wl-single"/);
 assert.match(stage,/h\(PackRarityLabel,\{key:"rarity:"\+card\.card_id,card,lang,celebrate:true\}\)/);
 assert.match(stage,/h\(DiscoveryFieldNote,\{key:"note:"\+card\.card_id,card,lang\}\)/);
 assert.doesNotMatch(stage,/key:card\.card_id/);
 assert.match(app,/React.createElement\(PackRarityLabel,\{card:c,lang\}\)/);
 new vm.Script(app);
});
