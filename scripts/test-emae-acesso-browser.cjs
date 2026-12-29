// Chromium e WebKit, React 18.3.1. Sem acesso ao serviço de autenticação, contas ou e-mails reais.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), origin='https://wildlens.test';
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const out=process.env.WL_ARTIFACTS;
function fakeService(signedIn){
  const session={user:{id:'test'},access_token:'recovery-fixture'};
  let current=signedIn?session:null;
  const calls=window.calls=[];
  const record=(name,args)=>calls.push({name,args});
  const auth={
    getSession:async()=>({data:{session:current}}),
    onAuthStateChange(fn){window.emitSession=next=>{current=next;fn(next?'SIGNED_IN':'SIGNED_OUT',next)};return {data:{subscription:{unsubscribe(){}}}}},
    async signInWithPassword(args){
      record('login',args);
      if(window.hold)await new Promise(r=>window.finish=r);
      if(window.accept){window.emitSession(session);return {data:{session}}}
      return {error:{message:'Falha de teste'}};
    },
    async signUp(args){record('signup',args);return {data:{session:null}}},
    async resetPasswordForEmail(email,options){record('reset',{email,options});return {}},
    async resend(args){record('resend',args);return {}},
    async getUser(){record('getUser');return {data:{user:{id:'test',email_confirmed_at:'2026-01-01'}}}},
    async signOut(args){record('signOut',args);window.emitSession(null);return {}},
    async updateUser(args){record('update',args);return {}}
  };
  window.supabase={createClient:()=>({auth,rpc:name=>{record(name);return new Promise(()=>{})}})};
}
async function routeAuth(page,writes,session,omitted,documentHTML){
    await page.route('**/*',route=>{
      const req=route.request(),url=new URL(req.url()),p=url.pathname;
      if(req.method()!=='GET'){writes.push(req.method());return route.abort()}
      if(url.origin!==origin)return route.abort();
      if(p==='/'){
        const stub='<script>('+fakeService.toString()+')('+session()+')</script>';
        return route.fulfill({contentType:'text/html',body:documentHTML.replace(/<script[^>]+data-dependency="supabase"[^>]*><\/script>/,()=>stub)});
      }
      if(p===omitted()||!/^\/[\w./-]+$/.test(p)||p.includes('..'))return route.abort();
      const file=path.join(root,p);
      return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
    });
}
// A29. Simula a volta do e-mail ao Alfa sem abrir links reais ou contatar o servidor.
async function mobileRecovery(engine){
  const browser=await engine.launch();
  try{
    for(const [width,height] of [[320,568],[390,844]]){
      const ctx=await browser.newContext({isMobile:true,hasTouch:true,locale:'pt-BR',
        reducedMotion:'reduce',serviceWorkers:'block',viewport:{width,height}});
      try{
        const page=await ctx.newPage(),errors=[],writes=[];
        page.setDefaultTimeout(10000);
        page.on('pageerror',e=>errors.push(e.message));
        await routeAuth(page,writes,()=>true,()=>'',html.replace('data-alfa="fechado"','data-alfa="aberto"'));
        const calls=()=>page.evaluate(()=>window.calls);
        const btn=name=>page.getByRole('button',{name,exact:true});
        const callback=async suffix=>{
          await page.goto('about:blank');
          await page.goto(origin+'/'+suffix);
          await page.locator('#emae-acesso[data-screen=callback]').waitFor();
          await page.waitForFunction(()=>!location.hash&&!location.search);
          assert.equal(page.url(),origin+'/');
          assert.equal(await page.evaluate(()=>document.documentElement.dataset.alfa),'aberto');
        };
        const fits=async()=>{
          await page.evaluate(()=>document.fonts.ready.then(()=>true));
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 &&
            [...document.querySelectorAll('.ea-panel input,.ea-panel button,.ea-panel h2')].every(el=>{
              const r=el.getBoundingClientRect();
              return r.left>=-1&&r.right<=innerWidth+1&&r.width>0;
            })),engine.name()+' '+width+' layout');
        };
        const valid='#access_token=recovery-fixture&expires_in=3600&token_type=bearer&type=recovery';
        await callback(valid);
        const first=page.getByLabel('Nova senha',{exact:true}),repeat=page.getByLabel('Repita a senha');
        for(const field of [first,repeat]){
          assert.equal(await field.getAttribute('autocomplete'),'new-password');
          assert.equal(await field.getAttribute('type'),'password');
        }
        await fits();
        const password='qa-mobile-2026';
        await first.tap();await first.fill(password);await first.press('Enter');
        assert.ok(await repeat.evaluate(el=>document.activeElement===el));
        await repeat.tap();await repeat.fill('diferente');
        await repeat.press('Enter');
        await page.locator('.ea-panel [role=alert]').waitFor();
        assert.deepEqual(await calls(),[]);
        await page.setViewportSize({width:height,height:width});
        await fits();
        await repeat.fill(password);await btn('Salvar senha').tap();
        await page.locator('.ea-panel [role=status]').waitFor();
        assert.deepEqual(await calls(),[{name:'update',args:{password}}]);
        assert.equal(await first.inputValue(),'');
        assert.equal(await repeat.inputValue(),'');
        assert.ok(await btn('Salvar senha').isDisabled());
        await page.setViewportSize({width,height});
        await fits();
        await callback(valid);
        await first.fill(password);await repeat.fill(password);
        await page.evaluate(()=>window.emitSession({user:{id:'other'},access_token:'other'}));
        await btn('Redefinir senha').waitFor();
        assert.equal(await first.count(),0);
        assert.deepEqual(await calls(),[]);
        await callback('#error=access_denied&error_code=otp_expired&type=recovery');
        await fits();
        const email='conta@example.test';
        await page.getByLabel('Seu email').fill(email);
        await btn('Redefinir senha').tap();
        await page.locator('.ea-panel [role=status]').waitFor();
        assert.deepEqual(await calls(),[{name:'reset',args:{email,options:{redirectTo:origin}}}]);
        assert.deepEqual(errors,[]);
        assert.deepEqual(writes,[]);
        console.log('A29 OK',engine.name(),width,'toque, teclado, rotação, troca de sessão e link expirado');
      }finally{await ctx.close()}
    }
  }finally{await browser.close()}
}
async function test(){
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
    page.setDefaultTimeout(6500);
    const errors=[],writes=[];
    let signedIn=false,missing='';
    page.on('pageerror',e=>errors.push(e.message));
    await routeAuth(page,writes,()=>signedIn,()=>missing,html);
    const q=s=>page.locator(s);
    const button=name=>page.getByRole('button',{name,exact:true});
    const link=name=>page.getByRole('link',{name,exact:true});
    const open=async()=>{await page.goto(origin+'/');await button(html.includes('data-alfa="aberto"')?'Jogar agora':'Já tenho convite').click();await q('.auth input[type=email]').waitFor()};
    const calls=()=>page.evaluate(()=>window.calls);
    const keys=async()=>(await calls()).map(x=>x.name);
    const shot=async title=>{
      if(out)await page.screenshot({path:path.join(out,title+'.png'),animations:'disabled',fullPage:true});
    };
    const check=async title=>{
      await page.evaluate(()=>document.fonts.ready.then(()=>true));
      const issues=await page.evaluate(()=>{
        const findings=[];
        if(document.documentElement.scrollWidth>innerWidth+1)findings.push('body');
        for(const el of document.querySelectorAll('#emae-acesso :is(header,h1,h2,.ea-tools,.ea-control,button,label,.ea-panel,figcaption)')){
          const r=el.getBoundingClientRect();
          if(r.width&&(r.left< -1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2))findings.push([el.tagName,el.className,el.clientWidth,el.scrollWidth]);
        }
        return findings;
      });
      await shot(title);
      assert.deepEqual(issues,[],title+JSON.stringify(issues));
    };
    await open();
    assert.equal(await q('#emae-acesso h1').textContent(),"Entrar no Ema'ẽ");
    for(const [width,height] of [[1366,768],[390,844],[320,568],[768,1024],[844,390],[1024,768],[1440,900]]){
      await page.setViewportSize({width,height});
      await check('login-'+width);
      await link('Cadastre-se').click();
      await check('signup-'+width);
      await link('Entrar').click();
    }
    await button('Ativar modo escuro').click();
    await button('English').click();
    await check('login-en-dark');
    await link('Create an account').click();
    await check('signup-en-dark');
    await page.setViewportSize({width:320,height:568});
    await check('signup-en-dark-mobile');
    await link('Sign in').click();
    await link('Forgot your password?').click();
    await check('reset-en-dark-mobile');
    await link('Back to sign in').click();
    await button('Português').click();
    await button('Ativar modo claro').click();
    const bigger=await page.addStyleTag({content:':root {font-size:125% !important}'});
    await check('mobile-large-text');
    await bigger.evaluate(el=>el.remove());
    await button('Termos de Uso e Política de Privacidade').click();
    await q('dialog[open]').waitFor();
    assert.match(await q('dialog').innerText(),/revisão jurídica/);
    const notice=q('dialog[open] [data-alpha-info]');
    assert.match(await notice.innerText(),/retorno financeiro/);
    assert.match(await notice.innerText(),/reembolso quando aplicável/);
    await shot('terms');
    await page.keyboard.press('Escape');
    assert.equal(await q('dialog[open]').count(),0);
    assert.equal(await q('.ea-terms:focus').count(),1);
    assert.deepEqual(await calls(),[]);
    console.log('PASS PT/EN, light/dark, 7 viewports, legal document, keyboard focus');
    await page.setViewportSize({width:1280,height:800});
    const email='visitante@example.test',password='simulacao-local',player='naturalista_01';
    const typeEmail=()=>q('#ea-email').fill(email);
    await button('Entrar').click();
    assert.deepEqual(await calls(),[]);
    await typeEmail();
    await q('#ea-password').fill(password);
    assert.equal(await button('Mostrar senha').getAttribute('aria-pressed'),'false');
    await button('Mostrar senha').click();
    assert.equal(await button('Ocultar senha').getAttribute('aria-pressed'),'true');
    assert.equal(await q('#ea-password').getAttribute('type'),'text');
    await button('Ocultar senha').click();
    assert.equal(await q('#ea-password').getAttribute('type'),'password');
    await page.evaluate(()=>window.hold=true);
    await q('#ea-password').press('Enter');
    await q('button[type=submit]:disabled').waitFor();
    await q('#ea-password').press('Enter');
    assert.ok(await link('Cadastre-se').isDisabled());
    await link('Cadastre-se').press('Enter');
    assert.equal(await q('#emae-acesso').getAttribute('data-screen'),'login');
    assert.deepEqual(await calls(),[{name:'login',args:{email,password}}]);
    await page.evaluate(()=>window.finish());
    await page.getByRole('alert').waitFor();
    assert.equal(await page.getByRole('alert').textContent(),'Falha de teste');
    await link('Cadastre-se').click();
    assert.equal(await q('.err').count(),0);
    assert.equal(await q('#ea-email').inputValue(),email);
    assert.equal(await q('#ea-password').inputValue(),'');
    assert.ok(await q('#ea-player').evaluate(el=>el.required));
    await q('#ea-player').fill(player);
    await q('#ea-password').fill(password);
    await q('#ea-repeat').fill('diferente');
    await button('Criar conta').click();
    await page.getByText('As senhas não conferem.').waitFor();
    assert.deepEqual(await keys(),['login']);
    await q('#ea-repeat').fill(password);
    await button('Mostrar confirmação de senha').click();
    assert.equal(await q('#ea-password').getAttribute('type'),'password');
    await button('Ocultar confirmação de senha').click();
    await button('Criar conta').click();
    await page.getByRole('status').waitFor();
    assert.deepEqual((await calls()).at(-1),{name:'signup',args:{email,password,
      options:{data:{username:player},emailRedirectTo:origin+'/'}}});
    assert.equal(await button('Criar conta').count(),0);
    const signupNotice=page.getByRole('status');
    assert.equal(await signupNotice.getAttribute('id'),'ea-inbox-help');
    await page.locator('h1[aria-describedby="ea-inbox-help"]:focus').waitFor();
    assert.match(await signupNotice.innerText(),/link de confirmação.*spam/);
    await button('English').click();
    assert.match(await signupNotice.innerText(),/confirmation email.*spam/);
    await button('Português').click();
    await shot('signup-result');
    await link('Voltar ao login').click();
    assert.equal(await q('#ea-password').inputValue(),'');
    await link('Esqueceu a senha?').click();
    assert.equal(await q('form input').count(),1);
    await button('Enviar link de redefinição').click();
    await page.getByRole('status').waitFor();
    assert.deepEqual((await calls()).at(-1),{name:'reset',args:{email,options:{redirectTo:origin}}});
    await shot('forgot-result');
    await link('Usar outro e-mail').click();
    assert.equal(await q('#ea-email').inputValue(),'');
    await link('Voltar ao login').click();
    assert.equal(await q('.ok').count(),0);
    await link('Voltar').click();
    await button(html.includes('data-alfa="aberto"')?'Jogar agora':'Já tenho convite').waitFor();
    assert.equal(page.url(),origin+'/');
    assert.deepEqual(await keys(),['login','signup','reset']);
    console.log('PASS login, double submit, mismatch, signup, recovery, redirects and messages');
    await open();
    await page.evaluate(()=>window.accept=true);
    await typeEmail();
    await q('#ea-password').fill(password);
    await button('Entrar').click();
    await page.waitForFunction(()=>window.calls.some(x=>x.name==='app_legal_status_v2'));
    assert.equal(await q('#emae-acesso').count(),0);
    assert.equal((await keys()).filter(k=>k==='login').length,1);
    await page.goto(origin+'/?error=invalid_request&error_description=Teste');
    await q('#emae-acesso[data-screen=callback]').waitFor();
    await page.getByLabel('Seu email').fill(email);
    await button('Enviar novo link').click();
    await q('.ok').waitFor();
    assert.deepEqual((await calls()).at(-1),{name:'resend',args:{type:'signup',email,options:{emailRedirectTo:origin}}});
    assert.equal(page.url(),origin+'/');
    await check('callback-error');
    await link('Voltar ao login').click();
    await button('Entrar').waitFor();
    signedIn=true;
    for(const suffix of ['?type=recovery&error_code=otp_expired','#error=access_denied&error_code=otp_expired']){
      // Abrir como um link externo, inclusive quando só muda o fragmento.
      await page.goto('about:blank');
      await page.goto(origin+'/'+suffix);
      await page.getByLabel('Seu email').fill(email);
      await button('Redefinir senha').click();
      await q('.ok').waitFor();
      assert.deepEqual((await calls()).at(-1),{name:'reset',args:{email,options:{redirectTo:origin}}});
      assert.equal(page.url(),origin+'/');
    }
    for(const suffix of ['?type=recovery','?type=recovery#access_token=recovery-fixture','#type=recovery&access_token=stale']){
      await page.goto('about:blank');
      await page.goto(origin+'/'+suffix);
      await button('Redefinir senha').waitFor();
      assert.equal(await page.getByLabel('Nova senha').count(),0);
      assert.deepEqual(await calls(),[]);
    }
    const recoveryLink=origin+'/#type=recovery&access_token=recovery-fixture';
    await page.goto('about:blank');
    await page.goto(recoveryLink);
    await page.getByLabel('Nova senha').fill(password);
    await page.evaluate(()=>window.emitSession({user:{id:'other'},access_token:'other'}));
    await button('Redefinir senha').waitFor();
    assert.deepEqual(await calls(),[]);
    await page.goto('about:blank');
    await page.goto(recoveryLink);
    await page.getByLabel('Nova senha').fill(password);
    await page.getByLabel('Repita a senha').fill('diferente');
    await button('Salvar senha').click();
    await q('.err').waitFor();
    assert.deepEqual(await calls(),[]);
    await page.getByLabel('Repita a senha').fill(password);
    await button('Salvar senha').click();
    await button('Entrar no jogo').waitFor();
    assert.deepEqual(await calls(),[{name:'update',args:{password}}]);
    await check('callback-reset');
    await button('Entrar no jogo').click();
    await page.waitForFunction(()=>window.calls.some(x=>x.name==='app_legal_status_v2'));
    await page.goto('about:blank');
    await page.goto(origin+'/#type=signup&access_token=fixture');
    await button('Ir para o login agora').waitFor();
    assert.deepEqual(await keys(),['getUser','signOut']);
    await button('Ir para o login agora').click();
    await button('Entrar').waitFor();
    assert.equal(page.url(),origin+'/');
    console.log('PASS sign-in to consent, expired link, resend, password update and confirmation');
    signedIn=false;
    for(missing of ['/emae/acesso.css','/emae/acesso.js']){
      await open();
      assert.equal(await q('#emae-acesso').count(),0,missing);
      await link('Cadastre-se').click();
      await button('Criar conta').waitFor();
    }
    missing='/brand/naturalismo/rabo-branco.webp';
    await open();
    await q('.ea-no-photo').waitFor();
    await button('Entrar').waitFor();
    console.log('PASS original form on missing CSS/JS, photo fallback and no network writes');
    assert.deepEqual(writes,[]);
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
}
(process.argv.includes('--webkit')?mobileRecovery(require('playwright').webkit):test().then(()=>mobileRecovery(chromium))).catch(err=>{console.error(err);process.exitCode=1});
