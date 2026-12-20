// Pixel landscape for the field notebook masthead.
function paintScene(canvas,biome){
  const ctx=canvas.getContext('2d');
  const W=Math.round(canvas.clientWidth/2),H=Math.round(canvas.clientHeight/2);
  if(!W||!H)return;
  canvas.width=W;canvas.height=H;
  let seed=58+(biome+1)*11;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  function segment(x,y,xx,yy,c,t=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y))));
    for(let j=0;j<=n;j++)rect(x+(xx-x)*j/n,y+(yy-y)*j/n,t,t,c);
  }
  function oval(x,y,rx,ry,c){
    for(let i=-ry;i<=ry;i++){
      const l=Math.round(rx*Math.sqrt(Math.max(0,1-i*i/(ry*ry))));
      rect(x-l,y+i,2*l+1,1,c);
    }
  }
  const arid=biome===1||biome===2,grass=biome===4;
  const [sky,haze,ridge,mid,leaf,bright,deep]=arid?
    ['#eca75b','#ffdc8d','#c27746','#895141','#594337','#9f7736','#342e29']:
    grass?['#7caab7','#ffe1a0','#8e9c78','#6b7e53','#526435','#af9a58','#253e32']:
    ['#67a6a1','#fce19d','#78a285','#437d67','#204f43','#427758','#0b302d'];
  const sunX=Math.floor(W*.737),sunY=Math.round(H*.38);
  for(let j=0;j<H;j++){
    const t=Math.min(1,Math.floor(j*13/H)/7);
    const rgb=[1,3,5].map(k=>Math.round(parseInt(sky.slice(k,k+2),16)*(1-t)+parseInt(haze.slice(k,k+2),16)*t));
    rect(0,j,W,1,'rgb('+rgb.join(',')+')');
  }
  oval(sunX,sunY,Math.round(H*.17),Math.round(H*.17),'#fff2b6');
  for(let i=0;i<20;i++){
    const x=rand()*W,y=rand()*H*.46;
    rect(x,y,5+rand()*20,1,'#fff0bb60');rect(x+4,y-1,rand()*10,1,'#fff0bb4f');
  }
  for(let k=0;k<3;k++){
    const scale=grass?.37:biome===3?1.45:biome===5?.45:1;
    for(let i=0;i<W;i++){
      const x=i-sunX;
      const wave=Math.cos(x*.063+1.9*k)*4+3*Math.sin(x*.123+k)+2*Math.sin(x*.23+2*k);
      const h=H*(.61+k*.119)+scale*(wave-Math.min(16,Math.abs(x)*.135))+rand()*2;
      rect(i,h,1,H,[ridge,mid,leaf][k]);
    }
  }
  if([5,-1,0].includes(biome)){
    const yy=Math.round(H*.77);
    for(let y=yy;y<H;y++){
      const a=(y-yy)/(H-yy),w=9+a*W*.18,x=sunX-6+Math.sin(a*6)*a*19;
      rect(x-w,y,w*2,1,a<.45?'#84b6a1':'#57988d');
      rect(sunX-10+rand()*13,y,2+rand()*9,1,'#f7d596');
      rect(x+(rand()-.5)*w*2,y,2+rand()*7,1,'#afd1af');
    }
  }
  function crown(x,y,r,d,c){
    oval(x,y,r,Math.max(2,Math.round(r*.47)),d);
    for(let i=0;i<13;i++){
      let u=x+(rand()-.5)*r*1.75,v=y+(rand()-.6)*r*.72;
      oval(u,v,2+Math.round(rand()*r*.3),2+Math.round(rand()*2),d);
      if(i%3===0)rect(u-2,v-2,1+rand()*5,1,c);
    }
  }
  function forest(x,y,r,d,c){
    segment(x,y,x-1,y-r*1.6,d,2);
    segment(x,y-r*.55,x-r*.6,y-1.35*r,d);
    segment(x,y-r*.73,x+r*.64,y-1.4*r,d);
    crown(x,y-r*1.53,r,d,c);
  }
  function palm(x,y,r,d,c){
    segment(x,y,x+2,y-r,d,2);
    for(let j=-3;j<=3;j++){
      const end=j*4,depth=Math.abs(j)*3-5;
      for(let k=0;k<=13;k++){
        const t=k/13;
        rect(x+2+t*end,y-r-5*Math.sin(t*Math.PI)+depth*t,2,k<10?2:1,k<5?c:d);
      }
    }
  }
  for(let i=0;i<Math.floor(W/9);i++){
    const x=rand()*W;
    if(Math.abs(x-sunX)<W*.132||grass)continue;
    const t=4+Math.floor(rand()*5);
    if(!arid)forest(x,H*.91,t,leaf,bright);
    else if(i%3===0)forest(x,H*.94,t,leaf,bright);
  }
  for(let j=0;j<3;j++){
    const x=sunX-15-j*10,y=sunY-2+(j===1?-6:2)*1;
    segment(x-3,y-1,x,y+1,deep);segment(x,y+1,x+2,y-1,deep);
  }
  if(biome===1){
    for(const [x,y] of [[W*.89,H*.26],[W*.955,H*.51],[W*.51,H*.45]]){
      rect(x,y,3,H-y,deep);rect(x-6,y+6,2,8,deep);rect(x-6,y+12,7,2,deep);
      rect(x+6,y+3,2,9,deep);rect(x+1,y+10,6,2,deep);
    }
  }else if(biome===2||biome===5){
    palm(W*.89,H,H*.71,deep,leaf);palm(W*.954,H,H*.51,deep,leaf);
    palm(W*.55,H,H*.6,deep,leaf);
  }else if(!grass){
    forest(W*.928,H,H*.37,deep,leaf);forest(W*.994,H*.91,H*.45,deep,leaf);
    if(biome===0||biome===3)forest(W*.55,H*.93,H*.35,deep,leaf);
    else palm(W*.55,H,H*.52,deep,leaf);
    for(let i=0;i<9;i++)crown(W-i*3,0,7,deep,leaf);
    for(let j=0;j<5;j++)segment(W-4-j*5,3,W-4-j*5,rand()*15,deep);
  }
  for(let i=0;i<W;i++){
    const z=Math.abs(i-sunX)/W;
    if(z>.14||grass||arid){
      const y=H-(z-.12)*30-rand()*3-(grass?3:0);
      rect(i,y,1,H,deep);
      if(rand()<.26)segment(i,y,i+Math.round(rand()*4-2),y-rand()*6,deep);
      if(rand()<.048)rect(i,y-3,1+rand()*2,1,'#dec469');
    }
  }
}
