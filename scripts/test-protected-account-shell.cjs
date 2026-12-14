// Runs the actual access policy and shell functions in a minimal React test harness.
// No network, production credentials, DOM/browser or real accounts.
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const source=fs.readFileSync('app.min.js','utf8');
const section=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return source.slice(a,b)};
const shell=section('/* WL_ACCOUNT_ACCESS_BEGIN */','function AuthCallback(');
const instructions=section('function InstructionsTab(','function WelcomeDialog(');
const modal=section('function CardModal(','function Card(');
const family=section('/* WL_FAMILY_AUTH_BEGIN */','/* WL_FAMILY_AUTH_END */');
const consent=section('function ConsentGate(','function AlphaWelcome(');
const flags=['play_allowed','show_purchases','allow_purchases','allow_random_pack','can_use_shop','can_spend_coins','can_use_market','can_trade'];
const adult={account_mode:'verified_adult',is_child:false,show_ranked:true,allow_ranked:true,...Object.fromEntries(flags.map(k=>[k,true]))};
const protectedAccess={account_mode:'protected',is_child:true,...Object.fromEntries(flags.map(k=>[k,false])),play_allowed:true};
const fakeReact={Fragment:'Fragment',createElement:(type,props,...children)=>({type,props:props||{},children}),useContext:()=>null,useLayoutEffect:()=>{}};
const components=['HeaderPhoto','WildLensMark','Avatar','LangToggle','NewsModal','AvatarPicker','AtlasNav','RevistaFeature','WeatherNotice','AlbumGoalToday','HojeTab','DiscoveryDiaryHub','NotebookCollection','FieldNotebookPractice','HomeTab','SpeciesTab','FieldNotebook','JogarTab','MarketTab','TradesTab','FieldExpedition','QuizTab','AchievementsTab','RankingTab','PlayerCollectionPage','FieldAlbums','ApoiadorTab','PackShop','VisualCosmetics','SettingsTab','FeedbackTab','AdminTab','SobreTab','GameFooter','AlphaWelcome','WelcomeDialog','AccessPending','NDAGate','CardFace','CardBack','AttrIcon'];
const list=(x,predicate)=>{const out=[];function walk(v){if(Array.isArray(v)){v.forEach(walk);return}if(v&&typeof v==='object'&&'type'in v){if(predicate(v))out.push(v);v.children.forEach(walk)}}walk(x);return out};
const flatText=x=>{if(Array.isArray(x))return x.map(flatText).join(' ');if(x&&typeof x==='object'&&'children'in x)return flatText(x.children);return typeof x==='string'||typeof x==='number'?String(x):''};
function setup({page='hoje',access=protectedAccess,lang='pt',admin=true}={}){
 let n=0;const writes=[],effects=[];
 const state=[false,false,page,'',{username:'fixture',character:null,nda_accepted_at:'2026-12-02',nda_version:'2026-12-02',soft_currency:777,education_points:42},admin,access,4,{level:1,xp_need:0},false,null,'ranking',null,false,null];
 const env={React:fakeReact,useState:init=>{const k=n++;return [k<state.length?state[k]:(typeof init==='function'?init():init),value=>writes.push([k,value])]},useEffect:f=>effects.push(f),useRef:x=>({current:x}),
  URLSearchParams,window:{location:{search:''}},document:{hidden:false},localStorage:{getItem:()=>null,setItem:()=>{}},MOTTO:'test',tr:(_lang,k)=>k,useFieldWeather:()=>null,usePublishedNews:()=>[],db:{auth:{signOut(){}}},NotebookView:{},rarityOf:()=>({color:'#fff'}),rarityLabel:()=>'',ATTR_ORDER:[],notebookDetails:()=>null,attrUnitLabel:()=>'',scrapOf:()=>3};
 for(const component of components)env[component]=component;
 const ctx=vm.createContext(env);
 const api=vm.runInContext(shell+'\n'+instructions+'\n'+modal+'\n'+family+'\n'+consent+'\n({validFamilyStatus,FamilyPanel,FamilyGateScreen,ConsentGate,WLAccountAccess,Main,ProtectedTodayTab,ProtectedAboutTab,InstructionsTab,CardModal,NaturalistStarter,validStarterPreview,validStarterReceipt,NaturalistProgress,validNaturalistList,validNaturalistDetail})',ctx);
 return {api,ctx,writes,effects,render:()=>api.Main({session:{user:{id:'fictional-id'}},lang,setLang(){}})};
}
test('all required server flags must be boolean true, account must be explicitly verified adult',()=>{
 const {api}=setup(),p=api.WLAccountAccess;
 assert.equal(p.normalize(adult).commercial,true);
 for(const k of flags){const x={...adult};delete x[k];assert.equal(p.normalize(x).commercial,false,k);assert.equal(p.normalize({...adult,[k]:'true'}).commercial,false,k)}
 for(const x of [undefined,null,{},protectedAccess,{show_purchases:true,allow_purchases:true},{...adult,is_child:true},{...adult,account_mode:'protected'}])assert.equal(p.normalize(x).commercial,false);
 assert.equal(p.normalize({...adult,allow_ranked:false}).allowRanked,false);
});
test('protected shell hides all commercial navigation, balance and alpha offer',()=>{
 const {render}=setup();const tree=render();const nav=list(tree,x=>x.type==='AtlasNav')[0];
 const keys=nav.props.items.flatMap(group=>group.items?Array.from(group.items,x=>x.key):[group.key]);
 for(const key of ['pacotes','loja','mercado','trocas','apoiador','ranking','admin'])assert.ok(!keys.includes(key),key);
 for(const key of ['expedition','especies','quiz','jogar','caderno','colecao','albuns','conta'])assert.ok(keys.includes(key),key);
 assert.ok(!flatText(tree).includes('777'));const player=nav.props.account(()=>{});assert.ok(!flatText(player).includes('777'));assert.ok(flatText(player).includes('42'));
 assert.equal(list(tree,x=>x.type==='HojeTab').length,0);
 assert.equal(list(tree,x=>x.type.name==='ProtectedTodayTab').length,1);
 assert.equal(list(tree,x=>x.type==='AlphaWelcome').length,0);
});
test('verified adult retains ordinary navigation, balance and existing homepage',()=>{
 const tree=setup({access:adult}).render();
 const nav=list(tree,x=>x.type==='AtlasNav')[0];
 assert.ok(nav.props.items.some(x=>x.key==='loja'));
 assert.ok(flatText(nav.props.account(()=>{})).includes('777'));
 assert.equal(list(tree,x=>x.type==='HojeTab').length,1);
 assert.equal(list(tree,x=>x.type==='AlphaWelcome').length,1);
});
test('every restricted direct page and navigation callback fail closed, including legacy access payload',()=>{
 for(const page of ['pacotes','mercado','loja','trocas','apoiador','ranking','jogador','admin','unknown']){
  const {render,writes}=setup({page,access:{play_allowed:true,show_purchases:true,allow_purchases:true,allow_ranked:true}});
  const tree=render(),main=list(tree,x=>x.type==='main')[0],nav=list(tree,x=>x.type==='AtlasNav')[0];
  assert.equal(main.props['data-view'],'hoje',page);
  nav.props.pick(page);assert.deepEqual(writes.at(-1),[2,'hoje']);
  nav.props.pick('quiz');assert.deepEqual(writes.at(-1),[2,'quiz']);
 }
});
test('collection retains album and individual card actions without commercial controls',()=>{
 const tree=setup({page:'colecao'}).render();
 const home=list(tree,x=>x.type==='HomeTab')[0];
 assert.equal(home.props.protectedMode,true);assert.equal(home.props.canBuy,false);assert.equal(home.props.showBuy,false);
 assert.equal(home.props.showExchange,false);assert.equal(home.props.coins,0);
 const verified=setup({page:'colecao',access:adult}).render();
 assert.equal(list(verified,x=>x.type==='HomeTab')[0].props.canBuy,true);
});
test('protected instructions exclude pack topic but preserve learning topics',()=>{
 const {api,ctx}=setup();
 ctx.useState=init=>[typeof init==='function'?init():init,()=>{}];
 const tree=api.InstructionsTab({lang:'pt',protectedMode:true,onNavigate(){},onReplay(){}});
 assert.equal(list(tree,x=>x.props['data-topic']==='packs').length,0);
 assert.equal(list(tree,x=>x.props['data-topic']==='explore').length,1);
 const full=api.InstructionsTab({lang:'pt',protectedMode:false,onNavigate(){},onReplay(){}});
 assert.equal(list(full,x=>x.props['data-topic']==='packs').length,1);
});
test('protected card modal keeps paste action and removes return action',()=>{
 const {api,ctx}=setup();
 ctx.useState=init=>[typeof init==='function'?init():init,()=>{}];
 const c={common_name:'Fixture animal',scientific_name:'Fixture species',rarity_tier:'comum',attributes:{}};
 const modal=api.CardModal({c,onClose(){},manage:true,onPaste(){},onRelease:null,lang:'en'});
 assert.ok(flatText(modal).includes('Paste into album'));
 assert.ok(!flatText(modal).includes('Return card'));
 const adultModal=api.CardModal({c,onClose(){},manage:true,onPaste(){},onRelease(){},lang:'en'});
 assert.ok(flatText(adultModal).includes('Return card'));
});
test('protected Today only offers learning and collection destinations in both languages',()=>{
 const {api}=setup();
 for(const lang of ['pt','en']){
  const routes=[];
  const tree=api.ProtectedTodayTab({lang,onNavigate:r=>routes.push(r)});
  for(const b of list(tree,x=>x.type==='button'))b.props.onClick();
  assert.deepEqual(routes,['expedition','quiz','jogar','colecao']);
 }
});

