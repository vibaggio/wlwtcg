// Início autenticado. Estoque, calendário e pontuação pertencem aos componentes do jogo.
window.EmaeInicio=(()=>{
 'use strict';
 const {createElement:h,Fragment:F,useState,useEffect,useRef,memo}=React;
 const button=(cls,fn,label,extra={})=>h('button',{type:'button',className:cls,onClick:fn,...extra},label);
 const copy=en=>(pt,eng)=>en?eng:pt;
 function Invite({en,code,onNavigate,active}){
  const t=copy(en),[mode,set]=useState(null),[feedback,say]=useState(''),area=useRef();
  const prompts={
    group:[t('Meta coletiva','Community goal'),active?t('Vamos jogar Ema’ẽ juntos? Eu vou pelas Trilhas. Você topa o Quiz? Depois a gente vê quanto conseguiu somar no desafio coletivo!','Want to play Ema’ẽ together? I’ll take the Trails. Will you try the Quiz? Let’s see how much we can contribute together!'):t('Vamos escolher uma expedição no calendário do Ema’ẽ? Quero ver quantos pontos a gente consegue somar juntos!','Want to pick an expedition on the Ema’ẽ calendar? Let’s see how many points we can earn together!')],
    duel:[t('Duelo de quiz','Quiz duel'),t('Bora ver quem reconhece mais bichos em cinco perguntas no Ema’ẽ? Quem perder pede a revanche!','Who can recognize more animals in five questions on Ema’ẽ? The loser gets a rematch!')],
    clues:[t('Dia de Campo','Field Day'),t('Topa descobrir as pistas do próximo Dia de Campo no Ema’ẽ comigo? Você dá o primeiro palpite.','Want to solve the next Field Day clues with me on Ema’ẽ? You get the first guess.')],
    game:[t('Cartas','Cards'),t('Separe cinco cartas e venha jogar Super Trunfo no Ema’ẽ! Depois a gente compara qual foi a surpresa da partida.','Pick five cards and play Super Trunfo on Ema’ẽ! Let’s compare our most surprising cards afterwards.')]
  };
  const text=mode&&[prompts[mode][1],code&&t('Código da sala (15 min) · ','Room code (15 min) · ')+code,'https://wildlens.com.br/'].filter(Boolean).join('\n');
  async function send(share){
   const input=area.current;
   try{
    if(share)await navigator.share({text});
    else await navigator.clipboard.writeText(text);
    if(input===area.current&&!share)say(t('Convite copiado. É só colar na conversa.','Invite copied. Paste it into your chat.'));
   }catch(e){
    if(e.name==='AbortError'||!input||input!==area.current)return;
    input.focus();input.select();input.setSelectionRange(0,input.value.length);
    say(t('Selecione Copiar no seu aparelho.','Choose Copy on your device.'));
   }
  }
  function change(k){set(k);say('')}
  const title=code?t('Convidar para esta sala','Invite to this room'):t('Convidar amigos','Invite friends');
  return h(F,null,button('nh-invite',()=>change(code?'duel':'group'),title,{'aria-haspopup':'dialog'}),
   mode&&h(FieldProfileDialog,{title,en,close:()=>change(null)},h('div',{className:'nh-note'},
    !code&&h(F,null,h('p',null,t('Quem é a primeira pessoa que você chama quando vê um bicho diferente?','Who do you call first when you spot an unusual animal?')),
    h('div',{className:'nh-modes'},Object.keys(prompts).map(k=>button('',()=>change(k),prompts[k][0],{key:k,'aria-pressed':mode===k})))),
    h('textarea',{ref:area,key:mode,readOnly:true,value:text,rows:5,'aria-label':t('Texto do convite','Invitation')}),
    h('div',{className:'nh-modes'},button('',()=>send(false),t('Copiar convite','Copy invite')),navigator.share&&button('',()=>send(true),t('Compartilhar','Share'))),
    h('p',{role:'status'},feedback),
    !code&&mode==='duel'&&h(F,null,h('p',null,t('No Quiz, abra Duelo de quiz e crie uma sala para compartilhar o código. Só o quiz regular pontua na expedição coletiva.','In Quiz, choose Quiz duel and create a room to share its code. Only regular quizzes count toward the expedition.')),
     button('nh-go',()=>{change(null);onNavigate('quiz')},t('Ir ao Quiz','Go to Quiz'))))))
 }
 function Mission({en,summary,overview,banner,error,busy,range,open,onNavigate}){
  const t=copy(en),l=+en;
  const d=summary?.edition===overview?.code?summary:null;
  const active=d&&d.active===d.edition&&!d.ended;
  const closed=overview?.closed,goal=d?.goal??overview?.goal,total=d?.points??overview?.points;
  const scored=goal>0&&Number.isFinite(total),complete=scored&&total>=goal;
  const mine=d?.mine,minimum=d?.minimum??20,cap=d?.cap??80,day=d?.today||{};
  const header=active?t('Desafio coletivo','Community challenge'):closed?t('Expedição encerrada','Expedition ended'):t('Próxima expedição','Next expedition');
  const prompt=!active?null:complete&&d.eligible?t('A turma conseguiu! Você já pode exibir a paisagem no perfil.','We did it! You can display the landscape on your profile.'):
   complete&&mine<minimum?t('A turma chegou lá! Alcance a sua meta para liberar a paisagem.','The group reached the goal! Meet yours to unlock the landscape.'):
   mine>=cap?t('Você já somou o máximo para a turma. Quem vem jogar com você?','You’ve contributed the maximum. Who will join you?'):
   !day.trail?t('Vamos procurar uma espécie nova em Trilhas? Cada novo registro da região ajuda a turma.','Ready for Trails? Photograph a new regional species to help the group.'):
   !day.press?t('Gostou de uma foto da trilha? Publique uma espécie nova deste bioma na Revista.','Like a trail photo? Publish a new species from this biome in the magazine.'):
   (day.quiz||0)<3?t('Que tal um quiz? Acerte perguntas diferentes sobre este bioma e termine a rodada.','Try a quiz! Answer different questions about this biome and finish the round.'):
   (day.match||0)<3?t('Vamos jogar Super Trunfo? Vença uma rodada neste bioma e termine a partida.','How about Super Trunfo? Win a round in this biome and finish the match.'):
   t('Veja quanto você já somou e convide alguém para ajudar.','See your contribution and invite a friend to join.');
  return h('section',{className:'nh-goal','aria-label':t('Desafio coletivo','Community challenge')},
   button('cy-banner nh-cycle',open,banner?h(F,null,
    h('span',{className:'nh-kicker'},header,' · ',banner[2+l]),
    h('strong',{className:'nh-name'},banner[l]),
    h('span',{className:'nh-call'},error?t('Não foi possível atualizar. Confira o calendário.','Refresh failed. Check the calendar.'):prompt||range(overview)),
    scored&&h(F,null,h('span',{className:'nh-count'},h('b',null,total,' / ',goal,t(' pontos',' points')),
      Number.isFinite(mine)&&!d.upcoming&&h('span',null,active&&mine<minimum?t('Sua meta · ','Your goal · ')+mine+' / '+minimum:t('Sua parte · ','Your contribution · ')+(d.contribution??Math.min(mine,cap)))),
      h('progress',{max:goal,value:Math.min(goal,total),'aria-label':t('Pontos da comunidade','Community points')})),
    d&&window.EmaeGuardians&&h(EmaeGuardians.Clock,{clock:d.clock,received:d.received,start:overview.start,end:overview.end,en}),
    h('span',{className:'nh-cta'},active?(complete?t('Ver paisagem','See landscape'):t('Participar','Join')):closed?t('Ver resultado','See result'):t('Ver calendário','Calendar'))
   ):h(F,null,h('span',{className:'nh-kicker'},t('Desafio coletivo','Community challenge')),h('strong',{className:'nh-name'},t('Ciclos da Natureza','Nature Cycles')),
    h('span',{className:'nh-call'},busy?t('Consultando a agenda…','Loading schedule…'):t('Confira a agenda e veja como participar com seus amigos.','Check the schedule and see how to join with friends.')),
    h('span',{className:'nh-cta'},error?t('Tentar de novo','Try again'):t('Ver calendário','Calendar'))),{'aria-haspopup':'dialog',disabled:busy&&!banner}),
   h(Invite,{en,onNavigate,active}))
 }
 function Packs({en,onNavigate,stock,pending}){
  const t=copy(en),n=(stock?.daily||0)+(stock?.bonus||0);
  const pack=i=>h('span',{className:'nh-envelope',key:i},h('img',{src:'brand/packs/arara-fechado-v1.webp',alt:'',width:560,height:909}),h('span',null,"Ema'ẽ"));
  return h('section',{className:'nh-packs'},h('div',{className:'nh-intro'},
   h('span',{className:'nh-kicker'},t('Pacotes grátis','Free packs')),h('h2',null,t('Fauna do Brasil','Brazilian wildlife')),
   h('p',null,pending?t('Consultando seus pacotes…','Checking packs…'):!stock?t('Confira os pacotes disponíveis.','Check available packs.'):n===0?t('Novos pacotes à meia-noite de Brasília.','More packs at midnight in Brasília.'):n===1?t('Um pacote espera por você.','One pack is waiting for you.'):t('Você tem '+n+' pacotes para abrir.','You have '+n+' packs to open.')),
   button('nh-go',()=>onNavigate('pacotes'),n?t('Abrir pacote','Open pack'):t('Ver pacotes','See packs'))),
   h('div',{className:'nh-fan','aria-hidden':true},pack(0),n>1&&pack(1)))
 }
 function Recent({en,lang,onNavigate}){
  const [cards,set]=useState(null),[selected,select]=useState(null),[failed,fail]=useState(false);
  const t=copy(en),[attempt,retry]=useState(0);
  const empty=!failed&&cards?.length===0;
  useEffect(()=>{
   let active=true,ticket=0;
   async function refresh(){
    const id=++ticket;
    try{
     const {data,error}=await readCollectionCards().limit(3);
     if(!active||id!==ticket)return;
     if(error||!Array.isArray(data))throw Error();
     set(data.filter(c=>c.card_id&&c.attributes&&c.common_name).slice(0,3));fail(false)
    }catch{if(active&&id===ticket)fail(true)}
   }
   refresh();window.addEventListener('wl-packs-updated',refresh);
   return ()=>{active=false;window.removeEventListener('wl-packs-updated',refresh)}
  },[attempt]);
  return h('section',{className:'nh-recent'},h('div',{className:'nh-row'},h('h2',null,t('Últimas cartas','Latest cards')),
    empty?button('nh-link nh-empty-packs',()=>onNavigate('pacotes'),t('Ver pacotes','See packs')):
    button('nh-link',()=>onNavigate('colecao'),t('Ver coleção','View collection'))),
    failed?h('div',{className:'nh-row'},
     h('p',{role:'status'},t('Não foi possível carregar suas cartas.','Your cards couldn’t load.')),
     button('nh-link nh-retry',()=>{set(null);fail(false);retry(n=>n+1)},t('Tentar novamente','Try again'))):
    !cards?.length?h('p',{role:'status'},cards?t('Sua coleção está vazia. Abra um pacote para encontrar novas espécies.','Your collection is empty. Open a pack to discover new species.'):t('Buscando suas cartas…','Loading your cards…')):
    h('div',{className:'nh-cards'},cards.map(c=>button('nh-card',()=>select(c),h(CardFace,{c,lang}),{key:c.card_id,'aria-label':t('Ver carta de ','View card: ')+c.common_name,'aria-haspopup':'dialog'}))),
    h('div',{className:'nh-row'},button('nh-link nh-species',()=>onNavigate('especies'),t('Conhecer as espécies','Explore species')),
     button('nh-link nh-trails',()=>onNavigate('trilhas'),t('Jogar Trilhas','Play Trails'))),
    selected&&h(CardModal,{c:selected,lang,onNavigate,onClose:()=>select(null)}))
 }
 const Home=memo(function Home({lang,onNavigate,stock,pending}){
  const en=lang==='en';
  return h(F,null,h('div',{className:'nh-lead'},
   window.EmaeCycles&&h(EmaeCycles,{mode:'today',lang,home:Mission,onNavigate}),
   h(Packs,{en,onNavigate,stock,pending})),
   window.EmaeDates&&h(EmaeDates.Trigger,{place:'today'}),
   h(Recent,{en,lang,onNavigate}))
 });
 function Resume({lang,expedition,onNavigate}){
  if(!expedition?.active)return null;
  return button('nh-resume',()=>onNavigate('expedition'),lang==='en'?'Resume expedition':'Retomar expedição')
 }
 return {Home,Resume,Invite}
})();
