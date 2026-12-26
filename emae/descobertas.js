// Descobertas · all progress, eligibility and puzzle results come from the account.
window.EmaeDiscoveries=(()=>{
 'use strict';
 const h=React.createElement,{useState,useEffect,useLayoutEffect,useRef}=React;
 const tracks={
  natural:['Naturalista','Naturalist','Jardim de nativas','Native garden','Espécies descobertas','Species discovered','Famílias diferentes','Different families',
   'Encontre novas espécies na Coleção. Cartas repetidas não somam. A descoberta continua valendo se você devolver a carta.',
   'Discover new species in Collection. Copies count once. Returning a card does not erase the discovery.'],
  photo:['Fotógrafo','Photographer','Galeria fotográfica','Photo gallery','Espécies fotografadas','Species photographed','Biomas com foto','Biomes photographed',
   'Fotografe em saídas livres de Trilhas. Uma publicação antiga também comprova a espécie, mas só a foto com trilha registrada conta para o bioma.',
   'Take photos on free outings in Trilhas. Past publications also prove a species, but the biome needs a recorded trail.'],
  research:['Pesquisador','Researcher','Biblioteca de campo','Field library','Perguntas distintas acertadas','Different questions answered correctly','Espécies nas respostas','Species covered',
   'Conclua sessões regulares do Quiz. Vale um acerto por pergunta. Treinos e o Quiz de campo ficam fora desta meta.',
   'Finish regular Quiz sessions. Each question counts once. Practice and Field Quiz answers do not count here.'],
  strategy:['Estrategista','Strategist','Catavento de cobre','Copper weather vane','Vitórias no Super Trunfo','Top Trumps wins','Rodadas vencidas em cada atributo','Rounds won per attribute',
   'Vença partidas contra a Natureza ou no ranking. A segunda meta usa o menor dos três totais de rodadas vencidas.',
   'Win against Nature or in ranked matches. The second goal uses the lowest of your three winning round counts.'],
  eco:['Ecólogo','Ecologist','Diorama de ecossistema','Ecosystem diorama','Desafios do Equilíbrio','Equilíbrio challenges','Ambientes diferentes','Different habitats',
   'Encontre duas cartas que usam o mesmo ambiente da espécie em destaque. Cada desafio conta uma vez. A partida local é independente.',
   'Find two cards that share the focal species’ habitat. Each puzzle counts once. Local matches are separate.'],
  curator:['Curador','Curator','Armário de coleções','Collection cabinet','Espaços preenchidos','Album slots filled','Álbuns com 5 ou mais espécies','Albums with 5+ species',
   'Cole cartas nos álbuns de biomas. A mesma espécie pode preencher álbuns diferentes. Trocar uma cópia no mesmo espaço não soma.',
   'Paste cards into biome albums. A species can fill slots in different albums. Replacing a copy in the same slot adds nothing.'],
  explore:['Explorador','Explorer','Mapa de viagens','Travel map','Pares de espécie e trilha','Species and trail pairs','Trilhas com 5 ou mais espécies','Trails with 5+ species',
   'Em saídas livres, fotografe espécies diferentes em cada trilha. A mesma espécie em duas trilhas vale dois registros.',
   'Photograph different species on each free outing. The same species on two trails earns two records.'],
  press:['Comunicador','Communicator','Edições encadernadas','Bound issues','Espécies na Revista','Published species','Famílias publicadas','Published families',
   'Publique fotos de saídas livres na Revista. Publicar a mesma espécie em outra semana não aumenta a contagem.',
   'Publish photos from free outings in Revista. Publishing the same species another week does not increase the count.']
 };
 const steps=[['Início','Start'],['Aprendiz','Apprentice'],['Praticante','Practitioner'],['Especialista','Specialist'],['Referência','Authority'],['Mestre','Master']];
 const routes={river:'Margens do rio',forest:'Mata ciliar',canopy:'Copas da floresta',atlantic:'Trilha da serra',savanna:'Vereda dos buritis',scrub:'Sertão pedregoso',grassland:'Campos do sul'};
 const plain=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const count=m=>Number(!!(m&1))+Number(!!(m&2))+Number(!!(m&4));
 function Art({id,n}){
  const ref=useRef();
  useLayoutEffect(()=>{window.EmaeDiscoveryArt?.(ref.current,id,n)},[id,n]);
  return h('canvas',{className:'dc-art',width:124,height:82,ref,'aria-hidden':true})
 }
 function Plate({p,t,en}){
  const [bad,fail]=useState(false);
  const card=typeof EmaeDadosEQ==='undefined'?null:EmaeDadosEQ.cards.find(c=>c.latin===p.latin?.replace(/^Anas (platalea|versicolor)$/,'Spatula $1'));
  const meta=card&&typeof EmaeFaunaEQ!=='undefined'?EmaeFaunaEQ[card.id]:null;
  const photo=!bad&&p.image&&meta?.credit;
  return h('article',{className:'dc-plate'},
   h('div',{className:'dc-spread'},h('small',null,t('PRANCHA DE CAMPO','FIELD PLATE')),h('b',null,'✦ ',String(card?.id||'').padStart(3,'0'))),
   h('figure',null,photo?h('img',{src:'equilibrio/fauna/'+card.id+'.webp',alt:p.name,onError:()=>fail(true)}):h(Art,{id:bad?'field':p.slug,n:5}),
    h('figcaption',null,photo?t('Foto do acervo · © ','Archive photo · © ')+meta.credit:t('Ilustração de campo · Ema’ẽ','Field illustration · Ema’ẽ'))),
   h('div',{className:'dc-ficha'},h('h3',null,p.name),h('i',null,card?.latin||p.latin),h('b',null,p.family),
    h('p',null,p.biomes?.join(' · ')),h('p',null,window.EmaeAmbientes?.names(p.latin,en)),
    h('small',null,t('✓ Carta  ·  ✓ Fotografia  ·  ✓ Quiz','✓ Card  ·  ✓ Photograph  ·  ✓ Quiz'))))
 }
 function Entry({lang,username,mode='account',renderEntry}){
  const en=lang==='en',l=en?1:0,t=(a,b)=>en?b:a,visitor=mode==='public',compact=mode==='game'||mode==='awards';
  const [data,set]=useState(null),[open,show]=useState(false),[busy,wait]=useState(false),[error,fail]=useState(false),[status,say]=useState('');
  const [tab,select]=useState('paths'),[selected,pick]=useState(''),[preview,view]=useState(0),[focus,inspect]=useState(null);
  const [query,search]=useState(''),[filter,group]=useState('all'),[task,ask]=useState(null),[answers,choose]=useState([]);
  const serial=useRef(0),panel=useRef(),guard=useRef(false);
  const paths=data?.paths||{},pages=data?.pages||[],p=pages.find(x=>x.slug===focus),path=tracks[selected],level=paths[selected];
  const pinned=pages.find(x=>x.slug===data?.plate),active=tracks[data?.featured],finished=pages.filter(x=>x.marks===7).length;
  function go(next,slug=null,key=''){
   if(tab!==next){group('all');search('')}
   select(next);pick(key);inspect(slug);view(0);ask(null);choose([]);say('');fail(false)
  }
  useLayoutEffect(()=>{if(open&&panel.current){panel.current.closest('dialog').scrollTop=0;panel.current.focus({preventScroll:true})}},[open,tab,selected,focus,task]);
  async function run(action='view',item=null,values=null){
   if(guard.current)return;
   guard.current=true;const seq=++serial.current;
   wait(true);fail(false);say('');
   try{
    const args=visitor?{p_username:username}:action==='view'?{}:{p_action:action,p_item:item,...(values?{p_answers:values}:{})};
    const {data:result,error:err}=await db.rpc('app_field_discoveries',args);
    if(seq!==serial.current)return;
    if(err||!result)throw Error();
    if(result.wait){
     panel.current?.closest('dialog')?.scrollTo(0,0);
     choose([]);say((result.passed===false?t('Ainda não. Confira as fichas. ','Not quite. Check the cards. '):'')+t('Tente de novo em ','Try again in ')+result.wait+' s.');return
    }
    if(result.task){ask({...result.task,kind:action});choose([]);return}
    if(!visitor&&!result.paths)throw Error();
    set(result);
    if(values){
     ask(null);choose([]);
     say(action==='eco'?t('Desafio concluído! O diorama ganhou mais um registro.','Puzzle solved! One more record for the diorama.'):
      result.pages.some(r=>r.slug===item&&r.marks===7)?t('Terceiro encontro! Prancha completa.','Third encounter! Plate complete.'):t('Acertou! Encontro registrado.','Correct! Encounter recorded.'))
    }else if(action!=='view'){panel.current?.closest('dialog')?.scrollTo(0,0);say(item?t('Destaque salvo no perfil público.','Saved to your public profile.'):t('Destaque retirado do perfil.','Removed from your profile.'))}
   }catch{if(seq===serial.current)fail(true)}
   finally{if(seq===serial.current){guard.current=false;wait(false)}}
  }
  useEffect(()=>{
   set(null);if(!compact&&(!visitor||username))run();
   return ()=>{serial.current++;guard.current=false}
  },[username,mode]);
  function button(label,fn,cls='',props={}){
   return h('button',{type:'button',className:cls,onClick:fn,disabled:busy,...props},label)
  }
  function launch(next){
   go(next);group('all');search('');show(true);if(!visitor)run()
  }
  const statusLine=error?h('div',{role:'alert',className:'dc-msg'},t('Não foi possível sincronizar.','Could not sync.'),' ',
    button(t('Recarregar descobertas','Reload discoveries'),()=>run())):h('div',{role:'status',className:'dc-msg'},busy?t('Atualizando…','Updating…'):status);
  function pin(what,id){
   const on=(what==='plate'?data.plate:data.featured)===id;
   return button(on?t('Retirar do perfil público','Remove from public profile'):t('Destacar no perfil público','Show on public profile'),
    ()=>run(what,on?'':id),on?'dc-outline':'dc-primary',{'aria-pressed':on})
  }
  function goal(name,value,target){
   return h('div',{className:'dc-goal'},h('div',{className:'dc-spread'},h('span',null,name),h('strong',null,value,' / ',target)),
    h('progress',{value:Math.min(target,value),max:target,'aria-label':name}))
  }
  function detail(){
   const k=preview||Math.min(5,level.stage+1),earned=level.stage>=k;
   return h('div',{className:'dc-flow'},button(t('‹ Todas as especializações','‹ All specializations'),()=>go('paths'),'dc-back'),
    h('div',{className:'dc-highlight'},h(Art,{id:selected,n:preview||level.stage}),h('div',null,
     h('small',null,(preview?t('PRÉVIA','PREVIEW'):t('NÍVEL','LEVEL'))+' '+(preview||level.stage)+' / 5'),
     h('h3',null,path[l]),h('strong',null,path[2+l]),h('p',null,steps[preview||level.stage][l]))),
    h('p',null,path[8+l]),
    selected==='strategy'&&h('b',null,[t('Massa','Mass'),t('Comprimento','Length'),t('Longevidade','Lifespan')].map((s,i)=>s+' · '+data.rounds[i]).join('   /   ')),
    h('b',null,t('Veja cada etapa','Preview each stage')),
    h('div',{className:'dc-levels'},[1,2,3,4,5].map(i=>button((level.stage>=i?'✓ ':'')+i,()=>view(preview===i?0:i),'',{key:i,'aria-pressed':preview===i,'aria-label':steps[i][l]+' '+i}))),
    h('strong',null,(preview?t('Prévia','Preview'):earned?t('Concluído','Completed'):t('Próxima etapa','Next stage'))+' · '+steps[k][l]),
    goal(path[4+l],level.value,level.goals[k-1]),goal(path[6+l],level.second,level.extra[k-1]),
    selected==='eco'&&button(t('Abrir desafios do Equilíbrio','Open Equilíbrio challenges'),()=>go('eco'),'dc-primary'),
    preview?button(t('Voltar à etapa atual','Return to current stage'),()=>view(0)):level.stage?pin('feature',selected):
     h('p',null,t('Alcance o nível 1 para destacar no perfil.','Reach level 1 to feature on your profile.')))
  }
  function gallery(){
   return h('div',{className:'dc-flow'},
    h('p',null,t('As oito especializações avançam juntas. Escolha uma para ver as duas metas de cada nível.','All eight tracks progress together. Select one to see the two goals for each level.')),
    h('div',{className:'dc-gallery'},Object.entries(tracks).map(([id,row])=>{
     const a=paths[id],i=Math.min(4,a.stage),pct=a.stage===5?1:Math.min(1,a.value/a.goals[i],a.second/a.extra[i]);
     return button(h(React.Fragment,null,h(Art,{id,n:a.stage}),h('span',null,h('b',null,row[l]),h('small',null,(data.featured===id?'★ ':'')+steps[a.stage][l]+' · '+a.stage+'/5'),
       h('progress',{max:1,value:pct,'aria-label':row[l]}))),()=>go('paths',null,id),'dc-tile',{key:id,'data-track':id})
    })))
  }
  function puzzle(){
   const eco=task.kind==='eco',ready=!!answers[0]&&!!answers[1];
   function option(code,label,i){
    const on=eco?answers.includes(code):answers[i]===code;
    return button(label,()=>{
     let a=[...answers];
     if(eco)a=on?a.filter(x=>x!==code):[...a,code];else a[i]=code;
     choose(a);say('')
    },'',{key:code,'aria-pressed':on,disabled:busy||eco&&!on&&ready})
   }
   return h('div',{className:'dc-flow'},button('‹ '+p.name,()=>{ask(null);say('')},'dc-back'),
    h('h3',null,eco?habitat(task.habitat):t('Quiz de campo','Field Quiz')),
    h('p',null,eco?t('Quais duas espécies, além de ','Which two species, in addition to ')+p.name+t(', usam este ambiente segundo as fichas do Equilíbrio?',', use this habitat according to the Equilíbrio cards?'):
     t('Qual é o nome científico de ','What is the scientific name of ')+p.name+'?'),
    h('div',{className:'dc-options'},task.choices.map(x=>eco?option(x[0],x[1]):option(x,h('i',null,x),0))),
    !eco&&h('b',null,t('A qual família pertence?','Which family does it belong to?')),
    !eco&&h('div',{className:'dc-options'},task.families.map(x=>option(x,x,1))),
    button(t('Conferir resposta','Check answer'),()=>run(task.kind,p.slug,answers),'dc-primary',{disabled:busy||!ready}))
  }
  function habitat(key){
   const card=typeof EmaeDadosEQ!=='undefined'&&EmaeDadosEQ.cards.find(c=>c.latin&&window.EmaeAmbientes?.get(c.latin).includes(key));
   if(!card)return key;
   return EmaeAmbientes.names(card.latin,en).split(' · ')[EmaeAmbientes.get(card.latin).indexOf(key)]
  }
  const labels=[t('Carta','Card'),t('Fotografia','Photograph'),t('Quiz','Quiz')];
  function stamps(m){
   return h('div',{className:'dc-stamps'},labels.map((s,i)=>h('span',{key:s,'data-ok':!!(m&(1<<i))},(m&(1<<i)?'✓ ':'○ ')+s)))
  }
  function single(){
   const eco=tab==='eco';
   return h('div',{className:'dc-flow'},button(eco?t('‹ Desafios','‹ Challenges'):t('‹ Encontros','‹ Encounters'),()=>{inspect(null);say('')},'dc-back'),
    eco?h(React.Fragment,null,h('div',{className:'dc-highlight'},h(Art,{id:'eco',n:paths.eco.stage}),h('div',null,
     h('small',null,t('EQUILÍBRIO','EQUILÍBRIO')),h('h3',null,p.name),h('i',null,p.latin),h('p',null,habitat(p.habitat)))),
     p.solved?h('strong',null,t('✓ Desafio concluído','✓ Challenge complete')):p.marks&1?
      button(t('Começar desafio','Start challenge'),()=>run('eco',p.slug),'dc-primary'):
      h('p',null,t('Descubra a carta na Coleção para abrir este desafio.','Discover this card in Collection to open its challenge.')),
     h('p',null,t('As fichas indicam ambientes usados pela espécie. Isso não garante que os animais se encontrem na mesma região.','The cards describe habitat use. Species may live in different regions.'))
    ):p.marks===7?h(React.Fragment,null,h(Plate,{p,t,en,key:p.slug}),pin('plate',p.slug)):
    h(React.Fragment,null,h('h3',null,p.name),p.latin&&h('i',null,p.latin),stamps(p.marks),
     !(p.marks&1)&&h('p',null,t('Carta · Descubra a espécie na Coleção. Não é preciso guardar uma cópia.','Card · Discover the species in Collection. You do not need to keep a copy.')),
     !(p.marks&2)&&h('p',null,t('Fotografia · Procure em uma saída livre de Trilhas. ','Photo · Look on a free outing in Trilhas. '),h('b',null,p.routes.map(r=>routes[r]).join(' · '))),
     !(p.marks&4)&&(p.field?h(React.Fragment,null,h('p',null,t('Esta espécie ainda não tem pergunta no Quiz regular. Acerte as duas partes do Quiz de campo para ganhar o selo. Sem pontos ou moedas.',
      'This species has no active regular question. Answer both parts of the Field Quiz to earn its stamp. No points or coins.')),
      button(t('Responder ao Quiz de campo','Take the Field Quiz'),()=>run('quiz',p.slug),'dc-primary')):
      h('p',null,t('Quiz · Acerte uma pergunta sobre esta espécie e conclua a sessão regular.','Quiz · Answer a question about this species correctly and finish the regular session.')))))
  }
  function list(){
   const eco=tab==='eco',all=pages.filter(x=>!eco||x.habitat),completed=eco?all.filter(x=>x.solved).length:finished;
   const shown=all.filter(x=>plain(x.name+' '+(x.latin||'')).includes(plain(query.trim()))&&
    (filter==='all'||(filter==='done'?(eco?x.solved:x.marks===7):eco?x.marks&1&&!x.solved:count(x.marks)===2)))
    .sort((a,b)=>eco?(!!a.solved-!!b.solved)||((b.marks&1)-(a.marks&1)):count(b.marks)-count(a.marks));
   return h('div',{className:'dc-flow'},
    h('div',{className:'dc-spread'},h('h3',null,eco?t('Desafios do Equilíbrio','Equilíbrio challenges'):t('Uma espécie, três encontros','One species, three encounters')),
     h('strong',null,completed+' / '+all.length)),
    h('p',null,eco?t('Descubra a carta principal para jogar. Escolha duas espécies que usam o mesmo ambiente. Cada acerto faz o diorama do Ecólogo crescer.',
      'Discover a focal card, then choose two species that share its habitat. Each solved puzzle helps your Ecologist diorama grow.'):
     t('Descubra a carta, fotografe em Trilhas e acerte no Quiz, em qualquer ordem. Complete os três selos para guardar uma prancha.',
      'Collect the card, take a photo in Trilhas and answer a Quiz question correctly, in any order. Earn all three stamps to keep a plate.')),
    eco&&button(t('Ver progresso de Ecólogo','See Ecologist progress'),()=>go('paths',null,'eco')),
    h('input',{type:'search',value:query,onChange:e=>search(e.target.value),placeholder:t('Buscar espécie','Search species'),'aria-label':t('Buscar espécie','Search species')}),
    h('div',{className:'dc-options dc-filters'},[['all',t('Todos','All')],['next',eco?t('Disponíveis','Available'):t('Falta um selo','One left')],['done',t('Concluídos','Complete')]].map(([id,label])=>
     button(label,()=>group(id),'',{key:id,'aria-pressed':filter===id}))),
    !shown.length&&h('p',null,t('Nenhum resultado. Tente outro nome ou filtro.','No results. Try another name or filter.')),
    h('div',{className:'dc-list'},shown.map(x=>button(h(React.Fragment,null,h('b',null,!eco&&data.plate===x.slug?'★ '+x.name:x.name),
     eco?h('small',null,x.solved?t('✓ Concluído','✓ Completed'):x.marks&1?habitat(x.habitat):t('Falta a carta','Card needed')):stamps(x.marks)),
      ()=>{inspect(x.slug);say('')},'dc-record',{key:x.slug,'data-slug':x.slug}))))
  }
  const title=t('Descobertas','Discoveries');
  const dialog=open&&h(FieldProfileDialog,{title,en,close:()=>show(false)},h('div',{className:'dc-book',ref:panel,tabIndex:-1},
   visitor?pinned&&h(Plate,{p:pinned,t,en,key:pinned.slug}):h(React.Fragment,null,
    h('div',{className:'dc-tabs'},[['paths',t('Especializações','Specializations')],['pages',t('Encontros','Encounters')],['eco',t('Equilíbrio','Equilíbrio')]].map(([k,s])=>
     button(s,()=>go(k),'',{key:k,'aria-pressed':k===tab,'data-go':k}))),
    statusLine,
    data&&(task?puzzle():p?single():tab!=='paths'?list():path?detail():gallery()))));
  if(visitor&&!active&&!pinned)return null;
  if(compact)return h(React.Fragment,null,button(mode==='game'?t('Desafios','Challenges'):title,()=>launch(mode==='game'?'eco':'paths'),'ghost dc-launch',{'aria-haspopup':'dialog'}),dialog);
  const countLevels=Object.values(paths).reduce((sum,a)=>sum+a.stage,0);
  if(renderEntry&&!visitor)return h(React.Fragment,null,renderEntry({
   title,summary:data?countLevels+t('/40 níveis','/40 levels'):t('Especializações e encontros','Specializations and encounters'),
   launch:()=>launch('paths'),busy,art:data?.featured||'field',stage:data?.stage||0
  }),dialog);
  return h('div',{className:'dc-wrap'},
   h('div',{className:'dc-cover'},h(Art,{id:data?.featured||'field',n:data?.stage||0}),
    h('div',{className:'dc-intro'},h('small',null,t('ESTAÇÃO DE CAMPO  /  02','FIELD STATION  /  02')),
     h('h3',null,active?active[l]+' · '+steps[data.stage][l]:title),
     h('p',null,visitor?active?active[2+l]:pinned?.name:data?countLevels+t('/40 níveis  ·  ','/40 levels  ·  ')+finished+'/'+pages.length+t(' pranchas',' plates'):t('Especializações e encontros','Specializations and encounters')),
     !visitor&&active&&h('small',null,t('Em destaque · ','Featured · ')+active[2+l])),
    h('div',{className:'dc-actions'},!visitor&&button(title,()=>launch('paths'),'dc-primary',{'aria-haspopup':'dialog'}),
     (pinned||!visitor)&&button(pinned?'★ '+pinned.name:t('Encontros','Encounters'),()=>{launch('pages');if(pinned)inspect(pinned.slug)},'',{'aria-haspopup':'dialog'}))),
   !visitor&&error&&!open&&statusLine,dialog)
 }
 return Entry
})();
