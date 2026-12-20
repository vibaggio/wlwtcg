// Regenerate the versioned game without changing the assets of old launchers.
// node scripts/atlas/build.cjs [--check]
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'), mode=process.argv.includes('--check');
const file=p=>path.join(root,p);
const read=p=>fs.readFileSync(file(p),'utf8');
const part=p=>read('scripts/atlas/'+p).trim();
const hash=(s,encoding='hex')=>crypto.createHash('sha256').update(s).digest(encoding);
const old=read('trilhas/campo-v2.json');
assert.equal(hash(old),'800a9ee43bf145eba14076786da27ae07d01f5ae4bf7d7466b116dc2e8eeacbf');
const game=JSON.parse(old), geometry=JSON.parse(part('geometry.json'));
assert.equal(geometry.regions.length,6);
assert.equal(geometry.names.length,geometry.regions.length);
let doc=game.document;
function change(from,to){
  assert.equal(doc.split(from).length,2,'Expected one occurrence of '+from.slice(0,75));
  doc=doc.replace(from,()=>to);
}
function between(a,b,s){
  const start=doc.indexOf(a),end=doc.indexOf(b,start);
  assert(start>=0 && end>start,a);
  change(doc.slice(start,end),s+'\n');
}
between('  <div id="bioBox">','  <div class="gearBox">',`  <div id="bioBox">
    <button id="allTrails" type="button" aria-haspopup="dialog">
      <svg class="tl-mini" viewBox="-2720 -1420 5440 2870" aria-hidden="true"></svg>
      <span class="tl-word"><span>Base de campo</span><b>Mapa de trilhas</b><small id="trilhaAtual"></small></span>
      <span class="tl-arrow" aria-hidden="true">›</span>
    </button>
  </div>`);
const atlas=part('selector.js')
  .replace('__GEOMETRY__',()=>JSON.stringify(geometry))
  .replace('__TEMPLATE__',()=>JSON.stringify(part('selector.html')))
  .replace('__PAINT__',()=>part('panorama.js'));
assert(!/<\/script/i.test(atlas));
change('</style>',part('selector.css')+'\n</style>');
between(" put('biomes',biomes.map("," const escolha=(id,icone,titulo,objetivo)=>"," mapaTrilhas.mount();");
change(" [...$('biomes').children].forEach((b,i)=>b.setAttribute('aria-pressed',bio===i));"," mapaTrilhas.refresh();");
between('function chooseTrail(){','function traits(){',atlas+'\nfunction chooseTrail(){mapaTrilhas.open()}');
change("  function mostrar(){\n    if(mode!=='camp')return;\n    let indice=nomes.indexOf(trail),",
       "  function mostrar(inicial=trail){\n    if(mode!=='camp')return;\n    let indice=nomes.indexOf(typeof inicial==='string'&&nomes.includes(inicial)?inicial:trail),");
change("modal.oncancel=e=>{","modal.oncancel=e=>{\n if(mapaTrilhas.cancel(e))return;");
change("function trocarCenario(bioma,epoca,trilha,hora,clima,voltar){","function trocarCenario(bioma,epoca,trilha,hora,clima,voltar,pronto){");
change("    world=mapa;camp();\n  };\n  if(trilha===trail","    world=mapa;camp();pronto?.();\n  };\n  if(trilha===trail");
change("'<div class=\"boletim\"><b>'+trailNames[trail]+'</b><small>'+dia+'</small>'+",
       "'<div class=\"boletim\"><b>'+trailNames[trail]+'</b><small>'+dia+'</small><button type=\"button\" id=\"mapaMochila\" aria-haspopup=\"dialog\">Trocar trilha no mapa</button>'+");
change("    $('tenda').checked=tenda;$('variar').checked=variar;",`    $('tenda').checked=tenda;$('variar').checked=variar;
    btn('mapaMochila',()=>{
      const t=$('tenda').checked,v=$('variar').checked;
      mapaTrilhas.open(()=>{exibir(t,v);$('mapaMochila').focus({preventScroll:true})});
    });`);
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const before=scripts(game.document),after=scripts(doc);
assert.equal(before.length,after.length);
assert.equal(after.filter((s,i)=>before[i]!==s).length,1);
for(const [i,s] of after.entries()){
  if(s===before[i])continue;
  new vm.Script(s);
  change("'sha256-"+hash(before[i],'base64')+"'","'sha256-"+hash(s,'base64')+"'");
}
const next=JSON.stringify({version:3,document:doc})+'\n';
const play=read('trilhas/play.js');
const launcher=play.replace(/const digest = '[a-f0-9]{64}'/,"const digest = '"+hash(next)+"'");
assert(launcher.includes(hash(next)) && launcher.includes('campo-v3.json') && launcher.includes('payload.version !== 3'));
for(const [p,data] of [['trilhas/campo-v3.json',next],['trilhas/play.js',launcher]]){
  if(mode)assert.ok(read(p)===data,'Regenerate '+p);
  else fs.writeFileSync(file(p),data);
}
console.log('Trilhas v3',Buffer.byteLength(next),'bytes',hash(next));
