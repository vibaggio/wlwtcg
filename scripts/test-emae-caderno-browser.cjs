// O endereço antigo é um alias de Equilíbrio. O cliente e os pedidos são simulados.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const fs=require('node:fs'),path=require('node:path');
const original=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
async function check(browser,query,viewport,action,markup=original){
 const page=await browser.newPage({viewport,hasTouch:true,reducedMotion:'reduce'});
 const writes=[],errors=[],legacy=[];
 page.setDefaultTimeout(9000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',req=>{if(/\/(pantanal[./]|field-training\.js)/i.test(new URL(req.url()).pathname))legacy.push('legacy')});
 try{
  await routeApp(page,writes,null,markup);
  await page.goto(origin+'/'+query);
  if(query){await page.locator('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape')}
  await action(page);
  assert.equal(await page.locator('.field-notebook,.ptl-player').count(),0);
  assert.deepEqual(await page.evaluate(()=>calls.filter(([name])=>/^app_field_(duel|notebook)/.test(name)).map(x=>x[0])),[]);
  assert.deepEqual([writes,errors,legacy],[[],[],[]]);
 }finally{await page.close()}
}
async function board(page){
 const result=page.frameLocator('iframe[title="Equilíbrio"]');
 await result.locator('#demoHospital').waitFor();
 assert.equal(await page.locator('main[data-view=caderno] iframe').count(),1);
 return result;
}
async function run(test){
 const b=await chromium.launch({headless:true});
 try{await test(b)}finally{await b.close()}
}
async function aliases(browser){
 for(const viewport of [{width:360,height:800},{width:1366,height:870}]){
  for(const query of ['?modo=caderno','?modo=equilibrio']){
   await check(browser,query,viewport,board,original.replace('data-campo="equilibrio"','data-campo="caderno"'));
  }
 }
 await check(browser,'?modo=caderno',{width:390,height:844},async page=>{
  await page.locator('main[data-view=caderno] [role=alert]').filter({hasText:/Equilíbrio indisponível/}).waitFor();
  assert.equal(await page.locator('iframe').count(),0);
 },original.replace(/<script src="emae\/equilibrio\.js[^"]*"><\/script>/,''));
 console.log('OK: roteamento em duas larguras e falha de carregamento sem jogo antigo.');
}
module.exports={check,board,run,aliases};
if(require.main===module)run(aliases).catch(e=>{console.error(e);process.exitCode=1});
