// Original 124 × 82 pixel vignettes. Each object grows in five steps.
// Species without a consented primary photograph have an illustrated study.
window.EmaeDiscoveryArt=(()=>{
 'use strict';
 const ink='#162e2d',wood='#87432d',copper='#ce7441',honey='#f4b659',gold='#ffe592',
  paper='#ffefd0',jade='#1d6354',green='#44865b',leaf='#87b85e',lime='#c6d96b',blue='#478e9e',aqua='#9bdad0',wine='#a2383a';
 const fur={
  'catita':['#857369','#b7a395',17,11,8,4],
  'cuica-marrom':['#7e4431','#c27346',17,10,10,4],
  'cuica-de-cauda-grossa':['#814931','#b66035',23,10,24,4],
  'cuica-lanosa':['#a85834','#dc975c',17,13,32,6],
  'punare':['#8e6541','#c39563',19,14,31,7],
  'rato-de-chao':['#744b30','#a3704e',16,12,18,5],
  'rato-de-espinho':['#6c4935','#b27748',20,14,13,4],
  'rato-de-fava':['#9c735c','#cfa57c',15,11,33,6],
  'rato-do-mato':['#865137','#b5834d',16,11,19,5]
 };
 function draw(canvas,id,n=5){
  const g=canvas.getContext('2d'),animal=fur[id],night=id==='strategy'||id==='cuica-lanosa';
  function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function line(x,y,u,v,c,w=1){
   const d=Math.max(Math.abs(x-u),Math.abs(y-v),1);
   for(let i=0;i<=d;i++)r(x+i*(u-x)/d,y+i*(v-y)/d,w,w,c)
  }
  function oval(x,y,a,b,c){
   for(let j=-b;j<=b;j++){const m=Math.round(a*Math.sqrt(1-j*j/(b*b)));r(x-m,y+j,2*m+1,1,c)}
  }
  function box(x,y,w,h,c,f=wood){r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,f);r(x,y,w,1,gold);r(x+2,y+2,w-4,h-4,c)}
  function star(x,y,c=gold){r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,paper)}
  function sprig(x,y,size,bright=false){
   line(x,y,x-2,y-size,bright?green:ink);
   for(let i=0;i<4;i++){
    let side=i%2?1:-1;const yy=y-Math.round(i*size/5);
    line(x-1,yy,x+side*(4+i),yy-4,bright?leaf:jade,2);
    line(x+side*2,yy-1,x+side*(4+i),yy-5,bright?lime:green);
   }
  }
  // Layered hills and canopy frame the little stage.
  r(0,0,124,82,night?'#244154':'#6ba298');
  r(0,16,124,25,night?'#335867':'#acd1aa');
  r(0,31,124,20,night?'#42737b':'#ffdc98');
  oval(91,19,10,10,night?paper:gold);
  if(night){oval(87,16,9,9,'#244154');star(28,13);star(78,7);star(103,29)}
  else{r(76,22,21,2,paper);r(85,20,7,2,paper);r(23,15,19,2,paper);r(26,13,8,2,paper)}
  for(let i=0;i<14;i++){
   oval(11*i,49+(i*17%13),20,18,night?'#26505b':'#669977');
   oval(i*10,56+(i*5%11),16,14,jade)
  }
  r(0,52,124,30,ink);
  for(let x of [0,123]){
   r(x-4,0,9,58,ink);
   for(let i=0;i<5;i++){
    oval(x,i*13,9+(i*3%7),10,jade);oval(x,i*13,7,9,ink);
    oval(x+(x?-1:1)*i*7,0,9,11-i*2,jade);oval(x+(x?-1:1)*i*7,0,7,7-i,ink)
   }
  }
  for(let x of [8,20,104,119])sprig(x,57,12+(x%8));
  r(0,61,124,21,'#563327');r(0,60,124,2,copper);r(0,64,124,1,wood);r(0,70,124,1,ink);
  for(let i=0;i<26;i++)r((i*23)%124,62+(i*7%17),3+i%8,1,i%3?wood:'#392e26');
  oval(62,66,46,5,'#352726');
  function bloom(x,y,col){oval(x,y,4,2,col);oval(x,y,2,4,col);oval(x,y,1,1,honey)}
  function tile(x,y,w,h,i){
   box(x,y,w,h,paper,i%2?copper:wood);r(x+3,y+3,w-6,h-7,i%2?aqua:honey);
   oval(x+w-7,y+6,2,2,paper);r(x+3,y+h-9,w-6,4,green);r(x+4,y+h-7,w-7,2,jade);
   line(x+6,y+h-8,x+8,y+7,ink);oval(x+7,y+7,3,2,jade)
  }
  function book(x,y,h,w,col){
   r(x-1,y-h,w+2,h+1,ink);r(x,y-h,w,h,col);r(x,y-h,w,2,paper);r(x+1,y-h+3,1,h-4,honey);
   for(let j of [y-h+5,y-4])r(x,j,w,1,gold);r(x+2,y-h+9,w-3,4,wood)
  }
  if(animal){
   const [coat,light,a,b,len,ear]=animal,point=id.startsWith('cuica')||id==='catita',red=id==='rato-de-fava',fat=id==='cuica-de-cauda-grossa',
   wool=id==='cuica-lanosa',branch=wool||red,spine=id==='rato-de-espinho',x=57,y=55-b,face=x+a-1;
   if(branch){line(0,65,124,47,wood,8);line(0,65,124,47,copper,2);line(21,63,7,31,wood,4);sprig(14,43,18,true)}
   else if(fat){r(0,56,124,14,blue);for(let i=0;i<18;i++)r(i*17%124,57+i*11%12,6,1,aqua)}
   else {oval(64,57,43,5,wood);oval(64,55,40,3,honey)}
   for(let x of [11,22,104,115])sprig(x,65,15+x%7,true);
   for(let i=0;i<len;i++){
    let tx=x-a+4-i,ty=y+3+Math.sin(i/len*3.5)*6-(branch?i/2:0);
    oval(tx,ty,fat&&i<13?4:2,fat&&i<13?4:2,ink);
    oval(tx,ty,fat&&i<13?3:1,fat&&i<13?3:1,(wool&&i>14)||point&&!fat?'#eba18a':coat)
   }
   for(let foot of [x-10,x+11]){r(foot,49,4,8,coat);r(foot,55,10,2,'#ecaa87');r(foot+6,55,4,1,paper)}
   oval(x,y,a+1,b+1,ink);oval(x,y,a,b,coat);oval(x+3,y+4,a-4,b-4,'#f1cca0');
   oval(x-1,y-3,a-2,b-4,light);oval(x-7,y+1,8,7,coat);oval(x-7,y,6,6,light);
   for(let i=0;i<15;i++){const u=x-a+5+i*(a*2-10)/15,v=y-b+4+i*7%6;line(u,v,u-2,v+(spine?-5:1),i%3?coat:honey)}
   oval(face,y,12,10,ink);oval(face,y,11,9,light);
   const nose=face+(point?17:12);
   for(let j=0;j<9;j++)r(face,y-4+j,nose-face-Math.abs(j-6)*(point?2:1),1,j>6?paper:red?copper:light);
   oval(face-5,y-7,ear,ear,ink);oval(face-5,y-7,ear-1,ear-1,coat);oval(face-4,y-6,ear-2,ear-2,'#d38a76');
   if(wool){line(face,y-6,face+9,y+2,wood,3);line(face+4,y-7,face+12,y-1,paper,2)}
   oval(face+5,y-2,3,3,ink);r(face+5,y-4,2,2,paper);
   r(nose-1,y+1,3,2,point?'#ef9578':ink);
   for(let j of [-2,2,5])line(nose-4,y+4,nose+4,y+3+j,j===2?paper:light);
   if(!fat){
    for(let fx of [x-7,x+10]){r(fx,53,3,4,coat);r(fx,56,7,2,'#eaa584');r(fx+4,56,3,1,paper)}
   }
   for(let x of [14,99])bloom(x,62,wool?paper:honey);
   return
  }
  if(id==='field'){
   box(28,38,68,28,wood,copper);
   for(let i=0;i<2;i++){
    const x=i?63:31;
    r(x,34,30,28,paper);r(x,60,30,2,honey);r(x,34,1,27,honey);
    for(let j=0;j<4;j++)r(x+4,39+j*4,15+j*7%9,1,'#b68a59')
   }
   sprig(46,55,15,true);bloom(44,40,wine);
   line(79,54,92,65,ink,4);oval(76,50,9,9,honey);oval(76,50,7,7,blue);line(72,51,77,46,paper,2);
   star(39,25);star(72,15);
   return
  }
  if(id==='natural'){
   box(25,52,74,14,wood,copper);r(27,52,70,3,'#4a3226');
   for(let i=0;i<n;i++){
    const x=[61,43,80,32,92][i],y=[27,36,24,43,39][i];
    line(x,53,x-2,y,green,2);sprig(x,49,48-y,true);bloom(x-2,y,[paper,honey,'#ff8675','#dda1cc',gold][i])
   }
   if(!n)sprig(60,53,10,true);
   if(n>3){oval(53,21,3,4,blue);oval(59,19,3,4,aqua);line(56,19,56,24,ink)}
  }else if(id==='photo'){
   line(22,13,102,17,ink,2);
   for(let i=0;i<Math.min(n,3);i++){tile(24+i*26,16+i,22,23,i);r(33+i*26,11+i,3,7,copper)}
   if(n>3)tile(78,43,21,21,3);
   box(30,47,33,18,jade);r(34,44,9,4,ink);r(35,44,7,2,honey);
   for(let [w,c] of [[10,ink],[8,honey],[7,ink],[5,blue],[3,ink]])oval(49,56,w,w,c);
   r(45,51,3,3,aqua);if(n===5)star(62,43)
  }else if(id==='research'||id==='press'||id==='curator'){
   const cur=id==='curator',press=id==='press';
   if(n>=3||cur){box(24,17,76,48,'#3e3029');r(23,14,78,4,copper);r(22,14,80,1,gold);r(25,37,74,3,wood)}
   for(let i=0;i<n;i++){
    if(cur){
     box(29,62-i*8,40,6,i%2?wood:copper);r(45,64-i*8,8,2,gold);
     if(i>0){oval(83,51,9,10,aqua);oval(83,51,7,9,jade);sprig(84,58,13,true);r(77,40,13,3,honey)}
     if(i>2){tile(72,19,22,17,i)}
    }else{
     const color=press?[wine,copper,blue,jade,'#8c586d'][i]:[jade,wood,blue,wine,green][i];
     book(30+9*i,63,press?21:17+i*5%7,8,color);
     if(n>=3)book(29+i*10,36,17,9,color);
    }
   }
   if(press&&n<3){r(29,60,31,3,copper);r(30,61,28,1,paper);r(52,57,8,2,wine)}
   if(!cur&&press){for(let i=0;i<n;i++){r(76,60-i*4,23,4,paper);r(76,60-i*4,23,1,copper)}r(84,64-n*4,3,n*4,wine)}
   if(!cur&&!press){line(88,54,98,65,ink,4);oval(84,50,9,9,honey);oval(84,50,7,7,blue);line(80,51,85,46,paper,2)}
  }else if(id==='strategy'){
   box(46,59,32,7,wood);r(60,16,4,46,ink);r(61,16,2,46,copper);
   if(n>=2){line(33,29,90,29,honey,2);for(let i=0;i<9;i++)r(90-i,29-Math.floor(i/2),1,1+i,copper)}
   if(n>=3){r(57,47,10,3,honey);line(61,46,47,59,wood,2);line(62,46,76,59,wood,2)}
   if(n)for(let i=0;i<4;i++){g.save();g.translate(62,29);g.rotate(Math.PI*i/2);
    for(let y=1;y<=(n>=4?17:11);y++){r(0,-y,y*.7,1,i%2?gold:copper);r(0,-y,y*.32,1,i%2?honey:wood)}
    g.restore()}
   oval(62,29,4,4,ink);oval(62,29,3,3,honey);if(n===5)star(62,8)
  }else if(id==='eco'){
   box(23,57,78,8,wood);oval(62,56,37,6,green);oval(64,55,26,5,leaf);
   if(n){oval(69,55,17,3,blue);r(67,54,11,1,aqua)}
   if(n>1){r(45,32,3,22,wood);oval(46,33,12,11,jade);oval(42,29,8,7,green);oval(40,26,5,4,leaf)}
   if(n>2){sprig(87,55,13,true);bloom(85,41,gold)}
   if(n>3){oval(59,51,6,3,copper);oval(65,49,3,3,honey);r(66,48,1,1,ink)}
   if(n===5){for(let i=0;i<=92;i++){let a=Math.PI*i/92;r(62+38*Math.cos(a),54-39*Math.sin(a),1,2,aqua)}
    r(35,31,2,9,paper);oval(62,13,4,3,honey)}
  }else{
   box(29,15,66,49,'#edcf92');r(52,17,1,44,'#c8975b');r(74,17,1,44,'#c8975b');
   for(let i=0;i<4;i++){oval(48+i*7,26+i*8,13-i*2,8,leaf);oval(48+i*7,28+i*8,11-i*2,6,green)}
   for(let i=0;i<39;i++)r(51+Math.sin(i/4)*5+i/2,21+i,2,1,blue);
   for(let i=0;i<n;i++){const x=[44,56,66,72,62][i],y=[24,33,28,40,52][i];line(x,y,x,y+6,ink);oval(x,y,3,3,wine);r(x-1,y-1,2,2,paper)}
   star(85,24,wood);r(26,12,72,4,copper);r(26,62,72,4,copper)
  }
  for(let x of [11,114])sprig(x,75,13,true);
  if(n===5){star(17,26);star(105,44);bloom(14,65,honey);bloom(109,70,'#ff8b6f')}
  for(let j=0;j<5;j++){r(43+j*8,73,6,5,ink);r(44+j*8,74,4,3,j<n?honey:wood)}
 }
 return draw
})();
