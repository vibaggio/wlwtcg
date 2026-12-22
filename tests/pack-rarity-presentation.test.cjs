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
 const v=ctx.PackCardIdentity({card:{alt_art:true,conservation_status:'CR'},lang:'pt',showRarity:true});
 assert.equal(v.children[0],null);
 assert.equal(v.children[1].children[0],'Arte alternativa');
 assert.equal(ctx.PackCardIdentity({card:{},lang:'pt',showRarity:true}),null);
});
test('only the text-only specimen list needs a rarity label; cards keep frame and alternate art',()=>{
 const Frame=()=>null;
 ctx.WildLensCards={PackLabel:Frame};
 try{
  for(const lang of ['pt','en'])for(const tier of ['comum','incomum','rara','lendaria','lendaria_reversa']){
   const card={rarity_tier:tier,alt_art:true};
   const face=ctx.PackCardIdentity({card,lang});
   assert.equal(face.children[0],null);
   assert.equal(face.children[1].children[0],lang==='en'?'Alternate art':'Arte alternativa');
   assert.equal(face.children[2].type,Frame);
   assert.equal(face.children[2].props.card,card);
   const list=ctx.PackCardIdentity({card,lang,showRarity:true});
   assert.equal(list.children[0].props['data-rarity'],tier);
   assert.equal(list.children[0].children[1].children[0],(lang==='en'?'Card rarity: ':'Raridade da carta: ')+ctx.packRarityPresentation(card,lang).label);
  }
 }finally{delete ctx.WildLensCards}
 assert.equal(ctx.PackCardIdentity({card:{rarity_tier:'rara'},lang:'pt'}),null);
});
test('individual reveals and the summary share the card caption without a rarity strip',()=>{
 const stage=slice('function PackStage(','function packRewardStats(');
 assert.match(stage,/h\("div",\{key:"face:"\+card\.card_id,className:"wl-single"/);
 assert.match(stage,/h\(PackCardIdentity,\{key:"identity:"\+card\.card_id,card,lang\}\)/);
 assert.match(stage,/h\(DiscoveryFieldNote,\{key:"note:"\+card\.card_id,card,lang\}\)/);
 assert.doesNotMatch(stage,/key:card\.card_id/);
 assert.match(app,/React.createElement\(PackCardIdentity,\{card:c,lang\}\)/);
 assert.match(slice('function PackAdditionalGuide(','function PackReveal('),/PackCardIdentity,\{card:c,lang,showRarity:true\}/);
 assert.doesNotMatch(app,/pack-rarity-celebrate|wl-rarity-emphasis/);
 new vm.Script(app);
});
