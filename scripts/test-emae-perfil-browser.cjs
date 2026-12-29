const openTools=require('./ra01-organizar.cjs');
// HTML e estilos reais. Sessão, perfis e recompensas inteiramente locais.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS,photos=process.env.WL_PROFILE_PHOTOS;
function profileService(){
 const api=window.supabase.createClient(),from=api.from,rpc=api.rpc,auth=api.auth.getSession;
 const data=window.playerTest={events:[],calls:[],name:'Luísa Martins',visible:false,character:{body:'fem',outfit:'colete',cabeca:'bone',mao:'camera',olhos:'none'},
  medals:['field','photo'],children:[{id:'child-1',username:'Bia',show_purchases:true,allow_purchases:false,show_ranked:false,allow_ranked:false}],
  unlocked:['a','c','e','f'],claimed:['f'],catalog:[
   ['a','De olho na mata','Colecione 10 espécies de um bioma.',10,10,'bioma','biome_species_any','bronze',50],
   ['b','Conhecimento de campo','Alcance 200 pontos de conhecimento.',200,138,'saber','knowledge_rank','prata',80],
   ['c','Pelos caminhos do Brasil','Descubra metade das espécies da coleção.',50,54,'colecao','species_percent','prata',0,'pack'],
   ['d','Um álbum quase completo','Registre todas as espécies do catálogo.',55,30,'especie','completionist','ouro',0,'pack'],
   ['e','Primeiras descobertas','Marque presença em três dias diferentes.',3,3,null,null,null,0,null,'ins_saber'],
   ['f','Passos de naturalista','Alcance 100 pontos de conhecimento.',100,138,'saber','knowledge_rank','bronze',40],
   ['g','Família reunida','Complete uma família da coleção.',1,0,'familia','family_complete_any','ouro',0],
   ['h','Rumo ao topo','Chegue a 1.400 pontos na arena.',1400,1230,'arena','ranked_rating','prata',70]
  ].map(([id,title,description,target_value,progress,insignia_icon,condition_type,insignia_tier,reward_currency,reward_pack_id,reward_avatar_key])=>
   ({id,title,description,target_value,progress,is_insignia:!!insignia_icon,insignia_icon,condition_type,insignia_tier,reward_currency,reward_pack_id,reward_avatar_key}))};
 const inventory=()=>[1,0,2,7,5].map((i,k)=>({...landingGalleryCards[i],image_url:'/picture/'+i,card_id:'c'+k,species_id:'s'+i,serial_number:15+k,max_supply:250,frame_key:['jade','kraft','film',null,'sun'][k]}));
 api.auth.getSession=async()=>{const result=await auth();result.data.session.user.email='jogador@example.test';return result};
 api.auth.updateUser=async({password,email},options)=>{
  data.events.push([password?'password':'email',options?.emailRedirectTo||null]);
  await new Promise(r=>setTimeout(r,65));return data.reject?{error:{message:'Falha simulada'}}:{data:{}};
 };
 api.from=table=>{
  const q=from(table),original=q.then,select=q.select;
  let columns;
  q.select=s=>{columns=s;return select(s)};
  q.then=(resolve,reject)=>original(result=>{
   if(table==='v_education_ranking')result.data=[{user_id:'public-test',username:'Marina',education_points:165,posicao:1}];
   if(table==='profiles'){
    if(columns==='cards_public'&&data.failPrivacy)return resolve({error:{message:'offline'}});
    result.data={...result.data,username:data.name,education_points:138,cards_public:data.visible,character:data.character};
   }
   if(table==='achievements'){
    if(data.failList)return resolve({error:{message:'offline'}});
    result.data=data.empty?[]:data.catalog;
   }
   if(table==='user_achievements')result.data=data.catalog.map(c=>({achievement_id:c.id,progress:c.progress,unlocked_at:data.unlocked.includes(c.id)?'ok':null,claimed_at:data.claimed.includes(c.id)?'ok':null}));
   return resolve(result);
  },reject);
  return q;
 };
 api.rpc=async(name,args={})=>{
  data.calls.push(name);
  if(name==='app_my_summary')return {data:[{total_cards:80,distinct_species:30,total_species:55}]};
  if(name==='app_achievements_to_claim')return {data:data.unlocked.filter(id=>!data.claimed.includes(id)).length};
  if(name==='app_family_children')return data.failFamily?{error:{message:'offline'}}:{data:data.children.map(c=>({...c}))};
  if(name==='app_my_character')return {data:{character:data.character,items:['comum','colete','camera','bone','poncho'].map((key,i)=>({key,owned:true,slot:['outfit','outfit','mao','cabeca','outfit'][i],name:['Roupa comum','Colete','Câmera','Boné','Poncho'][i]}))}};
  if(name==='app_my_avatars')return {data:['av1','av2','av3','av4','lvl10','ins_saber'].map((key,i)=>({key,name:['Mata','Cerrado','Rio','Céu','Marco nível 10','Sábio'][i],owned:i<4,selected:i===0,category:i<4?'base':i===4?'level':'insignia'}))};
  if(name==='app_public_profile')return data.failProfile?{error:{message:'offline'}}:{data:{ok:true,user_id:'fixture',username:args.p_username,character:data.character,account_level:3,distinct_species:30,total_species:55,knowledge_pos:14,education_points:138,ranked_rating:1230,arena_pos:21,
   is_me:!data.other,cards_public:data.visible,insignias:data.catalog.filter(c=>data.unlocked.includes(c.id)&&c.is_insignia).map(c=>({title:c.title,description:c.description,tier:c.insignia_tier,icon:c.insignia_icon})),
   seals:data.medals.map(code=>({code})),owned_seals:['alpha','photo','field','quiz'],showcase:inventory().slice(0,3)}};
  if(name==='app_player_cards')return data.failCards?{error:{message:'offline'}}:{data:inventory()};
  if(!['app_set_username','app_choose_seals','app_claim_all_achievements','app_claim_achievement','app_set_cards_public','app_family_set_control','app_family_create_invite','app_family_unlink','app_family_redeem_invite','app_set_character','app_set_avatar'].includes(name))return rpc(name,args);
  data.events.push([name,args]);await new Promise(r=>setTimeout(r,75));
  if(data.reject)return {error:{message:'Falha simulada'}};
  if(data.refused)return {data:{ok:false,reason:'codigo_invalido'}};
  if(name==='app_set_username')data.name=args.p_username;
  if(name==='app_set_cards_public')data.visible=args.p_on;
  if(name==='app_choose_seals')data.medals=args.p_picks;
  if(name==='app_set_character')data.character=args.p_character;
  if(name==='app_family_set_control')data.children[0][args.p_key]=args.p_value;
  if(name==='app_family_unlink')data.children=[];
  if(name==='app_claim_achievement')data.claimed.push(args.p_achievement_id);
  if(name==='app_claim_all_achievements')data.claimed=data.unlocked.slice();
  if(data.breakAfterClaim)data.failList=true;
  return {data:{ok:true,code:'EXEMPLO',claimed:2,currency:50,character:data.character}};
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:860},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  const writes=[],errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await routeApp(page,writes,profileService);
  await page.route(origin+'/picture/*',r=>photos?
    r.fulfill({path:path.resolve(photos,r.request().url().split('/').pop()+'.jpg')}):
    r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#519575"/></svg>'}));
  const q=s=>page.locator(s),button=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{
   if(!out)return;
   await page.waitForTimeout(130);
   await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  };
  const fit=async width=>{
   await page.setViewportSize({width,height:width===320?675:850});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const issues=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    'main button:not(.tcard *, .fs-scene),.ea-personal,.ea-award,.ea-access-grid,.ea-seal-dialog,.ea-seal-dialog button,.fs-preview,.fs-layout,.ea-child,.ea-distinction,.ea-name,.ea-identity,.ea-stats dt,.fs-modal[open],.atlas-flyout[open]')]
    .filter(n=>n.getClientRects().length&&(n.scrollWidth>n.clientWidth+1||(n.matches('.ea-personal button:not(.ea-portrait)')&&n.scrollHeight>n.clientHeight+1))).map(n=>[n.className,n.clientWidth,n.scrollWidth]));
   assert.deepEqual(issues,[],'width '+width+': '+JSON.stringify(issues));
   assert.deepEqual(errors,[]);
  };
  const widths=[1366,1024,851,850,768,390,360,320];
  const sizes=async key=>{
   for(const width of widths){
    await fit(width);
    if([1366,390,320].includes(width))await shot(key+width);
   }
   await fit(1366);
  };
  const events=()=>page.evaluate(()=>playerTest.events);
  const double=el=>el.evaluate(node=>{node.click();node.click()});
  const go=async(group,pattern,view)=>{
   const btn=q('.ea-tabs [data-group='+group+']');
   await btn.click();
   if(group!=='colecao')await q('.ea-hub').getByRole('button',{name:pattern}).click();
   else await q('.ea-segments [aria-current]').filter({hasText:pattern}).waitFor();
   await q('main[data-view='+view+']').waitFor();
   assert.equal(await q('.wl-highlights,.cs-shortcut').count(),0);
  };
  const account=()=>go('mais',/^Meu perfil/,'conta');
  const escape=async selector=>{await page.keyboard.press('Escape');await q(selector).waitFor({state:'detached'})};
  const toggle=q('.ea-privacy [role=switch]');
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await page.evaluate(()=>document.fonts.ready);
  await q('.ea-player .fs-avatar').tap();await toggle.waitFor();
  await button('Acesso').click();await fit(390);
  await q('.ea-player bdi').tap();
  await q('.ea-account [data-page=profile][aria-pressed=true]').waitFor();
  await toggle.waitFor();await fit(1366);
  await sizes('profile');
  await button('Instalar app').tap();
  await q('.ea-account emae-instalar dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  assert.deepEqual(await events(),[]);
  await fit(851);await fit(1366);
  await button('Personalizar').click();await q('.fs-item').first().waitFor();await sizes('character');
  await button('Avatares').click();await q('.fs-face').first().waitFor();await fit(320);await shot('avatars');
  await q('.fs-face').filter({hasText:'Nível 10'}).tap();
  assert.match(await q('.fs-portrait-detail').innerText(),/Alcance o nível 10\./);
  await escape('.fs-modal');await fit(1366);
  assert.ok(await button('Personalizar').evaluate(el=>el===document.activeElement));
  await button('Ver insígnias').focus();await page.keyboard.press('Enter');await q('.ea-ladder').first().waitFor();
  await fit(320);await shot('badges');await escape('.ea-field-dialog');
  await button('Escolher selos').tap();await q('.ea-seal-dialog').waitFor();await fit(320);await shot('seals');
  const seals=q('.ea-seal-dialog input');
  assert.equal(await q('.ea-seal-option').first().evaluate(el=>getComputedStyle(el).display),'flex');
  await seals.first().check();assert.ok(await seals.last().isDisabled());await escape('.ea-seal-dialog');
  assert.deepEqual(await events(),[]);
  await button('Escolher selos').tap();await seals.first().check();await double(button('Salvar'));
  await q('.ea-seal-dialog').waitFor({state:'detached'});
  assert.deepEqual(await events(),[['app_choose_seals',{p_picks:['field','photo','alpha']}]]);
  await button('Ver perfil público').tap();await q('.ea-highlights').first().waitFor();
  assert.equal(await q('.ea-field-dialog').getByText(/example.test/).count(),0);
  assert.equal(await q('.ea-field-dialog .ea-seals button[aria-haspopup=dialog]').count(),3);
  await button('Ver toda a coleção').tap();await q('.ea-highlights').nth(1).waitFor();
  await sizes('public');await escape('.ea-field-dialog');
  await page.evaluate(()=>playerTest.reject=true);await double(toggle);await q('.ea-privacy [role=alert]').waitFor();
  assert.equal(await toggle.getAttribute('aria-checked'),'false');
  await page.evaluate(()=>playerTest.reject=false);await double(toggle);
  await q('.ea-privacy [aria-checked=true]').waitFor();
  assert.deepEqual((await events()).slice(1),[['app_set_cards_public',{p_on:true}],['app_set_cards_public',{p_on:true}]]);
  await button('Editar conta').click();await q('.ea-access-grid summary').click();await sizes('access');
  const username=q('input[name=username]'),pass=q('input[name=new-password]'),repeat=q('input[name=confirmation]');
  await username.fill('Ana da Mata');await username.press('Enter');await page.getByText('Nome atualizado.').waitFor();
  await pass.fill('abc');await repeat.fill('abc');await repeat.press('Enter');await page.getByText(/pelo menos 6/).waitFor();
  await pass.fill('somente-teste');await repeat.press('Enter');await page.getByText('As senhas não coincidem.').waitFor();
  await page.getByLabel('Mostrar senhas').check();assert.equal(await pass.getAttribute('type'),'text');
  await repeat.fill('somente-teste');await double(button('Salvar senha'));await page.getByText('Senha atualizada.').waitFor();
  assert.equal(await pass.inputValue(),'');assert.equal(await repeat.inputValue(),'');assert.equal(await pass.getAttribute('type'),'password');
  await q('input[name=email]').fill('novo@example.test');await double(button('Salvar e-mail'));
  await page.getByText(/Pedido enviado/).waitFor();
  assert.deepEqual((await events()).slice(3),[['app_set_username',{p_username:'Ana da Mata'}],['password',null],['email',origin+'/']]);
  await page.evaluate(()=>{document.documentElement.dataset.theme='dark';playerTest.failFamily=true});
  await button('Família').click();await q('.ea-family [role=alert]').waitFor();
  await page.evaluate(()=>playerTest.failFamily=false);await button('Tentar de novo').click();
  await q('.ea-child').waitFor();await sizes('family');
  await page.evaluate(()=>playerTest.reject=true);
  const allow=page.getByLabel('Permitir compras');
  await allow.click();await q('.ea-child [role=alert]').waitFor();assert.equal(await allow.isChecked(),false);
  await page.evaluate(()=>playerTest.reject=false);await allow.click();await page.getByText('Configuração salva.').waitFor();
  assert.equal(await allow.isChecked(),true);
  await double(button('Gerar convite'));await q('.ea-invite').waitFor();
  await page.evaluate(()=>playerTest.refused=true);
  const code=page.getByLabel('Código do convite');await code.fill(' teste ');await code.press('Enter');
  await page.getByText('Código inválido ou expirado.').waitFor();
  await page.evaluate(()=>playerTest.refused=false);await code.press('Enter');await page.getByText('Conta vinculada ao responsável.').waitFor();
  await button('Desvincular').click();await escape('.ea-field-dialog');
  await button('Desvincular').click();await double(button('Confirmar desvinculação'));await page.getByText(/Nenhuma criança/).waitFor();
  assert.deepEqual((await events()).slice(6),[
   ...Array(2).fill(['app_family_set_control',{p_child:'child-1',p_key:'allow_purchases',p_value:true}]),
   ['app_family_create_invite',{}],['app_family_redeem_invite',{p_code:'TESTE'}],['app_family_redeem_invite',{p_code:'TESTE'}],
   ['app_family_unlink',{p_child:'child-1'}]]);
  await go('colecao',/^Coleção/,'colecao');await openTools(page);await q('.cs-profile summary').click();await toggle.waitFor();
  assert.equal(await q('.ea-name').textContent(),'Ana da Mata');await button('Editar conta').click();await username.waitFor();
  await button('Perfil').click();await q('.ea-identity').waitFor();
  await button('Conquistas').click();await q('.ea-award').first().waitFor();
  await sizes('awards');
  const filters=q('.ea-awards .ea-sections button'),claim=q('.ea-award button.ea-primary');
  await filters.nth(2).click();assert.equal(await q('.ea-award').count(),4);assert.equal(await claim.count(),0);
  await filters.nth(1).click();assert.equal(await q('.ea-award').count(),3);await page.getByText('1 avatar',{exact:true}).waitFor();
  await page.evaluate(()=>playerTest.refused=true);
  await double(claim.first());await q('.ea-awards [role=alert]').waitFor();
  await page.evaluate(()=>{playerTest.refused=false;playerTest.breakAfterClaim=true});
  await double(claim.first());await button('Tentar de novo').waitFor();assert.equal(await claim.count(),0);
  assert.match(await q('.ea-awards .ea-message[role=status]').innerText(),/De olho na mata · \+50 moedas/i);
  await page.evaluate(()=>{playerTest.failList=false;playerTest.breakAfterClaim=false});
  await button('Tentar de novo').click();await button('Resgatar tudo (2)').waitFor();
  await double(button('Resgatar tudo (2)'));await page.getByText(/Resgate concluído/).waitFor();
  await q('.ea-award').first().waitFor();assert.equal(await claim.count(),0);
  assert.deepEqual((await events()).slice(12),[['app_claim_achievement',{p_achievement_id:'a'}],['app_claim_achievement',{p_achievement_id:'a'}],['app_claim_all_achievements',{}]]);
  await page.evaluate(()=>{playerTest.failPrivacy=true;playerTest.failProfile=true});
  await account();await q('.ea-privacy [role=alert]').waitFor();assert.equal(await toggle.count(),0);
  await page.evaluate(()=>{playerTest.failPrivacy=false;playerTest.failProfile=false});
  await q('.ea-privacy button').click();await toggle.waitFor();
  await button('Tentar de novo').click();await button('Ver insígnias').waitFor();
  // A legacy look opens on Pantanal. Compare the actual canvas, including repaints
  // on the same mounted profile, and the portrait seen by another player.
  const sceneImage=selector=>q(selector+' .fs-land').evaluate(canvas=>canvas.toDataURL());
  const sceneName=()=>q('.fs-scene-name').innerText(),saveLook=button('Salvar visual');
  const original=await page.evaluate(()=>playerTest.character),before=(await events()).length;
  const pantanal=await sceneImage('.ea-portrait');
  await button('Personalizar').click();
  assert.equal(await sceneName(),'Pantanal');
  assert.ok(pantanal===await sceneImage('.fs-preview'));
  await button('Próximo cenário').click();assert.equal(await sceneName(),'Mata');
  const forest=await sceneImage('.fs-preview');
  assert.ok(forest!==pantanal);
  await button('Restaurar visual salvo').click();assert.ok(await saveLook.isDisabled());
  await button('Cenário anterior').click();assert.equal(await sceneName(),'Anoitecer');
  const night=await sceneImage('.fs-preview');
  assert.ok(night!==forest&&night!==pantanal);
  await page.keyboard.press('Escape');await button('Continuar editando').click();
  assert.equal(await sceneName(),'Anoitecer');
  await page.keyboard.press('Escape');await button('Descartar e sair').click();
  await q('dialog.fs-modal').waitFor({state:'detached'});
  assert.equal((await events()).length,before);
  assert.ok(pantanal===await sceneImage('.ea-portrait'));
  await button('Personalizar').click();await fit(390);
  await button('Cenário anterior').tap();await shot('night-preview');
  await page.evaluate(()=>playerTest.reject=true);
  await saveLook.tap();await q('.fs-modal [role=alert]').waitFor();
  assert.ok(pantanal===await sceneImage('.ea-portrait'));
  await page.evaluate(()=>playerTest.reject=false);
  await double(saveLook);await page.getByText('Visual salvo.',{exact:true}).waitFor();
  assert.ok(await saveLook.isDisabled());
  assert.deepEqual((await events()).slice(before),Array(2).fill(['app_set_character',{p_character:{outfit:original.outfit,cabeca:original.cabeca,mao:original.mao,olhos:original.olhos,scene:2,hair:'cobre',hairstyle:'tranca_lateral',skin:3,shape:'a',stance:'close',brows:'arch',lashes:true,cuffs:false,stud:'gold'}}]));
  await escape('.fs-modal');await toggle.waitFor();
  assert.ok(night===await sceneImage('.ea-portrait'));
  await shot('night-profile');
  await button('Personalizar').tap();assert.equal(await sceneName(),'Anoitecer');
  await button('Próximo cenário').tap();assert.equal(await sceneName(),'Pantanal');
  await button('Restaurar visual salvo').tap();assert.equal(await sceneName(),'Anoitecer');
  await escape('.fs-modal');await fit(1366);
  await button('Ver perfil público').click();
  assert.ok(night===await sceneImage('.ea-field-dialog .ea-portrait'));
  await escape('.ea-field-dialog');
  await page.evaluate(()=>{playerTest.other=true;playerTest.visible=false;playerTest.calls=[]});
  await go('mais',/^Ranking/,'ranking');await q('.ea-standing').first().click();
  await q('main[data-view=jogador] .ea-identity').waitFor();await fit(320);await shot('private');
  assert.ok(night===await sceneImage('.ea-portrait'));
  assert.deepEqual(await page.evaluate(()=>playerTest.calls.filter(n=>n==='app_player_cards')),[]);
  assert.equal(await button('Escolher selos').count(),0);await button('Voltar').tap();await fit(1366);
  await page.evaluate(()=>{playerTest.empty=true;playerTest.other=false;playerTest.name='NomeLongoSemEspaçosParaValidarORecorteDoPerfil'});
  await go('mais',/^Conquistas/,'conquistas');await page.getByText(/Ainda não há conquistas/).waitFor();
  await switchLanguage(page,'EN');await go('mais',/^My profile/,'conta');
  await toggle.waitFor();await fit(320);await shot('english');await button('Sign-in').click();await fit(320);
  await button('Family').click();await fit(320);await fit(1366);
  await q('.ea-tabs button[aria-label="Home"]').click();await q('main[data-view=hoje]').waitFor();
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Perfil, privacidade, conta, família e conquistas simuladas, PT/EN, 8 larguras, teclado, toque, falhas e repetição');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
