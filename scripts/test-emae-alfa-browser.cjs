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
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
