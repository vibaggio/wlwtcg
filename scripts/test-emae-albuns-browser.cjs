// Album regression in index.html. All account reads and writes remain inside this fixture.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function albums(){
 const client=window.supabase.createClient(),from=client.from.bind(client),rpc=client.rpc.bind(client);
 const state=window.albumTest={failBook:false,failCopies:false,failPaste:false,empty:false,mutations:[],filters:[]};
 const species=[
  ['Rabo-branco-de-garganta-rajada','Trochilidae','Mata Atlântica','rabo-branco','Alan da Costa','Phaethornis eurynome'],
  ['Jaguarundi','Felidae','Mata Atlântica','jaguarundi','Felipe Peters','Herpailurus yagouaroundi'],
  ['Gato-maracajá','Felidae','Mata Atlântica'],['Tucano-de-bico-verde','Ramphastidae','Mata Atlântica'],
  ['Jiboia','Boidae','Mata Atlântica'],['Zorrilho','Mephitidae','Pampa','zorrilho','Felipe Peters','Conepatus chinga'],
  ['Graxaim-do-campo','Canidae','Pampa'],['Quero-quero','Charadriidae','Pampa']
 ];
 function card(i,id,frame='atlas'){
  const [common_name,family,primary_biome,file,photographer,scientific_name]=species[i];
  return {...landingGalleryCards[i],card_id:id,species_id:'s'+i,common_name,family,primary_biome,scientific_name,
   image_url:'brand/naturalismo/'+file+'.webp',photographer:'Fotógrafo - '+photographer,
   serial_number:10+id.length,max_supply:500,frame_key:frame};
 }
 let inventory,entries;
 function prepare(){
  if(inventory)return;
  inventory=[card(0,'new'),card(1,'listed'),card(1,'free'),card(1,'spare',null),card(5,'skunk')];
  entries=[{species_id:'s0',biome:'Mata Atlântica',deposited_card:card(0,'old')},{species_id:'s6',biome:'Pampa'}];
 }
 client.from=table=>{
  if(!['v_species_catalog','v_card_full','album_entries','market_listings'].includes(table))return from(table);
  const filters={};
  const q={
   select(){return q},order(){return q},range(){return q},in(){return q},eq(k,v){filters[k]=v;return q},
   then(ok,err){
    prepare();
    const catalog=species.map(([common_name,family,primary_biome],i)=>({species_id:'s'+i,common_name,family,primary_biome,biomes:[primary_biome]}));
    if(table==='album_entries')state.filters.push(filters.user_id);
    const data={v_species_catalog:state.empty?[]:catalog,v_card_full:inventory.filter(c=>Object.keys(filters).every(k=>c[k]===filters[k])),
     market_listings:[{card_instance_id:'listed'}],album_entries:entries}[table];
    const failure=(table==='album_entries'&&state.failBook)||(table==='market_listings'&&state.failCopies);
    return Promise.resolve(failure?{error:true}:{data}).then(ok,err);
   }
  };return q;
 };
 client.rpc=async (name,args)=>{
  if(name==='app_visit_stickers')return {data:args.p_username==='private'?{available:false}:
   {available:true,username:args.p_username,stickers:[{species_id:'s5',biome:'Pampa',card:card(5,'guest')}]}};
  if(!['app_paste_card','app_replace_album_card'].includes(name))return rpc(name,args);
  state.mutations.push([name,args]);
  await new Promise(resolve=>setTimeout(resolve,80));
  if(state.failPaste)return {error:true};
  const c=inventory.find(row=>row.card_id===args.p_card);
  const sticker={species_id:c.species_id,biome:c.primary_biome,deposited_card:c};
  const index=entries.findIndex(e=>e.deposited_card?.card_id===args.p_previous&&args.p_previous);
  if(index>=0)entries[index]=sticker;else entries.push(sticker);
  return {data:{ok:true}};
 };
}
async function test(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:880},hasTouch:true,reducedMotion:'reduce'});
  const errors=[],writes=[],out=process.env.WL_ARTIFACTS;
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await routeApp(page,writes,albums);
  const q=s=>page.locator(s),button=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{if(out)await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'})};
  await page.goto(origin);
  await q('.wl-welcome-dialog').waitFor();
  await page.keyboard.press('Escape');
  await q('.atlas-list [data-group=colecao]').click();
  await q('#atlas-colecao').getByRole('button',{name:'Álbuns'}).click();
  const progress=q('.wl-album-progress strong');
  await progress.waitFor();
  await page.evaluate(()=>document.fonts.ready);
  const current=q('#atlas-colecao [aria-current=page]');
  await current.hover();
  assert.equal(await current.evaluate(n=>getComputedStyle(n).backgroundColor),await page.evaluate(()=>{
   const probe=document.createElement('div');
   document.querySelector('.wl-book').append(probe);
   probe.style.backgroundColor='var(--ea-ink)';
   const ink=getComputedStyle(probe).backgroundColor;probe.remove();return ink;
  }));
  assert.equal(await progress.textContent(),'2 / 8');
  assert.equal(await q('.albent.ready').count(),2);
  assert.equal(await q('.album-archive-mark').count(),1);
  await q('.wl-album-hero img').evaluate(img=>img.decode());
  const fit=async width=>{
   await page.setViewportSize({width,height:width>800?860:812});
   const issues=await page.evaluate(()=>{
    const els=[...document.querySelectorAll('.wl-album-page :is(h1,h2,button,summary,input,.nm),.wl-seal-popup[open] button')];
    return els.filter(n=>n.offsetWidth&&
     (n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||(!n.matches("input")&&n.clientWidth+2<n.scrollWidth)||n.offsetHeight<44&&n.matches('button,summary,input')))
     .map(n=>[n.className,n.textContent.slice(0,25),n.offsetWidth,n.scrollWidth,n.offsetHeight]);
   });
   assert.deepEqual(issues,[],width+' '+JSON.stringify(issues));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const w of [1366,1024,851,850,768,390,360,320]){
    await page.evaluate(()=>window.scrollTo(0,0));
    await fit(w);await shot('album-'+theme+w);
   }
  }
  const input=q('.ea-album-search input');
  await input.fill('maracaja');
  assert.equal(await q('.albent').count(),1);
  assert.equal(await q('.wl-album-group-title span').textContent(),'1/5');
  await input.press('Tab');
  assert.ok(await q('.ea-ready-only').evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle==='solid'));
  await q('.ea-pin').tap();
  assert.equal(await page.evaluate(()=>localStorage.getItem('wl_species_goal_fixture')),'s2');
  await button('Remover meta').tap();
  await input.fill('');
  await q('.ea-ready-only').tap();
  assert.equal(await q('.albent').count(),2);
  await input.fill('no match');
  await button('Ver tudo').tap();
  await button('Por família').tap();
  assert.equal(await q('.albent.ready,.ea-ready-only').count(),0);
  await fit(320);
  await button('Por bioma').tap();
  await q('.wl-naturalist-journey summary').tap();
  await q('.wl-naturalist-journey button').first().tap();
  await fit(320);
  assert.equal(await page.evaluate(()=>localStorage.getItem('wl_species_goal_fixture')),'biome:Mata Atlântica');
  await q('.wl-naturalist-journey summary').tap();
  await q('.ea-visit summary').tap();
  const visit=async name=>{
   await q('.ea-visit input').fill(name);
   await q('.ea-visit input').press('Enter');
  };
  await visit('private');
  await q('.wl-album-page [role=alert]').waitFor();
  assert.equal(await q('.wl-album-grid').count(),0);
  await visit('Naturalista-com-nome-muito-comprido-para-conferir-o-recorte');
  await progress.waitFor();
  assert.equal(await progress.textContent(),'1 / 8');
  assert.equal(await q('.ea-goal,.pastebtn,.ea-ready-only,.ea-album-goal,.wl-naturalist-journey').count(),0);
  await fit(320);
  await button('Voltar ao meu álbum').tap();
  await progress.waitFor();
  if(await q('.ea-visit[open]').count())await q('.ea-visit summary').tap();
  const popup=q('.wl-seal-popup[open]'),open=q('.albent.ready .pastebtn').first();
  await page.evaluate(()=>albumTest.failCopies=true);
  await open.click();
  await popup.getByRole('alert').waitFor();
  await page.evaluate(()=>albumTest.failCopies=false);
  await button('Tentar novamente').click();
  await popup.locator('.choosegrid').waitFor();
  assert.equal(await popup.locator('.choosegrid button').count(),2);
  await fit(320);await shot('paste-small');
  await page.keyboard.press('Escape');
  await popup.waitFor({state:'detached'});
  assert.ok(await open.evaluate(el=>document.activeElement===el));
  assert.deepEqual(await page.evaluate(()=>albumTest.mutations),[]);
  await open.click();
  const paste=popup.locator('.choosegrid button').first();
  await paste.evaluate(el=>{el.click();el.click()});
  await page.getByText('3 / 8',{exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>albumTest.mutations),[['app_paste_card',{p_card:'free'}]]);
  await q('#album-copy-free .deposit-face:focus').waitFor();
  await q('.albent.has .pastebtn').first().click();
  await popup.locator('.choosegrid button').first().click();
  await popup.locator('.wl-permanent-note').waitFor();
  await popup.locator('.wl-replacement img').first().evaluate(img=>img.decode());
  await shot('replace-small');
  assert.equal(await page.evaluate(()=>albumTest.mutations.length),1);
  await page.evaluate(()=>albumTest.failPaste=true);
  await popup.locator('.wl-replacement button').click();
  await popup.getByRole('alert').waitFor();
  await button('Cancelar').click();
  await page.evaluate(()=>albumTest.failPaste=false);
  await q('.albent.has .pastebtn').first().click();
  await popup.locator('.choosegrid button').first().click();
  await popup.locator('.wl-replacement button').evaluate(el=>{el.click();el.click()});
  await popup.waitFor({state:'detached'});
  await progress.waitFor();
  assert.equal(await progress.textContent(),'3 / 8');
  assert.deepEqual(await page.evaluate(()=>albumTest.mutations.slice(1)),Array(2).fill(['app_replace_album_card',{p_card:'new',p_previous:'old'}]));
  assert.ok(await page.evaluate(()=>albumTest.filters.length>0&&albumTest.filters.every(id=>id==='fixture')));
  await page.setViewportSize({width:1366,height:860});
  const language=async lang=>{
   const more=q('.atlas-list [data-group=mais]');
   if(await more.getAttribute('aria-expanded')!=='true')await more.click();
   await q('.atlas-list .wl-prefs').getByText(lang,{exact:true}).click();
  };
  await page.evaluate(()=>albumTest.failBook=true);
  await language('EN');
  await q('.wl-album-page [role=alert]').waitFor();
  await page.evaluate(()=>albumTest.failBook=false);
  await button('Retry').click();
  await progress.waitFor();
  await q('.wl-album-hero img').evaluate(img=>img.src='/no-hero.webp');
  await q('.wl-album-hero figure[hidden]').waitFor({state:'attached'});
  for(const w of [1366,851,850,768,390,320])await fit(w);
  await page.setViewportSize({width:1366,height:860});
  await page.evaluate(()=>albumTest.empty=true);
  await language('PT');
  await q('.ea-album-empty').waitFor();
  assert.equal(await progress.textContent(),'0 / 0');
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log('PASS album PT/EN, themes, eight widths, search, goals, empty and private albums, listed cards, simulated paste, replacement and duplicate clicks');
 }finally{await browser.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1});
