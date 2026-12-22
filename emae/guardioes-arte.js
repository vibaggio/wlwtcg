// Five stages of growth on a single botanical wreath. Inline vectors keep
// the very same artwork legible in the menu, portrait, album and medal case.
window.EmaeGuardianArt=(()=>{
 'use strict';
 const h=React.createElement,ink='#123b35',bronze='#9a5428',sun='#ffc86c',paper='#fff3c6';
 const palettes=[
  ['#a66436','#ffcf83','#1b5642'],['#14716b','#a7eed0','#0f3f43'],
  ['#235c91','#91dcff','#12334d'],['#954156','#ffaf96','#542443'],['#e0922e','#ffec93','#163b40']];
 const paths=[
  'M50 76V50C52 36 67 33 73 34C72 48 63 56 50 55Q27 56 27 37Q45 36 50 50M50 55 65 42M50 54 35 44M31 73Q50 65 69 73',
  'M28 70L41 57M23 66L32 75M40 44A17 17 0 1 1 74 44A17 17 0 1 1 40 44M49 51Q47 37 67 35Q66 54 49 51L61 40',
  'M26 61L41 34L52 51L61 39L76 61ZM35 46L41 49L46 43M56 46L62 49L66 46M35 68Q43 65 50 68T67 68M41 74H58',
  'M50 74V39M43 35Q26 21 25 36Q24 50 44 54Q26 52 33 65Q42 75 50 55Q58 75 67 65Q74 52 56 54Q76 50 75 36Q74 21 57 35L50 46ZM50 39L43 29M50 39L57 29M29 38L48 49L38 62M71 38L52 49L62 62',
  'M50 25L56 44L75 50L56 56L50 75L44 56L25 50L44 44ZM34 34L40 40M60 40L66 34M60 60L66 66M40 60L34 66M50 47L53 50L50 53L47 50Z'
 ];
 const leaf=(d,fill,stroke=ink,w=1.6)=>h('path',{d,fill,stroke,strokeWidth:w,strokeLinejoin:'round',strokeLinecap:'round'});
 const group=(transform,...nodes)=>h('g',{transform},...nodes);
 const sides=draw=>[-1,1].map(k=>h('g',{key:k,transform:k===1?'':'translate(100 0) scale(-1 1)'},draw(k)));
 const ring=(r,s,w,fill='none',dash)=>h('circle',{cx:50,cy:50,r,fill,stroke:s,strokeWidth:w,strokeDasharray:dash});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>h('g',{key:i},f(i)));
 function blossom(x,y,size){
  return group('translate('+x+' '+y+') scale('+size+')',repeat(5,i=>group('rotate('+i*72+')',leaf('M0 0Q-9-12 0-12Q9-12 0 0Z','#f4825e','#682b2f',1.3))),h('circle',{r:3.4,fill:paper,stroke:bronze}))
 }
 function Frame({stage=1}){
  const n=Math.max(1,Math.min(5,Math.floor(Number(stage))||1)),[band,lit]=palettes[n-1];
  return h('svg',{className:'fra-frame',viewBox:'0 0 100 100',focusable:false,'aria-hidden':true,'data-growth':n},
   ring(39,ink,7),ring(39,band,4.8),ring(37,lit,1),ring(40,lit,1.6,'none','2.4 5.75'),
   sides(()=>h(React.Fragment,null,
    leaf('M52 90Q17 88 10 57Q7 40 18 28','none',ink,3),
    leaf('M52 90Q19 88 10 56Q8 43 17 30','none',sun,1),
    repeat(n+1,i=>group('rotate('+(i*17-52)+' 50 50)',
      leaf('M10 52Q-1 51 3 36Q13 43 10 52Z',i%2?'#95cf65':'#3dad82'),
      leaf('M10 52L5 42','none',paper,1))),
    n>=2&&leaf('M17 28Q12 13 31 10Q30 26 17 28Z','#83c970'),
    n>=3&&blossom(13,65,.79),n>=4&&blossom(25,17,.68),
    n===5&&group('translate(36 10) rotate(-24)',leaf('M0 0Q-12-14-15-4Q-16 2-4 3Q-10 10-3 9L0 4L4 9Q9 9 5 3Q15 1 11-6Q7-9 0 0Z',sun),leaf('M0-3V6','none',ink,2)))),
   n>=3&&leaf('M50 1L54 8L62 10L54 13L50 20L46 13L38 10L46 8Z',lit),
   leaf('M37 87L50 80L63 87L59 96L41 96Z',ink,lit,2),
   h('text',{x:50,y:93,textAnchor:'middle',fontSize:12,fontWeight:800,fill:paper},'27'))
 }
 function Medal({id}){
  const cup=id.startsWith('g27cup'),rank=Number(id.at(-1)),[band,lit,bg]=palettes[cup?rank===1?0:4:rank-1];
  return h('svg',{className:'fra-extra',viewBox:'0 0 100 100',focusable:false,'aria-hidden':true},
   sides(()=>leaf('M21 42L8 91L26 84L35 97L50 51Z',cup?'#cc7041':band,ink,3)),
   ring(42,ink,3,bg),ring(38,lit,3),ring(34,band,2,'none','1.7 4.25'),ring(30,lit,1),
   !cup?leaf(paths[rank-1],'none',lit,3.5):
    h(React.Fragment,null,sides(()=>leaf('M34 33H23Q22 51 40 52','none',lit,4)),
      leaf('M31 29H69Q69 54 54 59V67H63L66 73H34L37 67H46V59Q31 54 31 29Z',sun,bronze,2),
      leaf('M33 30H67M39 34Q39 49 48 53','none',paper,3),
      h('text',{x:51,y:49,fontSize:17,textAnchor:'middle',fontWeight:900,fill:ink},rank===1?'I':'II')),
   repeat(6,i=>group('rotate('+i*60+' 50 50)',leaf('M50 7L54 14L50 20L46 14Z',lit,bg,1.2))))
 }
 function Icon({item,stage}){return h('span',{className:'fra-icon'},item==='g27frame'?h(Frame,{stage}):h(Medal,{id:item}))}
 return {Frame,Icon,Medal}
})();
