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
   await page.getByRole('button',{name:'Próximo cenário'}).click();
   assert.equal(await page.locator('.fs-scene-name').innerText(),'Mata');
   assert.ok(!await page.evaluate(()=>calls.some(([n])=>n==='app_set_character')));
   await page.reload();
   await page.locator('.today-activity').first().waitFor();
   assert.equal(await dialog.count(),0);
   assert.deepEqual([writes,errors],[[],[]]);
   await page.close();
  }
  console.log('Primeira visita, prévia sem gravação e retorno OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
