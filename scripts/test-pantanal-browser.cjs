// Compatibilidade dos links já distribuídos. As salas antigas não devem ser consultadas.
const {check,board,run}=require('./test-emae-caderno-browser.cjs');
const assert=require('node:assert/strict');
async function links(browser){
 for(const query of ['?modo=caderno&duelo=pantanal','?modo=caderno&treino=pantanal']){
  await check(browser,query,{width:390,height:844},async page=>{
   await board(page);
   await page.setViewportSize({width:844,height:390});
   await board(page);
   await page.locator('.eq-tools').getByRole('button',{name:'Sair',exact:true}).click();
   await page.locator('main[data-view=hoje]').waitFor();
   assert.equal(await page.locator('.ea-equilibrio iframe').count(),0);
  });
 }
 console.log('OK: links de treino e duelo, rotação e saída.');
}
module.exports=links;
if(require.main===module)run(links).catch(e=>{console.error(e);process.exitCode=1});
