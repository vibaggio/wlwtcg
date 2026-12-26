'use strict';
// Reproduz v11 a partir da v6 preservada. Rode com --check para não gravar.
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
 const gesto=WLCenasFauna.plan(a.sp.id,age,false,a.trilhaGesto,a.casual);
 if(gesto)return gesto.action;`);
// A decisão vale até fechar o visor. Sinais e sorteios da população continuam intactos.
edit('const guidedEma=sp.id===',`if(WLCenasFauna.casual(session.population,animal)){
  animal={...animal,casual:true,band:false,group:false,nectar:null,tree:null,callAt:null,flightAt:null};
 }
 animal.trilhaGesto=trail;
 const guidedEma=sp.id===`);
edit('const action=ema?.action??nectar',`const gesture=WLCenasFauna.plan(sp.id,age,!!motionPreference?.matches,trail,q.animal.casual);
 const action=gesture?.action??ema?.action??nectar`);
edit('}else if(toco)y=tocoFrame',`}else if(gesture){
  y=WLCenasFauna.draw(ctx,x,gesture,q.flip,q.zone,q.medirBando);
 }else if(toco)y=tocoFrame`);
edit("if(toco&&t>=q.errorUntil){",`if(gesture?.cue&&t>=q.errorUntil&&q.quality&&LIMIT-elapsedTime()>3)signal='Em foco. '+gesture.cue;
 if(toco&&t>=q.errorUntil){`);
const captura=read('scripts/atlas/fauna/captura.js');
if(/<\/script/i.test(captura))throw Error('Fechamento de script na captura');
function substituirAte(inicio,fim,novo){
 const a=doc.indexOf(inicio),b=doc.indexOf(fim,a);
 if(a<0||b<=a)throw Error('Rever trecho: '+inicio);
 edit(doc.slice(a,b),novo);
}
substituirAte(' let bk=canvas(emaReady',' let eq=session.active',` const sementeFoto=151+session.sightings*8;
 const largura=emaReady&&remaining>=14?620:sp.id===TOCO?480:(animal.nectar||sp.id==='beija-flor-cinza')?400:350;
 const bk=fundoFoto(zone,largura,animal.margem,sementeFoto);
`);
edit('frame:canvas(240,132),errorUntil:0','sementeFoto,frame:telaFoto(240,132),errorUntil:0');
edit('q.frame=canvas(240,132);','q.frame=telaFoto(240,132);');
substituirAte('function shutter(){',' if(!running())return;\n const instanteCampo=',captura);
edit('url:still.toDataURL(),bio','url,bio');
edit('function resultado(q, leitura, escondido, momentos)', 'function resultado(q, leitura, escondido, momentos, medicao)');
edit('const sinal = leitura.ler(recorte, q.seguimentoR20.alvo);','const sinal = medicao ?? leitura.ler(recorte, q.seguimentoR20.alvo);');
edit('hero.hide,globalThis.WLMomentos);','hero.hide,globalThis.WLMomentos,sinal);');
edit("if($('signal').textContent!==signal)", "if(t<q.falhaFotoAte)signal='Foto não salva. Tente fotografar de novo.';\n if($('signal').textContent!==signal)");
edit("if(sp.id===OTTER||sp.id===TOCO||focus.emaPlan)$('action')","if(sp.id===OTTER||sp.id===TOCO||focus.emaPlan||WLCenasFauna.has(sp.id))$('action')");
edit("const acoes = new Set([","const acoes = new Set([\n    ...WLCenasFauna.actions,");

for(const [trecho,inicio] of Object.entries({
 'const cat=':"sp.id==='onca-pintada'?jaguarMotion(age,q.animal.zone):null",
 'const flower=':"nectar||(sp.id==='beija-flor-cinza'?flowerMotion(age):null)",
 'const toco=':'sp.id===TOCO?tocoMotion(q.animal,age):null',
 'const otter=':'sp.id===OTTER?otterMotion(q.animal.callAt,age):null',
 'const tip=':'fieldTrips.find(f=>!!f.band===!!band&&f.id===sp.id&&(!cat||(f.zone===1)===cat.water))'})){
 edit(trecho+inicio,trecho+'q.animal.casual?null:'+inicio);
}
edit('if(sp.id===TOCO)focus.urgent=', 'if(!animal.casual&&sp.id===TOCO)focus.urgent=');
edit('if(sp.id===OTTER)focus.urgent=', 'if(!animal.casual&&sp.id===OTTER)focus.urgent=');
edit("if(sp.id==='onca-pintada')focus.urgent=", "if(!animal.casual&&sp.id==='onca-pintada')focus.urgent=");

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

// Preservar os cinco mapas antigos para comparação.
edit("const [l,r]=faixa[y+j],m=", "if(!faixa[y+j])continue;\n            const [l,r]=faixa[y+j],m=");
edit('[5,7,-8]][variante]', '[5,7,-8],[-6,-7,8],[8,9,-4]][variante]');
edit('const variante=vary?1+crypto.getRandomValues(new Uint32Array(1))[0]%3:0;',
     'const variante=vary?1+crypto.getRandomValues(new Uint32Array(1))[0]%5:0;');
edit('    // A arte não avança sobre a estrada',`
    if(mundo.variante===4){
      // Pequenas moitas nas clareiras, com flores de cores locais.
      for(let y=34;y<h-20;y+=43)for(let i=30;i<w-18;i+=68){
        const x=i+R(15*sin(y+i)),v=y+R(12*cos(i-y));
        if(road[v*w+x]||habitat(x,v)!==0||Math.abs(x-mundo.river(v))<54)continue;
        const cor=t==='scrub'||t==='savanna'?'#ffc555':t==='grassland'?'#e7d3ff':'#ffb988';
        for(let j=-1;j<=1;j++){
          const u=x+j*5,a=v+R(3*sin(j+i)),z=a-4-R(2*cos(x+j));
          linha(u,a,u+j,z,p.d);b(u-1,a-2,3,1,p.v);
          b(u+j-1,z,3,2,cor);b(u+j,z-1,1,2,p.brilho)
        }
      }
    }else if(mundo.variante===5){
      // Folhas junto à margem e reflexos quebrados no canal livre.
      for(let y=21;y<h-12;y+=34){
        const [a,z]=faixa[y],lado=sin(y)>.1?1:-1;
        if(z-a<22||Math.abs(y-by)<30)continue;
        const x=lado>0?a+8:z-8;
        b(x-6,y+3,12,1,p.r);b(x+lado*8,y-3,5,1,p.brilho);
        if(t==='scrub'||t==='grassland')continue;
        for(const [u,v,r] of [[x,y,5],[x+lado*5,y+3,3],[x+lado*4,y-5,2]]){
          if(habitat(u,v)!==1)continue;
          oval(u,v+1,r,2,p.f);oval(u,v,r,2,p.m);
          b(u-2,v-1,4,1,p.l);b(u,v,3,1,p.f)
        }
      }
    }
    // A arte não avança sobre a estrada`);

require('../terrain/integrar.cjs')(edit,read);
require('../passaporte/build.cjs')(edit,read);
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const before=scripts(data.document),after=scripts(doc);
if(before.length!==after.length)throw Error('Número inesperado de scripts');
after.forEach((m,i)=>{if(before[i]!==m)edit(hash(before[i]),hash(m))});
edit("script-src 'sha256-", "script-src 'sha256-"+hash(src)+"' 'sha256-");
edit("<script>'use strict';\n// Os roteiros fixos", "<script>"+src+"</script>\n<script>'use strict';\n// Os roteiros fixos");
const output=JSON.stringify({version:11,document:doc})+'\n';
const target='trilhas/campo-v11.json',digest=hash(output,'hex');
if(process.argv.includes('--check')){
 if(read(target)!==output||!read('trilhas/play.js').includes(digest))throw Error('Regenerar a v11 e conferir o lançador');
}else{
 fs.writeFileSync(path.join(root,target),output);
}
console.log('Trilhas v11',Buffer.byteLength(output),'bytes',digest);