const starterFixture=(suffix="a")=>({state:"available",version:"starter-v1:"+suffix.repeat(32),cards:Array.from({length:5},(_,i)=>({species_id:"species-"+i,common_name:"Animal "+i,biome:"Biome "+i,attributes:[{key:"mass",value:5,unit:"kg"},{key:"length",value:12,unit:"cm"},{key:"lifespan",value:4,unit:"years"}]}))});
test("starter manifest must name five distinct species and three distinct fixed attributes",()=>{
 const {api}=setup(),valid=starterFixture();
 assert.equal(api.validStarterPreview(valid),true);
 const bad=starterFixture();bad.cards[1].species_id=bad.cards[0].species_id;
 assert.equal(api.validStarterPreview(bad),false);
 const invalidAttributes=starterFixture();invalidAttributes.cards[0].attributes[1].key="mass";
 assert.equal(api.validStarterPreview(invalidAttributes),false);
 assert.equal(api.validStarterPreview({...valid,version:"wrong"}),false);
 assert.equal(api.validStarterReceipt({state:"claimed",card_ids:["a","b","c","d","d"]}),false);
});
test("starter claim has explicit confirmation, double-click guard and refresh without auto-claim",async()=>{
 const {api,ctx}=setup();const states=[],refs=[],effects=[],calls=[],routes=[];let i=0,j=0,changes=0;
 const initial=starterFixture(),updated={...starterFixture("b"),state:"refresh"};
 ctx.useState=init=>{const k=i++;if(!(k in states))states[k]=typeof init==="function"?init():init;return [states[k],v=>{states[k]=typeof v==="function"?v(states[k]):v}]};
 ctx.useRef=init=>{const k=j++;return refs[k]??(refs[k]={current:init})};
 ctx.useEffect=f=>effects.push(f);
 ctx.db={rpc:async(name,args)=>{calls.push([name,args]);if(args.p_action==="status")return {data:initial};if(args.p_version===initial.version)return {data:updated};return {data:{state:"claimed",card_ids:["a","b","c","d","e"]}}}};
 function render(){i=0;j=0;effects.length=0;return api.NaturalistStarter({lang:"en",userId:"qa",onChanged:()=>{changes++},onNavigate:page=>routes.push(page)})}
 assert.equal(render(),null);const dispose=effects[0]();await new Promise(r=>setImmediate(r));
 let tree=render();assert.equal(list(tree,x=>x.type==="summary").length,5);
 assert.equal(calls.length,1);let btn=list(tree,x=>x.type==="button")[0];
 const pending=btn.props.onClick();btn.props.onClick();await pending;
 assert.equal(calls.length,2);assert.equal(calls[1][1].p_version,initial.version);
 tree=render();assert.match(flatText(tree),/Review it before confirming again/);assert.equal(changes,0);
 await list(tree,x=>x.type==="button")[0].props.onClick();
 assert.equal(calls.length,3);assert.equal(calls[2][1].p_version,updated.version);
 tree=render();assert.equal(tree.props["data-naturalist-starter"],"complete");assert.equal(changes,1);
 list(tree,x=>x.type==="button").forEach(x=>x.props.onClick());
 assert.deepEqual(routes,["colecao","jogar"]);dispose();
});

