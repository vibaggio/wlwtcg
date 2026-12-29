// Nenhuma chamada de jogo, leitura de gabarito local ou escrita persistente.
(()=>{
 'use strict';
 if(!window.React)return;
 const h=React.createElement;
 const id=v=>Number.isSafeInteger(v)&&v>0||typeof v==='string'&&v.trim().length>0;
 const text=v=>typeof v==='string'?v.trim():'';
 const unique=(options,key,value)=>{
  if(!id(value)||!Array.isArray(options))return null;
  const matches=options.filter(o=>o?.[key]===value);
  return matches.length===1?matches[0]:null;
 };
 const language=en=>(pt,eng)=>en?eng:pt;
 const mark=path=>h('svg',{'aria-hidden':true,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
  strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round'},h('path',{d:path}));
 const book='M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14';

 // Só após app_answer_quiz. Nenhum dado extra da abertura passa para a correção.
 function grade(question,answer,result){
  if(answer.optionId===null||result.question_id!=null&&result.question_id!==question.question_id)return null;
  const chosen=text(unique(question.options,'option_id',answer.optionId)?.option_text);
  const right=text(unique(question.options,'option_id',answer.correctId)?.option_text);
  if(!chosen||!right||(!answer.expired&&answer.correct!==(answer.optionId===answer.correctId)))return null;
  const linked=id(question.question_id)&&result.question_id===question.question_id;
  return {chosen,right,correct:answer.correct,expired:answer.expired,lateMatch:answer.expired&&answer.optionId===answer.correctId,
   explanation:linked?text(result.explanation):'',source:linked?text(result.source):''};
 }
 function Comparison({en,chosen,right,correct,lateMatch}){
  const t=language(en);
  return h('dl',{className:'qs-pair'},
   !correct&&!lateMatch&&h('div',null,h('dt',null,t('Sua escolha','Your choice')),
    h('dd',null,chosen||t('Sem resposta','No answer'))),
   h('div',{className:'qs-right'},h('dt',null,correct?t('Você acertou','You got it right'):t('Resposta correta','Correct answer')),
    h('dd',null,right)));
 }
 function Feedback({en,lesson}){
  const t=language(en),ref=React.useRef(null);
  React.useLayoutEffect(()=>{
   const box=ref.current,button=box.closest('.ea-round')?.lastElementChild;
   if(!button)return;
   if(button.getBoundingClientRect().bottom>innerHeight-80)
    box.scrollIntoView({block:'center',behavior:'instant'});
  },[]);
  return h('section',{ref,className:'qs-feedback'},
   lesson.expired&&h('strong',null,t('A resposta chegou fora do prazo e não pontuou.','The answer arrived after the deadline and did not score.')),
   h(Comparison,{...lesson,en}),
   lesson.explanation&&h('p',null,lesson.explanation),
   lesson.source&&h('small',null,t('Fonte','Source'),' · ',lesson.source),
   !lesson.explanation&&!lesson.expired&&!lesson.correct&&h('p',null,t(
    'Releia a pergunta. Que pista distingue as duas alternativas?',
    'Read the question again. Which clue sets the two choices apart?')));
 }

 // A chave fraca é a entrada da navegação do Alfa. Apenas os cinco totais,
 // a contagem de prazos, a espécie explícita se houver e a conta sobrevivem à consulta.
 const summaries=new WeakMap();
 // O recibo agregado de #214 não tem espécie. Nunca buscar por nome.
 function subject(receipt){
  return id(receipt.species_id)&&text(receipt.species)
   ?{species_id:receipt.species_id,species:text(receipt.species)}:null;
 }
 function useVisit(owner,navigate){
  const memo=window.EmaeMobile?.useNavigation?.()?.memo;
  const saved=memo&&summaries.get(memo);
  const clear=()=>{if(memo)summaries.delete(memo)};
  const current=saved&&saved.owner===owner?saved:null;
  React.useLayoutEffect(()=>{clear()},[memo,owner]);
  function rememberSummary(receipt,expired){
   const {correct_count,total_questions,reward_currency,reward_petals,education_points_gained}=receipt;
   const summary={correct_count,total_questions,reward_currency,reward_petals,education_points_gained};
   const item=subject(receipt);
   if(item)Object.assign(summary,item);
   summaries.set(memo,{owner,summary,expired});
   return item;
  }
  function study(receipt,expired){
   const item=rememberSummary(receipt,expired);
   navigate('especies',item?{catalog:{selected:item.species_id}}:undefined);
  }
  return {summary:current?.summary,expired:current?.expired,clear,
   study:owner&&memo&&typeof navigate==='function'?study:null,
   trails:owner&&memo&&typeof navigate==='function'?(receipt,expired)=>{
    rememberSummary(receipt,expired);
    navigate('trilhas');
   }:null};
 }
 function Study({en,study,receipt,expired}){
  const t=language(en),item=subject(receipt);
  return h('section',{className:'qs-study'},
   h('div',{className:'qs-title'},mark(book),h('h2',null,t('Para estudar','Keep learning'))),
   h('p',null,item?t('Confira a família e os biomas na ficha da espécie.','Check the family and biomes in the species entry.'):t('Compare a família e os biomas de duas espécies.',
     'Compare the families and biomes of two species.')),
   h('button',{type:'button',className:'ghost',onClick:()=>study(receipt,expired)},
    item?t('Consultar ','Look up ')+item.species:t('Abrir Enciclopédia','Open Encyclopedia'),mark('M4 12h16m-6-6 6 6-6 6')));
 }

 // Durante o duelo, guardar só os textos já revelados na própria sala e partida.
 // Nunca usar resposta enviada, relógio, placar ou queda de rede como autorização.
 function same(cache,r,owner){
  return !!cache&&cache.owner===owner&&cache.code===r.code&&cache.game===r.game;
 }
 function observe(previous,r,owner,target){
  if(!owner||!id(r.game)||r.code!==target||!['question','reveal','done'].includes(r.phase))return null;
  const cache=same(previous,r,owner)?previous:{owner,code:r.code,game:r.game,rounds:[]};
  if(r.phase==='done')return {...cache,done:true};
  if(cache.done)return null;
  if(r.phase!=='reveal')return cache;
  if(!Number.isInteger(r.round)||r.round<0||r.round>=5)return null;
  const right=text(unique(r.options,'id',r.correct)?.text),question=text(r.question);
  const chosen=text(unique(r.options,'id',r.choice)?.text);
  if(!right||!question||(r.choice!=null&&!chosen))return null;
  const rounds=cache.rounds.slice();
  rounds[r.round]={question,chosen,right,correct:r.choice===r.correct};
  return {...cache,rounds};
 }
 function ready(cache,r,owner){
  return r.phase==='done'&&cache?.done&&same(cache,r,owner)&&cache.rounds.some(Boolean)&&
   [r.mine,r.theirs].every(v=>Number.isInteger(v)&&v>=0&&v<=5);
 }
 function Review({en,rounds}){
  const t=language(en);
  return h('details',{className:'qs-review'},
   h('summary',null,mark(book),t('Rever o duelo','Review duel')),
   h('p',null,t('Tente lembrar a resposta antes de abrir cada rodada.',
    'Recall the answer before opening each round.')),
   rounds.filter(Boolean).length<5&&h('small',null,t('Só aparecem rodadas reveladas nesta tela.',
    'Only rounds revealed on this screen are available.')),
   rounds.map((row,n)=>h('details',{key:n},
    h('summary',null,h('small',null,t('Rodada ','Round '),n+1),row.question),
    h(Comparison,{...row,en}))));
 }
 window.EmaeQuizStudy={grade,Feedback,useVisit,Study,observe,ready,Review};
})();
