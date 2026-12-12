const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 try{const bytes=fs.readFileSync(file);const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true});
 let failed=false;
 try{
 for(const [name,url] of [['published','https://wildlens.com.br/'],['repository','http://127.0.0.1:'+server.address().port+'/']]){
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 const safe=s=>String(s).replace(/https?:\/\/[^\s"'<>]+/g,v=>{try{const u=new URL(v);return u.origin+u.pathname}catch{return '[url]'}});
 page.on('pageerror',e=>{errors.push(safe(e.message));console.log(name,'JS ERROR',safe(e.stack||e.message))});
 page.on('console',m=>{if(m.type()==='error')console.log(name,'CONSOLE',safe(m.text()))});
 page.on('requestfailed',r=>{if(['script','document','xhr','fetch'].includes(r.resourceType()))console.log(name,'REQUEST FAILED',safe(r.url()),r.failure()?.errorText)});
 page.on('response',r=>{if(r.request().resourceType()==='script'||r.request().resourceType()==='document')console.log(name,'HTTP',r.status(),safe(r.url()))});
 try{
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
 console.log(name,'DOCUMENT',response?.status());
 await page.waitForFunction(()=>document.querySelector('#root')?.hasChildNodes()||document.querySelector('#startup-error:not([hidden])'),{},{timeout:20000}).catch(()=>{});
 const result=await page.evaluate(()=>({mounted:!!document.querySelector('#root')?.hasChildNodes(),fallback:!!document.querySelector('#startup-error:not([hidden])'),react:typeof React,reactDOM:typeof ReactDOM,supabase:typeof supabase,scripts:[...document.scripts].filter(s=>s.src).map(s=>new URL(s.src).pathname+new URL(s.src).search)}));
 console.log(name,'RESULT',JSON.stringify(result));
 if(!result.mounted||errors.length)failed=true;
 }catch(e){failed=true;console.log(name,'NAVIGATION ERROR',safe(e.message))}
 await page.close();
 }
 }finally{await browser.close();server.close()}
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
