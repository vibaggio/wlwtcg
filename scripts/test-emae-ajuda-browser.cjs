// Páginas reais com sessão, histórico, mensagens e pedidos de dados simulados.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function service(){
 const db=window.supabase.createClient(),from=db.from,rpc=db.rpc;
 const data=window.helpFixture={rows:[],writes:[],failRead:false,refuse:false};
 db.from=table=>{
  if(table!=='feedback')return from(table);
  const q={select:fields=>{data.fields=fields;return q},
   order:(key,options)=>{data.order=[key,options];return q},
   limit:async n=>{data.limit=n;return data.failRead?{error:{message:'offline'}}:{data:data.rows.slice(0,n)}}};
  return q;
 };
 db.rpc=async(name,args)=>{
  if(name==='app_encounter_odds')return data.failOdds?{error:{message:'offline'}}:
   {data:{size:5,ecological:true,species:[{name:'Capivara',card:.02,pack:.0960792032},
    {name:'Macaco-prego-de-papo-amarelo',card:.01,pack:.0490099501}]}};
  if(!['app_send_feedback','app_request_data_action'].includes(name))return rpc(name,args);
  data.writes.push([name,args]);
  await new Promise(resolve=>setTimeout(resolve,75));
  if(data.refuse)return name==='app_send_feedback'?{error:{message:'offline'}}:{data:{error:'muitos_pedidos'}};
  if(name==='app_send_feedback')data.rows.unshift({category:args.p_category,message:args.p_message,area:args.p_area,
   created_at:'2026-12-19T15:00:00Z',status:'novo'});
  return {data:{ok:true}};
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6200);
  const writes=[],errors=[],out=process.env.WL_ARTIFACTS;
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  await routeApp(page,writes,service);
  const q=s=>page.locator(s),help=q('main .ea-help');
  const btn=name=>help.getByRole('button',{name,exact:true});
  const topic=id=>help.locator('[data-topic='+id+'] summary');
  const update=data=>page.evaluate(p=>Object.assign(helpFixture,p),data);
  const events=()=>page.evaluate(()=>helpFixture.writes);
  const double=locator=>locator.evaluate(el=>{el.click();el.click()});
  const widths=[1366,1024,851,850,768,390,360,320];
  const shot=async name=>{if(out)await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'})};
  const fit=async width=>{
   await page.setViewportSize({width,height:width===320?670:835});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    '.ea-help,.ea-help :is(header,button,summary,article,dialog,select,label,figure,section,.ea-odds,.ea-search)')]
    .filter(el=>el.getClientRects().length&&el.scrollWidth>el.clientWidth+1)
    .map(el=>[el.tagName,el.className,el.clientWidth,el.scrollWidth]));
   assert.deepEqual(overflow,[],String(width)+' '+JSON.stringify(overflow));
   assert.deepEqual(errors,[]);
  };
  const sizes=async prefix=>{
   for(const width of widths){
    await fit(width);
    if([1366,390,320].includes(width))await shot(prefix+width);
   }
   await fit(1366);
  };
  const view=async name=>{
   await q('main[data-view='+name+'] .ea-help').waitFor();
   assert.equal(await q('.wl-highlights,.cs-shortcut').count(),0);
  };
  const menu=async name=>{
   const button=q('.atlas-list [data-group=mais]');
   if(await button.getAttribute('aria-expanded')!=='true')await button.click();
   await q('#atlas-mais>button').getByText(name,{exact:true}).click();
  };
  const contact=q('main .ea-contact');
  async function about(en=false){
   assert.equal(await q('.wild-footer,.wl-colophon').count(),0);
   assert.equal(await contact.locator('.ea-contact-link').getAttribute('href'),'mailto:contato@wildlens.com.br');
   await contact.locator('summary').click();
   assert.equal(await contact.locator('.ea-credits a').count(),3);
   await topic('practice').click();
   assert.deepEqual(await help.locator('[data-topic=practice] h3').allTextContents(),['Equilíbrio','Pantanal · 0.3']);
   await sizes(en?'credits-en':'credits-pt');
   await btn(en?'About the project':'Sobre o projeto').click();
  }
  await page.goto(origin+'/?view=example#anchor');await q('.wl-welcome-dialog').waitFor();
  await q('.wl-welcome-dialog').getByText('Ver instruções',{exact:true}).click();
  await view('instrucoes');await page.evaluate(()=>document.fonts.ready);
  assert.equal(await q('.ea-start').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 55, 44)');
  await sizes('instructions');
  await page.getByRole('button',{name:'Recolher menu'}).click();await fit(851);await fit(1366);
  await page.getByRole('button',{name:'Expandir menu'}).click();
  const replay=btn('Ver apresentação');
  await replay.focus();await page.keyboard.press('Enter');await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await q('.wl-welcome-dialog').waitFor({state:'detached'});assert.ok(await replay.evaluate(el=>el===document.activeElement));
  await btn('Jogar').click();await topic('trunfo').focus();await page.keyboard.press('Enter');
  await help.getByText(/menor massa/).waitFor();
  const search=help.locator('input[type=search]');
  await search.fill('CoLeCaO');await topic('collection').waitFor();
  await search.fill('pantanal');await topic('field').click();await help.getByText(/16 a 20 cartas/).waitFor();
  await search.fill('semresultado');await help.getByText(/Nenhum assunto/).waitFor();
  await btn('Limpar').click();assert.ok(await search.evaluate(el=>el===document.activeElement));
  await search.fill('trilhas');await topic('trilhas').click();await btn('Abrir Trilhas').click();
  await q('main[data-view=trilhas]').waitFor();
  await menu('Instruções');await view('instrucoes');
  await btn('Conta').click();await topic('support').click();
  await update({failRead:true});await btn('Abrir Feedback').click();await view('feedback');
  await q('.ea-history [role=alert]').waitFor();
  await update({failRead:false});await btn('Tentar de novo').click();await help.getByText(/Quando você enviar/).waitFor();
  assert.deepEqual(await page.evaluate(()=>[helpFixture.fields,helpFixture.order,helpFixture.limit]),
   ['category, area, message, status, created_at',['created_at',{ascending:false}],10]);
  await sizes('feedback');
  const message=q('.ea-composer textarea'),submit=btn('Enviar feedback');
  await message.fill(' a ');await submit.click();await q('.ea-composer [role=alert]').waitFor();
  assert.deepEqual(await events(),[]);
  await btn('Sugestão').click();await message.fill('  Mais fotos  ');await q('.ea-composer select').first().selectOption({label:'Trilhas'});
  await q('.ea-composer summary').click();await q('.ea-composer select').last().selectOption('Lista');
  await update({refuse:true});await double(submit);await help.getByText(/Sua mensagem continua/).waitFor();
  assert.equal(await message.inputValue(),'  Mais fotos  ');assert.equal((await events()).length,1);
  await update({refuse:false});await double(submit);await q('.ea-history').getByText('Mais fotos',{exact:true}).waitFor();
  assert.equal(await message.inputValue(),'');
  const payload=(await events())[1][1];
  assert.deepEqual([payload.p_category,payload.p_area,payload.p_message,payload.p_context.hand_layout,payload.p_context.url],
   ['sugestao','Trilhas','Mais fotos','Lista',origin+'/']);
  await topic('future').click();await q('.ea-return textarea').fill('Rever meus álbuns');
  await update({refuse:true});await double(btn('Enviar resposta'));await q('.ea-return [role=alert]').waitFor();
  await update({refuse:false});await double(btn('Enviar resposta'));await help.getByText(/Agradecemos sua resposta/).waitFor();
  assert.equal((await events()).length,4);
  assert.deepEqual((await events())[3],['app_send_feedback',{p_category:'outro',p_area:'Outro',p_message:'Rever meus álbuns',p_context:{question:'return_intent_v1'}}]);
  await about();await view('sobre');
  await sizes('about');
  assert.equal(await help.locator('blockquote').innerText(),'que tudo aquilo que a gente coleciona aqui, continue vivo lá fora');
  assert.match(await help.locator('figcaption').innerText(),/Alan da Costa/);
  await topic('odds').click();
  assert.deepEqual(await q('.ea-odds strong').allInnerTexts(),['80,7%','16,7%','2,5%','0,1%','92%','4,5%','2,5%','1%']);
  await update({failOdds:true});await btn('Consultar por espécie').click();
  await q('.ea-encounters [role=alert]').waitFor();
  await update({failOdds:false});await btn('Tentar novamente').click();
  const odds=q('.ea-species-values strong');
  await odds.first().waitFor();
  assert.deepEqual(await odds.allInnerTexts(),['2,00%','9,61%']);
  await q('.ea-encounters select').selectOption({label:'Macaco-prego-de-papo-amarelo'});
  assert.deepEqual(await odds.allInnerTexts(),['1,00%','4,90%']);
  await topic('badges').click();assert.equal(await q('.ea-tiers').count(),5);
  await topic('terms').click();await q('.ea-policy').getByText('Política de Privacidade',{exact:true}).waitFor();
  await q('.ea-policy').getByText('Termos de Uso',{exact:true}).waitFor();
  await sizes('details');await fit(320);await topic('data').tap();
  const deletion=btn('Solicitar exclusão da conta'),confirm=btn('Confirmar pedido');
  await deletion.tap();await fit(320);await shot('confirm');await page.keyboard.press('Escape');
  await q('.ea-data dialog').waitFor({state:'detached'});assert.equal((await events()).length,4);
  await deletion.tap();await btn('Cancelar').tap();assert.equal((await events()).length,4);
  await update({refuse:true});await deletion.tap();await double(confirm);await help.getByText(/Muitos pedidos/).waitFor();
  await update({refuse:false});await btn('Solicitar meus dados').tap();await double(confirm);await help.getByText(/Pedido de cópia registrado/).waitFor();
  assert.deepEqual((await events()).slice(4),[['app_request_data_action',{p_kind:'exclusao'}],['app_request_data_action',{p_kind:'exportacao'}]]);
  await page.evaluate(()=>{document.documentElement.dataset.theme='dark';helpFixture.rows=Array.from({length:12},(_,i)=>({
   category:'outro',message:'TextoLongo'.repeat(23)+i,created_at:'2026-12-19T15:00:00Z',area:'Área'.repeat(20),status:i?'visto':'resolvido'}))});
  await q('.ea-tabs [data-group=mais]').tap();await q('.ea-hub [data-to=feedback]').tap();await view('feedback');await q('.ea-history summary').tap();await fit(320);
  assert.equal(await q('.ea-history article:visible').count(),10);
  await q('.atlas-strip [data-group=mais]').tap();await q('.atlas-flyout').getByText('Instruções',{exact:true}).tap();
  await view('instrucoes');await fit(1366);await q('.atlas-list [data-group=mais]').evaluate(el=>{if(el.getAttribute('aria-expanded')!=='true')el.click()});
  await q('.atlas-list .wl-prefs').getByText('EN',{exact:true}).click();await btn('Show welcome').waitFor();
  await sizes('guideEN');await menu('Feedback and contact');await q('.ea-history article').first().waitFor();await sizes('formEN');
  await about(true);await view('sobre');await topic('odds').click();await sizes('aboutEN');
  await page.route('**/brand/naturalismo/jaguarundi.webp',route=>route.abort());
  await menu('Instructions');await view('instrucoes');await q('.ea-start img').waitFor({state:'detached'});
  await search.fill('packs');await topic('packs').click();await btn('Open packs').click();await q('main[data-view=pacotes]').waitFor();
  await q('.atlas-list button[aria-label=Today]').click();await q('main[data-view=hoje]').waitFor();
  assert.equal((await events()).length,6);assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Ajuda PT/EN, 8 larguras, teclado, toque, termos, falhas e operações simuladas');
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1});
