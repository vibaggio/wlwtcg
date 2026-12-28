// A coleção não faz leituras adicionais enquanto o planejador estiver fechado.
(()=>{
 'use strict';
 if(!globalThis.EmaeLab||!globalThis.EmaeDecks||!globalThis.EmaeAcervo)return;
 const {createElement:h,useState:state,useRef:ref,useLayoutEffect:layout,useEffect:effect}=React;
 const D=EmaeDecks,L=EmaeLab,book=D.catalog;
 const paths={
  cards:'M3 16 1.8 5.8 10 4.5M6 7h11v15H6zM18 4l4 1-2 13M9 11h5m-5 3h3',
  close:'M6 6l12 12M6 18 18 6',back:'M20 12H4m7-7-7 7 7 7',add:'M5 12h14M12 5v14',remove:'M5 12h14',
  heart:'M12 20.6 4.1 13C-2 6.8 6.4-.9 12 5.9 17.6-.9 26 6.8 19.9 13Z',
  leaf:'M4 21 16 9M7 17C4 7 12 7 20 3c1 8-1 17-13 14Z',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',go:'m9 5 7 7-7 7',
  check:'m4 12 5 5L20 6',find:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6'
 };
 function icon(key,filled=false){
  return h('svg',{viewBox:'0 0 24 24',width:21,height:21,fill:filled?'currentColor':'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
   h('path',{d:paths[key]}));
 }
 const btn=(title,action,props={})=>h('button',{type:'button',onClick:action,...props},title);
 const tool=(key,name,action,props={})=>btn(icon(key,props['aria-pressed']),action,{'aria-label':name,title:name,className:'ep-icon',...props});
 function thumb(id){
  const c=book.get(id),animal=c?.kind==='fauna',meta=animal&&EmaeFaunaEQ[id];
  const src=!c?null:!animal?'equilibrio/pixel/'+id+'.webp':meta?.credit?'equilibrio/fauna/'+id+'.webp':null;
  return h('span',{className:'ep-thumb','data-kind':c?.kind,title:meta?.credit?'© '+meta.credit:undefined},
   icon('leaf'),src&&h('img',{src,alt:'',loading:'lazy',style:{objectPosition:meta?.position||'center'},onError:e=>{e.currentTarget.hidden=true}}));
 }
 function fan(ids){
  return h('span',{className:'ep-fan','aria-hidden':true},ids.slice(0,3).map((id,i)=>h('span',{key:i},thumb(id))));
 }
 async function read(client,owner){
  const rows=[],size=500;
  for(let n=0;;n+=size){
   const {data,error}=await client.from('v_card_full')
    .select('card_id,owner_id,scientific_name,common_name,serial_number,attributes,float_score,rarity_tier,frame_key,art_style_key')
    .eq('owner_id',owner).order('card_id').range(n,n+size-1);
   if(error||!Array.isArray(data))throw Error('collection');
   rows.push(...data);
   if(data.length<size)return rows;
  }
 }
 function Window({client,userId,en,mode,onPrepare,exit}){
  const t=(a,b)=>en?b:a;
  const [data,setData]=state(null),[failed,setFailed]=state(false),[reload,retry]=state(0);
  const [busy,saving]=state(false),[conflict,setConflict]=state(false),[notice,tell]=state('');
  const [shared]=state(()=>L.parse(location.hash)),[chosen,pick]=state([]),[goal,setGoal]=state(null);
  const themes=[[t('Sementes na floresta','Forest seeds'),'laboratorio',[1,56]],[t('Na beira do rio','Riverbank'),'pantanal',[7,39]],[t('Visita às flores','Flower visits'),'flores',[82,84]]];
  const [page,go]=state(shared?'import':'home'),[selected,choose]=state(-1),[draft,edit]=state(null);
  const [search,query]=state(''),[filter,select]=state('all'),[ask,confirm]=state(null),[hand,deal]=state([]);
  const [expanded,expand]=state(null),[nameOpen,nameEdit]=state(false);
  const dialog=ref(),body=ref(),locked=ref(false),heading=ref(),previous=ref(),message=ref();
  const labels={laboratorio:t('Acervo misto','Mixed collection'),pantanal:'Pantanal',cerrado:'Cerrado',flores:t('Flores e visitantes','Flowers and visitors')};
  const titleOf=m=>m==='eq'?'Equilíbrio':t('Super Trunfo','Super Trump');
  const readOnly=busy||conflict;
  const {content,stock}=data||{},decks=content?.decks||[],wishes=content?.wishes||[];
  const changed=!!draft&&JSON.stringify(decks[selected])!==JSON.stringify(draft);
  const eq=draft?.mode==='eq',isEditor=page==='edit',wishPage=page==='wish',catalogue=page==='catalogue';
  const info=draft&&stock?D.inspect(draft,stock):null;
  const api=(revision,doc)=>client.rpc('app_card_planner',{p_owner:userId,p_revision:revision,p_content:doc});
  layout(()=>{
   const el=dialog.current;
   el.showModal();
   if(shared)history.replaceState(history.state,'',location.pathname+location.search);
   return ()=>el.close();
  },[]);
  layout(()=>{
   if(ask){message.current?.focus();return}
   if(previous.current?.isConnected){previous.current.focus();previous.current=null;return}
   heading.current?.focus({preventScroll:true});
   if(body.current)body.current.scrollTop=0;
  },[page,ask,!!data]);
  effect(()=>{
   let live=true;
   Promise.all([api(0,null),read(client,userId),EmaeAcervo.inventory(client,userId)])
    .then(([r,rows,support])=>{
     if(r.error||!Number.isInteger(r.data?.revision)||!D.valid(r.data.content))throw Error('notebook');
     if(live)setData({...r.data,stock:D.inventory(rows,support,userId,EmaeAcervo.animal)});
    }).catch(()=>{if(live)setFailed(true)});
   return ()=>{live=false};
  },[reload,userId,client]);
  effect(()=>{
   if(!changed&&!busy)return;
   const warn=e=>{e.preventDefault();e.returnValue=''};
   window.addEventListener('beforeunload',warn);
   return ()=>window.removeEventListener('beforeunload',warn);
  },[changed,busy]);
  function move(next){
   tell('');query('');select('all');expand(null);go(next);nameEdit(false);deal([]);
   if(next!=='edit'){edit(null);choose(-1)}
  }
  function request(kind){
   if(locked.current)return;
   previous.current=document.activeElement;confirm(kind);
  }
  function leave(close=false){
   if(locked.current)return;
   if(ask){confirm(null);return}
   if(changed)return request(close?'exit':'back');
   if(close||page==='home'||page==='wish')exit();
   else move(catalogue?'wish':'home');
  }
  layout(()=>{
   const list=body.current?.querySelector('.ep-list');
   if(list){
    const limit=list.offsetTop-body.current.offsetTop-64;
    if(body.current.scrollTop>limit)body.current.scrollTop=Math.max(0,limit);
   }
  },[filter,search]);
  async function save(next,done){
   if(locked.current||conflict)return;
   locked.current=true;saving(true);tell('');
   try{
    const r=await api(data.revision,next);
    if(r.data?.conflict){setConflict(true);return}
    if(r.error||r.data?.revision!==data.revision+1)throw Error('save');
    setData({...data,content:next,revision:r.data.revision});
    done?.();
   }catch{tell(t('Não foi possível confirmar a alteração. Tente novamente.','Could not confirm your change. Try again.'))}
   finally{locked.current=false;saving(false)}
  }
  function wish(id){
   const on=wishes.includes(id);
   save({...content,wishes:on?wishes.filter(x=>x!==id):[...wishes,id]},()=>{
    tell(book.get(id).name+t(on?' saiu dos desejos.':' entrou nos desejos.',on?' removed from wishlist.':' added to wishlist.'));
   });
  }
  function start(m,index=-1){
   if(index<0&&decks.length>=24)return tell(t('Você já tem 24 decks. Remova um antes de criar outro.','You have 24 decks. Remove one to make room.'));
   const taken=new Set(decks.map(d=>D.norm(d.name)));
   let n=1;
   while(taken.has(D.norm(titleOf(m)+' '+n)))n++;
   setGoal(null);choose(index);edit(index>=0?decks[index]:{mode:m,name:titleOf(m)+' '+n,area:'laboratorio',cards:[]});
   move('edit');
  }
  function commit(){
   const name=draft.name.trim();
   if(!name||/[\x00-\x1f\x7f]/.test(name)||decks.some((d,i)=>i!==selected&&D.norm(d.name)===D.norm(name))){
    nameEdit(true);return tell(t('Use um nome diferente para identificar o deck.','Give this deck a unique name.'));
   }
   const list=decks.slice(),index=selected===-1?list.length:selected;
   list[index]=L.revise(decks[selected],{...draft,name});
   save({...content,decks:list},()=>{
    choose(index);edit(list[index]);nameEdit(false);tell(t('Deck salvo na sua conta.','Deck saved to your account.'));
   });
  }
  function decision(){
   const kind=ask;previous.current=null;confirm(null);
   if(kind==='delete')return save({...content,decks:decks.filter((_,i)=>i!==selected)},()=>move('home'));
   if(kind==='reload'){setData(null);setConflict(false);setFailed(false);move('home');retry(n=>n+1);return}
   if(kind==='exit')return exit();
   move('home');
  }
  function replace(cards){
   edit({...draft,cards});deal([]);tell('');
  }
  function change(id,delta){
   if(locked.current)return;
   const n=info.counts.get(id)||0;
   if(delta>0){
    if(info.n===info.max||n&&(!eq||book.get(id).kind==='fauna'))return;
    replace([...draft.cards,id]);
   }else{
    const index=draft.cards.lastIndexOf(id);
    if(index>=0)replace(draft.cards.filter((_,i)=>i!==index));
   }
  }
  const familiar=id=>eq||!isEditor?id:stock.specimens.get(id)?.id;
  function stats(v){
   const left=Math.max(0,v.min-v.n);
   return (v.n?t(v.n+' cartas',v.n+' cards'):t('Sem cartas','No cards'))+' · '+
    (v.outside.length?t('Revisar cenário','Check setting'):left?t('Faltam '+left+' para jogar',left+' more to play'):
     v.missing?t(v.missing+' fora da coleção',v.missing+' missing'):t('Pronto para jogar','Ready to play'));
  }
  function startingPoints(){
   return h('details',{className:'ep-fold'},
    h('summary',null,t('Desafios de montagem','Deck challenges')),
    h('p',null,t('Monte um deck válido de 16 a 20 cartas com a dupla indicada. Você pode usar o modo livre.','Build a legal deck of 16–20 cards around the pair. Free mode is available.')),
    themes.map(([name,area,cards],i)=>btn(name+' · '+labels[area],()=>{
     if(decks.length>=24)return start('eq');
     start('eq');edit(d=>({...d,area,cards}));setGoal(i);
    },{key:area,disabled:readOnly})));
  }
  function combinations(){
   const pairs=L.matches(draft);
   return h('details',{className:'ep-fold ep-links'},
    h('summary',null,t('Conexões ecológicas','Ecological connections')+(pairs.length?' · '+pairs.filter(p=>!p.missing).length+'/'+pairs.length:'')),
    !pairs.length&&h('p',null,t('Nenhuma dupla direta neste cenário por enquanto. Experimente incluir a Figueira.','No direct pairs in this setting yet. Try adding the fig tree.')),
    pairs.map(({a,b,source,missing})=>{
     const left=book.get(a),right=book.get(b);
     return h('section',{key:a+'/'+b},
      h('b',null,left.name+' + '+right.name),
      h('small',null,missing?(stock.copies.has(missing)?t('Na coleção','Owned'):t('Fora da coleção','Missing')):t('Dupla no deck','Pair in deck')),
      h('p',null,h('b',null,t('No jogo. ','In play. ')),left.effect),
      source&&h('p',null,h('b',null,t('Na natureza. ','In nature. ')),en?source.en:source.pt,' ',
       h('a',{href:source.url,target:'_blank',rel:'noopener noreferrer'},t('Fonte','Source'))),
      missing&&btn(t('Incluir ','Add ')+book.get(missing).name,()=>change(missing,1),{disabled:readOnly||info.n===info.max}));
    }));
  }
  function odds(){
   const f=n=>L.chance(info.n,n).toLocaleString(en?'en-US':'pt-BR',{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
   return info.n>=5&&h('div',{className:'ep-odds'},
    h('p',null,t('Nas 5 cartas iniciais, qual a chance de sair ao menos uma deste custo? Cada custo é calculado separadamente, antes de trocas.','Chance of at least one card at each cost, calculated separately for the first 5 before exchanges.')),
    h('p',null,info.curve.map((n,i)=>h('span',{key:i},t('Energia ','Energy ')+(i+1),h('b',null,f(n))))),
    h('p',null,t('Água e Refúgio na mão inicial, juntos ou em cartas diferentes','Water and Shelter in your opening hand, on one or more cards')+' · ',
     h('b',null,L.openingCoverage(draft.cards).toLocaleString(en?'en-US':'pt-BR',{style:'percent',maximumFractionDigits:1}))),
    !info.legal&&h('p',null,t('Estimativa para as cartas já escolhidas.','Estimate for the current selection.')));
  }
  function results(d){
   const [w,tie,l]=d.record||[0,0,0];
   return en?w+' wins · '+tie+' draws · '+l+' losses':w+' vitórias · '+tie+' empates · '+l+' derrotas';
  }
  function logGame(i,by){
   const next=decks.slice(),record=(draft.record||[0,0,0]).slice();
   record[i]+=by;
   if(record[i]<0||record[i]>99999999)return;
   next[selected]={...draft,record};
   save({...content,decks:next},()=>edit(next[selected]));
  }
  function versions(){
   const saved=decks[selected];
   const describe=items=>items.map(([id,n])=>{
    const s=stock.specimens.get(id);
    return (n>1?n+' × ':'')+(eq?book.get(id).name:s?s.common_name+' #'+s.serial_number:t('Exemplar indisponível','Unavailable copy'));
   }).join(', ');
   return h('details',{className:'ep-fold ep-manage',key:selected},
    h('summary',null,t('Versões, resultados e link','Versions, results and link')),
    h('p',null,t('Só o cenário, a modalidade e as cartas entram no link. Qualquer pessoa com o link pode ver e repassar a lista. No Super Trunfo, só as espécies são compartilhadas.','Anyone with the link can see and forward the game, setting and cards. Super Trump shares species only.')),
    h('div',{className:'ep-actions'},
     btn(t('Duplicar','Duplicate'),()=>{
      start(draft.mode);edit(d=>({...d,cards:draft.cards.slice(),area:draft.area}));
      tell(t('Cópia em edição. Salve para guardar.','Editing a copy. Save to keep it.'));
     },{disabled:readOnly||changed||decks.length>=24}),
     btn(t('Copiar link','Copy link'),async()=>{
      const code=L.encode(draft,stock);
      if(!code)return tell(t('Falta identificar uma espécie. Revise as cartas.','A species could not be identified. Check your cards.'));
      const url=new URL('baralho.html'+code,location.href).href;
      try{await navigator.clipboard.writeText(url);tell(t('Link copiado.','Copied.'))}
      catch{window.prompt(t('Copie este link','Copy this link'),url)}
     },{disabled:readOnly||!info.n})),
    changed&&h('small',null,t('Salve para duplicar, anotar resultados ou consultar versões anteriores.','Save before duplicating, recording scores or reviewing past versions.')),
    !changed&&h('section',null,
     h('b',null,t('Resultados desta versão','Results for this version')),
     h('p',null,t('Anotações privadas e manuais, sem efeito no ranking.','Private manual notes. No effect on rankings.')),
     (en?['Wins','Draws','Losses']:['Vitórias','Empates','Derrotas']).map((label,i)=>{
      const n=draft.record?.[i]||0;
      return h('div',{key:i,className:'ep-tally'},h('span',null,label),
       tool('remove',t('Diminuir ','Decrease ')+label,()=>logGame(i,-1),{disabled:readOnly||!n}),
       h('b',{'aria-live':'polite'},n),tool('add',t('Aumentar ','Increase ')+label,()=>logGame(i,1),{disabled:readOnly||!info.legal||n>=99999999}));
     })),
    h('p',null,t('Ao mudar a lista ou o cenário, ficam guardadas as 5 versões anteriores. A nova versão começa com os resultados zerados.','Changing the list or setting keeps the last 5 versions. The new version starts with an empty record.')),
    !changed&&saved?.versions?.map((v,i)=>{
     const {added,removed}=L.diff(saved,v);
     return h('section',{key:i},
      h('b',null,t('Há ','Back ')+(i+1)+t(i?' versões':' versão',i?' versions':' version')+' · '+labels[v.area]),
      h('small',null,results(v)),
      !!added.length&&h('p',null,t('Entra • ','Add • ')+describe(added)),
      !!removed.length&&h('p',null,t('Sai • ','Remove • ')+describe(removed)),
      btn(t('Restaurar em rascunho','Restore as draft'),()=>{
       replace(v.cards.slice());edit(d=>({...d,area:v.area}));query('');select('picked');
       tell(t('Confira as cartas antes de salvar.','Review the cards before saving.'));
      },{disabled:readOnly||L.same(saved,v)}));
    }));
  }
  function incoming(){
   const groups=L.resolve(shared,stock),eq=shared.mode==='eq';
   const missing=groups.reduce((n,g)=>n+Math.max(0,g.want-g.have),0);
   return h('div',{className:'ep-incoming'},
    h('h3',null,titleOf(shared.mode)+(eq?' · '+labels[shared.area]:'')),
    h('p',null,missing?missing+t(' fora da coleção',' missing'):t('Você tem todas as cartas.','You own all these cards.')),
    !eq&&h('p',null,t('Só as espécies vieram no link. Escolha os exemplares que quer usar.','The link contains species only. Select the copies you want to use.')),
    groups.map(({id,have,want,candidates})=>h('section',{key:id},
     h('b',null,book.get(id).name+(want>1?' × '+want:'')),
     h('small',null,t('Na coleção • ','Owned • ')+have),
     candidates.map(s=>h('label',{key:s.card_id},h('input',{type:'checkbox',checked:chosen.includes(s.card_id),
      disabled:!chosen.includes(s.card_id)&&candidates.filter(c=>chosen.includes(c.card_id)).length>=want,
      onChange:e=>pick(e.target.checked?[...chosen,s.card_id]:chosen.filter(x=>x!==s.card_id))}),
      '#'+s.serial_number+' · '+attributes(s))))),
    btn(t('Editar uma cópia','Edit a copy'),()=>{
     if(decks.length>=24)return start(shared.mode);
     start(shared.mode);edit(d=>({...d,cards:eq?shared.cards.slice():chosen.slice(),area:shared.area}));select('picked');
    },{disabled:!eq&&!chosen.length,className:'ep-main'}));
  }
  function home(){
   return h(React.Fragment,null,
    h('div',{className:'ep-hero'},h('div',null,
     h('h3',null,decks.length?t('Montar outro deck','Build a new deck'):t('Monte seu primeiro deck','Build your first deck')),
     h('p',null,t('Escolha a modalidade. Você pode salvar e continuar depois.','Choose a game. Save your deck and finish it later.'))),
     fan([2,7,20]),
     h('div',{className:'ep-actions'},(mode==='campo'?['eq','st']:['st','eq']).map(m=>
      btn(h(React.Fragment,null,icon('add'),titleOf(m)),()=>start(m),{key:m,className:'ep-create',disabled:readOnly})))),
    startingPoints(),
    decks.length>0&&h('h3',{className:'ep-sub'},t('Salvos','Saved')),
    decks.map((d,i)=>{
     const v=D.inspect(d,stock);
     const picks=d.cards.map(id=>d.mode==='eq'?id:stock.specimens.get(id)?.id);
     return btn(h(React.Fragment,null,fan(picks.length?picks:[null]),
      h('span',{className:'ep-text'},h('small',null,titleOf(d.mode)+(d.mode==='eq'?' · '+labels[d.area]:'')),h('b',null,d.name),
       h('small',null,stats(v))),icon('go')),()=>start(d.mode,i),{key:i,className:'ep-saved'});
    }),
    h('p',{className:'ep-private'},t('Seus decks e desejos são privados. Montar um deck mantém as cartas na coleção.','Your decks and wishlist are private. Planning a deck keeps cards in your collection.')));
  }
  function metrics(){
   const bars=(names,values)=>h('div',{className:'ep-bars'},names.map((label,i)=>h('div',{key:label},h('span',null,label),
    h('i',{'aria-hidden':true},h('i',{style:{width:100*values[i]/Math.max(1,...values)+'%'}})),h('b',null,values[i]))));
   return h('details',{className:'ep-analysis'},
    h('summary',null,t('Analisar deck','Deck analysis')),
    eq?h(React.Fragment,null,
     h('p',null,t('Pontos de base','Base points')),bars(en?['Water','Shelter','Connection','Web']:['Água','Refúgio','Conexão','Teia'],info.factors),
     h('p',null,t('Cartas por custo de Energia','Cards by Energy cost')),bars(['1','2','3'],info.curve),
     odds(),
     info.legal&&btn(t('Simular mão inicial','Draw a sample hand'),()=>deal(D.draw(draft.cards))),
     !!hand.length&&h('p',{'aria-live':'polite'},hand.map(id=>book.get(id).name).join(' · '))):
     h('div',null,draft.cards.map(id=>{
      const s=stock.specimens.get(id);
      return s&&h('p',{key:id},h('b',null,s.common_name+' #'+s.serial_number),h('small',null,attributes(s)));
     }),!info.n&&h('p',null,t('Escolha exemplares para comparar seus atributos.','Select cards to compare their attributes.'))));
  }
  function attributes(s){
   const labels=en?['Mass','Length','Lifespan']:['Massa','Comprimento','Vida'];
   return ['mass','length','lifespan'].map((key,i)=>{
    const a=s.attributes?.[key];
    return labels[i]+' '+(a?.value??'—')+' '+(a?.unit||'');
   }).concat('Float '+(EmaeAcervo.floatText(s.float_score,en)||'—')).join(' · ');
  }
  function entry(id){
   const code=familiar(id),c=book.get(code),s=isEditor&&!eq?stock.specimens.get(id):null;
   const n=info?.counts.get(id)||0,own=stock.copies.get(code)||0,missing=info?.needs.get(id)||0;
   const name=s?s.common_name+' #'+s.serial_number:c?.name||t('Exemplar indisponível','Unavailable card');
   const repeat=eq&&c?.kind!=='fauna',favorite=wishes.includes(code),open=expanded===id;
   const addDisabled=readOnly||info?.n===info?.max||!!(n&&!repeat);
   const toggle=()=>expand(open?null:id);
   const quantity=missing?t('Falta na coleção ×','Missing ×')+missing:
    own?t('Na coleção','Owned')+(own>1?' ×'+own:''):t('Fora da coleção','Not owned');
   const sub=s?'Float '+(EmaeAcervo.floatText(s.float_score,en)||'—'):
    (c?(isEditor?t('Energia ','Energy ')+c.energy+' · ':'')+quantity:t('Remova para substituir','Remove to replace'));
   return h('div',{key:id,className:'ep-item','data-chosen':!!n,'data-open':open,'data-id':id},
    h('div',{className:'ep-row'},
     btn(h(React.Fragment,null,thumb(code),h('span',{className:'ep-text'},h('b',null,name),h('small',{'data-lack':!!missing},sub))),
      toggle,{className:'ep-info','aria-expanded':open}),
     !!code&&tool('heart',t('Lista de desejos · ','Wishlist · ')+name,()=>wish(code),{'aria-pressed':favorite,disabled:readOnly}),
     isEditor&&h('div',{className:'ep-count'},
      n>0&&tool('remove',t('Retirar ','Remove ')+name,()=>change(id,-1),{disabled:readOnly}),
      n>0&&repeat&&h('b',null,n),
      (!n||repeat)&&tool('add',t('Adicionar ','Add ')+name,()=>change(id,1),{disabled:addDisabled}))),
    open&&h('div',{className:'ep-more'},
     c?.latin&&h('i',null,c.latin),
     s?h(React.Fragment,null,h('p',null,attributes(s)),
      h('p',null,[globalThis.WildLensCards?.modelName?.(s.frame_key||'legacy',en),EmaeAcervo.finishLabel(s.art_style_key,en)].filter(Boolean).join(' · '))):
      c&&h(React.Fragment,null,h('p',null,(en?['Water','Shelter','Connection','Web']:['Água','Refúgio','Conexão','Teia']).map((k,i)=>k+' '+c.points[i]).join(' · ')),
       h('p',{lang:'pt'},h('strong',null,c.ability+' · '),c.effect)),
     EmaeFaunaEQ[code]?.credit&&h('small',null,'© '+EmaeFaunaEQ[code].credit)));
  }
  function listing(){
   let ids=wishPage?wishes.slice():isEditor&&!eq?[...new Set([...stock.specimens.keys(),...draft.cards])]:
    Array.from(book.keys()).filter(id=>!isEditor||book.get(id).areas.includes(draft.area)||info.counts.has(id));
   const q=D.norm(search).replace(/(\d),(\d)/g,'$1.$2');
   function describe(id){
    const c=book.get(familiar(id)),s=isEditor&&!eq&&stock.specimens.get(id);
    return [s?.common_name,c?.name,c?.latin,c?.ability,c?.kind,s?.serial_number,s?.float_score,c?.effect].filter(x=>x!=null).join(' ');
   }
   ids=ids.filter(id=>{
    if(q&&!D.norm(describe(id)).includes(q))return false;
    if(filter==='mine')return stock.copies.has(familiar(id));
    if(filter==='lack')return isEditor?info.needs.has(id):!stock.copies.has(id);
    if(filter==='picked')return info.counts.has(id);
    if(filter==='wish')return wishes.includes(familiar(id));
    return true;
   });
   const name=id=>(isEditor&&!eq?stock.specimens.get(id)?.common_name:book.get(id)?.name)||'';
   if(!wishPage)ids.sort((a,b)=>name(a).localeCompare(name(b),'pt'));
   const filters=[['all',t('Todas','All')]];
   if(isEditor)filters.push(['picked',t('No deck','In deck')+' ('+info.n+')']);
   if(!isEditor||eq)filters.push(['mine',t('Na coleção','Owned')]);
   if(!isEditor||eq||info.missing||filter==='lack')filters.push(['lack',t('Faltam','Missing')+(isEditor?' ('+info.missing+')':'')]);
   if(!wishPage)filters.push(['wish',t('Desejos','Wishlist')]);
   return h(React.Fragment,null,
    h('div',{className:'ep-search'},
     h('label',null,icon('find'),h('input',{type:'search',value:search,'aria-label':t('Buscar cartas','Search cards'),placeholder:t('Buscar carta','Search cards'),onChange:e=>query(e.target.value)})),
     h('select',{'aria-label':t('Filtrar cartas','Filter cards'),value:filter,onChange:e=>{select(e.target.value);expand(null)}},
      filters.map(([key,label])=>h('option',{key,value:key},label)))),
    h('div',{className:'ep-list'},ids.map(entry)),
    !ids.length&&h('p',{className:'ep-blank'},q?t('Nenhuma carta encontrada.','No cards found.'):
     isEditor&&!eq&&!stock.specimens.size?t('Você ainda não tem exemplares. Experimente montar um deck de Equilíbrio.','No cards yet. You can still plan an Equilíbrio deck.'):
     filter==='lack'&&isEditor?t('Nenhuma carta do deck está faltando.','No cards are missing from your deck.'):
     t('Nenhuma carta neste filtro.','No cards match this filter.')));
  }
  function editor(){
   const suggestion=eq&&!info.n?D.suggestion(draft.area,stock):[];
   const areas=D.areas.filter(area=>draft.cards.every(id=>book.get(id)?.areas.includes(area)));
   return h(React.Fragment,null,
    h('div',{className:'ep-config'},
     h('div',{className:'ep-name'},
      h('input',{type:'text',placeholder:t('Nome do deck','Deck name'),'aria-label':t('Nome do deck','Deck name'),maxLength:44,value:draft.name,
       onFocus:e=>{if(selected<0&&!nameOpen)e.target.select();nameEdit(true)},onChange:e=>{edit({...draft,name:e.target.value});tell('')},disabled:readOnly}),
      selected>=0&&tool('trash',t('Excluir deck','Delete deck'),()=>request('delete'),{disabled:readOnly})),
     eq&&h('select',{value:draft.area,'aria-label':t('Cenário','Setting'),disabled:busy,
      onChange:e=>{edit({...draft,area:e.target.value});query('');select('all');tell('')}},
      D.areas.map(key=>h('option',{key,value:key,disabled:!areas.includes(key)},labels[key])))),
    h('p',{className:'ep-guidance'},eq?t('16 a 20 cartas. Uma por espécie. Apoios podem se repetir.','16–20 cards. One per species. Supports may repeat.'):
     t('Escolha cinco exemplares. Toque no nome para comparar os atributos.','Choose five cards. Tap a name to compare traits.')),
    !info.n&&eq&&h('div',{className:'ep-starters'},
     suggestion.length>0&&btn(t('Usar minhas cartas','Use my cards')+' ('+suggestion.length+')',()=>replace(suggestion),{disabled:busy}),
     btn(t('Experimentar um modelo','Try a preset'),()=>replace(D.preset(draft.area)),{disabled:busy}),
     draft.area==='laboratorio'&&btn(t('Usar Abrigos','Try Shelters'),()=>replace(EmaeDadosEQ.regionalDecks.laboratorio.Abrigos.slice()),{disabled:busy})),
    goal!==null&&h('p',{className:'ep-challenge',role:'status'},themes[goal][0]+' · '+themes[goal][2].map(id=>book.get(id).name).join(' + '),
     info.legal&&draft.area===themes[goal][1]&&themes[goal][2].every(id=>info.counts.has(id))?t(' · Desafio concluído!',' · Challenge complete!'):t(' · Complete o deck em ',' · Finish the deck in ')+labels[themes[goal][1]]),
    !!info.n&&metrics(),
    !!info.n&&eq&&combinations(),
    (selected>=0||!!info.n)&&versions(),
    listing());
  }
  function footer(){
   const canPlay=info.ready||(eq&&info.legal);
   const lacked=info.missing>0;
   return h('div',{className:'ep-footer'},
    h('div',{className:'ep-progress','aria-live':'polite'},
     h('b',null,info.n+' / '+info.max),
     h('span',null,info.outside.length?t('Revise a seleção','Review selection'):
      lacked?info.missing+t(' fora da coleção',' missing'):
      info.ready?t('Pronto para jogar','Ready to play'):
      t('Faltam ','Need ')+(info.min-info.n)+t(' para jogar',' to play'))),
    h('div',{className:'ep-actions'},
     btn(changed?t('Salvar','Save'):t('Salvo','Saved'),commit,{disabled:readOnly||!changed,className:changed?'ep-main':''}),
     canPlay&&btn(eq&&lacked?t('Preparar no modo livre','Prepare in free mode'):t('Preparar partida','Set up game'),
      ()=>onPrepare({mode:draft.mode,cards:draft.cards,area:draft.area,owned:info.ready}),{disabled:changed||readOnly,className:!changed?'ep-main':''})));
  }
  function desires(){
   return h(React.Fragment,null,
    h('div',{className:'ep-hero'},h('div',null,h('h3',null,wishes.length?t('Minha lista','My list'):t('De olho em uma carta?','Looking for a card?')),
     h('p',null,t('Marque o coração para acompanhar uma carta. Só você vê a lista.','Tap a heart to follow a card. Only you can see this list.'))),
     fan([18,14,1]),btn(t('Explorar cartas','Browse cards'),()=>move('catalogue'),{className:'ep-main'})),
    wishes.length>0&&listing());
  }
  function prompt(){
   return h('div',{className:'ep-prompt'},h('h3',{tabIndex:-1,ref:message},ask==='delete'?t('Excluir este deck?','Delete this deck?'):
    ask==='reload'?t('Carregar a versão salva?','Load saved version?'):t('Descartar as alterações?','Discard your changes?')),
    h('p',null,ask==='delete'?t('O deck, as versões e os resultados serão excluídos. As cartas e os desejos ficam na conta.','This deletes the deck, versions and results. Your cards and wishlist will stay.'):
      t('Alterações ainda não salvas serão perdidas.','Unsaved changes will be lost.')),
    h('div',{className:'ep-actions'},btn(t('Cancelar','Cancel'),()=>confirm(null)),btn(ask==='delete'?t('Excluir deck','Delete deck'):
     ask==='reload'?t('Recarregar','Reload'):t('Descartar','Discard'),decision,{className:'ep-main'})));
  }
  const loading=!data&&!failed;
  return h('dialog',{ref:dialog,className:'ep-window','aria-labelledby':'ep-label',onCancel:e=>{e.preventDefault();leave(true)}},
   h('div',{className:'ep-head'},(isEditor||catalogue||page==='import')&&!ask&&tool('back',t('Voltar','Back'),()=>leave(),{disabled:busy}),
    h('h2',{id:'ep-label',ref:heading,tabIndex:-1},page==='import'?t('Deck compartilhado','Shared deck'):isEditor?titleOf(draft.mode):catalogue?t('Explorar cartas','Browse cards'):t('Decks e desejos','Decks & wishlist')),
    !ask&&tool('close',t('Fechar','Close'),()=>leave(true),{disabled:busy})),
   data&&!ask&&!isEditor&&!catalogue&&page!=='import'&&h('div',{className:'ep-tabs'},
    btn(t('Meus decks','My decks'),()=>move('home'),{'aria-pressed':!wishPage}),
    btn(t('Desejos','Wishlist')+(wishes.length?' · '+wishes.length:''),()=>move('wish'),{'aria-pressed':wishPage})),
   h('div',{className:'ep-body',ref:body},
    ask?prompt():loading?h('p',{role:'status'},t('Consultando sua coleção…','Loading your collection…')):
    failed?h('div',{role:'alert'},h('p',null,t('Não foi possível abrir os seus decks.','Could not open your decks.')),
     btn(t('Tentar de novo','Try again'),()=>{setFailed(false);retry(n=>n+1)})):
    page==='import'?incoming():isEditor?editor():wishPage?desires():catalogue?listing():home()),
   !ask&&conflict&&h('div',{className:'ep-message',role:'alert'},t('Há uma versão mais recente. Suas alterações não foram salvas.','There is a newer version. Changes were not saved.'),
    btn(t('Recarregar','Reload'),()=>request('reload'))),
   !ask&&!conflict&&h('div',{className:'ep-message',role:'status'},busy?t('Salvando…','Saving…'):notice),
   isEditor&&!ask&&footer());
 }
 globalThis.EmaePlanner=function Planner(props){
  const [open,set]=state(()=>!!L.parse(location.hash)),back=ref();
  return h(React.Fragment,null,btn(h(React.Fragment,null,icon('cards'),props.en?'Decks & wishlist':'Decks e desejos'),()=>set(true),
   {ref:back,className:'ep-launch','aria-haspopup':'dialog'}),
   open&&h(Window,{...props,key:props.userId,exit:()=>{set(false);back.current?.focus({preventScroll:true})}}));
 };
})();
