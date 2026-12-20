'use strict';
// Exercise real controls inside the launcher. The host wallet is a local fixture.
const assert=require('node:assert/strict');
module.exports=async function camp(page,game){
  const el=s=>game.locator(s),click=s=>el(s).click();
  const pressed=async s=>assert.equal(await el(s).getAttribute('aria-pressed'),'true',s);
  const fit=async s=>assert.deepEqual(await el(s).evaluate(root=>{
    const errors=[];
    for(const n of [root,...root.querySelectorAll('button,summary,select')]){
      if(!n.offsetHeight)continue;
      if(n.scrollWidth>n.clientWidth+1)errors.push('overflow '+n.id);
      if(n!==root&&n.offsetHeight<44)errors.push('small '+n.id);
    }
    return errors;
  }),[]);
  await page.setViewportSize({width:390,height:844});
  await click('#caderno');await click('#recusarCampo');
  await click('#trips');
  assert.equal(await el('[data-trip]:visible').count(),1);
  assert.match(await el('[data-trip]:visible').textContent(),/Frutos na mata/);
  await click('#v5-trips summary');
  assert.equal(await el('[data-trip]:visible').count(),12);
  await click('#close');
  for(const [button,title] of [['#minhas30','Minhas fotos'],['#revista30','Revista'],['#expedicao27','Expedição de teste']]){
    await click(button);
    assert.equal(await el('#title').textContent(),title);
    await click('#close');
  }
  for(const [width,height] of [[320,520],[568,320],[390,844],[1280,820]]){
    await page.setViewportSize({width,height});
    await fit('#dock');
    await click('#v5-tools');await fit('#modal');
    await click('#v5-take');await fit('#v5-bag');
    await pressed('#item-tripod');
    await click('#close');
  }
  await page.setViewportSize({width:390,height:844});
  await click('#v5-tools');
  assert.deepEqual(await el('#v5-window figcaption').allTextContents(),['Foco em 1,25 s','Foco em 1,55 s']);
  await click('#v5-assist');await pressed('#v5-assist');
  assert.match(await el('.v5-text').innerText(),/básica também fica firme/);
  await click('#v5-tab-monopod');
  assert.match(await el('#v5-window').innerText(),/0,65 s/);
  await click('#v5-tab-binoculars');
  assert.match(await el('#v5-window').innerText(),/Possível capivara/);
  await click('#v5-take');await pressed('#item-binoculars');
  assert.match(await el('#retornoPlano').textContent(),/Treino sem moedas/);
  await click('#item-tripod');await click('#item-monopod');
  assert.match(await el('#retornoPlano').textContent(),/Libere 1 espaço/);
  assert.equal(await el('#carga').textContent(),'5 de 6 espaços');
  assert.equal(await el('#inicialKit').inputValue(),'binoculars');
  assert.match(await el('#v5-advice').textContent(),/Antes de vasculhar.*tripé/);
  await el('#inicialKit').selectOption('tripod');
  await click('#v5-test');await pressed('#v5-tab-tripod');
  await click('#close');
  await click('#v5-climate');await click('[data-w="1"]');await click('#apply');
  assert.match(await el('#v5-advice').textContent(),/Tripé/);
  await click('#v5-climate');await click('[data-w="0"]');await click('#apply');
  assert.equal(await el('#inicialKit').inputValue(),'tripod');
  await click('#v5-more summary');await click('#tenda');
  await click('#v5-remove');
  assert.ok(!await el('#tenda').isChecked());
  await pressed('#item-tripod');
  assert.equal(await el('#carga').textContent(),'3 de 6 espaços');
  assert.match(await el('#retornoPlano').textContent(),/5 moedas/);
  await click('#esvaziar');
  assert.equal(await el('#carga').textContent(),'0 de 6 espaços');
  assert.ok(!await el('#inicialKit').isVisible());
  await click('#v5-test');await click('#v5-tab-binoculars');await click('#v5-take');
  await pressed('#item-binoculars');
  await click('#close');
  assert.deepEqual(await page.evaluate(()=>window.calls.filter(([n,op])=>n==='app_trilhas_wallet'&&op!=='status')),[]);
  console.log('PASS camp, optional goals, guided routes, comparison, ownership, capacity, weather and loan removal');
};
