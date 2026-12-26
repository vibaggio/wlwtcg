// Raízes • pixel art at 360 × 162. All scenery is deterministic. No network or player cache.
window.EmaeStationArt = (canvas,model,thumbnail) => {
'use strict';
const g=canvas.getContext('2d'); if(!g)return;
const {level,night:noite,plant,stage,character,visitor}=model;
const guardian=model.guardian,mata=model.habitat==='mata', fase=level>=20?2:level>=10?1:0;
g.imageSmoothingEnabled=false;
let seed=0;
function r(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function ink(a,b){return noite?b:a}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function dot(x,y,c,s=1){rect(x,y,s,s,c)}
function line(x,y,b,t,c,sz=1){
  const d=Math.max(1,Math.abs(t-y),Math.abs(b-x));
  for(let a=0;a<=d;a++)dot(x+(b-x)*a/d,y+(t-y)*a/d,c,sz)
}
function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++){const d=Math.round(w*Math.sqrt(1-j*j/(h+.35)/(h+.35)));rect(x-d,y+j,2*d+1,1,c)}
}
function shine(x,y,c,sz=2){rect(x-sz+1,y,2*sz-1,1,c);rect(x,y-sz,1,sz*2+1,c)}
function fade(x,y,sz,c){
  let z=g.createRadialGradient(x,y,0,x,y,sz);z.addColorStop(0,c);z.addColorStop(1,c.slice(0,7)+'00');rect(x-sz,y-sz,2*sz,2*sz,z)
}
function bird(x,y,s,c){
  line(x-4*s,y-s,x-2*s,y-s,c,s);line(x-2*s,y-s,x,y+s,c,s);line(x,y+s,x+2*s,y-s,c,s);line(x+2*s,y-s,x+4*s,y-s,c,s)
}
// Guardian stations share the player's deck, unlocked decorations, garden and avatar.
function horizon(){
  seed=4201;
  const deep=ink('#183b37','#0c1931'), mid=ink('#326953','#173453'), fresh=ink('#75a348','#366168');
  function hill(y,h,c){
    for(let x=0;x<360;x++){
      const top=y+Math.sin(x*.035+y)*h+Math.sin(x*.012)*h*.8;
      rect(x,top,1,100-top,c)
    }
  }
  function pine(x,y,h){
    const top=y-h;
    line(x,y,x,top+6,deep,3);line(x,y,x,top+9,ink('#826452','#37374c'));
    for(let i=0;i<5;i++){
      let dx=(i%2?-1:1)*(9+r(17)),dy=top+4+r(9);
      line(x,top+23,dx+x,dy+7,deep,2);line(dx+x,dy+7,x+dx,dy,deep,2);
      bush(x+dx,dy,8,3,deep,mid,fresh)
    }
    bush(x,top+1,20,4,deep,mid,fresh)
  }
  function bloomTree(x,y,h,col,lit){
    const bark=ink('#542e2e','#171b33');let v=y-h;
    line(x,y,x-7,v+21,bark,6);line(x-7,v+21,x+3,v+8,bark,4);
    for(let i=0;i<7;i++){
      const dx=x-36+i*12,dy=v+r(13)-(i>1&&i<5?10:0);
      line(x-4,v+24,dx,dy+2,bark,3);
      bush(dx,dy,11,7,mid,col,lit)
    }
    for(let j=0;j<34;j++)rect(x-39+r(85),v+14+r(35),1+r(2),1,lit)
  }
  function cactus(x,y,h){
    for(let [dx,dy] of [[0,h],[-8,h*.7],[9,h*.52]]){
      const a=y-Math.round(dy);
      line(x,y-7,x+dx,y-13,deep,5);rect(x+dx,a,5,y-a-9,deep);rect(x+dx+1,a,3,y-a-10,mid);
      rect(x+dx+1,a+1,1,y-a-12,ink('#b4c365','#5c7a75'));oval(x+dx+2,a,3,2,'#e55f49');dot(x+dx+2,a-2,light,2)
    }
  }
  if(['cerrado','caatinga','pampa'].includes(guardian)){
    const dry=guardian==='caatinga',pampa=guardian==='pampa';
    rect(0,64,360,100,ink(dry?'#d58855':pampa?'#92ac67':'#cda15a','#384465'));
    if(!pampa){
      for(let [x,y,w] of [[12,36,68],[273,40,52],[324,30,39],[156,55,43]]){
       for(let j=0;j<34;j++){
        const z=j<14?j*.23:j*.9-9;
        rect(x-z,y+j,w+z*2,1,ink(j<4?'#efa05d':j<15?'#b46044':'#874439',j<5?'#805b74':'#533954'));
        for(let i=0;i<w+2*z;i+=9)if(r(3))rect(x-z+i,y+j,2,1,ink('#773b3d','#383149'))
       }
      }
    }
    hill(68,6,ink(dry?'#b86b4e':pampa?'#749c7c':'#a17248','#45405b'));
    hill(80,7,ink(dry?'#c4834d':pampa?'#5a925f':'#a58a46','#283b55'));
    for(let j=0;j<58;j++){
      let y=j+85, x=234+Math.round(23*Math.cos(j*.13)),w=3+Math.round(j/5);
      rect(x-w,y,w*2,1,ink(dry?'#efa759':'#87bbaf','#527da2'));rect(x-w+2,y,r(w),1,ink('#fff3b9','#9eb9d1'));
    }
    for(let i=0;i<670;i++){
      const x=r(360),y=86+r(76);
      line(x,y,x+3,y-1-r(4),ink(r(2)?(pampa?'#c9cb69':'#ffd578'):(dry?'#ad583a':'#846634'),r(2)?'#685a6c':'#252d50'))
    }
    if(pampa){
      const x=289;
      for(let k of [-1,1]){line(x,48,x+k*10,90,deep,2);line(x,55,x+k*5,86,honey)}
      for(let t=0;t<10;t++){
       const a=t*.628;
       for(let j=5;j<20;j++)line(x+j*Math.cos(a),45+j*Math.sin(a),x+j*Math.cos(a+.24),45+j*Math.sin(a+.24),ink(t%2?'#964933':'#fbe6bc',t%2?'#643f53':'#a0abc0'))
      }
      oval(x,45,3,3,sepia);dot(x,44,light,2);
      for(let x=220;x<360;x+=20){timber(x,88,4,16);line(x,92,x+20,91,sepia);line(x,99,x+20,98,sepia)}
      for(let x of [12,26,338,350])for(let j=0;j<9;j++){
        let dx=x-14+r(22),y=73+r(25);line(x,125,dx,y,mid);line(dx,y,dx+4,y-8,ink('#ffefbb','#ab92ae'),2)
      }
    }else if(dry){
      bloomTree(43,92,43,ink('#d5363f','#973953'),ink('#ff9871','#dd7b80'));
      for(let [x,y,h] of [[198,91,26],[280,97,34],[341,101,52],[17,114,56]])cactus(x,y,h)
    }else{
      palm(250,92,20);palm(269,92,32);palm(45,90,54);
      bloomTree(332,100,68,ink('#ec9625','#995253'),ink('#ffe257','#ffb960'))
    }
  }else if(guardian==='mata'){
    mountains();
    for(let v of [[42,91,74],[9,112,80],[169,89,55],[296,89,69],[345,103,94]])pine(...v);
    for(let j=0;j<14;j++)rect(130+r(160),61+r(16),25+r(54),2,'#bce2d84f')
  }else if(guardian==='amazonia'){
    for(let i=0;i<21;i++){const x=i*18,h=22+r(45);rect(x,85-h,4,h,mid);bush(x,85-h,20,8,deep,mid,fresh)}
    trees();palm(315,92,65);
    for(let i=0;i<8;i++){
      const x=251+r(99),y=99+r(48);
      oval(x,y,10,3,deep);oval(x,y-1,9,2,mid);line(x,y,x+6,y-2,fresh);
      if(i%3===1){oval(x-2,y-4,4,2,'#ffd5d0');dot(x-2,y-5,light,2)}
    }
    for(let k of [0,1,2]){
     let x=190+k*13,y=30-k*6;
     line(x-6,y-5,x,y,'#bd3638',2);line(x,y,x+4,y-4,'#1698ad',2);line(x,y,x-4,y+6,'#295590');dot(x+2,y,honey,2)
    }
  }else{
    palm(265,89,24);palm(282,87,30);
    bloomTree(337,94,64,ink('#c65d84','#773657'),ink('#ffaabc','#cc799b'));
    palm(34,93,55);
    // Tuiuiú on the far sandbar.
    oval(264,102,22,2,ink('#d8af62','#766579'));
    for(let x of [262,266])line(x,93,x-1,101,dark);
    oval(264,91,7,4,'#fff9d9');line(259,89,259,78,dark,3);
    rect(258,84,4,3,'#ec4332');line(259,79,249,77,dark,2);dot(259,78,light)
  }
  for(let x of [0,358])for(let i=0;i<4;i++)bush(x,104-i*7,9,7,deep,mid,fresh)
}
function shelter(){
  const [tiles,wall,trim]=({
    amazonia:[['#fbc878','#d99850','#af6437','#914532'],'#ad5630','#2c806b'],
    mata:[['#a5c198','#639773','#356454','#22483e'],'#714635','#5b2924'],
    caatinga:[['#ffaa5a','#ec7641','#ce4c2f','#963824'],'#ffe4aa','#138090'],
    pampa:[['#f38456','#ce5133','#ab362a','#7c2826'],'#ac8a66','#3c6c4d'],
    cerrado:[['#ffcc62','#df8b38','#a3542b','#833a29'],'#efac54','#64402f'],
    pantanal:[['#a1d4c4','#518a8c','#336672','#234153'],'#c08151','#93422b']
  })[guardian];
  const stilts=guardian==='amazonia',hut=guardian==='mata',plain=guardian==='pampa',hot=guardian==='caatinga',high=hut||plain;
  for(const x of [37,68,117,146])timber(x,75,7,50);
  if(stilts){
    line(41,109,64,124,sepia,3);line(119,109,146,123,sepia,3);
    for(let i=0;i<6;i++)timber(92-i,105+3*i,28+2*i,4)
  }
  let baseY=stilts?106:121;
  rect(35,64,119,baseY-63,dark);rect(37,65,115,baseY-65,wall);
  for(let j=70;j<baseY;j+=6){
   rect(37,j,115,1,hot?'#e9b578':'#66312266');
   for(let x=37+(j%4?3:10);x<149;x+=15)rect(x,j,1,plain?6:2,'#482d2855')
  }
  for(let x of [35,97,148])timber(x,66,6,baseY-64);
  timber(31,baseY-2,127,5);
  rect(106,78,25,baseY-78,trim);rect(109,80,19,baseY-80,dark);rect(117,80,10,baseY-80,teak);dot(119,96,honey,2);
  rect(55,76,35,25,trim);rect(58,79,29,19,dark);rect(60,80,25,16,ink('#f7cf7c','#ffb642'));
  rect(61,80,22,7,ink('#b2e7cc','#fff58a'));rect(71,79,2,18,sepia);rect(58,88,28,2,sepia);
  for(let i of [47,89]){rect(i,77,7,22,trim);for(let y=78;y<98;y+=4)rect(i+1,y,5,1,'#ffdf8199')}
  if(high){
   for(let j=0;j<41;j++){
     let w=2+Math.round(1.6*j);
     rect(94-w,28+j,w*2,1,wall);
     if(j%5===0)rect(94-w,28+j,w*2,1,teak)
   }
   for(let k of [-1,1]){line(93,24,93+69*k,66,dark,6);line(93,24,93+69*k,66,tiles[1],4);line(93,24,93+69*k,66,tiles[0])}
   oval(96,48,10,10,trim);oval(96,48,7,7,light);rect(94,41,3,15,teak);rect(88,47,16,2,teak);
   timber(133,35,11,14);timber(131,31,15,5);
   for(let i=0;i<6;i++)oval(139+i*2,27-i*4,3+i,2,'#ffebce70')
  }else{
   const height=hot?19:stilts?35:27;
   for(let i=0;i<height;i++){
    const dx=Math.floor((height-i)*(stilts?1:1.21)),w=146-2*dx;
    rect(22+dx,66-height+i,w,1,tiles[i%4]);
    for(let j=0;j<w;j+=5)rect(22+dx+j,66-height+i,1,stilts?3:1,tiles[r(4)])
   }
   timber(21+height,63-height,148-2*height,4);
   if(stilts)for(let x=23;x<168;x+=2)rect(x,65,2,r(6)+2,tiles[r(4)])
  }
  timber(21,66,147,5);
  rect(79,66,34,10,dark);rect(80,67,32,8,trim);
  for(let i=0;i<3;i++){line(86+6*i,73,90+6*i,69,honey);line(90+6*i,69,94+6*i,73,honey)}
  lantern(44,80);lantern(144,78);
  if(stilts||guardian==='pantanal'){
   for(let x=29;x<92;x+=8)timber(x,97,4,baseY-94);
   timber(28,95,68,4)
  }
  if(hot||guardian==='cerrado'){
   for(let i=0;i<4;i++){let x=42+28*i;rect(x,70,2,10,ink('#317249','#254343'));oval(x+2,77,3,2,i%2?'#f85137':'#f6bd4e')}
  }
}
function foreground(){
 const dry=guardian==='caatinga',meadow=guardian==='pampa'||guardian==='cerrado';
 const deep=ink(dry?'#763531':'#1c4830','#131e33'),m=ink(dry?'#cb6932':'#558440','#264354'),l=ink(dry?'#ffc165':'#99b548','#596782');
 if(!meadow&&!dry){
   oval(323,127,81,13,deep);oval(323,124,83,9,m);oval(324,130,60,4,ink('#c99456','#805c66'));
   if(guardian==='amazonia'||guardian==='pantanal'){
    for(let j=0;j<8;j++){let x=195+j*3;rect(x,146+j,68-j*6,1,[dark,maple,honey,teak,cedar,sepia,teak,dark][j])}
    line(224,147,245,135,sepia,2);line(241,138,249,133,honey,3)
   }
 }
 for(let i=0;i<65;i++){
  const x=i%2?r(57):321+r(44), y=127+r(35),h=7+r(18);
  line(x,y,x-4,y-h,deep);line(x,y,x+6,y-h,m);line(x,y,x-1,y-h+4,l);
  if(i%4===0)oval(x-4,y-h,2,2,i%3?'#ffca51':dry?'#f2515d':'#fff1b0')
 }
}

