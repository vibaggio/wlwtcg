// Ema’ẽ · Rios de Dentro. No ownership decisions or prices in the presentation layer.
window.EmaeRios=(()=>{
 'use strict';
 const h=React.createElement;
 const goals=[
 ['gota','signature','Primeira nascente','First spring','albuns','Cole no álbum espécies de duas famílias diferentes.','Add species from two different families to your album.'],
 ['ra','visitor','Perereca na folha','Leaf frog','trilhas','Conclua um quiz fora do treino e fotografe uma espécie em Trilhas.','Finish a non-practice quiz and photograph a species on the trails.'],
 ['martim','stamp','Martim-pescador','Kingfisher','quiz','Conclua um quiz fora do treino em dois dias diferentes.','Finish a non-practice quiz on two different days.'],
 ['vento','effect','Plumas de paina','Silk floss','trilhas','Publique duas espécies diferentes na Revista.','Publish two different species in the magazine.'],
 ['mapa','cover','Caderno de meandros','Meander journal','trilhas','Fotografe em quatro trilhas diferentes. Vale voltar à mesma espécie.','Take photos on four different trails. The same species counts on each trail.'],
 ['pinta','frame','Rosetas da mata','Forest rosettes','albuns','Cole três espécies diferentes de felinos no álbum.','Add three different cat species to your album.'],
 ['memoria','title','Memória do rio','River keeper','conquistas','Alcance dez conquistas de Coleção, Conhecimento, Arena ou Jornada. Não precisa resgatar os prêmios.','Earn ten Collection, Knowledge, Arena or Journey achievements. No need to claim the prizes.'],
 ['seis','mat','Encontro das águas','Meeting waters','albuns','Cole ao menos uma espécie em cada um dos seis biomas.','Paste at least one species in each of the six biomes.'],
 ['dourado','signature','Salto do dourado','Golden leap','albuns','Reúna no álbum espécies de doze famílias diferentes.','Collect species from twelve different families in your album.'],
 ['mirim','visitor','Tamanduá-mirim','Southern tamandua','albuns','Cole três espécies diferentes em cada um dos seis biomas. Cada bioma completo vale um passo.','Paste three distinct species in each of the six biomes. Each completed biome counts as one step.']
 ];
 const shop=[['linho','cover','Linho de buriti','Buriti linen'],['ladrilho','mat','Azulejos do cais','Quayside tiles'],
 ['vitral','frame','Vitral de riacho','Stream glass'],['sol','effect','Sol entre folhas','Dappled sunlight']];
 const ids=goals.map(x=>'rio-'+x[0]);
 function register(add,stock){
  for(const [key,slot,pt,en,to,a,b] of goals)add(slot,'rio-'+key,pt,en,to,a,b);
  for(const [key,slot,pt,en] of shop)stock[slot].push(['rio-'+key,pt,en]);
 }
 const ink='#192d36',ivory='#fff2cd',sun='#ffbe46',sea='#43bdb2';
 const g=(transform,...children)=>h('g',{transform},...children);
 const p=(d,fill,stroke,strokeWidth=1.5)=>h('path',{d,fill,stroke,strokeWidth});
 const pen=(d,c,w)=>p(d,'none',c,w);
 const dot=(cx,cy,r,fill)=>h('circle',{cx,cy,r,fill});
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const svg=(cls,box,...kids)=>h('svg',{className:cls,viewBox:box,'aria-hidden':true,strokeLinecap:'round',strokeLinejoin:'round'},...kids);
 // Icons are redrawn at badge scale. The thin profile signatures need a larger focal point here.
 function droplet(){
  return g('',p('M0-13C-3-8-11 0-10 6A10 10 0 0 0 10 6C11 0 3-8 0-13','#067c89',ink,1.6),
   p('M0-10Q13 8 1 12Q-5 13-7 7Q3 5 0-10','#45d2c6'),
   pen('M-5 6Q-6 4-3-1',ivory,2.6),dot(4,7,1.3,ivory));
 }
 function fish(){
  return g('',p('M-13-2L-23-9L-21 0L-24 7L-13 2Q-2 10 16 0Q6-8-13-2Z','#d88427',ink,1.6),
   p('M-8-3L-5-8L3-5L6-3M-6 3L-9 8L-2 5M6 3L3 7L2 3','#ec6932',ink,1.1),
   p('M-14 0Q1-9 15 0Q5 7-14 0',sun),pen('M-9 1Q-2 5 10 2','#fff1ad',1.6),
   pen('M-10-1Q-2-4 3-2M7-3Q4 0 7 3M-21-6L-16-1M-21 5L-16 1','#a55c22',.9),
   dot(10,-1,1.6,ink),dot(10.5,-1.5,.55,ivory));
 }
 function Signature({item,still}){
  if(!['rio-gota','rio-dourado'].includes(item))return null;
  const gold=item==='rio-dourado';
  return svg('rio-sign'+(still?' rio-still':''),'0 0 166 28',
   pen('M2 19Q13 14 29 18T60 19M85 20Q103 15 119 19T163 17','#168782',2.2),
   pen('M14 22Q28 26 41 23M100 23Q119 27 137 23','#59bbaf',1.5),
   gold?g('translate(76 12) rotate(-19)',fish()):
     g('translate(68 12) scale(.77)',droplet()),
   gold?pen('M49 15L44 11M47 20L39 19M94 12L97 9','#42b4ae',2):
     g('',p('M52 18Q39 18 36 8Q48 8 52 18M81 19Q86 8 98 8Q95 18 81 19','#60a264','#166e60',1),
       pen('M57 22Q68 25 79 22','#2ab5b1',1.7)),
   dot(139,11,2.3,'#dc9631'),dot(146,8,1.2,'#c5832b'));
 }
 function Frame({frame}){
  const glass=frame==='rio-vitral';
  const rim=(r,stroke,strokeWidth)=>h('circle',{cx:50,cy:50,r,stroke,strokeWidth,fill:'none'});
  const panes=['#51cddd','#00a7a0','#6b92d1','#9ddfde','#4386bc'];
  return svg('fra-frame','0 0 100 100',rim(41,ink,12),rim(41,glass?'#336377':'#ee9f41',9.2),
   ...loop(12,i=>g('rotate('+i*30+' 50 50)',glass?
     g('',p('M38 9L49 3L60 7L51 14Z',panes[i%5],ink,1.35),
       p('M39 9L49 4L51 13Z',i%2?'#81e4d7':'#d4fff2'),pen('M49 4L51 13','#214a69',1)):
     g('translate('+(i%2?49:51)+' 9) rotate('+(i%2?18:-9)+')',
       p('M-6 1Q-7-4-2-4L4-3Q8 0 4 3L0 5L-5 3Z','#38232a'),
       p('M-3 1Q-3-3 2-1L3 1L0 3Z',i%2?sun:'#dc7339'),
       dot(-9,2,1.55,ink),dot(8,-2,1.35,ink)))),
   rim(36.5,ivory,1.35),rim(46,glass?'#83ddd5':'#ffd181',1.2),
   ...[-1,1].map(s=>g('translate(50 90) scale('+s+' 1)',glass?
    g('',p('M3 0L19-9L35-15L26-3L13 3Z','#317d9b',ink,1.7),
     p('M5 1L19-8L26-4L13 2Z',sea,ink,1),pen('M20-8L32-13','#cfedfa',1.5)):
    g('',p('M3 1Q9-11 25-11Q20 1 3 1','#529f68',ink,1.6),
     p('M17-2Q18-13 34-19Q35-7 17-2','#258470',ink,1.65),
     pen('M5 0L19-8M21-6L30-15','#d0e590',1.5),dot(14,1,2.5,'#ef8741')))),
   glass?g('',p('M50 77L60 88L50 99L40 88Z','#213755',ink,2),
     p('M50 79L58 88L50 96L42 88Z',sea,'#e8bb68'),p('M50 79L50 88H42Z',ivory),p('M58 88L50 96V88Z','#177db0')):
    g('translate(50 90)',p('M-7 1Q0-14 7 1Q6 9 0 6Q-7 9-7 1',sun,ink,1.8),
     ...[-1,1].map(s=>dot(s*5,-6,2.35,ink)),dot(0,-9,2.4,ink)));
 }
 function Icon({item}){
  const k=item.slice(4);
  let shape;
  if(k==='martim')shape=g('',
   dot(50,50,41,'#134d5a'),dot(64,38,24,'#f8bd5c'),
   p('M14 73Q23 44 29 40L18 37L26 32L15 33L24 26L19 24Q45 6 58 30L67 42Q77 54 69 76L51 86Z','#156085',ink,2),
   p('M20 30Q39 7 58 29L35 26L28 31L32 26Z','#42c4cc'),
   p('M51 37Q40 49 26 42L35 50L49 54L58 77L70 72L65 43',ivory),
   p('M46 56Q56 60 69 52Q77 69 64 80L48 85Z','#d65f2f'),
   p('M49 33L96 42L53 42L44 39Z',ink),pen('M54 37L83 41','#93bdca',1.3),
   p('M18 75Q20 41 40 50Q52 56 50 84L34 87Z','#113b61',ink,1.5),
   pen('M25 69Q26 59 36 55M32 74Q32 64 41 61M39 78L45 70',sea,3),
   pen('M34 33L38 31',ivory,3),dot(44,33,6.3,ink),dot(46,31,1.8,ivory),
   pen('M18 82Q44 90 77 79','#dcab60',3));
  else if(k==='gota')shape=g('',g('translate(50 41) scale(1.82)',droplet()),
    pen('M17 64Q31 78 49 71T83 65M31 77Q47 83 65 77',sea,3),dot(72,27,4,sun));
  else if(k==='dourado')shape=g('',pen('M13 59Q26 72 42 66T84 60M22 73Q37 82 60 75',sea,3.5),
    g('translate(55 43) rotate(-25) scale(1.95)',fish()),pen('M18 41L11 32M24 32L20 22',ivory,3));
  else if(k==='memoria')shape=g('',p('M13 31Q33 20 50 31Q67 20 87 31V75Q69 67 50 81Q31 67 13 75Z','#f3b85a'),
    p('M15 25Q28 17 50 28Q71 17 85 25V68Q68 59 50 72Q32 59 15 68Z',ivory),
    pen('M50 29V72M22 37Q32 32 43 39M22 47Q31 42 40 48M22 57L31 55','#9c5c2f',2.7),
    p('M61 41V84L67 78L73 84V41Z','#d5633d'),p('M56 57Q53 33 80 29Q80 54 56 57',sea,ink),
    pen('M56 57L72 38','#146757',2));
  else if(k==='seis')shape=g('rotate(-14 50 50)',
    dot(50,50,38,'#116577'),p('M48 12A38 38 0 0 1 52 88C83 60 12 35 48 12','#c26438'),
    pen('M46 13C9 36 83 60 50 87','#f9c877',4),pen('M33 18C7 44 65 61 38 84M21 34Q17 49 33 60','#72d7bf',2),
    p('M48 43Q59 45 61 61Q48 59 48 43',ivory,ink,2),pen('M46 54L63 50',sun,2));
  else if(k==='ladrilho')shape=g('rotate(12 50 50)',
    p('M19 19H81V81H19Z','#275c91',ivory,3),...loop(4,i=>g('rotate('+i*90+' 50 50)',
      p('M50 48Q24 46 24 24Q46 24 50 48',sea,ivory,1.3),
      p('M50 21L57 33L50 44L43 33Z','#173962','#99d7ed',1.8))),
    dot(50,50,6,sun));
  else shape=g('rotate(9 50 50)',p('M21 12H79V88H21Z',k==='mapa'?'#256a71':'#934830',ivory,3),
    pen('M32 12V88M38 80H72',sun,2),k==='mapa'?g('',pen('M55 14Q28 30 56 38T51 72',sea,6),dot(56,38,5,sun),dot(64,57,3,ivory)):
    g('',...loop(7,i=>pen('M54 59L'+(35+i*6.5)+' '+(42-15*Math.sin(i*.52)),sun,2.8)),pen('M54 57V70',ivory,3)));
  return svg('rio-icon','0 0 100 100',dot(50,50,47,ink),shape,
    h('circle',{cx:50,cy:50,r:45,stroke:'#efcb85',fill:'none',strokeWidth:2}));
 }
 // Shared pixel sprites for the profile, gallery and station.
 function frog(blink){
  const {grid,oval,box,line,dot}=FieldSprites.surface(41,33);
  const green='#83bd48',mint='#cbe66b',shade='#33854c',red='#fc8b39';
  oval(20,27,19,5,ink);oval(20,27,18,4,'#21745c');line(4,27,34,29,'#67b275');
  for(const x of [6,12,18,24,30])line(x,29,x+3,31,'#439c6a');
  dot(5,26,ivory);dot(34,27,'#d9fff1');
  for(const x of [10,30]){oval(x,21,8,5,ink);oval(x,21,7,4,shade);oval(x,21,5,2,green)}
  oval(20,19,11,8,ink);oval(20,19,10,7,green);oval(20,21,6,5,ivory);
  line(16,24,23,24,'#efd479');line(17,19,22,19,'#fffcdd');
  for(const x of [5,31]){dot(x,21,ivory);dot(x+3,19,mint);dot(x+2,23,shade)}
  oval(20,12,15,7,ink);oval(20,12,14,6,green);oval(20,14,12,3,mint);
  for(const x of [11,29]){
   oval(x,8,6,6,ink);oval(x,8,5,5,mint);
   if(blink)line(x-3,9,x+3,9,ink);else{oval(x,8,4,4,red);oval(x,8,2,4,ink);box(x-1,6,2,2,ivory)}
   const toe=x<20?12:28;
   line(x<20?14:24,18,toe,25,ink,3);line(x<20?14:24,18,toe,25,green,2);
   for(let i=-1;i<2;i++){line(toe,24,toe+i*3,27,red);oval(toe+i*3,27,1,1,sun)}
  }
  line(18,8,21,8,mint);dot(20,9,mint);
  dot(18,12,ink);dot(22,12,ink);line(14,14,17,15,ink);line(17,15,23,15,ink);line(23,15,26,14,ink);
  return grid
 }
 function tamandua(blink){
  const {grid,oval,box,line,dot}=FieldSprites.surface(62,34);
  const honey='#e5ac5b',light='#ffda90',dark='#995833',vest='#30272b';
  // Prehensile tail, vest, tapered muzzle and hooked foreclaws.
  for(const [c,n] of [[ink,6],[dark,4]]){
   const d=n===6?0:1;
   for(const [a,b,x,y] of [[38,12,49,15],[49,15,53,25],[53,25,57,23],[57,23,56,19]])line(a+d,b+d,x+d,y+d,c,n);
  }
  for(const x of [17,32]){box(x,18,6,14,ink,1);box(x+1,20,4,10,dark)}
  oval(32,14,16,10,ink);oval(32,14,15,9,honey);oval(32,12,13,6,light);
  oval(38,17,8,7,vest);oval(27,18,9,7,vest);line(24,7,26,18,vest,5);line(39,7,40,13,vest,4);
  line(32,8,37,10,ivory,2);line(34,10,38,12,honey,2);
  line(25,10,27,18,'#493333',2);line(38,16,41,14,'#513931',2);
  line(52,25,54,28,'#d79759',2);line(54,28,58,26,'#f2bd7a',2);
  for(const x of [22,41]){
   line(x,20,x-3,27,ink,6);line(x+1,20,x-2,27,honey,4);box(x-5,29,7,4,ink,1);
   dot(x-4,30,ivory);dot(x-2,30,ivory);
  }
  oval(17,11,8,7,ink);oval(17,11,7,6,honey);oval(16,10,6,4,light);
  line(12,10,1,20,ink,5);line(13,10,2,20,honey,3);line(12,10,3,18,light,2);box(0,21,4,4,ink,1);
  oval(21,6,4,4,ink);oval(21,6,3,3,honey);oval(21,6,2,2,dark);
  line(16,6,18,6,ivory);line(6,17,11,12,ivory);line(12,16,16,16,honey);
  if(blink)line(12,12,15,12,ink);else{oval(14,11,1,1,ink);dot(14,10,ivory)}
  return grid
 }
 function weather(ctx,id,t,w,height,mini){
  ctx.save();
  if(id==='rio-sol'){
   for(let i=0;i<7;i++){
    const x=w*(.07+i*.165+.045*Math.sin(t*.73+i));
    const ray=ctx.createLinearGradient(x,0,x-.18*w,height*.9);
    ray.addColorStop(0,'#fff6bd78');ray.addColorStop(.45,'#ffd8792e');ray.addColorStop(1,'#fff4ab00');
    ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w*(.03+.035*(i%2)),0);
    ctx.lineTo(x-w*.12,height);ctx.lineTo(x-w*.27,height);ctx.fill();
   }
  }
  for(let i=0;i<(mini?8:24);i++){
   const phase=(i*.618+t*(.043+.012*(i%3)))%1,x=w*((i*.371+.07*Math.sin(i+t*.83)+1)%1),y=height*phase;
   ctx.globalAlpha=.85*Math.sin(phase*Math.PI);
   if(!mini&&x>w*.36&&x<w*.64&&phase>.18&&phase<.64)ctx.globalAlpha*=.24;
   if(id==='rio-sol'){ctx.fillStyle='#fff6ad';ctx.beginPath();ctx.arc(x,y,1+i%3,0,Math.PI*2);ctx.fill();continue}
   ctx.save();ctx.translate(x,y);ctx.rotate(.62*Math.sin(t*.97+i));
   const scale=(mini?1.25:1)*(.7+(i%4)*.16);ctx.scale(scale,scale);
   ctx.strokeStyle=ivory;ctx.lineWidth=1.1;
   ctx.beginPath();for(let k=-2;k<=2;k++){ctx.moveTo(0,2);ctx.quadraticCurveTo(k,-5,k*2.6,-6+Math.abs(k)*1.6)}ctx.stroke();
   ctx.fillStyle='#aa6438';ctx.beginPath();ctx.ellipse(0,4,1.6,2.7,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  ctx.restore()
 }
 return {register,ids,Signature,Frame,Icon,visitors:{'rio-ra':frog,'rio-mirim':tamandua},weather};
})();
