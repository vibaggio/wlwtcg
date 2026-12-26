// Os índices 0–5 continuam disponíveis para os mapas de referência.
// Em saída livre, a chave é sorteada uma vez e só entra no histórico ao chegar.
const WLTerrenos=(()=>{
 const last=new Map();
 const names=['Rio','Riacho','Lago'];
 function next(trail){
  const previous=last.get(trail),n=crypto.getRandomValues(new Uint32Array(1))[0];
  const kind=previous?((previous.kind+1+(n&1))%3):n%3;
  const side=previous?-previous.side:(n&8?1:-1);
  return 6+12*(n>>>4)+kind+(side===1?3:0)+(n&4?6:0)
 }
 function remember(trail,map){if(map.geo)last.set(trail,{kind:map.geo.kind,side:map.geo.side})}
 // Cartografia em pixels, com a mesma proporção do atlas e grade de 3 px.
 // As duas margens são tabeladas antes da pintura e servem também à colisão.
 function geometry(key,biome,wet,trail){
  const width=990,height=690,N=key-6,kind=N%3,side=N%6<3?-1:1,up=N%12<6?-1:1;
  const rand=rnd(Math.imul(key,1597334677)^Math.imul(biome+1,1779033703));
  const pick=(min,max)=>min+Math.floor(rand()*(max-min+1));
  const {sin,cos,round,abs}=Math;
  const sx=495+pick(-37,37),sy=345+pick(-38,38);
  const base=sx-side*pick(55,102),ty=sy+(rand()<.56?-1:1)*pick(34,75);
  const bx=sx+side*pick(195,233),by=sy+up*pick(53,149);
  const creek=kind===1,lake=kind===2,wide=biome===0||biome===3;
  const half=creek?pick(8,12)+wet*2:lake?pick(13,18)+wet*3:pick(22,30)+(wide?5:0)+wet*(wide?8:4);
  const wave=rand()*6.28,phase=rand()*6.28,stretch=pick(37,67),amp=pick(23,45);
  const cy=by-up*203,rx=pick(79,100)+wet*7,ry=pick(121,148);
  const rows=[],mid=[];
  const smooth=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
  for(let y=0;y<height;y++){
   const dy=y-by,envelope=smooth((abs(dy)-12)/74);
   // Rio mais largo, riacho sinuoso ou lago com entrada e vazão estreitas.
   const bend=amp*sin(dy/stretch+wave)+10*cos(y/19+phase)+(creek?13*sin(y/12+wave):0);
   const bulge=lake?Math.max(0,1-((y-cy)/ry)**2)**.72:0;
   const center=bx+envelope*(bend*(1-.8*bulge)+side*bulge*12);
   const r=half+envelope*((creek?1.6:4)*sin(y/21+phase)+1.3*cos(y/7));
   const jag=envelope*(creek?1.4:3);
   const a=round(center-r-bulge*(rx+10*sin(y/23+wave))+jag*sin(y/10));
   const b=round(center+r+bulge*(rx+9*cos(y/17+phase))+jag*cos(y/8));
   rows.push([a,b]);mid.push(round((a+b)*.5))
  }
  const row=y=>clamp(round(y),0,height-1);
  const river=y=>mid[row(y)],banks=y=>rows[row(y)];
  const bri=[bx-half-12,bx+half+12];
  const span=abs(bx-sx),rise=span-half-27;
  const roadAngle=rand()*6.28,turn=pick(16,35),wobble=pick(6,14);
  const x1=y=>sx+round(8*sin((y-sy)/18)+turn*(sin((y-sy)/60+roadAngle)-sin(roadAngle)));
  const y1=x=>{
   const d=(x-sx)*side;
   if(d<0)return sy+round(wobble*sin(d/34)+.11*d*up);
   if(d<rise)return sy+round((by-sy)*smooth(d/rise)+sin(2*Math.PI*d/rise)*4);
   if(d<span+half+20)return by;
   const z=d-span-half-20;
   return by+round(wobble*sin(z/37)+.13*up*z)
  };
  // Curvas secundárias nos dois lados do curso d'água e acesso à porta.
  const west=sx-side*pick(211,303),north=sy-up*pick(158,212);
  const paths=Array.from({length:height},(_,y)=>{
   const [a,b]=rows[y];
   return [west+round(25*sin(y/58+wave)),(side===1?b:a)+side*round(58+18*cos(y/41+phase))];
  });
  const axis=Array.from({length:height},(_,y)=>x1(y));
  const cross=Array.from({length:width},(_,x)=>north+round(17*sin(x/48+phase)+4*cos(x/17)));
  const door=Array.from({length:width},(_,x)=>{
   const f=(x-sx)/(base-sx);
   return f<0||f>1?-1000:sy+round((ty+12-sy)*smooth(f)+sin(f*Math.PI)*7)
  });
  function path(x,y,dist){
   const p=paths[y];
   dist=Math.min(dist,abs(x-p[0])-6,abs(x-p[1])-6,abs(y-door[x])-5);
   if((x-p[0])*side>=0&&(x-axis[y])*side<=0)dist=Math.min(dist,abs(y-cross[x])-6);
   return dist
  }
  return {kind,name:names[kind],side,width,height,sx,sy,base,ty,by,bx,half,bri,river,banks,x1,y1,path,cy,
   hut:rand()<.57,flowers:rand()<.55,phase}
 }
 // Vista da cabana em escala nativa. A varanda fica voltada para o acesso.
 function cabin(ctx,x,y,biome){
  const {b,l,o,d}=pixels(ctx),edge='#382b2c',timber='#86432a',sun='#f7c675';
  const roof=[['#853b32','#c35d3e','#f68e4c'],['#345452','#457c71','#80ab83'],
   ['#613d37','#a54a32','#df7142']][biome%3];
  o(x+2,y+3,35,6,'#344d30');o(x,y+2,29,5,'#62452e');
  b(x-24,y-26,49,27,edge);
  for(let i=0;i<6;i++){
   const j=y-24+4*i;
   b(x-23,j,47,3,timber);b(x-22,j,33,2,i%2?'#cb7a3c':'#da8846');
   b(x+11,j,12,2,'#a45c34');b(x-23,j,2,2,sun)
  }
  for(const u of [-23,9,22]){b(x+u,y-24,3,26,edge);b(x+u,y-22,1,22,'#ecac65')}
  b(x-16,y-18,13,19,edge);b(x-15,y-16,9,16,'#201c29');b(x-6,y-16,2,15,'#b55e32');
  d(x-6,y-8,sun);
  for(const u of [-1,13]){
   b(x+u,y-17,9,10,edge);b(x+u+1,y-16,7,7,'#f5a745');b(x+u+1,y-16,7,3,'#ffe79a');
   b(x+u+4,y-16,1,8,timber);b(x+u,y-13,8,1,timber);b(x+u-1,y-8,11,2,'#603b2c')
  }
  b(x+12,y-44,7,15,edge);b(x+13,y-43,4,10,'#bd8555');b(x+11,y-45,9,3,edge);
  for(let j=0;j<17;j++){
   const a=x-11-j,u=x+15+round(j*.84),v=y-39+j;
   b(a-1,v,u-a+3,3,edge);b(a,v,u-a+1,1,roof[j%4===3?0:1]);
   for(let i=0;i<6;i++)b(a+2+i*5+round(j*1.7),v,2,1,j%4===3?roof[0]:roof[2])
  }
  l(x-11,y-39,x-28,y-22,edge,2);l(x-10,y-39,x-27,y-22,sun);
  b(x-11,y-40,28,2,roof[2]);b(x-27,y-22,58,2,edge);
  for(let i=0;i<3;i++){b(x-20-i,y+i*2,23+i*2,3,edge);b(x-19-i,y+i*2,21+i*2,1,sun)}
  b(x+15,y-3,13,7,edge);b(x+16,y-2,11,4,'#b16235');b(x+16,y-2,11,1,sun);
  for(let i=0;i<8;i++){const u=x-26+i,j=y+3-(i%3)*2;l(x-24,y+3,u,j-3,'#47753c',2);d(u,j-3,i%2?sun:'#ff9c6d')}
 }
 // As margens seguem a máscara de água. Os detalhes ficam fora do tabuleiro.
 function banksArt(g,p,m,t,rows){
  const {b,linha,oval,capim}=g,{kind,phase,by}=m.geo;
  const r=rnd(m.variante^0x268e71),pick=n=>Math.floor(r()*n);
  const dry=t==='scrub'||t==='savanna';
  for(let y=13;y<rows.length-12;y+=5+pick(9)){
   if(Math.abs(y-by)<26)continue;
   const [a,z]=rows[y],width=z-a;
   const side=r()<.5?1:-1,x=side===1?a+4:z-4;
   if(kind===1){
    // Pequenas corredeiras com uma borda de espuma corrente.
    if(width>15&&r()<.58){
     const u=x+side*pick(4);
     oval(u,y,4,2,p.f);oval(u,y-1,3,2,p.casca);b(u-2,y-2,4,1,p.veio);
     b(u-3,y+2,6,1,p.brilho);b(u-1,y+4,3,1,p.r)
    }
    if(!dry&&r()<.6)capim(x-side*6,y,5+pick(5));
   }else if(kind===2&&width>59){
    // Reflexos rasos, ilhas de folhas e concentrações de juncos.
    for(let i=0;i<4;i++){
     const u=a+9+pick(width-34),v=y+pick(6);
     if(u<=rows[v][0]+4||u+17>=rows[v][1]-3)continue;
     b(u,v,3+pick(12),1,i?p.r:p.brilho)
    }
    if(!dry&&r()<.6)for(let j=0;j<4;j++){
     const u=x+side*(6+pick(14)),v=y+pick(6);
     if(u<rows[v][0]+7||u>rows[v][1]-7)continue;
     oval(u,v+1,5,2,p.f);oval(u,v,5,2,p.d);oval(u,v-1,4,1,p.v);
     b(u-2,v-2,3,1,p.l);b(u+1,v,3,1,p.f);
     if(j===2){b(u-2,v-3,5,2,'#ffb7b6');b(u-1,v-5,2,3,'#fff4cf');b(u,v-3,1,1,'#f19743')}
    }
   }else if(width>28){
    const u=x+side*4;
    for(let j=0;j<3;j++)b(u-3+Math.round(3*Math.sin(y+phase+j)),y+j*2,3+pick(6),1,j?p.r:p.brilho)
   }
   if(r()<.32){
    for(let i=-2;i<=2;i++){
     const u=x-side*3+i,v=y-4-pick(7);
     linha(x-side*3,y,u+i,v,p.d,2);linha(x-side*3,y,u+i,v,p.v);
     if(i%2)b(u+i,v-2,1,4,p.veio)
    }
   }
  }
 }
 return Object.freeze({next,remember,geometry,cabin,banksArt})
})();
