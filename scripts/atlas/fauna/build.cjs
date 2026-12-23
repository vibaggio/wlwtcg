'use strict';
// Reproduz v7 a partir da v6 preservada. Rode com --check para não gravar.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const hash=(s,fmt='base64')=>crypto.createHash('sha256').update(s).digest(fmt);
const base=read('trilhas/campo-v6.json');
if(hash(base,'hex')!=='2b0b5445c5f182c465ebfe9bc4764b7039ef3824f14342a2b7e2e056c67bb6b6')throw Error('Rever a base v6');
const data=JSON.parse(base);
let doc=data.document;
function edit(a,b){
 if(doc.split(a).length!==2)throw Error('Trecho inesperado em v6: '+a);
 doc=doc.replace(a,()=>b);
}
const src=read('scripts/atlas/fauna/cenas.js');
if(/<\/script/i.test(src))throw Error('Fechamento de script na cena');
edit('function behavior(a,age){',`function behavior(a,age){
 const gesto=WLCenasFauna.plan(a.sp.id,age,false,a.trilhaGesto);
 if(gesto)return gesto.action;`);
edit('const guidedEma=sp.id===',`animal.trilhaGesto=trail;
 const guidedEma=sp.id===`);
edit('const action=ema?.action??nectar',`const gesture=WLCenasFauna.plan(sp.id,age,!!motionPreference?.matches,trail);
 const action=gesture?.action??ema?.action??nectar`);
edit('}else if(toco)y=tocoFrame',`}else if(gesture){
  y=WLCenasFauna.draw(ctx,x,gesture,q.flip,q.zone,q.medirBando);
 }else if(toco)y=tocoFrame`);
edit("if(toco&&t>=q.errorUntil){",`if(gesture?.cue&&t>=q.errorUntil&&q.quality&&LIMIT-elapsedTime()>3)signal='Em foco. '+gesture.cue;
 if(toco&&t>=q.errorUntil){`);
edit('if(focus.animal.band||focus.animal.margem)focus.medirBando=',"if(focus.animal.band||focus.animal.margem||WLCenasFauna.has(focus.sp.id))focus.medirBando=");
edit("if(sp.id===OTTER||sp.id===TOCO||focus.emaPlan)$('action')","if(sp.id===OTTER||sp.id===TOCO||focus.emaPlan||WLCenasFauna.has(sp.id))$('action')");
edit("const acoes = new Set([","const acoes = new Set([\n    ...WLCenasFauna.actions,");

// As duas acompanhantes emergem em tempos diferentes. Aos 4 s o grupo
// está pronto como antes. A vocalização e a janela do roteiro não mudam.
edit("function swim(u,v,scale,phase,lead=false){","function swim(u,v,scale,phase,lead=false,sink=0){");
edit("drawAnimal(ctx,OTTER,u,y,scale,t+phase,flip);","drawAnimal(ctx,OTTER,u,y+round(sink),scale,t+phase,flip);");
edit(`  const shift=250*(1-arrival);
  swim(x-side*(37+shift),86,.68,1);
  swim(x+side*(30+10*m.lift-shift),91,.57,2)`,`  const f=clamp((age-3.25)/.75,0,1),second=f*f*(3-2*f);
  const ripple=round(2*Math.sin(t*2.2));
  swim(x-side*(37+42*(1-arrival)+ripple),86,.68,1,false,13*(1-arrival));
  if(f>0)swim(x+side*(30+10*m.lift-32*(1-second)+ripple),91,.57,2,false,12*(1-second))`);

const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const before=scripts(data.document),after=scripts(doc);
if(before.length!==after.length)throw Error('Número inesperado de scripts');
after.forEach((m,i)=>{if(before[i]!==m)edit(hash(before[i]),hash(m))});
edit("script-src 'sha256-", "script-src 'sha256-"+hash(src)+"' 'sha256-");
edit("<script>'use strict';\n// Os roteiros fixos", "<script>"+src+"</script>\n<script>'use strict';\n// Os roteiros fixos");
const output=JSON.stringify({version:7,document:doc})+'\n';
const target='trilhas/campo-v7.json',digest=hash(output,'hex');
if(process.argv.includes('--check')){
 if(read(target)!==output||!read('trilhas/play.js').includes(digest))throw Error('Regenerar a v7 e conferir o lançador');
}else{
 fs.writeFileSync(path.join(root,target),output);
}
console.log('Trilhas v7',Buffer.byteLength(output),'bytes',digest);
