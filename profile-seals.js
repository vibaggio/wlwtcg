function SealPopup({title,onDismiss,locked,children,profile=false}) {
 const h=React.createElement;
 const ref=React.useRef(null);
 React.useLayoutEffect(()=>{
   const element=ref.current,trigger=document.activeElement;
   element.showModal();
   return ()=>{element.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 return ReactDOM.createPortal(h('dialog',{ref,'aria-label':title,className:'wl-seal-popup'+(profile?' ea-seal-dialog':''),
   onCancel:event=>{event.preventDefault();if(!locked)onDismiss()},
   onClick:event=>{event.stopPropagation();if(event.target===ref.current&&!locked)onDismiss()}},
   h('div',{style:{padding:22}},h('h2',{style:{margin:'0 0 14px',fontSize:'1.25rem'}},title),children)),document.body);
}
function ProfileSeals({data,en,editable=true}) {
 const h=React.createElement;
 const names=en?{founder:'Founding Naturalist',pioneer:'Pioneer Naturalist',alpha:'Alpha participation',photo:'Photography partner',field:'Field notebook',quiz:'Quiz highlight'}:{founder:'Naturalista Fundador',pioneer:'Naturalista Pioneiro',alpha:'Participação no alfa',photo:'Fotografia parceira',field:'Caderno de Campo',quiz:'Destaque do Quiz'};
 const messages=en?{
   founder:'Played at least three modes in closed alpha, discovered 30 species and added at least 10 to the album.',pioneer:'Explored at least three modes over seven or more days of open alpha and met the collection goals.',
   alpha:'Helped bring Ema\'ẽ to life from its very first days.',
   photo:'Shared a glimpse of wildlife through the lens and turned a real encounter into a card others can discover.',
   field:'Shared observations that helped the Ema\'ẽ team improve the game.',
   quiz:'Won the quiz tournament and earned a place in the history of Ema\'ẽ.'
 }:{
   founder:'Jogou em três ou mais modos no Alfa Fechado, descobriu 30 espécies e colou pelo menos 10 no álbum.',pioneer:'Explorou pelo menos três modos em sete ou mais dias do Alfa Aberto e completou as metas de coleção.',
   alpha:'Ajudou a tirar este projeto do papel, desde os primeiros dias.',
   photo:'Compartilhou seu olhar sobre a fauna e transformou um encontro na natureza em uma carta que outras pessoas podem descobrir.',
   field:'Compartilhou observações que ajudaram a equipe a melhorar o Ema\'ẽ.',
   quiz:'Venceu o torneio de quiz e conquistou um lugar na história do Ema\'ẽ.'
 };
 const lock=React.useRef(false);
 const [detail,setDetail]=React.useState(null);
 const initial=(data.seals||[]).map(s=>s.code).filter(Boolean);
 const [chosen,setChosen]=React.useState(initial),[draft,setDraft]=React.useState(null),[busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
 React.useEffect(()=>{setChosen(initial);setDraft(null);setError('')},[data.user_id,JSON.stringify(initial)]);
 const owned=data.owned_seals||[];
 async function save(){
  if(lock.current||!editable||!data.is_me||!draft||draft.length>3)return;
  lock.current=true;setBusy(true);setError('');
  try{const result=await db.rpc('app_choose_seals',{p_picks:draft});if(result.error||result.data?.ok===false)throw Error();setChosen(draft);setDraft(null)}
  catch(e){setError(en?'Could not save your selection.':'Não foi possível salvar sua seleção.')}
  finally{lock.current=false;setBusy(false)}
 }
 return h('section',{className:'ea-seals'},h('h3',null,en?'Seals':'Selos'),
 h('div',{className:'ea-badges'},chosen.map(code=>h('button',{type:'button',key:code,'aria-label':names[code],'aria-haspopup':'dialog',title:names[code],onClick:event=>{event.stopPropagation();setDetail(code)}},h(FieldSeal,{code}))),Array.from({length:Math.max(0,3-chosen.length)},(_,i)=>h(FieldSeal,{key:i}))),
 chosen.includes(detail)&&h(SealPopup,{profile:true,title:names[detail],onDismiss:()=>setDetail(null)},h(FieldSeal,{code:detail}),h('p',null,messages[detail]),h('button',{type:'button',onClick:()=>setDetail(null)},en?'Close':'Fechar')),
 editable&&data.is_me&&!owned.includes('alpha')&&h('p',{className:'muted small'},en?'Check in and play on three different days to earn the alpha tester seal.':'Faça check-in e jogue em três dias diferentes para ganhar o selo de participação no alfa.'),
 editable&&data.is_me&&owned.length>0&&h('button',{type:'button','aria-haspopup':'dialog',onClick:event=>{event.stopPropagation();setError('');setDraft(chosen)}},en?'Choose seals':'Escolher selos'),
 draft!==null&&h(SealPopup,{profile:true,title:en?'Choose seals':'Escolher selos',locked:busy,onDismiss:()=>setDraft(null)},h('fieldset',{disabled:busy,style:{minWidth:0,marginTop:8}},h('legend',null,en?'Choose up to three':'Escolha até três'),owned.map(code=>h('label',{key:code,className:'ea-seal-option'},h('input',{type:'checkbox',checked:draft.includes(code),disabled:!draft.includes(code)&&draft.length>=3,onChange:()=>setDraft(draft.includes(code)?draft.filter(v=>v!==code):draft.concat(code))}),h(FieldSeal,{code}),names[code]||code)),h('button',{type:'button',onClick:save},en?'Save':'Salvar'),' ',h('button',{type:'button',onClick:()=>{setDraft(null);setError('')}},en?'Cancel':'Cancelar')),error&&h('div',{role:'alert'},error)));
}
const sealPopupStyle=document.createElement('style');
sealPopupStyle.textContent='.wl-seal-popup{box-sizing:border-box;width:min(26rem,calc(100% - 32px));max-height:85dvh;overflow:auto;padding:0;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:16px;box-shadow:0 14px 50px #0006}.wl-seal-popup::backdrop{background:rgba(8,19,15,.72)}.wl-seal-popup p{line-height:1.5}.wl-seal-popup button{margin-top:8px}';
document.head.append(sealPopupStyle);
// A07 • emblemas vetoriais do perfil, com gradientes independentes por instância.
const classicFieldSeal=FieldSeal;
FieldSeal=function NaturalistSeal({code}){
 const h=React.createElement,id=React.useId().replace(/:/g,'');
 if(code!=='founder'&&code!=='pioneer')return h(classicFieldSeal,{code});
 const gold=code==='founder',ink=gold?'#361e22':'#062e36',light=gold?'#fff0aa':'#c2ffeb';
 const path=(d,fill,stroke,strokeWidth=1)=>h('path',{d,fill,stroke,strokeWidth,strokeLinejoin:'round',strokeLinecap:'round'});
 const dot=(cx,cy,r,fill)=>h('circle',{cx,cy,r,fill});
 const metal='url(#seal'+id+')';
 const shield=gold?'M50 2 94 18V58Q94 85 50 103Q6 85 6 58V18Z':'M50 2 91 16 96 60 77 86 50 103 23 86 4 60 9 16Z';
 const cat=h('g',null,
  ...[-1,1].map(s=>h('g',{key:s,transform:'translate(50 0) scale('+s+' 1)'},
    dot(21,39,11,ink),dot(21,39,7,'#e49346'),dot(21,39,4,ink),
    path('M-.5 29Q15 27 24 41L28 55 21 69 8 78H-.5Z','#efaa44'),
    path('M1 30L9 31 4 43Z M12 34L19 39 13 41Z M21 45L25 51 20 50Z M23 56L26 56 20 63Z',ink),
    path('M4 48Q11 44 19 48L13 56 8 57 6 63 5 54Z',ink),
    path('M7 49L16 49 12 53Z',light),dot(11,50,1.5,ink),
    path('M0 63Q11 57 18 62L15 71 6 78H0Z','#fff1c3'),
    dot(11,65,1.3,ink),dot(8,69,1.1,ink),dot(15,59,1.7,ink))),
  path('M42 60Q50 57 58 60L50 67Z',ink),path('M50 66V70M43 72Q47 73 50 70Q53 73 57 72','none',ink,2));
 const bird=h('g',null,
  dot(51,48,26,'#ffa84c'),
  path('M20 69Q21 28 44 29Q56 28 60 41L67 68 45 82Z','#051e32'),
  path('M35 45Q41 36 53 41L60 60Q59 76 46 75Q34 69 35 45','#fff5cd'),
  path('M49 35Q85 32 85 57Q76 49 51 54L47 44Z','#ffad29',ink,2),
  path('M51 49L78 47Q68 52 51 54Z','#ee5f27'),
  path('M74 40Q84 43 85 57L76 52Z',ink),
  dot(40,42,6,'#54daca'),dot(40,42,3.7,ink),dot(41,41,1.3,'white'),
  path('M18 64Q31 73 43 79L21 77Z M24 53Q32 60 34 69L23 62Z','#1f9288'),
  path('M55 80Q61 65 78 61Q74 77 55 80Z M66 78Q78 71 84 74L66 81Z',metal));
 return h('svg',{viewBox:'0 0 100 106',width:40,height:42,'aria-hidden':true,style:{display:'block'}},
  h('defs',null,h('linearGradient',{id:'seal'+id,x2:'80%',y2:'100%'},...(gold?['#bd641f','#fff1ad','#d78725','#ffe187']:['#148987','#b0ffdf','#29a7a0','#91f5d9']).map((stopColor,i)=>h('stop',{key:i,offset:i/3,stopColor})))),
  path(shield,metal,ink,2),h('g',{transform:'translate(5 5) scale(.9)'},path(shield,ink,light,1.2)),
  path('M50 10L52 17 59 19 52 21 50 27 48 21 41 19 48 17Z',light),
  path('M19 28L36 20M64 20L81 28M28 78L42 87M58 87L72 78','none',metal,2),
  gold?cat:bird,path('M50 81L55 87 50 93 45 87Z',metal))
};
