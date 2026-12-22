// Only reviewed file names, categories and numbers reach the public Actions log.
// Never log raw URLs, exceptions, page text, response bodies or console messages.
const {readFileSync}=require('node:fs');
const html=readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const sources=new Set([...html.matchAll(/<script\b[^>]* src="([\w./-]+\.js)/g)].map(m=>'/'+m[1]));
function file(url,origin) {
 try{
  const u=new URL(url);
  if(u.origin!==origin)return 'external';
  if(u.pathname==='/'||u.pathname==='/index.html')return 'index.html';
  return sources.has(u.pathname)?u.pathname.slice(1):'other';
 }catch{return 'unknown'}
}
function exception(e,origin) {
 const type=['TypeError','ReferenceError','SyntaxError','RangeError','Error'].includes(e.name)?e.name:'Other';
 const reason=/^(React|ReactDOM|supabase|db|FieldSprites) is not defined$/.exec(e.message);
 const loc=String(e.stack||'').split('\n').slice(1).map(line=>line.match(/(https?:\/\/[^\s()]+):(\d{1,8}):(\d{1,8})\)?$/)).find(Boolean);
 return {type,reason:reason?reason[1]+' missing':'exception',file:loc?file(loc[1],origin):'unknown',line:Number(loc?.[2]||0),column:Number(loc?.[3]||0)};
}
function watch(page,origin,phase,log=console.log) {
 const started=Date.now(),issues=[],responses=new Map();
 function report(kind,details){
  const row={stage:phase(),ms:Date.now()-started,kind,...details};
  if(issues.length<20)log('QA diagnostic',JSON.stringify(row));
  issues.push(row);
 }
 page.on('pageerror',e=>report('javascript',exception(e,origin)));
 page.on('requestfailed',req=>{
  if(req.resourceType()!=='script')return;
  const reason=/^net::ERR_[A-Z_]{2,48}$/.test(req.failure()?.errorText)?req.failure().errorText:'network';
  report('script-failed',{file:file(req.url(),origin),reason});
 });
 page.on('response',r=>{
  if(r.request().resourceType()!=='script')return;
  const name=file(r.url(),origin);
  responses.set(name,r.status());
  if(r.status()>=400)report('script-http',{file:name,status:r.status()});
 });
 page.on('console',msg=>{
  const m=/^\[WildLens startup\] (WL-(?:REACT|REACT-DOM|SUPABASE|SCRIPT|JS|TIMEOUT)) (\d{1,8}) (\d{1,8})$/.exec(msg.text());
  if(m)report('startup',{code:m[1],line:+m[2],column:+m[3]});
 });
 return {issues,responses};
}
module.exports={file,exception,watch};
