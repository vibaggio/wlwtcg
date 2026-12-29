// Node 24 + Playwright. Mesma pergunta fictícia do test-emae-jogar-browser.
// Não consulta o banco. As evidências contêm só contagens e telas pós-correção.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const base=process.env.RA05_BASE==='1',out=process.env.WL_ARTIFACTS;
const sizes=[[320,568],[360,740],[390,844],[432,960],[768,1024],[1024,768],[1366,768]];
const metrics=[],counts=[];
function service(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const opt=JSON.parse(localStorage.getItem('qa-lang'));
 fixture.lang=opt.lang;
 const who=opt.side;
 const user={id:who};
 api.auth.getSession=async()=>({data:{session:{user}}});
 api.auth.getUser=async()=>({data:{user}});
 const qa=window.qa={opens:0,answers:0,finishes:0,duel:0,votes:0,credit:0,mode:'question',until:25};
 const question='Qual destes animais é uma ave?',options=['Anta','Carcará','Jiboia','Gato-maracajá'];
 const taint={explanation:'FUTURE-NOTE',source:'FUTURE-SOURCE',future:'FUTURE-ANSWER'};
 api.rpc=async(name,a={})=>{
  if(name==='app_knowledge_status')return {data:{tier:'aprendiz',rank:290,floor:200,next_at:400,allowed:['facil','media']}};
  if(name==='app_quiz_status')return {data:[{plays:1,max_plays:3}]};
  if(name==='app_open_quiz_question'){
   qa.opens++;
   const i=a.p_position;
   return {data:{...taint,session_id:'quiz-local',question_id:'q'+i,difficulty:'facil',remaining_ms:i===4?150:25000,
    question_text:question,total:5,options:options.map((option_text,k)=>({option_id:k+1,option_text}))}};
  }
  if(name==='app_answer_quiz'){
   qa.answers++;
   if(qa.delay)await new Promise(done=>{qa.resume=done});
   if(qa.fail){qa.fail=false;return {error:true}}
   return {data:{correct:a.p_option===2&&a.p_question!=='q3',expired:a.p_question==='q3'||a.p_option===null,
    question_id:a.p_question,correct_option_id:2,...(qa.metadata||{})}};
  }
  if(name==='app_finish_quiz_receipt'){
   qa.finishes++;
   if(qa.lost)return {error:true};
   qa.credit++;
   return {data:[{total_questions:5,correct_count:2,reward_currency:20,reward_petals:10,education_points_gained:20,...qa.payload}]};
  }
  if(name==='quiz_duel'){
   if(a.p_action==='answer'){qa.votes++;qa.choice=a.p_option}
   const phase=qa.mode;
   const first=phase==='reveal'&& !qa.round||qa.round===1&&phase==='question';
   const score=phase==='done'||qa.round>1||qa.round===1&&phase==='reveal'?1:0;
   const mine=first?Number(who==='b'):score,theirs=first?1-mine:score;
   const data={code:a.p_code,phase,round:qa.round||0,game:qa.game||1,mine,theirs:qa.partial?null:theirs,seconds:qa.until,
    ...taint,question,options:options.map((text,k)=>({id:k+1,text})),choice:qa.choice,
    correct:phase==='reveal'?2:undefined};
   if(qa.hold){qa.hold=false;await new Promise(done=>{qa.late=done})}
   qa.duel++;
   if(!navigator.onLine)return {error:{message:'Failed to fetch'},status:0};
   return {data};
  }
  return rpc(name,a);
 };
}
const stable=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const quiz=async p=>{
 await p.locator('.ea-tabs [data-group=jogar]').tap();
 await p.locator('.ea-hub-jogar [data-to=quiz]').tap();
 await p.locator('.quiz-daily-main button').first().waitFor();
};
async function visit(browser,{lang='pt',theme='light',missing=false,side='a',duel=false}={}){
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,colorScheme:theme,reducedMotion:'reduce'});
 const errors=[],writes=[];
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(/FUTURE-/.test(m.text()))errors.push('console')});
 await p.addInitScript(opt=>{
  if(top!==window)return;
  localStorage.setItem('qa-lang',JSON.stringify({lang:opt.lang,side:opt.side}));
  localStorage.setItem('wildlens.theme',opt.theme);
  localStorage.setItem('emae_first_packs_'+opt.side,'done');
  localStorage.setItem('wl_app_welcome_v1_'+opt.side,'seen');
  if(opt.duel){
   // Controlar a cadência dos polls. Cada mudança dispara a leitura real de estado.
   const interval=window.setInterval;
   window.setInterval=(fn,ms,...args)=>interval(fn,[2500,5000,15000].includes(ms)?600000:ms,...args);
  }
  if(opt.duel)sessionStorage.setItem('wildlens.quiz.duel.'+opt.side,'ABCDEF123456');
 },{lang,theme,side,duel});
 await routeApp(p,writes,service);
 if(missing)await p.route('**/quiz-educativo-ra05.js*',r=>r.abort());
 await p.goto(origin);await quiz(p);await p.evaluate(()=>document.fonts.ready);
 assert.deepEqual(await p.evaluate(()=>[fixture.lang,document.documentElement.dataset.theme]),[lang,theme]);
 return {p,close:async()=>{await safe(p);await p.close();assert.deepEqual(errors,[]);assert.deepEqual(writes,[])}};
}
async function safe(p){
 const clean=await p.evaluate(()=>!(/FUTURE-/.test(document.querySelector('main[data-view]').outerHTML)||
  /FUTURE-|Qual destes animais|Carcará/.test(JSON.stringify([sessionStorage,localStorage,history.state]))));
 assert.ok(clean,'Não guardar nem mostrar conteúdo futuro');
 assert.ok(!/FUTURE-/.test(await p.locator('main[data-view]').ariaSnapshot()));
}
async function shot(p,name){
 if(out)await p.screenshot({path:path.join(out,name+'.jpg'),quality:90,animations:'disabled'});
}
async function measure(p,lang,theme,stage){
 for(const scale of [100,150]){
  await p.evaluate(n=>document.documentElement.style.setProperty('font-size',n+'%','important'),scale);
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.evaluate(stage=>document.querySelector(stage==='result'?'.ea-result':'.ea-round [role=status]')
    .scrollIntoView({block:stage==='result'?'start':'center',behavior:'instant'}),stage);
   await stable(p);
   const data=await p.evaluate(stage=>{
    const box=document.querySelector(stage==='result'?'.ea-result':'.ea-round [role=status]');
    const action=document.querySelector(stage==='result'?'.qs-study button':'.ea-round>button:last-child');
    const r=box.getBoundingClientRect(),a=action?.getBoundingClientRect();
    const overflow=[document.documentElement,...document.querySelectorAll('.ea-round,.ea-round :is(button,dl,dd,h1,h2,section)')]
     .filter(n=>n.offsetWidth&&n.scrollWidth>n.clientWidth+2);
    return [Math.round(r.top),Math.round(r.height),a?Math.round(a.top):'',a?+action.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)):'',overflow.length];
   },stage);
   const key=[stage,lang,theme,scale,width,height].join(',');
   metrics.push([key,...data].join(','));
   if(!base)assert.equal(data.at(-1),0,key);
   if(scale===100&&[320,390,1366].includes(width))await shot(p,[stage,lang,theme,width].join('-'));
  }
 }
 await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
 await p.setViewportSize({width:320,height:568});
}
async function solo(browser,lang,theme,missing=false){
 const {p,close}=await visit(browser,{lang,theme,missing}),q=s=>p.locator(s);
 const enhanced=!base&&!missing,answer=q('.opt'),next=q('.ea-round>button:last-child');
 await q('.quiz-daily-main button').tap();await answer.first().waitFor();
 await p.evaluate(()=>qa.delay=true);
 await answer.first().evaluate(b=>{b.click();b.click()});
 await p.waitForFunction(()=>!!qa.resume);await safe(p);
 assert.equal(await q('.qs-feedback,.correct,.wrong').count(),0);
 await p.evaluate(()=>{qa.delay=false;qa.resume()});
 await q('.opt.wrong').waitFor();await safe(p);
 if(enhanced){
  assert.deepEqual(await q('.qs-pair dd').allTextContents(),['Anta','Carcará']);
  await stable(p);
  assert.ok(await next.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
 }
 if(!missing)await measure(p,lang,theme,'answer');
 await next.press('Enter');await answer.nth(1).tap();await q('.opt.correct').waitFor();
 if(enhanced)assert.deepEqual(await q('.qs-pair dd').allTextContents(),['Carcará']);
 await next.tap();await p.evaluate(()=>qa.fail=true);
 await answer.nth(1).tap();await p.getByText(/could not be confirmed|Não foi possível confirmar/).waitFor();
 assert.equal(await q('.qs-feedback').count(),0);
 await next.tap();await p.getByText(/after the deadline|fora do prazo/).waitFor();
 if(enhanced)assert.deepEqual(await q('.qs-pair dd').allTextContents(),['Carcará']);
 await next.tap();await p.getByText(/Pergunta 5 de 5|Question 5 of 5/).waitFor();
 await answer.nth(1).press('Space');await q('.opt.correct').waitFor();
 await next.evaluate(b=>{b.click();b.click()});
 const receipt=q('.ea-result .ea-receipt span');
 await receipt.first().waitFor();await safe(p);
 const rewards=await receipt.allTextContents();
 assert.deepEqual(rewards,lang==='pt'?['+20 moedas','+10 Pétalas']:['+20 coins','+10 Petals']);
 assert.ok(!/Carcará|Anta|Qual destes animais/.test(await q('.ea-result').innerText()));
 assert.ok(/20 (education points|pontos educativos)/.test(await q('.ea-result').innerText()));
 if(!missing)await measure(p,lang,theme,'result');
 if(enhanced){
  await q('.qs-study button').press('Enter');
  await q('.wl-species-list').waitFor();
  assert.equal(await q('.wl-species-card.is-open').count(),0);
  await q('.ea-return').click();await q('.ea-result').waitFor();
  await q('.qs-study button:focus').waitFor();
  assert.deepEqual(await receipt.allTextContents(),rewards);
  await q('.ea-round-actions button').nth(1).click();await q('.quiz-daily').waitFor();
 }else assert.equal(await q('.qs-study').count(),0);
 const calls=await p.evaluate(()=>[qa.opens,qa.answers,qa.finishes,qa.credit]);
 assert.deepEqual(calls,[5,6,1,1]);
 if(!missing)counts[(lang==='en'?2:0)+(theme==='dark'?1:0)]=['solo',lang,theme,...calls,0,0,20,10,20];
 await close();
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  if(out)fs.mkdirSync(out,{recursive:true});
  console.log(browser.version());
  if(!base)await solo(browser,'pt','light',true);
  for(const lang of ['pt','en'])for(const theme of ['light','dark']){
   await solo(browser,lang,theme);console.log('OK',lang,theme);
  }
  if(out){
   fs.writeFileSync(path.join(out,'medidas.csv'),['stage,lang,theme,text,width,height,top,boxHeight,actionTop,actionCenterVisible,overflows',...metrics].join('\n')+'\n');
   fs.writeFileSync(path.join(out,'chamadas.csv'),['case,lang,theme,open,answer,finish,credit,duel,duelAnswer,coins,petals,points',...counts.map(row=>row.join(','))].join('\n')+'\n');
  }
  console.log(metrics.length,'medições');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
