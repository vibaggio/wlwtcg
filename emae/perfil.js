// Componentes do perfil carregados após a aplicação, como em profile-seals.js.
// Conta não recebe onNavigate da versão atual do aplicativo. Reutilize o
// mesmo seletor do menu para abrir Conquistas e atualizar seu contador.
const fieldAccountNav=(()=>{
 if(typeof AtlasNav!=="function")return null; // A tela de recuperação cuida de falha do script principal.
 const Menu=AtlasNav;
 let navigate,editNext=false;
 AtlasNav=function AccountNavigation(props){
  const {pick,current}=props,previous=React.useRef(current);
  React.useLayoutEffect(()=>{
   navigate=pick;
   return ()=>{navigate=undefined};
  },[pick]);
  React.useLayoutEffect(()=>{
   // Reinicie só ao mudar de tela. Os atalhos para seções são tratados
   // depois, pelos efeitos do álbum, do diário e das chances do pacote.
   if(current!==previous.current)window.scrollTo({top:0,left:0,behavior:'instant'});
   previous.current=current;
   editNext=false;
  },[current]);
  return React.createElement(Menu,props);
 };
 return {
  go:view=>navigate?.(view),
  edit:go=>{editNext=true;go('conta')},
  editing:()=>editNext
 };
})();
// O perfil usa as mesmas consultas na Coleção, na Conta e no ranking.
function useFieldProfile(read,identity){
 const [version,reload]=React.useReducer(n=>n+1,0);
 const [result,set]=React.useState(null);
 React.useEffect(()=>{
  let live=true;
  Promise.resolve().then(read).then(data=>{
   if(live)set({identity,version,data});
  }).catch(()=>{if(live)set({identity,version,error:true})});
  return ()=>{live=false};
 },[identity,version]);
 const current=result?.identity===identity&&result.version===version?result:null;
 return {data:current?.data,error:current?.error,loading:!current,reload};
}
async function fieldResult(promise){
 const {data,error}=await promise;
 if(error||data?.ok===false)throw error||Error();
 return data;
}
function fieldRows(data){
 if(!Array.isArray(data))throw Error();
 return data;
}
async function readFieldProfile(username){
 const data=await fieldResult(db.rpc('app_public_profile',{p_username:username}));
 if(!data?.ok)throw Error();
 return data;
}
function FieldStatus({state,en}){
 const h=React.createElement;
 if(state.error)return h('div',{className:'ea-message',role:'alert'},
  en?'Could not load this section.':'Não foi possível carregar esta seção.',
  h('button',{type:'button',onClick:state.reload},en?'Try again':'Tentar de novo'));
 return state.loading?h('p',{role:'status'},en?'Loading…':'Carregando…'):null;
}
function FieldProfileDialog({title,close,en,children,locked=false}){
 const h=React.createElement,ref=React.useRef(null);
 React.useLayoutEffect(()=>{
  const dialog=ref.current,trigger=document.activeElement;
  dialog.showModal();
  return ()=>{dialog.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 return h('dialog',{className:'ea-field-dialog ea-personal',ref,'aria-label':title,
  onCancel:e=>{e.preventDefault();if(!locked)close()},onClick:e=>{e.stopPropagation();if(!locked&&e.target===ref.current)close()}},
  h('div',{className:'ea-dialog-body'},
   h('header',null,h('h2',null,title),h('button',{type:'button',disabled:locked,onClick:close},en?'Close':'Fechar')),children));
}
function CrachaBody({data,pending,cornerHint,onAvatarClick,onBadges,lang,editable=false,decor}){
 const live=FieldRewards.current();
 const looks=FieldRewards.useDisplays(!editable&&!decor?[data?.username]:[]);
 const wear=(editable?live?.wear:decor||looks[data?.username])||{};
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [detail,show]=React.useState(null);
 if(!data)return null;
 const badges=(data.insignias||[]).map(row=>({...row,title:FieldStudio.awardTitle(row.title,en)})),scene=FieldStudio.sceneOf(data.character);
 const count=data.distinct_species,total=data.total_species;
 function metric(label,value,note){
  return h('div',null,h('dt',null,label),h('dd',null,value,note!=null&&h('small',null,note)));
 }
 return h('div',{className:'ea-identity'},
  h('div',{className:'ea-id-top'},
   (data.character||wear.visitor||wear.effect)&&h(onAvatarClick?'button':'div',{type:onAvatarClick?'button':undefined,className:'ea-portrait',
    onClick:onAvatarClick,'aria-label':onAvatarClick?t('Personalizar personagem','Customize character'):undefined},
    h(FieldSprites.Pixel,{className:'fs-land',token:scene,draw:()=>fieldPostcard(scene)}),
    h(PixelCharacter,{cfg:{...data.character,camera:wear.camera},scale:3}),
    h(FieldRewardArt.Layer,{scene,visitor:wear.visitor,effect:wear.effect,still:live?.still})),
   h('div',null,wear.frame||wear.title||wear.stamp?h(FieldRewards.Identity,{wear,name:data.username,en}):h('strong',{className:'ea-name'},data.username),
    h('div',{className:'ea-level'},data.account_level!=null&&t('Nível ','Level ')+data.account_level,cornerHint)),
   h('dl',{className:'ea-stats'},
    count!=null&&total>0&&metric(t('Espécies','Species'),count+' / '+total,Math.round(count*100/total)+'%'),
    data.education_points!=null&&metric(t('Conhecimento','Knowledge'),data.education_points,data.knowledge_pos!=null?'Rank #'+data.knowledge_pos:null),
    data.ranked_rating!=null&&metric('Arena',data.ranked_rating,data.arena_pos!=null?'Rank #'+data.arena_pos:null))),
  !pending&&h(FieldRewards.Details,{wear,en,cfg:data.character}),
  !pending&&h('div',{className:'ea-distinction'},
   h('section',null,h('h3',null,t('Insígnias','Insignias')),
    h('div',{className:'ea-badges'},badges.length?badges.map((b,i)=>
     h('button',{type:'button',key:i,title:b.title,'aria-label':b.title,'aria-expanded':detail===i,
      onClick:()=>show(detail===i?null:i)},h(InsigniaEmblem,{icon:b.icon,tier:b.tier,unlocked:true,size:44}))):
      h('p',null,t('Sem insígnias ainda.','No insignias yet.'))),
    badges[detail]&&h('p',{className:'ea-badge-info'},h('b',null,badges[detail].title),' · ',badges[detail].description),
    onBadges&&h('button',{type:'button',onClick:onBadges,'aria-haspopup':'dialog'},t('Ver insígnias','View insignias'))),
   h(ProfileSeals,{data,en,editable})));
}
function FieldGallery({cards,lang,display}){
 return React.createElement('div',{className:'grid ea-highlights','data-display':display},cards.map(c=>
  React.createElement(CardFace,{key:c.card_id,
   c:globalThis.EmaeMedia?.card?.(c)||{...c,image_url:null,photographer:null},lang,reveal:true})));
}
function FieldPlayerCards({username,lang}){
 const h=React.createElement,en=lang==='en';
 const state=useFieldProfile(async()=>fieldRows(await fieldResult(db.rpc('app_player_cards',{p_username:username}))),username);
 if(!state.data)return h(FieldStatus,{state,en});
 return state.data.length?h(React.Fragment,null,h('p',null,state.data.length,en?' cards':' cartas'),
  h(FieldGallery,{cards:state.data,lang})):h('p',null,en?'No cards.':'Sem cartas.');
}
function FieldPublicProfile({username,lang,expanded=false}){
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const state=useFieldProfile(()=>readFieldProfile(username),username),p=state.data;
 const [opened,open]=React.useState(false);
 const [guardian,setGuardian]=React.useState(null);
 const decor=FieldRewards.useDisplays([username])[username]||{};
 if(!p)return h(FieldStatus,{state,en});
 return h(React.Fragment,null,
  p.vitrine&&window.EmaeVitrine?
   h(EmaeVitrine.Profile,{key:p.user_id||username,record:p,lang,decor,guardian}):
   h(React.Fragment,null,h(CrachaBody,{data:p,lang,decor}),
    window.EmaeRoots&&window.EmaeStationArt&&h(EmaeRoots,{key:username,data:p,decor,lang,guardian})),
  window.EmaeDiscoveries&&h(EmaeDiscoveries,{key:'discover-'+username,mode:'public',username,lang}),
  window.EmaeHorizons&&h(EmaeHorizons,{key:'horizons-'+username,mode:'public',username,lang,onStation:setGuardian}),
  window.EmaeCycles&&h(EmaeCycles,{mode:'public',username,lang,key:'cycle-'+username}),
  h('h2',null,t('Cartas em destaque','Showcased cards')),
  p.showcase?.length?h(FieldGallery,{cards:p.showcase,lang,display:decor.display}):
   h('p',null,p.is_me&&!p.vitrine?t('Abra uma carta na Coleção e escolha Destacar.','Open a card in Collection and choose Showcase.'):
    t('Ainda não há cartas em destaque.','This player has no featured cards yet.')),
  h('h2',null,t('Coleção','Collection')),
  !p.cards_public&&h('p',null,p.is_me&&!p.vitrine?t('A coleção completa está visível só para você.','Only you can see your full collection.'):
   t('Esta coleção é privada.','This player keeps their collection private.')),
  (p.cards_public||p.is_me&&!p.vitrine)&&(opened||expanded?h(FieldPlayerCards,{username,lang}):
   h('button',{type:'button',onClick:()=>open(true)},t('Ver toda a coleção','View full collection'))));
}
function PublicProfileModal({username,onClose,lang}){
 return React.createElement(FieldProfileDialog,{title:lang==='en'?'Public profile':'Perfil público',close:onClose,en:lang==='en'},
  React.createElement(FieldPublicProfile,{username,lang,key:username}));
}
function PlayerCollectionPage({username,onBack,lang}){
 const h=React.createElement,en=lang==='en';
 return h('section',{className:'ea-personal ea-player-page'},
  h('header',null,h('h1',null,username?(en?'Profile • ':'Perfil de ')+username:(en?'Profile':'Perfil')),h('button',{onClick:onBack},en?'Back':'Voltar')),
  h(FieldPublicProfile,{key:username,username,lang,expanded:true}));
}
function CardsPublicToggle({session,lang}){
 const h=React.createElement,en=lang==='en',uid=session.user.id;
 const state=useFieldProfile(async()=>{
  const row=await fieldResult(db.from('profiles').select('cards_public').eq('id',uid).single());
  if(typeof row?.cards_public!=='boolean')throw Error();
  return row.cards_public;
 },uid);
 const [busy,wait]=React.useState(false),[saved,set]=React.useState(null),[error,warn]=React.useState(false);
 const lock=React.useRef(false),visible=saved??state.data;
 async function toggle(){
  if(lock.current||typeof visible!=='boolean')return;
  lock.current=true;wait(true);warn(false);
  try{
   await fieldResult(db.rpc('app_set_cards_public',{p_on:!visible}));
   set(!visible);
  }catch{warn(true)}
  finally{lock.current=false;wait(false)}
 }
 const title=en?'Show my collection to others':'Mostrar minha coleção para outros';
 return h('div',{className:'ea-privacy'},
  h('div',null,h('strong',null,title),h('p',null,en?'Featured cards stay on your public profile.':'As cartas em destaque continuam no perfil público.')),
  state.loading||state.error?h(FieldStatus,{state,en}):
   h('button',{type:'button',role:'switch','aria-label':title,'aria-checked':visible,onClick:toggle,disabled:busy},
    busy?(en?'Saving…':'Salvando…'):visible?(en?'Public':'Pública'):(en?'Private':'Privada')),
  error&&h('p',{role:'alert'},en?'Visibility change not confirmed.':'Não foi possível confirmar a alteração de visibilidade.'));
}

function InsigniasModal({onClose,lang}){
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const state=useFieldProfile(async()=>{
  const [all,progress,summary]=await Promise.all([
   fieldResult(db.from('achievements').select('id, title, description, target_value, condition_type, is_insignia, insignia_icon, insignia_tier')),
   fieldResult(db.from('user_achievements').select('achievement_id, progress, unlocked_at')),fieldResult(db.rpc('app_my_summary'))]);
  const byId=new Map(fieldRows(progress).map(r=>[r.achievement_id,r]));
  return {rows:fieldRows(all).filter(a=>a.is_insignia).map(a=>({...a,prog:byId.get(a.id)?.progress||0,
   unlocked:!!byId.get(a.id)?.unlocked_at})),total:summary?.[0]?.total_species||0};
 },'insignias');
 const ladders=state.data&&buildLadders(state.data.rows,state.data.total,lang);
 return h(FieldProfileDialog,{title:t('Minhas insígnias','My insignias'),close:onClose,en},
  h(FieldStatus,{state,en}),
  ladders&&!ladders.length&&h('p',null,t('Nenhuma insígnia disponível ainda.','No insignias available yet.')),
  ladders?.map(row=>{
   const tier=row.current?.tier||row.next?.tier||'bronze';
   const start=row.current?.target||0,end=row.next?.target||0;
   const value=row.single?(row.current?100:0):!row.next?100:end>start?Math.min(100,Math.max(0,Math.round((row.metric-start)*100/(end-start)))):0;
   const left=Math.max(0,end-row.metric);
   const unit=left===1?({pontos:'ponto','espécies':'espécie',points:'point',species:'species'}[row.unit]||row.unit):row.unit;
   const remaining=left+(unit&&unit!=='%'?' ':'')+unit;
   const note=row.single?(row.current?t('Conquistada','Earned'):row.next?.description||t('Bloqueada','Locked')):
    !row.next?t('Nível máximo alcançado','Maximum level reached'):
    t('Próximo nível · ','Next tier · ')+insTierLabel(row.next.tier,en)+' · '+
     (en?remaining+' to go':(left===1?'falta ':'faltam ')+remaining);
   return h('div',{key:row.key,className:'ea-ladder'},
    h(InsigniaEmblem,{tier,icon:row.icon,unlocked:!!row.current,size:54}),
    h('div',null,h('strong',null,row.name,row.current&&' · '+insTierLabel(tier,en)),h('p',null,note),
     h('progress',{value,max:100,'aria-label':row.name})));
  }));
}
function MyProfileHeader({session,profile,onNavigate,onProfileChanged,lang,edit,section}){
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [dialog,open]=React.useState(''),close=()=>open('');
 const navigation=globalThis.EmaeMobile?.useNavigation();
 const [guardian,setGuardian]=React.useState(null);
 const username=profile?.username;
 const state=useFieldProfile(()=>username?readFieldProfile(username):null,username);
 if(!username)return null;
 // Both clients can roll out independently. While the server still uses the
 // original profile contract, keep its original editing and persistence paths.
 if(state.loading)return h('div',{className:'ea-profile-loading',role:'status'},t('Carregando seu perfil…','Loading your profile…'));
 if(window.EmaeVitrine&&state.data?.vitrine&&state.data.is_me)
  return h('section',{className:'ea-personal ea-my-profile'},
   h(EmaeVitrine.Profile,{key:session.user.id+':'+username,record:state.data,lang,
    account:{session,profile,onProfileChanged,section,edit:edit||(()=>fieldAccountNav.edit(onNavigate)),onNavigate,navigation,reload:state.reload}}));
 const data={...state.data,username,character:profile.character||state.data?.character,
  account_level:state.data?.account_level??profile.account_level};
 return h('section',{className:'ea-personal ea-my-profile'},
  h(CrachaBody,{data,lang,editable:true,pending:!state.data,onAvatarClick:()=>open('look'),onBadges:()=>open('medals')}),
  h(FieldStatus,{state,en}),
  window.EmaeDates&&h(EmaeDates.Trigger,{place:'profile'}),
  window.EmaeGuardians&&h(EmaeGuardians.Entry,{lang,place:'profile'}),
  h('div',{className:'crh-actions'},
   h('button',{type:'button',className:'ea-primary',onClick:()=>open('look')},t('Personalizar','Customize')),
   navigation&&window.EmaeVersos&&h('button',{type:'button','aria-haspopup':'dialog',onClick:()=>navigation.backs()},t('Meus versos','My card backs')),
   h(FieldRewards.Entry,{place:'account'}),
   h('button',{type:'button',onClick:edit||(()=>fieldAccountNav.edit(onNavigate))},t('Editar conta','Edit account')),
   h('button',{type:'button',onClick:()=>onNavigate('conquistas')},t('Conquistas','Achievements')),
   h('button',{type:'button',onClick:()=>open('public')},t('Ver perfil público','View public profile'))),
  window.EmaeRoots&&window.EmaeStationArt&&h(EmaeRoots,{key:'station-'+session.user.id,data,owner:true,lang,onEdit:()=>open('station'),guardian:guardian?.actor===session.user.id?guardian:null}),
  h('div',{className:'ea-field-books'},
   window.EmaeDiscoveries&&h(EmaeDiscoveries,{key:'discover-'+session.user.id,lang}),
   window.EmaeHorizons&&h(EmaeHorizons,{key:'horizons-'+session.user.id,lang,actor:session.user.id,character:data.character,onStation:setGuardian})),
  h(CardsPublicToggle,{key:session.user.id,session,lang}),
  (dialog==='look'||dialog==='station')&&h(CharacterPanel,{profileData:data,initial:dialog==='station'?'station':'character',mode:'avatar',onChanged:onProfileChanged,lang,onClose:close}),
  dialog==='medals'&&h(InsigniasModal,{lang,onClose:close}),
  dialog==='public'&&h(PublicProfileModal,{username,lang,onClose:close}));
}

function AchievementsTab(props){
 const account=window.FieldRewards?.current?.()?.account;
 const owner=props.owner||account;
 return React.createElement(AchievementList,{...props,owner,key:owner});
}
function AchievementList({onClaimed,onCount,lang,owner}){
 const overview=window.EmaeAchievements;
 const back=React.useRef(null),list=React.useRef(null),focus=React.useRef(false);
 const [shortcut,jump]=React.useState('');
 function move(node){
  if(node){node.focus({preventScroll:true});node.scrollIntoView({block:'center'})}
 }
 function go(group,node){
  back.current={node,section,filter};focus.current=true;
  choose('all');select(group);jump({group});
 }
 function restore(){
  const saved=back.current;back.current=null;
  choose(saved.section);select(saved.filter);jump('');
  move(saved.node.isConnected?saved.node:document.querySelector('.ea-awards h1'));
 }
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const garden=window.FieldRewards?.current?.(),edition=window.EmaeLuz;
 const [section,choose]=React.useState('all');
 const state=useFieldProfile(async()=>{
  const [all,progress]=await Promise.all([
   fieldResult(db.from('achievements').select('id, category, condition_type, condition_param, title, description, target_value, reward_currency, reward_pack_id, reward_avatar_key, is_insignia, insignia_icon, insignia_tier')),
   fieldResult(db.from('user_achievements').select('achievement_id, progress, unlocked_at, claimed_at'))]);
  if(!await emaeSessionMatches(owner))throw Error();
  const byId=new Map();
  for(const item of fieldRows(progress)){
   if(item?.achievement_id==null||byId.has(item.achievement_id)||
      ('user_id' in item&&item.user_id!==owner))throw Error();
   byId.set(item.achievement_id,item);
  }
  return fieldRows(all).map(row=>{
   const record=byId.get(row.id),unlocked=!!record?.unlocked_at,claimed=!!record?.claimed_at;
   const hasPrize=row.reward_currency>0||row.reward_pack_id!=null||row.reward_avatar_key!=null;
   const progress=Number(record?.progress)||0;
   const percent=unlocked?100:row.target_value>0?Math.max(0,Math.min(100,progress*100/row.target_value)):0;
   const raw=record?.progress;
   const known=(typeof raw==='number'||typeof raw==='string'&&/^\d+(\.\d+)?$/.test(raw))&&Number.isFinite(progress)&&progress>=0;
   return {...row,progress,percent,known,claimed,unlocked,group:!unlocked?'next':hasPrize&&!claimed?'ready':'done'};
  });
 },'achievements');
 const [filter,select]=React.useState('all'),[busy,wait]=React.useState(false),[notice,tell]=React.useState(null);
 const lock=React.useRef(false),feedback=React.useRef(null);
 React.useEffect(()=>{
  if(!notice||!feedback.current)return;
  const rect=feedback.current.getBoundingClientRect();
  if(rect.top<0||rect.bottom>innerHeight-80)feedback.current.scrollIntoView({block:'center'});
 },[notice]);
 const alive=React.useRef(true);
 React.useLayoutEffect(()=>{alive.current=true;return ()=>{alive.current=false}},[]);
 async function claim(id){
  if(lock.current)return;
  lock.current=true;wait(true);tell(null);
  try{
   if(!await emaeSessionMatches(owner)||!alive.current)throw Error();
   const result=await fieldResult(id==null?db.rpc('app_claim_all_achievements'):db.rpc('app_claim_achievement',{p_achievement_id:id}));
   if(!alive.current)return;
   if(!await emaeSessionMatches(owner)||!alive.current||result?.ok!==true)throw Error();
   if(result.claimed===0){
    tell({text:t('Nenhum novo resgate. Confira o progresso atualizado.','Nothing new claimed. Check your updated progress.')});
    return;
   }
   if((id==null||result.claimed!=null)&&(!Number.isSafeInteger(result.claimed)||result.claimed<1))throw Error();
   const num=result.claimed,coins=Number.isSafeInteger(result.currency)?result.currency:0;
   const summary=num+(num===1?t(' conquista',' achievement'):t(' conquistas',' achievements'))+(coins>0?' · '+coins+
    (coins===1?t(' moeda',' coin'):t(' moedas',' coins')):'');
   const award=id==null?null:ready.find(row=>row.id===id);
   const receipt=[t('Recompensa resgatada','Reward claimed')];
   if(award?.title)receipt.push(FieldStudio.awardTitle(award.title,en));
   if(Number.isSafeInteger(result.currency)&&result.currency>0)
    receipt.push('+'+result.currency+(result.currency===1?t(' moeda',' coin'):t(' moedas',' coins')));
   tell({text:id==null?t('Resgate concluído · ','Claim complete · ')+summary:receipt.join(' · ')});
   if(filter==='ready'&&(id==null||ready.length===1))select('all');
   Promise.resolve().then(()=>alive.current&&onClaimed?.()).catch(()=>tell({text:t('Resgate concluído. Atualize o perfil.','Claim complete. Refresh your profile.')}));
  }catch{
   if(alive.current)tell({error:true,text:t('Não foi possível confirmar o resgate. Confira o progresso atualizado.','Could not confirm the claim. Check your updated progress.')});
  }finally{
   // Leia o estado atual antes de oferecer um novo resgate, inclusive se a resposta se perdeu.
   if(alive.current){state.reload();lock.current=false;wait(false)}
  }
 }
 const field=garden?.data;
 const types={river:t('Rios de Dentro','Inland waters'),all:t('Todos os temas','Every topic'),visual:t('Luz de campo','Field light'),colecao:t('Coleção','Collection'),
   educacao:t('Conhecimento','Knowledge'),arena:t('Arena','Arena'),marco:t('Jornada','Journey')};
 const base=(state.data||[]).map(row=>{
  const target=row.target_value??(row.condition_type==='family_complete'&&row.condition_param!=='Felidae'?null:field?.fieldTargets?.[row.condition_type]);
  const topic=row.condition_type==='ranked_rating'?'arena':row.category==='educacao'?'educacao':
    ['colecao','descoberta'].includes(row.category)?'colecao':'marco';
  return {...row,topic,target_value:target,percent:row.unlocked?100:target?Math.min(100,100*row.progress/target):0};
 });
 const looks=field&&edition?edition.ids.flatMap((id,i)=>{
   const owned=!!field.owned[id],entry=FieldRewards.entries[id],measure=field.progress[id];
   if(!entry||!owned&&(!measure||field.fieldEdition!==1))return [];
   const hidden=id===edition.event&&!owned;
   const [progress,target]=measure||[1,1];
   return [{id,topic:'visual',group:owned?'done':'next',unlocked:owned,hidden,progress,target_value:target,
    percent:owned?100:Math.min(100,progress*100/target),slot:entry.slot,
    level:id===edition.event?t('Evento','Event'):i<3?t('Fácil','Easy'):i<6?t('Intermediária','Intermediate'):t('Difícil','Hard'),
    title:hidden?t('Abertura surpresa','Mystery opening'):entry.name[+en],description:entry.note[+en]}];
 }):[];
 const river=window.EmaeRios&&field?.riverEdition===1?EmaeRios.ids.flatMap((id,i)=>{
   const entry=FieldRewards.entries[id],measure=field.progress[id];
   if(!entry||!Array.isArray(measure)||!(measure[1]>0))return [];
   const unlocked=!!field.owned[id],[progress,target_value]=measure;
   const frog=id==='rio-ra'&&progress===1&&field.riverSteps;
   const description=frog?(field.riverSteps[0]?t('Só falta fotografar uma espécie em Trilhas.','Take one trail photo to finish.'):
    t('Só falta concluir um quiz fora do treino.','Finish a non-practice quiz to complete the pair.')):entry.note[+en];
   return [{id,topic:'river',slot:entry.slot,title:entry.name[+en],description,progress,target_value,unlocked,
    level:i<3?t('Fácil','Easy'):i<7?t('Intermediária','Intermediate'):t('Difícil','Hard'),
    group:unlocked?'done':'next',percent:unlocked?100:Math.min(100,100*progress/target_value)}];
  }):[];
 const rows=[...looks,...river,...base],ready=base.filter(c=>c.group==='ready');
 React.useEffect(()=>{if(state.data)onCount?.(ready.length)},[state.data,ready.length,onCount]);
 const next=rows.filter(c=>c.group==='next').sort((a,b)=>b.percent-a.percent);
 const done=rows.filter(c=>c.group==='done');
 const all=[...ready,...next,...done],topics=all.filter(c=>section==='all'||c.topic===section);
 const visible=topics.filter(c=>filter==='all'||c.group===filter);
 React.useLayoutEffect(()=>{
  if(!focus.current||!list.current)return;
  focus.current=false;
  const goal=shortcut?.group==='next'&&next.find(row=>overview.measured(row)&&row.progress<row.target_value);
  const index=goal?visible.indexOf(goal):0;
  const card=list.current.children[Math.max(0,index)];
  move(card);
  // A ficha pode ser maior do que a área entre as duas barras.
  const button=card?.querySelector('button.ea-primary');
  const tabs=document.querySelector('.ea-tabs');
  if(button&&tabs&&getComputedStyle(tabs).position==='fixed'&&
    button.getBoundingClientRect().bottom>tabs.getBoundingClientRect().top-6)
   button.scrollIntoView({block:'center',behavior:'instant'});
 });
 const closest=next.find(c=>c.topic==='visual'&&!c.hidden);
 const news=window.FieldRewards?.useNews?.();
 const earned=looks.find(c=>c.id===news&&c.unlocked);
 const featured=earned||closest||looks.find(c=>!c.hidden);
 function nextHint(c){
  const left=c.target_value-c.progress;
  if(left<=0||left===c.target_value)return c.description;
  const unit=FieldRewards.entries[c.id].go;
  if(unit==='quiz')return t(left===1?'Falta só mais um dia de quiz fora do treino.':'Conclua um quiz fora do treino em mais '+left+' dias diferentes.',
    left===1?'One more day of non-practice quiz play.':'Finish a non-practice quiz on '+left+' more days.');
  return unit==='trilhas'?t(left===1?'Fotografe mais uma espécie em Trilhas.':'Fotografe mais '+left+' espécies diferentes em Trilhas.',
    'Photograph '+left+' more distinct species on the trails.'):t(left===1?'Cole mais uma espécie no álbum.':'Cole mais '+left+' espécies diferentes no álbum.',
    'Paste '+left+' more distinct species into your album.');
 }
 const count=list=>section==='all'?list.length:list.filter(c=>c.topic===section).length;
 function showLooks(){choose('visual');select('all')}
 function reset(){choose('all');select('all')}
 const labels={ready:t('Para resgatar','Ready to claim'),next:t('Em progresso','In progress'),done:t('Concluídas','Completed')};
 function entry(c){
  const prizes=[],title=c.slot?c.title:FieldStudio.awardTitle(c.title,en);
  const pct=c.condition_type==='species_percent'?'%':'';
  if(c.slot)prizes.push(({signature:t('Assinatura','Signature'),visitor:t('Visitante','Visitor'),effect:t('Ambiente','Weather'),
   mat:t('Mesa','Table'),cover:t('Capa','Cover'),stamp:t('Selo','Stamp'),title:t('Título','Title'),frame:t('Moldura','Frame'),
   display:t('Vitrine','Display'),opening:t('Abertura','Opening'),reaction:t('Reação','Reaction')})[c.slot]+
   (c.unlocked?(garden.wear[c.slot]===c.id?t(' · Em uso',' · Equipped'):t(' · Já obtido',' · Owned')):t(' · Liberação automática',' · Unlocks automatically')));
  if(c.reward_currency>0)prizes.push(c.reward_currency+(+c.reward_currency===1?t(' moeda',' coin'):t(' moedas',' coins')));
  if(c.reward_pack_id)prizes.push(t('1 pacote','1 pack'));
  if(c.reward_avatar_key)prizes.push('1 avatar');
  const name=c.slot?c.level:c.group==='done'?(c.claimed?t('Resgatada','Claimed'):t('Concluída','Completed')):labels[c.group];
  return h('article',{key:c.id,className:'ea-award',tabIndex:-1,'data-group':c.group},
   h('div',{className:'ea-award-id'},
    h('span',{className:'ea-prize-icon','aria-hidden':true},
     c.hidden?h('strong',null,'?'):c.slot?h(FieldRewardArt.Icon,{item:c.id}):
     c.is_insignia?h(InsigniaEmblem,{icon:c.insignia_icon,tier:c.insignia_tier,unlocked:c.unlocked,size:48}):
      c.reward_avatar_key?h(Avatar,{akey:c.reward_avatar_key,size:46,lang}):h(CleanNavIcon,{name:c.reward_pack_id?'pacotes':'conquistas'})),
    h('div',null,h('small',null,c.slot?(c.topic==='river'?types.river+' · ':'')+name:types[c.topic]+' · '+name),h('h2',null,title))),
   h('p',null,c.hidden?t('Meta surpresa.','Mystery goal.'):c.description),
   !c.hidden&&!c.unlocked&&overview&&!overview.measured(c)&&h('small',null,t('Progresso indisponível','Progress unavailable')),
   !c.hidden&&(c.unlocked||c.known!==false)&&c.target_value>0&&h('div',{className:'ea-progress'},h('progress',{'aria-label':title,max:100,value:c.percent}),
    h('span',null,c.unlocked?c.target_value:Math.min(c.progress,c.target_value),pct,' / ',c.target_value,pct)),
   c.slot&&!c.hidden&&h('button',{type:'button',className:'sol-try',onClick:()=>garden.open(c.id)},
    c.unlocked?t('Ver no meu visual','View in wardrobe'):t('Experimentar','Preview')),
   prizes.length>0&&h('strong',{className:'ea-prize'},prizes.join(' + ')),
   c.group==='ready'&&h('button',{className:'ea-primary',disabled:busy,onClick:()=>claim(c.id)},t('Resgatar recompensa','Claim reward')));
 }
 // Um único conjunto de controles. Durante o atalho a lista vem logo após o resumo.
 const extras=h(React.Fragment,{key:'extras'},
  overview?h(overview.Events,{lang}):h(React.Fragment,null,
  h('details',{className:'sol-events',open:true},h('summary',null,t('Eventos e ciclos da natureza','Events and nature cycles')),
  window.EmaeCycles&&h(EmaeCycles,{lang,mode:'hub'}),
  window.EmaeDates&&h(EmaeDates.Trigger,{place:'hub'})),
  window.EmaeGuardians&&h(EmaeGuardians.Entry,{lang,place:'hub'})),
  h('div',{className:'ac-links'},
   field?.fieldEdition===1&&edition&&window.FieldRewards?.useNews&&h('button',{type:'button',className:'sol-all',onClick:()=>garden.open('mata')},t('Coleções de campo','Field collections')),
   window.EmaeDiscoveries&&h(EmaeDiscoveries,{mode:'awards',lang}),
   window.EmaeHorizons&&h(EmaeHorizons,{mode:'awards',lang})),
  state.data&&featured&&h('section',{className:'sol-field'},
   h('div',null,h('small',null,t('Luz de campo','Field light'),'  ·  ',looks.filter(c=>c.unlocked).length,' / ',looks.length,closest&&!earned&&t('  ·  Próxima recompensa','  ·  Next reward')),
    h('h2',null,earned?t('Você ganhou ','You earned ')+earned.title:closest?closest.title:t('Sua coleção de campo','Your field collection')),
    h('p',null,earned?t('Já está no seu acervo.','It’s in your collection.'):closest?nextHint(closest):t('Suas recompensas ficam em Coleções de campo.','Find your rewards in Field collections.')),
    earned&&h('button',{type:'button',onClick:()=>garden.open(earned.id)},t('Ver recompensa','View reward')),
    h('button',{type:'button',onClick:()=>{showLooks();document.getElementById('sol-topics')?.focus()}},t('Ver cosméticos','See cosmetics')))),
  state.data&&river.length>0&&h('section',{className:'rio-strip'},
   h(FieldRewardArt.Icon,{item:'rio-ra'}),
   h('div',null,h('h2',null,types.river),h('p',null,river.filter(c=>c.unlocked).length+' / '+river.length+t(' · Exclusivos de conquista',' · Achievement exclusives'))),
   h('button',{type:'button',onClick:()=>{choose('river');select('all');document.getElementById('sol-topics')?.focus()}},t('Ver metas','View goals'))),
  window.FieldRewards?.Entry&&h(FieldRewards.Entry,{place:'achievements',inline:true}));
 return h('section',{className:'ea-personal ea-awards'},
  h('header',null,h('h1',{tabIndex:-1},t('Conquistas','Achievements')),
   ready.length>0&&h('button',{className:'ea-gold',onClick:()=>claim(),disabled:busy},t('Resgatar tudo','Claim all'),' (',ready.length,')')),

  notice&&h('p',{className:'ea-message',ref:feedback,role:notice.error?'alert':'status','aria-atomic':true,style:{overflowWrap:'anywhere'}},notice.text),
  h(FieldStatus,{state,en}),

  overview&&state.data&&all.length>0&&h(overview.Summary,{en,ready,next,done,go,disabled:busy}),
  !shortcut&&extras,
  state.data&&(all.length?h(React.Fragment,null,
   shortcut&&h('button',{type:'button',className:'ac-back',onClick:restore},t('‹ Voltar ao resumo','‹ Back to summary')),
   h('div',{className:'sol-topics'},
    h('label',null,t('Tema','Topic'),h('select',{id:'sol-topics',value:section,onChange:e=>{choose(e.target.value);select('all')}},
     Object.entries(types).filter(([k])=>k==='all'||k===section||all.some(c=>c.topic===k)).map(([k,v])=>h('option',{key:k,value:k},v)))),
    h('strong',null,count(done)+count(ready),' / ',topics.length,t(' alcançadas',' earned'))),
   h('div',{className:'ea-sections',role:'group','aria-label':t('Filtrar conquistas','Filter achievements')},
    [['all',t('Todas','All'),all],['ready',labels.ready,ready],['next',labels.next,next],['done',labels.done,done]].map(([key,label,list])=>
     h('button',{key,'aria-pressed':key===filter,onClick:()=>select(key)},label,h('span',null,count(list))))),
   visible.length?h('div',{className:'ea-award-grid',ref:list},visible.map(entry)):h('div',null,h('p',null,t('Nenhuma conquista nesta seção.','No achievements in this section.')),
    h('button',{type:'button',onClick:reset},t('Ver todas','Show all')))):
   h('p',null,t('Ainda não há conquistas disponíveis.','No achievements available yet.'))),
  shortcut&&extras);
}

AchievementsTab.fieldLight=true;
AchievementsTab.inlineField=true;

function FamilyPanel({lang}){
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [invite,setInvite]=React.useState(''),[input,change]=React.useState('');
 const [notice,tell]=React.useState(null),[busy,wait]=React.useState(false),[unlink,ask]=React.useState(null);
 const lock=React.useRef(false);
 const family=useFieldProfile(async()=>fieldRows(await fieldResult(db.rpc('app_family_children'))),'family');
 const errors={
  apenas_responsavel_adulto:t('Para gerar convites, você precisa ter 18 anos ou mais e ser responsável pela criança.','Only an adult guardian can generate invites.'),
  codigo_invalido:t('Código inválido ou expirado.','Invalid or expired code.'),
  proprio_codigo:t('Você não pode usar o próprio código.','You cannot use your own code.'),
  ja_vinculado:t('Sua conta já tem um responsável.','Your account already has a guardian.')
 };
 async function run(area,action){
  if(lock.current)return;
  lock.current=true;wait(true);tell(null);
  try{
   const text=await action();
   if(text)tell({area,text});
  }catch(error){
   tell({area,error:true,text:errors[error?.reason]||t('Não foi possível confirmar esta alteração.','Could not confirm this change.')});
  }finally{wait(false);lock.current=false}
 }
 function message(area){
  return notice?.area===area&&h('p',{role:notice.error?'alert':'status',className:'ea-message'},notice.text);
 }
 function create(){
  run('invite',async()=>{
   const {data,error}=await db.rpc('app_family_create_invite');
   if(error||!data?.ok||!data.code)throw data;
   setInvite(data.code);
  });
 }
 function redeem(e){
  e.preventDefault();
  if(!input.trim())return;
  run('redeem',async()=>{
   const {data,error}=await db.rpc('app_family_redeem_invite',{p_code:input.trim()});
   if(error||!data?.ok)throw data;
   change('');family.reload();
   return t('Conta vinculada ao responsável.','Your account is now linked to a guardian.');
  });
 }
 function update(child,key,value){
  run(child.id,async()=>{
   await fieldResult(db.rpc('app_family_set_control',{p_child:child.id,p_key:key,p_value:value}));
   family.reload();
   return t('Configuração salva.','Setting saved.');
  });
 }
 function remove(){
  run('unlink',async()=>{
   await fieldResult(db.rpc('app_family_unlink',{p_child:unlink.id}));
   ask(null);family.reload();
   return t('Conta desvinculada.','Account unlinked.');
  });
 }
 function control(child,key,title){
  return h('label',{className:'ea-check'},h('input',{type:'checkbox',disabled:busy,
    checked:key.startsWith('show_')?child[key]!==false:!!child[key],onChange:e=>update(child,key,e.target.checked)}),title);
 }
 return h('div',{className:'ea-family'},
  h('div',{className:'ea-access-grid'},
   h('section',null,h('h2',null,t('Sou responsável','I’m a guardian')),
    h('p',null,t('Convide uma criança para vincular a conta dela à sua. As permissões começam desligadas.',
     'Invite a child to link their account to yours. Permissions start turned off.')),
    h('button',{disabled:busy,onClick:create,className:'ea-primary'},t('Gerar convite','Generate invite')),
    message('invite'),
    invite&&h('div',{className:'ea-invite',role:'status'},h('strong',null,invite),
     h('p',null,t('Vale por 24 horas. Peça à criança para inserir o código em Conta → Família.',
      'Valid for 24 hours. Ask the child to enter this code under Account → Family.')))),
   h('section',null,h('h2',null,t('Tenho um responsável','I have a guardian')),
    h('form',{onSubmit:redeem},h('label',null,t('Código do convite','Invite code'),
     h('input',{value:input,disabled:busy,autoComplete:'off',autoCapitalize:'characters',onChange:e=>change(e.target.value.toUpperCase())})),
     h('button',{disabled:busy||!input.trim()},t('Vincular conta','Link account')),message('redeem')))),
  h('h2',null,t('Contas vinculadas','Linked accounts')),h(FieldStatus,{state:family,en}),
  !unlink&&message('unlink'),
  family.data?.length===0&&h('p',null,t('Nenhuma criança vinculada ainda.','No child linked yet.')),
  family.data?.map(child=>h('section',{className:'ea-child',key:child.id},
   h('header',null,h('h3',null,child.username||t('Sem nome','No name')),
    h('button',{disabled:busy,onClick:()=>{tell(null);ask(child)}},t('Desvincular','Unlink'))),
   h('fieldset',null,h('legend',null,t('Pacotes e cosméticos','Packs and cosmetics')),
    control(child,'show_purchases',t('Visível','Visible')),control(child,'allow_purchases',t('Permitir compras','Allow purchases'))),
   h('fieldset',null,h('legend',null,t('Ranqueada','Ranked')),
    control(child,'show_ranked',t('Visível','Visible')),control(child,'allow_ranked',t('Permitir jogar','Allow playing'))),
   message(child.id))),
  unlink&&h(FieldProfileDialog,{title:t('Desvincular conta?','Unlink account?'),en,locked:busy,close:()=>{ask(null);tell(null)}},
   h('p',null,t('Remover o vínculo com ','Remove the link to '),h('strong',null,unlink.username||t('esta conta','this account')),'?'),
   message('unlink'),h('button',{disabled:busy,onClick:remove,className:'ea-primary'},t('Confirmar desvinculação','Confirm unlink'))));
}

function AccessFields({session,profile,lang,onChanged}){
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const [name,rename]=React.useState(profile?.username||''),[email,update]=React.useState('');
 const [password,set]=React.useState(''),[repeat,confirm]=React.useState(''),[shown,show]=React.useState(false);
 const [notice,tell]=React.useState(null),[busy,wait]=React.useState(false),lock=React.useRef(false);
 function message(area){
  if(notice?.area!==area)return null;
  return h('p',{role:notice.error?'alert':'status',className:'ea-message'},notice.text);
 }
 function input(label,key,value,change,type,autoComplete){
  return h('label',null,label,h('input',{name:key,value,type,autoComplete,required:true,
   onChange:e=>{change(e.target.value);tell(null)}}));
 }
 function save(area){
  return async e=>{
   e.preventDefault();
   if(lock.current)return;
   const warn=text=>tell({area,text,error:true});
   if(area==='name'&&!name.trim())return warn(t('Informe seu nome no jogo.','Enter your in-game name.'));
   if(area==='password'){
    if(password.length<6)return warn(t('Use pelo menos 6 caracteres.','Use at least 6 characters.'));
    if(password!==repeat)return warn(t('As senhas não coincidem.','The passwords do not match.'));
   }
   lock.current=true;wait(true);tell(null);
   try{
    if(area==='name'){
     await fieldResult(db.rpc('app_set_username',{p_username:name}));
     tell({area,text:t('Nome atualizado.','Name updated.')});
     try{await onChanged?.()}catch{tell({area,text:t('Nome salvo. Atualize o perfil.','Name saved. Refresh your profile.')})}
    }else if(area==='password'){
     await fieldResult(db.auth.updateUser({password}));
     set('');confirm('');show(false);tell({area,text:t('Senha atualizada.','Password updated.')});
    }else{
     await fieldResult(db.auth.updateUser({email:email.trim()},{emailRedirectTo:window.location.origin+'/'}));
     update('');tell({area,text:t('Pedido enviado. Confirme pelo link no novo e-mail.','Request sent. Follow the link sent to the new email.')});
    }
   }catch(error){warn(error?.message||t('Não foi possível salvar a alteração.','Could not save this change.'))}
   finally{lock.current=false;wait(false)}
  };
 }
 function submit(label){return h('button',{type:'submit',className:'ea-primary',disabled:busy},label)}
 return h('div',{className:'ea-access-grid'},
  h('section',null,h('h2',null,t('Dados da conta','Account details')),
   h('form',{onSubmit:save('name')},input(t('Nome no jogo','In-game name'),'username',name,rename,'text','username'),
    submit(t('Salvar nome','Save name')),message('name')),
   h('details',null,h('summary',null,t('Trocar e-mail','Change email')),
    h('form',{onSubmit:save('email')},
     input(t('Novo e-mail','New email'),'email',email,update,'email','email'),
     h('p',null,t('A troca pode exigir confirmação pelo novo e-mail.','You may have to confirm the new address by email.')),
     submit(t('Salvar e-mail','Save email')),message('email'))),
   session.user.email&&h('p',null,t('E-mail atual · ','Current email · '),session.user.email)),
  h('section',null,h('h2',null,t('Trocar senha','Change password')),
   h('form',{onSubmit:save('password')},
    input(t('Nova senha','New password'),'new-password',password,set,shown?'text':'password','new-password'),
    input(t('Confirmar nova senha','Confirm new password'),'confirmation',repeat,confirm,shown?'text':'password','new-password'),
    h('label',{className:'ea-check'},h('input',{type:'checkbox',checked:shown,onChange:e=>show(e.target.checked)}),t('Mostrar senhas','Show passwords')),
    submit(t('Salvar senha','Save password')),message('password'))));
}
function SettingsTab({session,profile,profileTab,onChanged,lang,onNavigate=fieldAccountNav.go,editInitially=fieldAccountNav.editing()}){
 const h=React.createElement,en=lang==='en',t=(pt,eng)=>en?eng:pt;
 const memo=globalThis.EmaeMobile?.useNavigation()?.memo;
 const [page,setPage]=React.useState(editInitially?'access':['family','access'].includes(memo?.account)?memo.account:'profile');
 React.useLayoutEffect(()=>{if(memo)memo.account=page},[page,memo]);
 // O atalho do menu também volta ao perfil a partir das abas Acesso e Família.
 React.useImperativeHandle(profileTab,()=>()=>setPage('profile'),[]);
 const tabs=React.useRef(null);
 function section(next){
  setPage(next);
  requestAnimationFrame(()=>tabs.current?.querySelector('[data-page='+next+']')?.focus())
 }
 function edit(){section('access')}
 return h('section',{className:'ea-personal ea-account'},
  h('header',null,h('h1',null,t('Minha conta','My account')),
   h('emae-instalar',{lang:en?'en':'pt-BR',hidden:true})),
  h('div',{className:'ea-sections',role:'group',ref:tabs,'aria-label':t('Conta','Account')},
   [['profile',t('Perfil','Profile')],['access',t('Acesso','Sign-in')],['family',t('Família','Family')]].map(([id,title])=>
    h('button',{type:'button',key:id,'data-page':id,'aria-pressed':page===id,onClick:()=>setPage(id)},title))),
  page==='profile'&&(profile?.username?h(MyProfileHeader,{session,profile,onNavigate,onProfileChanged:onChanged,lang,edit,section}):
   h('button',{onClick:edit},t('Escolher nome no jogo','Choose an in-game name'))),
  page==='access'&&h(AccessFields,{session,profile,onChanged,lang}),
  page==='family'&&h(FamilyPanel,{lang}));
}
