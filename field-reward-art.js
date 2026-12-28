// Ema'ẽ • Observações de campo. All sprites use integer cells from FieldSprites.
// The only cached images are small, fixed poses shared across every profile.
window.FieldRewardArt = (() => {
  const h = React.createElement;
  const ink = '#262331', cream = '#fff4cf', amber = '#efac45';
  const surface = (w, h) => FieldSprites.surface(w, h);

  function capy(blink){
    const {grid,box,line,oval,dot}=surface(47,30),
    ink='#35242c', dark='#613730', gloss='#f7c683',gold='#df9551', rust='#a05a37', fur='#c37942', shade='#8a492d',chin='#e9ab66';
    // Far legs, rump and a second plane of fur under the belly.
    for(const x of [15,35]){box(x,18,4,11,ink,1);box(x+1,19,2,8,dark);box(x-1,27,4,2,ink)}
    box(12,7,33,18,ink,6);oval(35,15,9,9,ink);
    box(13,8,31,16,dark,5);box(14,8,30,14,shade,5);
    box(14,8,29,13,fur,5);box(17,8,22,9,gold,3);
    line(23,8,36,8,gloss);line(38,9,41,12,gold);
    for (const [x,y] of [[28,11],[30,10],[36,13],[32,17],[40,15],[26,15],[24,19],[37,17],[35,18],[32,12],[28,18],[20,20]]){
        dot(x,y,y<14?gloss:rust);dot(x-1,y+1,y<14?fur:shade);
    }
    for (let x of [19,39]){
      box(x-1,20,5,10,ink,1);box(x,19,3,8,dark);
      box(x,18,2,7,fur);box(x+1,22,2,4,shade);
      box(x-2,27,4,3,ink,1);box(x-1,27,3,1,rust);
    }
    // Capybara head. Square muzzle, small round ears, high eye and short whiskers.
    oval(10,5,3,4,ink);oval(10,5,2,3,rust);
    box(5,4,19,17,ink,5);box(1,9,20,12,ink,3);box(8,3,12,4,ink,1);
    box(6,5,17,15,shade,4);box(2,10,17,10,chin,2);
    box(7,5,15,12,gold,3);box(5,8,8,5,gold,2);box(10,4,8,3,gold);
    line(6,8,10,4,gloss);line(10,4,16,4,gloss);
    box(16,13,6,4,fur,2);line(15,18,21,15,fur,2);
    box(2,10,9,9,dark,2);box(3,10,8,6,shade,1);box(1,11,5,4,ink,1);box(2,11,3,1,'#876155');
    box(4,16,3,1,ink);dot(7,15,ink);dot(6,13,dark);dot(8,14,dark);
    box(10,9,6,4,fur,1);
    if(blink){line(11,11,14,11,ink);dot(15,10,ink)}else{
        box(11,8,4,5,ink,1);box(11,9,2,1,'#fff9d9');dot(12,11,'#84543c')
    }
    box(13,14,4,1,'#d37841');
    oval(19,5,3,4,ink);oval(19,5,2,3,fur);oval(19,5,1,2,dark);box(18,7,3,2,gold,1);
    if(blink){dot(20,1,null);dot(21,2,null);dot(17,2,ink)}
    return grid;
  }

  // Quati • long mobile nose, pale eye marks, ascending ringed tail.
  function coati(pose) {
    const {grid,box,oval,line,dot} = surface(56,43);
    const cinnamon='#bb6036', fur='#8d402c', light='#e88a44', dusk='#562e29', socks='#39252a';
    // The base of the tail stays attached as the tip sweeps sideways.
    for (let border of [true,false]) {
      for (let i=0;i<29;i++) {
        const x=Math.round(37+11*Math.sin(i/12)-(pose===1?4:pose===2?-3:0)*(i/28)**2);
        const y=31-i, r=i>25?2:3;
        if (border) oval(x,y,r+1,r+1,ink);
        else {
          oval(x,y,r,r,Math.floor((i+2)/4)%2 ? dusk : light);
          dot(x-r,y,Math.floor((i+2)/4)%2 ? '#854230':'#ffbc66');
        }
      }
    }
    for (const x of [17,34]) {
      box(x,31,4,11,ink,1);box(x+1,33,2,8,dusk);box(x-1,40,4,2,ink);
    }
    oval(30,28,14,9,ink);oval(30,28,13,8,dusk);
    oval(30,26,13,7,fur);oval(31,25,11,5,cinnamon);
    line(24,21,34,20,light);line(37,21,41,24,light);
    for(const x of [22,39]){
      box(x-2,31,5,12,ink,1);box(x-1,31,3,10,socks);
      box(x-3,40,5,3,ink,1);box(x-2,40,3,1,'#805043');
      oval(x,30,3,5,fur);line(x-2,30,x-1,35,cinnamon);
    }
    for(const x of [28,32,36]){line(x,23,x-2,25,light);dot(x+1,25,fur)}
    oval(19,27,8,10,ink);oval(20,27,8,9,fur);oval(19,26,7,8,cinnamon);
    for(const i of [0,2,4])line(12+i,29,15+i,34,cream);
    const sniff=pose===1 ? 1:0;
    oval(11,16,3,4,ink);oval(11,16,2,3,cream);
    oval(15,22,10,9,ink);oval(15,22,9,8,cinnamon);
    oval(14,20,8,6,light);
    oval(20,16,4,5,ink);oval(20,16,3,4,cream);oval(20,17,2,3,dusk);
    // Tapered muzzle and dark mask.
    for(let i=0;i<11;i++){
      const x=1+i,y=24-Math.floor(i*.45)+sniff;
      box(x,y,1,6+Math.floor(i*.4),ink);
      box(x,y+1,1,4+Math.floor(i*.4),dusk);
      box(x,y+3+Math.floor(i*.4),1,2,cream);
    }
    oval(13,22,6,4,dusk);line(7,21,12,17,cream,2);line(13,18,16,18,cream);
    line(10,26,16,25,cream);line(17,25,20,22,cream);
    if(pose===3)line(11,22,14,22,ink);
    else {oval(13,21,2,2,ink);box(12,20,2,1,cream);dot(14,22,amber)}
    line(3,28+sniff,9,26+sniff,ink);
    line(4,29+sniff,10,27+sniff,'#ffd89d');
    box(0,24+sniff,5,4,ink,1);box(1,24+sniff,2,1,'#917b75');
    return grid;
  }

  // Onça-pintada • compact shoulders, broad head and individual rosettes.
  function jaguar(pose) {
    const {grid,box,oval,line,dot} = surface(60,34);
    const fur='#ee9d32', sun='#ffd16a', shadow='#bc6128', sienna='#784130', spot='#44242a';
    // A heavy tail, curved towards the back.
    for(const outline of [true,false])for(let i=0;i<20;i++){
      const x=42+Math.round(Math.sin(i/12)*14);
      const y=27-Math.round(Math.max(0,i-9)**2*(pose===1 ? .14 : .1));
      const r=outline?3:2;
      oval(x,y,r,r,outline?ink:(i>17||i%5<2?spot:fur));
    }
    oval(35,21,18,10,ink);oval(35,21,17,9,shadow);oval(35,20,16,8,fur);
    oval(43,23,10,9,ink);oval(43,23,9,8,shadow);oval(42,22,8,7,fur);
    line(26,13,41,13,sun);line(41,13,48,17,sun);
    function rosette(x,y){
      box(x-2,y-2,5,5,spot,1);box(x-1,y-1,3,3,sun);dot(x,y,spot);
      dot(x-2,y,fur);dot(x+1,y+2,fur);
    }
    for(const [x,y] of [[28,15],[35,16],[43,17],[31,22],[39,23],[47,24]])rosette(x,y);
    for(const x of [34,42,45])box(x,27,2,2,spot);
    box(3,25,36,9,ink,3);
    for(const x of [4,20]){
      box(x,26,17,7,shadow,2);box(x,27,11,6,cream,2);box(x+3,26,13,4,fur,2);
      box(x+5,27,3,2,spot,1);box(x+10,28,2,2,spot);
      for(const j of [3,6])line(x+j,31,x+j,32,sienna);
    }
    for(const x of [6,25]){
      oval(x,8,5,5,ink);oval(x,8,4,4,spot);oval(x,9,3,3,'#e69e6d');
    }
    box(3,5,26,23,ink,6);box(4,6,24,21,shadow,5);
    box(4,6,23,17,fur,5);box(8,6,14,3,sun,1);
    for(const x of [5,26]){
      for(const y of [13,17,20])box(x,y,2,2,spot);
    }
    for(const [x,y] of [[9,9],[12,7],[15,9],[18,7],[21,9],[8,17],[21,17]])box(x,y,2,2,spot);
    for(const x of [10,21]){
      line(x-2,12,x+2,12,cream,2);
      if(pose===2){line(x-2,15,x+2,15,ink);dot(x-3,14,ink)}
      else {box(x-2,13,5,5,ink,1);box(x-1,14,3,3,'#a6b845');box(x,13,1,4,ink);dot(x-1,14,'#ffffff')}
      oval(x,21,5,4,cream);
    }
    box(11,21,10,5,cream,2);line(15,20,15,22,ink);line(15,22,12,23,ink);line(15,22,18,23,ink);
    box(12,18,7,3,ink,1);box(13,18,4,1,'#bc6862');
    for(const x of [7,20]){dot(x,21,sienna);dot(x+2,20,sienna);dot(x+2,22,sienna)}
    return grid;
  }

  // Coruja • spotted wings and round facial discs, feet gripping a broken branch.
  function owl(pose) {
    const {grid,box,oval,line,dot} = surface(42,47);
    const wing='#704230', wood='#9c613b', feather='#bb7842', light='#efb962';
    line(2,40,35,39,ink,6);line(2,41,36,40,wing,4);
    line(3,41,36,40,wood,2);line(4,43,16,42,feather);line(28,41,36,41,light);
    line(33,39,38,33,ink,3);line(34,39,39,34,wood);
    oval(37,31,4,2,'#234337');line(35,31,39,31,'#95b955');
    oval(20,27,13,13,ink);oval(20,27,12,12,wing);
    oval(20,28,9,10,light);oval(20,28,8,8,cream);
    for(const x of [10,30]){
      oval(x,26,4,9,ink);oval(x,26,3,8,wing);
      for(const y of [23,27,31]){line(x-2,y,x,y+1,feather);line(x,y+1,x+1,y,cream)}
    }
    for(const x of [14,22])for(let i=0;i<3;i++){
      box(x+i*2,38,2,4,ink,1);box(x+i*2,38,1,3,amber);
    }
    for(const y of [26,30,34])for(let x=16;x<=24;x+=4){dot(x-1,y,wood);dot(x,y+1,wood);dot(x+1,y,wood)}
    const n=pose===1?-1:pose===2?1:0;
    oval(20+n,13,15,12,ink);oval(20+n,13,14,11,wing);
    oval(20+n,11,13,9,feather);
    for(const x of [8,12,16,20,24,28])line(x+n,6,x+n+2,7,light);
    for(const x of [14+n,26+n]){
      oval(x,14,7,8,wing);oval(x,14,6,7,cream);
      if(pose===3){line(x-3,14,x+3,14,wing);dot(x-4,13,wing);dot(x+4,13,wing)}
      else{
        oval(x,14,5,5,ink);oval(x,14,4,4,'#ffd44f');oval(x+n,14,3,3,ink);
        box(x+n-1,12,2,2,'#ffffff');dot(x+n+2,15,cream);
      }
    }
    line(17+n,17,22+n,17,ink,2);
    for(let i=0;i<3;i++)box(18+n+i,17+i,5-2*i,2,i>1?'#d16e2f':amber);
    return grid;
  }

  // Beija-flor • two forked tail feathers, narrow bill and a four-position wing.
  function hummingbird(pose) {
    const {grid,box,oval,line,dot} = surface(55,43);
    const deep='#153851', blue='#18547a', mint='#5df1bf', teal='#128982', emerald='#218659';
    for(const [x,y] of [[47,40],[52,35]]){
      line(27,23,x,y,ink,3);line(30,25,x,y,blue,2);line(34,27,x,y,'#54b3c9');
    }
    function wing(x,y,far){
      // The primaries overlap at their base and fan out on the downstroke.
      for(const outline of [true,false])for(let j=0;j<5;j++){
        const ex=x-j*2,ey=y+j*3, w=j<3?4:3;
        const color=far?'#62557a':j<2?'#61598c':'#506c90';
        line(26,19,ex,ey,outline?ink:color,w+(outline?1:0));
        if(!outline)line(26,19,ex,ey,far?'#9375a2':'#afc9e3');
      }
    }
    wing(31+pose,3+Math.floor(pose/2),true);
    oval(25,20,10,8,ink);oval(26,20,9,7,deep);
    oval(24,21,9,6,emerald);oval(22,22,9,6,ink);oval(22,22,8,5,cream);oval(21,20,7,5,'#c84478');
    line(16,19,21,22,'#f88991');line(23,20,24,23,'#eb6f8e');
    const [x,y]=[[48,0],[50,5],[50,13],[49,8]][pose];
    wing(x,y,false);oval(31,21,6,4,ink);oval(31,21,5,3,teal);line(29,20,33,19,mint);
    oval(20,14,8,7,ink);oval(20,14,7,6,teal);oval(19,13,6,4,emerald);
    line(14,12,18,9,mint);line(18,9,22,9,mint);
    line(0,17,17,14,ink);line(4,17,16,15,ink,2);
    line(17,14,26,13,deep,2);
    box(21,13,4,1,cream);oval(18,13,2,2,ink);dot(17,12,cream);
    line(23,17,26,15,mint);dot(26,22,mint);
    return grid;
  }

  function butterfly(pose, warm=false) {
    const {grid,box,line,dot} = surface(27,21);
    const blue=warm?'#ed7436':'#2d96ca', gleam=warm?'#ffda61':'#8ce9ef';
    const span=[11,8,4,7][pose];
    for(const d of [-1,1]){
      const rx=(i)=>13+d*Math.round(i*span/11);
      const row=(a,b,y,c)=>box(Math.min(rx(a),rx(b)),y,1+Math.abs(rx(a)-rx(b)),1,c);
      for(let i=0;i<=10;i++){
        const y=2+i, edge=Math.max(1,6-i), tip=Math.min(12,9+i,17-i);
        row(edge,tip,y,ink);
        if(i>1&&i<10)row(edge+1,tip-2,y,blue);
      }
      for(let i=0;i<7;i++){
        const y=12+i, edge=1+Math.max(0,i-4), tip=8-Math.max(0,i-2);
        row(edge,tip,y,ink);if(i<5)row(edge+1,tip-2,y,blue);
      }
      line(rx(1),11,rx(10),6,ink);line(rx(2),10,rx(7),5,gleam);
      dot(rx(6),14,gleam);dot(rx(4),15,gleam);dot(rx(9),3,cream);
      dot(rx(11),7,cream);dot(rx(10),8,cream);dot(rx(7),13,cream);
      line(13,8,rx(3),4,ink);
    }
    box(12,7,3,9,ink,1);box(13,8,1,4,amber);
    return grid;
  }

  const visitors = {
    ...window.EmaeRios?.visitors, capivara: capy, quati: coati, coruja: owl, onca: jaguar,
    'beija-flor': hummingbird, borboletas: butterfly
  };
  const effects = ['chuva', 'folhas', 'neblina', 'vaga-lumes', ...(window.EmaeRios?['rio-vento','rio-sol']:[])];
  const poses = new Map();
  function sprite(kind, pose=0, warm=false) {
    const key = kind + '/' + pose + (warm ? '/orange' : '');
    if (poses.has(key)) return poses.get(key);
    const cells = visitors[kind](pose,warm), canvas = document.createElement('canvas');
    canvas.width = cells[0].length; canvas.height = cells.length;
    const ctx = canvas.getContext('2d');
    for (let y=0;y<cells.length;y++) for (let x=0;x<canvas.width;x++) {
      if (cells[y][x]) {
        ctx.fillStyle=cells[y][x];
        ctx.fillRect(x,y,1,1);
      }
    }
    poses.set(key,canvas);
    return canvas;
  }
  const round=Math.round, sin=Math.sin, cos=Math.cos;
  function wildlife(ctx,kind,t,w,h,icon=false) {
    const wing = Math.floor(t*16)%4, angle=sin(t*2.4);
    const blink=(t+1.35)%4.3<.16;
    let pose=0;
    switch(kind) {
      case 'rio-ra': case 'rio-mirim': case 'capivara': pose=Number(blink); break;
      case 'quati': pose=blink?3:angle>.58?1:angle<-.58?2:0;break;
      case 'onca': pose=blink?2:angle>.4?1:0;break;
      case 'coruja': pose=blink?3:sin(t*.95)>.82?1:sin(t*.95)<-.82?2:0;break;
      case 'beija-flor': pose=wing;break;
      case 'borboletas': pose=Math.floor(t*9)%4;break;
    }
    const art=sprite(kind,pose);
    function stamp(img,x,y,width) {
      const height=round(width*img.height/img.width);
      ctx.drawImage(img,round(x-width/2),round(y-height/2),round(width),height);
    }
    if (icon) {
      stamp(art,w*.5,h*.5,Math.min(w*.95,h*.95*art.width/art.height));
      return;
    }
    if (kind==='borboletas') {
      for(const [i,x,y,s] of [[0,.86,.32,.16],[1,.11,.42,.11],[2,.77,.16,.09]]) {
        const img=sprite(kind,(pose+i)%4,i===1);
        stamp(img,w*(x+.035*sin(t*1.4+i)),h*(y+.04*cos(t*2.4+i)),Math.min(w,h*1.45)*s);
      }
      return;
    }
    if(kind==='beija-flor'){
      stamp(art,w*(.838+.018*sin(t*2)),h*(.31+.025*cos(5*t)+.02*sin(t*1.3)),Math.min(w*.235,h*.31));
      return;
    }
    if(kind==='coruja') {
      // Continue the perch behind the owl into the edge of the scene.
      const width=Math.min(w*.242,h*.32);
      const sx=round(w*.84+width*.28),sy=round(h*.35+width*.365);
      for(let x=sx;x<w;x++){
        const y=sy-Math.floor((x-sx)*.2), thickness=Math.max(5,round(width*.14+(x-sx)*.1));
        ctx.fillStyle=ink;ctx.fillRect(x,y,1,thickness);
        ctx.fillStyle='#704230';ctx.fillRect(x,y+1,1,thickness-2);
        ctx.fillStyle='#bb7842';ctx.fillRect(x,y+1,1,2);
      }
      stamp(art,w*.84,h*.35,width);
      return;
    }
    const width=Math.min(w*(kind==='onca' ? .344 : .313),h*(kind==='onca' ? .48 : .43));
    const height=round(width*art.height/art.width), x=.81*w, base=round(.896*h);
    ctx.fillStyle='#11212770';
    ctx.beginPath();
    ctx.ellipse(x+width*.06,base-1,width*.405,Math.max(2,height*.079),0,0,2*Math.PI);
    ctx.fill();
    // One cell of breathing, feet anchored.
    const rise = angle>.4 ? 1 : 0;
    ctx.drawImage(art,round(x-width/2),base-height-rise,round(width),height+rise);
  }

  function weather(ctx,kind,t,w,h,icon=false) {
    if(kind.startsWith('rio-'))return EmaeRios.weather(ctx,kind,t,w,h,icon);
    const dots=icon?7:30;
    if (kind==='vaga-lumes') {
      for (let i=0;i<dots;i++) {
        const u=.06+.86*((i*53+9)%332)/332+.022*sin(.87*t+i*2.7);
        const v=.08+.81*((i*79+25)%146)/146+.024*sin(1.1*t-i/3);
        if (!icon && u>.19 && u<.73 && v<.75) continue;
        const x=round(u*w),y=round(v*h);
        const opacity=.58+.42*sin(t*1.9+i*21), r=icon?18:8+i%4*3;
        const glow=ctx.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,'rgba(248,245,89,'+opacity*.82+')'); glow.addColorStop(.3,'#f7df543d'); glow.addColorStop(1,'#8cfa8800');
        ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
        ctx.fillStyle='#fff9a3';ctx.fillRect(x-1,y-1,3,3);
        if (opacity>.82 || icon) {
          ctx.fillStyle='#fff6a7bb';ctx.fillRect(x-4,y,9,1);ctx.fillRect(x,y-4,1,9);
        }
      }
    } else if (kind==='chuva') {
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#15395a61');sky.addColorStop(.65,'#548eaa17');sky.addColorStop(1,'#13395255');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      // Três distâncias, com respingos junto ao chão. Poupar o rosto.
      for(let i=0;i<(icon?20:94);i++){
        const layer=i%3, f=(i*.38197+t*(.68+layer*.27))%1;
        const u=(i*.7123+1.17-f*.17+.018*sin(t+i))%1;
        const x=round(u*w),ground=round(h*(.82+(i*31%17)*.01)),y=round(f*(ground+22))-17;
        const face=!icon&&u>.32&&u<.68&&y>h*.18&&y<h*.64;
        ctx.fillStyle=face?'#d3efff30':['#d0eeff50','#d0eeff85','#f0faffba'][layer];
        for(let j=0;j<2+layer;j++)ctx.fillRect(x-j,y+j*3,1,3);
        if(layer===2&&f>.87&&!face){
          const n=round((f-.87)*60);
          ctx.fillStyle=f<.95?'#e6ffffb0':'#bdeef25a';
          ctx.fillRect(x-n-4,ground,3,1);ctx.fillRect(x+n-5,ground,3,1);
          ctx.fillRect(x-5,ground+1,4,1);
        }
      }
    } else if(kind==='neblina'){
      // Luz do amanhecer sobre bancos de névoa que cruzam a base do cenário.
      const haze=ctx.createLinearGradient(0,h*.32,0,h);
      haze.addColorStop(0,'#fff4cb00');haze.addColorStop(.37,'#ffefbf27');haze.addColorStop(1,'#b5dae670');
      ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
      for(let i=0;i<7;i++){
        const x=w*((i*.647+(.017+i%3*.009)*t)%1), y=h*(.55+(i%4)*.13+.025*sin(.7*t+i));
        const rx=w*(.37+i%3*.08),ry=h*(icon ? .21:.085+.027*(i%4));
        ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
        const mist=ctx.createRadialGradient(0,0,0,0,0,1);
        mist.addColorStop(0,icon?'#fff6daca':i%2?'#ffeec477':'#d6f4ff85');
        mist.addColorStop(1,'#ccecf500');ctx.fillStyle=mist;
        for(const offset of [-w/rx,0,w/rx]) {
          ctx.save();ctx.translate(offset,0);ctx.fillRect(-1,-1,2,2);ctx.restore();
        }
        ctx.restore();
      }
    } else if(kind==='folhas'){
      const palette=[['#964322','#e97332','#ffcd76'],['#416135','#a3c759','#e4ee8d'],['#a57521','#ffbe46','#fff3a3']];
      for(let i=0;i<(icon?6:20);i++){
        const p=(.08+t*.081*(1+i%4*.17)+i*.467)%1;
        const u=(1.08+i*.373+.32*p+.074*sin(4*Math.PI*p+i*3))%1;
        if(!icon&&u>.32&&u<.68&&p>.17&&p<.62)continue;
        const n=icon?11:7+i%5,flip=cos(t*2+i);
        const [shade,mid,light]=palette[i%3];
        ctx.save();ctx.translate(round(u*w),round((h+32)*p)-16);
        ctx.rotate(.75*sin(i+t*1.7)-.55);ctx.fillStyle=shade;
        ctx.fillRect(0,round(n/2)-2,1,4);
        for(let j=0;j<n;j++){
          const d=round(sin(j*Math.PI/n)*(1+Math.abs(flip)*n*.26)),a=round(1.7*sin(j/n*Math.PI));
          const y=j-round(n/2);
          ctx.fillStyle=shade;ctx.fillRect(a-d,y,2*d+1,1);
          ctx.fillStyle=mid;ctx.fillRect(a-d+1,y,Math.max(1,2*d-1),1);
          ctx.fillStyle=light;ctx.fillRect(a,y,j%3===1?d:1,1);
        }
        ctx.restore();
      }
    }
  }

  // A single absolute canvas per postcard. Keep raster aspect on all profile crops.
  function Layer({visitor,effect,scene,still=false}) {
    const animal=Object.hasOwn(visitors,visitor)?visitor:null;
    const sky=effects.includes(effect) && (effect!=='vaga-lumes'||scene===2||scene===8)?effect:null;
    if (!animal&&!sky) return null;
    return h(Scene,{animal,sky,still});
  }
  function Scene({animal,sky,still}) {
    const ref=React.useRef(null);
    React.useLayoutEffect(()=>{
      const canvas=ref.current, ctx=canvas.getContext('2d');
      if(!ctx)return;
      const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:true};
      let id=0, visible=true, last=0, t=0;
      function paint(){
        const {width:w,height:h}=canvas;
        ctx.clearRect(0,0,w,h);
        ctx.imageSmoothingEnabled=false;
        if(sky)weather(ctx,sky,t,w,h);
        if(animal)wildlife(ctx,animal,t,w,h);
      }
      function resize(){
        const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
        const width=Math.min(660,Math.max(100,round(220*ratio)));
        if(canvas.height!==220)canvas.height=220;
        if(canvas.width!==width)canvas.width=width;
        paint();
      }
      const delay=sky||animal==='beija-flor'||animal==='borboletas'?50:100;
      function tick(now){
        if(now-last>=delay){
          t+=Math.min(now-last,120)/1000;last=now;paint();
        }
        id=requestAnimationFrame(tick);
      }
      function schedule(){
        if(id)cancelAnimationFrame(id);
        id=0;
        if(!still&&!reduce.matches&&visible&&!document.hidden){
          last=performance.now();id=requestAnimationFrame(tick);
        }else if(reduce.matches||still){t=0;paint()}
      }
      const size=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
      const viewport=!still&&typeof IntersectionObserver==='function'?
        new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;schedule()}):null;
      size?.observe(canvas);viewport?.observe(canvas);
      if(!still){
        reduce.addEventListener?.('change',schedule);
        document.addEventListener('visibilitychange',schedule);
      }
      resize();schedule();
      return ()=>{
        size?.disconnect();viewport?.disconnect();if(id)cancelAnimationFrame(id);
        reduce.removeEventListener?.('change',schedule);
        document.removeEventListener('visibilitychange',schedule);
      };
    },[animal,sky,still]);
    const ground=['capivara','quati','onca','rio-ra','rio-mirim'].includes(animal);
    return h('canvas',{ref,className:'fra-scene'+(ground?' fra-ground':animal&&animal!=='borboletas'?' fra-wing':''),'aria-hidden':true});
  }

  // Frames are vectors to preserve the linework over a small circular avatar.
  // No shared SVG IDs: the same frame may be mounted for many players in a list.
  const themes = {
    mata:     ['#377b45','#9ed74d','#e75c89','#ffc7c7','#47b7ee'],
    cerrado:  ['#6c7835','#c2cf56','#f0a023','#ffe777','#f67a34'],
    pantanal: ['#126b5e','#61d19d','#80d4ff','#f5f7ff','#de79df'],
    aguape:   ['#356638','#9ad663','#9675d2','#dfbdff','#ecaf43'],
    penas:    ['#184960','#32bdb3','#217493','#57d0ca','#ef9550'],
    fossil:   ['#764628','#d49451','#d6934b','#f4d891','#e19d42']
  };
  const border='#163934', gold='#fdd777';
  const group=(transform,...kids)=>h('g',{transform},...kids);
  const shape=(d,fill,stroke=border,strokeWidth=1.25)=>h('path',{d,fill,stroke,strokeWidth});
  const stroke=(d,color,size=1.4)=>shape(d,'none',color,size);
  const circle=(cx,cy,r,fill,stroke='none',strokeWidth=1)=>h('circle',{cx,cy,r,fill,stroke,strokeWidth});
  const place=(x,y,a=0,s=1)=>'translate('+x+' '+y+') rotate('+a+') scale('+s+')';
  const repeat=(count,make)=>Array.from({length:count},(_,i)=>make(i));

  function leaf(kind,x,y,angle,scale=1) {
    const [dark,light]=themes[kind];
    if(kind==='pantanal') return group(place(x,y,angle,scale),
      shape('M0 0 Q-12 -4 -7 -13 Q-2 -20 0 -11 Q6 -18 8 -11 Q11 -4 0 0Z',light,dark),
      stroke('M0 -1V-10 M0 -2L-5 -10 M0 -2L5 -9',dark,.9));
    if(kind==='cerrado') return group(place(x,y,angle,scale),
      shape('M0 0 Q-9 -6 3 -20 Q7 -8 0 0Z',light,dark),stroke('M0 -1L2 -14',dark,1.15));
    return group(place(x,y,angle,scale),
      shape('M0 0 Q-10 -5 -5 -16 Q6 -15 0 0Z',light,dark),
      shape('M0 -1 Q-8 -6 -5 -15Z',dark,'none'),
      stroke('M0 -1 Q-3 -6 -4 -13 M-2 -6L0 -10','#e6f5a3',1));
  }

  function bloom(kind,x,y,size,rot=0) {
    const palette=themes[kind], base=palette[2], tip=palette[3];
    if(kind==='mata')return group(place(x,y,rot,size),
      // Orchid petals and folded lip.
      ...repeat(3,i=>group('rotate('+i*120+')',shape('M0 1 Q-8 -8 0 -12 Q7 -9 0 1',base,'#783842'))),
      shape('M0 0 C-5 -9 -16 -7 -12 0 Q-9 6 0 1 C11 8 18 -3 9 -5 Q4 -6 0 0',tip,'#783842'),
      shape('M0 -1 C-5 -2 -8 7 0 11 Q10 6 3 0Z',base,'#783842'),
      circle(0,1,3,gold,'#77352e'));
    if(kind==='pantanal')return group(place(x,y,rot,size),
      ...repeat(7,i=>group('rotate('+(i*51.43)+')',shape('M0 2 Q-6 -6 0 -13 Q6 -6 0 2Z',tip,'#235772'))),
      ...repeat(5,i=>group('rotate('+(i*72+25)+')',shape('M0 2 Q-4 -3 0 -9 Q4 -3 0 2Z',base,'#285990',.75))),
      circle(0,0,3.4,'#ffd649','#9e6342'));
    if(kind==='aguape')return group(place(x,y,rot,size),
      ...repeat(6,i=>group('rotate('+(i*60)+')',
        shape('M0 1 C-10 -7 -4 -15 0 -12 C6 -14 7 -5 0 1Z',tip,'#543777'),
        stroke('M0 -2L0 -7',base,1.7))),
      circle(0,-8,2.8,'#f8cc4f','#64418e',1.4),circle(0,0,2.8,'#7654b2','#563582'));
    return group(place(x,y,rot,size),
      ...repeat(5,i=>group('rotate('+(i*72)+')',shape('M0 2 C-11 -5 -6 -15 0 -12 C7 -15 10 -5 0 2Z',tip,'#80411c'),
        stroke('M0 -2L0 -7',base,2.1))),circle(0,0,3.2,'#cf6c20','#803720'));
  }

  function moth(color,still){
    return h('g',{className:still?undefined:'fra-flutter'},
      ...[1,-1].map(d=>group('scale('+d+' 1)',
        shape('M0 0 C0 -4 11 -13 13 -9 Q14 -1 8 1 C13 6 7 14 1 4Z',color,ink,1.8),
        stroke('M0 0L8 1 M0 0L10 -7 M0 0L5 5',ink,1),
        circle(10,-5,1.3,cream),circle(6,6,1.2,cream))),
      stroke('M0 5V-4 M-3 -8L0 -4L3 -8',ink,1.7));
  }
  function finalBird(kind){
    // A bird characteristic of the biome crowns the final album stage.
    if(kind==='mata')return group(place(49,11,0,.91),
      shape('M-11 6Q-13 -10 -3 -10Q7 -10 7 6L3 9H-9Z',ink,ink),
      shape('M3 7 Q-8 6 -7 -4Q-5 -10 3 -6Z','#ffe9ac',ink),
      shape('M2 -7 C13 -9 20 -5 17 3 Q15 0 11 0H2Z','#ff9d38',ink),
      stroke('M4 -5L10 -5','#ffda66',1.8),circle(14,-3,2.3,ink),
      circle(-3,-4,2.9,'#59c0d0',ink),circle(-3,-4,1.6,ink),circle(-3.5,-5,.8,cream));
    if(kind==='pantanal')return group(place(49,12,0,.87),
      shape('M-14 8 Q-3 -3 -7 -6 Q-7 -13 3 -12 L8 -6 L4 2L12 8Z',ink,ink),
      shape('M6 -9 Q19 -8 23 -13 Q19 -4 5 -4Z','#3d4653',ink),
      shape('M-9 3Q-4 6 6 2L8 7L-13 9Z','#eb5530',ink),
      stroke('M-15 9Q-7 7 11 8',cream,3),circle(0,-8,1.7,gold),circle(0,-8,.8,ink));
    return group(place(50,11,0,.91),
      shape('M-13 8Q-15 -10 -2 -10 Q10 -10 9 2L4 8Z','#2776b2',ink),
      shape('M-8 5 Q-4 -6 6 -5 L7 6L3 10H-7Z','#facc4b',ink),
      shape('M-4 -6Q7 -9 7 0Q-4 1 -4 -6Z',cream,ink),
      shape('M6 -7 Q16 -6 11 5L7 1 Z','#3e3442',ink),
      stroke('M-7 -7L-4 -9L0 -9','#65bf80',2.8),circle(2,-4,1.8,ink),circle(2,-4,.6,cream));
  }
  function fern(kind,stage,still) {
    const [dark,,base,tip,color]=themes[kind];
    const left=()=>group('',stage>=2&&stroke('M49 89Q8 84 10 43',dark,3),
      stage>=2&&stroke('M49 88Q8 83 10 43',gold,.9),
      stage>=2&&leaf(kind,12,56,-10,.87),stage>=2&&leaf(kind,12,60,42,.89),
      stage>=2&&leaf(kind,20,73,-44,.97),stage>=2&&leaf(kind,28,81,-8,.93),
      stage>=3&&leaf(kind,13,37,-8,.83),stage>=3&&leaf(kind,14,38,55,.89),
      stage>=3&&bloom(kind,12,45,.8,-7),stage>=3&&bloom(kind,25,77,.92,12),
      stage>=4&&leaf(kind,24,21,-16,.74),
      stage>=5&&leaf(kind,28,16,48,.75),stage>=5&&circle(33,10,2.4,tip,dark));
    return group('',left(),group('translate(100 0) scale(-1 1)',left()),
      // Each biome starts with its own seedling, which remains below the blooms.
      stroke('M50 94V82',dark,2.4),
      leaf(kind,49,90,-51,stage===1?1.24:1),leaf(kind,51,90,62,stage===1?1.21:1),
      stage===1&&group('',circle(50,92,4.5,base,dark),circle(49,90,1.6,tip)),
      stage>=2&&bloom(kind,50,89,.77),
      stage>=4&&group(place(20,24,-28,.78),moth(color,still)),
      stage>=4&&group(place(80,24,28,.78),moth(color,still)),
      stage>=5&&finalBird(kind));
  }
  function plumage(){
    function feather(x,y,rot,size,fill){
      return group(place(x,y,rot,size),
        shape('M0 0 C-9 -11 -6 -26 1 -32 Q11 -25 7 -16 L4 -16 L7 -13 Q7 -7 0 0Z',fill,ink),
        stroke('M0 0L0 -26 M0 -13L-5 -17 M0 -10L5 -15 M0 -20L5 -24',cream,1.3),
        shape('M-4 -22 Q-1 -29 1 -31 L5 -25Z','#153d55','none'));
    }
    const side=()=>group('',feather(14,52,6,.95,'#3768a9'),feather(21,72,-26,1,'#3cc3c0'),
      feather(36,84,-48,.95,'#ec7c42'),feather(48,92,-66,.86,'#ffc550'));
    return group('',side(),group('translate(100 0) scale(-1 1)',side()),
      shape('M50 78L59 89L50 99L41 89Z','#184458',ink),circle(50,89,4,'#5fdbdc',gold,1.5));
  }
  function fossil(){
    const side=()=>group('',
      stroke('M39 89Q-5 76 15 31',ink,9),stroke('M39 89Q-5 76 15 31','#a16946',6),
      ...repeat(7,i=>group('rotate('+(i*10-24)+' 50 50)',
        shape('M6 46L14 48L13 53L6 54Z','#eac17c','#69372a',1))),
      stroke('M20 27Q18 15 35 10 M21 21L17 17 M25 15L23 10 M26 15L31 17','#a86933',3));
    return group('',side(),group('translate(100 0) scale(-1 1)',side()),group(place(50,85),
      circle(0,0,13.7,'#e5b360',ink,1.6),
      ...repeat(11,i=>group('rotate('+i*32+')',stroke('M-1 -13L2 -7','#8c4827',1.3))),
      shape('M-10 8C-15 -6 -2 -16 7 -7C16 1 4 14 -4 6 C-9 1 -4 -6 2 -4 C6 -1 3 4 0 2','#ffc96e','#783c26',2.5)));
  }
  function Frame({frame,stage=1,still=false}) {
    if(window.EmaeRios&&['rio-pinta','rio-vitral'].includes(frame))return h(EmaeRios.Frame,{frame});
    if(window.EmaeCyclePrizes?.has(frame)&&frame.includes('-f'))return h(EmaeCyclePrizes.Frame,{frame,still});
    if(frame==='g27frame'&&window.EmaeGuardianArt)return h(EmaeGuardianArt.Frame,{stage});
    if (!Object.hasOwn(themes,frame))return null;
    const level=Math.max(1,Math.min(5,Math.floor(Number(stage))||1));
    const fixed=frame==='aguape'?3:frame==='fossil'||frame==='penas'?1:level;
    return h('svg',{className:'fra-frame',viewBox:'0 0 100 100','aria-hidden':true,focusable:'false',
      strokeLinecap:'round',strokeLinejoin:'round'},
      circle(50,50,39,'none',border,6),circle(50,50,39,'none',fixed===5?'#ffae2d':themes[frame][0],4),
      circle(50,50,38,'none',gold,1.9),
      fixed===5&&circle(50,50,42,'none',gold,1.6),
      frame==='penas'?plumage():frame==='fossil'?fossil():fern(frame,fixed,still));
  }

  // One vector drawing for the store sample and the actual seal. No card data.
  function Burst({item}) {
    if(item?.startsWith('sol-')&&window.EmaeLuz)return h(EmaeLuz.Burst,{item});
    const path=(d,fill,props)=>h('path',{d,fill,...props});
    const line=(d,stroke,width=1)=>path(d,'none',{stroke,strokeWidth:width});
    const colors=[['#136b86','#54cecb','#193d63'],['#cb572e','#ffc962','#8b3431'],['#216951','#a7cb69','#143d38']];
    function plume(x,y,angle,k,size,index){
      const [mid,light,shade]=colors[k];
      return h('g',{key:index,transform:'translate('+x+' '+y+') rotate('+angle+') scale('+size+')'},
        h('g',{className:'fr-plume',style:{'--i':index%4}},
          path('M0 20Q-19 7-6-17L-4-10L-4-21Q1-30 10-36Q7-24 10-15L6-8L10-11Q13 10 0 20Z',mid,{stroke:shade,strokeWidth:1.5}),
          path('M0 19Q-7 2 10-36Q7-24 10-15L6-8L10-11Q13 10 0 19Z',light),
          path('M-4-21Q1-30 10-36L8-23L-4-13ZM-10 0L-4 7L-3 13Q-9 8-10 0',shade),
          line('M-2 27Q-3-2 7-29M-1 7L6-1M1-6L-4-14M0 0L6-7','#fff0bc',1.6)));
    }
    function paw(x,y,angle,i){
      return h('g',{key:i,transform:'translate('+x+' '+y+') rotate('+angle+')'},
        h('g',{className:'fr-paw',style:{'--i':i}},
          path('M-11 5Q-6-6 0-3Q6-6 11 5Q17 16 6 14Q0 18-6 14Q-17 16-11 5Z','#efb663',{stroke:'#542e20',strokeWidth:1.4}),
          [[-13,-3,-26],[-6,-12,-12],[4,-13,9],[13,-5,26]].map(([cx,cy,a],key)=>
           h('ellipse',{key,cx,cy,rx:4.3,ry:6,transform:'rotate('+a+' '+cx+' '+cy+')',fill:'#ffe3a1',stroke:'#573224',strokeWidth:1.2})),
          line('M-8 6Q-5 0 0 0','#fff5c5',2)));
    }
    const art=item==='plumas'?
     [[36,101,-60,1,.82],[285,123,45,2,.71],[74,50,-32,0,.96],[249,48,18,1,.84],[23,39,-41,2,.52],[295,66,46,0,.64],[94,115,-18,2,.51],[226,99,22,0,.6]].map((p,i)=>plume(...p,i)):
     item==='rastro'?
     [[29,142,24],[65,119,14],[49,82,7],[84,55,42],[232,94,40],[263,71,10],[277,31,37]].map((p,i)=>paw(...p,i)):
     item==='revelacao'?h('g',{className:'fr-focus'},
      line('M32 53V24H68M252 24H288V53M288 127V156H252M68 156H32V127','#ffda8a',3),
      line('M40 90H63M257 90H280M160 16V30M160 150V164','#fff6cf',2),
      h('circle',{cx:160,cy:90,r:68,stroke:'#ffdc9a',strokeOpacity:.65,strokeDasharray:'1 5',fill:'none'}),
      [0,1,2,3,4,5].map(i=>h('g',{key:i,transform:'rotate('+(60*i)+' 160 90)'},
        path('M160 27A63 63 0 0 1 214.6 58.5L166 75L130 62Z','#ebac5c33',{stroke:'#fff2c8',strokeWidth:1.25,className:'fr-blade'})))):null;
    if(!art)return null;
    return h('svg',{viewBox:'0 0 320 180',className:'fr-burst','aria-hidden':true,focusable:'false',strokeLinecap:'round',strokeLinejoin:'round'},
      art,item!=='revelacao'&&[[23,67],[104,26],[220,38],[254,136],[94,142],[303,94],[79,84],[239,72]].map(([x,y],i)=>
       h('g',{key:i,transform:'translate('+x+' '+y+') scale('+(i%2?.62:1)+')'},
        path('M0-8Q0 0 6 0Q0 0 0 8Q0 0-6 0Q0 0 0-8','#ffdf8e',{className:'fr-glint',style:{'--i':i%4}}))));
  }

  function Sample({item}) {
    const ref=React.useRef(null);
    React.useLayoutEffect(()=>{
      const ctx=ref.current.getContext('2d');
      if(!ctx)return;
      ctx.clearRect(0,0,96,96);
      ctx.imageSmoothingEnabled=false;
      if(Object.hasOwn(visitors,item))wildlife(ctx,item,0,96,96,true);
      else {
        const bg=ctx.createLinearGradient(0,0,0,96);
        bg.addColorStop(0,item==='vaga-lumes'?'#151d4e':'#3b6c75');
        bg.addColorStop(1,item==='vaga-lumes'?'#14454c':'#17483e');
        ctx.fillStyle=bg;ctx.fillRect(0,0,96,96);
        weather(ctx,item,0,96,96,true);
      }
    },[item]);
    return h('canvas',{ref,width:96,height:96,className:'fra-sample','aria-hidden':true});
  }
  // Shop miniatures and collection stamps. Silhouettes remain legible at 40 px.
  const extras = {
    olhar: 'title', naturalista: 'title', ornitologo: 'title', guardiao: 'title',
    noturna: 'stamp', insetos: 'stamp', amazonia: 'stamp', aves: 'stamp', micro: 'stamp', fosseis: 'stamp',
    'cam-musgo': 'camera', 'cam-cobre': 'camera', 'cam-azul': 'camera',
    couro: 'cover', herbario: 'cover', caderno: 'cover',
    cortica: 'display', museu: 'display', lab: 'display',
    plumas: 'opening', rastro: 'opening', revelacao: 'opening',
    madeira: 'mat', floresta: 'mat', estacao: 'mat',
    viva: 'reaction', uau: 'reaction'
  };
  const rectangle=(x,y,width,height,fill,rx=3,stroke=ink,strokeWidth=2.6)=>
    h('rect',{x,y,width,height,fill,rx,stroke,strokeWidth});
  const star=(x,y,size,color=gold)=>group(place(x,y,0,size),
    shape('M0 -12L3 -3L11 0L3 3L0 12L-3 3L-11 0L-3 -3Z',color,ink,1.8));
  function print(x,y,a,s,color){
    return group(place(x,y,a,s),
      shape('M-10 6 Q0 -10 10 6 Q15 16 0 11 Q-16 16 -10 6Z',color,'none'),
      ...[-1,1].map(side=>group('scale('+side+' 1)',circle(12,-3,3.5,color),circle(5,-10,4,color))));
  }
  function feather(x,y,angle,s){
    return group(place(x,y,angle,s),
      shape('M0 29Q-19 11 -14 -5L-5 -7L-13 -10Q-10 -29 0 -31 Q14 -26 15 -8 L7 -3L15 -4Q19 10 0 29Z','#3daec5',ink,2.5),
      shape('M-11 -18 Q-9 -28 0 -31 Q9 -27 12 -16Z','#ef8236',ink,2),
      stroke('M0 34V-22 M0 2L8 -5 M0 14L-9 4',cream,2));
  }
  function emblem(item){
    switch(item){
      case 'olhar':return group('',shape('M-27 0Q0 -29 27 0Q0 29 -27 0Z',cream,ink,2.5),
        circle(0,0,13,'#48b7ae',ink,2),circle(0,0,8,ink),circle(-4,-5,3,cream));
      case 'naturalista':return group('',leaf('mata',-5,14,-27,1.95),leaf('pantanal',2,11,44,1.57),
        stroke('M0 19L0 -3',gold,3),circle(0,16,4,amber,ink));
      case 'ornitologo':return feather(0,0,29,.86);
      case 'guardiao':return group('',shape('M-21 -16L0 -25L21 -16Q21 17 0 27Q-21 17 -21 -16Z','#368477',gold,3),
        print(0,-1,0,1,gold));
      case 'noturna':return group('',shape('M4 -25 A25 25 0 1 0 23 11 Q-8 13 4 -25Z',cream,ink,2),
        star(15,-11,.88),star(-15,-24,.55));
      case 'insetos':return group(place(0,0,-19,1.84),moth('#f59441',true));
      case 'amazonia':return group('',leaf('mata',-3,19,-11,2.4),leaf('pantanal',4,17,54,1.54),
        shape('M16 -24 Q34 1 16 1 Q-2 1 16 -24Z','#7cdef8',ink,2),circle(13,-6,2.1,cream));
      case 'aves':return group('translate(-85 -19) scale(1.7)',finalBird('mata'));
      case 'micro':return group('',stroke('M-12 16 C-28 -2 -13 -23 5 -10 C20 3 12 15 3 17H-17','#9fdecf',7),
        group('rotate(33)',rectangle(-3,-26,12,28,cream,2),rectangle(-5,-27,16,6,'#4ab5b6'),rectangle(-1,1,8,6,amber,1)),
        stroke('M-18 22H18 M1 13H23',gold,5),circle(-7,-10,6,'#467b95',ink,2));
      case 'fosseis':return group('',circle(0,0,24,'#e3ac5d',ink,2),
        ...repeat(12,i=>group('rotate('+i*30+')',stroke('M0 -24L4 -13','#8e4a27',2.4))),
        shape('M-16 15C-29 -3 -7 -28 11 -13C28 0 9 24 -7 11 C-17 1 -6 -11 4 -6 C12 -1 6 8 0 2','#ffdb94','#633420',3.8));
    }
  }
  function badge(item,type){
    const shade=({noturna:'#364478',insetos:'#286e6a',amazonia:'#28603a',aves:'#287494',
      micro:'#525183',fosseis:'#8f593c',olhar:'#245271',naturalista:'#235939',ornitologo:'#6d4055',guardiao:'#25415e'})[item];
    if(type==='title')return group('',
      shape('M28 50L10 92L31 85L39 97L50 66L61 97L69 85L90 92L72 50Z','#bc4c42',ink,3),
      circle(50,41,36,gold,ink,3),circle(50,41,30,shade,ink,2),
      group('translate(50 41)',emblem(item)),star(50,75,.75));
    return group('',
      ...repeat(16,i=>group('rotate('+i*22.5+' 50 50)',circle(50,12,8,shade,ink,2))),
      circle(50,50,42,shade),circle(50,50,37,'none',gold,2.5),
      group('translate(50 50)',emblem(item)),
      ...[1,-1].map(d=>group(place(50,50+d*32),stroke('M-6 0H6',gold,2),circle(10,0,1.4,gold),circle(-10,0,1.4,gold))));
  }
  function camera(item) {
    const [cloth,bright]=({'cam-musgo':['#476143','#a8cc60'],'cam-cobre':['#99442b','#f8aa54'],
      'cam-azul':['#264571','#57cee3']})[item];
    return group('',
      stroke('M12 51Q4 8 40 8T88 52',ink,10),stroke('M12 51Q4 8 40 8T88 52',cloth,6),
      stroke('M24 16Q32 10 46 11',bright,3),
      rectangle(14,29,15,9,bright),
      shape('M30 39L38 22H63L70 39Z',cloth,ink,3),rectangle(43,26,15,5,'#b8e3da',1),
      rectangle(6,36,88,48,cloth,8,ink,3),rectangle(8,37,82,9,bright,4,ink,1.8),
      rectangle(10,46,15,36,'#253441',5),stroke('M14 54V72 M20 54V72',cloth,2),
      circle(80,53,4,cream,ink,1.8),circle(52,61,25,bright,ink,3),circle(52,61,20,ink),
      circle(52,61,15,'#1e5d77','#bceaea',2),circle(53,62,9,'#1a2336'),circle(46,54,4.2,cream),
      circle(60,69,2,'#6adfe8'));
  }
  function book(item){
    const [cover,trim]=({couro:['#91492c','#f5b662'],herbario:['#27644a','#e7db92'],caderno:['#d8c098','#84724f']})[item];
    return group('rotate(-7 50 50)',
      rectangle(17,10,65,85,cover,7,ink,3),rectangle(21,74,57,17,cream,4),
      stroke('M28 87H75','#b2825e',1.5),rectangle(17,6,63,78,cover,6,ink,3),
      stroke('M27 9V80',ink,2),stroke('M22 12V76',trim,1.5),
      item==='herbario'&&group('',rectangle(33,14,40,58,cream,2,trim,1.4),
        stroke('M50 62L54 33','#537339',3),leaf('mata',51,55,-48,1.11),leaf('mata',53,50,63,1.03),
        bloom('mata',54,31,1,12),stroke('M42 63H64',trim,3)),
      item==='couro'&&group('',rectangle(32,14,41,62,'none',2,trim,1.8),print(52,42,8,1.1,trim),
        rectangle(62,58,23,12,'#572b20',3),circle(68,64,3,trim)),
      item==='caderno'&&group('',rectangle(34,15,35,21,cream,1),stroke('M39 22H62 M39 28H56',ink,1.8),
        ...repeat(5,i=>stroke('M12 '+(16+i*14)+' h12',ink,4)),
        group(place(66,59,25),rectangle(-5,-28,10,53,amber,1),shape('M-5 25H5L0 36Z',cream,ink,2),stroke('M0 34V37',ink,3),
        rectangle(-5,-29,10,8,'#df6e59',1))));
  }
  function displayCase(item) {
    const lab=item==='lab',museum=item==='museu',cork=item==='cortica';
    const back=lab?'#a6d3d1':museum?'#233941':'#d18c54';
    const edge=lab?'#e2efe9':museum?'#b98944':'#91533d';
    return group('',rectangle(5,15,90,70,edge,5,ink,3),rectangle(10,20,80,60,back),
      ...repeat(cork?30:0,i=>circle(13+i*13%76,24+i*31%54,1.15,'#9e582e')),
      lab&&group('',...repeat(7,i=>stroke('M'+(20+i*10)+' 22V78','#80aaa6',1)),
        ...repeat(5,i=>stroke('M12 '+(30+i*10)+'H88','#80aaa6',1))),
      museum&&group('',shape('M35 22 L12 60 H88 L65 22Z','#fff5bd27','none'),
        stroke('M19 18H37 M63 18H81',cream,4),stroke('M12 68H88',gold,2)),
      ...[0,1].map(i=>group(place(32+i*36,50,cork?i?8:-10:0),
        rectangle(-15,-20,30,40,museum?'#e4bc65':cream,1,ink,1.6),
        rectangle(-12,-17,24,27,i?'#467456':'#468396',1,ink,1),
        i?leaf('mata',4,7,-20,1.27):group(place(0,-4,-16,.83),moth(amber,true)),
        stroke('M-7 15H7',ink,1.9),
        cork&&circle(0,-19,3.5,'#ea4634',ink,1.5))),
      lab&&group('',shape('M70 57H82V68L92 86Q93 90 89 90H63Q57 90 60 84L70 68Z',cream,ink,2.5),
        shape('M69 76H83L89 87H63Z','#3dbfbc','none'),stroke('M67 57H85',ink,3),circle(74,80,1.5,cream)));
  }
  function tabletop(item){
    const wood=item==='madeira', forest=item==='floresta';
    const tone=wood?'#bd743d':forest?'#306545':'#2b5b71';
    return group('',
      shape('M19 18H81L97 73V81H3V73Z',ink,ink,2),
      shape('M19 17H81L97 73H3Z',tone,ink,3),
      wood&&group('',...repeat(5,i=>stroke('M'+(18+i*13)+' '+(23+i*11)+'H'+(80+i*3),'#703d26',1.8)),
        stroke('M18 43H36 M52 27H72 M15 62H31 M64 61H84','#e7a457',2)),
      forest&&group('',leaf('mata',24,57,-16,1),leaf('mata',25,62,-43,.9),leaf('mata',73,55,55,1),leaf('mata',72,41,32,1.13)),
      item==='estacao'&&group('',...repeat(5,i=>stroke('M'+(26+i*12)+' 19 L'+(16+i*17)+' 71','#6595a8',1.4)),
        ...repeat(4,i=>stroke('M'+(18-i*3)+' '+(27+i*11)+'H'+(82+i*3),'#6595a8',1.2))),
      stroke('M16 45H84',cream,2),circle(50,45,10,tone,cream,2),
      ...[0,1].map(i=>group(place(i?63:37,i?59:32,i?15:-12),
        rectangle(-9,-12,18,24,cream,2,ink,2.1),
        rectangle(-6,-9,12,15,i?'#7d5c90':'#328783',1,ink,1),
        circle(0,-2,3,gold))));
  }
  function packet(item){
    const body=item==='rastro'?'#386549':item==='plumas'?'#355988':'#7c4166';
    return group('',
      group('rotate(-9 50 50)',rectangle(23,21,54,69,body,3,ink,3),
        ...[0,1].map(i=>group(place(22,18+i*65),
          rectangle(0,0,56,10,gold,1,ink,2.7),
          ...repeat(9,j=>stroke('M'+(4+j*6)+' 3V7','#b97835',1.6)))),
        item==='rastro'&&group('',print(44,67,12,.91,cream),print(58,42,-14,.83,gold)),
        item==='plumas'&&feather(52,52,28,.95),
        item==='revelacao'&&group('rotate(15 50 50)',rectangle(29,33,44,47,cream,2,ink,2.5),
          rectangle(32,36,38,32,'#f8ab65',1,ink,1),circle(58,45,6,cream),
          shape('M32 68V62L44 51L57 60L70 54V68Z','#335658',ink,1))),
      star(74,17,1.13),star(48,9,.58,cream),star(13,37,.65));
  }
  function reaction(item) {
    const viva=item==='viva';
    return group('',
      viva&&group('',
        circle(29,35,9,'#b96336',ink,3),circle(68,28,11,'#b96336',ink,3),
        circle(68,28,6,'#793728',ink),rectangle(22,31,60,52,'#e39847',19,ink,3),
        rectangle(10,50,45,33,'#ffc577',11,ink,3),
        rectangle(10,50,30,30,'#9b5234',10,ink,2),rectangle(9,50,20,13,'#3e2730',6,ink,2),
        stroke('M13 53H20','#dfae83',2),
        stroke('M42 50 Q49 39 56 50 M21 68 Q27 74 34 65',ink,4),
        stroke('M57 58H68','#db5e3b',5),
        star(15,18,.86),star(89,43,.85),stroke('M30 10L35 19 M52 8L50 18','#f2943f',4)),
      !viva&&group('',
        circle(50,54,37,'#a95e39',ink,3),
        ...[1,-1].map(d=>group('translate(50 47) scale('+d+' 1)',
          circle(16,0,21,cream,ink,2),circle(16,1,16,'#ffba43',ink,2),
          circle(16,1,12,ink),circle(11,-4,4,cream),circle(20,6,2,cream))),
        circle(50,72,9,ink),shape('M41 64H59L50 73Z',amber,ink,2),
        stroke('M50 5V15 M28 8L35 17 M72 8L65 17','#ec9034',4),
        star(11,70,.8),star(89,70,.8)));
  }
  function ExtraIcon({item}){
    const type=extras[item];
    const draw={camera,cover:book,display:displayCase,mat:tabletop,opening:packet,reaction,
      stamp:badge,title:badge}[type];
    return h('svg',{className:'fra-extra',viewBox:'0 0 100 100','aria-hidden':true,focusable:'false',
      strokeLinecap:'round',strokeLinejoin:'round'},draw(item,type));
  }
  function Icon({item,stage=1}){
    if(item?.startsWith('rio-')&&window.EmaeRios){
      if(item==='rio-pinta'||item==='rio-vitral')return h('span',{className:'fra-icon'},h(Frame,{frame:item}));
      if(!effects.includes(item)&&!Object.hasOwn(visitors,item))return h(EmaeRios.Icon,{item});
    }
    if(item?.startsWith("sol-")&&window.EmaeLuz)return h(EmaeLuz.Icon,{item});
    if(window.EmaeCyclePrizes?.has(item))return h(EmaeCyclePrizes.Icon,{item});
    if(/^g27(?:frame|(?:title|pin)[1-5]|cup[12])$/.test(item)&&window.EmaeGuardianArt)return h(EmaeGuardianArt.Icon,{item,stage});
    const frame=Object.hasOwn(themes,item),extra=Object.hasOwn(extras,item);
    if(!frame&&!extra&&!Object.hasOwn(visitors,item)&&!effects.includes(item))return null;
    return h('span',{className:'fra-icon','aria-hidden':true},
      frame?h(Frame,{frame:item,stage,still:true}):extra?h(ExtraIcon,{item}):h(Sample,{item}));
  }
  return { Burst,Layer,Frame,Icon,stationVisitor:kind=>Object.hasOwn(visitors,kind)?sprite(kind):null };
})();
