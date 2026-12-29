const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 try{const bytes=fs.readFileSync(file);const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}
});
async function verifyEntry(page,checkPhoto=false){
 const play=page.getByRole('button',{name:await page.locator('html').getAttribute('data-alfa')==='aberto'?'Jogar agora':'Já tenho convite',exact:true});
 await play.waitFor({timeout:20000});
 assert.equal(await page.locator('#capa h1').textContent(),'que tudo aquilo que a gente coleciona aqui, continue vivo lá fora');
 assert.equal(await page.locator('#conservacao article').count(),2);
 await page.locator('#gallery').click();
 await page.locator('#reader[open] .card .word').waitFor({timeout:5000});
 assert.equal(await page.locator('#reader .progress').textContent(),'Galeria · 1 / 9');
 if(checkPhoto){
  // The first card already uses a local asset. Also exercise a public photo through the QA route.
  await page.locator('#reader #last').click();
  assert.equal(await page.locator('#reader .progress').textContent(),'Galeria · 9 / 9');
  const original=page.locator('#reader img.original');
  if(await original.count())await original.evaluate(img=>img.decode());
 }
 await page.keyboard.press('Escape');
 await page.locator('html[data-emae-modal]').waitFor({state:'detached'});
 await play.click();
 await page.locator('.auth input[type=email]').waitFor({timeout:10000});
 await page.locator('.auth input[type=password]').waitFor({timeout:10000});
 assert.equal(await page.locator('#emae-entrada').count(),0);
 {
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
const {watch}=require('./startup-diagnostics.cjs');
const {verify,expected}=require('./check-frontend-integrity.cjs');
const published=process.argv.includes('--published');
const html=fs.readFileSync(path.join(root,'index.html'));
const devices=[
 ['mobile',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],
 ['desktop',{viewport:{width:1366,height:768}}]
];
async function inspect(browser,site,device,options){
 const page=await browser.newPage({...options,serviceWorkers:'block',locale:'pt-BR'});
 const origin=new URL(site).origin;
 let stage='load';
 const photosQA=require('./qa-photos.cjs').photoPolicy(published?process.env:{});
 const monitor=watch(page,origin,()=>device+'-'+stage);
 await page.route('**/*',route=>{
  const req=route.request();
  const handled=photosQA.handle(route);
  if(handled)return handled;
  if(new URL(req.url()).origin!==origin&&(!published||req.resourceType()==='script'))return route.abort();
  return route.continue();
 });
 try{
  const target=published?site+'?qa_public='+process.env.GITHUB_SHA+'-'+device:site;
  const doc=await page.goto(target,{waitUntil:'domcontentloaded',timeout:30000});
  assert(doc?.ok()&&(await doc.body()).equals(html),'Unexpected HTML');
  for(const [,file] of expected)assert.equal(monitor.responses.get(file),200,file);
  stage='entry';
  await verifyEntry(page,true);
  const ready=await page.evaluate(()=>!!document.querySelector('#root')?.hasChildNodes()&&
    !document.querySelector('#startup-error:not([hidden])')&&
    typeof window.React?.createElement==='function'&&typeof window.ReactDOM?.createRoot==='function'&&
    typeof window.supabase?.createClient==='function');
  assert(ready,'Not mounted');
  assert.equal(monitor.issues.length,0,'Startup diagnostics');
  await photosQA.report(fetch,true);
  console.log('PASS',published?'published':'local',device,'entry, gallery, login, recovery and local scripts');
 } finally {await page.close()}
}
async function recovery(browser,local,options,[id,file],corrupt){
 const page=await browser.newPage({...options,serviceWorkers:'block'});
 const dependency=local+file;
 const trace=watch(page,new URL(local).origin,()=>'simulated',()=>{});
 await page.route('**/*',r=>r.request().url().startsWith(local)?r.continue():r.abort());
 await page.route(dependency,r=>corrupt?r.fulfill({contentType:'application/javascript',body:'window.untrusted=true;'}):r.abort());
 try{
  await page.goto(local,{waitUntil:'domcontentloaded',timeout:25000});
  await page.locator('#startup-error').waitFor({state:'visible',timeout:5000});
  assert.equal(await page.locator('#startup-detail').textContent(),{react:'WL-REACT',dom:'WL-REACT-DOM',supabase:'WL-SUPABASE'}[id]);
  assert(!await page.evaluate(()=>window.untrusted||document.getElementById('root').hasChildNodes()));
  assert(trace.issues.some(r=>r.kind==='startup'));
  await page.unroute(dependency);
  trace.issues.length=0;
  await Promise.all([page.waitForEvent('domcontentloaded'),page.locator('#startup-retry').click()]);
  await verifyEntry(page);
  assert.equal(await page.locator('#startup-error').isVisible(),false);
  assert.equal(trace.issues.length,0);
  console.log('PASS recovery',file,corrupt?'wrong hash':'missing',options.viewport.width);
 } finally {await page.close()}
}
(async()=>{
 verify();
 if(!published)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true});
 try{
  const site=published?'https://wildlens.com.br/':'http://127.0.0.1:'+server.address().port+'/';
  for(const [name,options] of devices){
   await inspect(browser,site,name,options);
   if(!published){
    for(const item of expected)await recovery(browser,site,options,item,false);
    await recovery(browser,site,options,expected[0],true);
   }
  }
 }finally{await browser.close();if(server.listening)server.close()}
})().catch(e=>{console.error(e);if(server.listening)server.close();process.exitCode=1});
