const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
function guest(){window.supabase.createClient().auth.getSession=async()=>({data:{session:null}})}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [320,390,1280]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
   p.setDefaultTimeout(6500);
   const writes=[],errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await routeApp(p,writes,guest,html.replace('data-alfa="fechado"','data-alfa="aberto"'));
   await p.goto(origin);
   const q=s=>p.locator(s);
   await q('.alpha-link').waitFor();
   await p.evaluate(()=>document.fonts.ready);
   if(process.env.PREVIEW)await p.screenshot({path:'/tmp/capa'+width+'.png'});
   await q('.alpha-link').click();
   await q('#participar').waitFor();
   assert.ok(await q('#participar').evaluate(x=>x.getBoundingClientRect().left>=0&&x.getBoundingClientRect().right<=innerWidth+1));
   if(process.env.PREVIEW)await p.screenshot({path:'/tmp/nota'+width+'.png'});
   assert.match(await q('#participar').innerText(),/18 anos ou mais/);
   await q('#participar button').click();
   await p.getByText(/Entre com o mesmo e-mail/).waitFor();
   const intro=p.getByText(/cartas, moedas e conquistas|Your cards, coins and achievements/);
   assert.match(await intro.innerText(),/cartas, moedas e conquistas/);
   await p.getByRole('button',{name:'English',exact:true}).click();
   await p.getByText(/Your cards, coins and achievements/).waitFor();
   assert.ok(await intro.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.getByRole('button',{name:'Português',exact:true}).click();
   await p.getByText('Cadastre-se',{exact:true}).click();
   await p.getByText(/está em Alfa Aberto.*retorno financeiro/).waitFor();
   assert.equal(await intro.count(),0);
   assert.match(await q('#emae-acesso').innerText(),/18 anos ou mais/);
   assert.equal(await q('#emae-acesso input').count(),0);
   for(const lang of ['pt','en']){
    if(lang==='en')await p.getByRole('button',{name:'English',exact:true}).click();
    await q('.ea-terms').click();
    const doc=q('dialog[open] [data-legal-version]');
    await doc.waitFor();
    const copy=await doc.innerText();
    assert.match(copy,lang==='pt'?/retorno financeiro/:/financial returns/);
    assert.match(copy,lang==='pt'?/reações começam desligadas/:/Reactions start off/);
    assert.match(copy,lang==='pt'?/licença separada/:/separate license/);
    assert.match(copy,lang==='pt'?/reembolso/:/refund rights/);
    assert.match(copy,lang==='pt'?/adulto de confiança/:/trusted adult/);
    assert.equal(await doc.getAttribute('data-legal-version'),'emae-aberto-1-rc6');
    assert.match(copy,lang==='pt'?/Vinícius Baggio de Souza, pessoa física/:/Vinícius Baggio de Souza, acting as an individual/);
    assert.doesNotMatch(copy,/WildLens team|Equipe WildLens|reiniciados ou excluídos|may be reset or deleted/);
    assert.match(copy,lang==='pt'?/18 anos ou mais/:/18 or older/);
    assert.match(copy,lang==='pt'?/declaração de maioridade/:/declaration that you are 18/);
    assert.match(copy,/Supabase/);
    assert.match(copy,/Google Fonts/);
    assert.ok(await doc.locator('a[href="mailto:contato@wildlens.com.br"]').count());
    assert.equal(await doc.locator('section').count(),3);
    if(width===320){
      await p.addStyleTag({content:'html {font-size:200% !important}'});
      assert.ok(await doc.evaluate(x=>parseFloat(getComputedStyle(x).fontSize)>=32));
    }
    assert.ok(await doc.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.keyboard.press('Escape');
    await q('dialog[open]').waitFor({state:'detached'});
   }
   assert.deepEqual([errors,writes],[[],[]]);
   await p.close();
  }
  console.log('A08 OK');
  {
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true});
   p.setDefaultTimeout(7000);
   const writes=[],errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await routeApp(p,writes,function(){
    localStorage.setItem('wl_app_welcome_v1_fixture','seen');
    const c=window.supabase.createClient(),rpc=c.rpc,from=c.from;
    window.supabase.createClient=(url,key,opts)=>{
     if(opts)window.clientEdition=opts.global?.headers?.['X-Client-Info'];
     return c;
    };
    window.pending='mismatch';
    c.rpc=async(n,a)=>{
     if(n==='app_alpha_legal'){
      window.calls.push([n,a]);
      if(pending==='lost')throw Error('offline');
      if(pending==='revoked')return {data:{ready:false,reason:'review'}};
      return {data:{ready:true,version:a.p_version,digest:pending==='mismatch'?'stale':a.p_digest,
       documents:['terms','privacy_notice','confidentiality'],complete:true,play:true}};
     }
     if(n==='app_my_access')return {data:{alpha_authorized:true,show_purchases:false,show_ranked:false}};
     return rpc(n,a);
    };
    c.from=table=>{
     const q=from(table),then=q.then;
     if(table==='profiles')q.then=(ok,fail)=>then(r=>{
      Object.assign(r.data,{nda_accepted_at:null,nda_version:null});
      return ok(r);
     },fail);
     return q;
    };
   },html.replace('data-alfa="fechado"','data-alfa="aberto"'));
   await p.goto(origin);
   await p.getByText(/minuta está disponível/).waitFor();
   assert.equal(await p.locator('[data-legal-action],.today-activity').count(),0);
   const digest=require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync('emae/termos-alfa.js')).digest('hex');
   assert.equal(await p.evaluate(()=>window.clientEdition),'emae/'+digest);
   assert.equal(await p.evaluate(()=>calls.find(([n])=>n==='app_alpha_legal')[1].p_digest),digest);
   await p.evaluate(()=>{window.pending='lost';window.dispatchEvent(new Event('online'))});
   const retry=p.getByRole('button',{name:'Conferir de novo'});
   await retry.waitFor();
   await p.evaluate(()=>{window.pending='ok'});
   await retry.tap();
   await p.locator('.today-activity').first().waitFor();
   await p.evaluate(()=>{window.pending='revoked';window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))});
   await p.getByText(/Ainda precisamos confirmar/).waitFor();
   await p.addStyleTag({content:'html {font-size:200% !important}'});
   await p.evaluate(()=>document.fonts.ready);
   assert.ok(await p.getByRole('heading',{name:'Documentos do Alfa Aberto'}).evaluate(
    el=>parseFloat(getComputedStyle(el).fontSize)>=32&&el.scrollWidth<=el.clientWidth+1
     &&document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await p.locator('[data-legal-action],.today-activity').count(),0);
   assert.ok(await p.evaluate(()=>!calls.some(([n,a])=>/app_accept_|app_legal_status/.test(n)||(n==='app_alpha_legal'&&a.p_document!=='status'))));
   assert.deepEqual([errors,writes],[[],[]]);
   await p.close();
   console.log('A18 OK · integridade, reconexão, retomada, revogação');
  }
  for(const width of [320,1280]){
   const page=await browser.newPage({viewport:{width,height:width===320?520:800}});
   page.setDefaultTimeout(6000);
   const writes=[],errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await routeApp(page,writes,function(){
    const c=window.supabase.createClient(),rpc=c.rpc;
    c.rpc=(n,a)=>n==='app_my_character'?Promise.resolve({data:{character:{outfit:'colete',cabeca:'none',mao:'none',olhos:'none'},items:[{key:'colete',slot:'outfit',owned:true,name:'Colete'}]}}):rpc(n,a);
   });
   await page.goto(origin);
   const dialog=page.locator('.wl-welcome-dialog');
   await dialog.getByText('Conhecer os jogos').click();
   assert.equal(await dialog.locator('[data-first-mode]').count(),4);
   assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.offsetHeight<=innerHeight));
   await dialog.getByText('Personalizar personagem e cenário').click();
   await page.locator('.fs-scene-name').waitFor();
   assert.equal(await page.locator('.fs-scene-name').innerText(),'Pantanal');
   await page.getByRole('button',{name:'Próximo cenário'}).click();
   assert.equal(await page.locator('.fs-scene-name').innerText(),'Mata');
   assert.ok(!await page.evaluate(()=>calls.some(([n])=>n==='app_set_character')));
   const next=page.getByRole('button',{name:'Próximo cenário'});
   await next.click();
   assert.equal(await page.locator('.fs-scene-name').innerText(),'Anoitecer');
   const close=page.locator('.fs-header button[aria-label="Fechar"]');
   await close.click();
   await page.getByText('Descartar e sair',{exact:true}).click();
   await page.locator('.fs-scene-name').waitFor({state:'detached'});
   assert.ok(!await page.evaluate(()=>calls.some(([n])=>n==='app_set_character')));
   await page.reload();
   await page.locator('.today-activity').first().waitFor();
   assert.equal(await dialog.count(),0);
   assert.deepEqual([writes,errors],[[],[]]);
   await page.close();
  }
  for(const mode of ['trilhas','quiz','jogar','caderno','visual','escape','x','start']){
   const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce',hasTouch:true});
   page.setDefaultTimeout(7000);
   const writes=[],errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await routeApp(page,writes,function(){
    // Já jogou, mesmo sem cartas no inventário atual. Mantém o guia anterior.
    fixture.empty=true;
    const client=window.supabase.createClient(),rpc=client.rpc;
    const from=client.from;
    client.from=table=>{
     const query=from(table);
     if(table==='pack_openings')query.limit=async()=>({data:[{id:'previous'}]});
     return query;
    };
    window.saved=[];window.claims=0;
    client.rpc=async(n,a)=>{
     if(n==='app_my_character')return {data:{character:{outfit:'colete',cabeca:'none',mao:'none',olhos:'none'},items:[{key:'colete',slot:'outfit',owned:true,name:'Colete'}]}};
     if(n==='app_set_character'){saved.push(a.p_character.scene);return {data:{character:a.p_character}}}
     if(n==='app_alpha_status')return {data:{claimed:location.search!=='?visual',reward_coins:123}};
     if(n==='app_claim_alpha_welcome'){window.claims++;return {data:{ok:true,coins:123}}}
     return rpc(n,a);
    };
   });
   await page.goto(origin+'/?'+mode);
   const guide=page.locator('.wl-welcome-dialog');
   await guide.waitFor();
   if(mode==='visual'){
    await guide.getByText('Personalizar personagem e cenário').tap();
    const next=page.getByRole('button',{name:'Próximo cenário'});
    await next.click();await next.click();
    const reward=page.getByText('Resgatar 123 moedas',{exact:true});
    assert.equal(await reward.count(),0);
    await page.getByText('Salvar visual',{exact:true}).click();
    await page.getByText('Visual salvo.',{exact:true}).first().waitFor();
    assert.deepEqual(await page.evaluate(()=>saved),[2]);
    assert.equal(await reward.count(),0);
    await page.locator('.fs-header button[aria-label="Fechar"]').click();
    await reward.click();
    await page.getByText('Que bom ter você com a gente!',{exact:true}).waitFor();
    assert.equal(await reward.count(),0);
    assert.equal(await page.evaluate(()=>window.claims),1);
   }else if(mode==='escape')await page.keyboard.press('Escape');
   else if(mode==='x')await guide.locator('.wl-welcome-close').tap();
   else if(mode==='start')await guide.getByText('Começar a jogar').tap();
   else{
    await guide.getByText('Conhecer os jogos').tap();
    await guide.locator('[data-first-mode="'+mode+'"]').tap();
    await page.locator('main[data-view="'+mode+'"]').waitFor();
    if(mode==='jogar'){
     await page.getByText('Ver pacotes',{exact:true}).click();
     await page.locator('main[data-view=pacotes]').waitFor();
    }
   }
   await guide.waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>localStorage.getItem('wl_app_welcome_v1_fixture')),'seen');
   assert.deepEqual([writes,errors],[[],[]]);
   await page.close();
   console.log('A11 OK',mode);
  }
 for(const scenario of ['new','v1','v2','nda','current']){
   const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,reducedMotion:'reduce'});
   page.setDefaultTimeout(7000);
   const writes=[],errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await routeApp(page,writes,function(){
    const mode=location.search.slice(1),client=window.supabase.createClient();
    const rpc=client.rpc,from=client.from;
    fixture.empty=mode==='new';
    if(fixture.empty){
     const user={id:'00000000-0000-4000-8000-000000000001'};
     client.auth.getSession=async()=>({data:{session:{user,access_token:'fixture'}}});
     client.auth.getUser=async()=>({data:{user}});
    }
    if(!fixture.empty&&!sessionStorage.seeded){
     localStorage.setItem('wl_app_welcome_v1_fixture','seen');
     sessionStorage.seeded='yes';
    }
    client.rpc=async(n,a)=>{
     if(n==='app_legal_status_v2')return {data:{accepted:!!sessionStorage.terms||['nda','current'].includes(mode),version:'2026-12-02',has_birth_date:!fixture.empty}};
     if(n==='app_accept_terms_v2'){sessionStorage.terms='yes';return {data:{ok:true}}}
     if(n==='app_alpha_status'&&fixture.empty)return {data:{claimed:false,reward_coins:1000}};
     if(n==='app_accept_nda'){sessionStorage.nda='yes';return {data:null}}
     return rpc(n,a);
    };
    client.from=table=>{
     const q=from(table);
     if(table==='profiles'){
      const then=q.then;
      q.then=(resolve,reject)=>then(result=>{
       if(!sessionStorage.nda&&mode!=='current'){
        result.data.nda_version=null;
        if(fixture.empty||mode==='v1')result.data.nda_accepted_at=null;
       }
       resolve(result);
      },reject);
     }
     return q;
    };
   });
   const btn=name=>page.getByRole('button',{name,exact:true});
   const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),scenario);
   await page.goto(origin+'/?'+scenario);
   if(!['nda','current'].includes(scenario)){
    const accept=btn('Aceitar e continuar');
    await accept.waitFor();await fit();
    await page.locator('[data-alpha-info]').getByText(/retorno financeiro/).waitFor();
    assert.ok(await accept.isDisabled());
    await page.getByLabel('Sua data de nascimento',{exact:true}).fill('1992-01-01');
    await page.getByLabel('País',{exact:true}).selectOption('BR');
    assert.ok(await accept.isDisabled());
    await page.getByRole('checkbox').check();
    await accept.click();
   }
   if(scenario!=='current'){
    const enter=btn('Aceitar e entrar');
    await enter.waitFor();await fit();
    assert.ok(await enter.isDisabled());
    assert.equal(await page.locator('.wl-welcome-dialog').count(),0);
    await page.reload();
    await enter.waitFor();
    assert.ok(await enter.isDisabled());
    await page.getByRole('checkbox').check();
    await enter.click();
   }
   const guide=page.locator('.wl-welcome-dialog');
   if(scenario==='new'){
    await btn('Manter meu visual').waitFor();await fit();
    assert.equal(await guide.count(),0);
    await btn('Manter meu visual').click();
    await btn('Receber 1.000 moedas').waitFor();
    await page.reload();
    await btn('Receber 1.000 moedas').waitFor().catch(async err=>{
     console.log(errors,await page.evaluate(()=>[location.search,document.body.innerText.slice(0,240),Object.keys(localStorage),calls.map(c=>c[0]).slice(-12)]));throw err;
    });await fit();
    assert.deepEqual([writes,errors],[[],[]]);
    await page.close();
    console.log('A37 acesso e retomada OK');
    continue;
   }
   await page.locator('.today-activity').first().waitFor();
   assert.equal(await guide.count(),0);
   await page.reload();
   await page.locator('.today-activity').first().waitFor();
   assert.equal(await guide.count(),0);
   assert.deepEqual([writes,errors],[[],[]]);
   console.log('A12 acesso OK',scenario);
   await page.close();
  }
  await require('./test-emae-instalacao.cjs')(browser);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