test("protected expedition mounts deterministic trails while adult expedition remains unchanged",()=>{
 const protectedTree=setup({page:"expedition"}).render();
 assert.equal(list(protectedTree,x=>x.type==="FieldExpedition").length,0);
 assert.equal(list(protectedTree,x=>x.type.name==="NaturalistProgress").length,1);
 const verifiedTree=setup({page:"expedition",access:adult}).render();
 assert.equal(list(verifiedTree,x=>x.type==="FieldExpedition").length,1);
 assert.equal(list(verifiedTree,x=>x.type.name==="NaturalistProgress").length,0);
});
test("progress validates unique slots, exact species/biome, approved photo origin and known options",()=>{
 const {api}=setup(),slot={species_id:"s1",common_name:"Animal",biome:"Pampa",state:"available"};
 assert.equal(api.validNaturalistList({state:"ready",slots:[slot]}),true);
 assert.equal(api.validNaturalistList({state:"ready",slots:[slot,slot]}),false);
 assert.equal(api.validNaturalistList({state:"ready",slots:[{...slot,state:"purchase"}]}),false);
 const card={...slot,scientific_name:"Fixture animalis",family:"Fixtureidae",
  photo_url:"https://jpwaszlegloctkrfvpca.supabase.co/storage/v1/object/public/fotos/fixture.webp",photographer:"Fixture",
  attributes:[{key:"mass",value:1,unit:"kg"},{key:"length",value:10,unit:"cm"},{key:"lifespan",value:2,unit:"years"}],
  questions:[{key:"scientific_name",options:["Fixture animalis","Other animalis","Third animalis"]},{key:"family",options:["Fixtureidae","Otheridae","Thirdidae"]}]};
 const valid={state:"available",kind:"album",version:"naturalist-v1:"+"a".repeat(32),card};
 assert.equal(api.validNaturalistDetail(valid,slot),true);
 for(const bad of [{...card,biome:"Pantanal"},{...card,species_id:"other"},{...card,photographer:""},{...card,photo_url:"https://third-party.invalid/photo.webp"},{...card,questions:[card.questions[0],{key:"family",options:["Otheridae","Anotheridae","Thirdidae"]}]}])assert.equal(api.validNaturalistDetail({...valid,card:bad},slot),false);
 assert.equal(api.validNaturalistDetail({...valid,version:"wrong"},slot),false);
});

