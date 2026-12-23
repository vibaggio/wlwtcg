// 320 × 120 · deterministic season plates, five successive changes after the dry landscape.
window.EmaeCycleArt=(canvas,id,phase)=>{
 'use strict';
 const g=canvas.getContext('2d');
 if(drawSecondSeason(g,id,phase))return;
 const water=id==='aguas',dry=id==='chuvas',amazon=id==='igapo',mist=id==='neblina',gold=id==='veredas',south=id==='voos';
 const greens=['#986d44','#a57841','#759147','#548442','#397641','#276141'];
 const sky={aguas:['#4eacbe','#fff0ad','#ffac6d'],chuvas:['#7d849f','#f2c390','#ff8d66'],igapo:['#40999d','#bde4bc','#ffe8a8'],
  neblina:['#5984a9','#b3dcdd','#fff8ba'],veredas:['#cf7163','#ffb55f','#ffec93'],voos:['#6f75b3','#f4aad0','#ffe299']}[id];
 let seed=71;
 function rand(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function line(x,y,u,v,c,w=1){const d=Math.max(1,Math.abs(u-x),Math.abs(v-y));for(let j=0;j<=d;j++)rect(x+j*(u-x)/d,y+j*(v-y)/d,w,w,c)}
 function oval(x,y,w,h,c){for(let j=-h;j<=h;j++){let a=Math.floor(w*Math.sqrt(1-j*j/(h+.3)**2));rect(x-a,y+j,2*a+1,1,c)}}
 function crown(x,y,w,shade,lit){
   oval(x,y,w,Math.max(2,Math.floor(.46*w)),shade);
   for(let j=0;j<w*2;j++){
    const dx=rand(w*2)-w,dy=Math.floor(Math.sqrt(w*w-dx*dx)*.45);
    rect(x+dx,y-dy+rand(dy+1)-1,2+rand(5),1+rand(3),j%4?lit:shade)
   }
 }
 const grad=g.createLinearGradient(0,0,0,69);
 sky.forEach((c,i)=>grad.addColorStop(i/2,c));rect(0,0,320,120,grad);
 const sun=south?203:mist?170:218;
 oval(sun,31,17,17,'#fffae250');oval(sun,31,14,14,'#fffbd9');
 for(let j=0;j<9;j++){
  const x=rand(290),y=rand(35)+6;
  for(let i=0;i<6;i++)rect(x+rand(19),y+rand(5),6+rand(18),2,sky[2]+'b7');
  rect(x-3,y+6,44,1,'#fff9d391')
 }
 for(let j=0;j<3;j++){
   const col=(mist?['#7393a0','#50848c','#295767']:dry||gold?['#dd8855','#b26242','#764547']:south?['#af7491','#775e83','#48486b']:['#8aa481','#507b6d','#315958'])[j];
   for(let x=0;x<320;x++){
    const cliff=(dry||gold)&&j===0&&(x<67||x>269);
    const y=cliff?28+Math.floor(x/28)%3*4:Math.floor(47+j*8+(mist?11:4)*Math.sin(x*.042+j)+4*Math.sin(.083*x+j*3))-rand(2);
    rect(x,y,1,78-y,col)
   }
 }
 if(amazon||mist)for(let i=0;i<40;i++){
  let x=i*9,y=47+rand(16);rect(x,y,2,69-y,'#254b4a');crown(x,y,7+rand(9),'#26534c','#467967')
 }
 if(mist)for(let j=0;j<14;j++)rect(rand(240),39+rand(23),25+rand(88),2,'#eaffff70');
 rect(0,67,320,54,dry&&phase<2?'#d2804e':greens[phase]);
 for(let j=0;j<690;j++){
   let x=rand(320),y=67+rand(53);
   rect(x,y,2+rand(8),1,j%3?'#e7be5964':'#6736304a')
 }
 // O leito seco ganha água aos poucos, sem trocar a posição das margens.
 if(water){
  for(let k=0;k<53;k++){
   const y=67+k,x=178+Math.sin(k/11)*24,w=3+k*.44;
   const tone=phase===0?'#764732':phase===1?'#8c7048':'#306863';
   rect(x-w,y,2*w,1,tone);
   if(phase>=1&&(phase>1||k%17>6)){
    rect(x-w+2,y,2*w-4,1,k<21?'#8ccbc1':'#4f9997');
    rect(x+Math.sin(k*7)*(w-4),y,4,1,'#ffe5ab')
   }else if(k%6===0)line(x-6,y,x+6,y-2,'#b78651');
  }
 }
 if(phase>=1){
   for(let j=0;j<10;j++)oval(35+rand(240),74+rand(39),8+rand(21),2+rand(3),phase<3?'#90b5a6':'#72ab9c')
 }
 if(phase>=3){
   for(let j=0;j<=53;j++){
     const mid=178+Math.sin(j/11)*24,span=(dry?5:gold?8:23)+(j*(dry?.38:gold?.45:1.04))+(phase===5?14:0);
     rect(mid-span,67+j,2*span,1,j<9?'#9ad5c4':j<23?'#68afa5':'#337f84');
     for(let i=0;i<9;i++)rect(mid-span+rand(2*span-4),67+j,1+rand(8),1,i%3?'#a7d6b667':'#1842646b');
     if(Math.abs(mid-sun)<span)rect(sun-14+rand(16),67+j,rand(11)+4,1,'#ffe296')
   }
 }
 function tree(x,y,h){
   const ink='#352e2b';let top=y-h;
   line(x,y,x-4,top+17,ink,5);line(x-4,top+16,x+5,top+4,ink,4);line(x+1,y,x-3,top+18,'#804934');
   const color=phase>=4&&(gold||dry)?(gold?'#ffb321':'#de4f53'):phase>=2?'#43843f':'#a97933';
   for(let i=-2;i<=2;i++){
    const a=x+i*13,b=top+Math.abs(i)*5+rand(6);
    line(x-2,top+24,a,b,ink,3);
    if(!dry||phase>=2)crown(a,b,15,phase>=4&&gold?'#d7751e':'#234639',color);
    if(phase>=4)for(let j=0;j<18;j++)rect(a-13+rand(25),b-8+rand(8),2,1,dry?'#ff9475':gold?'#fff548':'#91bc4d')
   }
 }
 function palm(x,y,height){
  const top=y-height;
  line(x,y,x+3,top+11,'#40312a',4);line(x+3,top+11,x,top,'#40312a',4);
  for(let j=0;j<12;j++){
    const width=9+rand(20),sign=j%2?1:-1,z=rand(16);
    for(let i=0;i<width;i++){
     const a=x+i*sign,b=top-Math.sin(i/width*2.9)*9+i/width*z;
     line(a,b,a+sign*2,b+2+rand(5),j<6?'#194237':phase>=2?'#397237':'#70593a')
    }
  }
 }
 if(gold||water){palm(262,81,36);palm(278,81,27)}
 if(mist&&phase>=2){rect(114,50,9,23,'#87c8c5');rect(117,50,4,22,'#daf5de');oval(120,72,13,2,'#cfefdb')}
 if(amazon){tree(274,84,58);tree(88,79,46);palm(16,100,57)}
 if(!south)tree(gold?51:40,102,75);
 if(!gold&&!dry&&!south)tree(307,105,72);
 if(dry){
   for(let x of [11,80,277,300]){
     let y=60+rand(25);rect(x,y,6,102-y,'#294c3c');rect(x+1,y,2,101-y,'#91a244');
     for(let k of [-1,1]){rect(x+k*9,y+10,4,15,'#305639');line(x+k*9,y+25,x,y+27,'#305639',4)}
     if(phase>3)oval(x+2,y,4,3,'#ffd976')
   }
   if(phase===1||phase===2)for(let i=0;i<110;i++){const x=rand(320),y=rand(80);line(x,y,x-2,y+5,'#d6f8ff90')}
 }
 if(south){
   for(let x=0;x<126;x+=20){rect(x,75,4,19,'#5b4231');line(x,79,x+20,79,'#413635');line(x,86,x+20,86,'#413635')}
 }
 for(let i=0;i<280;i++){
   const x=rand(2)?rand(110):239+rand(81),y=90+rand(31),h=rand(south?30:13)+4;
   line(x,y,x-5,y-h,phase>=2?'#254e31':'#6d482a');
   line(x,y,x+4,y-h,phase>=2?'#84af44':'#e4ad49');
   if(south&&phase>=2)line(x-5,y-h,x-2,y-h-5,'#ffebbf',2);
   if(phase>=4&&i%4===0)oval(x+3,y-h,2,1,i%3?'#ffd654':'#ed7952')
 }
 if(phase>=4){
   for(let j=0;j<(south?18:6);j++){
     const x=85+j*7,y=19+Math.abs(j-8)*2+rand(5);
     line(x-4,y-2,x,y,'#29373c');line(x,y,x+3,y-3,'#29373c')
   }
   if(water||amazon)for(let i=0;i<10;i++){
     let x=124+rand(73),y=96+rand(22);
     oval(x,y,7,2,'#184536');oval(x,y-1,6,2,'#79b555');
     if(i%2===0){oval(x,y-3,4,2,'#fbe5ca');rect(x-1,y-5,3,2,'#fff9d6')}
   }
 }
 if(water&&phase>=2){
   for(let k=0;k<18;k++){
     const x=111+Math.round(Math.sin(k*5)*14),y=86+k;
     line(x,y,x+Math.sin(k)*4,y-4-(k%7),'#31582e');
     if(k%3===0)rect(x-1,y-11,2,5,'#d89035')
   }
 }
 if(phase===5){
   if(water){
    // Tuiuiús com bico escuro, colar vermelho e reflexos na cheia.
    for(const [x,y,s] of [[224,83,-1],[188,91,1]]){
     oval(x,y+17,12,2,'#195660');
     for(let d of [-3,3]){
       line(x+d,y+3,x+d-1,y+16,'#212a33',1);
       line(x+d-1,y+15,x+d+s*3,y+16,'#212a33');
       rect(x+d-1,y+19,2,3,'#173a42')
     }
     oval(x,y,12,6,'#c9dcd0');oval(x,y-2,11,5,'#fffde3');
     for(let d=0;d<4;d++)line(x-s*(d*2),y-1,x-s*(13-d),y+3-d,'#e7e5cc');
     const n=x+s*8;
     line(n-1,y-3,n-2,y-16,'#21252b',4);
     rect(n-1,y-10,4,5,'#ef5241');rect(n,y-10,1,4,'#ff9c61');
     oval(n,y-17,3,3,'#182731');rect(n+s,y-18,1,1,'#ffe7ae');
     line(n+s*2,y-17,n+s*15,y-14,'#142229');
     line(n+s*2,y-16,n+s*12,y-14,'#142229');
     rect(x-9,y+20,13,1,'#abd7bd');rect(x+2,y+22,8,1,'#82cbba')
    }
   }else if(mist||south){
    for(let x of [213,231]){
     for(let k of [0,4])line(x+k,92,x+k,106,'#2b3335');
     oval(x,90,10,5,'#faf4dd');line(x-7,90,x-7,76,'#fff9df',3);
     line(x-7,76,x-17,75,'#ffad39',2)
    }
   }else if(dry){
    for(let i=0;i<9;i++){
     const x=92+i*14,y=22+Math.abs(4-i)*5;
     for(let s of [-1,1])line(x,y,x+s*6,y-3-(i%3),'#264841',2);
     line(x,y,x-3,y+6,'#456c3d');rect(x,y,2,3,'#f5cb57')
    }
   }else for(let j=0;j<5;j++){
    let x=85+j*24,y=25+rand(25);line(x,y,x+7,y-7,'#296689',3);line(x,y,x-7,y-6,'#d73d32',2);line(x,y,x+4,y+8,'#d16c21',2);rect(x-3,y,5,2,'#f3be38')
   }
   for(let j=0;j<15;j++){const x=78+rand(161),y=71+rand(42);rect(x-1,y,3,1,'#ffedb0');rect(x,y-1,1,3,'#fffde4')}
 }

// Six independent second-season plates. Draw native pixels, retaining the same
// horizon, vegetation and terrain for every milestone of a given expedition.
function drawSecondSeason(g,id,p){
 const cfg={
  vazante:['#6da8be','#ffe0a8','#f9bb76','#718c7d','#396857','#377965','#9da85d'],
  orvalho:['#627fa8','#b9ddd1','#f7dbad','#6a9498','#396573','#235743','#49794b'],
  castanhas:['#57897c','#c4d99c','#ffeda2','#608965','#31594b','#2c5636','#698541'],
  florada:['#8878a4','#f4a697','#ffe09a','#bb785a','#904e42','#ad7036','#e3a34b'],
  luar:['#131837','#403870','#cc7875','#603d63','#3c2b49','#392743','#8a5056'],
  campinas:['#528ab0','#a6c9da','#ffecbc','#7b9994','#627959','#648045','#cda150']
 };
 const idx=Object.keys(cfg).indexOf(id);
 if(idx<0)return false;
 const [zen,sky,sun,far,near,soil,leaf]=cfg[id],ink='#172936',cream='#ffefc8';
 const bay=idx===0,fog=idx===1,grove=idx===2,bloom=idx===3,dark=idx===4,hill=idx===5;
 let seed=4721+idx*399;
 const rand=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function line(x,y,a,b,c,w=1){
  const n=Math.ceil(Math.max(1,Math.abs(x-a),Math.abs(y-b)));
  for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
 }
 function oval(x,y,w,h,c){
  for(let i=-h;i<=h;i++){const b=Math.round(w*Math.sqrt(1-(i/(h+.2))**2));box(x-b,y+i,b*2+1,1,c)}
 }
 function sparkle(x,y,c){box(x-2,y,5,1,c);box(x,y-2,1,5,c);box(x,y,1,1,'#fff')}
 function leaves(x,y,w,h,c,a){
  oval(x,y,w,h,c);
  for(let i=0;i<34;i++){
   const dx=rand(2*w)-w;box(x+dx,y-rand(h)+Math.floor(dx*dx/w/3),rand(6)+2,rand(3)+1,i%4? a:c)
  }
 }
 const gradient=g.createLinearGradient(0,0,0,69);
 [zen,sky,sun].forEach((c,i)=>gradient.addColorStop(i/2,c));box(0,0,320,120,gradient);
 const sx=[205,122,196,198,108,231][idx];
 if(!dark||p>=2){
  oval(sx,30,19,19,'#ffffe125');oval(sx,30,15,15,'#fffbe350');oval(sx,30,12,12,cream);
  if(dark){oval(sx-4,26,3,2,'#e5cda7');oval(sx+3,33,4,3,'#eedabb')}
 }
 for(let i=0;i<59;i++){
  let x=rand(320),y=rand(39);
  if(dark&&p>=1&&Math.abs(x-sx)>21){if(i%11===0)sparkle(x,y,'#d4e3ff66');else box(x,y,1,1,cream)}
  if(!dark&&i<16)for(let j=0;j<4;j++)box(x+rand(17),y+rand(6),9+rand(30),1+rand(2),'#fff5e454')
 }
 for(let j=0;j<3;j++){
  const color=[far,near,soil][j],amp=fog?18:dark||bloom?9:bay?2:6;
  for(let x=0;x<320;x++){
   const y=Math.round(45+j*12+Math.sin(x/31+idx+2*j)*amp+Math.sin(x/14+j)*amp*.42)-rand(2);
   const edge=dark&&j===1&&(x>240||x<60)?30+Math.floor(x/27)%3*5:y;
   box(x,edge,1,120-edge,color);
   if(j===2)box(x,edge,1,1+rand(3),hill&&p>0?'#97ac59':leaf)
  }
  if(fog&&p>=1&&j<2)for(let i=0;i<12;i++)box((i*71)%280,45+j*11+i%5,30+i*3,2,'#e0fcf751')
 }
 if(grove||fog||bay){
  for(let i=0;i<34;i++){
   const x=i*10,y=44+rand(18);
   box(x,y,3,76-y,near);leaves(x,y,9+rand(9),7,near,grove?'#548353':'#477c61')
  }
 }
 if(fog&&p>=2)for(let x of [95,99,105]){
  line(x,52,x-5,81,'#97c9ce',4);line(x,52,x-5,81,'#e5f8e6',1);oval(x-4,81,9,2,'#beeadc')
 }
 if(grove&&p>=1)for(let x of [118,163,169,237]){
  for(let i=0;i<78;i++)box(x-i*.5,i,15,1,'#fff3b51c')
 }
 for(let y=72;y<120;y++){
  const stream=bay||fog,span=bay?182-Math.min(p,2)*y*.26:fog?10+(y-72)*.52:0;
  const mid=bay?155+Math.cos(y/6)*12:95+(y-72)*.8+7*Math.sin(y/6);
  if(bay&&p>=2)box(0,y,320,1,'#daa769');
  if(stream)box(mid-span,y,2*span,1,y<79?'#8dc9bf':y<98?'#529e9e':'#287284');
  for(let j=0;j<31;j++){
   let x=rand(317);box(x,y,2+rand(7),1,Math.abs(mid-x)<span?(Math.abs(x-sx)<16?'#ffe299':'#cceccd65'):(j%2?'#ffe89a59':'#35283742'))
  }
 }
 function tree(x,y,h,w){
  const k=x+6,top=y-h;
  for(let i=-1;i<=1;i++){line(x,y-19,x+i*16,y,'#342d31',4);line(x+1,y-18,x+i*14,y-1,'#995f3e',1)}
  line(x,y-8,k,top+14,'#332f2b',8);line(x+5,y-10,k+4,top+14,'#9b6844',3);
  for(let j=-2;j<=2;j++){
   const dx=k+j*w/2,b=top+Math.abs(j)*5;
   line(k+2,top+27,dx,b,'#352e32',4);leaves(dx,b,w/2+6|0,9,'#174536',bloom?'#997336':'#437239')
  }
 }
 if(grove||fog||bay||bloom){
  tree(31,98,grove?94:67,grove?52:29);tree(283,94,grove?91:74,36);
  if(grove){
   tree(67,83,88,38);
   if(p>=2)for(let x of [50,71,222,245,269])for(let y=7;y<43+x%28;y++){
    const u=x+5*Math.sin(y/8);box(u,y,2,1,'#263d27');if(y%8===0)oval(u-2,y,3,2,'#87ac46')
   }
  }
 }
 if(dark)for(let [x,y,h] of [[34,105,70],[71,92,40],[259,102,60],[284,99,84]]){
   const top=y-h;
   box(x,top,8,h,'#173537');box(x+1,top,2,h,'#599080');box(x+5,top+1,1,h-2,'#396552');
   for(let k of [-1,1]){
    const a=x+k*12+1;box(a,top+13,5,15,'#234637');box(a,top+13,1,15,'#87a66b');line(a,top+27,x+2,top+32,'#24473a',4)
   }
   if(p>=3)oval(x+3,top-2,2,3,'#df9681');
   if(p>=4){for(let i=-2;i<=2;i++)line(x+2,top-3,x+i*3+2,top-9+Math.abs(i)*2,cream,3);oval(x+3,top-3,3,1,'#ffb74b')}
 }
 if(bay&&p>=3)for(let i=0;i<17;i++){
   const x=87+rand(80),y=86+rand(30);
   oval(x,y,8,2,'#284f39');oval(x,y-1,6,2,'#7fba51');
   if(i%2){line(x,y,x,y-7,'#468751');oval(x,y-8,3,4,'#c19fe7');box(x,y-9,2,2,cream)}
 }
 if(grove&&p>=3)for(let x of [114,122,149,242]){
  oval(x,99,8,5,'#402a22');oval(x-1,96,6,5,'#95552a');oval(x-3,94,3,2,'#dda054');
  if(p>=4)oval(x+8,103,3,1,'#f7c47b')
 }
 const field=bloom||hill;
 seed=2203+idx;
 for(let i=0;i<400;i++){
  const x=rand(320),y=85+rand(37),h=3+rand(field?15:10);
  if((!field&&x>72&&x<252)||(field&&x>127&&x<236&&y<113))continue;
  line(x,y,x-3,y-h,dark?'#162636':field&&p===0?'#974e31':'#395535');
  line(x,y,x+4,y-h+2,dark?'#6a5373':field&&p>=1?'#a3b83e':leaf);
  if(field&&p>=2)line(x+4,y-h+2,x+9,y-h,'#ffda8d',2);
  if(field&&p>=3&&i%5===0){oval(x-3,y-h-1,3,2,i%3?'#fff5de':'#fc7c67');box(x-4,y-h-1,2,2,'#ef9527')}
 }
 if(fog)for(let x of [33,65,243,290]){
  const y=87+x%29;
  for(let k=-4;k<=4;k++)line(x,y,x+k*6,y-30+Math.abs(k)*4,k%2?'#55843d':'#9dae46',4);
  if(p>=3)for(let k=0;k<7;k++)line(x,y-14-k*4,x+(k%2?6:-6),y-20-k*4,k%2?'#ff6b43':'#df2945',4);
  if(p>=4)sparkle(x+9,y-24,cream)
 }
 if((bay||hill)&&p>=4)for(let i=0;i<9;i++){
  const x=82+i*11,y=13+Math.abs(i-4)*3;
  line(x-4,y-3,x,y,hill?ink:cream);line(x,y,x+5,y-2,hill?ink:cream)
 }
 if(bloom&&p>=4)for(let x of [59,80,95,109,235,263]){
   const y=46+x%22;
   for(let k of [-1,1]){oval(x+k*3,y,3,4,ink);oval(x+k*3,y-1,2,2,'#ffb638');oval(x+k*2,y+4,2,2,'#dc4724')}
 }
 if(p===5){
   if(bay)for(let [x,y,m] of [[226,95,1],[250,98,.64],[263,89,.52]]){
    const w=Math.floor(15*m),a=x-w;
    oval(x,y,w,Math.round(w*.63),'#653d2b');oval(x,y-3,w-1,Math.floor(w*.48),'#aa693c');
    oval(a,y-6,Math.round(w*.65),Math.round(w*.55),'#ce8c4b');oval(a-1,y-12,2,2,'#714436');
    box(a-w*.58,y-6,3,2,ink);box(a-2,y-8,2,2,ink);box(a-5,y+6,2*w+8,3,'#5aa7a5');box(a+2,y+7,w,1,cream)
   }
   if(fog){
    line(205,61,237,66,ink);line(206,61,180,47,'#14625d',7);line(186,48,162,56,'#1d3845',4);
    for(let i=0;i<6;i++)line(191,52,167+i*5,30-i,i%2?'#204047':'#628da0',3);
    oval(204,61,7,6,'#218063');oval(201,65,5,3,'#fc7343');box(206,59,2,2,cream)
   }
   if(grove){
    for(let x of [178,201])line(x,91,x-4,103,ink,3);
    oval(186,85,20,11,'#673821');oval(182,81,15,8,'#b8652c');oval(202,79,10,8,'#d69547');
    oval(198,71,3,4,'#653929');oval(209,83,5,3,'#b77133');box(205,76,3,3,ink);box(213,81,2,2,ink)
   }
   if(bloom){
    for(let k=0;k<17;k++)line(165,80+k*.3,126+k,94+k*.64,k<5?'#625752':ink,3);
    for(let x of [169,190])line(x,86,x+2,104,'#c99e78',5);
    oval(180,82,23,12,'#a79a84');line(165,76,189,88,cream,6);line(165,78,190,90,ink,5);
    line(197,80,224,97,'#72625a',5);box(200,81,3,2,ink);box(225,98,4,2,ink)
   }
   if(dark)for(let [x,y,w] of [[180,29,24],[137,62,12],[209,53,13]]){
    for(let k of [-1,1])for(let i=0;i<w;i++){
     let top=y-i*.58+Math.sin(i/w*5)*2;
     box(x+k*i,top,1,Math.max(1,y-top+w*.34*(1-i/w)-Math.abs(Math.sin(i/w*7))*4),ink)
    }
    oval(x,y,3,5,ink);box(x-3,y-7,2,4,ink);box(x+2,y-7,2,4,ink)
   }
   if(hill)for(let [x,y,w] of [[164,78,17],[197,93,7],[216,96,6]]){
    for(let k of [-1,1])line(x+k*4,y+3,x+k*6,y+w+9,'#4c362a',2);
    oval(x,y,w,Math.round(.64*w),'#514d4d');oval(x-3,y-3,w-3,Math.round(.48*w),'#a5967a');
    line(x+w-4,y-3,x+w,y-1.9*w,'#403941',w>10?5:2);
    oval(x+w+1,y-2*w,4,3,'#d9c7a3');box(x+w+3,y-2*w,6,2,'#705238');box(x+w+2,y-2*w-1,2,2,ink)
   }
 }
 return true
}
};
