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
   await q('#participar button').click();
   await p.getByText(/Entre com o mesmo e-mail/).waitFor();
   await p.getByText('Cadastre-se',{exact:true}).click();
   await p.getByText(/está em Alfa Aberto/).waitFor();
   assert.deepEqual([errors,writes],[[],[]]);
   await p.close();
  }
  console.log('A08 OK');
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
    fixture.empty=true;
    const client=window.supabase.createClient(),rpc=client.rpc;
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
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
