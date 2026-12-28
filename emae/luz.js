// Luz de campo • artes locais e textos. A posse, as condições e os preços vêm do servidor.
window.EmaeLuz=(()=>{
 const h=React.createElement;
 const goals=[
  ['ipe','display','Ipê em flor','Blooming ipê','albuns','Cole a primeira espécie no álbum.','Paste your first species into the album.'],
  ['flor','opening','Chuva de ipê','Ipê shower','trilhas','Fotografe uma espécie em Trilhas.','Photograph a species on the trails.'],
  ['tucano','reaction','Tucano curioso','Curious toucan','quiz','Conclua um quiz fora do treino.','Finish a non-practice quiz.'],
  ['onda','opening','Gotas no rio','River drops','quiz','Conclua um quiz fora do treino em 5 dias diferentes.','Finish a non-practice quiz on 5 different days.'],
  ['lontra','reaction','Abraço de lontra','Otter hug','trilhas','Fotografe 8 espécies diferentes em Trilhas.','Photograph 8 different species on the trails.'],
  ['igapo','display','Espelho do igapó','Flooded forest','albuns','Cole 12 espécies diferentes no álbum.','Paste 12 different species into the album.'],
  ['sapo','reaction','Coro da lagoa','Pond chorus','quiz','Conclua um quiz fora do treino em 21 dias diferentes, sem precisar de sequência.','Finish a non-practice quiz on 21 different days. No streak needed.'],
  ['luar','display','Luar do Cerrado','Cerrado moon','albuns','Cole 30 espécies diferentes no álbum.','Paste 30 different species into the album.'],
  ['astro','opening','Céu de festa','Starlit sky','conquistas','Ganhe o selo de participação de um ciclo da natureza.','Earn a nature cycle participation seal.']
 ];
 const shop=[['serra','display','Serra ao poente','Sunset peaks'],['morfo','opening','Voo azul','Blue flight'],['arara','reaction','Dueto de araras','Macaw duet']];
 const phrases={
  'sol-tucano':['Conta mais!','Tell me more!'],'sol-lontra':['Um abraço!','Big hug!'],
  'sol-sapo':['Que rodada!','What a round!'],'sol-arara':['Bela dupla!','Great team!']
 };
 const event='sol-astro',ids=goals.map(([k])=>'sol-'+k);
 function register(add,store){
  for(const [k,slot,pt,en,go,a,b] of goals)add(slot,'sol-'+k,pt,en,go,a,b);
  for(const [k,slot,pt,en] of shop)store[slot].push(['sol-'+k,pt,en]);
 }
 const line='#142e36',paper='#fff5d7',gold='#ffc960';
 const path=(d,fill,stroke,width=2)=>h('path',{d,fill,stroke,strokeWidth:width});
 const draw=(d,stroke,width)=>path(d,'none',stroke,width);
 const dot=(cx,cy,r,fill)=>h('circle',{cx,cy,r,fill});
 const group=(transform,...children)=>h('g',{transform},...children);
 const eye=(x,y)=>group('',dot(x,y,5,line),dot(x-1,y-1,1.7,'white'));
 const star=()=>path('M0-15Q2-2 12 0Q2 2 0 15Q-2 2-12 0Q-2-2 0-15',paper,gold,1.5);
 function motif(k){
  if(k==='flor')return group('',...[0,1,2,3,4].map(i=>group('rotate('+i*72+')',path('M0 4Q-15-10-7-16Q-3-19 0-15Q7-21 10-12Q11-6 0 4','#ffd452','#c87921',1.2),draw('M0-5L-2-12','#fff5af',2))),dot(0,0,6,'#ed8823'),dot(1,-1,3,'#8a4525'));
  if(k==='onda')return group('',path('M0-21Q-22 4-8 13Q0 19 8 13Q22 4 0-21','#40cfc8','#dcffff',1.8),draw('M-3-8Q-11 4-4 8',paper,2.5),draw('M4 11L8 6','#2c8296',3));
  if(k==='morfo')return group('',...[-1,1].map(sign=>group('scale('+sign+' 1)',
   path('M0 0Q10-16 23-16Q27-2 14 4Q22 10 10 18Q4 20 0 6Z','#147bb2',line,3),
   path('M2 1Q10-10 20-11L14-2 5 4M4 6L14 6 9 14Z','#5ee9ea'),dot(21,-13,1.4,paper),dot(11,15,1.2,paper),draw('M0-3Q2-10 7-12',line,1.4))),draw('M0-5V12',line,3));
  return group('',star(),group('translate(13 -12) scale(.45)',star()),group('translate(-11 10) scale(.32)',star()));
 }
 function animal(k){
  if(k==='tucano')return group('rotate(-9 50 50)',
   path('M11 78Q10 18 43 21Q61 20 63 39L53 55 67 84Q34 98 11 78',line,paper,3),
   path('M46 28Q25 32 30 54Q32 71 58 75L53 49 57 36',paper),
   path('M54 33Q92 27 93 60Q80 50 54 56Q48 44 54 33','#ffae30',line,3),
   path('M79 36Q94 41 93 60L79 53Q83 45 79 36',line),draw('M54 49Q67 46 79 48','#dc5b27',2),
   dot(40,41,8,'#4dc8bf'),eye(40,41),draw('M18 31L10 25M29 20L26 10',gold,4));
  if(k==='lontra')return group('',dot(22,32,11,line),dot(78,32,11,line),dot(22,32,7,'#b86949'),dot(78,32,7,'#b86949'),
   path('M14 52Q14 15 50 15T86 52Q86 80 50 82T14 52','#b2714b',line,3),
   path('M21 50Q50 29 79 50Q83 73 50 74Q17 73 21 50','#ffdeb1'),
   eye(31,41),eye(69,41),path('M42 48Q50 44 58 48Q50 62 42 48',line),
   draw('M50 54Q45 62 39 56M50 54Q55 62 61 56M27 54L7 51M28 59L9 63M73 54L93 51M72 59L91 63',line,2.4),
   path('M50 95C-3 59 39 51 50 69C61 51 103 59 50 95','#ed645d',paper,2.5),
   dot(25,76,9,'#8b5239'),dot(75,76,9,'#8b5239'));
  if(k==='sapo')return group('',path('M13 54Q4 13 37 24L50 30 63 24Q97 13 87 54Q104 86 50 88Q-4 86 13 54','#88bf51',line,3),
   dot(29,37,13,paper),dot(71,37,13,paper),eye(30,37),eye(70,37),
   path('M17 57Q50 62 83 57Q82 84 50 84T17 57','#ffdc78'),path('M29 55Q50 63 71 55Q50 91 29 55','#863840',line,2),
   draw('M9 26L3 20M91 26L97 20M53 15L56 5 63 7',gold,4),dot(49,14,5,gold));
  function bird(red){return group('',path('M9 72Q-2 16 26 20Q49 21 45 52L37 63 40 84Z',red?'#e25836':'#267db8',line,2.5),
    path('M37 35Q16 29 21 49Q23 59 35 60L43 51Z',paper),eye(31,42),
    path('M41 39Q55 43 47 64L36 54Z',line),path('M12 61Q29 65 36 83L15 76Z',gold));}
  return group('',bird(true),group('translate(100 0) scale(-1 1)',bird(false)),group('translate(50 16) scale(.8)',star()));
 }
 function Icon({item}){
  const k=item.slice(4);
  const scene=['ipe','igapo','luar','serra'].includes(k);
  return h('svg',{viewBox:'0 0 100 100',className:'sol-icon','aria-hidden':true,strokeLinecap:'round',strokeLinejoin:'round'},
    dot(50,50,47,'#153f40'),h('circle',{cx:50,cy:50,r:45,fill:'none',stroke:'#efc77f',strokeWidth:2}),
    scene?h('image',{href:'emae/luz/'+k+'.svg',x:7,y:19,width:86,height:62,preserveAspectRatio:'none'}):
    phrases[item]?animal(k):group('translate(50 50) scale(1.58)',motif(k)));
 }
 function Burst({item}){
  const k=item.slice(4);
  const spots=[[32,88,-29,.85],[282,54,16,.94],[74,40,-15,.98],[253,126,23,.75],[20,25,25,.45],[95,118,24,.55],[220,30,-20,.55],[300,97,36,.46]];
  return h('svg',{viewBox:'0 0 320 180',className:'fr-burst sol-'+k,'aria-hidden':true,strokeLinecap:'round',strokeLinejoin:'round'},
   spots.map(([x,y,a,s],i)=>h('g',{key:i,transform:'translate('+x+' '+y+')',style:{'--delay':(i%4)*70+'ms','--dx':(160-x)*.6+'px'}},
    k==='onda'&&h('ellipse',{className:'sol-ring',cx:0,cy:16,rx:26*s,ry:6*s,stroke:'#a1f4ff',fill:'none',strokeWidth:2}),
    h('g',{className:'sol-move'},group('rotate('+(k==='onda'?0:a)+') scale('+s+')',motif(k))))),
   [22,74,103,228,257,294].map((x,i)=>h('g',{key:i,transform:'translate('+x+' '+[143,80,21,93,23,153][i]+') scale(.36)',className:'sol-spark'},star())));
 }
 return {register,phrases,ids,event,Icon,Burst};
})();
