const openTools=require('./ra01-organizar.cjs');
// O gráfico por moedas está arquivado. Até o Pix ser liberado, não há consultas nem vendas.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function noMarket(){
 const client=window.supabase.createClient(),rpc=client.rpc,from=client.from;
 const retired=window.retired=[];
 client.from=table=>{
  if(/market_listings|marketplace_fees|v_market_active/.test(table))retired.push(table);
  return from(table);
 };
 client.rpc=async(name,args)=>{
  if(name==='app_my_access')return {data:{show_purchases:true,allow_purchases:true}};
  if(/app_price_|app_list_card|app_cancel_listing|app_buy_listing|trade/.test(name))retired.push(name);
  return rpc(name,args);
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  const errors=[],writes=[],q=s=>page.locator(s);
  page.on('pageerror',e=>errors.push(e.message));
  await routeApp(page,writes,noMarket);
  await page.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
  await page.goto(origin);
  await q('.ea-tabs [data-group=loja]').tap();
  await q('.ea-market-notice').waitFor();
  assert.equal(await q('[data-to=mercado],.ea-market-notice button,.ea-market-notice a').count(),0);
  await q('.ea-tabs [data-group=colecao]').tap();
  await q('.wl-collection-cards [role=button]').first().tap();
  await q('.ea-spec-actions').waitFor();
  assert.equal(await q('.ep-open,.ep-history').count(),0);
  await page.keyboard.press('Escape');
  await openTools(page);await q('.wl-collection-toolbar').getByText('Selecionar várias',{exact:true}).tap();
  await q('.wl-collection-cards .selcard').first().tap();
  const batch=q('.wl-collection-bulk');
  await batch.getByText('Destacar no perfil',{exact:true}).waitFor();
  assert.equal(await batch.locator('input[type=number]').count(),0);
  assert.doesNotMatch(await batch.innerText(),/venda|preço|anunciar/i);
  assert.deepEqual(await page.evaluate(()=>retired),[]);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Mercado encerrado na loja, na ficha e na seleção em lote');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
