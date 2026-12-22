// Run from the site root. No session, network, purchases or database required.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(p,'utf8');
const art=Function(read('field-sprites.js')+';return FieldSprites')();
const outfits=['comum','regata','colete','jaleco','moletom','xadrez','pala','safari','anorak','poncho'];
const gear=['none','camera','prancheta','lanterna','cantil','rede','binoculo','bussola','lupa'];
const hats=['none','bone','capacete','gorro','palha','bandana','cangaceiro','touca','viseira','chapeu'];
const glasses=['none','sol','protecao','oculos','ambar'];
const poses=['close','lean','wide'];
const colors=Object.keys(art.hairColors);
assert.deepEqual([art.styles.length,colors.length,art.skinTones.length],[12,12,8]);
for(const [body,hair,hairstyle,stance,stud] of [['masc','cafe','topete','wide','none'],['fem','cobre','tranca_lateral','close','gold'],['nb','ameixa','cachos_laterais','lean','aqua']]){
 const legacy={body,hairstyle:'original',hair:'natural'};
 const full=art.appearance(legacy);
 assert.deepEqual(full,{shape:'a',stance,stud,hair,hairstyle,skin:3,brows:body==='masc'?'bold':body==='fem'?'arch':'line',lashes:body==='fem',cuffs:body==='nb'});
 assert.deepEqual(art.person(legacy),art.person(full));
 assert.equal(art.appearance({body,hairstyle:'coques'}).stud,'none');
}
for(const hairstyle of art.styles)for(const hair of colors)for(let skin=1;skin<=8;skin++){
 const v={hairstyle,hair,skin,shape:'d',stance:'lean',stud:'aqua',lashes:true,cuffs:false,brows:'arch'};
 assert.deepEqual(art.appearance(v),v);
}
let count=0;
for(const shape of 'abcde')for(const outfit of outfits)for(const stance of poses)for(const mao of gear){
 const i=count++, cfg={shape,outfit,stance,mao,cabeca:hats[i%10],olhos:glasses[i%5],
  hairstyle:art.styles[i%art.styles.length],hair:colors[i%12],skin:1+i%8,cuffs:!!(i%2)};
 const grid=art.person(cfg);
 assert.ok(grid.length===54&&grid.every(r=>r.length===48));
 assert.ok(grid[52].some(Boolean)&&!grid[53].some(Boolean),'ground line');
 const naked=art.person({...cfg,mao:'none'});
 assert.deepEqual(grid.slice(0,19),naked.slice(0,19),'tools must not touch the crown');
 assert.deepEqual(grid.slice(46),naked.slice(46),'tools must not move the boots');
 if(mao!=='none')assert.notDeepEqual(grid,naked,mao);
 const {frames,palette}=art.trailFrames(cfg);
 assert.ok(palette[0]===null&&palette.length<=256&&palette.slice(1).every(c=>/^#[a-f0-9]{6}$/i.test(c)));
 assert.equal(frames.length,3);
 for(const map of frames)assert.ok(map.length===27&&map.every(r=>r.length===24&&r.every(k=>Number.isInteger(k)&&k>=0&&k<palette.length)));
}
const payload=read('trilhas/campo-v6.json'),doc=JSON.parse(payload).document;
const hash=(data,encoding)=>crypto.createHash('sha256').update(data).digest(encoding);
assert.ok(read('trilhas/play.js').includes(hash(payload,'hex')));
assert.equal(doc.split('__WL_LOOK__').length,2);
for(const [,script] of doc.matchAll(/<script>([\s\S]*?)<\/script>/g))assert.ok(doc.slice(0,5000).includes('sha256-'+hash(script,'base64')));
console.log('PASS',count,'outfit, stance and tool combinations including miniatures, 1152 hair and skin selections, classic conversions and Trilhas integrity.');
