// Ema'ẽ • Miniaturas vetoriais. Nada neste arquivo habilita uma recompensa.
window.EmaeCyclePrizes=(()=>{
 'use strict';
 const h=React.createElement;
 // Chapter, heraldic silhouette, enamel, accent.
 const themes={
  aguas:['das Águas','Waters','bird','#146363','#80dbbf'],chuvas:['do Sertão','Sertão','cactus','#a34c27','#ffb358'],
  igapo:['do Igapó','Igapó','leaf','#145844','#99e481'],neblina:['da Serra','Highlands','peaks','#365982','#bdddff'],
  veredas:['das Veredas','Palm swamps','flower','#72712b','#ffd948'],voos:['das Rotas','Flyways','flight','#335f86','#d1e6ed'],
  vazante:['da Vazante','Ebb tide','pools','#704350','#ffb894'],orvalho:['das Bromélias','Bromeliads','bud','#9a3158','#ff9baa'],
  castanhas:['do Castanhal','Nut grove','nut','#654029','#ffc86d'],florada:['da Florada','Wildflowers','wings','#803663','#fbc2ee'],
  luar:['do Luar','Moonlight','moon','#342967','#c8bafb'],campinas:['das Coxilhas','Hills','grass','#296555','#c8e98d']
 };
 const metals=[null,['#865018','#e9a338','#fff3ac'],['#53687b','#aec4da','#f9fcff'],['#783523','#c97742','#ffcc96']];
 const ink='#102a30',cream='#fff7d2';
 const details=id=>{
  const [,k,s]=String(id).split('-');return [k,s,themes[k]]
 };
 const has=id=>/^cy-[a-z]+-(f[123]|t[12345]|seal|pin)$/.test(id)&&Object.hasOwn(themes,details(id)[0]);
 const title=(k,n,en=false)=>{
   const d=themes[k];
   if(k==='aguas')return (en?['Guardian of the Waters','Pantanal Sentinel','Explorer of the Bays','Pantanal Naturalist','Pantanal Protector']:
    ['Guardião das Águas','Sentinela do Pantanal','Explorador das Baías','Naturalista do Pantanal','Protetor do Pantanal'])[n-1];
   return en?d[1]+' '+['Guardian','Sentinel','Explorer','Naturalist','Protector'][n-1]:
    ['Guardião','Sentinela','Explorador','Naturalista','Protetor'][n-1]+' '+d[0]
 };
 function register(add){
  for(const [k,[pt,en]] of Object.entries(themes)){
   const entry=(slot,s,a,b)=>add(slot,'cy-'+k+'-'+s,a,b,'conquistas','Ciclos da Natureza · '+title(k,1),'Nature Cycles · '+title(k,1,true));
   for(let n=1;n<=5;n++){
    entry('title','t'+n,title(k,n),title(k,n,true));
    if(n<=3)entry('frame','f'+n,k==='aguas'?['Tuiuiú de ouro','Ariranha de prata','Jacaré de bronze'][n-1]:['Ouro','Prata','Bronze'][n-1]+' '+pt,
     k==='aguas'?['Golden jabiru','Silver giant otter','Bronze caiman'][n-1]:en+' · '+['Gold','Silver','Bronze'][n-1])
   }
   entry('stamp','pin','Broche '+(k==='aguas'?'do Pantanal':pt),en+' brooch');
   entry('stamp','seal','Dedicação · '+title(k,5),en+' · Dedication')
  }
 }
 const path=(d,fill,stroke='none',w=1,props={})=>h('path',{d,fill,stroke,strokeWidth:w,...props});
 const dot=(cx,cy,r,fill,stroke='none',sw=1)=>h('circle',{cx,cy,r,fill,stroke,strokeWidth:sw});
 const group=(transform,...nodes)=>h('g',{transform},...nodes);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>h('g',{key:i,transform:'rotate('+360*i/n+' 50 50)'},fn(i)));
 function bird(){
  return group('translate(0 0)',
   path('M31 19Q38 11 45 13Q40 0 54 2L61 6 78 14 62 11 55 9Q65 23 50 23Z',ink,ink,1.8),
   path('M34 18Q40 12 48 15L56 17Q58 23 44 21Z',cream),
   path('M46 13L56 11 58 17 48 18Z','#d74730',ink,.8),
   path('M59 6L75 13 60 9Z','#738786'),dot(53,6,1.9,cream),dot(53.4,6,.95,ink),
   path('M37 18L46 16 42 20M44 20L49 17 47 21','#ceb374'))
 }
 function otter(){
  return group('',dot(37,8,4,'#704228',ink,1.5),dot(63,8,4,'#704228',ink,1.5),
   path('M35 14Q36 2 50 2Q64 2 65 14Q63 23 50 23Q37 23 35 14Z','#865437',ink,2),
   path('M38 15Q41 10 50 12Q59 10 62 15Q58 22 49 21Q41 22 38 15',cream),
   ...[42,58].map(x=>h('g',{key:x},dot(x,10,2,ink),dot(x-.5,9.6,.65,cream))),
   path('M46 12Q50 10 54 12L50 16Z',ink),path('M45 17Q48 19 50 16Q52 19 55 17M42 15L30 14M42 17L32 20M58 15L70 14M58 17L68 20','none',ink,1))
 }
 function caiman(){
  return group('',path('M27 15L33 9 37 11Q42 0 48 10L57 12 70 10Q76 10 73 17L64 21 39 22Z','#5e8b46',ink,2),
   path('M31 16L46 18 73 15 66 20 43 22Z','#f1ce7f',ink,1),
   path('M39 17L42 20 44 17M53 17L56 20 59 17M64 16L66 19 68 16',cream,ink,.65),
   dot(42,10,3,'#ffc945',ink,1.2),dot(42,10,1.3,ink),dot(69,13,1.2,ink),
   path('M29 13L29 8 35 10M49 11L52 7 59 12','#8aaa56',ink,1))
 }
 const silhouettes={
  cactus:'M46 62V51Q35 52 36 36H41Q40 46 46 45V31H54V50Q60 50 60 39H65Q66 56 54 56V65H46Z',
  leaf:'M35 65Q37 33 65 32Q67 62 42 60L58 40Z',peaks:'M29 62L44 36 51 47 59 34 73 62 57 49 52 57 43 49Z',
  flower:'M50 64Q52 55 37 51Q27 44 41 42Q43 27 50 39Q59 27 59 42Q75 41 63 52Q50 54 50 64',
  flight:'M28 40Q42 37 50 49Q58 37 72 40Q60 44 50 60Q40 44 28 40',
  pools:'M30 45Q51 30 70 45Q49 55 30 45M30 55Q51 46 70 55Q49 70 30 55',
  bud:'M50 66Q37 55 32 39L46 49 50 29 54 49 68 39Q64 55 50 66',
  nut:'M50 65Q28 51 43 34L60 34Q75 51 50 65M38 35L45 30 57 30 62 35Z',
  wings:'M50 49Q22 21 36 52Q29 66 50 55Q71 66 64 52Q78 21 50 49',
  moon:'M58 34A17 17 0 1 0 67 55A14 14 0 0 1 58 34',
  grass:'M50 68Q47 52 30 48Q48 48 48 56L41 32Q52 44 51 56Q55 41 67 37Q56 54 50 68'
 };
 function crest(k,n){
  if(k==='aguas')return [bird,otter,caiman][n-1]();
  const d=themes[k];
  return group('translate(21 -17) scale(.58)',dot(50,50,19,d[3],metals[n][2],2),path(silhouettes[d[2]],d[4],ink,1.4))
 }
 function Frame({frame,still=false}){
  const [k,s,d]=details(frame),n=+s[1],[base,mid,hi]=metals[n];
  return h('svg',{className:'fra-frame cp-frame',viewBox:'0 0 100 100',strokeLinejoin:'round',strokeLinecap:'round','aria-hidden':true},
   dot(50,50,40,'none',ink,9),dot(50,50,40,'none',base,7),dot(50,50,41,'none',mid,4),
   dot(50,50,42,'none',hi,1.1),dot(50,50,37.5,'none',hi,1.1),
   repeat(32,i=>dot(50,10,i%4?.65:1.35,i%4?hi:d[4],base,.35)),
   ...[1,-1].map(x=>h('g',{key:x,transform:x===1?'':'translate(100) scale(-1 1)'},
     path('M42 90Q9 82 6 46Q11 74 38 86Z',hi,base,.8),
     ...[0,1,2,3,4].map(i=>h('g',{key:i,transform:'rotate('+(-i*13)+' 50 50)'},
       path('M7 51Q0 46 5 36Q11 43 7 51Z',i%2?mid:d[3],hi,.8),path('M7 51L5 41','none',d[4],.85))),
     path('M21 19L14 11 30 16 33 8 39 13 36 18Z',mid,ink,1.2),
     path('M15 12L24 17 34 16 32 12','none',hi,1.2),dot(14,30,3,d[3],hi,1.4))),
   path('M32 89L42 85 50 88 58 85 68 89 50 99Z',base,ink,1),
   path('M35 89L47 90 50 96 53 90 65 89 50 98Z',mid,hi,.8),
   path('M43 90L50 83 57 90 50 97Z',d[3],hi,1.6),
   path('M44 90L50 85 52 89 50 94Z',d[4]),
   crest(k,n),n===1&&h('g',{className:still?'':'cp-glint'},
    path('M81 24L83 31 89 33 83 35 81 42 79 35 73 33 79 31Z','#fffada',mid,.75),dot(25,81,1.7,cream)))
 }
 function Icon({item}){
  const [k,s,d]=details(item),rank=+s[1]||4,hi=metals[rank]?.[2]||cream;
  return h('span',{className:'fra-icon','aria-hidden':true},s[0]==='f'?h(Frame,{frame:item,still:true}):
   h('svg',{className:'fra-extra',viewBox:'0 0 100 100'},
   path('M26 57L15 96 34 88 45 99 50 65 55 99 66 88 85 96 74 57',d[3],ink,2),
   dot(50,46,38,d[3],ink,4),dot(50,46,36,'none',hi,4),dot(50,46,29,'none',d[4],1.5),
   group('translate(0 -4)',repeat(24,()=>dot(50,18,1.3,hi))),
   s==='seal'?path('M50 22Q12 67 50 69Q88 67 50 22',d[4],hi,2):group('translate(-16 29) scale(1.32)',crest(k,Math.min(3,rank))),
   s==='seal'&&path('M39 51L47 59 62 44','none',ink,5),
   s==='pin'&&path('M50 53L54 61 63 61 56 67 58 75 50 70 42 75 44 67 37 61 46 61Z',hi),
   s[0]==='t'&&path('M7 62Q50 70 93 62L85 72 92 83Q50 90 8 83L15 72Z',hi,ink,2),
   s[0]==='t'&&h('text',{x:50,y:81,fontSize:17,fontFamily:'serif',fontWeight:'bold',textAnchor:'middle',fill:ink},['I','II','III','IV','V'][rank-1])))
 }
 function design(id,t){
  const [k]=details(id);
  if(!Object.hasOwn(themes,k)||id!=='cy-'+k+'-back')return;
  return {id,cycle:k,nome:k==='aguas'?t('Tuiuiú dourado','Golden jabiru'):title(k,1,t(false,true))}
 }
 function Back({cycle:k}){
  if(k==='aguas')return h('img',{className:'vb-image',src:'emae/versos/ciclos/aguas.webp',alt:'Tuiuiú',width:63,height:88,draggable:false});
  const d=themes[k],gold='#f4cd79';
  return h('svg',{className:'vb-image',viewBox:'0 0 100 140',width:63,height:88,'aria-hidden':true},
   h('rect',{width:100,height:140,fill:ink,rx:5}),
   h('rect',{x:4,y:4,width:92,height:132,fill:d[3],stroke:gold,rx:3}),
   h('rect',{x:7,y:7,width:86,height:126,fill:'none',stroke:gold,strokeWidth:.45}),
   group('translate(0 20)',repeat(48,i=>path(i%2?'M50 14L50 5':'M50 14L50 0','none',gold,.65)),dot(50,50,35,ink,gold,2),
    repeat(18,()=>path('M50 24Q40 14 50 18Q60 14 50 24',d[4],gold,.4)),dot(50,50,23,d[3],gold),
    path(silhouettes[d[2]],gold,cream,.6)),
   ...[0,180].map(a=>h('g',{key:a,transform:'rotate('+a+' 50 70)'},
    path('M8 30Q30 30 30 8M92 30Q70 30 70 8M15 13Q27 15 15 22ZM85 13Q73 15 85 22Z','none',gold,1.4),
    path('M39 15L47 13 50 8 53 13 61 15 53 17 50 23 47 17Z',gold))))
 }
 return {Icon,Frame,register,has,Back,design,title}
})();