test("a pending or revoked family authorization stops the shell, and missing capability fails closed",()=>{
 const pending=setup({access:{...protectedAccess,play_allowed:false}}).render();
 assert.equal(pending.type.name,"FamilyGateScreen");
 assert.equal(list(pending,x=>x.type==="AtlasNav").length,0);
 const unknown=setup({access:{show_purchases:true,allow_purchases:true}}).render();
 assert.equal(unknown.type,"AccessPending");
 assert.equal(unknown.props.failed,true);
 const {api}=setup();
 assert.equal(api.WLAccountAccess.normalize({...adult,play_allowed:false}).commercial,false);
});
test("family status validates the complete server response and rejects fabricated states",()=>{
 const {api}=setup();
 const valid={can_create:false,can_redeem:false,my_request:{request_id:"request",state:"awaiting_proof"},managed:[]};
 assert.equal(api.validFamilyStatus(valid),true);
 assert.equal(api.validFamilyStatus({...valid,my_request:{request_id:"request",state:"verified_adult"}}),false);
 assert.equal(api.validFamilyStatus({...valid,can_create:"true"}),false);
 assert.equal(api.validFamilyStatus({...valid,managed:[{request_id:"x",state:"active",username:null}]}),true);
 assert.equal(api.validFamilyStatus({...valid,managed:[{request_id:"x",state:"active",username:{birth_date:"fixture"}}]}),false);
});

