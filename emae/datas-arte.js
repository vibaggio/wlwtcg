// Original field emblems. The same vector plate is used in previews,
// the personal stamp album and the card collection, never in the shop.
window.EmaeDateArt=(()=>{
 'use strict';
 const h=React.createElement,book=window.EmaeDateThemes;
 const icons={
  polen:'M-12 4Q-30-7-28-20Q-24-31-8-15L0-3Q7-23 20-24Q34-23 27-10Q24-3 12 4 M-10-2Q0-15 10-2Q18 19 0 31Q-18 19-10-2Z M-10 3H10 M-11 11H11 M-8 19H8 M-4-8L-10-19 M4-8L10-19 M-22 10L-29 18 M22 10L29 18',
  coro:'M-27 1Q-35-23-23-24Q-13-26-10-15Q0-18 10-15Q14-26 23-24Q35-21 27 1Q37 17 18 23Q0 31-18 23Q-37 17-27 1Z M-21-14V-10 M21-14V-10 M-19 6Q0 22 19 6 M-4-3H-3 M4-3H3',
  inventario:'M-32-14H-14L-8-22H9L15-14H32V25H-32Z M-14 5A14 14 0 1 0 14 5A14 14 0 1 0-14 5Z M-7 5Q-6-1 0-2 M21-6H25 M-26-22V-30 M-21-26H-31',
  atlantica:'M0 32V-4 M0 15L-18-2 M0 8L16-9 M-15 13C-41 13-41-12-24-12C-24-28-8-30 0-23C14-38 28-23 24-12C43-6 33 15 15 12 M-14 31L0 24L14 31',
  serie:'M-25-24L-34 18L-23 21 M-17-30L-22 24L-11 26 M-9-28H27V30H-9Z M9-19L12-10L22-9L14-3L17 7L9 1L1 7L4-3L-4-9L6-10Z M5 17L10 13V24 M5 24H15',
  mico:'M0-27L10-32L13-26L26-26L25-17L34-12L29 0L34 11L23 16L22 24L12 23L0 32L-13 23L-22 24L-23 16L-34 11L-29 0L-34-12L-25-17L-26-26L-13-26L-10-32Z M0-12C-23-28-25 5-13 10Q0 30 13 10C25 5 23-28 0-12Z M-11-4L-8-3 M11-4L8-3 M-3 5L0 7L3 5 M-4 12H4',
  amazonia:'M-30-13Q-9-5-5 3T-13 19Q-20 24-18 31 M-2-32Q-7-8 9-6Q31-2 14 12Q-4 26 1 32 M-9-17Q-32-10-29-30Q-15-33-9-17L-21-25 M14-17Q13-32 33-31Q33-11 14-17L25-24 M23 23H32 M16 29H27',
  cerrado:'M0 22L3-9 M-5 21L-2-9 M0-13Q-26-23-31 2Q-18-10 0-13Q17-10 31 2Q26-23 0-13 M0-13Q-9-35-27-25L-17-22 M0-13Q8-35 26-26L15-22 M0-13V-34 M-26 25Q-20 20-13 25T0 25T13 25T26 25 M-16 32H16',
  morcegos:'M0-8L7-18L9-6Q22-18 35-16L30-2Q20-3 21 11Q10 8 0 25Q-10 8-21 11Q-20-3-30-2L-35-16Q-22-18-9-6L-7-18Z M-22-13L-10 12 M22-13L10 12 M-3-1V1 M3-1V1',
  pegadas:'M-20 24Q-27 15-19 10Q-12 6-9 15Q-8 21-20 24Z M-27 9L-30 6 M-22 4L-23 0 M-16 4V0 M10-10Q6-23 18-21Q29-20 26-10Q22-1 10-10Z M10-25L9-28 M17-26V-30 M24-24L26-27 M2 32Q20 22 7 9T-4-12Q-4-21-14-26',
  natal:'M0-34L5-19L20-14L5-9L0 6L-5-9L-20-14L-5-19Z M-24-6V10 M-32 2H-16 M22-8V10 M13 1H31 M0 8V32 M-11 20H11 M-20 24H-16 M19 21H23',
  aurora:'M-33 6H33 M-26 15H26 M-15 24H15 M-20 5A20 20 0 0 1 20 5 M0-23V-34 M-18-15L-25-23 M18-15L25-23 M-26-5L-33-9 M26-5L33-9',
  brejo:'M0 30V-17 M-4-19A4 4 0 1 0 4-19A4 4 0 1 0-4-19 M0-10Q-34-30-34-13T0-5Q-33 13-25 19T0 0Q23 27 28 15T0-5Q35 3 34-14T0-10 M-27-14L-7-8 M27-14L7-8',
  fauna:'M-21 17C-20 8-11-9 0-9S22 12 21 18C19 29 7 20 0 20S-22 30-21 17Z M-9-15C-18-14-20-33-11-33S-2-15-9-15Z M9-15C18-14 20-33 11-33S2-15 9-15Z M-24 1C-34 4-37-14-30-16S-16-1-24 1Z M24 1C34 4 37-14 30-16S16-1 24 1Z',
  agua:'M0-34C-4-22-22-5-22 8A22 22 0 0 0 22 8C22-5 4-22 0-34Z M-13 5Q-15 17 0 21 M-20 0Q-10-7 0 0T20 0',
  solo:'M0 32V-9 M-1-4Q-24-1-29-23Q-6-26-1-4 M0-9Q1-32 24-32Q23-10 0-9 M-33 3H33 M-17 31L-13 22L0 15L14 22L20 30 M-13 22L-25 19 M14 22L26 16 M-18 10L-6 14 M6 14L14 9',
  caatinga:'M-8 30V11Q-29 12-29-2V-12A6 6 0 0 1-17-12V-4Q-17 0-8-1V-24A8 8 0 0 1 8-24V4Q18 4 18-4V-8A6 6 0 0 1 30-8V-1Q30 17 8 16V30 M0-19V24 M-20 30H20',
  vida:'M0-8Q-30-40-32-22Q-34-5-15 2Q-31 12-20 24Q-9 33 0 7Q10 33 20 24Q31 12 15 2Q34-5 32-22Q30-40 0-8Z M0 15V-9L-7-24 M0-9L7-24 M-22-16L-3 0L-14 15 M22-16L3 0L14 15',
  ambiente:'M0-34V28 M0-34L-22-10H-13L-29 7H-12 M0-34L22-10H13L29 7H12 M-32 26Q0 10 32 26 M-15 30Q0 24 15 30 M-11-9L0 0L11-9',
  oceanos:'M0-7Q-12-27-34-21Q-31 2-13 3Q-7 6-8 18H8Q7 6 13 3Q31 2 34-21Q12-27 0-7Z M-21-13Q-6-11-3 5 M21-13Q6-11 3 5 M-25 23Q-19 18-13 23T0 23T13 23T25 23',
  mangue:'M-29 23Q-24 8-12 6Q-4 5-4-8L-16-21 M29 23Q24 8 12 6Q4 5 4-8L16-21 M0-14V-31 M-12 30L0 5L12 30 M-3-12Q-25-8-29-26Q-8-32-3-12Z M3-12Q25-8 29-26Q8-32 3-12Z M-28 18H28',
  foto:'M0-31A31 31 0 1 1-.1-31Z M-7-12H7L14 0L7 12H-7L-14 0Z M-7-12L-17-25 M7-12L16-26 M14 0H31 M7 12L17 25 M-7 12L-16 26 M-14 0H-31',
  ave:'M-32 12Q-12 14-6 4Q-19-12-20-30Q-1-24 6-7Q14-19 20-9L35-13L21-4Q10 18-9 14L-25 24L-21 17Z M-9-16L4 0 M14-7H15',
  pantanal:'M-32 20Q-24 13-16 20T0 20T16 20T32 20 M-20 29Q-14 24-7 29T7 29T20 29 M-23 11Q0-1 23 11 M0 3V-15 M0-15Q-16-27-31-9Q-20-30 0-20Q18-32 30-10Q16-27 0-15 M0-20Q0-28-9-33 M0-20L11-32',
  onca:'M-20-18Q-34-33-33-11L-25-2Q-28 20 0 31Q28 20 25-2L33-11Q34-33 20-18Q0-28-20-18Z M-18-3L-8 2L-16 3Z M18-3L8 2L16 3Z M-6 11H6L0 16Z M0 16Q-4 23-10 18 M0 16Q4 23 10 18 M-4-14L0-9L4-14 M-17-13L-12-10 M17-13L12-10',
  montanha:'M-36 16L-12-25L3 0L14-16L35 16Z M-22-8L-13-4L-5-12 M8-6L14-1L20-6 M3 0L-7 16 M-23 24H23 M-9 31H9',
  pampa:'M-31 18Q-14 4 0 12T31 14 M-27 25Q-11 14 0 21T24 24 M0 12Q-5-9 6-32 M1-27Q-14-27-10-14L0-17 M3-20Q20-31 20-17L0-9 M-1-5Q-24-18-23-4L0 6 M8 4Q13-10 30-8Q28 3 8 4'
 };
 const seq=(n,draw)=>Array.from({length:n},(_,i)=>draw(i,360*i/n));
 // The two professions have distinct enamel emblems. They remain vectors
 // down to the small stamp in the player's private profile.
 function discipline(code,foil=false){
   const p=(d,fill,stroke='none',width=1)=>h('path',{d,fill,stroke,strokeWidth:width,strokeLinecap:'round',strokeLinejoin:'round'});
   const s=(d,color,width)=>p(d,'none',color,width);
   const c=(cx,cy,r,fill)=>h('circle',{cx,cy,r,fill});
   const ivory=foil?'#ffd466':'#fff3d0',mint=foil?'#ffecb5':'#a6e6a8',deep=foil?'#291b18':'#063c37';
   const blue='#76e4f1',jade=foil?'#103c32':'#08745b';
   if(code==='biologia')return h('g',{'data-emblem':code},
     c(0,0,68,'#092e38'),h('circle',{r:66,stroke:'#8fded0',strokeWidth:2,fill:'none'}),
     // Two leaves, a circinate frond and a central double helix.
     p('M-4 54 Q-54 48 -55 -14 Q-17 -5 -10 36 Z','#6ebc61'),
     p('M-4 54 Q-33 36 -55 -14 Q-17 -5 -10 36 Z','#bde888'),
     s('M-3 54 Q-36 30 -49 -3 M-35 22 L-36 7 M-28 31 L-43 26',deep,2.6),
     p('M-3 54 Q0 7 54 -18 Q57 44 -3 54 Z','#2fbb8e'),
     p('M-3 54 Q7 24 54 -18 Q57 44 -3 54 Z','#80df97'),
     s('M-2 55 C13 35 45 36 45 13 C45 -3 26 -2 24 12 C23 23 34 24 35 15',deep,4),
     s('M-2 50 C-2 31 -19 20 -19 6 S19 -22 19 -44 M-19 -44 C-19 -22 19 -10 19 6 Q19 14 10 23', '#092e38',12),
     s('M-16 -41H16 M-13 -32H13 M-10 -23H10 M-11 -4H11 M-17 6H17 M-12 16H12',blue,3),
     s('M-19 -45 C-19 -23 19 -10 19 6 Q19 14 11 22',ivory,6.6),
     s('M4 -17 Q-2 -12 -5 -11','#092e38',11),
     s('M19 -45 C19 -22 -19 -9 -19 6 Q-19 15 -8 26',blue,6.6),
     c(-19,-45,3.5,ivory),c(19,-45,3.5,blue),
     p('M-40 -34 L-38 -28 L-32 -26 L-38 -24 L-40 -18 L-42 -24 L-48 -26 L-42 -28 Z M40 -39 L42 -33 L48 -31 L42 -29 L40 -23 L38 -29 L32 -31 L38 -33 Z',ivory));
   // A single serpent winds around the staff. The dark outlines keep
   // its crossings legible against the V at card and stamp sizes.
   return h('g',{'data-emblem':code},
     foil&&h('g',null,
       ...seq(60,(i,a)=>h('path',{key:i,d:'M0 -58V-'+(i%5===0?79:i%2?72:75),stroke:i%5?'#e89b38':'#fff3ce',strokeWidth:i%5?1.1:1.9,transform:'rotate('+a+')'})),
       ...seq(6,(i,a)=>h('path',{key:'gem'+i,d:'M81 0L87 -2L90 -9L93 -2L100 0L93 2L90 9L87 2Z',transform:'rotate('+a+')',fill:ivory}))),
     p('M-32 -55H32L64 0L32 55H-32L-64 0Z',deep,ivory,3.2),
     p('M-29 -50H29L58 0L29 50H-29L-58 0Z',jade,foil?'#dc9539':mint,foil?1.7:2.7),
     p('M-39 -25H-15L-15 -20H-21L0 27L21 -20H15V-25H39V-20H34L6 40H-6L-34 -20H-39Z',ivory,deep,1.7),
     s('M15 -32 C4 -37 -16 -35 -15 -22 C-14 -10 14 -14 14 -2 C14 9 -12 7 -12 17 Q-12 23 4 28 Q13 31 7 36',deep,10.3),
     s('M15 -32 C4 -37 -16 -35 -15 -22 C-14 -10 14 -14 14 -2 C14 9 -12 7 -12 17 Q-12 23 4 28 Q13 31 7 36',mint,5.4),
     p('M-4 -36H4L2 42L0 47L-2 42Z','#ffca6f',deep,2.4),
     c(0,-39,6.8,deep),c(0,-39,4.5,'#ffdc8c'),
     s('M-10 -16 C-5 -13 7 -12 11 -8 M-10 13 C-6 10 5 9 9 5',deep,10.8),
     s('M-10 -16 C-5 -13 7 -12 11 -8 M-10 13 C-6 10 5 9 9 5',mint,5.4),
     p('M7 -35Q13 -43 23 -36L27 -31Q22 -27 15 -28L8 -30Z',mint,deep,2.2),c(18,-34,1.65,deep));
 }
 // Sheet, column, row and descriptions. The first two sheets have two
 // rows with baked-in borders. The paintings use one row and a fine rule.
 const goldScenes={
   brejo:[1,0,0,'Libélula sobre uma lagoa com nenúfares','Dragonfly above a lily pond'],
   agua:[1,1,0,'Uma cachoeira dentro de uma gota','Waterfall inside a raindrop'],
   caatinga:[1,0,1,'Mandacaru em flor sob o céu do sertão','Flowering mandacaru cactus in the drylands'],
   ambiente:[1,1,1,'Tucano entre as copas da floresta','Toucan among the treetops'],
   mangue:[2,0,0,'Guará entre as raízes do mangue','Scarlet ibis among mangrove roots'],
   vet:[2,1,0,'Arara em voo sob o emblema da Medicina Veterinária','Flying macaw beneath the veterinary emblem'],
   pantanal:[2,0,1,'Tuiuiú nas águas do Pantanal','Jabiru in the Pantanal wetlands'],
   montanha:[2,1,1,'Araucárias e montanhas acima das nuvens','Araucarias and peaks above the clouds'],
   coro:[3,0,0,'Rã sobre uma folha molhada à luz da lua','Frog on a wet leaf in the moonlight'],
   atlantica:[3,1,0,'Borboleta-azul sobre uma bromélia na Mata Atlântica','Blue butterfly above a bromeliad in the Atlantic Forest'],
   serie:[4,0,0,'Carta de onça-pintada sobre um álbum aberto','Jaguar card above an open album'],
   mico:[4,1,0,'Mico-leão-dourado em um galho entre as copas','Golden lion tamarin on a branch in the canopy'],
   cerrado:[5,0,0,'Lobo-guará junto a uma vereda com um buriti','Maned wolf beside a stream and a buriti palm'],
   natal:[5,1,0,'Vaga-lumes formam uma árvore de Natal sobre o rio','Fireflies form a Christmas tree above the river']
 };
 const painted=scene=>scene[0]>=3;
 function landscape(code,id){
   const scene=goldScenes[code],[sheet,x,y]=scene;
   const cut=id+'frame',src='emae/versos/dias-de-campo/ouro-'+sheet+'.webp';
   return h('g',{key:code,'data-landscape':code},
     h('defs',null,h('clipPath',{id:cut},h('rect',{x:-126,y:-176,width:252,height:352,rx:12}))),
     h('g',{clipPath:'url(#'+cut+')'},
       h('image',{href:src,width:508,height:painted(scene)?354:708,x:-127-x*254,y:-177-y*354,preserveAspectRatio:'none',
         onError:e=>e.currentTarget.parentNode.setAttribute('visibility','hidden')}),
       painted(scene)&&h('path',{d:'M-108-169H108L119-158V158L108 169H-108L-119 158V-158Z',
         fill:'none',stroke:'#f4ca75',strokeWidth:1.6,strokeLinejoin:'round'}),
       code==='vet'&&h('g',{transform:'translate(0 -118) scale(.58)'},discipline('vet',true))));
 }
 function design(id,t){
   const m=/^data-([a-z]+)-(\d{4})(-ouro)?$/.exec(id),b=m&&book[m[1]];
   if(!b)return null;
   const scene=m[3]&&goldScenes[m[1]];
   const detail=scene?t(scene[3],scene[4]):m[1]==='vet'?
     t('V, bastão e serpente em hexágono verde','V, staff and snake in a green hexagon'):m[1]==='biologia'?
     t('Dupla hélice de DNA entre folhas e espiral','DNA double helix between leaves and a spiral'):undefined;
   return {id,detail,code:m[1],year:m[2],gold:!!m[3],nome:t(b.pt.title,b.en.title)+' · '+m[2]+(m[3]?t(' · Ouro',' · Gold'):'')};
 }
 // A neutral silhouette only. Never mount the edition's SVG, description
 // or illustrated sheet beneath a cover while the event is still upcoming.
 function Surprise({t,stamp=false,gold=false,cls}){
   const label=stamp?t('Selo de participação','Participation stamp'):
     gold?t('Verso de ouro','Gold card back'):t('Verso comemorativo','Commemorative card back');
   const ink=gold?'#593b1d':'#163e36',rim=gold?'#f3c365':'#8fc5af',mark=gold?'#ffe3a0':'#fff3d8';
   return h('svg',{className:cls,role:'img',focusable:false,xmlns:'http://www.w3.org/2000/svg',
     'aria-label':label+t(' · arte surpresa até a abertura',' · artwork revealed when the event opens'),
     'data-surprise':stamp?'stamp':gold?'gold':'back',viewBox:stamp?'-92 -92 184 184':'-126 -176 252 352'},
    stamp?h(React.Fragment,null,
     h('circle',{r:83,fill:ink,stroke:rim,strokeWidth:12,strokeDasharray:'5 5'}),
     h('circle',{r:72,fill:'none',stroke:rim,strokeWidth:3})):
    h(React.Fragment,null,
     h('rect',{x:-126,y:-176,width:252,height:352,rx:16,fill:ink}),
     h('rect',{x:-115,y:-165,width:230,height:330,rx:12,fill:'none',stroke:rim,strokeWidth:gold?5:3}),
     h('circle',{r:77,fill:'none',stroke:rim,strokeWidth:2}),
     ...[0,180].map(angle=>h('path',{key:angle,transform:'rotate('+angle+')',fill:rim,
       d:gold?'M0-141 10-123 27-132 20-108H-20L-27-132-10-123Z':'M0-139 10-124 0-109-10-124Z'}))),
    h('path',{d:'M-28-22C-26-55 28-55 28-24C28-2 0-4 0 16',stroke:mark,strokeWidth:15,strokeLinecap:'round',fill:'none'}),
    h('circle',{cy:43,r:9,fill:mark}))
 }
 function Plate({a,stamp=false,cls='vb-image'}){
   const uid=React.useId().replace(/[^a-z0-9]/gi,''),id='dt'+uid;
   const [ink,mid,tint]=book[a.code].colors,metal=a.gold?'#ffe295':tint,cream='#fff1ca';
   const profession=a.code==='vet'||a.code==='biologia';
   const scene=!stamp&&a.gold&&goldScenes[a.code];
   const line=(d,props)=>h('path',{d,stroke:metal,strokeWidth:1.5,fill:'none',strokeLinecap:'round',strokeLinejoin:'round',...props});
   const ring=(r,props)=>h('circle',{r,stroke:metal,strokeWidth:1.5,fill:'none',...props});
   function spray(rot){
     return h('g',{key:rot,transform:'rotate('+rot+')'},
       line('M-106-65 Q-94-143 0-136 Q94-143 106-65 M-80-89 Q-76-132-19-111 M80-89 Q76-132 19-111'),
       ...[-1,1].map(sign=>h('g',{key:sign,transform:'scale('+sign+' 1)'},
         ...seq(6,i=>h('g',{key:i,transform:'rotate('+(-45+i*10)+' 0 -18) translate(0 -115)'},
          line('M0 5Q-15-7 0-26Q15-7 0 5Z',{fill:i%2?mid:ink,strokeWidth:1.1}),line('M0 4V-15',{strokeWidth:.9}))),
         line('M-100-143L-93-151L-86-143L-93-135Z',{fill:metal}),
         line('M-93-151V-125 M-104-143H-82'))));
   }
   return h('svg',{role:'img','aria-label':a.nome,'aria-description':a.detail,className:cls,viewBox:stamp?'-92 -92 184 184':'-126 -176 252 352',
    xmlns:'http://www.w3.org/2000/svg',focusable:false},
    h('defs',null,h('linearGradient',{id,x1:0,x2:1,y1:0,y2:1},
     h('stop',{stopColor:mid}),h('stop',{offset:'.58',stopColor:ink}),h('stop',{offset:1,stopColor:a.gold?'#996129':mid}))),
    !stamp&&h('g',null,
     h('rect',{x:-126,y:-176,width:252,height:352,rx:13,fill:'url(#'+id+')'}),
     ...[7,12,18].map((n,i)=>h('rect',{key:n,x:n-126,y:n-176,width:252-2*n,height:352-2*n,rx:14+i*4,
       stroke:metal,fill:'none',strokeWidth:i===1&&a.gold?4:1,strokeDasharray:i===2?'1 4':undefined})),
     ...seq(24,(i,r)=>line('M0-77L4-95L0-104L-4-95Z',{key:i,transform:'rotate('+r+')',fill:mid,opacity:.8})),
     spray(0),spray(180)),
    ring(85,{strokeWidth:stamp?10:2,strokeDasharray:stamp?'3 4':undefined,fill:ink}),
    ring(78,{strokeWidth:4,strokeDasharray:a.gold?'8 3':'2 5'}),
    ring(70,{fill:'url(#'+id+')'}),
    profession?discipline(a.code):h(React.Fragment,null,...seq(12,(i,r)=>line('M0-66L3-60L0-54L-3-60Z',{key:i,transform:'rotate('+r+')',fill:i%3===0?cream:metal,strokeWidth:.6})),
    ring(50,{fill:ink,stroke:cream}),line(icons[a.code],{stroke:cream,strokeWidth:3.2,transform:'scale(1.15)'})),
    scene&&landscape(a.code,id),
    scene&&h('g',{transform:painted(scene)?'translate(0 157)':'translate(0 148)'},
     line('M-43 0L-33 -11H33L43 0L33 11H-33Z',{fill:'#182622',stroke:'#fedd8f',strokeWidth:1.4}),
     line('M-37 0L-33 -4L-29 0L-33 4Z M37 0L33 -4L29 0L33 4Z',{fill:'#ffc448',stroke:'none'}),
     h('text',{x:1,y:5.4,fontFamily:'serif',fontSize:16,fontWeight:700,letterSpacing:2.5,fill:'#ffe5a0',textAnchor:'middle'},a.year)),
    !stamp&&!scene&&h('g',null,h('rect',{x:-34,y:125,width:68,height:22,rx:11,fill:ink,stroke:metal}),
     h('text',{x:1,y:141,fontFamily:'serif',fontSize:15,fontWeight:700,letterSpacing:3,fill:cream,textAnchor:'middle'},a.year),
     a.gold&&line('M-17-129L-23-146L-10-139L0-152L10-139L23-146L17-129Z',{fill:metal,stroke:ink})));
 }
 return {Plate,design,Surprise};
})();
