// Resumo da conta. Usa a mesma lista e os mesmos diálogos da tela original.
window.EmaeAchievements=(()=>{
 'use strict';
 const h=React.createElement;
 const text=en=>(pt,eng)=>en?eng:pt;
 const number=n=>Number.isFinite(n)&&n>=0;
 const measured=c=>!c.hidden&&number(c.progress)&&number(c.target_value)&&c.target_value>0&&c.known!==false;
 function Summary({en,ready,next,done,go,disabled}){
  const t=text(en),goal=next.find(c=>measured(c)&&c.progress<c.target_value);
  const title=goal&&(goal.slot?goal.title:FieldStudio.awardTitle(goal.title,en));
  const unit=goal?.condition_type==='species_percent'?'%':'';
  const action=(group,label)=>h('button',{type:'button',disabled,onClick:e=>go(group,e.currentTarget),
   className:'ac-'+group},label);
  return h('section',{className:'ac-summary','aria-label':t('Resumo das conquistas','Achievement summary')},
   h('div',{className:'ac-goal'},
    h('div',{className:'ac-mark','aria-hidden':true},goal?.is_insignia&&goal.insignia_icon?
     h(InsigniaEmblem,{icon:goal.insignia_icon,tier:goal.insignia_tier,unlocked:false,size:52}):
     h(CleanNavIcon,{name:'conquistas'})),
    h('div',null,h('small',null,t('Metas permanentes','Permanent goals')),
     h('h2',null,title||(!next.length?t('Metas concluídas','Goals complete'):t('Consulte suas metas','Check your goals'))),
     goal?h('div',{className:'ac-measure'},h('progress',{'aria-label':title,max:goal.target_value,value:goal.progress}),
      h('b',null,goal.progress+unit+' / '+goal.target_value+unit)):
      next.length>0&&h('p',null,t('Sem próxima meta com progresso confirmado.','No next goal with confirmed progress.'))),
    goal?.description&&h('p',null,goal.description)),
   h('div',{className:'ac-actions'},
    ready.length? action('ready',t('Ver pendentes','View unclaimed')+' · '+ready.length):
     h('span',null,t('Sem resgates pendentes','Nothing to claim')),
    next.length>0&&action('next',goal?t('Ver meta','View goal'):t('Em progresso','In progress')),
    done.length>0&&action('done',t('Concluídas','Completed')+' · '+done.length)));
 }
 function period(start,end,en){
  const a=Date.parse(start),b=Date.parse(end);
  if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)return text(en)('Período indisponível','Dates unavailable');
  const fmt=new Intl.DateTimeFormat(en?'en-GB':'pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'});
  return fmt.format(a)+' – '+fmt.format(b-1);
 }
 function Cycle({en,banner,overview:row,season,active,phase,error,busy,open,Art,clock,received}){
  const t=text(en),ok=!error&&banner,live=ok&&active===row.code;
  const phaseLabel=live?t('Em andamento','Active'):row?.closed===true?t('Encerrado','Closed'):
   row?.closed===false?t('Agendado','Scheduled'):t('Situação indisponível','Status unavailable');
  const title=t('Ciclos da Natureza','Nature Cycles');
  return h('button',{type:'button',className:'cy-banner ac-cycle','aria-busy':busy,onClick:open,'aria-haspopup':'dialog'},
   ok&&h(Art,{id:row.code,phase:row.phase??(live?phase:0)}),
   h('span',null,h('small',null,title,ok&&' · '+season),
    h('b',null,ok?banner[+en]:busy?t('Atualizando…','Updating…'):t('Dados indisponíveis','Data unavailable')),
    ok&&h('span',null,phaseLabel+' · '+period(row.start,row.end,en)),
    live&&number(row.goal)&&row.goal>0&&number(row.points)&&h('small',null,t('Meta coletiva','Community goal')+' · '+row.points+' / '+row.goal),
    ok&&window.EmaeGuardians&&[clock,row.start,row.end].every(x=>Number.isFinite(Date.parse(x)))&&
     h(EmaeGuardians.Clock,{clock,received,start:row.start,end:row.end,en})),
   h('span',null,t('Ver ciclos','View cycles')+' →'));
 }
 function Dates({en,title,status,start,end,active,open,busy,error,incomplete,score}){
  const t=text(en);
  return h('button',{type:'button',className:'dt-link ac-date','aria-haspopup':'dialog',onClick:open},
   h('span',null,h('small',null,t('Dias de campo','Field Days'),active>1&&' · '+active+t(' em andamento',' active')),
    h('b',null,title||t('Calendário e selos','Calendar and stamps')),
    h('span',null,title?(status||t('Situação indisponível','Status unavailable'))+' · '+period(start,end,en):
     busy?t('Atualizando…','Updating…'):error?t('Dados indisponíveis','Data unavailable'):t('Sem período informado','No dates provided')),
    incomplete&&h('small',null,t('Há datas indisponíveis','Some dates unavailable')),
    number(score)&&h('small',null,t('Selo guardado','Stamp earned')+' · '+score+t(' / 3 pistas',' / 3 clues'))),
   h('span',null,t('Ver datas','View dates')+' →'));
 }
 function Events({lang}){
  const en=lang==='en',t=text(en),calendar=window.EmaeCalendar?.useCalendar();
  const unavailable=title=>h('p',null,title+t(' indisponível',' unavailable'));
  return h('section',{className:'ac-events','aria-label':t('Eventos e ciclos da natureza','Events and nature cycles')},
   h('div',{className:'ac-heading'},h('div',null,h('h2',null,t('Eventos','Events')),h('small',null,t('Horário de Brasília','Brasília time'))),
    calendar?h('button',{type:'button',className:'ac-calendar',onClick:calendar.open,'aria-haspopup':'dialog'},
     h(EmaeCalendar.Icon,{}),t('Calendário','Calendar')):unavailable(t('Calendário','Calendar'))),
   window.EmaeCycles?h(EmaeCycles,{lang,mode:'hub',renderHub:Cycle}):unavailable(t('Ciclos da Natureza','Nature Cycles')),
   window.EmaeDates?h(EmaeDates.Trigger,{place:'hub',renderHub:Dates}):unavailable(t('Dias de campo','Field Days')),
   window.EmaeGuardians?h(EmaeGuardians.Entry,{lang,place:'hub'}):unavailable(t('Guardiões','Guardians')));
 }
 function Verdict({en,final,prize,ended}){
  const t=text(en);
  if(ended===true&&final===false)return h('strong',{className:'ac-verdict'},t('Resultado em apuração','Results under review'));
  if(final!==true||ended!==true)return null;
  return h('strong',{className:'ac-verdict'},Number.isInteger(prize)&&prize>0?
   t('Premiação final confirmada','Final award confirmed'):t('Resultado final','Final result'));
 }
 return Object.freeze({Summary,Events,Verdict,measured});
})();