test('protected notebook mounts only individual practice, adult notebook retains online mode',()=>{
 const p=setup({page:'caderno'}).render(),a=setup({page:'caderno',access:adult}).render();
 assert.equal(list(p,x=>x.type==='FieldNotebookPractice').length,1);
 assert.equal(list(p,x=>x.type==='FieldNotebook').length,0);
 assert.equal(list(a,x=>x.type==='FieldNotebook').length,1);
 assert.equal(list(a,x=>x.type==='FieldNotebookPractice').length,0);
});
test('individual notebook uses exact species, legal habitats, compatible support and bounded local actions',()=>{
 const text=fs.readFileSync('field-notebook.js','utf8');
 const ctx=vm.createContext({React:fakeReact});
 const i=text.indexOf('/* WL_NOTEBOOK_PRACTICE_BEGIN */'),j=text.indexOf('/* WL_NOTEBOOK_PRACTICE_END */');
 const a=text.indexOf('function fieldDeckRule('),b=text.indexOf('function fieldDeckProfile(',a);
 assert.ok(i>=0&&j>i&&a>=0&&b>a);
 const api=vm.runInContext(text.slice(0,b)+'\n'+text.slice(i,j)+'\n({notebookPracticeStart,notebookPracticeMove})',ctx);
 const cards=[{card_id:'a',species_id:'s1',habitats:['Lagoa'],ability:'lagoon'},{card_id:'b',species_id:'s2',habitats:['Rio'],ability:'search'},{card_id:'c',species_id:'s3',habitats:['Mata ciliar'],ability:'forest'}];
 const start=api.notebookPracticeStart(cards);assert.ok(start);
 assert.equal(api.notebookPracticeStart([cards[0],{...cards[0],card_id:'copy'},cards[2]]),null);
 assert.equal(api.notebookPracticeMove(start,{kind:'play',card:'a',site:'Rio'}),start);
 let s=api.notebookPracticeMove(start,{kind:'play',card:'a',site:'Lagoa'});assert.equal(s.step,1);
 assert.equal(api.notebookPracticeMove(s,{kind:'play',card:'a',site:'Lagoa'}),s);
 s=api.notebookPracticeMove(s,{kind:'support',site:'Lagoa'});assert.equal(s.support,0);
 s=api.notebookPracticeMove(s,{kind:'photo',site:'Lagoa'});assert.equal(s.points,3);
 assert.equal(api.notebookPracticeMove(s,{kind:'photo',site:'Lagoa'}),s);
 s=api.notebookPracticeMove(s,{kind:'play',card:'b',site:'Rio',search:true});assert.equal(s.support,1);assert.equal(s.reserve,false);
 assert.equal(api.notebookPracticeMove(s,{kind:'draw'}),s);
 for(let n=s.step;n<10;n++)s=api.notebookPracticeMove(s,{kind:'pass'});
 assert.equal(s.step,10);assert.equal(api.notebookPracticeMove(s,{kind:'photo',site:'Rio'}),s);
 assert.equal(start.step,0);assert.equal(Object.keys(start.hand).length,3);
});

