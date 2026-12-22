// Tela Hoje e Estúdio com a ordem real de scripts e estilos. Dados e envio simulados.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
const out=process.env.WL_ARTIFACTS,photos=process.env.WL_STUDIO_PHOTOS;
function studioService(){
 const api=window.supabase.createClient(),from=api.from,rpc=api.rpc;
 window.reviews=[];
 api.from=table=>{
  if(table!=='v_card_full')return from(table);
  const q=from(table);
  q.then=(res,rej)=>{
   const rows=[1,0,2,7,5].map((i,k)=>({
    ...landingGalleryCards[i],card_id:'c'+k,species_id:'s'+i,image_url:'/picture/'+i,
    serial_number:k+1,max_supply:350,frame_key:['jade','atlas','film',null,'sun'][k],
   }));
   if(fixture.long)rows[0].common_name='Rabo-branco-de-garganta-rajada';
   if(fixture.broken)rows[0].image_url='/missing-image';
   return Promise.resolve(fixture.failRead?{error:true}:{data:fixture.empty?[]:rows}).then(res,rej);
  };
  return q;
 };
 api.rpc=async(method,args)=>{
  if(method==='app_field_notebook_cards'){
   fixture.oldQueries=(fixture.oldQueries||0)+1;
   return fixture.retry?{error:true}:{data:[{card_id:'c0',ability:'search',habitats:['Rio','Lagoa']}]};
  }
  if(method==='app_send_feedback'){
   reviews.push(args);
   await new Promise(r=>setTimeout(r,75));
   return fixture.offline?{error:true}:{data:'ok'};
  }
  return rpc(method,args);
 };
}
async function test(){
 const b=await chromium.launch();
 try{
  const page=await b.newPage({viewport:{width:1366,height:860},hasTouch:true});
  const writes=[],errors=[];
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await routeApp(page,writes,studioService);
  await page.route(origin+'/picture/*',r=>photos?
   r.fulfill({path:path.resolve(photos,r.request().url().split('/').pop()+'.jpg')}):
   r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#519575"/></svg>'}));
  const q=s=>page.locator(s),keys=key=>page.keyboard.press(key);
  const shot=async name=>{
   if(!out)return;
   await page.waitForTimeout(250);
   await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  };
  const fit=async w=>{
   await page.setViewportSize({width:w,height:w===320?640:850});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const issues=await q('.cs-dialog[open],.ea-closeup[open],.cs-tile,.cs-fields,.cs-review,.cs-content button').evaluateAll(nodes=>
    nodes.filter(n=>n.getClientRects().length&&(n.scrollWidth>n.clientWidth+1||
      n.tagName==='BUTTON'&&n.getBoundingClientRect().height<43.9)).map(n=>[n.className,n.clientWidth,n.scrollWidth]));
   assert.deepEqual(issues,[],'layout at '+w);
  };
  const launch=q('.cs-shortcut'),popup=q('.cs-dialog'),zoom=q('.ea-closeup');
  const open=async()=>{await launch.focus();await keys('Enter');await q('.cs-grid').waitFor()};
  const close=async()=>{await keys('Escape');await popup.waitFor({state:'detached'});assert.ok(await launch.evaluate(el=>el===document.activeElement))};
  const tab=view=>q('.cs-dialog nav button[data-view='+view+']').click();
  const opts=q('.ea-settings select'),tiles=q('.cs-grid .cs-tile');
  const models=['legacy','atlas','kraft','jade','film','water','sun'];
  await page.goto(origin);
  await q('.wl-welcome-dialog').waitFor();await keys('Escape');
  await q('.ea-tabs [data-group=mais]').click();await q('.ea-hub [data-to=jornada]').click();
  await open();
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(await q('.cs-grid [data-frame]').evaluateAll(a=>a.map(e=>e.dataset.frame)),models);
  assert.equal(await q('.cs-grid [data-issued] h3').innerText(),'Reserva');
  assert.equal(await q('.cs-content .ea-frame-info').evaluate(e=>e.open),false);
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const w of [320,360,390,768,850,851,1024,1366]){
    await fit(w);await shot(theme+w);
    for(const i of [0,1]){
     const bounds=await tiles.nth(i).locator('.cs-print').boundingBox();
     assert.ok(bounds.y+bounds.height<=(await popup.boundingBox()).height+16,'card fully visible at '+w);
    }
    assert.ok(await q('.cs-actions button').first().evaluate(el=>getComputedStyle(el).backgroundImage==='none'));
   }
  }
  await fit(390);
  const plus=tiles.nth(3).locator('.ea-magnify');
  await plus.focus();await keys('Enter');await zoom.waitFor();
  await zoom.locator('[data-frame=jade]').waitFor();
  await shot('ampliada');
  await keys('ArrowRight');await zoom.locator('[data-frame=film]').waitFor();
  await keys('ArrowLeft');await keys('Escape');await zoom.waitFor({state:'detached'});
  assert.ok(await plus.evaluate(el=>el===document.activeElement));
  await opts.nth(1).selectOption('holo_full_art');
  await q('.ea-trial').waitFor();await q('.cs-current button').tap();
  await q('.cs-check input').check();
  assert.equal(await q('.cs-current button').count(),0);
  await page.evaluate(()=>fixture.retry=true);
  await opts.nth(2).selectOption('field');
  assert.equal(await opts.nth(2).locator('option:checked').textContent(),'Equilíbrio');
  await q('.cs-grid .cs-field .eq-stats .stat').first().waitFor();
  assert.equal(await page.evaluate(()=>fixture.oldQueries||0),0);
  assert.equal(await q('.cs-content>button.cs-alt').count(),0);
  await page.evaluate(()=>fixture.retry=false);
  await tiles.nth(4).locator('.cs-actions button').first().tap();
  await q('.cs-pair').waitFor();
  assert.deepEqual(await q('.cs-pair [data-frame]').evaluateAll(a=>a.map(e=>e.dataset.frame)),['jade','film']);
  for(const w of [1366,390,320]){await fit(w);await shot('compare'+w)}
  await tiles.last().locator('.cs-print').tap();
  await zoom.locator('.cs-film .cs-field .stat').first().waitFor();
  await zoom.locator('.ea-browse button').last().tap();
  await zoom.locator('[data-frame=jade]').waitFor();
  await zoom.locator('.cs-close').tap();
  await tiles.last().locator('.cs-actions button').click();
  const review=q('.cs-review'),fields=review.locator('select');
  await review.locator('[data-frame=film]').waitFor();
  await fields.first().selectOption('jade');await review.locator('[data-frame=jade]').waitFor();
  await fields.nth(1).selectOption('4');await fields.nth(2).selectOption('fácil');
  await review.locator('textarea').fill('Teste local');
  for(const w of [320,390,768,1366]){await fit(w);await shot('review'+w)}
  await tab('gallery');await tab('rate');
  assert.equal(await review.locator('textarea').inputValue(),'Teste local');
  assert.equal(await page.evaluate(()=>reviews.length),0);
  await page.evaluate(()=>fixture.offline=true);
  await review.evaluate(f=>{f.requestSubmit();f.requestSubmit()});
  await review.locator('[role=alert]').waitFor();
  assert.equal(await page.evaluate(()=>reviews.length),1);
  await page.evaluate(()=>fixture.offline=false);await review.locator('button[type=submit]').click();
  await q('.cs-sent').waitFor();
  assert.deepEqual(await page.evaluate(()=>reviews.map(r=>r.p_context.model)),['jade','jade']);
  await close();
  assert.equal(await q('.wl-record [data-frame=jade]').count(),1);
  await page.evaluate(()=>{fixture.long=true;fixture.failRead=true});
  await launch.click();await q('.cs-content [role=alert]').waitFor();
  await page.evaluate(()=>fixture.failRead=false);await q('.cs-content [role=alert] button').click();
  await q('.cs-grid').waitFor();await fit(320);await shot('long');
  await opts.first().selectOption('c3');
  assert.equal(await q('.cs-grid [data-issued] [data-frame=legacy]').count(),1);
  await close();await fit(1366);
  await page.evaluate(()=>fixture.broken=true);
  await open();await q('.cs-current').getByText('Foto indisponível').waitFor();
  assert.equal(await q('.cs-grid .cs-print img').count(),0);
  await shot('unavailable');
  await opts.first().selectOption('c1');
  await q('.cs-grid .cs-print img').first().waitFor();
  await close();
  await switchLanguage(page,'EN');
  await page.evaluate(()=>fixture.empty=true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await open();
  assert.equal(await q('#cs-title').textContent(),'Card studio');
  assert.ok(await q('.cs-check input').isDisabled());
  assert.equal(await opts.count(),2);
  await fit(320);await shot('demo');
  await tiles.first().locator('.cs-print').tap();
  await zoom.waitFor();await fit(320);await keys('Escape');await zoom.waitFor({state:'detached'});
  await close();
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS studio in My journey, seven frames, zoom and focus, two themes, eight widths, PT/EN, Equilíbrio offline and feedback retries, legacy, missing image and public samples');
 }finally{await b.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1});
