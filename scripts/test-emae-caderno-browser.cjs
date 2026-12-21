// Public card metadata and a simulated client. No accounts or external requests.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const {Acervo}=require('../pantanal/dados.js'),{animals}=require('../pantanal/campo.js');
const photos=process.env.WL_NOTEBOOK_PHOTOS,out=process.env.WL_ARTIFACTS;
const owned=[13,2,1,15,3,7,11,12,14].map((i,j)=>{
 const card=Acervo.photos[i];
 return {...card,card_id:'qa-'+i,serial_number:i+10,max_supply:1000,float_score:0.57,
  frame_key:['atlas','kraft','jade','film',null,'water','sun'][j%7],rarity_tier:['rara','comum','incomum'][j%3],
  art_style_key:'common_frame',ability:['forest','lagoon','search','forest','lagoon','none','none','none','forest'][j],
  habitats:[...animals.find(a=>a.id===card.species_id).sites].map(k=>({C:'Campo inundável',L:'Lagoa',R:'Rio',M:'Mata ciliar'})[k])};
});
function notebook(){
 const client=window.supabase.createClient(),rpc=client.rpc.bind(client);
 const book=window.bookTest={calls:[],state:null,load:'ok',fail:false};
 client.rpc=async (name,args={})=>{
  if(name==='app_field_notebook_cards'){
   if(book.load==='error')throw Error('disconnected');
   return {data:book.load==='empty'?[]:window.owned};
  }
  if(name!=='app_field_notebook_room')return rpc(name,args);
  if(args.p_action==='state')return book.offline?{error:{message:'offline'}}:{data:book.state};
  book.calls.push(args);
  await new Promise(resolve=>setTimeout(resolve,100));
  if(book.fail)return {error:{message:'Tente novamente'}};
  if(args.p_action==='move'){
   book.state.step++;
   book.state.turn=1;
   return {data:{...book.state}};
  }
  book.state={me:0,step:0,waiting:true,code:args.p_code||'ABCDEF012345',players:[]};
  return {data:book.state};
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:870},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors=[],writes=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  // Verifique o produto publicado antes de repetir o cenário de reversão.
  await require('./test-equilibrio-browser.cjs')(browser);
  const original=require('node:fs').readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
  const rollback=original.replace('data-campo="equilibrio"','data-campo="caderno"');
  assert.notEqual(rollback,original);
  await routeApp(page,writes,notebook,rollback);
  await page.addInitScript(data=>{window.owned=data},owned);
  await page.route(Acervo.url+'/storage/v1/object/public/fotos/**',r=>{
   const i=Acervo.photos.findIndex(c=>c.image_url===r.request().url());
   if(i<0)return r.abort();
   if(photos)return r.fulfill({path:path.resolve(photos,i+'.jpg')});
   return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#519575"/></svg>'});
  });
  const q=s=>page.locator(s),button=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{
   if(!out)return;
   await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode().catch(()=>{}))));
   await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  };
  await page.goto(origin);
  await q('.wl-welcome-dialog').waitFor();
  await page.keyboard.press('Escape');
  async function open(){
   const group=q('.atlas-list [data-group=jogar]');
   if(await group.getAttribute('aria-expanded')!=='true')await group.click();
   await q('#atlas-jogar').getByRole('button',{name:'Caderno de Campo',exact:true}).click();
  }
  await open();
  const card=q('.field-card-grid .field-card-button');
  const classic=q('.ptl-legacy>summary');
  await q('.ptl-online button').first().waitFor();
  assert.equal(await q('.ptl-legacy').getAttribute('open'),null);
  await page.evaluate(()=>document.fonts.ready);
  const fit=async width=>{
   await page.setViewportSize({width,height:width<500?812:875});
   const spills=await page.evaluate(()=>{
    const list=[...document.querySelectorAll('.field-notebook :is(h1,h2,h3,button,input,summary,select,.field-site,.field-code,.field-dialog)')];
    return list.filter(el=>{
     if(!el.offsetWidth)return false;
     const {left,right,height}=el.getBoundingClientRect();
     return left< -1||right>innerWidth+1||(!el.matches('input,select')&&el.scrollWidth>el.clientWidth+2)||
       (el.matches('button,summary,input:not([type=checkbox]),select')&&height<43.9);
    }).map(el=>[el.tagName,el.className,el.textContent.slice(0,28),el.offsetWidth,el.scrollWidth,el.offsetHeight]);
   });
   assert.deepEqual(spills,[],width+' '+JSON.stringify(spills));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  const widths=[1366,1024,851,850,768,390,360,320];
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const w of widths){
    await page.evaluate(()=>window.scrollTo(0,0));
    await fit(w);await shot(theme+w);
   }
  }
  // Both paths open the 12-card table. Neither sends an invitation before confirmation.
  const table=page.frameLocator('.ptl-player iframe');
  const exit=q('.ptl-bar').getByRole('button',{name:'Sair',exact:true});
  const online=q('.ptl-online');
  await online.getByRole('button',{name:'Entrar com código'}).tap();
  await table.locator('#code').fill('ABCDEF012345');
  await table.getByRole('button',{name:'Consultar sala'}).click();
  await table.getByText(/Confira o P inicial/).waitFor();
  await exit.tap();
  await q('.ptl-player').waitFor({state:'detached'});
  await online.getByRole('button',{name:'Criar sala'}).tap();
  await table.locator('[data-do=start]').waitFor();
  await exit.tap();
  await q('.ptl-player').waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>calls.some(([name])=>name==='app_field_duel')),false);
  await classic.click();
  await card.first().waitFor();
  for(const width of widths)await fit(width);
  const fg=q('.field-filters input[type=search]'),pick=q('.ea-pick'),dlg=q('.field-dialog[open]');
  const stats=q('.field-deck-summary strong'),decks=q('.field-deck-selected button');
  const calls=()=>page.evaluate(()=>bookTest.calls);
  const top=()=>page.evaluate(()=>window.scrollTo(0,0));
  const create=q('.field-lobby-actions').getByRole('button',{name:'Criar sala',exact:true});
  assert.equal(await pick.count(),9);
  assert.ok(await create.isDisabled());
  await q('.ptl-invite summary').tap();await q('.field-rules summary').tap();await fit(320);
  await q('.ptl-invite summary').tap();await q('.field-rules summary').tap();
  await q('.field-lobby-actions summary').tap();
  const invite=q('.field-lobby-actions input');
  await invite.fill('ab cd EF-012345');assert.equal(await invite.inputValue(),'ABCDEF012345');
  await q('.field-lobby-actions form').evaluate(f=>f.requestSubmit());
  await q('.field-lobby-actions summary').tap();
  assert.deepEqual(await calls(),[]);
  await fg.fill('onca');assert.equal(await card.count(),2);
  await fg.fill('PANTHERA');assert.equal(await card.count(),2);
  await fg.fill('xxx');await button('Limpar filtros').tap();
  await card.nth(1).press('Enter');
  await dlg.waitFor();
  await button('Ver verso').tap();
  await q('.field-card-back').waitFor();
  await button('Ver frente').tap();
  await q('.field-ecology-note summary').tap();
  await fit(320);await shot('notes');
  await page.keyboard.press('Escape');await dlg.waitFor({state:'detached'});
  assert.ok(await card.nth(1).evaluate(el=>document.activeElement===el&&getComputedStyle(el).outlineStyle==='solid'));
  await pick.first().tap();
  await pick.nth(1).tap();
  assert.equal(await stats.textContent(),'2/3 espécies');
  await pick.nth(4).tap();
  assert.equal(await decks.count(),2);
  assert.match(await decks.nth(1).textContent(),/#13/);
  await pick.nth(2).tap();
  assert.ok(await create.isEnabled());assert.ok(await pick.nth(3).isDisabled());
  await shot('third');
  const jump=q('.ea-back-deck');
  assert.ok(await jump.evaluate(el=>el.getBoundingClientRect().top>=document.querySelector('.field-card-grid').getBoundingClientRect().bottom));
  await jump.tap();
  await fit(320);await shot('selected');
  await q('.field-deck-details summary').press('Enter');
  await fit(320);await shot('coverage');
  await q('.field-deck-details summary').press('Enter');
  await fit(1366);await top();await shot('deck');
  await page.evaluate(()=>bookTest.fail=true);
  await create.click();await q('.field-alert').waitFor();
  assert.equal(await decks.count(),3);
  await page.evaluate(()=>bookTest.fail=false);
  await create.evaluate(el=>{el.click();el.click()});
  await q('.field-waiting').waitFor();
  assert.deepEqual(await calls(),Array(2).fill({p_action:'create',p_cards:['qa-13','qa-3','qa-1']}));
  await fit(320);await shot('waiting');
  await button('Voltar à seleção').tap();
  await card.first().waitFor();assert.equal(await decks.count(),0);
  await fit(1366);
  const language=async choice=>{
   const more=q('.atlas-list [data-group=mais]');
   if(await more.getAttribute('aria-expanded')!=='true')await more.click();
   await q('.atlas-list .wl-prefs').getByText(choice,{exact:true}).click();
  };
  await language('EN');await q('.field-lobby-actions').getByRole('button',{name:'Create room',exact:true}).waitFor();
  await pick.first().click();await pick.nth(1).click();await pick.nth(2).click();
  await q('.field-lobby-actions summary').click();
  await invite.fill('ABCDEF012345');
  for(const width of widths)await fit(width);
  await button('Join room').click();
  await q('.field-waiting').waitFor();
  assert.deepEqual((await calls()).at(-1),{p_action:'join',p_cards:['qa-13','qa-2','qa-1'],p_code:'ABCDEF012345'});
  await page.evaluate(()=>{
   const state=bookTest.state;
   const player=name=>({name,points:3,visited:{Rio:true},reserve:true,hand:{},sites:{}});
   const me=player('Naturalista'),other=player('Nome-de-teste-longo-para-quebrar-a-linha');
   me.sites.Rio={card:owned[0],photo_day:0,support:true};
   other.sites.Lagoa={card:owned[4],photo_day:0};
   me.hand[owned[2].card_id]=owned[2];
   me.hand.aux={card_id:'aux',support:true,common_name:'Grupo familiar'};
   bookTest.state={...state,waiting:false,step:2,day:1,turn:0,players:[me,other],first_photos:{},history:[]};
  });
  await q('.field-score').waitFor();
  await top();await fit(320);await shot('match');
  await fit(1366);await top();await shot('matchwide');
  const photo=button('Take photo').first();
  await page.evaluate(()=>bookTest.offline=true);
  await page.getByText('Reconnecting to the match…').waitFor();
  assert.ok(await photo.isDisabled());
  await page.evaluate(()=>bookTest.offline=false);
  await page.getByText('Reconnecting to the match…').waitFor({state:'detached'});
  await photo.evaluate(el=>{el.click();el.click()});
  await page.getByText(/Turn for/).waitFor();
  assert.ok(await photo.isDisabled());
  assert.deepEqual((await calls()).slice(3),[{p_action:'move',p_code:'ABCDEF012345',p_step:2,p_move:{kind:'photo',site:'Rio'}}]);
  await page.evaluate(()=>{bookTest.state={...bookTest.state,step:20,day:5}});
  await button('Back to selection').waitFor();
  await page.getByText('Draw',{exact:true}).waitFor();
  await q('.match-discoveries').waitFor();await fit(320);await shot('finished');
  await page.evaluate(()=>bookTest.load='error');
  await button('Back to selection').click();await button('Try again').waitFor();
  assert.ok(await button('Play practice').isEnabled());
  await page.evaluate(()=>bookTest.load='empty');
  await button('Try again').click();await q('.ea-deck-hint').waitFor();
  assert.equal(await card.count(),0);await fit(320);
  await fit(1366);await language('PT');
  await page.evaluate(()=>bookTest.load='ok');
  await q('.atlas-list').getByRole('button',{name:'Hoje',exact:true}).click();
  await q('main[data-view=hoje]').waitFor();
  await open();await classic.click();await card.first().waitFor();
  assert.equal(await decks.count(),0);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Caderno PT/EN, two themes, eight widths, accessible filters and dialogs, exact copies, simulated create, join, match, offline, move, results, empty and retry');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
