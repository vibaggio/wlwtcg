// Conta fictícia. O servidor já concedeu as Pétalas antes da primeira visita.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');

function service(){
  const api=supabase.createClient(),rpc=api.rpc,session=api.auth.getSession;
  const demo=window.giftTest={requests:[],broken:false,changed:false};
  api.auth.getSession=async()=>{
    const s=await session();
    return {data:{session:{...s.data.session,access_token:'local',user:{id:demo.changed?'other':'fixture'}}}};
  };
  api.rpc=async(k,a={})=>{
    if(k!=='app_field_rewards')return rpc(k,a);
    if(a.p_action==='petals_read'){
      demo.requests.push(a);
      await new Promise(resolve=>setTimeout(resolve,80));
      if(demo.broken)return {error:{message:'offline'}};
      localStorage.giftFixture='read';
      return {data:{read:true}};
    }
    if(!['today','view'].includes(a.p_action))throw Error('unexpected write');
    const mode=localStorage.giftFixture;
    return {data:{owned:{},prices:{},progress:{},wear:{},currency:mode==='old'?null:'petals',balance:510,
      showShop:true,canBuy:true,petalGift:mode==='read'||mode==='new'?null:500}};
  };
}

(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
  p.setDefaultTimeout(5500);
  const writes=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
  await routeApp(p,writes,service);await p.goto(origin);
  const note=p.locator('.ea-petal-letter'),btn=note.locator('button');
  await p.locator('.wl-welcome-dialog').waitFor();await p.keyboard.press('Escape');await note.waitFor();
  assert.equal(await p.locator('dialog[open]').count(),0);
  for(const pattern of [/500 Pétalas/,/na sua conta/,/120 moedas/,/diário continua grátis/,/10 Pétalas/,/mais 10/])
    assert.match(await note.innerText(),pattern);
  for(const width of [320,360,390,768,850,851,1024,1366]){
    await p.setViewportSize({width,height:844});
    await p.evaluate(w=>document.documentElement.dataset.theme=w===320?'dark':'light',width);
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.ok(await note.evaluate(n=>n.clientWidth>=n.scrollWidth-1&&document.documentElement.scrollWidth<=innerWidth+1));
    assert.ok((await btn.boundingBox()).height>=44);
    if(process.env.WL_ARTIFACTS&&[320,390,1366].includes(width))
      await p.screenshot({path:process.env.WL_ARTIFACTS+'/bilhete-'+width+'.png'});
  }
  await switchLanguage(p,'EN');await note.getByText('500 Petals for you').waitFor();
  await switchLanguage(p,'PT');await p.evaluate(()=>giftTest.changed=true);await btn.click();
  await note.getByRole('status').waitFor();
  assert.deepEqual(await p.evaluate(()=>giftTest.requests),[]);
  await p.evaluate(()=>{giftTest.changed=false;giftTest.broken=true});await btn.click();
  await note.getByRole('status').waitFor();
  await p.evaluate(()=>giftTest.broken=false);await btn.evaluate(b=>{b.click();b.click()});
  await note.waitFor({state:'hidden'});
  assert.deepEqual(await p.evaluate(()=>giftTest.requests),Array(2).fill({p_action:'petals_read',p_item:'fixture',p_price:null}));
  for(const mode of ['read','new','old']){
    if(mode!=='read')await p.evaluate(m=>localStorage.giftFixture=m,mode);
    await p.reload();await p.locator('.today-activity').first().waitFor();
    await p.waitForFunction(()=>FieldRewards.entries&&document.querySelector('.ea-hello'));
    assert.equal(await note.count(),0);
  }
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS · 8 widths, PT/EN, welcome, session change, retry, double tap, reload, no gift and legacy wallet');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