test('support preview is gated, localized, interactive and has four distinct vector insignia',()=>{
 const sectionSource=section('function SupportInsignia(','function SobreTab(');
 let selection=0,seq=0;
 const React={...fakeReact,useState:()=>[selection,v=>{selection=v}],useId:()=>':r'+(++seq)+':',cloneElement:(n,p)=>({...n,props:{...n.props,...p}})};
 const api=vm.runInNewContext(sectionSource+'\n({SupportInsignia,ApoiadorTab})',{React});
 for(const allowed of [undefined,false,null,'true',1])assert.equal(api.ApoiadorTab({lang:'pt',allowed}),null);
 const protectedTree=setup({page:'apoiador',access:protectedAccess}).render();
 assert.equal(list(protectedTree,x=>x.type==='ApoiadorTab').length,0);
 const adultTree=setup({page:'apoiador',access:adult}).render();
 assert.equal(list(adultTree,x=>x.type==='ApoiadorTab')[0].props.allowed,true);
 for(const lang of ['pt','en']){
  selection=0;
  let tree=api.ApoiadorTab({lang,allowed:true});
  const buttons=list(tree,x=>x.type==='button');
  assert.equal(buttons.length,4);
  const icons=list(tree,x=>x.type===api.SupportInsignia);
  assert.equal(icons.length,5);
  const svgs=icons.map(x=>api.SupportInsignia(x.props));
  const paths=svgs.slice(0,4).map(x=>list(x,n=>n.type==='path')[0].props.d);
  assert.equal(new Set(paths).size,4);
  const ids=svgs.flatMap(x=>list(x,n=>n.props.id).map(n=>n.props.id));
  assert.equal(new Set(ids).size,10);
  for(let i=0;i<4;i++){
   buttons[i].props.onClick();
   tree=api.ApoiadorTab({lang,allowed:true});
   assert.equal(list(tree,x=>x.type==='button'&&x.props['aria-pressed']).length,1);
   assert.equal(list(tree,x=>x.type==='button')[i].props['aria-pressed'],true);
   assert.equal(list(tree,x=>x.type===api.SupportInsignia).at(-1).props.tier.index,i);
  }
  assert.doesNotMatch(flatText(tree),/extra free pack|monthly extra pack|pacote extra|valor: em breve|early access/i);
  assert.equal(list(tree,x=>['a','form','input'].includes(x.type)).length,0);
 }
 assert.equal(api.ApoiadorTab({lang:'pt',allowed:false}),null);
});

test('protected achievements allow pure cosmetics only and retain mixed historical rewards',()=>{
 const data=[
  {id:'pure',title:'Pure cosmetic',unlocked:true,claimed:false,reward_currency:0,reward_avatar_key:'avatar'},
  {id:'mixed',title:'Mixed reward',unlocked:true,claimed:false,reward_currency:5,reward_avatar_key:'mixed'},
  {id:'pack',title:'Pack reward',unlocked:true,claimed:false,reward_currency:0,reward_pack_id:'pack',reward_avatar_key:'pack'},
  {id:'coins',title:'Coin reward',unlocked:true,claimed:false,reward_currency:15},
  {id:'historical',title:'Historical reward',unlocked:true,claimed:true,reward_currency:10,reward_avatar_key:'historic'}
 ];
 let index=0;
 const render=(protectedMode,lang)=>{index=0;const context={React:fakeReact,useState:initial=>[[data,false,''][index++],()=>{}],useEffect:()=>{}};
 const fn=vm.runInNewContext(section('function AchievementsTab(','function HojeTab(')+'\nAchievementsTab',context);
 return fn({lang,protectedMode})};
 for(const lang of ['pt','en']){
  const safe=render(true,lang),cards=list(safe,n=>n.props.className==='ach');
  assert.equal(cards.length,5);
  assert.deepEqual(cards.filter(c=>list(c,n=>n.type==='button').length).map(c=>c.props.key),['pure']);
  assert.doesNotMatch(flatText(safe),/\b(?:moedas|coins|pacote|pack)\b\s*\d|\d+\s*(?:moedas|coins|pacote|pack)/i);
  assert.match(flatText(cards.at(-1)),/claimed|resgatada/);
  assert.equal(list(render(false,lang),n=>n.type==='button').length,5);
 }
});
