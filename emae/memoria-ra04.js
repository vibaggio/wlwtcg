// Vinheta ilustrada, sem imagem da coleção, da partida ou de terceiros.
const h=React.createElement;
export function Landscape({trail,stamp=false}){
 const water=trail==='river'||trail==='savanna';
 const forest=['forest','atlantic','canopy'].includes(trail);
 const sky=forest?'#d8e9bb':water?'#fbe2a8':'#ffd2a3';
 const layer=(fill,d)=>h('path',{fill,d});
 function tree(x,y,k){
  return h('g',{transform:'translate('+x+' '+y+') scale('+k+')'},
   layer('#1d5647','M-4 0 -2-37 -17-55 -3-45 1-71 4-41 18-54 5-30 4 0Z'),
   layer('#286353','M-30-47Q-46-62-29-70Q-27-85-8-81Q5-100 23-79Q43-76 38-60Q52-47 24-43Q6-38-3-49Q-19-40-30-47Z'));
 }
 return h('svg',{viewBox:stamp?'0 0 128 128':'0 0 360 128','aria-hidden':true,focusable:false},
  h('g',{transform:stamp?'translate(-210 0)':undefined},h('rect',{width:360,height:128,fill:sky}),
  h('circle',{cx:228,cy:45,r:30,fill:'#fff6da'}),
  layer('#afba83','M0 54 38 46 94 63 144 38 241 72 322 33 360 45V128H0Z'),
  layer('#719275','M0 63Q42 41 110 72T230 74T360 48V128H0Z'),
  layer('#417969','M0 67Q121 99 194 85T360 74V128H0Z'),
  layer(water?'#9dcebf':'#d3c389','M170 86Q350 91 212 105Q155 111 293 128H108Q80 112 194 101Q300 92 170 86Z'),
  tree(36,106,forest?1.35:.86),tree(88,94,forest ? .88 : .42),tree(325,110,forest?1.12:.72),
  layer('#143f35','M0 84Q23 95 47 94L39 79 55 97 57 84 62 98Q99 100 147 128H0ZM360 83Q318 91 312 102L303 88 305 102 284 94 296 106Q273 107 237 128H360Z'),
  h('path',{d:'M112 25q10-1 14 7 4-7 14-6M143 16q6-1 10 4 3-5 10-4',stroke:'#235746',strokeWidth:2,fill:'none'})));
}

// A prévia só existe dentro da linha aberta. Desmontar a linha descarta tudo.
function Preview({en,title,place,day,date,preparation,conditions,trail,discovery}){
 const ref=React.useRef(null),id=React.useId(),t=(pt,eg)=>en?eg:pt;
 React.useLayoutEffect(()=>{
  const dialog=ref.current;
  dialog.showModal();
  return ()=>dialog.close();
 },[]);
 return h('dialog',{ref,className:'ed-memory','aria-labelledby':id,'aria-describedby':id+'-notice'},
  h('div',{className:'ed-cover'},
   h('strong',{id},t('Lembrança de campo','Field memory')),
   h('form',{method:'dialog'},h('button',{type:'submit','aria-label':t('Fechar lembrança','Close memory')},'×'))),
  h(Landscape,{trail}),
  h('div',{className:'ed-page'},
   h('time',{dateTime:day},date),
   h('h3',null,title),
   h('p',null,place),
   discovery&&h('strong',{className:'ed-seal'},t('Foto confirmada','Photo confirmed')),
   (preparation||conditions)&&h('div',{className:'ed-log'},
    preparation&&h('div',null,preparation),
    conditions&&h('div',null,conditions)),
   h('p',{id:id+'-notice'},t('Prévia ilustrada. Ao fechar, ela desaparece. As fotos de treino continuam temporárias.',
    'Illustrated preview. It disappears when closed. Practice photos are still temporary.')),
   h('form',{method:'dialog'},h('button',{type:'submit'},t('Voltar à saída','Back to outing')))));
}
export function FieldMemory(props){
 const [shown,setShown]=React.useState(false);
 const trigger=React.useRef(null);
 return h('div',{className:'ed-souvenir',onClose:()=>{
   setShown(false);
   trigger.current?.focus({preventScroll:true});
  }},
  h('button',{ref:trigger,type:'button','aria-haspopup':'dialog',onClick:()=>setShown(true)},
   props.en?'Preview field memory':'Ver prévia da lembrança'),
  shown&&h(Preview,props));
}
