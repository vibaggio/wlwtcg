// Apoiador no index real, com sessão e serviços simulados. Sem assinatura.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const widths=[1366,1024,851,850,768,390,360,320];
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},hasTouch:true,reducedMotion:'reduce'});
  const errors=[],writes=[],out=process.env.WL_ARTIFACTS;
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(7000);
  await routeApp(page,writes);
  const q=s=>page.locator(s),area=q('main[data-view=apoiador] .ea-patron');
  const levels=area.getByRole('radio'),panel=area.locator('.ea-tier-list'),modal=area.locator('dialog[open]');
  const compare=area.getByRole('button',{name:/Compar/});
  const snapshot=async name=>{
   if(out)await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  };
  const fit=async(width,tag)=>{
   await page.setViewportSize({width,height:width===320?680:840});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const wide=await page.evaluate(()=>Array.from(document.querySelectorAll(
    'html,.ea-patron,.ea-patron :is(label,p,h1,h2,h3,dialog,header,section,summary,li,th,select,.ea-tier-scroll)'))
    .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>[el.tagName,el.className,el.scrollWidth,el.clientWidth]));
   assert.deepEqual(wide,[],tag+' '+width);
   if(tag)await snapshot(tag+'-'+width);
  };
  const enter=async(name='Apoiador')=>{
   const mobile=page.viewportSize().width<=850;
   const group=q((mobile?'.atlas-strip':'.atlas-list')+' [data-group=loja]');
   if(await group.getAttribute('aria-expanded')!=='true')await group.click();
   await q(mobile?'.atlas-flyout':'#atlas-loja').getByRole('button',{name,exact:true}).click();
   await area.waitFor();
  };
  const matrix=async (indexes,only=false)=>{
   const rows=await modal.locator('tbody tr').evaluateAll(rows=>rows.map(row=>
    [...row.querySelectorAll('td')].map(c=>!!c.querySelector('svg'))));
   const expected=[0,0,0,1,1,2,2,2,3,3].map(level=>indexes.map(index=>index>=level));
   assert.deepEqual(rows,only?expected.filter(row=>row[0]!==row[1]):expected);
  };
  const close=async escape=>{
   if(escape)await page.keyboard.press('Escape');
   else await modal.getByRole('button',{name:/Fechar|Close/}).tap();
   await area.locator('dialog').waitFor({state:'detached'});
   assert.ok(await compare.evaluate(el=>el===document.activeElement));
  };
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  await enter();await page.evaluate(()=>document.fonts.ready);
  await area.getByText('© Felipe Peters').waitFor();
  assert.equal(await area.locator('a,form,input:not([type=radio])').count(),0);
  assert.match(await area.innerText(),/Em breve/i);
  assert.doesNotMatch(await area.innerText(),/R\$|\bAssinar\b/i);
  const baseline=await page.evaluate(()=>calls.length);
  for(const w of widths)await fit(w,'intro');
  await fit(1366);await page.getByRole('button',{name:'Recolher menu',exact:true}).click();
  await fit(851,'compact');await fit(1366);await page.getByRole('button',{name:'Expandir menu',exact:true}).click();
  for(const [i,name] of ['Semente','Broto','Guardião','Patrono'].entries()){
   if(!i)await levels.first().focus();else await page.keyboard.press('ArrowRight');
   assert.ok(await area.getByRole('radio',{name,exact:true}).isChecked());
   assert.equal(await panel.locator('h3').textContent(),name);
   assert.equal(await panel.locator('li:visible').count(),[3,2,3,2][i]);
   if(i)await panel.locator('summary').click();
   assert.equal(await panel.locator('li:visible').count(),[3,5,8,10][i]);
   if(i){await panel.locator('summary').click();await levels.nth(i).focus()}
  }
  await panel.locator('summary').click();
  const all=await panel.locator('li').allTextContents();
  assert.equal(new Set(all).size,10);
  assert.ok(all.includes('Um pacote extra por mês')&&all.includes('Um pacote grátis a mais por semana'));
  await snapshot('patron');
  await compare.focus();await page.keyboard.press('Enter');await modal.waitFor();
  assert.deepEqual((await modal.locator('tbody th').allTextContents()).sort(),all.sort());
  for(const w of widths){
   await fit(w,'comparison');
   await matrix(w>660?[0,1,2,3]:[2,3],w<=660);
  }
  const filter=modal.getByRole('checkbox',{name:'Mostrar só as diferenças'});
  assert.ok(await filter.isChecked());
  await filter.tap();await matrix([2,3]);await snapshot('all-320');
  const selects=modal.getByRole('combobox');
  assert.equal(await selects.count(),2);
  await selects.first().selectOption('0');
  assert.ok(await selects.last().locator('option[value="0"]').isDisabled());
  await matrix([0,3]);await snapshot('pair');
  await fit(851);await matrix([0,1,2,3]);await fit(390);await matrix([0,3]);
  await close(true);assert.ok(await levels.last().isChecked());
  await area.locator('label').nth(1).tap();assert.ok(await levels.nth(1).isChecked());
  await compare.tap();await modal.waitFor();await matrix([0,1],true);await close(false);
  assert.deepEqual(await page.evaluate(n=>calls.slice(n).map(([name])=>name),baseline),[]);
  await q('.atlas-strip [data-group=hoje]').tap();await q('main[data-view=hoje]').waitFor();
  assert.equal(await area.count(),0);
  await page.route('**/brand/naturalismo/zorrilho.webp',r=>r.abort());
  await enter();await area.locator('figure').waitFor({state:'detached'});
  assert.ok(await levels.first().isChecked());
  await fit(320,'fallback');
  await fit(1366);await q('.atlas-list [data-group=mais]').click();
  await q('.atlas-list .wl-prefs').getByText('EN',{exact:true}).click();
  await area.getByText('Support levels').waitFor();
  await page.unroute('**/brand/naturalismo/zorrilho.webp');
  await page.evaluate(()=>{localStorage.setItem('test-shop','yes');document.documentElement.dataset.theme='dark'});
  await q('.atlas-list button[aria-label=Today]').click();await enter('Supporter');
  await area.locator('figure img').waitFor();
  for(const [i,name] of ['Seed','Sprout','Guardian','Patron'].entries()){
   await area.locator('label').nth(i).click();
   assert.ok(await area.getByRole('radio',{name,exact:true}).isChecked());
   if(i)await panel.locator('summary').click();
   assert.equal(await panel.locator('li:visible').count(),[3,5,8,10][i]);
  }
  for(const w of widths)await fit(w,'dark');
  await compare.tap();await modal.waitFor();await matrix([2,3],true);await fit(320,'en-pair');
  await selects.first().selectOption('0');await matrix([0,3],true);
  await selects.last().selectOption('1');await matrix([0,1],true);
  await modal.getByRole('checkbox').uncheck();await matrix([0,1]);
  await close(true);await fit(1366);
  await page.reload();await q('main[data-view=hoje]').waitFor();
  await enter('Apoiador');await compare.click();await modal.waitFor();
  await matrix([0,1,2,3]);await close(true);
  assert.deepEqual([writes,errors],[[],[]]);
  console.log('PASS Apoiador · PT/EN, 8 larguras, comparação, foco, toque e teclado, falha de foto, dois temas e acesso com e sem loja');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
