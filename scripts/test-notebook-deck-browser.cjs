// O código de preferência de coleção continua sendo "campo". Não deve ativar regras antigas.
const {check,run}=require('./test-emae-caderno-browser.cjs');
const assert=require('node:assert/strict');
async function modes(browser){
 for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
  await check(browser,'',viewport,async page=>{
   await page.locator('.wl-welcome-dialog').waitFor({state:'attached'});
   await page.keyboard.press('Escape');
   const open=()=>page.locator('.ea-tabs [data-group=colecao]').click();
   await open();
   const tabs=page.locator('.notebook-view-switch button');
   await tabs.first().waitFor();
   assert.deepEqual(await tabs.allTextContents(),['Super Trunfo','Equilíbrio']);
   await tabs.last().tap();
   await page.locator('.wl-collection-view[data-mode=campo]').waitFor();
   assert.equal(await page.evaluate(()=>localStorage.getItem('wl_collection_view_fixture')),'campo');
   await page.locator('.ea-tabs [data-group=jogar]').click();
   await open();
   await page.locator('.wl-collection-view[data-mode=campo]').waitFor();
   await tabs.first().tap();
   await page.locator('.wl-collection-view[data-mode=super]').waitFor();
  });
 }
 console.log('OK: coleção em dois modos, persistência e toque.');
}
module.exports=modes;
if(require.main===module)run(modes).catch(e=>{console.error(e);process.exitCode=1});
