// 320 × 120 · deterministic season plates, five successive changes after the dry landscape.
window.EmaeCycleArt=(canvas,id,phase)=>{
 'use strict';
 const g=canvas.getContext('2d'),water=id==='aguas',dry=id==='chuvas',amazon=id==='igapo',mist=id==='neblina',gold=id==='veredas',south=id==='voos';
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
 if(phase===5){
   if(water||mist||south){
    for(let x of [213,231]){
     for(let k of [0,4])line(x+k,92,x+k,106,'#2b3335');
     oval(x,90,10,5,'#faf4dd');line(x-7,90,x-7,76,water?'#292735':'#fff9df',3);
     line(x-7,76,x-17,75,water?'#292735':'#ffad39',2);if(water)rect(x-7,83,3,4,'#ef543b')
    }
   }else for(let j=0;j<5;j++){
    let x=85+j*24,y=25+rand(25);line(x,y,x+7,y-7,'#296689',3);line(x,y,x-7,y-6,'#d73d32',2);line(x,y,x+4,y+8,'#d16c21',2);rect(x-3,y,5,2,'#f3be38')
   }
   for(let j=0;j<15;j++){const x=78+rand(161),y=71+rand(42);rect(x-1,y,3,1,'#ffedb0');rect(x,y-1,1,3,'#fffde4')}
 }
};
