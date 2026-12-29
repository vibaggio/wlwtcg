window.EmaeCycleBoard=(()=>{
 'use strict';
 const h=React.createElement,{useState,useEffect,useRef}=React,P=EmaeCyclePrizes;
 function Board({data,lang,tab,pick,select,when}){
  const en=lang==='en',t=(a,b)=>en?b:a,k=data.edition,w=FieldRewards.current(),account=w?.account;
  const [b,set]=useState(null),[busy,lock]=useState(false),[error,fail]=useState(false),[rank,choose]=useState(1);
  const seq=useRef(0),updated=useRef(false);
  const events=EmaeCycles.events,prefix='cy-'+k+'-',label=n=>P.title(k,n,en);
  const btn=(txt,fn,props={})=>h('button',{type:'button',disabled:busy,onClick:fn,...props},txt);
  const note=(a,b)=>h('p',null,t(a,b));
  async function read(offset=0,visible=null){
   const i=++seq.current;lock(true);fail(false);
   let timer;
   try{
    const req=db.rpc('app_cycle_board',{p_player:account,p_code:k,p_offset:offset,p_visible:visible});
    const {data:r,error}=await Promise.race([req,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),12000)})]);
    if(i!==seq.current)return;
    if(error||!r||!r.restricted&&r.edition!==k)throw Error();
    set(r);
    if(!r.restricted&&!updated.current&&r.mine>=80&&(!w?.data?.owned?.[prefix+'seal']||r.final&&r.prize&&!w?.data?.owned?.[prefix+'t'+Math.min(4,r.prize)])){
     updated.current=true;FieldRewards.notify()
    }
   }catch{if(i===seq.current)fail(true)}
   finally{clearTimeout(timer);if(i===seq.current)lock(false)}
  }
  useEffect(()=>{if(!data.upcoming&&account)read();return ()=>{seq.current++}},[k,account,data.received]);
  const heading=h('header',{className:'cp-heading'},h('small',null,events[k][2+Number(en)]+' · '+when(data.started,false)),h('h3',null,events[k][+en]));
  const message=error?h('div',{role:'alert'},t('Falha ao atualizar. ','Update failed. '),btn(t('Tentar novamente','Retry'),()=>read())):
   busy?h('small',{role:'status'},t('Atualizando…','Updating…')):null;
  const back=h(P.Back,{cycle:k}),icon=id=>h(P.Icon,{item:prefix+id});
  function reward(id){
   const code=prefix+id,e=FieldRewards.entries[code],on=w?.wear?.[e.slot]===code,owned=!!w?.data?.owned?.[code];
   return h('div',{className:'cp-item',key:id},h('div',{className:'cp-gem'},icon(id)),
    h('div',null,h('small',null,({frame:t('Moldura de avatar','Avatar frame'),stamp:t('Selo','Stamp'),title:t('Título','Title')})[e.slot]),
     h('strong',null,e.name[+en]),owned&&btn(on?t('Retirar','Remove'):t('Equipar','Equip'),async()=>{
      if(!await w.call(on?'remove':'equip',code))fail(true)
     },{'aria-pressed':on,'data-cp-equip':code,disabled:busy||w.busy})))
  }
  function awards(){
   return h('section',{className:'cp-awards'},
    h('div',{className:'cp-choices'},...[1,2,3,4,5].map(n=>btn(n===5?'80 pts':n===4?'4–10':n+'º',()=>choose(n),{key:n,'aria-pressed':rank===n,'data-rank':n}))),
    h('article',{className:'cp-jewel','data-metal':rank},
     rank===1&&h('div',{className:'cp-back'},back),
     h('div',null,h('small',null,rank===5?t('Dedicação · 80 pontos','Dedication · 80 points'):rank===4?t('4º ao 10º · conforme vagas','4th to 10th · subject to slots'):rank+t('º lugar',' • Place')),
      h('h3',null,label(rank)),rank===1&&note(k==='aguas'?'Verso exclusivo • Tuiuiú dourado':'Verso exclusivo da edição',k==='aguas'?'Exclusive back • Golden jabiru':'Exclusive edition back'),
      rank===1&&b?.final&&b.prize===1&&note('Disponível em Meus versos.','Available in My backs.'))),
    h('div',{className:'cp-items'},reward(rank<=3?'f'+rank:rank===4?'pin':'seal'),reward('t'+rank)),
    rank===5?note('Ao alcançar 80 pontos, você recebe os dois itens, mesmo sem pódio ou meta coletiva.','Reach 80 points to get both items even without a podium or group goal.'):
    note('Prêmios permanentes para posições habilitadas, com pelo menos 80 pontos. A moldura contorna o avatar. O verso é opcional e a frente da carta permanece intacta.','Permanent rewards for unlocked places with at least 80 points. Frames surround your avatar. Backs are optional and card fronts stay intact.'))
  }
  function row(r,i,podium=false){
   return h('div',{key:i,className:'cp-player','data-me':r.me},
    h('strong',null,r.place+'º'),
    r.name&&window.FieldSprites?h(FieldSprites.Portrait,{akey:r.avatar||'av1',size:38,frame:podium?prefix+'f'+r.place:r.frame,stage:r.stage||1,still:w.still,lang}):
     h('span',{className:'cp-mask','aria-hidden':true},podium?icon('f'+r.place):'◇'),
    h('div',null,h('b',null,r.name||(!r.me?t('Participante','Participant'):t('Você','You')),r.name&&r.me?t(' · Você',' · You'):''),
     !!r.prize&&h('small',null,label(Math.min(4,r.prize)))),h('b',null,r.points+' pts'))
  }
  const history=()=>{
   const closed=data.calendar.filter(x=>x.closed&&events[x.code]).reverse();
   return h('section',{className:'cp-history'},h('h3',null,t('Galeria de campeões','Champions gallery')),
    !closed.length&&note('O primeiro resultado aparecerá após o encerramento do Pantanal.','The first results will appear after the Pantanal event ends.'),
    h('div',{className:'cp-archive'},closed.map(c=>btn(h(React.Fragment,null,h(EmaeCycles.Art,{id:c.code,phase:c.phase??0}),
     h('strong',null,events[c.code][+en]),h('small',null,when(c.end,false)+' · '+c.points+' / '+c.goal)),
     ()=>select(c.code),{key:c.code,'aria-pressed':c.code===k}))),
    !data.ended&&closed.length>0&&note('Escolha uma edição para ver o resultado.','Select an edition to view results.'),
    data.ended&&h('div',{className:'cp-results'},heading,
     b?.final&&!b.restricted&&Array.isArray(b.podium)&&(b.podium.length?b.podium.map((r,i)=>row(r,i,true)):note('Sem pódio nesta edição.','No podium this edition.')),
     btn(t('Classificação completa','Full standings'),()=>pick(1))))
  };
  function standings(){
   const gap=b.next?.gap;
   return h('section',{className:'cp-standings'},
    h('div',{className:'cp-score'},h('small',null,b.final?t('Resultado final','Final result'):t('Sua posição provisória','Your current position')),
     h('strong',null,(b.place?b.place+'º':'—')+'  ·  '+b.mine+' pts'),
     !b.final&&h('span',null,gap?t('Para empatar com o ','To tie with #')+b.next.place+t('º faltam ',' you need ')+gap+' pts':b.place?t('Você está na liderança.','You are in the lead.'):t('Marque seu primeiro ponto.','Score your first point.')),
     b.mine>=80?h('b',null,t('✓ Dedicação conquistada','✓ Dedication earned')):!b.ended&&h('span',null,(80-b.mine)+t(' pts até o selo de dedicação',' pts to the dedication seal'))),
    h('div',{className:'cy-row'},h('strong',null,t('Participantes','Participants')+' · '+b.total),btn(t('Atualizar','Refresh'),()=>read(b.offset))),
    h('div',{className:'cp-table'},b.rows.map((x,i)=>row(x,i))),
    b.total>20&&h('div',{className:'cy-row'},btn('←',()=>read(b.offset-20),{disabled:busy||!b.offset,'aria-label':t('Anterior','Previous')}),
     (b.offset+1)+'–'+Math.min(b.total,b.offset+20)+' / '+b.total,btn('→',()=>read(b.offset+20),{disabled:busy||b.offset+20>=b.total,'aria-label':t('Próxima','Next')})),
    b.canShare&&b.mine>0&&h('div',{className:'cp-private'},
     h('p',null,b.visible?t('Seu nome e avatar estão visíveis nesta edição. Seu perfil também mostra sua premiação final.','Your name and avatar are visible this edition. Your profile also displays your final award.'):
      t('Só sua posição e pontuação são públicas. Você pode exibir nome, avatar e eventual premiação no perfil nesta edição.','Only place and points are public. You can show your name, avatar and any final award on your profile this edition.')),
     btn(b.visible?t('Ocultar meu nome','Hide my name'):t('Exibir meu nome e avatar','Show my name and avatar'),()=>read(b.offset,!b.visible),{'aria-pressed':b.visible,'data-cp-share':''})))
  }
  const rules=h('aside',{className:'cp-rule'},
   b&&!b.restricted&&h('b',null,b.qualified+t(' com 20+ pontos • ',' with 20+ points • ')+b.slots+t(' posições premiadas',' prize places')),
   note('A cada 5, 10, 20 ou 50 participantes com pelo menos 20 pontos, são premiados os primeiros 1, 3, 5 ou 10, respectivamente. Com menos de 5, não há pódio.','With 5, 10, 20 or 50 players scoring 20+, the top 1, 3, 5 or 10 places earn awards. Below 5 there is no podium.'),
   note('Valem todos os pontos pessoais desde a abertura, mesmo após a meta coletiva. Os limites diários continuam. O mínimo para um prêmio de classificação é 80. Empates recebem a mesma posição e o mesmo prêmio.','All personal points from the start count, even after the community goal. Daily limits still apply. Ranked awards require 80 points. Ties share places and rewards.'),
   note('A apuração leva 24 h após o fim. A próxima atualização libera os prêmios.','Results are checked for 24 hours after closing. The next refresh releases awards.'));
  return h('div',{className:'cp-body'},message,
   tab!==3&&heading,
   window.EmaeAchievements&&b&&!busy&&!error&&!b.restricted&&!data.upcoming&&b.edition===k&&
    h(EmaeAchievements.Verdict,{en,final:b.final,prize:b.prize,ended:b.ended}),
   b?.ended&&!b.restricted&&b.final===false&&Number.isFinite(Date.parse(b.deadline))&&note('Em conferência até '+when(b.deadline,true)+' (Brasília).','Under review until '+when(b.deadline,true)+' (Brasília).'),
   tab===3?history():data.upcoming?note('A classificação e as artes serão reveladas na abertura.','Standings and artwork will be revealed at launch.'):
   b?.restricted?note('Classificação indisponível para esta conta.','Standings unavailable for this account.'):
   tab===2?awards():b?standings():null,
   tab!==3&&!data.upcoming&&!b?.restricted&&rules,
   !data.upcoming&&data.ended&&data.active&&btn(t('Voltar à edição atual','Back to active edition'),()=>{pick(0);select(data.active)}))
 }
 function Honours({items,lang}){
  return h('div',{className:'cp-honours'},items.map(({edition,place})=>h('div',{key:edition},
   h(P.Icon,{item:'cy-'+edition+'-'+(place>3?'pin':'f'+place)}),h('b',null,place+'º · '+P.title(edition,Math.min(4,place),lang==='en')))))
 }
 Board.Honours=Honours;
 return Board
})();
