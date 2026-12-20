// Execute node scripts/atlas/encounters.cjs [--check] após gerar ou conferir a v3.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const hash=(x,fmt='hex')=>crypto.createHash('sha256').update(x).digest(fmt);
function transform(game,hash){
 let doc=game.document;
 function replace(a,b){
  if(doc.split(a).length!==2)throw Error('Incompatible game source: '+a);
  doc=doc.replace(a,()=>b);
 }
 replace('<meta name="wl-wallet"', '<meta name="wl-ecology" content="__WL_ECO__">\n<meta name="wl-wallet"');
 replace("function optionsAt(bio,zone,period,wet,prev,resources={},trail=defaultTrails[bio],tune='final'){",`// Os dados vêm do status autenticado. Sem rede no documento isolado.
const fieldFactors=(()=>{
 try {
  const raw=document.querySelector('meta[name="wl-ecology"]').content;
  return JSON.parse(decodeURIComponent(raw))||{};
 } catch {return {}}
})();
function fieldFactor(biome,id){
 const v=fieldFactors[biome]?.[id];
 return Number.isFinite(v)&&v>=.875&&v<=1.22?v:1
}
function optionsAt(bio,zone,period,wet,prev,resources={},trail=defaultTrails[bio],tune='final'){`);
 replace('   weight*=sp.hour[period];',`   if(tune==='final')weight*=fieldFactor(biomes[bio],sp.key);
   weight*=sp.hour[period];`);
 replace('  const pool=optionsAt(bio,zone,period,wet,null,resources,trail);',
         "  const pool=optionsAt(bio,zone,period,wet,null,resources,trail,trip?'guided':'final');");
 const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const old=scripts(game.document),updated=scripts(doc);
 if(updated.length!==old.length||updated.filter((s,i)=>s!==old[i]).length!==2)throw Error('Script count');
 updated.forEach((s,i)=>{
   if(s===old[i])return;
   replace("'sha256-"+hash(old[i],'base64')+"'","'sha256-"+hash(s,'base64')+"'");
 });
 return JSON.stringify({version:4,document:doc})+'\n';
}
const base=read('trilhas/campo-v3.json');
if(hash(base)!=='be4277975ff0b8e2990c7b35e4bf03789ce74985702bc8ab9314ab9305f7c57e')throw Error('Revisar nova base');
const doc=transform(JSON.parse(base),hash);
const launch=read('trilhas/play.js').replace(/const digest = '[a-f0-9]{64}'/,"const digest = '"+hash(doc)+"'");
if(!launch.includes('campo-v4.json')||!launch.includes(hash(doc)))throw Error('Revisar lançador');
for(const [p,value] of [['trilhas/campo-v4.json',doc],['trilhas/play.js',launch]]){
 if(process.argv.includes('--check')){
   if(read(p)!==value)throw Error('Regenerar '+p);
 }else fs.writeFileSync(path.join(root,p),value);
}
