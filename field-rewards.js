// Ema'ẽ • Coleções de campo. All ownership, prices and eligibility come from the server.
// No RPC in this file grants coins, creates a photo or edits the player's character.
window.FieldRewards=(()=>{
 'use strict';
 const h=React.createElement,{useState,useEffect,useRef,useContext}=React, Art=window.FieldRewardArt;
 const ctx=React.createContext(null),noticeContext=React.createContext(null);
 const fields={
 visitor:['Visitantes','Visitors'],frame:['Molduras','Frames'],effect:['Ambiente','Weather'],title:['Títulos','Titles'],
 stamp:['Selos','Stamps'],camera:['Câmeras','Cameras'],cover:['Capas','Covers'],display:['Vitrines','Displays'],
 opening:['Aberturas','Openings'],mat:['Mesas','Tables'],reaction:['Reações','Reactions'],signature:['Assinaturas','Signatures']};
 const entries={};
 function add(slot,id,pt,en,go,a,b){entries[id]={id,slot,go,name:[pt,en],note:[a,b]}}
 add('visitor','capivara','Capivara na margem','Capybara on the bank','trilhas','Fotografe uma capivara em Margens do rio, no Pantanal. Use a saída livre. Não precisa publicar.','Photograph a capybara on Margens do rio in the Pantanal. Choose free play. No publication needed.');
 add('visitor','quati','Quati da serra','Mountain coati','trilhas','Fotografe um quati na Trilha da serra, na Mata Atlântica.','Photograph a coati on Trilha da serra in the Atlantic Forest.');
 add('visitor','beija-flor','Beija-flor na vereda','Hummingbird','trilhas','Fotografe um beija-flor na Vereda dos buritis, no Cerrado.','Photograph a hummingbird on Vereda dos buritis in the Cerrado.');
 add('visitor','coruja','Coruja ao luar','Moonlit owl','trilhas','Encontre uma ave de hábitos noturnos. Fotografe um bacurau-tesoura.','Find a nocturnal bird. Photograph a scissor-tailed nightjar.');
 add('visitor','borboletas','Bando de borboletas','Butterfly swarm','insetos','Complete a coleção de três insetos ilustrados.','Complete all three illustrated insects.');
 add('visitor','onca','Onça-pintada','Jaguar','trilhas','Fotografe uma onça-pintada e publique cinco espécies diferentes na Revista.','Photograph a jaguar and publish five distinct species in the magazine.');
 const biome={mata:'Mata Atlântica',cerrado:'Cerrado',pantanal:'Pantanal'};
 const steps=[10,25,50,75,100],phase=[['Broto','Sprout'],['Folhagem','Foliage'],['Floração','Blossom'],['Borboletas','Butterflies'],['Visitante','Visitor']];
 for(const [id,b] of Object.entries(biome))add('frame',id,b,b,'albuns','Cole espécies na seção '+b+' do álbum. A moldura cresce automaticamente e conserva a etapa alcançada.','Paste species into the '+b+' album. Your frame grows automatically and keeps its highest stage.');
 add('frame','aguape','Flor de aguapé','Water hyacinth','albuns','Cole três espécies diferentes na seção Pantanal do álbum.','Paste three different species into the Pantanal album.');
 add('effect','vaga-lumes','Noite de vaga-lumes','Firefly night','trilhas','Publique três espécies diferentes na Revista, sem prazo. As luzes aparecem em Anoitecer e Manguezal ao luar.','Publish three different species in the magazine. Lights appear at Dusk and in Moonlit mangroves.');
 add('title','olhar','Olhar de campo','Field observer','quiz','Conclua um quiz fora do treino em três dias diferentes. Os dias não precisam ser seguidos.','Finish a non-practice quiz on three different days. They need not be consecutive.');
 add('title','naturalista','Naturalista','Naturalist','albuns','Cole cartas em três biomas diferentes.','Paste cards in three biomes.');
 add('title','ornitologo','Olhar sobre as aves','Eye for birds','albuns','Cole cinco espécies de aves no álbum.','Paste five bird species into your album.');
 add('title','guardiao','Sete trilhas','Seven trails','trilhas','Fotografe ao menos uma espécie em cada uma das sete trilhas.','Photograph a species on each of the seven trails.');
 add('stamp','noturna','Guardiões da Noite','Guardians of the Night','trilhas','Fotografe o bacurau-tesoura para receber a lua e a coruja.','Photograph a scissor-tailed nightjar to earn the moon and the owl.');
 add('stamp','insetos','Reino dos Insetos','Insect kingdom','colecao','Complete os três registros ilustrados abaixo para liberar o selo e as borboletas.','Complete all three illustrated records to earn the stamp and butterflies.');
 add('stamp','amazonia','Expedição Amazônica','Amazon expedition','trilhas','Fotografe três espécies diferentes em Copas da floresta, na Amazônia.','Photograph three species in Copas da floresta, in the Amazon.');
 add('stamp','aves','Observadores de Aves','Birdwatchers','albuns','Cole três espécies diferentes de aves no álbum.','Paste three bird species into the album.');
 add('stamp','micro','Mundo Microscópico','Microscopic world','quiz','Conclua um quiz fora do treino em cinco dias diferentes.','Finish a non-practice quiz on five different days.');
 add('stamp','fosseis','Era dos Fósseis','Age of fossils','albuns','Cole dez espécies diferentes no álbum.','Paste ten species into the album.');
 const shop={
 frame:[['penas','Plumas tropicais','Tropical feathers'],['fossil','Espiral fóssil','Fossil spiral']],
 effect:[['chuva','Chuva fina','Drizzle'],['neblina','Névoa da manhã','Morning mist'],['folhas','Folhas ao vento','Drifting leaves']],
 camera:[['cam-musgo','Musgo e lona','Moss and canvas'],['cam-cobre','Couro e cobre','Leather and copper'],['cam-azul','Azul de arara','Macaw blue']],
 cover:[['couro','Couro costurado','Stitched leather'],['herbario','Herbário','Herbarium'],['caderno','Caderno de campo','Field notebook']],
 display:[['cortica','Painel de cortiça','Cork board'],['museu','Museu de história natural','Natural history museum'],['lab','Laboratório','Laboratory']],
 opening:[['plumas','Chuva de penas','Feather shower'],['rastro','Pegadas','Footprints'],['revelacao','Revelação fotográfica','Darkroom']],
 mat:[['madeira','Madeira de demolição','Reclaimed wood'],['floresta','Clareira','Forest glade'],['estacao','Estação de pesquisa','Research station']],
 reaction:[['viva','Capivara comemora','Cheering capybara'],['uau','Coruja surpresa','Surprised owl']]};
 const edition=window.EmaeLuz;
 edition?.register(add,shop);
 const rivers=window.EmaeRios;
 rivers?.register(add,shop);
 const retail=new Set(Object.values(shop).flat().map(([id])=>id));
 const quote=(d,k)=>retail.has(k)&&!entries[k]?.go&&Number.isSafeInteger(d.prices[k])&&d.prices[k]>0?d.prices[k]:null;
 const offered=(k,d)=>k.startsWith('rio-')?!!d.owned[k]||(d.riverEdition===1&&Array.isArray(d.progress[k])):k===edition?.event?!!d.owned[k]:!k.startsWith('sol-')||!!d.owned[k]||
   (d.fieldEdition===1&&Array.isArray(d.progress[k]));
 const descriptions={
 frame:['Emoldura seu avatar no menu e no perfil.','Decorates your menu and profile avatar.'],
 effect:['Uma camada animada sobre seu cenário de perfil.','Adds motion to your profile scenery.'],
 camera:['Acabamento da câmera de mão do personagem. Requer a peça Câmera equipada. Em Trilhas, só muda a aparência.','Finish for the handheld Camera item. Equip the camera on your character. No gameplay effects.'],
 cover:['Decora a capa do álbum, inclusive para visitantes autorizados.','Decorates the album for you and permitted visitors.'],
 display:['Decora a vitrine do perfil e o fundo das cartas em destaque.','Decorates your profile showcase and featured cards.'],
 opening:['Animação ao romper o lacre. Não altera cartas nem probabilidades.','An animation when breaking the seal. Cards and odds are unchanged.'],
 mat:['Decora a mesa do Supertrunfo na sua tela.','Decorates the Top Trumps table on your screen.'],
 reaction:['Envie esta reação em um duelo de quiz. Intervalo de oito segundos.','Send this reaction in a quiz duel. Eight seconds between reactions.']};
 for(const [slot,rows] of Object.entries(shop))for(const [id,a,b] of rows)add(slot,id,a,b,null,...descriptions[slot]);
 const themes={noturna:['coruja','vaga-lumes','neblina','uau'],insetos:['borboletas','mata','herbario','folhas'],amazonia:['onca','chuva','cam-musgo','floresta'],aves:['beija-flor','ornitologo','penas','plumas','cam-azul'],micro:['olhar','lab','estacao','revelacao'],fosseis:['naturalista','fossil','museu','rastro']};
 window.EmaeGuardians?.register(add);
 window.EmaeCyclePrizes?.register(add);
 const keys=Object.keys(entries);
 const current=()=>useContext(ctx);
 const useWear=()=>current()?.wear||{};
 const icon=(id,stage=1)=>h(Art.Icon,{item:id,stage});
 const small=(id,stage)=>h('span',{className:'fr-icon'},icon(id,stage));
 const notify=()=>window.dispatchEvent(new Event('wl-rewards-refresh'));
 function useDisplays(names){
  const key=JSON.stringify(names.filter(Boolean).slice(0,55)),[loaded,set]=useState(null);
  useEffect(()=>{
   if(key==='[]')return;
   let live=true;
   db.rpc('app_field_display',{p_names:JSON.parse(key)}).then(({data})=>{if(live&&data)set({key,data})}).catch(()=>{});
   return ()=>{live=false};
  },[key]);
  return key===loaded?.key?loaded.data:{};
 }
 function Provider({children,account,view,profile,avatar,lang,navigate,refresh,navigation}){
  const en=lang==='en',[data,set]=useState(null),[selected,focus]=useState(''),[fault,fail]=useState(false);
  const [trailHint,hint]=useState(null);
  const [giftRead,markGiftRead]=useState(false);
  const [news,announce]=useState(''),[busy,lock]=useState(false),version=useRef(0),active=useRef(true),writing=useRef(false),history=useRef(null);
  const [paused,pause]=useState(()=>{try{return localStorage.getItem('emae-motion')==='off'}catch{return false}});
  const t=(a,b)=>en?b:a;
  async function call(action='view',item=null,price=null){
   const write=['equip','remove','buy'].includes(action);
   if(writing.current||action==='buy'&&(!retail.has(item)||entries[item]?.go))return false;
   if(write){writing.current=true;lock(true)}
   const id=++version.current;
   try{
    const client=action==='buy'?await shopCheckoutClient(account):db;
    const {data:r,error}=await client.rpc('app_field_rewards',{p_action:action==='buy'?'buy_petals':action,p_item:item,p_price:price});
    if(!active.current||version.current!==id)return false;
    if(error||!r?.wear||!r?.owned||!r?.progress||!r?.prices)throw Error(error?.message||'unavailable');
    // An old server cannot authorize a cosmetic purchase in the new unit.
    if(!validWallet(r)){
     if(action==='buy')throw Error('quote_changed');
     r.canBuy=false;r.prices={};
    }
    const prev=history.current;
    if(!write&&prev){const found=keys.find(k=>r.owned[k]>(prev[k]||0));if(found)announce(found)}
    history.current=r.owned;set(r);fail(false);
    if(action==='buy')Promise.resolve(refresh()).catch(()=>{});
    return true;
   }catch(e){
    if(active.current&&version.current===id)fail(write?e.message:true);
    return false;
   }finally{if(write){writing.current=false;if(active.current)lock(false)}}
  }
  useEffect(()=>{
   active.current=true;
   const update=()=>call();
   window.addEventListener('wl-album-updated',update);window.addEventListener('wl-rewards-refresh',update);
   return ()=>{active.current=false;version.current++;window.removeEventListener('wl-album-updated',update);window.removeEventListener('wl-rewards-refresh',update)};
  },[]);
  useEffect(()=>{if(view!=='trilhas')hint(null);if(view==='hoje'||!history.current||['conquistas','conta','loja','menu-loja','pacotes'].includes(view))call(view==='hoje'?'today':'view')},[view]);
  function reconcile(receipt){
   if(!validWallet(receipt))return;
   set(previous=>validWallet(previous)?{...previous,balance:receipt.balance}:previous);
   return call();
  }
  function travel(to,id){if(to==='trilhas')hint(id);navigate(to)}
  function open(k){if(writing.current)return;fail(false);announce('');focus(k||'capivara')}
  const [reduced,setReduced]=useState(()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  useEffect(()=>{
   const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
   if(!media)return;
   const sync=()=>setReduced(media.matches);
   sync();
   if(media.addEventListener){
    media.addEventListener('change',sync);
    return ()=>media.removeEventListener('change',sync);
   }
   media.addListener?.(sync);
   return ()=>media.removeListener?.(sync);
  },[]);
  const still=paused||reduced;
  function motion(){if(reduced)return;pause(!paused);try{localStorage.setItem('emae-motion',paused?'on':'off')}catch{}}
  const wear=data?{...data.wear,stage:data.owned[data.wear.frame],avatar}: {};
  const content=globalThis.EmaeCalendar?h(EmaeCalendar.Provider,{account,lang,view,refresh,key:account},children):children;
  return h(ctx.Provider,{value:{en,t,data,wear,open,call,reconcile,account,profile,giftRead,markGiftRead,navigate:travel,trailHint,still,reduced,motion,busy,fault}},
    h(globalThis.EmaeMobile?.Shell||'div',{className:'wrap revista-shell wl-book','data-mat':wear.mat,'data-rest':still||undefined,
     ...(navigation?{navigation,'data-handheld':navigation.mobile}:{})},
     h(noticeContext.Provider,{value:news},globalThis.EmaeDates?h(EmaeDates.Provider,{account,view,lang,key:account},content):content),
     news&&!selected&&!(view==='conquistas'&&news.startsWith('sol-'))&&h('aside',{className:'fr-notice',role:'status'},
       h('button',{type:'button',onClick:()=>open(news)},small(news,data.owned[news]),h('span',null,t('Nova conquista','New reward'),h('b',null,entries[news].name[+en]+' ›'))),
       h('button',{type:'button',onClick:()=>announce(''),'aria-label':t('Fechar','Close')},'×')),
     selected&&h(Gallery,{initial:selected,close:()=>{if(!writing.current)focus('')}})));
 }
 const validWallet=d=>d?.currency==='petals'&&Number.isSafeInteger(d.balance)&&d.balance>=0;
 function Wallet(){
  const c=current();
  if(!c||!c.data?.showShop||!validWallet(c.data))return null;
  const {data,profile,t,en}=c;
  const number=n=>Number.isSafeInteger(n)?n.toLocaleString(en?'en-US':'pt-BR'):'—';
  const today=(data.today?.checkin||0)+(data.today?.play||0);
  return h('section',{className:'ea-wallet','aria-label':t('Meus saldos','My balances')},
   h('div',null,h('strong',null,number(profile?.soft_currency)+' '+t('moedas','coins')),
    h('small',null,t('Pacotes e equipamento','Packs and gear'))),
   h('div',null,h('strong',null,number(data.balance)+' '+t('Pétalas','Petals')),
    h('small',null,t('Visuais e versos','Cosmetics and card backs'))),
   h('details',null,h('summary',null,t('Como ganhar Pétalas?','How do I earn Petals?'),
    h('span',null,t('Hoje · ','Today · ')+today+'/20')),
    h('p',null,t('Ganhe 10 no check-in e mais 10 quando receber as primeiras moedas do dia no Quiz, nos Desafios ou na Revista. O limite diário recomeça à meia-noite de Brasília.',
      'Earn 10 at check-in and another 10 with your first coin reward of the day in Quiz, Challenges or Revista. The daily limit resets at midnight in Brasília.'))));
 }
 function Entry({place,inline}){
  const c=current();if(!c)return null;
  const {data:d,en,t,navigate,open}=c;
  if(!d)return place==='account'&&c.fault?h('button',{type:'button',onClick:()=>c.call()},t('Recarregar recompensas','Retry rewards')):null;
  if(place==='achievements'&&!inline&&window.AchievementsTab?.inlineField)return null;
  if(place==='account')return h('button',{type:'button',onClick:()=>open('mata')},t('Recompensas','Rewards'));
  if(place==='achievements'&&d.fieldEdition===1&&edition&&window.AchievementsTab?.fieldLight)return null;
  const today=place==='today',shop=place==='shop';
  const task=today?['capivara','quati','beija-flor','coruja','onca'].find(k=>!d.owned[k]):null;
  const id=task||(shop?'penas':'mata'),entry=entries[id],total=keys.filter(k=>entries[k].go&&d.owned[k]).length;
  if(shop&&!d.showShop)return null;
  return h('section',{className:'fr-entry','data-place':place},
   small(id,d.owned[id]||1),h('div',null,
    h('strong',null,task==='capivara'?t('De quem são essas pegadas?','Whose tracks are these?'):
     task?entry.name[+en]:shop?t('Molduras, capas e efeitos','Frames, covers and effects'):t('Coleções de campo','Field collections')),
    h('p',null,task?entry.note[+en]:shop?t('Use Pétalas para dar seu toque à coleção.','Use Petals to make the collection your own.'):
     total+' / '+keys.filter(k=>entries[k].go&&offered(k,d)&&(!k.startsWith('cy-')||d.owned[k])).length+t(' recompensas gratuitas · quatro molduras evolutivas',' free rewards · four growing frames'))),
   h('div',{className:'fr-actions'},task&&h('button',{type:'button',onClick:()=>navigate('trilhas',id)},t('Abrir Trilhas','Open trails')),
    h('button',{type:'button',onClick:()=>open(id)},shop?t('Experimentar','Try on'):t('Ver recompensas','View rewards'))));
 }
 function Hint(){
  const c=current();if(!c?.trailHint||!c.data)return null;
  const {trailHint:id,t,en}=c;
  return h('section',{className:'fr-entry','data-place':'hint'},small(id),
   h('div',null,h('strong',null,entries[id].name[+en]),h('p',null,entries[id].note[+en]),
    h('p',null,t('Escolha Saída livre e use seus próprios equipamentos. A câmera básica basta.','Choose Saída livre with your own gear. The basic camera is enough.'))),
   h('button',{type:'button',onClick:()=>c.open(id)},t('Ver meta','View goal')));
 }
 function Scene({cfg,wear,still=false}){
  const scene=FieldStudio.sceneOf(cfg);
  return h('div',{className:'fs-postcard fr-scene'},
   h(FieldSprites.Pixel,{className:'fs-land',token:scene,draw:()=>fieldPostcard(scene)}),
   h('span',{className:'fs-shadow'}),h(FieldSprites.Character,{cfg:{...cfg,camera:wear.camera},scale:5}),
   h(Art.Layer,{visitor:wear.visitor,effect:wear.effect,scene,still}));
 }
 function Identity({wear,name,en}){
  const c=current();
  return h('div',{className:'fr-identity'},
   h(FieldSprites.Portrait,{akey:wear.avatar,size:60,frame:wear.frame,stage:wear.stage,still:c?.still}),
   h('span',null,h('b',null,name),wear.title&&h('em',null,entries[wear.title]?.name[+en]),
    rivers&&wear.signature&&h(rivers.Signature,{item:wear.signature,still:c?.still})),
   wear.stamp&&small(wear.stamp));
 }
 function Details({wear,en,cfg}){
  const c=current();
  const ids=['visitor','frame','effect','stamp','title','signature','camera','display'].map(k=>wear[k]).filter(k=>Object.hasOwn(entries,k));
  if(!ids.length)return null;
  return h('details',{className:'fr-details'},h('summary',null,en?'How to earn these items':'Como conseguir estes itens'),
   cfg&&h('section',{className:'fr-zoom'},h(Scene,{wear,still:c?.still,cfg})),
   ids.map(k=>h('div',{key:k},small(k,wear.stage),h('span',null,h('b',null,entries[k].name[+en]),' · ',
   ['insetos','borboletas'].includes(k)?(en?'Paste a species, finish a non-practice quiz and photograph a species.':'Cole uma espécie, conclua um quiz fora do treino e fotografe uma espécie.'):
   entries[k].go?entries[k].note[+en]:(en?'Cosmetics shop':'Loja de cosméticos')))));
 }
 // The store lists only cosmetic stock. Achievement-only rewards stay in the gallery.
 function stock(data){
  if(!data?.showShop||!validWallet(data))return [];
  return Object.keys(shop).flatMap(slot=>shop[slot].map(([id])=>entries[id]))
   .filter(({id})=>data.owned[id]||(Number.isSafeInteger(data.prices[id])&&data.prices[id]>0));
 }
 // Use the real local art. These samples have no checkout, inventory or reveal handlers.
 function FinishSample({slot,id,t,still,mini=false}){
  const [turn,replay]=useState(0);
  const opening=slot==='opening';
  if(!opening&&slot!=='display'&&slot!=='mat')
    return h('div',{className:'fr-trim',['data-'+slot]:id},small(id));
  const backs=['agua-quieta','entre-manchas','voo-solar'];
  return h(React.Fragment,null,
   h('span',{key:turn,className:'fr-trim',['data-'+slot]:id,'aria-hidden':true,'data-quiet':still||undefined},
    opening?h(React.Fragment,null,
      h('span',{className:'fr-seal'},
       h('img',{alt:'',src:'brand/packs/arara-fechado-v1.webp',draggable:false}),
       typeof JournalMark==='function'&&h(JournalMark,{className:'ea-pack-band'})),
      h(Art.Burst,{item:id})):
     h('span',{className:'fr-specimens'},backs.map(name=>h('img',{key:name,alt:'',draggable:false,src:'emae/versos/artes/mini/'+name+'.webp'})))),
   opening&&!still&&!mini&&h('button',{type:'button',className:'fr-again',onClick:()=>replay(n=>n+1)},
    h('svg',{width:17,height:17,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,'aria-hidden':true},h('path',{d:'M3 3V10H10M3 10A9 9 0 1 1 4 17'})),
    t('Rever animação','Replay animation')));
 }
 function Gallery({initial,close,inline=false,allowed=true,outfit}){
  const {t,en,data:d,wear,profile,navigate,call,still,reduced,motion,busy,fault}=current();
  const [id,select]=useState(initial),[step,preview]=useState(0),[ask,confirm]=useState(false),[info,say]=useState('');
  const [scene,change]=useState(null),dialog=useRef(),scroller=useRef(),confirmButton=useRef();
  const {slot,name,note,go}=entries[id],own=d.owned[id]||0,using=wear[slot]===id,price=quote(d,id);
  const stage=step||own||1,plant=d.biomes?.[id],progress=d.progress[id],next=plant&&own<5?Math.ceil(plant.total*steps[own]/100):0;
  const available=k=>k.startsWith('cy-')?d.owned[k]:(entries[k].go&&offered(k,d))||quote(d,k)||d.owned[k];
  const tabs=Object.keys(fields).filter(group=>keys.some(k=>entries[k].slot===group&&available(k)));
  const choices=keys.filter(k=>entries[k].slot===slot&&available(k));
  const pic={...wear,[slot]:id,stage:plant||id==='g27frame'?stage:wear.stage};
  const base=FieldStudio.sceneOf(profile.character);
  const cfg={...(outfit||profile.character),scene:scene??outfit?.scene??(pic.effect==='vaga-lumes'&&![2,8].includes(base)?2:base)};
  if(slot==='camera')cfg.mao='camera';
  const trim=['mat','cover','display','opening','reaction'].includes(slot);
  const blocked=!allowed||!validWallet(d)||!d.canBuy||price>d.balance||(slot==='camera'&&!d.camera);
  useEffect(()=>{if(inline)return;const el=dialog.current;el.showModal();return ()=>el.close()},[inline]);
  useEffect(()=>{if(ask)confirmButton.current?.focus()},[ask]);
  React.useLayoutEffect(()=>{if(inline)return;const tab=dialog.current.querySelector('nav [aria-pressed=true]');tab?.scrollIntoView({block:'nearest',inline:'nearest'})},[slot]);
  function pick(k){
   if(busy||ask)return;
   select(k);preview(0);say('');change(null);
   if(scroller.current)scroller.current.scrollTop=0;
  }
  async function act(action){
   if(busy)return;
   const ok=await call(action,id,action==='buy'?price:null);
   confirm(false);
   say(ok?(action==='buy'?t('Compra concluída. Agora você pode equipar.','Purchased. You can equip it now.'):
    action==='remove'?t('Removido do visual.','Removed.'):t('Equipado e salvo.','Equipped and saved.')):'');
  }
  function route(to){if(to==='insetos'){pick(to);return}if(busy)return;close();navigate(to,id)}
  const button=(label,fn,extra={})=>h('button',{type:'button',disabled:busy,onClick:fn,...extra},label);
  const destination=id==='rio-ra'&&d.riverSteps?.[1]&&!d.riverSteps[0]?'quiz':go;
  const goal=to=>({conquistas:t('Abrir Conquistas','Open Achievements'),trilhas:t('Abrir Trilhas','Open trails'),albuns:t('Abrir álbum','Open album'),quiz:t('Jogar quiz','Play quiz'),insetos:t('Ver insetos','See insects')})[to];
  const levels=plant&&h('div',{className:'fr-grow'},
    h('div',{className:'fr-steps'},steps.map((pct,i)=>button(h(React.Fragment,null,small(id,i+1),h('b',null,pct+'%')),()=>preview(i+1),
      {key:pct,'aria-pressed':stage===i+1,'data-has':own>=i+1,'aria-label':phase[i][+en]+' '+pct+'%'+(own>=i+1?t(', obtida',', unlocked'):t(', prévia',', preview')),disabled:ask||busy}))),
    h('div',{className:'fr-stage-info','aria-live':'polite','aria-atomic':true},
     h('strong',null,phase[stage-1][+en],stage>own?t(' · Prévia',' · Preview'):''),
     h('span',null,plant.pasted+' / '+plant.total,t(' coladas',' pasted')),
     plant.total>0&&h('progress',{value:Math.min(plant.pasted,plant.total),max:plant.total,'aria-label':t('Cartas coladas','Cards pasted')}),
     h('span',null,own===5?t('Etapa final','Final stage'):next>plant.pasted?
      (next-plant.pasted===1?t('Falta 1 carta para ','1 card left for '):t('Faltam '+(next-plant.pasted)+' cartas para ',(next-plant.pasted)+' cards left for '))+phase[own][+en]:
      t('Próxima etapa com ','Next stage at ')+next)));
  function bead(k){
   const [a,b]=d.progress[k]||[],n=d.owned[k],cost=quote(d,k);
   return button(h(React.Fragment,null,small(k,n||1),h('span',null,entries[k].name[+en],
    h('small',null,wear[entries[k].slot]===k?t('Em uso','Equipped'):n?(biome[k]?phase[n-1][+en]:cost?t('Já obtido','Owned'):t('Disponível','Owned')):
    cost?cost+t(' Pétalas',' Petals'):b?Math.min(a,b)+' / '+b:k.startsWith('g27')?t('Guardiões de 2027','Guardians of 2027'):t('Broto · 10%','Sprout · 10%')))),
    ()=>pick(k),{key:k,'data-item':k,'aria-pressed':id===k,disabled:ask||busy});
  }
  const prompt=ask?h('div',{className:'fr-check',role:'alertdialog','aria-label':t('Confirmar compra','Confirm purchase')},
    h('strong',null,name[+en]+' · '+price+t(' Pétalas',' Petals')),
    h('p',null,t('Saldo após a compra','Balance after purchase')+' · '+(d.balance-price)+t(' Pétalas',' Petals')),
    h('div',{className:'fr-actions'},button(t('Cancelar','Cancel'),()=>confirm(false),{ref:confirmButton}),
     button(t('Confirmar compra','Confirm purchase'),()=>act('buy'),{className:'fr-primary',disabled:busy||blocked})))
   :h('div',{className:'fr-actions'},
    own?button(using?t('Remover','Remove'):plant?t('Equipar · ','Equip · ')+phase[own-1][+en]:t('Equipar','Equip'),()=>act(using?'remove':'equip'),{className:'fr-primary'}):
    price?button(t('Comprar por ','Buy for ')+price+t(' Pétalas',' Petals'),()=>{say('');confirm(true)},{className:'fr-primary',disabled:busy||blocked}):
    goal(destination)?button(goal(destination),()=>route(destination),{className:'fr-primary'}):null,
    price&&!own&&blocked&&h('small',null,(!allowed||!d.canBuy)?t('Compras indisponíveis nesta conta.','Purchases are unavailable on this account.'):
     slot==='camera'&&!d.camera?t('Adquira a Câmera antes de comprar um acabamento.','Get the Camera before buying a finish.'):t('Faltam '+(price-d.balance)+' Pétalas.','You need '+(price-d.balance)+' more Petals.')));
  const challenge=id==='insetos'?h('div',{className:'fr-bugs'},[
   ['albuns','Besouro · Cole uma espécie','Beetle · Paste a species'],['quiz','Abelha · Complete um quiz fora do treino','Bee · Complete a non-practice quiz'],
   ['trilhas','Borboleta · Fotografe uma espécie','Butterfly · Photograph a species']].map(([to,pt,eg],i)=>button(h(React.Fragment,null,h(Bug,{i}),t(pt,eg),d.insects[i]?' ✓':' ›'),()=>route(to),{key:to,disabled:ask||busy,'data-done':d.insects[i]}))):null;
  const panel=h('div',{className:'fr-main'},
      h('div',{className:'fr-preview'},
       trim?h(FinishSample,{slot,id,t,still,key:id}):h(Scene,{cfg,wear:pic,still}),
       (!inline||slot==='frame')&&!id.startsWith('sol-')&&h(Identity,{wear:pic,name:profile.username,en}),
       !trim&&(!inline||slot==='effect')&&h('div',{className:'fr-scene-tools'},
        button(cfg.scene===2?t('Ver de dia','Daytime'):t('Ver à noite','Nighttime'),()=>change(cfg.scene===2?0:2),{disabled:ask||busy}),
        reduced?h('span',null,t('Movimento reduzido pelo sistema','Reduced motion by system setting')):button(still?t('Ativar movimento','Play'):t('Pausar movimento','Pause'),motion,{disabled:ask||busy}))),
      h('div',{className:'fr-story'},h('small',null,fields[slot][+en]+' · '+(price?(own?t('Já obtido','Owned'):t('Loja','Shop')):t('Conquista gratuita','Free reward'))),
       h('h3',null,name[+en]),
       edition?.phrases[id]&&h('strong',null,'“',edition.phrases[id][+en],'”'),
       h('p',null,note[+en]),levels,
       id==='rio-ra'&&d.riverSteps&&h('p',{className:'rio-steps'},...d.riverSteps.map((ok,i)=>h('span',null,(ok?'✓ ':'○ ')+(i?t('Foto em Trilhas','Trail photo'):t('Quiz','Quiz'))))),
       (id==='rio-mirim'||id==='rio-seis')&&d.riverBiomes&&h('ul',{className:'rio-biomes'},...['Amazônia','Caatinga','Cerrado','Mata Atlântica','Pampa','Pantanal'].map(label=>{
        const target=id==='rio-seis'?1:3,n=Math.min(target,d.riverBiomes[label]||0);
        return h('li',{'data-ready':n===target},t(label,label==='Mata Atlântica'?'Atlantic Forest':label==='Amazônia'?'Amazon':label),h('b',null,(n===target?'✓ ':'')+n+'/'+target))
       })),
       id.startsWith('rio-')&&go&&h('strong',{className:'rio-earned'},t('Exclusivo de conquista','Achievement exclusive')),
       progress&&h('div',{className:'fr-tally'},h('progress',{value:Math.min(...progress),max:progress[1],'aria-label':name[+en]}),h('b',null,Math.min(...progress)+' / '+progress[1])),
       id==='onca'&&h('p',null,(d.jaguar?'✓ ':'○ ')+t('Onça fotografada','Jaguar photo')+' · '+d.prints+t(' na Revista',' published')),
       challenge,
       id==='vaga-lumes'&&![2,8].includes(base)&&h('p',null,t('Para ver as luzes no perfil, salve o cenário Anoitecer ou Manguezal ao luar em Personalizar.','Save Dusk or Moonlit mangroves in Customize to see the lights on your profile.')),
       prompt,
       h('span',{role:'status'},busy?t('Aguarde…','Working…'):info),
       fault&&h('div',{role:'alert'},t('Confira seus itens antes de tentar de novo.','Check your items before trying again.'),
        button(t('Atualizar','Refresh'),()=>call()))));
  if(inline)return h('div',{className:'fr-shop','data-preview':id},panel);
  return h('dialog',{ref:dialog,className:'fr-dialog','aria-label':t('Coleções de campo','Field collections'),
    onCancel:e=>{e.preventDefault();if(!busy)ask?confirm(false):close()}},
    h('header',null,h('h2',null,t('Coleções de campo','Field collections')),
     d.showShop&&validWallet(d)&&h('b',null,d.balance+t(' Pétalas',' Petals')),button('×',close,{'aria-label':t('Fechar','Close')})),
    h('nav',{'aria-label':t('Categorias','Categories')},tabs.map(group=>button(fields[group][+en],
     ()=>pick(keys.find(k=>entries[k].slot===group&&available(k))),{key:group,'aria-pressed':slot===group,disabled:ask||busy}))),
    h('div',{className:'fr-scroll',ref:scroller},
     panel,
     h('div',{className:'fr-grid'},choices.map(bead)),
     themes[id]&&h('section',{className:'fr-theme'},h('h3',null,t('Combine com','Pairs with')),
      h('p',null,t('O desafio libera o selo. As peças da loja são opcionais.','The challenge unlocks a stamp. Shop items are optional.')),
      h('div',{className:'fr-grid'},themes[id].filter(available).map(bead))),
     (plant||go==='albuns')&&h('p',{className:'fr-note'},t('As colagens anteriores contam. Uma carta colada sai da coleção e não volta.','Previous entries count. A pasted card permanently leaves your collection.'))));
 }
 function Bug({i}){
  const path=(d,fill)=>h('path',{d,fill});
  return h('svg',{viewBox:'0 0 36 36',width:32,height:32,stroke:'#203e38',strokeWidth:1.6,'aria-hidden':true},
   path('M17 12L11 4M19 12L25 4M5 15L9 19L27 19L31 15M5 29L9 24H27L31 29','none'),
   i>0&&path('M17 20Q1 -3 3 15Q3 23 12 21Q1 33 14 30L18 23L22 30Q35 33 24 21Q33 23 33 15Q35 -3 19 20Z',i===1?'#e9f8ff':'#64c9e0'),
   h('ellipse',{cx:18,cy:20,rx:[8,6,2][i],ry:11,fill:['#66bd91','#ffc54b','#ede3af'][i]}),
   path(i===0?'M10 16H26M18 16V31':i===1?'M12 17H24M12 21H24M13 25H23':'M4 14L15 20M32 14L21 20','none'),
   h('circle',{cx:18,cy:11,r:3,fill:'#284a40'}));
 }
 // The wire format contains preset IDs only. Visitor art here grants no inventory.
 const greetings=new Map([
  ...Object.entries(edition?.phrases||{}).map(([k,words])=>[k,[k,...words]]),
  ['boa',['beija-flor','Mandou bem!','Nice one!']],
  ['ufa',['capivara','Ufa, por pouco!','That was close!']],
  ['dificil',['quati','Essa foi difícil!','That was tough!']],
  ['aprendi',['coruja','Essa eu não sabia!','I learned something!']],
  ['valeu',['borboletas','Valeu!','Thanks!']],
  ['jogo',['onca','Bom jogo!','Good game!']],
  ['viva',['viva','Aê!','Hooray!']],
  ['uau',['uau','Uau!','Wow!']]
 ]);
 function Signal({game,client,beat,en}){
  const c=current(),mine=c?.wear?.reaction;
  const t=(a,b)=>en?b:a;
  const [available,offer]=useState(false);
  const [mode,setMode]=useState('off'),[open,expand]=useState(false);
  const [rival,receive]=useState(null),[waiting,wait]=useState(false),[error,fail]=useState(false);
  const [busy,lock]=useState(false),writing=useRef(false),seq=useRef(0),muted=useRef(false);
  const active=mode!=='off', ready=mode==='ready', done=beat?.phase==='done';
  const expires=useRef(null);
  async function sync(item){
   const action=!!item;
   if(writing.current||(!action&&(document.hidden||muted.current)))return;
   if(action){
    writing.current=true;lock(true);fail(false);
    muted.current=item==='mute';
    if(muted.current){receive(null);expand(false);setMode('off')}
   }
   const id=++seq.current;
   try{
    const {data,error}=await client.rpc('app_quiz_react',{p_game:game,p_item:item||null});
    if(id!==seq.current)return;
    if(error||typeof data?.enabled!=='boolean')throw Error();
    offer(data.available!==false);
    setMode(data.enabled?(data.ready?'ready':'waiting'):'off');
    if(!data.ready)expand(false);
    clearTimeout(expires.current);
    const show=!muted.current&&data.ready&&greetings.has(data.rival);
    receive(show?data.rival:null);
    if(show)expires.current=setTimeout(()=>receive(null),Math.min(8000,data.ttl??8000));
    if(data.sent){wait(true);expand(false)}
    if(action&&data.wait)fail('wait');
   }catch{
    if(id===seq.current){
     receive(null);
     if(action)fail(item==='mute'?'mute':'retry');
    }
   }finally{if(action){writing.current=false;lock(false)}}
  }
  useEffect(()=>()=>{seq.current++;clearTimeout(expires.current)},[]);
  useEffect(()=>{if(game&&(active||seq.current===0||(!available&&seq.current<3)))sync()},[game,beat]);
  useEffect(()=>{if(waiting){const id=setTimeout(()=>wait(false),8100);return()=>clearTimeout(id)}},[waiting]);
  // The normal room heartbeat slows to 15 s after the score. Catch goodbyes briefly.
  useEffect(()=>{
   if(!active||!done)return;
   const pulse=setInterval(()=>sync(),3800);
   const stop=setTimeout(()=>clearInterval(pulse),60000);
   return ()=>{clearInterval(pulse);clearTimeout(stop)};
  },[active,done]);
  if(!game||!available)return null;
  function bubble(key){
   const [art,pt,english]=greetings.get(key);
   return h(React.Fragment,null,small(art),t(pt,english));
  }
  const choices=['boa','ufa','dificil','aprendi','valeu','jogo'];
  if(mine==='uau'||mine==='viva'||Object.hasOwn(edition?.phrases||{},mine))choices.unshift(mine);
  return h('section',{className:'fr-signals','aria-label':t('Reações da dupla','Duel reactions')},
   ready&&h('button',{type:'button',disabled:busy||waiting,'aria-expanded':open,onClick:()=>expand(!open)},
    small('beija-flor'),waiting?t('Enviada!','Sent!'):open?t('Fechar reações','Close reactions'):t('Reagir','React')),
   mode==='waiting'&&h('small',null,t('Aguardando a outra pessoa ativar.','Waiting for the other player to opt in.')),
   h('button',{type:'button',disabled:busy,onClick:()=>sync(active||error==='mute'?'mute':'enable')},
    active?t('Silenciar','Mute'):error==='mute'?t('Confirmar silêncio','Retry mute'):t('Ativar reações neste duelo','Enable reactions for this duel')),
   h('span',{role:'status','aria-live':'polite','aria-atomic':true},
    error==='mute'?t('Silenciado aqui. Confirme ao reconectar.','Muted here. Retry when online.'):
    error==='wait'?t('Espere alguns segundos.','Wait a few seconds.'):
    error?t('Não foi possível concluir. Tente de novo.','Could not complete. Try again.'):
    rival&&h(React.Fragment,null,t('Do outro lado','Opponent'),bubble(rival))),
   ready&&open&&h('div',{className:'fr-choices'},
    choices.map(k=>h('button',{key:k,type:'button',disabled:busy||waiting,onClick:()=>sync(k)},bubble(k))),
    h('small',null,t('Uma reação a cada 8 segundos.','One reaction every 8 seconds.'))));
 }
 return {useNews:()=>useContext(noticeContext),FinishSample,Provider,Entry,Wallet,stock,fields,ShopPreview:Gallery,validWallet,Hint,Details,Scene,Identity,Signal,useWear,useDisplays,current,notify,entries};
})();
