'use strict';
// A base e os roteiros mantêm o terreno de referência. Nenhuma constante
// global é alterada ao abrir, cancelar ou sair de um mapa maior.
module.exports=function integrar(edit,read){
 const source=read('scripts/atlas/terrain/terrenos.js');
 if(/<\/script/i.test(source))throw Error('Fechamento de script no terreno');
 const anchor='const W=792,H=552,SX=394,SY=278;';
 const setup="function* prepararTerreno(biome,wet,trail='river',variante=0){";
 edit(setup,setup+`
 const geo=variante>=6?WLTerrenos.geometry(variante,biome,wet,trail):null;
 const {width:W,height:H,sx:SX,sy:SY}=geo||{width:792,height:552,sx:394,sy:278};`);
 edit('[8,9,-4]][variante]','[8,9,-4]][geo?0:variante]');
 edit(' const half=(forest?',` if(geo)({base,ty,by}=geo);
 const half=geo?.half??(forest?`);
 for(const name of ['river','banks','x1','y1']){
  const x=name==='y1'?'x':'y';
  edit(' const '+name+'='+x+'=>',' const '+name+'=geo?.'+name+'??function('+x+'){return ')
 }
 // Preservar as quatro fórmulas originais nos roteiros guiados.
 for(const suffix of ['Math.sin(y/13)*5:0))','Math.sin(y/6))]','*.18*(y-SY))','x>SX+170?1:0))'])
  edit(suffix+';',suffix+'};');
 edit('const bri=[river(by)','const bri=geo?.bri??[river(by)');
 edit('Math.abs(y-110-norte[x])-7,Math.abs(x-155-oeste)-7);',`geo?Infinity:Math.abs(y-110-norte[x])-7,geo?Infinity:Math.abs(x-155-oeste)-7);
   if(geo)dist=geo.path(x,y,dist);`);
 edit('if(biome===5&&x<SX-55','if(biome===5&&(!geo||q<=-21)&&x<SX-55');
 edit('if(biome===4&&q<-21&&((x-SX+60)', 'if(biome===4&&q<-21&&((x-SX+(geo?geo.side*60:60))');
 edit('for(let i=0;i<15100;i++)','for(let i=0;i<(geo?22650:15100);i++)');
 edit('for(let i=0;i<1550;i++){','for(let i=0;i<(geo?2270:1550);i++){');
 edit('for(let j=0;j<1200;j++){','for(let j=0;j<(geo?1790:1200);j++){');
 edit('if(Math.abs(y-by)<16)continue;', 'if(Math.abs(y-by)<16||geo&&(v-u<22||x<u+4||x>v-4))continue;');
 edit('let z=x+W*y;\n  if(zone[z]===4',`let z=x+W*y;
  if(geo&&(block[z]||road[z]||clearing(x,y)<1.38||Math.abs(y-by)<28&&Math.abs(x-river(y))<half+43||Math.hypot(x-SX,y-SY)<35))return;
  if(zone[z]===4`);
 edit('if(Math.abs(x-SX)<160&&y>=SY-54','if(!geo&&Math.abs(x-SX)<160&&y>=SY-54');
 edit('add(base,ty,ctx=>tent(ctx,base,ty));','add(base,ty,ctx=>geo?.hut?WLTerrenos.cabin(ctx,base,ty,biome):tent(ctx,base,ty));');
 edit('let col=[\'#ff6e30\',',`if(geo&&(block[SX+x+(SY+y)*W]||clearing(SX+x,SY+y)<1.2||Math.abs(SY+y-by)<25&&Math.abs(SX+x-river(by))<half+30))continue;
  let col=['#ff6e30',`);
 edit('function indexar45(o,bits){','function indexar45(o,bits,W,H){');
 edit('indexar45(obj,opacos45);','indexar45(obj,opacos45,W,H);');
 edit('bloqueio:block,variante,opacos45','bloqueio:block,variante,opacos45,geo');
 edit('const {b,o,l}=pixels(c),k=c.canvas.width/W;', 'const {b,o,l}=pixels(c),k=c.canvas.width/map.map.width;');
 edit('function windowAt({x,y},w,h,yh){','function windowAt({x,y},w,h,yh,W,H){');
 edit('windowAt(hero,w,h,yh);','windowAt(hero,w,h,yh,world.map.width,world.map.height);');
 edit('function terrain(map,x=SX,y=SY){',`function terrain(map,x=map.geo?.sx??SX,y=map.geo?.sy??SY){
 const {width:W,height:H}=map.map;`);
 edit('const teto=H-15,limite=W-15;','const {width:W,height:H}=map.map;\n const teto=H-15,limite=W-15;');
 edit('key=x+y*W;','key=x+y*map.map.width;');
 edit('x-SX,y-SY)-122','x-(map.geo?.sx??SX),y-(map.geo?.sy??SY))-122');
 edit('map.road[x+y*W]', 'map.road[x+y*map.map.width]');
 edit('const minimo=30,c={bits:m.opacos45,W};','const W=m.map.width,minimo=30,c={bits:m.opacos45,W};');
 edit('round(hero.y)*W],eq:', 'round(hero.y)*world.map.width],eq:');
 edit('const z=map.habitat(x,y),key=Math.floor(x/78)+12*Math.floor(y/78)+100*z;',`const z=map.habitat(x,y),n=map.geo?90:78;
  const key=map.geo?Math.floor(x/n)+16*Math.floor(y/n)+160*z:Math.floor(x/78)+12*Math.floor(y/78)+100*z;`);
 edit('const cost=(x%78-39)**2+(y%78-39)**2;', 'const cost=(x%n-n/2)**2+(y%n-n/2)**2;');
 edit('add(SX,SY,k*26);', 'add(map.geo?.sx??SX,map.geo?.sy??SY,k*26);');
 edit('return [[first.x,first.y],[334,458],[214,458]].map',`const points=[[first.x,first.y]];
 if(map.geo){
  // Os três pontos precisam estar no mesmo componente navegável do início.
  const candidates=sitesFor(map).filter(p=>map.habitat(p.x,p.y)===4);
  for(let i=0;i<2;i++){
   const score=p=>Math.min(...points.map(([x,y])=>Math.hypot(x-p.x,y-p.y)));
   const next=candidates.sort((a,b)=>score(b)-score(a))[0];
   if(next)points.push([next.x,next.y])
  }
 }else points.push([334,458],[214,458]);
 return points.map`);
 edit('campo.iniciar();\n const seed=trip?',`if(world.geo){
  hero.x=world.geo.sx;hero.y=world.geo.sy;
  WLTerrenos.remember(trail,world)
 }
 campo.iniciar();
 const seed=trip?`);
 edit('let a=SX+Math.sin(n*5+1)','let a=(world.geo?.sx??SX)+Math.sin(n*5+1)');
 edit('v=SY+Math.cos(n*3.3)','v=(world.geo?.sy??SY)+Math.cos(n*3.3)');
 edit("const map=canvas(W,H),ctx=map.getContext('2d',{willReadFrequently:true});","const map=canvas(mundo.map.width,mundo.map.height),ctx=map.getContext('2d',{willReadFrequently:true});");
 edit('if(w!==792||h!==552||road.length!==w*h)', 'if(w!==(mundo.geo?.width??792)||h!==(mundo.geo?.height??552)||road.length!==w*h)');
 edit('const [a,z]=faixa[y],x=R((a+z)/2);',`const [a,z]=faixa[y],x=R((a+z)/2);
      if(mundo.geo&&(z-a<42||mundo.geo.kind===2&&t==='river'))continue;`);
 edit('if(mundo.variante===4){',`if(mundo.geo)WLTerrenos.banksArt(g,p,mundo,t,faixa);
    if(mundo.variante===4||mundo.geo?.flowers){`);
 edit('}else if(mundo.variante===5){','}else if(mundo.variante===5||mundo.geo){');
 edit('manter(mundo.river(by),by,68,19);',`manter(mundo.river(by),by,68,19);
    if(mundo.geo)manter(mundo.base,mundo.ty,39,22);`);
 // O sorteio acontece só na partida, inclusive ao sair direto da galeria.
 edit("function exibir(tenda=chosen==='tenda',variar=false,focusId,warning=''){","function exibir(tenda=chosen==='tenda',focusId,warning=''){");
 edit('<label><input type="checkbox" id="variar">Variar o terreno desta saída</label>','<small id="terrenoLivre">A cada saída livre, os caminhos mudam. Procure a ponte e a base no mapa.</small>');
 edit("v=$('variar'),drawer=$('v5-more')","drawer=$('v5-more')");
 edit('t.checked=tenda;v.checked=variar;', 't.checked=tenda;');
 edit('exibir(t.checked,v.checked,id,msg)','exibir(t.checked,id,msg)');
 edit('const tent=t.checked,vary=v.checked;', 'const tent=t.checked;');
 edit('const variante=vary?1+crypto.getRandomValues(new Uint32Array(1))[0]%5:0;', 'const variante=WLTerrenos.next(trail);');
 edit('world:vary?world:mapa','world');
 edit('exibir(tent,vary),{hora:period,clima:weather,variante,atual:vary?null:world}', 'exibir(tent),{hora:period,clima:weather,variante}');
 edit('Na base, escolha bioma, equipamento e horário. Em Saída livre, abra Outros acessórios para levar uma tenda ou Kits e cenário para variar o terreno.', 'Escolha bioma, equipamento e horário. A cada saída livre, a paisagem muda. Abra o mapa para se orientar.');
 edit("if(acao==='jogar')viagemCampo.abrir(bio,wet,trail,()=>{closeModal();start()},mostrar,{hora:period,clima:weather,atual:world});",`if(acao==='jogar')viagemCampo.abrir(bio,wet,trail,mapa=>{
       closeModal();returnPlan={kit,bio,period,wet,trail,weather,world};
       world=mapa;start()
      },mostrar,{hora:period,clima:weather,variante:WLTerrenos.next(trail)});`);
 edit('Mapa de campo <span id="atlasTime">', "Mapa de campo'+(world.geo?' · '+world.geo.name:'')+' <span id=\"atlasTime\">");
 // Com água a oeste, a margem oposta também se inverte.
 edit('x<SX-44||y<SY-66||x>right+30||y>SY+85','(geo?.side===-1?x>SX+44||x<left-30:x<SX-44||x>right+30)||y<SY-66||y>SY+85');
 edit('shut(SX+27,SY-15,7,4);add(SX+27,SY-15,ctx=>sign(ctx,SX+27,SY-15));',`const post=geo?SX-geo.side*24:SX+27;
 shut(post,SY-15,7,4);add(post,SY-15,ctx=>sign(ctx,post,SY-15));`);
 edit('b(0,0,c.canvas.width,c.canvas.height,\'#0a302652\');',`b(0,0,c.canvas.width,c.canvas.height,'#0a302652');
 if(map.geo){
  const u=X(map.base),v=X(map.ty),i=X(map.geo.bx),j=X(map.by);
  // Símbolos sobre o terreno, abaixo do percurso e da posição atual.
  b(u-5,v-5,11,7,'#30211d');b(u-4,v-4,9,5,'#ffdb91');b(u-1,v-3,3,4,'#57301d');
  for(let n=0;n<6;n++){
   b(u-n-1,v-10+n,n*2+3,2,'#30211d');b(u-n,v-10+n,n*2+1,1,'#ff904c')
  }
  b(i-8,j-4,17,9,'#412c24');b(i-7,j-3,15,7,'#ffdf99');
  for(let a=-6;a<=6;a+=3)b(i+a,j-2,1,5,'#93502e')
 }`);
 // Na expedição com alvo, a saída e a câmera automática compartilham
 // a chave do terreno. Partidas já iniciadas na v8 usam o mapa original.
 edit('function prepararSaida(bioma,epoca,trilha,entrar,voltar){','function prepararSaida(bioma,epoca,trilha,entrar,voltar,variante=0){');
 edit('return entrar(buildForest(bioma,epoca,trilha));','return entrar(buildForest(bioma,epoca,trilha,variante));');
 edit('terrenoPreparado={bioma,epoca,trilha,mapa};','if(!variante)terrenoPreparado={bioma,epoca,trilha,mapa};');
 edit('},()=>cancelar.click());\n}\n\nfunction trocarCenario','},()=>cancelar.click(),variante);\n}\n\nfunction trocarCenario');
 edit("acao={tipo:'iniciar',item:dados.principal,seed,rota:tr","acao={tipo:'iniciar',item:dados.principal,seed,terreno:mapa.variante,rota:tr");
 edit('epoca:a.epoca,seed:a.seed,inicio:t,fim:t+minutos*60000','epoca:a.epoca,seed:a.seed,terreno:a.terreno??0,inicio:t,fim:t+minutos*60000');
 edit('const sinais=pop.marks.filter(m=>m.birth===0)',`const ox=mapa.geo?.sx??SX,oy=mapa.geo?.sy??SY;
     const sinais=pop.marks.filter(m=>m.birth===0)`);
 edit('Math.hypot(u.x-SX,u.y-SY)-Math.hypot(v.x-SX,v.y-SY)','Math.hypot(u.x-ox,u.y-oy)-Math.hypot(v.x-ox,v.y-oy)');
 edit('const atual=tr===trail&&b===bio',`const variante=anterior?(Number.isSafeInteger(anterior.terreno)&&anterior.terreno>=6?anterior.terreno:0):WLTerrenos.next(tr);
  const atual=!variante&&tr===trail&&b===bio`);
 edit('aceitar,cancelar,{atual,hora:hr,clima:cl}','aceitar,cancelar,{atual,hora:hr,clima:cl,variante}');
 edit('else prepararSaida(b,e,tr,aceitar,cancelar);','else prepararSaida(b,e,tr,aceitar,cancelar,variante);');
 edit(anchor,anchor+'\n'+source);
};