function sky(){
  seed=194;
  const colors=(guardian?guardian==='mata':mata)&&!noite?['#48a8ba','#87d6d3','#b4e3cd','#eee9b6','#e9ffda','#cffca8']:noite?['#111834','#1a2852','#2f4075','#59639b','#ad88ac','#e4a996']:['#65b9bb','#99d6c9','#f9e5ae','#ffd28a','#ffa877','#fc9272'];
  const z=g.createLinearGradient(0,0,0,90);colors.forEach((c,i)=>z.addColorStop(i/5,c));rect(0,0,360,90,z);
  if(noite)for(let i=0;i<119;i++){
    const x=r(360),y=r(55);if(i%13===1)shine(x,y,'#fffad2');else dot(x,y,['#96b1dc','#ece9c9','#7c93c4'][r(3)])
  }
  fade(235,41,57,ink('#ffed8de6','#e8eeff74'));
  if(noite){
    for(let i=-17;i<=17;i++)for(let j=-17;j<=17;j++)
      if(i*i+j*j<301&&(i-7)**2+(j+5)**2>258)dot(235+i,41+j,'#fffbcd')
  }else oval(235,41,17,17,'#fffad0');
  for(let [x,y,w] of [[162,24,22],[278,17,18],[22,39,47],[182,51,32],[265,54,36],[111,16,19]]){
    for(let i=0;i<15;i++){
      let dx=x-w+r(2*w),dy=y+Math.floor(Math.abs(x-dx)/w*5)+r(3);
      rect(dx,dy,5+r(11),1+r(3),ink('#fff2c4','#656ea3'))
    }
    rect(x-w-8,y+7,w+13,1,ink('#fff8d9','#8991ba'));rect(x+11,y+10,w,1,ink('#ffecc6','#8b82a8'))
  }
  for(let j=0;j<3;j++){
    const col=(noite?['#555181','#373e69','#25385a']:['#d79a76','#8b9c84','#518578'])[j];
    for(let x=0;x<360;x+=2){
      const y=Math.round(56+j*9+6*Math.sin(x*.042+j*2)+4*Math.sin(x*.086-j)+3*Math.cos(x*.027-j)-r(3));
      rect(x,y,2,92-y,col)
    }
  }
  for(let x=0;x<360;x+=3){
    const j=Math.floor(78+Math.sin(.09*x)*2+Math.cos(.041*x)*3-r(4)),c=ink('#316b5b','#162b4a');
    rect(x,j,3,90-j,c);oval(x,j,2+r(4),2+r(2),c)
  }
  if(!noite){bird(177,36,1,'#53685b');bird(190,32,1,'#53685b');bird(194,41,1,'#53685b')}
  const water=g.createLinearGradient(0,86,0,162);water.addColorStop(0,ink('#faca8d','#9984aa'));water.addColorStop(.23,ink('#73b4a3','#456094'));water.addColorStop(1,ink('#1f6d67','#162b46'));
  rect(0,86,360,76,water);
  for(let i=0;i<640;i++){
    const x=r(360),y=86+r(76),w=1+r(11);
    rect(x,y,w,1,(noite?['#2430505c','#a5bec653','#8788ad68']:['#05545445','#e9efa54f','#f7e8b346'])[r(3)])
  }
  for(let i=0;i<115;i++){
    let y=86+r(65),x=232+r(12+(y-86)*.8)-(y-86)*.4-8;
    rect(x,y,2+r(8),1,ink('#ffeda3','#c0cdec'))
  }
  for(let i=0;i<27;i++)rect(228+r(12),86+r(28),1+r(7),1,ink('#fffdd8','#fffde7'))
}
function palm(x,y,h){
  const c=ink('#244f42','#142039'),c2=ink('#347161','#213352');
  line(x,y,x-4,y-h*.6,c,3);line(x-4,y-h*.6,x,y-h,c,3);line(x,y,x-2,y-h*.6,c2);
  for(let k=0;k<9;k++){
    let d=k%2?1:-1,n=9+r(15),tilt=r(15);
    for(let i=0;i<n;i++){
      let dy=Math.round(y-h-Math.sin(i/n*2.7)*9+i/n*tilt);
      line(x+i*d,dy,x+(i+1)*d,dy+(i>3?r(6):3),k<4?c2:c)
    }
  }
}
function bush(x,y,w,h,a,b,c){
  oval(x,y,w,h,a);
  for(let t=0;t<w*2;t++){
    let dx=r(w*2)-w,dy=Math.round(h*Math.sqrt(1-dx*dx/w/w)),j=y-dy+r(Math.max(2,h));
    oval(x+dx,j,2+r(4),1+r(3),b);
    if(r(4))rect(x+dx,j-2,2+r(4),1,c)
  }
}
function trees(){
  seed=3421;
  const d=ink('#163c37','#101b30'),m=ink('#26604b','#192a46'),l=ink('#548152','#293e55');
  if(mata&&!guardian) mountains(); else {palm(292,91,30);palm(274,90,18);palm(37,89,48)}
  for(let i=0;i<8;i++)bush(275+r(82),87-r(5),9+r(10),6+r(8),d,m,l);
  for(let i=0;i<6;i++)rect(273+r(84),89+r(5),22+r(23),1,d);
  for(let side of [0,1]){
    g.save();if(side===1){g.translate(397,-4);g.scale(-1,1)}
    let bark=ink('#422e2d','#10192b'),hi=ink('#845032','#293046');
    line(2,129,13,55,bark,14);line(13,55,1,10,bark,12);
    line(12,113,21,66,hi,3);line(21,66,15,32,hi,2);
    line(12,62,37,30,bark,7);line(37,30,66,13,bark,5);line(26,50,50,37,bark,4);line(45,37,73,31,bark,2);
    line(17,63,38,35,hi,2);line(37,35,54,26,hi,1);
    for(let i=0;i<10;i++){
      let x=6+r(40),y=r(40);bush(x,y,13+r(20),9+r(9),d,m,l)
    }
    for(let i=0;i<6;i++){
      const x=43+r(31),y=r(23);bush(x,y,13+r(15),10+r(8),d,m,l);
      if(i%2===0){let j=y+7;while(j<y+26){rect(x,j,1,4,m);rect(x-1+r(3),j+1,2,2,l);j+=4}}
    }
    g.restore()
  }
}
const dark='#2d2327',sepia='#5b3630',teak='#8e5033',cedar='#b96f3e',maple='#dd9650',honey='#ffca77',light='#fff6b6';
function timber(x,y,w,h){
  rect(x,y,w,h,dark);rect(x+1,y+1,w-2,h-2,teak);
  if(w>h){rect(x+1,y+1,w-2,1,maple);rect(x+2,y+h-2,w-4,1,sepia)}
  else{rect(x+w-2,y+1,1,h-2,maple);rect(x+1,y+1,1,h-2,sepia)}
}
function roof(x,y,w,h){
  let left=Math.ceil(w*.14),intr=Math.ceil(w*.11),delta=.36*h;
  rect(x+1,y+h,w-2,4,dark);
  for(let j=0;j<h;j++){
    let dx=Math.ceil(left*(1-j/h)),gw=w-2*dx,k=Math.floor(j/5),t=j%5;
    const tile=level>=75?['#b4e7af','#7cb69b','#558f80','#35685d','#244339'][t]:['#ffaf55','#ee8741','#d66033','#c85330','#8c3629'][t];
    rect(x+dx-1,y+j,gw+2,1,sepia);rect(x+dx,y+j,gw,1,tile);
    for(let i=0;i<gw;i++){
      if(i+dx<left+intr+delta-j*.6)dot(x+dx+i,y+j,t===0?'#ba5530':'#973d2c');
      if((i+dx+Math.floor(j*.6)+k*3)%8===0)dot(x+dx+i,y+j,'#92372a');
      else if(r(11)===0)dot(x+dx+i,y+j,t<2?'#f9a453':'#b4452c')
    }
    rect(x+dx,y+j,2,1,teak);rect(x+w-dx-3,y+j,3,1,t<3?honey:'#cc633b');
    rect(x+Math.ceil(left+intr+delta-j*.6),y+j,2,1,'#ffb65d')
  }
  timber(x+left-2,y-3,w-left*2+4,4);timber(x-1,y+h-1,w+2,5);
  for(let i=4;i<w-2;i+=11)rect(x+i,y+h+2,4,3,sepia)
}
function lantern(x,y){
  rect(x-1,y-5,2,6,dark);rect(x-3,y,6,9,dark);rect(x-4,y+1,8,2,teak);
  rect(x-2,y+3,4,5,'#ffb542');rect(x-1,y+3,2,4,light);rect(x-4,y+8,8,2,sepia);
  fade(x,y+5,noite?22:10,noite?'#ffbd42ab':'#ffcf6677')
}
function tower(){
  for(let i of [70,90,122])timber(i,25,6,45);
  line(72,42,121,61,sepia,4);line(124,42,84,64,sepia,4);
  rect(71,17,55,8,'#69372a');timber(61,36,78,6);timber(63,26,5,16);timber(134,26,5,16);
  for(let x=69;x<134;x+=7)timber(x,29,3,9);
  timber(61,26,78,4);roof(62,7,75,12);
  line(125,10,125,2,dark,2);rect(126,2,9,5,'#ff8a4e');rect(135,3,6,5,'#de4f2b');rect(138,4,2,2,ink('#addfca','#27365c'));
  line(129,31,149,21,dark,5);line(129,31,149,21,cedar,3);line(129,31,149,21,honey);
  line(148,20,151,26,dark,3);rect(151,21,2,4,'#bbf4ee');
  line(137,31,142,37,sepia,2);line(137,31,133,37,sepia,2);
  lantern(79,24)
}
function base(){
  seed=308;
  for(let x of [25,52,98,150,195]){timber(x,129,8,24);rect(x-2,143,11,3,sepia);rect(x-4,153,17,1,ink('#25433d','#111d31'))}
  for(let i=0;i<7;i++){
    let x=8-i*3,w=187+5*i,y=121+i*3;
    rect(x,y,w,3,teak);rect(x,y,w,1,honey);rect(x,y+1,w,1,maple);
    for(let j=0;j<7;j++)rect(x+r(w-15),y+1,3+r(12),1,cedar);
    for(let k=0;k<4;k++)dot(x+35+k*46+i*4,y,sepia,2)
  }
  timber(0,141,221,7);
  for(let j=0;j<3;j++)timber(114-j*3,143+j*7,48+j*6,7);
  for(let x of [14,64,107,169,211]){timber(x,135,7,16);rect(x-1,135,9,2,honey);rect(x,137,7,1,teak);rect(x-1,139,9,2,sepia)}
  for(let x of [11,165,207])timber(x,104,6,20);
  timber(10,107,201,5);timber(163,116,49,4);
  if(guardian)shelter();else{
  if(fase===2)tower();
  if(fase>0){
    rect(38,72,117,51,dark);rect(39,78,113,43,sepia);
    for(let x=41;x<152;x+=6){
      rect(x,78,5,43,teak);rect(x+3,78,1,43,cedar);rect(x,80,6,4,sepia);rect(x,117,5,4,sepia)
    }
    rect(106,86,26,36,dark);rect(109,88,20,33,'#442c28');rect(126,88,3,31,maple);
    rect(57,85,35,23,dark);rect(59,87,31,19,ink('#eea750','#fdac46'));rect(60,87,30,11,ink('#ffe18b','#ffd966'));
    rect(67,86,2,20,sepia);rect(81,86,2,20,sepia);rect(59,95,32,2,sepia);
    timber(55,105,38,4);
    for(let x of [37,48,98,133,149])timber(x,74,6,50);
    for(let x of [37,99,148]){line(x+1,94,x+14,80,sepia,3);line(x+2,94,x+14,82,cedar)}
    line(150,96,137,80,sepia,4);line(150,96,137,82,cedar,2);
    roof(26,50,140,25);
    rect(82,73,32,12,dark);rect(83,74,30,10,teak);rect(84,75,28,8,'#244e40');
    for(let j=0;j<3;j++){line(91+j*5,81,96+j*5,76,honey);line(96+j*5,76,100+j*5,81,honey)}
    lantern(141,85);lantern(45,86);
    for(let x of [31,154])for(let j=0;j<4;j++){
      let a=x-5+r(10),h=6+r(14);rect(a,77,1,h,'#284939');
      for(let i=0;i<h;i+=3){rect(a-2,77+i,2,2,'#62a143');rect(a+1,78+i,3,2,'#4f8739')}
    }
  }else{
    timber(42,86,4,39);timber(122,66,4,58);line(42,88,122,64,dark,2);
    for(let j=0;j<56;j++){
      const x=59-Math.round(j*.63),len=65+Math.round(j*.66),w=Math.round(j*.67);
      rect(x,66+j,len,1,['#f3b950','#e49c3f','#d98234','#ba5d32'][Math.floor(j/14)]);
      rect(122-w,66+j,2*w+2,1,'#703b2b');rect(123-w,66+j,w*2,1,'#fcce70');
      if(j>6)rect(122-w*.8+3,66+j,Math.max(1,1.6*w-6),1,'#493735')
    }
    line(123,65,86,121,sepia,2);line(123,65,160,120,sepia,2);line(58,65,121,65,honey,2);
    line(57,64,34,121,sepia);line(121,65,177,122,sepia);line(93,67,61,122,'#f9c168',2);
    timber(32,114,4,10);timber(176,114,4,10);lantern(125,76)
  }
  }
  timber(49,111,5,18);timber(91,111,5,18);timber(45,108,56,6);
  rect(60,116,23,12,sepia);rect(61,117,21,10,cedar);rect(63,120,17,3,teak);rect(70,120,4,3,honey);
  rect(53,103,6,5,'#f9deb0');rect(52,102,8,2,'#45766d');rect(53,104,6,2,'#5fa394');
}
function books(n){
  if(!n)return;
  if(n===3){
    timber(55,83,40,4);timber(55,86,4,22);timber(92,86,4,22);timber(57,97,38,4);
    for(let j=0;j<10;j++){
      const x=59+j*3,h=6+(3*j)%5;
      rect(x,97-h,3,h,dark);rect(x,97-h,2,h,['#c84b34','#559c84','#deb857','#528496','#8b4441'][j%5]);rect(x,98-h,2,1,light)
    }
    lantern(45,97)
  }
  if(n>1){
    rect(64,101,22,7,sepia);
    for(let x of [65,75]){rect(x,99,10,7,honey);rect(x,99,9,6,light);rect(x+1,101,6,1,teak);rect(x+1,103,4,1,'#5b8066')}
    rect(74,100,1,8,teak);line(89,105,91,97,sepia);line(90,101,93,96,'#b3934b',2)
  }else{rect(66,104,15,4,'#36493a');rect(66,105,14,2,light);rect(68,102,13,3,'#539367');rect(73,104,2,4,'#df5942')}
}
function gallery(n){
  if(!n)return;
  timber(217,74,4,62);timber(156,76,4,46);
  for(let x=158;x<=218;x++){
    const y=76+Math.round(Math.sin((x-158)*Math.PI/60)*7);
    dot(x,y,sepia);dot(x,y+1,honey);
    if(n===3&&(x-158)%6===0){dot(x,y-1,light,2);fade(x,y,5,'#ffbd47ad')}
  }
  for(let i=0;i<5;i++){
    if(n===1&&i!==2||n===2&&(i===0||i===4))continue;
    let x=162+i*11,y=76+Math.round(Math.sin((x-154)*Math.PI/60)*7);
    rect(x,y+1,10,12,sepia);rect(x,y+1,9,11,'#fff4ce');rect(x+1,y+2,7,7,['#eb985a','#6baaaf','#538471','#9ac1a8','#eb9961'][i]);
    rect(x+1,y+7,7,2,'#406653');rect(x+3,y+4,3,4,['#ffd074','#79342c','#ffcf79','#c54b28','#523328'][i]);dot(x+5,y+4,dark);rect(x+3,y-1,2,3,teak)
  }
}
function mast(n){
  if(!n)return;
  let x=179,y=[0,45,36,21][n];
  timber(x,y,4,66-y+45);dot(x+1,y-2,honey,3);
  if(n===1){
    for(let j=0;j<16;j++)rect(x+4+j,y+2+Math.floor(j*.31),1,11-Math.floor(j*.65),'#e15838');
    rect(x+5,y+3,3,7,'#ffc25f')
  }
  if(n>=2){
    let yy=n===2?y:y+20;
    line(x+3,yy+3,x+9,yy-2,teak);line(x+3,yy+3,x+9,yy+8,teak);
    for(let j=0;j<25;j++)rect(x+9+j,yy-2+Math.floor(j*.38),1,11-Math.floor(j*.28),Math.floor(j/5)%2===1?light:'#e35f37')
  }
  if(n===3){
    line(x-13,y+11,x+17,y+11,dark,2);line(x-13,y+11,x+17,y+11,honey);
    line(x+12,y+7,x+18,y+11,teak,2);line(x+12,y+15,x+18,y+11,teak,2);
    oval(x,y+3,6,3,teak);oval(x,y+2,5,2,honey);
    line(x+4,y+2,x+6,y-6,teak,2);rect(x+5,y-7,5,3,cedar);rect(x+10,y-6,5,1,dark);
    line(x-1,y+1,x-8,y-6,maple,3);line(x-1,y+1,x-8,y-6,honey);
    shine(x+11,y-10,light)
  }
}
function shore(){
  seed=7654;
  const a=ink('#163d33','#0f182a'),b=ink('#367052','#1a3350'),c=ink('#86a644','#38645c');
  for(let i=0;i<5;i++)bush(313+r(52),104+r(8),18,10,a,b,c);
  oval(332,128,83,12,ink('#4c5733','#16223b'));oval(326,124,82,12,ink('#739440','#3a5e54'));
  oval(304,128,52,7,ink('#d5a852','#5a5170'));oval(317,130,33,5,ink('#e4b861','#725e79'));
  for(let i=0;i<65;i++)rect(262+r(78),125+r(8),1+r(4),1,ink('#ba783c','#383658'));
  for(let i=0;i<5;i++)bush(4+r(42),144+r(13),10+r(10),9+r(12),a,b,c);
  for(let i=0;i<4;i++)bush(328+r(40),145+r(12),10+r(9),8+r(9),a,b,c);
  for(let [x,y] of [[17,149],[32,159],[66,160],[331,160],[353,144],[329,128],[311,131],[8,133],[316,123],[345,117],[57,160],[79,164],[92,164]]){
    for(let j=0;j<15;j++){
      let l=r(26)-13,h=9+r(22);
      for(let k=0;k<h;k++){let w=Math.round(1+Math.sin(k*3.14/h)*2);rect(x+l*(k/h)**2,y-k,w,1,[a,b,c,b][j%4])}
    }
    line(x,y,x-3,y-20,b);rect(x-4,y-22,3,7,'#b96037');rect(x-4,y-23,2,4,'#ffbe5c')
  }
  for(let i=0;i<12;i++){
    let x=i%2?r(62):325+r(36),y=130+r(30);rect(x,y,4,2,'#e67143');rect(x+1,y-1,2,2,honey)
  }
}
// A second panorama becomes available at level 50. It shares the player's garden.
function mountains(){
  for(let [x,w,top] of [[251,38,52],[286,51,33],[326,42,45],[136,64,38]]){
    for(let j=-w;j<=w;j++){
      const f=top+Math.round((84-top)*Math.pow(Math.abs(j)/w,1.7))+r(4);
      if(f>=86)continue;
      rect(x+j,f,1,86-f,ink('#3a7760','#233355'));
      rect(x+j,f,1,4,ink('#6c9d6c','#364470'));
      if(j<0&&j%4<0)rect(x+j,f+4,1,86-f-4,ink('#27584c','#1e2a47'))
    }
  }
  for(let i=0;i<2;i++){
    let x=249+i*7,y=63+i*4;
    rect(x,y,7,86-y,ink('#9fdcd2','#668bae'));rect(x+2,y,3,86-y,ink('#dcf1d6','#b8c8cc'));
    for(let j=0;j<10;j++)rect(x+r(6),y+r(14),1,3,ink('#ffffd8','#95acbd'))
  }
  for(let j=0;j<24;j++)rect(240+r(25),85+r(6),r(9)+1,1,ink('#f4f5db','#97a1ad'));
  for(let i=0;i<30;i++)bush(257+r(96),71+r(16),r(9)+3,5,ink('#164e43','#101b31'),ink('#237258','#1b3554'),ink('#63ac6e','#334662'));
}
function milestones(){
  if(level>=30){
    // Microscope, brass tube, slide and focusing knob on the outer research bench.
    timber(16,115,25,4);timber(18,119,4,9);timber(36,119,4,9);
    oval(28,113,7,1,dark);line(32,112,35,104,dark,2);line(35,104,30,100,teak,2);
    rect(22,108,11,2,sepia);rect(23,107,7,1,'#aae6e5');
    line(26,103,31,94,dark,4);line(27,103,32,94,honey,2);
    rect(31,93,5,3,dark);oval(34,105,2,2,cedar);dot(34,105,light)
  }
  if(level>=40){
    // Framed plates inside the gallery, separate from the photo line.
    for(let [x,c] of [[105,'#569778'],[117,'#78afb2']]){
      rect(x,88,12,16,dark);rect(x+1,89,10,14,honey);rect(x+2,90,8,10,c);
      rect(x+2,97,8,3,'#205043');dot(x+6,91,light,2);
      line(x+2,96,x+5,93,sepia);line(x+5,93,x+9,97,sepia);rect(x+4,101,5,1,teak)
    }
    if(guardian){
      for(let j=0;j<5;j++){const x=48+j*10;rect(x,135,8,7,sepia);rect(x+1,136,6,5,ink('#79cfc6','#ffc75b'));line(x+1,140,x+6,136,light)}
    }else for(let i=0;i<5;i++){rect(57+i*10,55,8,8,sepia);rect(58+i*10,56,6,6,ink('#79cfc6','#ffc75b'));line(58+i*10,60,62+i*10,56,light)}
  }
  if(level>=75){lantern(17,97);lantern(214,98);rect(92,77,2,2,honey)}
  if(level>=100){
    for(let [x,y] of [[210,21],[227,14],[245,11],[233,25]]){
      line(x-7,y+2,x,y+2,'#6b4a44');oval(x,y+1,4,1,'#fffcdb');line(x,y,x-4,y-5,'#fffcdb',2);
      line(x-4,y-4,x-8,y-5,'#fffcdb');line(x,y,x+4,y+4,'#fffcdb',2);
      line(x+2,y,x+6,y-2,'#fffcdb');rect(x+6,y-3,3,2,'#fffcdb');rect(x+9,y-2,4,1,'#e49344')
    }
    if(!['caatinga','cerrado','pampa'].includes(guardian))for(let x of [225,234,243]){oval(x,148+(x%4),6,2,'#497f5d');rect(x-4,147+(x%4),5,1,'#a9c15e')}
  }
}
const leafDark=ink('#16463c','#123347'),green=ink('#408649','#307058'),lime=ink('#96c958','#85b769'),yellow='#ffe566';
function petal(x,y,dx,dy,w,base,face,shineCol){
  let len=Math.max(Math.abs(dx),Math.abs(dy));
  for(let j=0;j<len;j++){
    let t=j/len,p=x+t*dx,q=y+t*dy,k=Math.round(Math.sin(Math.PI*t)*w);
    if(Math.abs(dx)>Math.abs(dy)){rect(p,q-k,1,k*2+1,base);rect(p,q-k,1,k,face)}
    else{rect(p-k,q,k*2+1,1,base);rect(p-k,q,k,1,face)}
  }
  line(x,y,x+dx,y+dy,shineCol)
}
function leaf(x,y,dx,dy,w){petal(x,y,dx,dy,w,leafDark,green,lime)}
function flower(x,y,back,face,tip){
  oval(x,y,4,2,back);oval(x,y-1,2,3,face);rect(x-3,y-2,6,3,face);dot(x-1,y-1,tip,2);dot(x+2,y-2,tip)
}
function planter(x,y,s,cactus){
  let w=s>=3?16:11;
  oval(x+3,y+1,w+3,2,'#17252d77');
  for(let i=0;i<10;i++){
    let a=w-Math.floor(i/3);rect(x-a,y-9+i,a*2,1,sepia);rect(x-a+2,y-9+i,a*2-4,1,cactus?'#a95036':'#a95339');rect(x-3,y-9+i,a,1,'#df7845')
  }
  rect(x-w-1,y-11,w*2+2,4,sepia);rect(x-w,y-10,w*2,2,maple);
  const rim={ipe:'#ffe384',quaresmeira:'#f797cb',mandacaru:'#fff1d2',buriti:'#ff8445',araucaria:'#80ccbb',bromelia:'#f4546b'}[plant];
  oval(x,y-11,w-1,2,dark);rect(x-7,y-6,15,4,sepia);rect(x-6,y-6,13,3,rim);
  for(let i=-4;i<=4;i+=4){dot(x+i,y-6,teak);dot(x+i+1,y-5,teak);dot(x+i,y-4,teak)}
}
function sprout(x,y,s){
  if(!s){
    if(plant==='araucaria'){
      line(x-6,y-2,x+2,y-5,'#a6482b',3);line(x-5,y-2,x+1,y-5,honey);dot(x+2,y-5,teak,3)
    }else if(plant==='buriti'){
      oval(x,y-4,5,5,teak);oval(x-1,y-5,4,3,cedar);
      for(let a=-3;a<=3;a+=2)dot(x+a,y-6+(a%3),honey)
    }else if(plant==='ipe'){
      petal(x,y-2,-8,-3,2,cedar,honey,light);petal(x,y-2,7,-4,2,cedar,honey,light);oval(x,y-2,2,2,teak)
    }else{
      for(let j=0;j<4;j++)dot(x-6+j*3,y-3-j%2,plant==='mandacaru'?'#595253':honey,2)
    }
    line(x+6,y,x+10,y-13,teak,2);rect(x+5,y-17,11,7,sepia);rect(x+6,y-16,9,5,light);
    leaf(x+10,y-12,2,-3,1);return
  }
  line(x,y,x,y-13,leafDark,3);line(x+1,y,x+1,y-12,lime);
  if(plant==='araucaria'||plant==='bromelia'||plant==='buriti'){
    const n=plant==='araucaria'?4:plant==='bromelia'?2:1;
    for(let j=-n;j<=n;j++)leaf(x,y-5,j*3,-15+Math.abs(j)*2,n===4?1:2)
  }else{leaf(x,y-6,-10,-6,3);leaf(x+1,y-10,9,-7,4)}
  if(plant==='mandacaru'){oval(x,y-7,3,7,green);rect(x-1,y-13,1,13,lime);dot(x-2,y-10,light);dot(x+2,y-6,light)}
}
function hardwood(x,y,s,purple){
  let h=[0,0,22,38,58,65][s],w=s-1,top=y-h;
  line(x-w,y-h*.48,x-w,y,sepia,w*2);rect(x,y-h*.48,w-1,h*.48,cedar);
  line(x-w,y-h*.5,x+1,top+6,sepia,w*2-1);line(x,y-h*.45,x+4,top+6,maple);
  for(let j of [-1,1])line(x,y-5,x+j*(w+4),y,teak,2);
  if(s===2){leaf(x,y-10,-11,-5,3);leaf(x,y-15,12,-6,3);leaf(x+2,top+5,3,-11,3);return}
  const points=[[-17,10],[20,12],[-24,-2],[23,-6],[-9,-16],[8,-15],[-5,3],[8,-2],[1,-7]];
  const k=s===3 ? .64 : 1;
  for(let [dx,dy] of points){
    let a=x+Math.round(dx*k),b=top+Math.round(dy*k);
    line(x,top+Math.round(h*.69),a,b,sepia,s-1);line(x+1,top+Math.round(h*.68),a,b,cedar,1)
  }
  for(let [i,[dx,dy]] of points.entries()){
    let a=x+Math.round(dx*k),b=top+Math.round(dy*k),w=Math.round(k*(11+r(6)));
    const blooms=s===5&&(i%3!==0||!purple);
    let pal=purple?['#833884','#bf5bad','#f697cf']:['#bd6418','#f6a320','#ffe054'];
    if(!blooms)pal=[leafDark,green,lime];
    bush(a,b,w,Math.round(w*.66),...pal);
    if(s===5)for(let j=0;j<(blooms?7:2);j++)flower(a+r(2*w)-w,b+r(w)-Math.round(w/2),...(purple?['#913291','#d972c8','#ffd7eb']:['#c87c1c','#ffcb30','#fff59a']))
  }
  if(s===5)for(let i=0;i<22;i++){let xx=x-52+r(90),yy=y-44+r(65);rect(xx,yy,2,1,purple?'#ff97cb':yellow)}
}
function conifer(x,y,s){
  const h=[0,0,23,42,65,76][s],w=[0,0,7,15,25,31][s];
  timber(x-Math.floor(s/2),y-h,Math.max(3,s+1),h+1);
  for(let j=0;j<h-7;j+=6)rect(x-2,y-j,3,1,sepia);
  for(let j=0;j<3;j++)for(let d of [-1,1]){
    const b=y-h+8+j*10,a=x+d*Math.round(w*(.45+j*.27)),v=y-h-j*2+4;
    line(x,b,a-d*5,b-4,sepia,2);line(a-d*5,b-4,a,v,teak,2);
    bush(a,v,Math.max(4,s*2),s-1,leafDark,green,lime)
  }
  bush(x,y-h-3,3*s,s,leafDark,green,lime);
  if(s>=4){line(x,y-h+3,x-15,y-h+7,teak,2);bush(x-14,y-h+6,10,3,leafDark,green,lime)}
  if(s===5)for(let [dx,dy] of [[12,5],[-19,8],[26,7],[-29,3]]){
    let a=x+dx,b=y-h+dy;oval(a,b,3,4,sepia);oval(a,b,2,3,cedar);dot(a,b-2,honey,2);dot(a-1,b+1,honey)
  }
}
function palmTree(x,y,s){
  const h=[0,0,20,36,54,62][s],w=[0,0,12,20,26,28][s];
  timber(x-3,y-h,7,h+1);for(let i=3;i<h;i+=5){rect(x-2,y-i,4,1,cedar);rect(x-2,y-i+1,3,1,honey)}
  for(let j of [-1,1])for(let k=0;k<4;k++){
    let a=x+j*Math.round(w*(.22+k*.24)),b=y-h+Math.round(w*(-.7+k*.35));
    line(x,y-h,a,b,leafDark,2);
    for(let i=-4;i<=4;i++){
      let dx=Math.round(j*w*(.34+.014*i)),dy=Math.round(w*(-.42+.105*i+.15*k));
      petal(a,b,dx,dy,1,leafDark,i%2?green:lime,i%3?green:lime)
    }
  }
  if(s===5)for(let d of [-1,1])for(let j=0;j<24;j++){
    let a=x+d*(6+r(6)),b=y-h+6+r(20);rect(a,b,3,3,sepia);dot(a,b,j%2?'#e46628':'#ff962e',2)
  }
}
function cactus(x,y,s){
  let h=[0,0,23,36,55,62][s];
  function stem(a,b,t,w){
    oval(a,b,w,4,leafDark);rect(a-w,b,2*w+1,t-b,leafDark);rect(a-w+2,b,2*w-2,t-b,green);
    rect(a-1,b-2,2,t-b+2,lime);
    for(let i=1;i<t-b;i+=6){dot(a-w,b+i,light);dot(a+2,b+i+3,honey)}
  }
  stem(x,y-h,y,6);
  if(s>=3)for(let d of [-1,1]){
    const a=x+d*15,b=y-h+(d===1?17:10),t=y-(d===1?7:15);
    line(x-3,t,a-3,t,leafDark,7);rect(Math.min(x,a),t+1,16,4,green);stem(a,b,t+4,4)
  }
  if(s===5){
    for(let dx of [-15,0,15]){
      const a=x+dx,b=y-h+(dx===15?17:dx===0?0:10);
      for(let k=-2;k<=2;k++)petal(a,b,4*k,-11+Math.abs(k)*3,2,'#efb1a3','#ffeed1','#fffdf0');
      rect(a-2,b-3,4,3,yellow)
    }
    oval(x+5,y-19,4,5,'#c12f50');oval(x+5,y-20,2,3,'#f66a63')
  }
}
function epiphyte(x,y,s){
  let w=5*s+2;
  for(let i=-4;i<=4;i++){
    let dx=Math.round(i*w/4),dy=-w+Math.round(Math.abs(dx)*.6);
    leaf(x,y,dx,dy,2+Math.floor(s/2))
  }
  if(s>=3){line(x,y,x,y-w-10,green,3);for(let d of [-1,1])leaf(x,y-9,d*w*.45,-w*.65,3)}
  if(s===5)for(let i=0;i<7;i++){
    const dx=(i%2?1:-1)*(11-i);petal(x,y-w-3-i*3,dx,-8,4,'#bd2842','#f55862','#ff9484');
    dot(x+dx,y-w-11-i*3,yellow,2)
  }
}
function pad(x,y,w,fl){
  const h=Math.max(2,Math.round(w*.23));
  oval(x,y+2,w,h,'#14463b');oval(x,y,w,h,'#a35043');oval(x,y-1,w-1,h-1,lime);
  oval(x,y-1,w-3,Math.max(1,h-2),green);
  for(let i=-2;i<=2;i++)line(x,y,x+i*w*.37,y-h+2,lime);
  line(x,y,x+w*.4,y+h,'#205547',2);
  if(fl){
    for(let i=-3;i<=3;i++)petal(x,y,i*4,-14+Math.abs(i)*3,3,noite?'#e3ccaf':'#cc608c',noite?'#fffee5':'#ffb6ce','#fff4e0');
    oval(x,y-3,5,2,yellow);dot(x,y-5,honey,2)
  }
}
function waterLily(x,y,s){
  if(!s){oval(x,y,9,2,'#b9cf82');oval(x,y-2,4,3,teak);dot(x-1,y-4,honey,2);return}
  if(s>=3)pad(x+36,y+4,14,s===5);
  if(s>=4)pad(x-33,y+8,13,false);
  if(s===5)pad(x+5,y+11,15,false);
  pad(x,y,[8,8,14,19,24,25][s],s===5)
}
function special(x,y){
  // These small residents are part of the drawing, not an inventory entitlement.
  if(plant==='bromelia'){
    oval(x-14,y-4,8,4,leafDark);oval(x-14,y-5,6,3,'#71bb39');
    for(let a of [x-17,x-10]){
      oval(a,y-9,3,3,leafDark);dot(a-1,y-10,yellow,3);dot(a,y-10,dark,2);dot(a,y-11,light);
      rect(a-2,y-2,5,2,'#ff9c42')
    }
    rect(x-16,y-6,6,1,leafDark);return
  }
  if(plant==='vitoria'){
    let a=x+24,b=y-16;
    line(a-7,b+4,a+7,b-3,'#1a425f',2);line(a-5,b+4,a+7,b-2,'#70e9e0');
    for(let d of [-1,1]){petal(a+2,b,d*5,d*8,2,'#7ea7bb','#b4e3dd','#d4fbfb');petal(a,b,d*7,d*6,1,'#7da9c2','#8feef0','#d4fbfb')}
    dot(a+6,b-4,teal,3);return
  }
  if(plant==='araucaria'||plant==='buriti'){
    const a=x-18,b=y-30,blue=plant==='araucaria';
    line(x,b-4,a,b+7,sepia,3);line(x,b-4,a,b+7,cedar);
    line(a-1,b+3,a-1,b+7,teak);line(a+2,b+3,a+2,b+6,teak);
    line(a,b,a+8,b+10,dark,3);oval(a,b,6,5,blue?'#2748a3':'#119777');
    oval(a-3,b-5,4,4,blue?'#202233':'#efb944');dot(a-5,b-6,'#fffef4',2);dot(a-5,b-6,dark);
    rect(a-11,b-5,5,2,sepia);petal(a-1,b-1,9,6,3,'#172b60',blue?'#3278da':'#3da9bb','#83d5ee');
    return
  }
  const a=x-29,b=y-(plant==='mandacaru'?40:64);
  for(let d of [-1,1]){
    const c=plant==='ipe'?'#459ff4':plant==='mandacaru'?'#e3c796':'#f48043';
    petal(a,b,7*d,-6,3,dark,c,c);oval(a+3*d,b+2,3,3,sepia);dot(a+3*d,b+1,c,2);dot(a+5*d,b-5,light,2)
  }
  rect(a,b-3,2,7,dark)
}
const teal='#285d60';
function garden(x,y,s){
  seed=148;
  if(plant==='vitoria')waterLily(x,y,s);
  else{
    planter(x,y+11,s,plant==='mandacaru');
    if(s<2)sprout(x,y,s);
    else if(plant==='ipe'||plant==='quaresmeira')hardwood(x,y,s,plant==='quaresmeira');
    else if(plant==='bromelia')epiphyte(x,y,s);
    else if(plant==='mandacaru')cactus(x,y,s);
    else if(plant==='araucaria')conifer(x,y,s);
    else if(plant==='buriti')palmTree(x,y,s)
  }
  if(s>=4)special(x,y);
  if(s===5){shine(x-24,y-(plant==='vitoria'?18:28),light,3);shine(x-16,y-(plant==='vitoria'?15:34),yellow)}
}
function resident(){
  const img=window.FieldRewardArt?.stationVisitor?.(visitor);
  if(!img)return;
  const flight=['beija-flor','borboletas'].includes(visitor),owl=visitor==='coruja';
  let width=visitor==='onca'?58:flight?32:owl?29:45;
  let height=Math.round(img.height*width/img.width), x=flight?251:owl?211:265,y=flight?73:owl?68:130;
  if(owl){timber(x-2,y,5,40);timber(x-7,y,15,4)}
  if(!owl&&!flight)oval(x+1,y,width*.45,2,'#45252385');
  g.drawImage(img,x-Math.floor(width/2),y-height,width,height)
}
if(thumbnail){
  g.clearRect(0,0,canvas.width,canvas.height);
  if(plant==='vitoria')garden(50,68,5);
  else garden(50,plant==='bromelia'?84:101,5);
  return
}
sky();if(guardian)horizon();else trees();
base();milestones();books(model.books);mast(model.mast);gallery(model.photos);
if(guardian)foreground();else shore();
if(guardian&&plant==='vitoria'&&['caatinga','cerrado','pampa'].includes(guardian)){
 oval(273,146,51,12,dark);oval(273,144,49,11,teak);oval(273,143,46,10,ink('#539c9b','#2e4873'))
}
if(plant)garden(plant==='vitoria'?271:314,plant==='vitoria'?143:120,stage);
// The standard studio stays at native size. Larger cover sprites use the
// original grid with shared rounded edges, so there are no half-pixel gaps.
if (!model.cover) {
  oval(131,134,22,3,'#45252391');
  FieldSprites.person(character||{}).forEach((row,y)=>row.forEach((c,x)=>{if(c)dot(105+x,80+y,c)}));
} else {
  const pixels=FieldSprites.person(character||{});
  const unit=1.5, feet=137, anchor=142;
  const X=x=>Math.round(anchor+(x-pixels[0].length/2)*unit);
  const Y=y=>Math.round(feet+(y-pixels.length)*unit);
  oval(anchor,feet-1,27,4,'#29161e70');
  pixels.forEach((row,y)=>row.forEach((c,x)=>{
    if(c)rect(X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y),c);
  }));
}
resident();
if(noite){
  rect(0,0,360,162,'#12144432');fade(74,95,24,'#ffbf385e');fade(140,89,15,'#ffa62d75');
  seed=1294;
  for(let i=0;i<17;i++){
    const x=i%2?6+r(89):252+r(104),y=72+r(83);fade(x,y,4,'#fafb6998');dot(x,y,'#fff697')
  }
}
};
