// Run with Playwright and React 18.3.1. All network requests are intercepted.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const repo=path.resolve(__dirname,'..'), origin='https://wildlens.test';
const html=fs.readFileSync(path.join(repo,'index.html'),'utf8');
const out=process.env.WL_ARTIFACTS;
async function lostQuizResult(browser){
 const raw=fs.readFileSync(path.join(repo,'app.min.js'),'utf8');
 const sessionCheck=raw.slice(raw.indexOf('async function emaeSessionMatches('),raw.indexOf('async function encyclopediaCatalog('));
 const quiz=raw.slice(raw.indexOf('function QuizTab('),raw.indexOf('function AchievementsTab('));
 assert.ok(quiz.startsWith('function QuizTab('));
 for(const lang of ['pt','en']){
   const page=await browser.newPage({viewport:{width:320,height:640}});
   page.setDefaultTimeout(4500);
   try{
     const en=lang==='en';
     await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<div id="root"></div>'}));
     async function mount(user){
       await page.goto(origin+'/quiz');
       for(const file of ['react-18.3.1/react.production.min.js','react-dom-18.3.1/react-dom.production.min.js'])
         await page.addScriptTag({path:path.join(repo,'assets/runtime',file)});
       await page.addScriptTag({content:`
         const {useState,useEffect,useRef}=React;
         const QuizDuel=()=>null,WeeklyFieldCase=()=>null,RewardReceipt=({coins,petals})=>'reward '+coins+' / '+petals;
         const headerPhotos=[null,{preview:'/pic'}],FieldRewards={notify(){}};
         window.finishCalls=[];window.rounds=0;
         const db={auth:{getSession:async()=>({data:{session:{user:{id:window.otherAccount||${JSON.stringify(user)}}}}})},from:table=>{
           const query={select:()=>query,eq:(key,v)=>{query[key]=v;return query},order:()=>query,
             limit:async()=>{
               if(window.pausePack)await new Promise(done=>window.finishPack=done);
               return table==='pack_openings'&&query.user_id==='alpha'&&query.source==='quiz_reward'
               ?{data:[{opened_at:new Date().toISOString()}]}:{data:[]}}};
           return query;
         },rpc:async(name,args)=>{
           if(name==='app_open_quiz_question'){
             rounds++;
             return {data:{session_id:'session-test',question_id:'q'+args.p_position,
               question_text:'Question',species:args.p_position===1?'Ánswer':'Capivara',total:5,remaining_ms:25000,options:[{option_id:'opt',option_text:'Answer'}]}};
           }
           if(name==='app_answer_quiz')return {data:{correct:true,correct_option_id:'opt'}};
           if(name==='app_finish_quiz_receipt'){
             finishCalls.push(args.p_session);
             if(!window.online)throw Error('response lost');
             return {data:[{correct_count:5,total_questions:5,score:50,education_points_gained:50,reward_currency:30,reward_petals:2}]};
           }
           return {data:null};
         }};
       `+sessionCheck+quiz+`
         ReactDOM.createRoot(document.querySelector('#root')).render(React.createElement(QuizTab,{
           userId:${JSON.stringify(user)},lang:${JSON.stringify(lang)},onChanged:()=>{}
         }));
       `});
     }
     const button=name=>page.getByRole('button',{name,exact:true});
     const recover=button(en?'Retrieve result':'Recuperar resultado');
     await mount('alpha');
     await button(en?'Start quiz':'Iniciar quiz').click();
     for(let n=1;n<=5;n++){
       await page.locator('.opt').waitFor();
       const species=page.getByText(n===1?'Ánswer':'Capivara',{exact:true});
       assert.equal(await species.count(),n===1?0:1);
       await page.locator('.opt').click();
       await species.waitFor();
       await button(n===5?(en?'See result':'Ver resultado'):(en?'Next':'Próxima')).click();
     }
     await recover.waitFor();
     assert.deepEqual(await page.evaluate(()=>finishCalls),['session-test']);
     await mount('beta');
     await button(en?'Start quiz':'Iniciar quiz').waitFor();
     assert.equal(await recover.count(),0);
     await mount('alpha');
     await recover.waitFor();
     await page.evaluate(()=>window.online=true);
     await recover.evaluate(b=>{b.click();b.click()});
     await page.getByText('reward 30 / 2',{exact:true}).waitFor();
     await page.getByText(en?/One pack per day/:/um pacote por dia/).waitFor();
     assert.deepEqual(await page.evaluate(()=>[finishCalls,rounds,sessionStorage.length]),[['session-test'],0,0]);
     await mount('alpha');
     await button(en?'Start quiz':'Iniciar quiz').waitFor();
     assert.equal(await recover.count(),0);
     // A entrega diária só pode ser anunciada para a sessão que iniciou a consulta.
     await page.evaluate(()=>sessionStorage.setItem('emae_quiz_pending_v1_alpha','session-test'));
     await mount('alpha');
     await recover.waitFor();
     await page.evaluate(()=>{window.online=true;window.pausePack=true});
     await recover.click();
     await page.waitForFunction(()=>!!window.finishPack);
     await page.evaluate(async()=>{
       window.otherAccount='beta';window.finishPack();
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     });
     assert.equal(await page.getByText(en?/One pack per day/:/um pacote por dia/).count(),0);
     assert.deepEqual(await page.evaluate(()=>finishCalls),['session-test']);
   }finally{await page.close()}
 }
 console.log('PASS Quiz lost receipt, reload, other profile, double click, original rewards PT/EN');
}
async function test(){
 const browser=await chromium.launch({headless:true});
 try{
  await lostQuizResult(browser);
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1366,height:850}});
  page.setDefaultTimeout(6500);
  const errors=[],writes=[],games=[];
  let missing='',session=false;
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url()),p=url.pathname;
   if(req.method()!=='GET')writes.push(req.method());
   if(p.endsWith('/campo-v2.json'))games.push(p);
   if(url.origin!==origin)return route.abort();
   if(p==='/'){
    const stub=`window.calls=[];
     window.supabase={createClient:()=>({
      auth:{getSession:async()=>({data:{session:${session?'{user:{id:"fixture"}}':'null'}}}),
       onAuthStateChange:fn=>{window.changeSession=fn;return {data:{subscription:{unsubscribe(){}}}}}},
      rpc:name=>{window.calls.push(name);return new Promise(()=>{})}
     })};`;
    return route.fulfill({contentType:'text/html',body:html.replace(/<script[^>]+data-dependency="supabase"[^>]*><\/script>/,'<script>'+stub+'</script>')});
   }
   if(p===missing||!/^\/[\w./-]+$/.test(p)||p.includes('..'))return route.abort();
   const file=path.join(repo,p);
   if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
   return route.fulfill({path:file});
  });
  const one=s=>page.locator(s).first(),click=s=>one(s).click();
  const start=()=>one('#final .play-now').waitFor();
  const settle=()=>page.evaluate(()=>document.fonts.ready.then(()=>true));
  const shot=async name=>{if(out)await page.screenshot({path:path.join(out,'emae-'+name+'.png'),animations:'disabled'})};
  async function login(selector,back='Voltar'){
   await click(selector);
   await one('.auth input[type=email]').waitFor();
   assert.equal(await page.locator('.auth input[type=password]').count(),1);
   assert.equal(await page.locator('#emae-entrada').count(),0);
   assert.equal(await page.locator('html[data-emae-modal]').count(),0);
   assert.equal(page.url(),origin+'/');
   assert.equal(page.context().pages().length,1);
   await page.getByRole('link',{name:new RegExp(back)}).click();
   await start();
  }
  await page.goto(origin);
  await start();
  await settle();
  assert.match(await page.title(),/Ema'ẽ/);
  assert.equal(await one('header .brand').textContent(),"Ema'ẽ");
  assert.equal(await one('#final small').textContent(),'Alfa fechado · Em fase de testes');
  const authors=await page.evaluate(()=>landingGalleryCards.map(card=>card.photographer));
  assert.equal(await one('#capa h1').textContent(),'que tudo aquilo que a gente coleciona aqui, continue vivo lá fora');
  assert.equal(await page.locator('#bylines figure').count(),3);
  assert.equal(await page.locator('#conservacao article a[href^="https://"]').count(),2);
  assert.equal(await page.locator('#modes details').count(),5);
  assert.equal(await page.locator('#emae-entrada #trilhas,#emae-entrada #perfil,#places,#bylines p,nav a[href="#trilhas"]').count(),0);
  assert.deepEqual(await page.locator('#bylines h3').allTextContents(),['Alan da Costa','Felipe Peters','Joares May']);
  assert.deepEqual(await page.locator('#bylines a').evaluateAll(els=>els.map(a=>a.href)),['https://www.instagram.com/peters.felipe/','https://www.instagram.com/mayjoares/']);
  assert.equal(await page.locator('.wl-field').count(),0);
  assert.equal(await page.locator('#startup').isVisible(),false);
  assert.equal(await page.locator('input:not([type=range])').count(),0);
  for(const [w,h] of [[1366,850],[844,390],[768,1024],[430,932],[390,844],[320,568]]){
   await page.setViewportSize({width:w,height:h});
   await settle();
   const bad=await one('#emae-entrada').evaluate(host=>{
    const q=host.shadowRoot;
    return [...q.querySelectorAll('header,.bar,h1,h2,.cover,.actions,#bylines,.entry-actions,#bylines figure,.projects')].filter(el=>el.offsetWidth&&(el.getBoundingClientRect().right>innerWidth+1||el.scrollWidth>el.clientWidth+2)).map(el=>el.tagName+'.'+el.className);
   });
   assert.deepEqual(bad,[],w+' '+JSON.stringify(bad));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await shot(w);
  }
  assert.ok(await page.evaluate(()=>['EmaeSans','EmaeSerif'].every(family=>[400,700].every(weight=>document.fonts.check(weight+' 16px '+family,"Ema'ẽ")))));
  assert.equal(await page.locator('footer').count(),0);
  const contact=async(en=false)=>{
   const mobile=await one('#menu').isVisible();
   if(mobile)await click('#menu');
   await click('[data-act=contact]');
   assert.equal(await one('#reader h2').textContent(),en?'Feedback and contact':'Feedback e contato');
   assert.equal(await one('#reader .contact-link').getAttribute('href'),'mailto:contato@wildlens.com.br');
   await click('#reader summary');await one('#reader a[href="emae/OFL.txt"]').waitFor();
   for(const name of authors)assert.ok((await one('#reader details').textContent()).includes(name));
   assert.ok(await one('#reader').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await page.keyboard.press('Escape');await one('#reader[open]').waitFor({state:'hidden'});
   await one(mobile?'#menu:focus':'[data-act=contact]:focus').waitFor();
  };
  async function rivers(en=false){
   await click('#rivers');
   assert.equal(await one('#reader h2').textContent(),'Rios de Dentro');
   assert.equal(await page.locator('.river-goals li').count(),10);
   assert.equal(await page.locator('.river-shop li').count(),4);
   assert.equal(await page.locator('.river-picks button').count(),4);
   for(const choice of await page.locator('.river-picks button').all()){
    await choice.click();
    assert.equal(await choice.getAttribute('aria-pressed'),'true');
    assert.equal(await one('.river-label strong').textContent(),await choice.getAttribute('aria-label'));
    await one('.river-art').evaluate(async el=>{
     const bg=getComputedStyle(el).backgroundImage;
     const image=new Image();image.src=bg.slice(5,-2);await image.decode();
    });
   }
   assert.match(await one('.river-label p').textContent(),en?/Petals/:/Pétalas/);
   await click('.river-goals summary');await click('.river-shop summary');
   assert.ok(await one('#reader').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await page.keyboard.press('Escape');await one('#rivers:focus').waitFor();
  }
  await page.setViewportSize({width:320,height:640});
  await rivers();
  await page.setViewportSize({width:390,height:844});
  await contact();
  await login('.play-now');
  await click('#menu');
  await login('.mobile-access');
  await page.setViewportSize({width:1280,height:800});
  await login('header .access');
  // Percorre os formulários sem enviar dados, cadastrar ou pedir e-mail.
  await page.getByRole('button',{name:await page.locator('html').getAttribute('data-alfa')==='aberto'?'Jogar agora':'Já tenho convite',exact:true}).click();
  // Texto a 200% em 320 px, sem enviar o formulário.
  await one('#emae-acesso h1').waitFor();
  await page.setViewportSize({width:320,height:568});
  const zoom=await page.addStyleTag({content:'html{font-size:200%!important}'});
  const terms=one('#emae-acesso .ea-terms');
  await one('#ea-email').focus();
  for(let i=0;i<12&&!await terms.evaluate(el=>el===document.activeElement);i++)
   await page.keyboard.press('Tab');
  await one('#emae-acesso .ea-terms:focus-visible').waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.keyboard.press('Enter');
  await one('#emae-acesso dialog[open] .ea-circle:focus').waitFor();
  await page.keyboard.press('Tab');
  const reading=one('#emae-acesso .ea-document:focus');
  await reading.waitFor();
  assert.ok(await reading.evaluate(el=>el.clientHeight>=150&&el.scrollWidth<=el.clientWidth+1));
  await page.keyboard.press('PageDown');
  await page.waitForFunction(()=>document.querySelector('#emae-acesso .ea-document').scrollTop>0);
  await page.keyboard.press('Escape');
  await one('#emae-acesso .ea-terms:focus').waitFor();
  await page.keyboard.press('Enter');
  await one('#emae-acesso dialog[open]').waitFor();
  assert.equal(await one('#emae-acesso .ea-document').evaluate(el=>el.scrollTop),0);
  await page.keyboard.press('Escape');
  await zoom.evaluate(el=>el.remove());
  await page.setViewportSize({width:1280,height:800});
  await page.getByRole('link',{name:'Esqueceu a senha?'}).click();
  await page.getByRole('button',{name:'Enviar link de redefinição'}).waitFor();
  assert.equal(await page.locator('.auth input[type=password]').count(),0);
  await page.getByRole('link',{name:'Voltar ao login'}).click();
  await page.getByRole('link',{name:'Cadastre-se'}).click();
  await page.getByRole('button',{name:'Criar conta'}).waitFor();
  assert.deepEqual(await page.locator('.auth form input').evaluateAll(fields=>fields.map(f=>f.name)),
    ['player','email','password','repeat']);
  assert.equal(await page.locator('.auth input[type=password]').count(),2);
  await page.getByRole('link',{name:/Voltar/}).click();
  await start();
  await click('[data-act=en]');
  await click('#theme');
  await rivers(true);
  await contact(true);
  assert.equal(await one('#final small').textContent(),'Closed alpha · Testing in progress');
  await login('.play-now','Back');
  assert.equal(await one('.play-now').textContent(),await page.locator('html').getAttribute('data-alfa')==='aberto'?'Play now':'I have an invite');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');
  await click('#theme');
  await click('[data-act=pt]');
  console.log('PASS entry, in-place auth, language, theme and six viewports');
  await click('[data-act=pack]');
  await one('.wl-envelope-trigger').waitFor();
  await click('[data-act=unseal]');
  await one('.preview-card .full-card').waitFor();
  const seen=new Set();
  for(let i=0;i<5;i++){
   assert.match(await one('#reader .progress').textContent(),new RegExp((i+1)+' / 5'));
   assert.equal(await one('#reader .card .word').textContent(),"Ema'ẽ");
   assert.ok(authors.includes(await one('#reader .card .by').textContent()));
   assert.ok(await one('#reader .card').evaluate(el=>{
    const label=el.querySelector('.attributes small'),values=el.querySelector('.attributes');
    const title=el.querySelector('.species'),taxonomy=el.querySelector('.taxonomy');
    return el.dataset.model==='herbario'&&getComputedStyle(label).color===getComputedStyle(el).color&&
     [title,taxonomy,values].every(n=>n.scrollWidth<=n.clientWidth+1)&&
     values.getBoundingClientRect().bottom<=el.querySelector('.signature').getBoundingClientRect().top;
   }),'Identidade, contraste e espaço para os dados na demonstração');
   seen.add(await one('#reader h2').textContent());
   if(i===0){
    await click('#reader [data-act=zoomCard]');
    await click('[data-act=returnCard]');
    await shot('sample');
    // Um botão que sobe ao receber o ponteiro pode oscilar entre dois quadros.
    await page.mouse.move(1,1);
    const next=one('#reader [data-act=later]');
    const rect=await next.boundingBox();
    await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height-1);
    const tops=await next.evaluate(async el=>{
     const frames=[];
     for(let frame=0;frame<8;frame++){
      await new Promise(resolve=>requestAnimationFrame(resolve));
      frames.push(el.getBoundingClientRect().top);
     }
     return frames;
    });
    assert.equal(new Set(tops).size,1,'Próxima carta precisa permanecer estável até a borda');
   }
   if(i!==4)await click('#reader [data-act=later]');
  }
  assert.equal(seen.size,5);
  assert.deepEqual(await page.evaluate(()=>window.calls),[]);
  assert.deepEqual(writes,[]);
  assert.deepEqual(games,[]);
  await login('dialog .play-now');
  await click('#gallery');
  const names=[];
  for(let i=0;i<9;i++){
   names.push(await one('#reader .card .by').textContent());
   await click('#reader [data-act=later]');
  }
  assert.deepEqual(names,authors);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('#emae-entrada').shadowRoot.activeElement?.id==='gallery');
  await click('nav a[href="#fotografos"]');
  assert.equal(page.url(),origin+'/');
  await click('#bylines .print');await click('.nextphoto');
  assert.match(await one('#reader h2').textContent(),/Rabo-branco/);
  await page.keyboard.press('Escape');
  await click('#moreart');assert.equal(await page.locator('#reader .proof img').count(),2);
  await page.keyboard.press('Escape');
  await click('.spread');await click('#scan');await one('#flip.turned').waitFor();
  await click('#scan');await click('#outside');
  await one('#reader[open]').waitFor({state:'detached'});
  await one('html[data-emae-modal]').waitFor({state:'detached'});
  await one('#antas:focus').waitFor();
  assert.equal(page.url(),origin+'/');
  assert.equal(await page.locator('html[data-emae-modal]').count(),0);
  await login('#final .play-now');
  assert.deepEqual(await page.evaluate(()=>window.calls),[]);
  assert.deepEqual(writes,[]);
  assert.deepEqual(games,[]);
  console.log('PASS sample pack, gallery, focus, photo credits, no wallet operations or game preload');
  await click('[data-act=pack]');
  await page.evaluate(()=>window.changeSession('SIGNED_IN',{user:{id:'fixture'}}));
  await page.waitForFunction(()=>window.calls.includes('app_legal_status_v2'));
  assert.equal(await page.locator('#emae-entrada,html[data-emae-modal]').count(),0);
  await page.evaluate(()=>window.changeSession('SIGNED_OUT',null));
  await start();
  session=true;
  await page.reload();
  await page.waitForFunction(()=>window.calls.includes('app_legal_status_v2'));
  assert.equal(await page.locator('#emae-entrada').count(),0);
  session=false;
  for(missing of ['/emae/entrada.js','/emae/entrada.css','/landing-gallery.js']){
   await page.goto(origin);
   await page.getByRole('button',{name:'Entrar no WildLens',exact:true}).click();
   await one('.auth input[type=email]').waitFor();
  }
  missing='';
  await page.goto(origin+'/?error=invalid_request&error_description=example');
  await page.waitForFunction(()=>!!document.querySelector('#root .auth, #root .err'));
  assert.equal(await page.locator('#emae-entrada').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS session changes, existing account, callback handling and fallback on asset failures');
  // Mesmo HTML e serviços simulados. Cada navegador decide se e quando oferece a instalação.
  await page.setViewportSize({width:320,height:680});
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'userAgent',{value:localStorage.testUA||'Android'});
   Object.defineProperty(navigator,'standalone',{value:localStorage.testInstalled==='yes'});
  });
  await page.goto(origin);
  await start();await settle();
  const install=page.getByRole('button',{name:'Instalar app',exact:true});
  const guide=page.locator('emae-instalar dialog');
  const offer=outcome=>page.evaluate(choice=>{
   const event=new Event('beforeinstallprompt',{cancelable:true});
   event.prompt=async()=>{
    window.prompts=(window.prompts||0)+1;
    if(choice==='error')throw Error('Unavailable');
    return {outcome:choice};
   };
   window.dispatchEvent(event);
   return event.defaultPrevented;
  },outcome);
  assert.equal((await install.boundingBox()).y,(await one('.play-now').boundingBox()).y);
  await install.click();
  await guide.waitFor();
  assert.match(await guide.innerText(),/Chrome/);
  assert.doesNotMatch(await guide.innerText(),/Safari/);
  await shot('android');
  assert.ok(await offer('dismissed'));
  assert.equal(await page.evaluate(()=>window.prompts),undefined);
  await page.getByRole('button',{name:'Instalar agora'}).click();
  await guide.waitFor({state:'hidden'});
  await install.click();
  await guide.waitFor();
  assert.equal(await page.evaluate(()=>window.prompts),1);
  await page.keyboard.press('Escape');
  await offer('error');await install.click();await guide.waitFor();
  await guide.getByRole('button',{name:'Fechar'}).click();
  await offer('accepted');
  await install.evaluate(b=>{b.click();b.click()});
  await install.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>window.prompts),3);
  await page.evaluate(()=>localStorage.testUA='iPhone');
  await page.reload();await start();
  await install.click();
  assert.match(await guide.innerText(),/Adicionar à Tela de Início/);
  assert.doesNotMatch(await guide.innerText(),/Chrome/);
  await shot('iphone');
  await page.keyboard.press('Escape');
  await click('#menu');await click('[data-act=en]');await click('#menu');await click('#theme');
  await page.getByRole('button',{name:'Install app',exact:true}).click();
  assert.match(await guide.innerText(),/Add to Home Screen/);
  await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  await guide.waitFor({state:'hidden'});
  await page.evaluate(()=>localStorage.testInstalled='yes');
  await page.reload();await start();
  assert.equal(await page.locator('emae-instalar:visible').count(),0);
  assert.deepEqual(writes,[]);
  assert.deepEqual(errors,[]);
  console.log('PASS installation offer, dismissal, retry, Android/iOS instructions, language and installed state');
 } finally {await browser.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1});
