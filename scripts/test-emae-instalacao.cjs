// Chromium com servidor local. Simula a oferta do sistema e troca o worker real.
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict');
async function test(browser){
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
 assert.equal(manifest.display,'standalone');
 assert.equal(manifest.start_url,'./');
 const worker=fs.readFileSync('sw.js','utf8');
 let revision=1, offline=false;
 const server=http.createServer((req,res)=>{
  if(offline){req.socket.destroy();return}
  res.setHeader('Cache-Control','no-store');
  const path=req.url.split('?')[0];
  if(path==='/'){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   return res.end('<meta name="viewport" content="width=device-width"><script defer src="/emae/instalar.js"></script><emae-instalar capa></emae-instalar>');
  }
  if(path==='/sw.js'||path==='/emae/instalar.js'){
   res.setHeader('Content-Type','text/javascript; charset=utf-8');
   return res.end(path==='/sw.js'?worker+'\n// '+revision:fs.readFileSync('emae/instalar.js'));
  }
  if(path==='/emae/folha.svg'){res.setHeader('Content-Type','image/svg+xml');return res.end(fs.readFileSync('emae/folha.svg'))}
  res.writeHead(404);res.end();
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 try{
  for(const [locale,device] of [['pt-BR','Android'],['en-US','iPhone']]){
   const ctx=await browser.newContext({locale,extraHTTPHeaders:{'Accept-Language':locale},userAgent:'Mozilla/5.0 ('+device+')',hasTouch:true,isMobile:true,
     viewport:{width:320,height:568},reducedMotion:'reduce'});
   try{
    const errors=[];
    const page=async()=>{
     const p=await ctx.newPage();p.setDefaultTimeout(9500);
     p.on('pageerror',e=>errors.push(e.message));
     await p.goto(origin);
     await p.evaluate(lang=>document.querySelector('emae-instalar').lang=lang,locale.slice(0,2));
     await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active);
     return p;
    };
    let p=await page();
    const launch=p.locator('.install'),dialog=p.getByRole('dialog');
    await p.addStyleTag({content:'html{font-size:200% !important}'});
    await launch.tap();await dialog.waitFor();
    const copy=await dialog.innerText();
    assert.match(copy,device==='Android'?/Chrome/:/Safari/);
    assert.doesNotMatch(copy,/wildlens\.com/i);
    assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.offsetHeight<=innerHeight&&parseFloat(getComputedStyle(d).fontSize)>=32));
    await p.setViewportSize({width:568,height:320});
    assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.offsetHeight<=innerHeight));
    await p.setViewportSize({width:320,height:568});
    await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
    assert.ok(await launch.evaluate(b=>b.matches(':focus')));
    await p.evaluate(()=>{
     window.prompts=0;
     window.offerTest=outcome=>{
      const e=new Event('beforeinstallprompt',{cancelable:true});
      e.prompt=async()=>{window.prompts++;return {outcome}};
      window.dispatchEvent(e);
     };
     window.offerTest('dismissed');
    });
    await launch.tap();
    await launch.tap();await dialog.waitFor();
    assert.equal(await p.evaluate(()=>prompts),1);
    await p.evaluate(()=>offerTest('accepted'));
    await p.locator('.confirm').tap();
    await launch.waitFor({state:'hidden'});
    assert.equal(await p.evaluate(()=>prompts),2);
    await p.evaluate(()=>{
     localStorage.setItem('wl_app_welcome_v1_fixture','seen');
     localStorage.setItem('wl_species_goal_fixture','ariranha');
    });
    await p.reload();
    revision++;
    await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()});
    await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);
    await p.close();
    p=await page();
    await p.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration()).waiting&&!!navigator.serviceWorker.controller);
    offline=true;await ctx.setOffline(true);await p.reload();
    console.log("A20 offline",locale,await p.locator("body").innerText());
    await p.getByRole('heading',{name:locale==='pt-BR'?'Sem conexão':'No connection'}).waitFor();
    await p.addStyleTag({content:'html{font-size:200% !important}'});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    offline=false;await ctx.setOffline(false);await p.getByRole('link').tap();
    await p.locator('.install').waitFor();
    assert.deepEqual(await p.evaluate(()=>[localStorage.getItem('wl_app_welcome_v1_fixture'),
     localStorage.getItem('wl_species_goal_fixture')]),['seen','ariranha']);
    await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
    await p.locator('.install').waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log('A20 OK',locale,device,'simulado, atualização, perda de rede, retorno e estado local');
   }finally{await ctx.close()}
  }
 }finally{server.closeAllConnections();server.close()}
}
module.exports=test;
if(require.main===module)(async()=>{
 const browser=await require('playwright').chromium.launch();
 try{await test(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
