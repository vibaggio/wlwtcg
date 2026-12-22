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
 const names=en?{alpha:'Alpha participation',photo:'Photography partner',field:'Field notebook',quiz:'Quiz highlight'}:{alpha:'Participação no alfa',photo:'Fotografia parceira',field:'Caderno de Campo',quiz:'Destaque do Quiz'};
 const messages=en?{
   alpha:'Helped bring Ema\'ẽ to life from its very first days.',
   photo:'Shared a glimpse of wildlife through the lens and turned a real encounter into a card others can discover.',
   field:'Shared observations that helped the Ema\'ẽ team improve the game.',
   quiz:'Won the quiz tournament and earned a place in the history of Ema\'ẽ.'
 }:{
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