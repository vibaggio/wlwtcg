// Executar na raiz com Node e Playwright. Nenhuma requisição à conta do jogador.
const { chromium }=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const source=read('index.html');
const scripts=['assets/runtime/react-18.3.1/react.production.min.js','assets/runtime/react-dom-18.3.1/react-dom.production.min.js',
 'field-notebook.js','emae/midia.js','equilibrio/gravuras.js','card-studio.js','emae/equilibrio.js','equilibrio/cartas.js','equilibrio/ambientes.js','equilibrio/frente.js',
 'emae/acervo-equilibrio.js','app.min.js','equilibrio/fauna.js','emae/vitrine-previa-ra04.js','emae/vitrine.js','emae/perfil.js'];
const fixture=()=>{
const ids=[44,50,5,13,1,6,4,2,10,12,14,17,44,13];
const fixtures=ids.map((id,i)=>{
 const a=EmaeFrenteEQ.get(id),m=EmaeFaunaEQ[id]||{};
 return {owner_id:'fixture',card_id:'id'+i,common_name:a.name,scientific_name:a.latin,serial_number:id===13?null:i<3?1:i+1,max_supply:100,
 image_url:'equilibrio/fauna/'+id+'.webp',frame_key:['legacy','legacy','jade','legacy','atlas','kraft','film','water','sun'][i]||'legacy',family:m.family,photographer:m.credit,primary_biome:m.biome,conservation_status:m.status,rarity_tier:'rara',float_score:.334112,
 minted_at:i===0?'2026-11-25T12:00:00Z':'2026-12-25T12:00:00Z',art_style_key:['common_frame','holographic','full_art','holo_full_art'][i%4],attributes:{mass:{value:13,unit:'g'},length:{value:15,unit:'cm'},lifespan:{value:14,unit:'anos'}}}
});
const session={user:{id:'fixture'}};
client.auth={getSession:async()=>({data:{session}})};
const record={ok:true,user_id:'fixture',username:'Teste',is_me:true,cards_public:false,vitrine:{revision:1,show_card:true,show_stats:false}};
client.rpc=async(name,{p_search,p_page})=>{
 if(name==="app_public_profile")return {data:record};
 const data=fixtures.filter(c=>!p_search||[c.common_name,c.scientific_name,c.serial_number].join(' ').toLowerCase().includes(p_search.toLowerCase()));
 return {data:{cards:data.slice(p_page*12,p_page*12+12).map(({card_id,common_name,scientific_name,serial_number,image_url,frame_key,photographer,rarity_tier})=>({card_id,common_name,scientific_name,serial_number,image_url,frame_key,photographer,rarity_tier})),more:data.length>(p_page+1)*12}}
}
client.from=name=>({select:()=>({eq(){return this},in:async(k,ids)=>{if(name!=='v_card_full'||k!=='card_id'||ids.length>12)throw Error();return window.fail?{error:true}:{data:fixtures.filter(c=>ids.includes(c.card_id)).reverse()}}})});
const root=ReactDOM.createRoot(document.querySelector('#root'));
function render(kind='manage',initial='card',en=false){
 const t=(a,b)=>en?b:a;
 root.render(React.createElement(EmaeVitrine.Sheet,{key:kind+en,kind,initial,t,data:{t,en,featured:{medals:[],seals:[],card:null}},settings:{show_card:true},awards:[],seals:[],busy:false,close:()=>window.closedTest=true,save:v=>window.saved=v,account:{session},record,cache:{current:null},warn:()=>{}}))
}
render();
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
 try{
 const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:412,height:825}});
 const errors=[];
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 page.setDefaultTimeout(5000);
 await page.route('**/*',route=>route.abort());
 await page.setContent('<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div>');
 for(const [,file] of source.matchAll(/href="([^"?]+\.css)[?"]/g))await page.addStyleTag({path:file});
 await page.evaluate(()=>{window.supabase={createClient:()=>window.client={}}});
 for(const file of scripts){
  const content=read(file).replace('return {Profile};','return {Profile,Sheet};').split('ReactDOM.createRoot(document.getElementById("root"))')[0];
  await page.addScriptTag({content});
 }
 await page.addScriptTag({content:'('+fixture.toString()+')()'});
 const cards=page.locator('.ep-copy .tcard'),scroll=page.locator('.ep-scroll'),save=page.getByText('Salvar vitrine');
 await cards.nth(11).waitFor();
 const picks=page.locator('.ep-pick');
 assert.match(await picks.first().getAttribute('aria-label'),/garganta-rajada/);
 assert.match(await picks.nth(3).getAttribute('aria-label'),/Cuíca-marrom/);
 assert.doesNotMatch(await page.locator('dialog').innerHTML(),/#null|#undefined/);
 const cdp=await page.context().newCDPSession(page);
 for(const [width,height] of [[412,825],[320,568],[360,640],[390,844],[844,390],[1280,800]]){
  await page.setViewportSize({width,height});
  const box=await scroll.boundingBox(),footer=await save.boundingBox();
  assert.ok(footer.y+footer.height<=height && box.y+box.height<=footer.y+1);
  assert.ok(await scroll.evaluate(e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight>e.clientHeight));
  const card=await cards.nth(1).boundingBox();
  assert.ok(Math.abs(card.width/card.height-63/88)<0.02);
  await scroll.evaluate(e=>e.scrollTop=0);
  const pos=i=>[{x:box.x+box.width/4,y:box.y+box.height*(.89-i*.06)}];
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pos(0)});
  for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pos(i)});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForFunction(()=>document.querySelector('.ep-scroll').scrollTop>0);
  assert.deepEqual(await save.boundingBox(),footer);
  console.log(width,height,'rolagem por toque, proporção e rodapé OK');
 }
 await page.setViewportSize({width:412,height:825});
 await page.getByText('Próxima').tap();
 await page.waitForFunction(()=>document.querySelectorAll('.ep-pick').length===2);
 await picks.nth(1).tap();
 await save.tap();
 assert.equal(await page.evaluate(()=>window.saved.favorite),'id13');
 await page.getByText('Anterior').tap();
 await cards.nth(11).waitFor();
 const search=page.getByRole('searchbox');
 await search.fill('#12');
 await page.waitForFunction(()=>document.querySelectorAll('.ep-pick').length===1);
 assert.match(await picks.first().getAttribute('aria-label'),/#12/);
 await search.fill('Monodelphis');
 await page.waitForFunction(()=>document.querySelectorAll('.ep-pick').length===2);
 await picks.first().tap();
 await save.tap();
 assert.equal(await page.evaluate(()=>window.saved.favorite),'id3');
 await picks.first().tap();
 await save.tap();
 assert.equal(await page.evaluate(()=>window.saved.favorite),null);
 for(const name of ['Insígnias','Selos','Carta'])await page.getByRole('button',{name,exact:true}).tap();
 await cards.nth(11).waitFor();
 assert.deepEqual(errors,[]);
 console.log('Paginação, busca, escolha de cópia, remoção e abas OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
