'use strict';
// Encontros fotográficos. Os relógios são relativos à abertura da câmera.
// Cada entrada escolhe um desenho, ampliação, ação, variação e postura inicial.
const WLCenasFauna=(()=>{
 const table={
  'tatu-galinha':['burrow',1.57,'Cavando a toca',0,'Farejando'],
  'lobo-guara':['wolf',1.43,'Comendo lobeira',0,'Farejando'],
  'gamba-comum':['pouch',1.84,'Filhotes no marsúpio',0],
  'gamba-de-orelha-branca':['pouch',1.84,'Filhotes no marsúpio',1],
  'gato-do-mato-grande':['claws',1.43,'Arranhando o tronco',0],
  'gato-maracaja':['claws',1.48,'Arranhando o tronco',1],
  jaguarundi:['claws',1.5,'Arranhando o tronco',2],
  jaguatirica:['claws',1.57,'Arranhando o tronco',3],
  puma:['claws',1.64,'Arranhando o tronco',4],
  anta:['browse',1.49,'Colhendo folhas',0],
  'cervo-do-pantanal':['browse',1.37,'Mordiscando brotos',1],
  'graxaim-do-campo':['scent',1.43,'Seguindo um rastro',0],
  'furao-pequeno':['scent',1.53,'Espreitando a toca',1],
  jaritataca:['scent',1.45,'Revirando folhas',2],
  zorrilho:['scent',1.48,'Escavando o solo',3],
  jiboia:['snake',1.61,'Explorando com a língua',0,'Em repouso'],
  'bugio-ruivo':['canopy',1.51,'Colhendo folhas',0],
  'macaco-prego-de-papo-amarelo':['canopy',1.48,'Abrindo um fruto',1],
  'sagui-de-tufos-branco':['canopy',1.53,'Colhendo goma',2],
  'sagui-de-tufos-pretos':['canopy',1.52,'Alcançando um fruto',3],
  'cuica-lanosa':['snack',1.72,'Mordendo uma baga',0],
  'cuica-de-cauda-grossa':['insect',1.64,'Espreitando um grilo',0],
  'cuica-marrom':['insect',1.72,'Seguindo um besouro',1],
  catita:['insect',1.76,'Farejando as folhas',2],
  'rato-de-chao':['snack',1.81,'Roendo uma semente',1],
  'rato-de-espinho':['snack',1.88,'Abrindo uma semente',2],
  'rato-de-fava':['snack',1.77,'Roendo uma vagem',3],
  'rato-do-mato':['snack',1.79,'Colhendo grãos',4],
  punare:['snack',1.74,'Roendo um fruto',5],
  prea:['graze',1.96,'Puxando capim',0],
  tapiti:['graze',1.63,'Mastigando folhas',1],
  'bacurau-tesoura':['nightjar',1.61,'Abrindo a cauda',0,'Pousado'],
  carcara:['perch',1.41,'Erguendo a crista',0,'Empoleirado'],
  'gaviao-belo':['perch',1.4,'Vigiando a água',1,'Empoleirado'],
  'gaviao-de-cauda-curta':['perch',1.47,'Olhando para o alto',2,'Empoleirado'],
  'gaviao-gato':['perch',1.47,'Ajeitando a asa',3,'Empoleirado'],
  'gaviao-pernilongo':['perch',1.4,'Erguendo a pata',4,'Empoleirado'],
  'gaviao-preto':['perch',1.42,'Esticando a asa',5,'Empoleirado'],
  'marreca-cabocla':['water',1.45,'Bebendo água',0,'Nadando'],
  'marreca-colhereira':['water',1.41,'Filtrando a água',1,'Nadando'],
  'marreca-cricri':['water',1.51,'Banhando-se',2,'Nadando'],
  'marreca-de-coleira':['water',1.5,'Batendo as asas',3,'Nadando'],
  'marreca-rabo-de-espinho':['water',1.5,'Mergulhando o bico',4,'Nadando']
 };
 const has=id=>Object.prototype.hasOwnProperty.call(table,id);
 const actions=new Set(['Olhando ao redor','Comendo um fruto']);
 for(const [,,action,,idle] of Object.values(table)){
  actions.add(action);if(idle)actions.add(idle);
 }
 const {sin,cos,round}=Math;
 function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
 const windowAt=(t,start,end,rise=.85)=>ease((t-start)/rise)*ease((end-t)/rise);
 // A semente da saída e a identidade do indivíduo dão 30% de oportunidades
 // especiais sem consumir o gerador usado para o mapa, rastros ou comportamento.
 function casual(pop,a){
  if(pop.trip||a.margem||a.sp.extra)return false;
  let n=pop.seed^Math.imul(a.id+1,0x9e3779b1);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)>=.30*4294967296
 }
 function daily(id,t,reduced){
  const [type,scale,,v=0]=table[id]||[];
  const water=type==='water'||id==='ariranha'||id==='jacare-do-pantanal';
  const branch=perched(id)||type==='canopy'||id==='cuica-lanosa';
  const hover=flies(id);
  const action=water?'Nadando':hover?'Pairando':perched(id)?'Empoleirado':'Em observação';
  return {id,kind:'daily',scale:scale||(hover?1.33:1.45),v,t:reduced?3:Math.max(t,0),
   k:0,dip:0,action,water,branch,hover,reduced}
 }

 // Alcance em pixels da arte original. O cotovelo dobra para trás e o
 // punho permanece dentro do arco dos dois segmentos, mesmo fora da pose.
 function felinePose(v,base,t,k){
  const [upper,fore,lean,top,travel]=[
   [8.5,9.5,.56,4,6],[10,11,.59,4,8],[6,7,.42,7,4],
   [8.5,9.5,.57,4,6],[8.5,9.5,.57,4,6]
  ][v];
  const time=Math.max(0,t%(8.6+v*.27)-2.15);
  const cycle=(time*(.86+v*.036))%2.6;
  const rhythm=Math.min(cycle,2);
  const angle=-(lean+.022*sin(2*PI*rhythm))*k;
  const trunk=v===2?59:v===1?62:61;
  function arm(side){
   const phase=rhythm+side*.5;
   const scratch=.5-.5*cos(2*PI*phase);
   const x=24+(24+side*1.8)*cos(angle),y=16+(24+side*1.8)*sin(angle);
   const target=trunk-3+side*2;
   const high=top-side*2;
   const u=48+side*4,j=base-2-side;
   // A pata sobe primeiro, depois se aproxima da casca.
   const dx=u+(target-u)*k*k-x,dy=j+(high+travel*scratch-j)*k-y;
   const r=Math.max(.001,Math.hypot(dx,dy)),nx=dx/r,ny=dy/r;
   const span=clamp(r,Math.abs(upper-fore)+.01,upper+fore-.18);
   const proj=(upper*upper-fore*fore+span*span)/(2*span);
   const bend=Math.sqrt(Math.max(0,upper*upper-proj*proj));
   return {x,y,ex:x+proj*nx-bend*ny,ey:y+proj*ny+bend*nx,
    px:x+span*nx,py:y+span*ny,high,phase}
  }
  return {angle,trunk,travel,upper,fore,near:arm(0),far:arm(1),cycle}
 }
 function plan(id,age,reduced=false,trail,ordinary=false){
  if(ordinary)return daily(id,age,reduced);
  if(!has(id))return null;
  const [kind,scale,label,v,idle='Olhando ao redor']=table[id];
  // Não repetir o aparecimento dos filhotes nem desfazer uma toca a cada ciclo.
  const t=reduced?(kind==='water'?2.32:3.85):Math.max(age,0),p=t%(8.6+v*.27);
  const k=windowAt(p,1.05,7.2+v*.16,1.1);
  const dip=k*(.56-.44*cos(PI*(p-1.3)));
  const feeding=kind==='water'&&[0,1,4].includes(v);
  const active=kind==='pouch'?t>1.86:feeding?dip>.53:kind==='wolf'?k>.91:k>.48;
  const lobeira=kind==='wolf'&&trail==='savanna';
  const action=active?(kind==='wolf'&&!lobeira?'Comendo um fruto':label):idle;
  const cue=!reduced&&t<2.1?({
   claws:'Observe as patas.',wolf:'Observe o focinho.',pouch:'Olhe a barriga.',
   burrow:'Repare na terra.',water:'Observe a água.'
  }[kind]||'Observe mais um pouco.'):null;
  return {id,kind,scale,v,t,dip,k,action,lobeira,reduced,cue};
 }

 // Duas superfícies pequenas reaproveitadas. A leitura de pixels fica restrita ao disparo.
 let raw,layer;
 const ink='#251e30',cream='#ffebbf',bark='#51303a',wood='#935336',gold='#f3bd64',
  shade='#274b39',green='#4f823e',lime='#93be46',light='#daea74',dark='#144638';
 function draw(ctx,x,m,flip,zone,measure){
  const {id,kind,scale:s,v,t,dip,k,lobeira,reduced}=m;
  raw??=telaFoto(80,60);layer??=telaFoto(180,128);
  const src=raw.getContext('2d'),c=layer.getContext('2d');
  src.clearRect(0,0,80,60);
  const {w,h}=drawAnimal(src,id,40,30,1,t);
  const sx=round(40-w/2),sy=round(30-h/2);
  const water=m.water||kind==='water',branch=m.branch||kind==='perch'||kind==='canopy'||kind==='snack'&&v===0;
  const foot=water?99:branch?93:m.hover?83+round(2*sin(3*t)):105;
  const base=water?(id==='ariranha'?17:id==='jacare-do-pantanal'?14:v===0?31:25):h-1;
  const center=round(w/2)+(kind==='pouch'?5:kind==='claws'?7:kind==='wolf'?6:kind==='canopy'?6:kind==='snack'||kind==='insect'?7:0);
  const y=foot-round((kind==='water'?12:base*.5)*s)-(kind==='claws'?round(k*10):0);
  const {b,d,l,o}=pixels(c);
  const cycle=t*1.57;
  const pulse=(1-cos(2*PI*cycle))*.5,chew=sin(t*11+v)*k;
  const sway=sin(t*2+v),bob=round(sway);
  function clear(){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,180,128);c.translate(90-center,106-base);c.imageSmoothingEnabled=false}
  function place(){
   ctx.save();
   ctx.imageSmoothingEnabled=false;ctx.translate(round(x),foot);if(flip)ctx.scale(-1,1);
   ctx.drawImage(layer,-round(90*s),-round(106*s),round(180*s),round(128*s));
   ctx.restore()
  }
  function piece(left=0,top=0,right=w,bottom=h){
   c.drawImage(raw,sx+left,sy+top,right-left,bottom-top,left,top,right-left,bottom-top)
  }
  function turn(a,b,angle,fn,dx=0,dy=0){
   c.save();c.translate(a+round(dx),b+round(dy));c.rotate(angle);c.translate(-a,-b);fn();c.restore()
  }
  function head(u,j,a,dy=0){
   // A orelha e o focinho pertencem à mesma peça. O eixo passa pela nuca.
   piece(0,0,u,h);piece(u,j,w,h);
   turn(u+4,j-6,a,()=>piece(u-2,0,w,j),0,dy)
  }
  function stroke(u,j,U,J,r,col,hi){
   const n=Math.max(Math.abs(U-u),Math.abs(J-j),1);
   for(let i=0;i<=n;i++)o(u+(U-u)*i/n,j+(J-j)*i/n,r,r,col);
   if(hi)l(u,j-r+1,U,J-r+1,hi)
  }
  function leaf(u,j,a,len=8,pal=[shade,green,lime,light]){
   const dx=cos(a),dy=sin(a);
   for(let i=0;i<=len;i++){
    const r=round(sin(PI*i/len)*len*.28),U=u+dx*i,J=j+dy*i;
    l(U+dy*r,J-dx*r,U-dy*r,J+dx*r,pal[0]);
    if(r>0)l(U+dy*(r-1),J-dx*(r-1),U-dy*(r-1),J+dx*(r-1),pal[1]);
    if(r>1)l(U,J,U+dy*(r-1),J-dx*(r-1),pal[2]);
   }
   l(u,j,u+dx*len*.8,j+dy*len*.8,pal[3])
  }
  function sprig(u,j,size,side=1){
   const U=u+side*5+sway,J=j-size;
   l(u,j,U,J,shade,2);l(u,j,U,J,green);
   for(let i=1;i<=4;i++)leaf(u+(U-u)*i/4,j-size*i/4,i%2?-.55:-2.65,5+i%3)
  }
  function berry(u,j,r,olive=false){
   const [a,z,f,hue]=olive?['#55532c','#8c9435','#caca51','#fff396']:['#822c32','#c84c2a','#f18a35','#ffd969'];
   o(u,j,r,r,a);o(u,j,r-1,r-1,z);o(u-1,j-1,Math.max(r-2,1),Math.max(r-2,1),f);
   b(u-2,j-2,2,1,hue);l(u,j-r+1,u-1,j-r-1,shade);l(u,j-r+1,u+2,j-r,green)
  }
  function grass(u,j,n){
   for(let i=-2;i<=2;i++){
    const U=u+3*i+sway,J=j-n+Math.abs(i)*2;
    l(u,j,U,J,shade,2);l(u,j,U,J,i%2?lime:green);d(U,J,light)
   }
  }
  function log(u,j,U,J,r=4){
   stroke(u,j,U,J,r+1,bark);stroke(u,j-1,U,J-1,r-1,wood,'#edab5e');
   for(let i=0;i<12;i++){
    const a=(i*.307)%1,xx=u+(U-u)*a,yy=j+(J-j)*a+sin(i*7)*r*.5;
    b(xx,yy,2+i%4,1,i%3?'#663739':'#c77a45')
   }
  }
  function tree(u,width){
   const top=base-86;
   for(let i=0;i<=width;i++){
    const stripe=(i*13)%17;
    b(u+i,top,1,86,i===0||i===width?ink:i<3?'#c47c48':stripe<6?'#643937':stripe<12?'#8a4a33':'#a65c38')
   }
   for(let i=0;i<17;i++){
    const a=u+2+(i*3)%(width-4),j=base-4-(i*13)%76;
    l(a,j,a+2,j-5-i%6,bark);l(a+1,j,a+3,j-5-i%6,'#c57842')
   }
   log(u+width*.48,base-8,u-7,base,3);log(u+width*.6,base-10,u+width+8,base,4);
   log(u+6,top+33,u-20,top+18,3);
   for(let i=0;i<9;i++)leaf(u-14+i*3,top+21+i*.58,-2.95+i%4*.66,8+i%4);
   for(let i=0;i<8;i++)o(u+2+i*2,base-6+sin(i)*2,3,2,i%2?shade:green);
   grass(u+width,base,10)
  }
  function ripples(u,j,r){
   for(let i=0;i<4;i++){
    const a=round(sin(t*3+i)*2),size=r-i*3;
    b(u-size+a,j+i*2,size*2,1,i%2?'#26787d':'#adf3d8');
    b(u-size+a-6,j+i*2,4,1,'#dffddf');b(u+size+a+1,j+i*2,5,1,'#69cdc9')
   }
  }
  function bank(){
   const a=center;
   if(zone===1&&!branch){
    o(a,base+3,61,9,'#67412e');o(a,base+1,61,9,'#82913b');o(a,base,58,7,'#aebd54')
   }
   o(a-1,base+1,w*.49,3,'#16232969');
   for(let i=0;i<12;i++){
    const u=a-50+i*9,j=base+4+sin(i*3)*3;
    b(u,j,i%3+1,1,i%2?'#493d315e':'#fbd689a8')
   }
   grass(a-43,base,10);grass(a+41,base,7)
  }
  function earth(u,j){
   o(u,j,15,4,'#784633');o(u,j-1,14,3,'#bd7542');
   for(let i=0;i<11;i++)o(u-12+i*2.4,j-2+sin(i*4),1,1,i%3?'#e69e59':'#945436')
  }
  function scatter(u,j,length,height,amount,phase=0){
   if(!amount||reduced)return;
   for(let i=0;i<6;i++){
    const a=(cycle+phase+i*.053)%1;
    const U=u-length*a*(.55+i*.09),J=j-height*a*(1-a)*(2.5+i*.46)*amount;
    if(a>.94)continue;
    b(U,J,i%3===1?3:2,i%2+1,i%2?wood:'#d68b46');d(U,J-1,'#ffce79')
   }
  }
  function insect(u,j,type){
   if(type===0){l(u-1,j,u-5,j-3,ink);l(u-5,j-3,u-6,j+1,ink);l(u+1,j,u+4,j-4,shade)}
   o(u,j,2,1,ink);b(u-1,j-1,2,1,type===1?'#4bbeb4':'#d2bb4d');d(u+1,j-1,cream)
  }
  const progress=ease((t-1.15)/4.5);
  const fruitX=64,fruitY=h-7;
  const pose=kind==='claws'?felinePose(v,base,t,k):null;
  const duckDip=[.83,.62,.28,.06,.81][v]*dip;
  const duckY=bob+(v===2?round(pulse*4*k):0);
  const reach=kind==='canopy'?[13,9,15,18][v]:0;
  const handX=w-13+k*reach,handY=h-5-k*(h-15+sin(t*6));
  const flyX=w+8+cos(t*(v+1))*4,flyY=base-2-((v===0?7:2)*Math.max(0,sin(t*4)));
  const biteY=h-[10,5,7,7,6,9][v];

  // Cenário e plantas atrás do animal.
  function backdrop(){
   if(branch){
    log(-70,base+5,w+76,base+1,4);log(3,base+3,19,base+1,3);
    log(11,base+2,0,base-12,2);sprig(-1,base-10,13,-1);
    sprig(w+11,base+1,15);
   }else if(water){
    // A lâmina de água acompanha a ave mesmo nas rotas de campo aberto.
    o(center,base+1,61,9,'#246a6c');
    o(center,base+1,59,8,'#388e8f');
    for(let i=0;i<22;i++){
     const U=center+(i*17%93)-48+sin(t*2+i)*2,J=base-4+(i*7%11);
     b(U,J,2+i%7,1,i%3?'#52ada6':'#a3ddd1')
    }
    ripples(28,base,37);
    for(let i=0;i<3;i++){
     const u=-10+i*4;
     l(u,base,u+i-1,base-18-i*6,shade,2);b(u+i-2,base-22-i*6,3,7,bark);
     b(u+i-2,base-21-i*6,1,4,'#cd8050')
    }
    for(let i=0;i<3;i++){
     const u=w+6+i*8,j=base+1+sin(i*4+t)*1.5;
     o(u,j,7,2,dark);o(u,j-1,6,1,i===1?lime:green);
     if(i===1){o(u,j-3,4,1,'#fff1c5');o(u,j-5,2,2,'#f5b0aa');d(u,j-5,gold)}
    }
   }else if(!m.hover)bank();
   switch(kind){
    case 'burrow':
     o(58,h+1,14+progress*8,5,'#c28045');o(59,h,11+progress*7,4,'#643836');
     o(60,h-1,9+progress*6,3,ink);earth(17,h+2);grass(77,h,12);
     break;
    case 'wolf':{
     const U=83;
     if(lobeira){
      log(U+5,base,U-2,base-32,2);log(U-1,base-29,U+5,base-44,1);
      for(let i=0;i<8;i++)leaf(U+(i%2)*3,base-17-3.6*i,i%2?-.68:-2.66,10+i%3);
      berry(U-4,base-22,5,true);
      for(const [a,j] of [[U,base-43],[U+7,base-34]]){
       for(let i=0;i<5;i++)o(a+2*cos(i*1.257),j+2*sin(i*1.257),1,1,i%2?'#8c60c7':'#b098ef');
       b(a,j,2,2,'#ffcd53')
      }
     }else sprig(U,base,23);
     berry(fruitX,fruitY,7,lobeira);
     o(fruitX+2,fruitY-2,3,3,'#ffc45a');b(fruitX,fruitY-3,3,1,cream);
     break
    }
    case 'pouch':
     sprig(10,h,19,-1);sprig(w+7,h,21);
     for(let i=0;i<3;i++)berry(w+8+sin(i*2)*3,h-16+i*2,2);
     break;
    case 'claws':{
     const {trunk,travel,near,far}=pose;
     tree(trunk,20);
     // Musgo, veios e duas pequenas orelhas-de-pau fora da área de contato.
     for(let i=0;i<8;i++){
      const a=trunk+12+i%4*2,j=base-6-i*3;
      l(a,j,a+1,j-3,i%2?wood:bark);
      o(a,j,1,1,i%3?shade:green)
     }
     for(const [u,j,r] of [[trunk+19,base-17,5],[trunk+17,base-12,3]]){
      o(u,j+1,r,2,bark);o(u,j,r,2,'#b55d35');o(u,j-1,r-1,1,'#e39747');
      b(u-r+1,j+1,2*r-1,1,'#f8cd89');b(u-1,j-2,2,1,cream)
     }
     for(const [paw,offset] of [[near,0],[far,2]]){
      const end=t>=2.74?travel:Math.max(0,round(paw.py-paw.high));
      if(t<2.15)continue;
      for(let i=0;i<2;i++){
       const a=trunk+offset+i;
       l(a,paw.high,a,paw.high+end,i?bark:'#f5bb73')
      }
     }
     break
    }
    case 'browse':{
     const j=v?22:21,U=w+6;
     log(U+9,base,U+4,j+6,2);
     for(let i=0;i<4;i++)leaf(U+4,j+7+i*4,i%2?-2.43:-.48,8);
     const pull=k*(3+pulse*2);
     l(U+4,j+8,U-pull,j,shade,2);leaf(U-pull,j,-2.5+pull*.09,9);
     leaf(U-pull,j,-.79+pull*.09,8);break
    }
    case 'scent':
     if(v===1){earth(w+3,h);o(w+3,h-2,9,4,ink);grass(w+12,h,11)}
     if(v===3)earth(w-3,h+3);
     if(!v)for(let i=0;i<2;i++){
      const u=w+4+8*i,j=base-2+i*3;
      o(u,j,2,1,'#72422e');d(u+1,j-2,bark);d(u+3,j-1,bark)
     }
     for(let i=0;i<4;i++)leaf(w-2+4*i,base,3.3+i*.14+(.4+.12*i)*k*pulse,8,[bark,wood,'#ca7b37',gold]);
     break;
    case 'snake':sprig(6,base,25,-1);leaf(10,h,-2.4,12);grass(w+6,h,13);break;
    case 'canopy':
     if(v===2){
      tree(w+3,15);o(w+4,15,2,5,bark);o(w+4,16,1,3,'#ffba42');d(w+3,14,cream)
     }else if(v!==1){
      log(w+78,-41,w+12,4,2);log(w+13,4,w+6,10,1);
      for(let i=0;i<5;i++)leaf(w+9+i*3,6-i*2,-2.13+i*.65,8);
      if(v===3){berry(w+6,11,4);berry(w+12,10,3)}
      else leaf(w+7,9,2.44+k*.18,10)
     }
     break;
    case 'insect':
     for(let i=0;i<5;i++)leaf(w+2+i*3,base,3.4+i*.34+.3*sway,7+i%2*2);
     insect(flyX,flyY,v);break;
    case 'snack':
     if(v===0){sprig(w+6,base,18);berry(w+8,h-11,3)}
     if(v===4)for(let i=0;i<3;i++){
      const u=w+11+i*4,j=base-16+i*2;
      l(u,base,u-6,j,green,2);l(u-6,j,w+1,j+2+5*k,wood);
      for(let z=0;z<4;z++)o(w+z*2,j+2+k*5-z,1,1,gold)
     }
     for(let i=0;i<4;i++)o(w+i*3-2,base+1+sin(i*2),2,1,i%2?wood:gold);
     break;
    case 'graze':
     for(let i=0;i<3;i++)grass(w+i*5,h,10+3*i);
     if(v)sprig(w+7,h,20);
     break;
    case 'nightjar':
     log(-68,base+4,w+71,base+2,4);sprig(-1,base,16,-1);
     for(let i=0;i<3;i++){
      const u=w-7+i*10+sin(t*2+i)*5,j=base-26+8*sin(t*2.4+i*2);
      o(u,j,2,1,'#fff39150');d(u,j,'#fffba2')
     }
     break;
    case 'perch':
     if(v===1){ripples(w+4,base+13,15);l(w-2,base+12,w+8,base+10,'#c2ffe7',2)}
     if(v===2){
      const u=w+6+cos(t*1.7)*8,j=sin(t*2)*4;
      l(u-3,j-1,u,j,ink);l(u,j,u+3,j-1,ink)
     }
     break
   }
  }
  function burrow(){
   // Cada pata avança, finca as unhas e puxa a terra para trás.
   const a=round(2*k+1.8*k*pulse);
   function leg(side){
    const f=2*PI*(cycle+side*.5),u=47+side*3+sin(f)*8*k,j=21+(2+3*cos(f))*k;
    stroke(48+side*3,15,u,j,2,side?'#56373b':'#84605b','#c58f6c');
    for(let i=0;i<3;i++)l(u+i-1,j,u+i+1,j+2,i===1?'#dfae86':cream)
   }
   leg(1);
   piece(0,0,40,h);piece(40,0,50,19);
   turn(47,13,.16*k,()=>piece(46,0,w,21),0,a);
   leg(0)
  }
  function wolf(){
   const dy=k*(17.5+chew),dx=k*5,a=k*(.79+chew*.036);
   piece(0,0,44,h);piece(44,11,51,h);piece(51,23,w,h);
   // Pescoço, crina e garganta seguem o crânio. As quatro patas ficam firmes.
   stroke(46,16,54+dx,15+dy,6,'#9e452b');
   stroke(45,15,54+dx,15+dy,5,'#dc6529','#ffac47');
   stroke(45,11,54+dx,10+dy,2,ink,'#614048');
   l(42,12,48,10,ink,2);l(46,10,49,9,ink);
   turn(54,13,a,()=>{piece(44,0,w,10);piece(50,10,w,22)},dx,dy);
   if(k>.95){
    b(62,40+chew,3,2,'#ffbf48');d(63,42+chew,cream)
   }
  }
  function pouch(){
   piece();
   const reveal=ease((t-1.45)/.9),u=37;
   o(u,20,9,4,'#392633');o(u,20,8,3,'#975c51');
   for(let i=0;i<2;i++){
    const f=ease((t-1.45-i*(.85+.35*v))/.82);
    if(f<=0)continue;
    const U=u+(i?4:-4),J=round(24-f*(8.4+sin(t*2.8+i*3)));
    c.save();c.beginPath();c.rect(26,5,23,17);c.clip();
    o(U,J,4,4,ink);o(U-2,J-3,2,2,ink);o(U+2,J-3,2,2,ink);
    b(U-3,J-4,2,2,'#e49582');b(U+2,J-4,2,2,'#e49582');
    o(U,J,3,3,'#c49d8c');b(U-2,J-1,5,3,cream);
    b(U-2,J-1,2,2,ink);b(U+1,J-1,2,2,ink);
    if((t+i)%3>.15){d(U-2,J-1,'#fff');d(U+2,J-1,'#fff')}
    b(U-1,J+1,3,2,cream);d(U,J+1,'#eb9078');b(U,J+2,2,1,'#963941');
    c.restore()
   }
   o(u,22,7,2,v?'#b49784':'#79615c');
   l(u-6,20,u-2,22,'#f1c39c');l(u-2,22,u+5,21,'#ffdfb8');
   if(reveal>.8){b(u-4,21,2,2,'#ec9886');b(u+2,21,2,2,'#ec9886')}
  }
  function claws(){
   const [a,z,hi]=[['#754735','#cda16a','#f7d39b'],['#833f2f','#d48347','#fcd78a'],
    ['#413241','#826e70','#c1b29d'],['#984529','#e69e4d','#ffe1a5'],['#914928','#df9d5c','#fbd698']][v];
   const {angle,near,far}=pose;
   function arm({x,y,ex,ey,px,py},behind){
    const fur=behind?a:z;
    for(const [r,col] of [[3,ink],[2,fur]]){
     stroke(x,y,ex,ey,r,col);
     stroke(ex,ey,px,py,r,col);
     o(px+1,py,r,r,col)
    }
    if(!behind){
     o(x,y,3,z);
     l(ex-1,ey+1,px,py+1,a);
     l(ex,ey-1,px,py-1,hi);
     l(x-1,y-1,ex-1,ey-1,hi);
     if(v!==2&&v!==4){
      b(x-2,y,2,2,ink);b(ex-1,ey,2,1,ink);
      l((ex+px)/2,(ey+py)/2-1,(ex+px)/2+1,(ey+py)/2+1,bark)
     }
    }
    b(px,py+1,3,1,behind?bark:hi);
    if(k<.6){
     b(px,py+2,4,1,ink);b(px+2,py,2,2,fur);d(px+2,py+1,a)
    }
    if(k>.97)for(let i=-1;i<=1;i+=2)l(px+2,py+i-1,px+3,py+i,behind?'#d5a578':cream)
   }
   arm(far,true);
   piece(0,7,32,h);
   turn(24,16,angle,()=>{
    piece(18,0,42,21);piece(42,7,53,20);
    turn(53,13,-.7*angle,()=>piece(49,0,w,19),0,-2*k)
   });
   arm(near,false)
  }
  function browse(){
   const a=v?.11:.08;
   if(v){
    piece(0,20,37,h);piece(37,23,w,h);
    turn(42,20,k*(a+chew*.038),()=>{piece(26,0,w,19);piece(36,19,w,24)})
   }else head(37,25,k*(a+chew*.038));
   if(k>.42){
    const u=w-4,j=round((v?22:21)+chew);
    leaf(u,j,1.32+.23*chew,round(7-3*pulse));
    b(u,j,3,1,'#442937')
   }
  }
  function scent(){
   const j=[25,17,32,32][v],a=[.86,.47,.56,.66][v];
   if(v===0){
    piece(0,0,44,h);piece(44,13,51,h);piece(51,24,w,h);
    stroke(46,17,53+4*k,15+7*k,5,'#b45334','#d88a54');
    turn(52,14,k*(a+.035*sin(t*9)),()=>{piece(44,0,w,10);piece(50,10,w,22)},4*k,6*k)
   }else head(51,j,k*(a+.045*sin(t*9)),k);
   if(v>1){
    const u=52+k*(4+sin(t*10)*4);
    stroke(49,base-6,u,base-1,2,ink,'#655365');l(u,base-1,u+2,base,cream)
   }
  }
  function snake(){
   // A cabeça acompanha o pescoço. A língua bifurcada tem dois pulsos por ciclo.
   const dx=4*k,dy=-k*(5+sway);
   stroke(44,14,45+dx,9+dy,4,bark);stroke(44,14,45+dx,9+dy,3,'#bf8256',gold);
   piece(0,0,39,h);piece(39,15,w,h);
   turn(43,10,-.068*k,()=>{
    piece(38,0,64,15);
    const f=k*(.62+.38*cos(t*13)),u=63+round(10*f),j=11+round(2*sin(t*7));
    if(f>.12){
     l(62,11,u,j,'#b72c40');l(62,10,u,j-1,'#fa7363');
     l(u,j,u+3,j+2,'#ce3045');l(u,j-1,u+3,j-3,'#ce3045')
    }
   },dx,dy)
  }
  function canopy(){
   piece();
   const coat=['#953727','#493032','#5a4c47','#42323a'][v];
   const lit=['#d95e2b','#ba8345','#ab9072','#917360'][v];
   const ux=v===1?57+4*k:handX,uy=v===1?38-15*k+chew:handY;
   if(v===1){
    stroke(56,32,ux+3,uy-1,2,ink);
    berry(ux+1,uy-1,5);o(ux+2,uy-3,round(1+k*2),2,'#ffda73');d(ux+1,uy-4,bark)
   }
   const elbowX=(ux+w-23)*.5-2,elbowY=(uy+h-19)*.5+6;
   for(const [r,col] of [[4,ink],[3,coat]]){
    stroke(w-22,h-21,elbowX,elbowY,r,col,r===3?lit:null);
    stroke(elbowX,elbowY,ux,uy,r-1,col,r===3?lit:null)
   }
   o(ux,uy,2,2,ink);
   for(let i=0;i<3;i++)l(ux,uy+i-2,ux+2,uy+i-2,lit);
   if(v===2&&k>.8)d(ux+1,uy-2,'#ffd358')
  }
  function food(){
   const j=kind==='snack'?h-3:h-4;
   const cut=w-(kind==='graze'?17:16);
   const a=kind==='insect'?(v===0?.16:.29):kind==='graze'?.18:.085;
   if(kind==='graze'&&v){
    piece(0,18,26,h);piece(26,25,w,h);
    turn(34,22,.14*k,()=>{piece(0,0,w,18);piece(24,18,w,26)})
   }else head(cut-5,j,k*(a+.048*sin(t*9)),k);
   if(kind==='insect')return;
   const u=w-4,J=round((kind==='snack'?biteY:v?28:18)+k*2+chew);
   if(kind==='graze'){
    const end=w+9-k*7+chew;
    l(end,base,u,J,shade,2);l(end,base,u,J,light);
    if(v)leaf(u,J,1.05+.3*chew,9);else l(u,J,u-5,J+4+chew,lime,2);
    return
   }
   const U=w-5+round(4*(1-k)),Y=round(base-(base-J)*k);
   if(v===0||v===5)berry(U,Y,v===0?3:4);
   else if(v===3){
    l(U,Y,U+10,Y-3,wood,3);l(U,Y,U+10,Y-3,gold);
    for(let i=0;i<3;i++)o(U+i*3,Y+1-i,1,1,'#91402d')
   }else{
    o(U,Y,3,2,bark);o(U,Y-1,2,1,gold);
    l(U-1,Y+1,U+1,Y-1,cream);
    if(v===2&&k>.88)l(U,Y+2,U+4+chew,Y+1,wood)
   }
   for(let i=0;i<2;i++){
    l(w-14+i*3,h-5,U-3+i*3,Y+1,ink,2);
    l(w-13+i*3,h-5,U-3+i*3,Y,'#f5a881')
   }
  }
  function nightjar(){
   turn(29,16,.38*k,()=>piece(0,0,29,19));
   turn(27,20,-.145*k,()=>piece(0,19,29,h));
   piece(26,0,w,h);
  }
  function wing(u,j,a,size,tones){
   turn(u,j,a,()=>{
    for(let i=0;i<7;i++){
     const U=u-size+1.7*i,J=j-6+i*2.1;
     stroke(u,j,U,J,2,ink);stroke(u,j,U,J,1,tones[0],i%2?tones[1]:cream)
    }
    o(u-4,j,7,5,tones[0]);o(u-5,j-2,6,3,tones[1]);
    for(let i=0;i<5;i++)l(u-3-i*2,j-4+i%2,u-i*2,j-2+i%2,tones[2])
   })
  }
  function perch(){
   const u=v===2?23:34;
   if(v===4){
    piece(0,0,w,35);piece(0,35,30,h);
    turn(34,35,-.71*k,()=>piece(30,35,w,h),0,-k*2)
   }else{
    piece(0,14,w,h);
    turn(u,13,[-.15,.58,-.38,.13,0,-.18][v]*k+.025*sway,()=>piece(0,0,w,16))
   }
   if(v===0){
    for(let i=0;i<5;i++)l(34+i*2,3,23+i*2,6-i-6*k,ink,2)
   }
   if((v===3||v===5)&&k>.02){
    const a=v===3?.32:.66;
    wing(29,21,-.92+k*(a+.13*sway),24+v,v===3?['#25354c','#506681','#93aacc']:['#171e33','#313c54','#7284a2'])
   }
  }
  function swim(){
   const top=v===0?6:0,high=top+16;
   c.save();c.beginPath();c.rect(-40,-50,160,base+51);c.clip();
   c.translate(0,duckY);
   turn(28,22+top,(v===4?.14:.04)*dip,()=>{
    piece(0,0,35,h);piece(35,high,48,h);
    turn(37,high,duckDip,()=>{piece(34,0,w,high+1)},0,dip*(v===0?2:1));
    if(v===3&&k>.04)wing(30,18,k*(.48+.73*pulse),24,['#273045','#96432e','#d48848'])
   });
   c.restore()
  }
  function subject(){
   switch(kind){
    case 'daily':
     if(water){
      c.save();c.beginPath();c.rect(-40,-50,160,base+51);c.clip();
      c.translate(0,bob);piece();c.restore()
     }else piece();
     break;
    case 'burrow':burrow();break;
    case 'wolf':wolf();break;
    case 'pouch':pouch();break;
    case 'claws':claws();break;
    case 'browse':browse();break;
    case 'scent':scent();break;
    case 'snake':snake();break;
    case 'canopy':canopy();break;
    case 'snack':case 'insect':case 'graze':food();break;
    case 'nightjar':nightjar();break;
    case 'perch':perch();break;
    case 'water':swim();break
   }
  }
  function foreground(){
   if(kind==='burrow'){
    earth(34,h+5);if(k>.1)scatter(48,h+2,34,7,k)
   }
   if(pose&&k>.98&&!reduced&&pose.cycle>0&&pose.cycle<2){
    for(const paw of [pose.near,pose.far]){
     const f=(paw.phase%1-.26)*2;
     if(f>0&&f<1){
      const j=paw.high+pose.travel;
      b(pose.trunk-2-f*5,j+(base-j)*f*f,2,1,gold);
      d(pose.trunk+2-f*3,j+3+(base-j)*f*f,wood)
     }
    }
   }
   if(kind==='scent'&&v===3&&k>.2)scatter(w-8,base,14,4,k);
   if(water){
    ripples(30,base+1,30);ripples(57,base+1,10);
    if(k>.4&&(dip>.7||v===2||v===3)&&!reduced)for(let i=0;i<(v===2||v===3?12:4);i++){
     const f=(t*1.75+i*.121)%1,u=v===3||v===2?i%2?41:18:53;
     const U=u+f*(i%2?-1:1)*(9+i),J=base-k*(4+i*.9)*4*f*(1-f);
     b(U,J,1,2,'#7dd9df');d(U,J,cream)
    }
   }
  }
  clear();backdrop();place();
  clear();subject();
  if(measure)measure(ctx,flip,place);else place();
  clear();foreground();place();
  return y
 }
 function limparTelas(){raw=null;layer=null}
 return Object.freeze({actions,has,plan,draw,casual,felinePose,limparTelas})
})();
