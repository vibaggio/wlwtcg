// HTML e estilos reais. Sessão, partidas e resultados inteiramente locais.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS,photos=process.env.WL_PLAY_PHOTOS;
function playService(){
 const api=window.supabase.createClient(),from=api.from,rpc=api.rpc;
 const test=window.play={log:[],round:0,plays:1,failQuestions:true};
 const players=['Lia','João','Naturalista','Nomes-Compostos-De-Exemplo','Lucas','Bianca','Pedro'].map((username,k)=>({
   username,user_id:k===2?'fixture':'id'+k,player_id:k===2?'fixture':'id'+k,posicao:k+1,education_points:370-40*k,
   rating:1260-15*k,wins:13-k,losses:2,draws:1}));
 api.from=table=>{
  const q=from(table);
  if(table==='v_card_full')q.then=(res,rej)=>Promise.resolve({data:test.empty?[]:
   [1,0,2,7,5,2,1,7,0,5].map((i,k)=>({...landingGalleryCards[i],card_id:'c'+k,species_id:'s'+i,
     image_url:test.broken&&k===1?'/absent':'/picture/'+i,serial_number:k+1,max_supply:350,
     frame_key:['jade','atlas','film',null,'sun'][k%5]}))}).then(res,rej);
  if(table==='v_education_ranking'||table==='v_ranked_ranking'){
   let mine=false;
   q.eq=()=>{mine=true;return q};
   q.then=(res,rej)=>Promise.resolve(test.unavailable?{error:true}:{data:test.noPlayers?[]:
     mine?[{...players[2],posicao:63}]:test.outside?players.filter(row=>row.user_id!=='fixture'):players}).then(res,rej);
  }
  if(table==='ranked_teams')q.then=(res,rej)=>Promise.resolve({data:null}).then(res,rej);
  return q;
 };
 api.rpc=async(method,args={})=>{
  test.log.push([method,args]);
  const challenge={attr:'mass',dir:'high',biome:'Pantanal'};
  switch(method){
   case 'app_my_access':return {data:{show_ranked:!localStorage.getItem('hide'),allow_ranked:!localStorage.getItem('lock')}};
   case 'app_knowledge_status':return {data:{tier:'aprendiz',rank:290,floor:200,next_at:400,allowed:['facil','media']}};
   case 'app_quiz_status':return {data:[{plays:test.plays,max_plays:3}]};
   case 'app_field_rewards':return {data:{currency:'petals',balance:test.plays===3?510:500,wear:{},owned:{},prices:{},progress:{}}};
   case 'app_field_guide':return {data:{state:'idle'}};
   case 'app_field_case':return {data:{id:1,title:'Mata ciliar',clue:'Observe a margem do rio.',
    questions:[1,2,3].map(i=>({prompt:'Pista '+i,options:['Floresta','Lagoa']}))}};
   case 'app_open_quiz_question':{
    const i=args.p_position;
    if(test.failQuestions){test.failQuestions=false;test.plays++;return {error:true}}
    return {data:{session_id:'quiz-local',total:5,question_id:'q'+i,difficulty:'facil',remaining_ms:i===4?1000:25000,
      question_text:'Qual destes animais é uma ave?',options:['Anta','Carcará','Jiboia','Gato-maracajá'].map((option_text,k)=>({option_id:k+1,option_text}))}};
   }
   case 'app_answer_quiz':
    await new Promise(r=>setTimeout(r,120));
    if(args.p_question==='q3'&&!test.retried){test.retried=true;return {error:true}}
    return {data:{correct:args.p_option===2&&args.p_question!=='q3',correct_option_id:2,expired:args.p_question==='q3'||args.p_option===null}};
   case 'app_finish_quiz_receipt':
    test.plays=3;return {data:[{total_questions:5,correct_count:2,reward_currency:20,reward_petals:10,education_points_gained:20}]};
   case 'app_match_start':return {data:{match_id:'match-local',round_no:1,rounds:5,challenge}};
   case 'app_match_question':return {data:{question_id:1,text:'Qual destes animais é uma ave?',options:[{id:1,text:'Anta'},{id:2,text:'Carcará'}]}};
   case 'app_match_play_receipt':{
    const round=++test.round;
    return {data:{round:{...challenge,winner:'player',player:{value:10,knowledge_bonus:args.p_option===2},
      nature:{name:'Carcará',image:'/picture/5',biome:'Pantanal',value:1}},scores:{player:round,nature:0},
      correct_option_id:2,finished:round===5,next:{round_no:round+1,challenge},result:'vitoria',reward_coins:0,limit_reached:true}};
   }
   default:return rpc(method,args);
  }
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:860},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  const writes=[],errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await routeApp(page,writes,playService);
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
    'main button:not(.tcard *),main .wl-candidate,main .ea-standing,main .quiz-mode,main .ea-question-dialog[open],.atlas-flyout[open]')]
    .filter(n=>n.getClientRects().length&&n.scrollWidth>n.clientWidth+1).map(n=>[n.className,n.clientWidth,n.scrollWidth]));
   assert.deepEqual(issues,[],'width '+width+': '+JSON.stringify(issues));
   assert.deepEqual(errors,[]);
  };
  const group=q('.ea-tabs [data-group=jogar]');
  const go=async(index,view)=>{
   await group.click();
   await q('.ea-hub-jogar button').nth(index).click();
   await q('main[data-view='+view+']').waitFor();
   assert.equal(await q('.wl-highlights,.cs-shortcut').count(),0);
  };
  const widths=[1366,1024,851,850,768,390,360,320];
  const sizes=async key=>{
   for(const width of widths){
    await fit(width);
    if([1366,390,320].includes(width))await shot(key+width);
   }
   await fit(1366);
  };
  const log=method=>page.evaluate(m=>play.log.filter(([key])=>key===m).map(([,args])=>args),method);
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await page.evaluate(()=>document.fonts.ready);
  await go(1,'quiz');await q('.ea-quota').waitFor();
  await sizes('quiz');
  assert.equal(await q('.quiz-daily h1').evaluate(n=>getComputedStyle(n).color),'rgb(246, 241, 223)');
  await q('.quiz-daily-main button').focus();await page.keyboard.press('Tab');
  assert.ok(await q('.quiz-mode .btn').evaluate(n=>document.activeElement===n));
  await page.keyboard.press('Enter');await q('.quiz-mode input').waitFor();await fit(320);
  await button('Recolher duelo').click();await button('Abrir desafio').click();
  await q('.quiz-field fieldset').first().waitFor();await fit(320);await shot('weekly');
  await button('Recolher desafio').click();
  await q('.quiz-daily-main button').tap();await q('.quiz-daily [role=alert]').waitFor();
  await button('Tentar novamente').click();await q('.opt').first().waitFor();
  const opens=await log('app_open_quiz_question');
  assert.equal(opens.length,2);assert.deepEqual(opens[0],opens[1]);assert.ok(opens[0].p_run);
  await fit(390);await shot('question');
  await q('.opt').first().evaluate(node=>{node.click();node.click()});
  await q('.opt.correct').waitFor();await shot('answered');
  assert.match(await q('.ea-round [role=status]').innerText(),/Carcará/);
  assert.equal((await log('app_answer_quiz')).length,1);
  await button('Próxima').click();await q('.opt').nth(1).tap();await button('Próxima').click();
  await q('.opt').nth(1).click();await page.getByText(/Não foi possível confirmar a resposta/).waitFor();
  await button('Tentar novamente').click();
  await page.getByText(/chegou fora do prazo/).waitFor();
  assert.equal(await q('.opt.correct,.opt.wrong').count(),0);
  await button('Próxima').click();
  await page.getByText('Pergunta 5 de 5').waitFor();
  await q('.opt').nth(1).press('Enter');await button('Ver resultado').click();
  await q('.ea-result').waitFor();await button('Treinar').waitFor();await fit(320);await shot('result');
  assert.equal((await log('app_finish_quiz_receipt')).length,1);
  assert.deepEqual(await q('.ea-result .ea-receipt span').allTextContents(),['+20 moedas','+10 Pétalas']);
  assert.match(await q('.ea-result').innerText(),/20 pontos educativos/);
  await page.waitForFunction(()=>document.querySelector('.ea-player [data-unit=petals] b')?.textContent==='510');
  assert.deepEqual((await log('app_answer_quiz')).map(a=>a.p_question),['q1','q2','q3','q3','q4','q5']);
  const replies=await log('app_answer_quiz');
  assert.deepEqual(replies[2],replies[3]);assert.equal(replies[4].p_option,null);
  assert.deepEqual((await log('app_open_quiz_question')).map(a=>a.p_position),[1,1,2,3,4,5]);
  await button('Voltar ao quiz').click();await q('.quiz-daily').waitFor();await button('Treinar').waitFor();
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');await sizes('practice');
  await q('.ea-rank-link').click();await q('.ea-standing').first().waitFor();
  await sizes('knowledge');await button('Ranqueada').click();await sizes('ranked');
  await q('.ea-standing').first().press('Enter');await q('main[data-view=jogador]').waitFor();
  await page.evaluate(()=>play.outside=true);await q('main button').first().click();await q('.ea-own').waitFor();
  assert.match(await q('.ea-own').innerText(),/63/);
  await page.evaluate(()=>play.unavailable=true);await button('Ir ao quiz').click();await q('.ea-rank-link').click();
  await button('Tentar novamente').waitFor();await page.evaluate(()=>{play.unavailable=false;play.noPlayers=true});
  await button('Tentar novamente').click();await page.getByText('Ainda não há pontuações.').waitFor();
  await go(2,'jogar');
  const pick=q('.wl-candidate'),start=q('.wl-begin');
  await pick.first().waitFor();await sizes('setup');
  await q('[data-mode=guide]').click();await button('Entrar no amistoso').waitFor();await fit(320);await shot('friendly');
  await q('[data-mode=ranked]').click();await button('Salvar time').waitFor();await fit(320);await shot('ranked-edit');
  await q('[data-mode=solo]').click();await fit(390);
  await q('.wl-rules-toggle').press('Enter');await q('.wl-rules-toggle').press('Space');
  await q('.wl-team-filters summary').click();await q('.wl-team-filters input').fill('zzzzz');
  await page.getByText('Nenhuma carta com esses filtros.').waitFor();await q('.wl-team-filters input').fill('');
  for(let i=0;i<5;i++)await pick.nth(i).press('Enter');
  await q('.wl-roster summary').click();await fit(320);await q('.wl-roster summary').scrollIntoViewIfNeeded();await shot('roster');
  await q('.wl-roster summary').click();await q('.wl-team-filters summary').click();
  assert.equal(await pick.last().getAttribute('aria-disabled'),'true');
  assert.equal((await log('app_match_start')).length,0);
  await pick.last().scrollIntoViewIfNeeded();await shot('sticky');
  assert.ok(await start.evaluate(n=>n.getBoundingClientRect().top>=0));
  await start.click();await q('.ea-match .ea-hand-photo').first().waitFor();await fit(390);assert.ok(await q('.wl-game-status').evaluate(n=>n.getBoundingClientRect().top>=0));await shot('hand');
  assert.equal((await log('app_match_start'))[0].p_cards.length,5);
  for(let i=0;i<5;i++){
   await q('.ea-hand-photo').first().tap();await q('.ea-question-dialog[open]').waitFor();
   if(!i){
    await page.keyboard.press('Escape');await fit(320);await shot('bonus');
    await q('.ea-question-dialog button').nth(1).tap();
   }else await q('.ea-question-dialog button').last().click();
   await q('.duel').waitFor();await fit(i?390:320);
   if(!i)await shot('round');
   if(i<4)await button('Próxima rodada').click();
  }
  await page.getByText(/Limite diário de recompensas/).waitFor();
  assert.equal(await q('.ea-receipt').count(),0);await button('Jogar de novo').click();
  assert.equal((await log('app_match_play_receipt')).length,5);
  await fit(1366);await page.evaluate(()=>play.empty=true);
  await go(1,'quiz');await go(2,'jogar');await button('Ver pacotes').waitFor();
  await page.evaluate(()=>{play.empty=false;play.broken=true});
  await go(1,'quiz');await go(2,'jogar');await q('.ea-pick-photo[hidden]').waitFor({state:'attached'});
  await switchLanguage(page,'EN');
  await page.evaluate(()=>document.documentElement.dataset.theme='light');await sizes('game-en');
  await go(1,'quiz');await sizes('quiz-en');
  await fit(390);await q('.atlas-strip [data-group=jogar]').tap();await shot('menu');
  const gameLink=q('.atlas-flyout button').last();
  assert.match(await gameLink.innerText(),/Equilíbrio/);
  assert.match(await gameLink.innerText(),/Protect your habitat in six rounds \(PT\)/);
  await gameLink.tap();
  await page.frameLocator('.ea-equilibrio iframe').locator('#demoHospital').waitFor();
  await q('.eq-tools').getByRole('button',{name:'Full view',exact:true}).waitFor();
  assert.equal(await q('.ea-field-cover').count(),0);
  await q('.atlas-strip [data-group=jogar]').tap();await q('.atlas-flyout').getByText('Trilhas',{exact:false}).first().click();
  await q('.trails-start').waitFor();
  await q('.atlas-strip [data-group=hoje]').tap();await q('main[data-view=hoje]').waitFor();
  await fit(1366);
  for(const flag of ['lock','hide']){
   await page.evaluate(key=>localStorage.setItem(key,'1'),flag);await page.reload();await go(2,'jogar');
   await pick.first().waitFor();
   assert.equal(await q('.wl-game-modes button').count(),flag==='lock'?2:0);
   if(flag==='lock'){await q('[data-mode=ranked]').click();await page.getByText(/autorização do responsável/).waitFor()}
  }
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Jogar PT/EN, 8 widths, themes, quiz retry, timer, single answer, rank, team, bonus, 5 rounds, restrictions, Trilhas and Equilíbrio');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
