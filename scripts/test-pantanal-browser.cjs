// Chromium, React 18 UMD e respostas simuladas. Nenhum dado de conta ou envio externo.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const {Acervo}=require('../pantanal/dados.js'),{animals}=require('../pantanal/campo.js');
const index=read('index.html'),app=read('app.min.js'),boot=app.lastIndexOf('ReactDOM.createRoot');
const fake=Acervo.photos.map((p,i)=>({
 ...p,card_id:'00000000-0000-0000-0000-'+String(i+1).padStart(12,'0'),
 serial_number:i+1,max_supply:5000,float_score:0.765432,rarity_tier:'rara',
 frame_key:['legacy','atlas','kraft','jade','film','water','sun'][i%7],
 art_style_key:['common_frame','holographic','full_art','holo_full_art'][i%4],
 habitats:[...animals.find(a=>a.id===p.species_id).sites].map(x=>({C:'Campo inundável',L:'Lagoa',R:'Rio',M:'Mata ciliar'})[x]),
 ability:'none'
}));
assert.equal(boot>0,true);
assert.equal(new Set(fake.map(x=>x.species_id)).size,11);
assert.equal(fake.length,16);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
 const page=await browser.newPage({viewport:{width:1320,height:960},reducedMotion:'reduce'});
 const errors=[],captures=process.env.WL_ARTIFACTS;
 const shot=async name=>{if(captures)await page.screenshot({path:path.join(captures,name+'.png')})};
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,150))});
 page.setDefaultTimeout(5500);
 // Ordem conhecida apenas no ensaio. Mantém a Capivara na mão ao abrir Margens.
 await page.addInitScript(()=>{if(location.pathname==='/pantanal.html')Math.random=()=>.999999});
 const lobby=page.locator('.ptl-invite button'),player=page.locator('.ptl-player');
 const board=page.frameLocator('iframe[title="Mesa do Pantanal"]'),act=op=>board.locator('[data-do="'+op+'"]');
 const click=async op=>act(op).first().click();
 const top=text=>player.getByRole('button',{name:text,exact:true});
 const rpc=()=>page.evaluate(()=>window.rpcCalls);
 try {
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.href.startsWith(Acervo.url+'/storage/v1/object/public/fotos/'))
    return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="100%" height="100%" fill="#729881"/></svg>'});
   if(u.origin!=='https://field.test')return r.abort();
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:index.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<main id="startup"[\s\S]+?<\/main>/,'')});
   const file=path.join(root,u.pathname);
   if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
   return r.fulfill({path:file});
  });
  async function visit(cards,link=false,room=false){
   await page.goto('https://field.test/?modo=caderno'+(link?'&treino=pantanal':''));
   for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(root,'node_modules',pkg,'umd',pkg+'.production.min.js')});
   await page.evaluate(({cards,room})=>{
    localStorage.clear();
    if(room)localStorage.setItem('wildlens.field-notebook.test','AABBCCDDEEFF');
    window.rpcCalls=[];
    const client={rpc:async(name,args)=>{
     window.rpcCalls.push([name,args]);
     if(name==='app_field_notebook_cards')return cards===null?{error:{message:'Sem conexão'}}:{data:cards};
     if(name==='app_send_feedback')return window.failReview?{error:{message:'Sem conexão'}}:{data:'ok'};
     if(name==='app_field_notebook_room')return {data:{waiting:true,code:'AABBCCDDEEFF',players:[],me:0}};
     throw Error(name);
    }};
    window.supabase={createClient:()=>client};
   },{cards,room});
   for(const [,file] of index.matchAll(/<script\b[^>]*src="([\w.-]+\.js)(?:\?[^"]*)?"/g)){
    if(['admin-card-counts.js','landing-gallery.js'].includes(file))continue;
    await page.addScriptTag({content:file==='app.min.js'?app.slice(0,boot):read(file)});
   }
   await page.evaluate(()=>{
    const h=React.createElement;
    ReactDOM.createRoot(document.getElementById('root')).render(h(WildLensCards.Provider,{userId:'test'},
     h('div',{className:'revista-shell wrap wl-book'},h('main',{className:'revista-page','data-view':'caderno'},
       h(FieldNotebook,{userId:'test',client:db,lang:'pt',onNavigate:()=>{},setTarget:()=>{}})))));
   });
  }
  await visit(fake);
  await lobby.waitFor();await shot('lobby');
  assert.equal(await page.locator('.ptl-invite h2').evaluate(el=>getComputedStyle(el).color),'rgb(20, 60, 48)');
  await page.locator('.ptl-legacy>summary').click();
  await page.locator('.field-card-button').first().click();
  await page.getByRole('button',{name:'Escolher para o baralho'}).click();
  await page.keyboard.press('Escape');
  await lobby.click();
  await board.locator('.piece .tcard').first().waitFor();await shot('table');
  assert.equal(await board.locator('.piece .tcard').count(),3);
  assert.equal(await board.locator('input[type=password]').count(),0);
  assert.equal(await board.locator('footer').count(),0);
  assert.equal(await board.locator('#marks #cs-seal-1').count(),1);
  await click('colecao');
  assert.equal(await board.locator('.specimen .tcard').count(),11);
  assert.match(await board.locator('.stock').innerText(),/16 exemplares/);
  await click('preset:1');await click('deck:1');assert(await act('start').isDisabled());
  await click('preset:1');await click('kit:tripe');assert(await act('start').isDisabled());
  await click('kit:tripe');assert(await act('start').isEnabled());await click('preset:1');
  await board.getByLabel('Exemplar de Capivara').selectOption({index:1});
  await shot('builder');await click('start');
  const cap=board.locator('.piece .tcard[data-frame=jade]');
  await cap.waitFor();
  assert.match(await cap.innerText(),/4\/5000/);
  assert.match(await cap.innerText(),/Grupo na lagoa/i);
  await click('ver:0/1');await click('virar');await board.locator('.cardback').waitFor();
  await click('fechar');
  await click('sel:1');await click('local:C');await click('acao:tripe');await click('confirmar');
  await shot('result');
  await top('Sair').click();await board.getByText('Sair do treino?').waitFor();await click('fechar');
  for(let i=1;i<10;i++){
   await click('seguir');
   if(i===1){
    assert.equal(await act('sel:1').count(),0);
    assert(await act('risco').isDisabled());
    await click('acao:detalhe');await click('risco');
    await shot('risk');assert.equal(await act('risco').getAttribute('aria-pressed'),'true');
    await click('risco');assert.equal(await act('risco').getAttribute('aria-pressed'),'false');
    await click('risco');
   }
   if(i===2){
    await click('arquivo');await click('voltar:1');
    assert.match(await board.locator('.selected-note').innerText(),/Revisita/i);
   }
   if(i>=3)assert.equal(await act('risco').count(),0);
   if(i===9)assert.match(await board.locator('.summary').innerText(),/foto de capa/i);
   await click('confirmar');
   if(i===1){assert(await board.locator('.result .roll').count()>0);await shot('die')}
  }
  await click('diario');await board.locator('#dialog .tcard[data-frame=jade]').first().waitFor();
  assert.equal(await board.locator('#dialog .tcard').count(),20);await click('fechar');
  assert.equal((await rpc()).length,1);
  await click('avaliar');
  await board.locator('input[value="4"]').check();await board.locator('textarea').fill('Comentário de teste');
  await top('Avaliar').click();await top('Sair').click();
  assert.equal(await board.locator('textarea').inputValue(),'Comentário de teste');
  await page.evaluate(()=>{window.failReview=true});
  await board.locator('#review button').click();
  await board.getByText(/Não foi possível enviar/).waitFor();
  assert.equal(await board.locator('textarea').inputValue(),'Comentário de teste');
  assert(!('partida' in (await rpc()).at(-1)[1].p_context));
  await page.evaluate(()=>{window.failReview=false});
  await board.locator('input[name="summary"]').check();await board.locator('#review button').click();
  await board.getByText('Avaliação enviada').waitFor();
  const payload=(await rpc()).at(-1)[1];
  assert.equal(payload.p_context.source,'caderno_pantanal_03');
  assert.equal(payload.p_context.partida.sides.length,2);
  assert.equal(payload.p_context.partida.sides[0].deck.length,8);
  assert.equal(payload.p_context.partida.sides[0].shot.length,1);
  assert.equal(payload.p_context.partida.sides[0].kit.length,4);
  assert.doesNotMatch(JSON.stringify(payload),/card_id|00000000-|float_score|image_url|serial_number/);
  await click('fechar');await top('Sair').click();await player.waitFor({state:'detached'});
  assert.equal(await page.locator('.field-card-button[aria-pressed=true]').count(),1);
  assert.deepEqual((await rpc()).map(x=>x[0]),['app_field_notebook_cards','app_send_feedback','app_send_feedback']);
  console.log('Baralho preservado, holografia e histórico, 10 fotos, envio opcional e nova tentativa.');
  for(const [i,cards] of [[],[fake[0]],null,fake,fake].entries()){
   await page.setViewportSize({width:[320,375,415,768,1024][i],height:790});
   await visit(cards,true);
   await board.locator('.piece .tcard').first().waitFor();await shot('mobile'+i);
   const frame=page.frames().find(f=>f.url().includes('/pantanal.html'));
   const fits=async()=>assert.ok(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+i);
   await fits();
   if(cards===null)assert.match(await board.locator('#intro').innerText(),/não carregou/);
   await click('guia');await click('fechar');await act('confirmar').waitFor();await fits();
   if(i<4){
    await click('preparar');assert(await act('mao').isVisible());await click('mao');
   }
   await click('colecao');await fits();
   if(i===1)assert.match(await board.locator('.stock').innerText(),/1 da coleção e 7 de empréstimo/);
   await shot('build'+i);
   if(i===0){
    await click('riscomodo');await click('start');await click('confirmar');await click('seguir');
    await click('acao:contexto');assert.equal(await act('risco').count(),0);
    await click('nova');await click('riscomodo');await click('mode:3');
    await click('start');await click('reiniciar');
   }else{await click('mode:3');await click('start')}
   await click('pronto');await click('confirmar');
   await board.locator('.curtain').waitFor();assert.equal(await board.locator('.tcard').count(),0);assert(await act('colecao').isDisabled());
   await click('pronto');await click('confirmar');await fits();
   await click('seguir');await click('pronto');
   await click('acao:detalhe');await click('risco');await fits();await shot('mobile-die'+i);
   await click('confirmar');await click('pronto');
   assert(await act('risco').isDisabled());await click('acao:contexto');await click('confirmar');
   await fits();await shot('mobile-result'+i);
   await top('Sair').click();await click('sair');await player.waitFor({state:'detached'});
   assert.equal((await rpc()).length,1);
  }
  await visit(fake);
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  assert.equal(await page.locator('.ptl-invite h2').evaluate(el=>getComputedStyle(el).color),'rgb(20, 60, 48)');
  await shot('dark');await lobby.click();
  await board.locator('.piece .tcard').first().waitFor();
  await top('Avaliar').click();await board.locator('#review').waitFor();await click('fechar');
  await top('Sair').click();await player.waitFor({state:'detached'});
  assert.equal((await rpc()).length,1);
  await visit(fake,true,true);
  await page.locator('.field-waiting').waitFor();
  assert.equal(await player.count(),0);assert.equal(await lobby.count(),0);
  assert.equal((await rpc())[0][0],'app_field_notebook_room');
  assert.deepEqual(errors,[]);
  console.log('Coleção vazia, parcial e indisponível. Celular, revezamento, link direto e retomada da sala verificados.');
 }catch(e){await shot('failure');throw e}finally{await browser.close()}
})();
