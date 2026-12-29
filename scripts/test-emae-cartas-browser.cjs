const openTools=require('./ra01-organizar.cjs');
// Abertura no HTML real. Leituras, exemplares, álbuns e operações de conta simulados.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {origin,routeApp,switchLanguage}=require('./test-emae-home-browser.cjs');
function specimens(){
 const client=window.supabase.createClient(),rpc=client.rpc,from=client.from;
 const state=window.specimens={ops:[],fail:'',held:false};
 const frames=['atlas','jade','kraft','water','film','sun',null];
 const rows=()=>frames.map((frame_key,i)=>({
   owner_id:'fixture',...landingGalleryCards[0],card_id:'copy'+i,species_id:'s0',serial_number:i+24,max_supply:500,frame_key,
   primary_biome:'Pampa',family:'Mephitidae',conservation_status:'Vulneravel',
   common_name:i===2?'Rabo-branco-de-garganta-rajada':'Zorrilho',scientific_name:i===2?'Phaethornis eurynome':'Conepatus chinga',
   image_url:i===3?'missing-photo.webp':'brand/naturalismo/'+(i===2?'rabo-branco':'zorrilho')+'.webp',
   photographer:i===2?'Photographer - © Alan da Costa':i===6?'© Joares May':'Fotógrafo - Felipe Peters',
   alt_art:i===2,rarity_tier:['rara','comum','lendaria_reversa','incomum','lendaria','rara','rara'][i],
   float_score:['0.865878','0.403888','0.000012','0.712334','0.980770','0.865878','0.865878'][i],
   art_style_key:i===4||i===6?'holographic':'common_frame'
 }));
 client.from=table=>{
   const query=from(table);
   if(table==='pack_openings')query.range=async()=>({data:Array.from({length:15},(_,i)=>({id:'paid'+i,user_id:'fixture',source:'purchased',opened_at:'receipt'+i}))});
   if(table==='v_card_full')query.range=async()=>({data:rows().map(r=>({...r,owner_id:'fixture'}))});
   if(table==='v_card_full')query.then=(res,rej)=>Promise.resolve({data:rows()}).then(res,rej);
   return query;
 };
 client.rpc=async(name,args)=>{
   if(name==='app_card_planner'&&state.protect)return {data:{revision:1,content:{wishes:[],decks:[{name:'Jardim',mode:'eq',area:'flores',cards:[44]}]}}};
   if(name==='app_field_notebook_cards')return {data:[{card_id:'copy0',habitats:['Rio','Lagoa'],ability:'search'}]};
   if(!['app_burn_card','app_paste_card','app_set_showcase'].includes(name))return rpc(name,args);
   state.ops.push([name,args]);
   if(state.held)await new Promise(done=>state.resume=done);
   if(state.fail)return name==='app_paste_card'?{data:{ok:false,error:state.fail}}:{error:{message:'Erro simulado'}};
   return {data:name==='app_paste_card'?{ok:true}:12};
 };
}
// Duas cópias sem série podem ter a mesma foto e a mesma moldura de emissão.
// Escolher a última antes da primeira também verifica a numeração entre páginas.
async function compareUnnumbered(browser){
 const page=await browser.newPage({viewport:{width:320,height:760},reducedMotion:'reduce'});
 const writes=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6000);
 await routeApp(page,writes,()=>{
  const client=window.supabase.createClient(),from=client.from;
  const rows=()=>Array.from({length:13},(_,i)=>({...landingGalleryCards[0],owner_id:'fixture',card_id:'c'+i,
    species_id:'zorrilho',common_name:'Zorrilho',scientific_name:'Conepatus chinga',serial_number:null,
    image_url:'brand/naturalismo/zorrilho.webp',photographer:'© Foto de teste',frame_key:'legacy',
    art_style_key:'common_frame',float_score:0.2+i/100,
    minted_at:i?'2026-12-20T00:00:00Z':'2026-12-28T00:00:00Z'}));
  client.from=t=>{
   const q=from(t);
   if(t==='v_card_full')q.range=async()=>({data:rows()});
   if(t==='v_card_full')q.then=(resolve,reject)=>Promise.resolve({data:rows()}).then(resolve,reject);
   return q;
  };
 });
 const q=s=>page.locator(s),esc=()=>page.keyboard.press('Escape');
 await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();
 await q('.ea-tabs [data-group=colecao]').click();
 for(const en of [false,true]){
  if(en)await switchLanguage(page,'EN');
  const filter=q('.ea-card-tools [data-filter=repeats]');
  await filter.waitFor();
  if(await filter.getAttribute('aria-pressed')!=='true')await filter.click();
  await q('.ec-launch').click();
  const option=q('.ec-list button').first(),copy=en?'Copy':'Cópia';
  await q('.ec-pages button').last().click();
  assert.ok((await option.innerText()).includes(copy+' 13'));
  await option.click();
  await q('.ec-pages button').first().click();await option.click();
  await q('.ec-pair').waitFor();
  assert.deepEqual(await q('.ec-pictures b').allTextContents(),['A · '+copy+' 13','B · '+copy+' 1']);
  const design=q('.ec-pair dl > div').filter({hasText:en?'Visual design':'Modelo visual'});
  assert.deepEqual(await design.locator('dd').allTextContents(),['A, '+(en?'Original Legacy':'Legado original'),'B, Herbário']);
  assert.ok(await q('.ec-pair').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  const zoom=q('.ec-photo').first();
  assert.ok((await zoom.getAttribute('aria-label')).includes(copy+' 13'));
  await zoom.click();await q('.ec-full').waitFor();
  assert.ok((await q('.ec-full figcaption').innerText()).includes(copy+' 13'));
  await esc();await q('.ec-full').waitFor({state:'detached'});
  assert.ok(await zoom.evaluate(el=>el===document.activeElement));
  await esc();await q('.ec-window').waitFor({state:'detached'});
 }
 assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch();
 try{
  await compareUnnumbered(browser);
  const page=await browser.newPage({viewport:{width:1366,height:840},deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'});
  const writes=[],errors=[],out=process.env.WL_ARTIFACTS;
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  await routeApp(page,writes,specimens);
  const q=s=>page.locator(s),dialog=q('dialog.ea-specimen[open]'),confirm=dialog.locator('.ea-spec-confirm[open]');
  const cards=q('.wl-collection-cards [role=button]'),info=dialog.locator('.ea-spec-info');
  const btn=name=>dialog.getByRole('button',{name,exact:true});
  const esc=()=>page.keyboard.press('Escape'),ops=()=>page.evaluate(()=>specimens.ops);
  const focus=async el=>assert.ok(await el.evaluate(e=>e===document.activeElement),'focus '+el);
  const checkTarget=async locator=>{
   await locator.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   assert.ok(await locator.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&
      [r.top+3,r.top+r.height/2,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.left+r.width/2,y)));
   }),'área de toque em '+page.viewportSize().width+' px para '+locator);
  };
  const shot=async name=>{if(out){await page.waitForTimeout(125);await page.screenshot({path:path.join(out,'card-'+name+'.png')})}};
  const fit=async width=>{
   await page.setViewportSize({width,height:840});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   assert.ok(await dialog.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const fits=e=>e.scrollWidth<=e.clientWidth+1;
    return r.x>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&fits(el)&&
     [...el.querySelectorAll('.ea-spec-scroll,.ea-spec-info,.ea-spec-stats,.ea-spec-tools,.ea-spec-actions')].every(fits);
   }),'layout '+width);
   for(const label of await dialog.locator('.ea-spec-stats dt').all()){
    assert.ok(await label.evaluate(e=>e.offsetHeight<parseFloat(getComputedStyle(e).lineHeight)*1.6),'attribute line '+width);
   }
  };
  const collection=async()=>{
   await q('.ea-tabs [data-group=colecao]').click();await cards.first().waitFor();
  };
  const open=async i=>{await cards.nth(i).focus();await page.keyboard.press('Enter');await dialog.waitFor()};
  await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();await page.evaluate(()=>document.fonts.ready);
  await q('.ea-tabs [data-group=mais]').click();await q('.ea-hub [data-to=jornada]').click();
  const last=q('.wl-entry-link').first();await last.click();await dialog.waitFor();
  assert.equal(await dialog.locator('.ea-spec-actions button').count(),1);
  await esc();await focus(last);await collection();
  assert.equal(await cards.nth(4).getAttribute('aria-description'),'Lendária · Holográfica');
  await page.setViewportSize({width:320,height:800});
  // Comparação em tela pequena. Entrar e sair não muda a seleção nem o acervo.
  assert.match(await cards.first().locator('.eq-status').first().getAttribute('aria-label'),/^Conservação no catálogo · /);
  const repeats=q('.ea-card-tools [data-filter=repeats]');
  const compare=q('.ec-launch'),pair=q('.ec-pair');
  const original=await ops();
  await repeats.tap();await compare.click();
  const choices=q('.ec-list button');
  await choices.first().press('Enter');
  assert.equal(await choices.first().getAttribute('aria-pressed'),'true');
  await choices.nth(1).tap();await pair.waitFor();
  assert.equal(await pair.locator('figure').count(),2);
  assert.deepEqual(await pair.locator('figure b').allTextContents(),['A · #24','B · #25']);
  assert.ok(await pair.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await shot('comparar-320');
  await q('.ec-photo').first().click();await q('.ec-full img').waitFor();
  await esc();await q('.ec-full').waitFor({state:'detached'});await focus(q('.ec-photo').first());
  await esc();await q('.ec-window').waitFor({state:'detached'});await focus(compare);
  assert.equal(await repeats.getAttribute('aria-pressed'),'true');
  assert.deepEqual(await ops(),original);
  await repeats.tap();await page.evaluate(()=>window.scrollTo(0,0));
  const ranks=['Rara','Comum','Lendária reversa','Incomum','Lendária'];
  for(const [index,label] of ranks.entries()){
   const mark=cards.nth(index).locator('.ea-rank[role="img"]');
   assert.equal(await mark.getAttribute('aria-label'),label);
   assert.equal(await mark.textContent(),'');
   if(label==='Comum'||label==='Incomum'){
    // Verifica o centro do desenho pintado, não apenas a caixa do SVG.
    const offset=await mark.evaluate(el=>{
     const svg=el.querySelector('svg'),ring=svg.querySelector('circle'),shape=svg.querySelector('path');
     const box=shape.getBBox(),fraction=el.dataset.rank==='incomum'?2/3:1/2;
     const center=new DOMPoint(box.x+box.width/2,box.y+box.height*fraction).matrixTransform(shape.getScreenCTM());
     const origin=new DOMPoint(ring.cx.baseVal.value,ring.cy.baseVal.value).matrixTransform(ring.getScreenCTM());
     return Math.hypot(center.x-origin.x,center.y-origin.y);
    });
    assert.ok(offset<.02,label+' deslocada '+offset+' px');
   }
   assert.ok(await mark.evaluate(el=>{
    const card=el.closest('.tcard'),r=el.getBoundingClientRect(),c=card.getBoundingClientRect();
    const bar=card.querySelector('.ea-track').getBoundingClientRect();
    return !card.querySelector('.ea-holo')&&r.left>bar.right&&Math.abs(r.top+r.height/2-bar.top-bar.height/2)<1&&
     r.width<=c.width*.1&&Math.abs(r.width-r.height)<1&&el.querySelector('svg').getBoundingClientRect().width>c.width*.05;
   }));
  }
  await openTools(page);await q('.wl-collection-toolbar').getByText('Selecionar várias',{exact:true}).tap();
  const selected=q('.wl-collection-cards .selcard');
  for(const index of [4,6]){
   const cell=selected.nth(index);
   await cell.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await cell.tap();
   assert.ok(await cell.evaluate(el=>{
    const mark=el.querySelector('.selmark').getBoundingClientRect();
    return el.classList.contains('on')&&!!el.querySelector('.cs-foil,.holo')&&!el.querySelector('.ea-holo')&&
      [...el.querySelectorAll('.ea-rank,.ea-habitats')].every(item=>{
       const r=item.getBoundingClientRect();
       return r.top>=mark.bottom||r.bottom<=mark.top||r.right<=mark.left||r.left>=mark.right;
      });
   }),'seleção sobreposta ou acabamento ausente');
  }
  const legend=q('.wl-rarity-legend > summary'),feature=q('.wl-collection-bulk').getByRole('button',{name:'Destacar no perfil'});
  for(const [width,height] of [[320,568],[601,800],[768,1024],[844,390],[1366,768]]){
   await page.setViewportSize({width,height});
   await checkTarget(legend);await checkTarget(feature);
  }
  assert.equal(await q('.wl-collection-bulk input[type=number]').count(),0);
  assert.equal(await q('.wl-collection-cards .selcard.on').count(),2);
  await legend.tap();await q('.wl-rarity-legend[open] .wl-rarity-items').waitFor();
  await checkTarget(legend);await legend.press('Enter');
  await q('.wl-rarity-legend[open]').waitFor({state:'detached'});
  await q('.wl-collection-toolbar').getByText('Sair da seleção',{exact:true}).tap();
  await page.setViewportSize({width:1366,height:840});
  await open(0);
  await focus(btn('Fechar'));
  assert.equal(await dialog.locator('.ea-author').innerText(),'Felipe Peters');
  assert.match(await dialog.locator('.ea-author a').getAttribute('href'),/peters.felipe/);
  assert.equal(await dialog.locator('.cs-author').innerText(),'Felipe Peters');
  assert.equal(await dialog.locator('.ea-spec-tier').innerText(),'Rara');
  assert.match(await dialog.locator('.ea-habitat-list').innerText(),/Campos abertos/);
  assert.equal(await dialog.locator('.ea-habitat-list svg').count(),3);
  assert.match(await info.innerText(),/Vulnerável/);
  assert.equal(await info.locator('.ea-spec-stats dd').first().textContent(),'317 kg');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const width of [1366,1024,850,851,768,390,360,320]){
    await fit(width);
    if([1366,768,390,320].includes(width))await shot(theme+width);
    await checkTarget(dialog.locator('.ea-author a'));
    await dialog.locator('.ea-spec-scroll').evaluate(el=>el.scrollTop=0);
   }
  }
  await btn('Ver o verso').tap();await dialog.locator('.flipped .ea-back-word').waitFor();
  await shot('back');await btn('Ver a frente').tap();
  await btn('Ver a foto').tap();await dialog.locator('figure img').evaluate(e=>e.decode());await fit(320);
  await checkTarget(dialog.locator('.ea-spec-photo figcaption a'));
  await btn('Ampliar foto').tap();await focus(btn('Reduzir'));await shot('zoom');
  await esc();await focus(btn('Ampliar foto'));await btn('Ver a carta').tap();
  await btn('Ampliar carta').tap();await q('dialog.ea-specimen[data-zoom=true] .scene').waitFor();
  await btn('Reduzir').tap();await focus(btn('Ampliar carta'));
  const edition=dialog.locator('.ea-spec-edition');
  const meter=dialog.getByRole('meter',{name:'Float'});
  assert.equal(await meter.count(),1);
  assert.equal(await meter.getAttribute('aria-valuetext'),'0,865878');
  assert.doesNotMatch(await dialog.innerText(),/0[.,]865878/);
  await edition.locator('summary').tap();
  assert.equal(await edition.locator('div:has(>dt:text-is("Float")) dd').textContent(),'0,865878');
  assert.doesNotMatch(await dialog.locator('.face.front').innerText(),/0[.,]865878/);
  await fit(320);await shot('details');await esc();await focus(cards.first());
  assert.deepEqual(await ops(),[]);
  for(const [i,frame] of ['atlas','jade','kraft','water','film','sun','legacy'].entries()){
   await open(i);await dialog.locator(frame==='legacy'?'[data-frame=legacy]':'.cs-'+frame).waitFor();
   await fit(320);await fit(1366);
   if(ranks[i])assert.equal(await dialog.locator('.ea-spec-tier').innerText(),ranks[i]);
   if(i===4){
    await edition.locator('summary').click();
    assert.match(await edition.innerText(),/Holográfica/);
   }
   if(i===2){
    assert.equal(await dialog.locator('.ea-author').innerText(),'Alan da Costa');
    await fit(320);await shot('long');
   }
   if(i===3){
    await btn('Ver a foto').click();await dialog.getByText('Fotografia indisponível.').waitFor();
    assert.equal(await dialog.locator('figure img').count(),0);
   }
   if(i===6)assert.equal(await dialog.locator('.ea-author').innerText(),'Joares May');
   await esc();await focus(cards.nth(i));
  }
  const filter=q('.wl-collection-filters');
  await openTools(page);await filter.locator('summary').click();
  const habitat=filter.getByRole('combobox',{name:'Ambiente',exact:true});
  await habitat.selectOption('forest');
  assert.equal(await cards.count(),1);
  assert.match(await cards.first().innerText(),/Rabo-branco/);
  await habitat.selectOption('open_grassland');
  assert.equal(await cards.count(),6);
  await habitat.selectOption('');
  assert.equal(await cards.count(),7);
  await filter.locator('summary').click();
  await q('.notebook-view-switch').getByRole('button',{name:'Equilíbrio',exact:true}).click();
  assert.equal(await q('.notebook-view-switch').getByText('Caderno de Campo').count(),0);
  await q('.eq-library summary').click();
  await q('.eq-library article').first().waitFor();
  assert.equal(await q('.eq-library article').count(),30);
  // Nada de depender do modal para consultar preço, fatores e efeito.
  const checkFaces=async(selector,total)=>{
   const faces=q(selector+' .eq-face');
   assert.equal(await faces.count(),total);
   const issues=await faces.evaluateAll(nodes=>nodes.flatMap(node=>{
    const box=el=>el.getBoundingClientRect(),card=node.closest('.tcard,.eq-support');
    const cost=node.querySelector('.eq-cost'),last=node.querySelector('[data-factor="3"]');
    const effect=node.querySelector('.eq-effect'),end=card.querySelector('.cs-meter,.eq-stamp,.floatbar');
    const faults=[],size=box(card),standard=box(document.querySelector('.wl-collection-cards .tcard'));
    if(Math.abs(size.width-standard.width)>1||Math.abs(size.height-standard.height)>1||
       Math.abs(size.height-size.width*88/63)>1)faults.push(['dimensões',size.width,size.height,standard.width,standard.height]);
    const scenario=card.querySelector('.eq-byline');
    if(scenario&&box(scenario).bottom>box(node.querySelector('.eq-stats')).top+1)faults.push('cenário');
    if(scenario&&box(scenario).bottom>box(end).top+1)faults.push('rodapé');
    if(!effect.innerText.trim()||!box(effect).height||(end&&box(effect).bottom>box(end).top+1))faults.push('texto');
    const original=!!node.closest('.eq-classic'),first=node.querySelector('[data-factor="0"]');
    if(node.querySelectorAll('.stat').length!==4||!/^Energia [123]$/.test(cost.ariaLabel)||
       (original?box(cost).right>box(first).left+1:box(cost).left<box(last).right-1)||
       box(cost.querySelector('b')).height>=box(last.querySelector('b')).height)faults.push('custo');
    if(card.scrollWidth>card.clientWidth+1||box(effect).bottom>box(card).bottom+1)faults.push('moldura');
    return faults.length?[[card.className,effect.textContent,faults]]:[];
   }));
   assert.deepEqual(issues,[],'frente em '+page.viewportSize().width);
  };
  // Folhas de revisão com os próprios elementos renderizados e exemplares fictícios.
  const shots=path.join(__dirname,'..','qa-shop-screens');
  await page.evaluate(async()=>{
   const shelf=document.querySelector('.eq-library .eq-shelf');
   const gallery=shelf.cloneNode(false);
   gallery.id='review-apoios';
   gallery.style.cssText='position:fixed;inset:0 auto auto 0;z-index:2147483646;margin:0;padding:22px;background:#f5f2e8;grid-template-columns:repeat(3,324px);gap:18px;width:max-content';
   shelf.parentNode.append(gallery);
   await document.fonts.ready;
  });
  const preview=q('#review-apoios');
  const groups=[[90,87,56],[91,88,89],[92,93,77],[64,65,66],[67,68,69],
   [76,80,81],[57,59,58],[60,61,62],[63,78,79],[84,85,86]];
  for(const ids of groups){
   await preview.evaluate((el,ids)=>{
    const entries=[...el.parentNode.querySelectorAll('.eq-shelf:not(#review-apoios) article')];
    el.replaceChildren(...ids.map(id=>entries.find(e=>e.querySelector('.eq-stamp span').textContent.endsWith(String(id))).cloneNode(true)));
   },ids);
   await preview.evaluate(el=>{el.style.height='auto';el.style.height=Math.ceil(el.getBoundingClientRect().height)+'px'});
   await preview.screenshot({path:path.join(shots,'eq-'+ids.join('-')+'.png'),animations:'disabled'});
  }
  await preview.evaluate(el=>el.remove());
  await q('.wl-collection-cards .tcard').first().screenshot({path:path.join(shots,'eq-fauna.png'),animations:'disabled'});
  for(const width of [320,390,600,601,850,1366]){
   await page.setViewportSize({width,height:850});
   await checkFaces('.eq-library',30);
   await checkFaces('.wl-collection-cards',7);
  }
  // A seta no cabeçalho mantém a última coluna livre para toque e clique.
  for(const width of [320,390,432,851,1024,1366]){
   await page.setViewportSize({width,height:800});
   await page.waitForFunction(()=>document.querySelector('.wl-book').dataset.handheld===String(innerWidth<=850));
   await page.evaluate(()=>window.scrollTo({top:600,behavior:'instant'}));
   const top=q('.wl-collection-top');
   await top.waitFor();
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   assert.ok(await top.evaluate(button=>{
    const rect=el=>el.getBoundingClientRect(),r=rect(button),profile=rect(document.querySelector('.ea-player'));
    const brand=rect(document.querySelector('.ea-nav-head .wl-signature'));
    const limit=innerWidth>850?rect(document.querySelector('.ea-tabs')).left:profile.left;
    return r.left>=brand.right&&r.right<=limit&&r.top>=0&&r.bottom<=profile.bottom+1&&r.right<=innerWidth&&
     document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===button;
   }),'seta no cabeçalho '+width);
  }
  await q('.wl-collection-top').tap();
  await page.waitForFunction(()=>window.scrollY<2);
  // Todas as fichas de fauna, inclusive as maiores, nas sete molduras
  // e nos quatro formatos. O medidor e os créditos não podem cortar a leitura.
  const geometry=await page.evaluate(async()=>{
   const host=document.createElement('div'),h=React.createElement;
   host.style.cssText='position:fixed;inset:0 auto auto 0;pointer-events:none;opacity:0;width:300px';
   document.body.append(host);
   const root=ReactDOM.createRoot(host);
   const fauna=EmaeDadosEQ.cards.filter(c=>c.kind==='fauna');
   const failures=[];
   let total=0;
   for(const model of ['legacy','atlas','kraft','jade','film','water','sun']){
    for(const art_style_key of ['common_frame','full_art','holographic','holo_full_art']){
     ReactDOM.flushSync(()=>root.render(fauna.map(c=>h(WildLensCards.Face,{
      model,key:c.id,lang:'pt',notebookView:{equilibrio:true,lang:'pt'},
      c:{owner_id:'fixture',...landingGalleryCards[0],image_url:null,art_style_key,common_name:c.name,scientific_name:c.latin}
     }))));
     await document.fonts.ready;
     const bounds=el=>el.getBoundingClientRect();
     host.querySelectorAll('.tcard').forEach((card,i)=>{
      const effect=card.querySelector('.eq-effect'),stop=card.querySelector('.eq-stamp');
      const ok=effect&&effect.textContent===fauna[i].effect&&bounds(effect).height>0&&
       bounds(effect).bottom<=bounds(card).bottom+1&&(!stop||bounds(effect).bottom<=bounds(stop).top+1);
      if(!ok)failures.push([model,art_style_key,fauna[i].name]);
      total++;
     });
    }
   }
   root.unmount();host.remove();
   return {total,failures};
  });
  assert.equal(geometry.total,57*7*4);
  assert.deepEqual(geometry.failures,[]);
  console.log('Equilíbrio • '+geometry.total+' frentes de fauna com efeito integral');
  await page.setViewportSize({width:320,height:750});
  await q('.eq-library .eq-enlarge').first().tap();
  const zoomed=q('dialog.eq-zoom[open] .eq-support');
  await zoomed.waitFor();
  assert.equal(await zoomed.locator('.eq-effect').innerText(),await q('.eq-library .eq-shelf .eq-effect').first().innerText());
  const zoomSize=await zoomed.boundingBox();
  assert.ok(Math.abs(zoomSize.height-zoomSize.width*88/63)<1);
  await q('dialog.eq-zoom .eq-close').tap();
  await zoomed.waitFor({state:'detached'});
  const structure=q('.eq-library article[data-kind=estrutura]');
  assert.equal(await structure.count(),2);
  await q('.eq-library select').selectOption('estrutura');
  assert.equal(await q('.eq-library article').count(),2);
  for(const w of [320,390,1366]){
   await page.setViewportSize({width:w,height:850});
   assert.ok(await q('.eq-library').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await checkFaces('.eq-library',2);
  }
  await q('.eq-library summary').click();
  assert.equal(await q('.wl-collection-cards .eq-stats').count(),7);
  await open(0);
  await dialog.locator('.ea-spec-field').getByText('Equilíbrio',{exact:true}).waitFor();
  await checkTarget(dialog.locator('.ea-author a'));
  assert.match(await dialog.locator('.ea-habitat-list').innerText(),/Afloramentos rochosos/);
  assert.doesNotMatch(await dialog.locator('.face.front .eq-stamp').innerText(),/Pampa/);
  const front=dialog.locator('.face.front .eq-face');
  assert.equal(await front.locator('.stat').count(),4);
  const text=await q('.wl-collection-cards .eq-effect').first().textContent();
  assert.equal(await front.locator('.eq-effect').textContent(),text);
  assert.ok(!(await info.innerText()).includes(text));
  await fit(320);await fit(1366);
  assert.equal(await info.locator('.eq-cost,.eq-effect,.eq-skill').count(),0);assert.equal(await dialog.locator('.ea-spec-stats').count(),0);
  await shot('field');await esc();await q('.notebook-view-switch button').first().click();
  await page.evaluate(()=>specimens.protect=true);await open(2);
  for(const name of ['Devolver carta','Colar no álbum']){
   await btn(name).click();await btn('Confirmar').click();
   await q('.ep-guard strong').waitFor();
   assert.equal(await q('.ep-guard strong').innerText(),'Jardim');
   await q('.ep-guard button').first().click();
   assert.equal((await ops()).length,0);
  }
  await page.evaluate(()=>specimens.protect=false);await esc();
  await open(0);await fit(1024);await fit(1366);
  await btn('Devolver carta').click();await focus(btn('Cancelar'));
  assert.match(await confirm.innerText(),/12 moedas/);await esc();await focus(btn('Devolver carta'));
  await btn('Colar no álbum').click();await btn('Cancelar').click();
  assert.deepEqual(await ops(),[]);
  await btn('Destacar carta').click();await btn('Tirar dos destaques').waitFor();await focus(btn('Tirar dos destaques'));await btn('Tirar dos destaques').click();await btn('Destacar carta').waitFor();
  assert.deepEqual(await ops(),[['app_set_showcase',{p_card:'copy0',p_on:true}],['app_set_showcase',{p_card:'copy0',p_on:false}]]);
  await page.evaluate(()=>specimens.fail='ja_no_album');
  await btn('Colar no álbum').click();await btn('Confirmar').click();
  await dialog.getByRole('alert').waitFor();
  await focus(btn('Colar no álbum'));
  assert.match(await dialog.getByRole('alert').innerText(),/já está no seu álbum/);
  await page.evaluate(()=>{specimens.fail='';specimens.held=true});
  await btn('Colar no álbum').click();await shot('paste');
  await btn('Confirmar').evaluate(el=>{el.click();el.click()});
  await page.waitForFunction(()=>!!specimens.resume);
  await esc();assert.ok(await confirm.isVisible());
  await page.evaluate(()=>{specimens.held=false;specimens.resume()});
  await dialog.waitFor({state:'detached'});
  assert.deepEqual((await ops()).slice(2),Array(2).fill(['app_paste_card',{p_card:'copy0'}]));
  await open(1);await btn('Devolver carta').click();await btn('Confirmar').evaluate(el=>{el.click();el.click()});
  await dialog.waitFor({state:'detached'});assert.equal((await ops()).length,5);
  assert.deepEqual((await ops()).at(-1),['app_burn_card',{p_card:'copy1'}]);
  await open(0);await btn('Ver na Enciclopédia').click();
  await q('.wl-species-detail').waitFor();assert.equal(await dialog.count(),0);
  await collection();await switchLanguage(page,'EN');
  await open(0);await btn('See photo').click();await btn('See card').click();
  await edition.locator('summary').click();
  assert.equal(await edition.locator('div:has(>dt:text-is("Float")) dd').textContent(),'0.865878');
  await btn('Paste into album').click();await btn('Cancel').click();
  await fit(320);await shot('english');await page.mouse.click(1,1);await dialog.waitFor({state:'detached'});
  assert.equal((await ops()).length,5);assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS cartas • sete molduras, álbum, devolução, destaques, Equilíbrio, foto, teclado, largura, foco, PT/EN');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
