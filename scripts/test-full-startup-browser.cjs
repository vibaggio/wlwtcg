const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 try{const bytes=fs.readFileSync(file);const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}
});
async function verifyEntry(page,published=false){
 // A PR roda antes da publicação. A instalação local deve sempre usar a capa nova.
 if(published && !await page.locator('script[src^="emae/entrada.js"]').count()){
  await page.getByRole('button',{name:'Entrar no WildLens',exact:true}).waitFor({timeout:20000});
  return;
 }
 const play=page.getByRole('button',{name:'Jogar agora',exact:true});
 await play.waitFor({timeout:20000});
 assert.equal(await page.locator('#capa h1').textContent(),'que tudo aquilo que a gente coleciona aqui, continue vivo lá fora');
 assert.equal(await page.locator('#conservacao article').count(),2);
 await page.locator('#gallery').click();
 await page.locator('#reader[open] .card .word').waitFor({timeout:5000});
 assert.equal(await page.locator('#reader .progress').textContent(),'Galeria · 1 / 9');
 await page.keyboard.press('Escape');
 await page.locator('html[data-emae-modal]').waitFor({state:'detached'});
 await play.click();
 await page.locator('.auth input[type=email]').waitFor({timeout:10000});
 await page.locator('.auth input[type=password]').waitFor({timeout:10000});
 assert.equal(await page.locator('#emae-entrada').count(),0);
 if(!published||await page.locator('script[src^="emae/acesso.js"]').count()){
  assert.equal(await page.locator('#emae-acesso h1').textContent(),"Entrar no Ema'ẽ");
  await page.getByRole('link',{name:'Cadastre-se'}).click();
  await page.getByRole('button',{name:'Criar conta'}).waitFor({timeout:10000});
  assert.equal(await page.locator('#emae-acesso input[type=password]').count(),2);
  await page.getByRole('link',{name:'Entrar',exact:true}).click();
  await page.getByRole('link',{name:'Esqueceu a senha?'}).click();
  await page.getByRole('button',{name:'Enviar link de redefinição'}).waitFor({timeout:10000});
  await page.getByRole('link',{name:'Voltar ao login'}).click();
 }
 await page.getByRole('link',{name:/Voltar/}).click();
 await play.waitFor({timeout:10000});
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true});
 let failed=false;
 try{
 const local='http://127.0.0.1:'+server.address().port+'/';
 for(const [name,url,viewport] of [['published','https://wildlens.com.br/',{width:390,height:844}],['repository-mobile',local,{width:390,height:844}],['repository-desktop',local,{width:1366,height:768}]]){
 const page=await browser.newPage({viewport});
 const errors=[];
 const safe=s=>String(s).replace(/https?:\/\/[^\s"'<>]+/g,v=>{try{const u=new URL(v);return u.origin+u.pathname}catch{return '[url]'}});
 page.on('pageerror',e=>{errors.push(safe(e.message));console.log(name,'JS ERROR',safe(e.stack||e.message))});
 page.on('console',m=>{if(m.type()==='error')console.log(name,'CONSOLE',safe(m.text()))});
 page.on('requestfailed',r=>{if(['script','document','xhr','fetch'].includes(r.resourceType()))console.log(name,'REQUEST FAILED',safe(r.url()),r.failure()?.errorText)});
 page.on('response',r=>{if(r.request().resourceType()==='script'||r.request().resourceType()==='document')console.log(name,'HTTP',r.status(),safe(r.url()))});
 try{
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
 console.log(name,'DOCUMENT',response?.status());
 await verifyEntry(page,name==='published');
 const result=await page.evaluate(()=>({mounted:!!document.querySelector('#root')?.hasChildNodes(),fallback:!!document.querySelector('#startup-error:not([hidden])'),react:typeof React,reactDOM:typeof ReactDOM,supabase:typeof supabase,scripts:[...document.scripts].filter(s=>s.src).map(s=>new URL(s.src).pathname+new URL(s.src).search)}));
 console.log(name,'RESULT',JSON.stringify(result));
 if(!response?.ok()||!result.mounted||result.fallback||result.react!=='object'||result.reactDOM!=='object'||result.supabase!=='object'||errors.length)failed=true;
 }catch(e){failed=true;console.log(name,'NAVIGATION ERROR',safe(e.message))}
 await page.close();
 }
 const recovery=await browser.newPage({viewport:{width:390,height:844}});
 try{
 const dependency='https://unpkg.com/react@18.3.1/umd/react.production.min.js';
 await recovery.route(dependency,r=>r.abort());
 await recovery.goto(local,{waitUntil:'domcontentloaded',timeout:25000});
 await recovery.locator('#startup-error').waitFor({state:'visible',timeout:20000});
 assert.equal(await recovery.locator('#root').evaluate(el=>el.hasChildNodes()),false);
 await recovery.unroute(dependency);
 await recovery.locator('#startup-retry').click();
 await verifyEntry(recovery);
 assert.equal(await recovery.locator('#startup-error').isVisible(),false);
 console.log('RECOVERY PASS: missing essential script, fallback and retry');
 }catch(e){failed=true;console.log('RECOVERY FAIL',e.message)}finally{await recovery.close()}
 }finally{await browser.close();server.close()}
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
