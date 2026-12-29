// Utilizar o controle real, inclusive ao voltar de outra aba.
module.exports=async function openTools(page){
 const trigger=page.locator('.ea-organize');
 await trigger.waitFor();
 if(await trigger.getAttribute('aria-expanded')==='false')await trigger.click();
 await page.locator('.ea-organize[aria-expanded=true]').waitFor();
};
