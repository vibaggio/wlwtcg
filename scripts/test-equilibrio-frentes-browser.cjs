// Auditoria local do catálogo. Intercepta os pedidos antes de abrir a aplicação.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const path=require('node:path');
const fs=require('node:fs');

// Compara cópias idênticas simultaneamente para detectar mudanças na foto, no
// recorte, na tipografia de identificação e no rodapé ao mudar o painel do jogo.
async function compareModes(node){
 const container=document.createElement('div');
 node.parentNode.append(container);
 const h=React.createElement,root=ReactDOM.createRoot(container),problems=[];
 const cases=[];
 for(const edition of ['original','legacy','atlas','kraft','jade','film','water','sun']){
  for(const art_style_key of ['common_frame','holographic','full_art','holo_full_art']){
   for(const id of [33,37,39,44,55]){
    const c=EmaeFrenteEQ.get(id);
    const card={...landingGalleryCards[0],frame_key:edition==='original'?null:edition,art_style_key,
     minted_at:edition==='original'?'2026-12-21T19:03:59Z':'2026-12-21T19:04:00Z',
     common_name:c.name,scientific_name:c.latin,image_url:id===55?'equilibrio/fauna/55.webp':null,
     serial_number:234,max_supply:500,rarity_tier:'lendaria_reversa',float_score:.000127,
     attributes:{mass:{value:.000123,unit:'kg'},length:{value:509,unit:'cm'},lifespan:{value:23,unit:'anos'}}};
    cases.push(h('div',{key:cases.length},[false,true].map(eq=>h(WildLensCards.Face,
     {key:String(eq),c:card,notebookView:eq?{equilibrio:true}:null,lang:id===55?'en':'pt'}))));
   }
  }
 }
 ReactDOM.flushSync(()=>root.render(cases));
 const rect=e=>e.getBoundingClientRect();
 let count=0;
 for(const width of [143,199,390]){
  container.style.width=width+'px';
  void container.offsetWidth;
  await document.fonts.ready;
  for(const pair of container.children){
   const [st,eq]=pair.children;
   const fail=message=>problems.push([width,eq.dataset.frame,eq.querySelector('[data-eq]')?.dataset.eq||eq.dataset.eq,message]);
   const a=st.querySelector('.ea-trump'),b=eq.querySelector('.eq-face');
   if(!a||!b)throw Error('Painel ausente');
   const outer=card=>{
    const clone=card.cloneNode(true);
    clone.querySelector('.ea-trump,.eq-face').remove();
    clone.querySelector('.ea-series-mark')?.remove();
    return clone.outerHTML;
   };
   if(outer(st)!==outer(eq))fail('elementos da frente');
   for(const s of ['.artwin,.fa-img,.eq-photo','.pname,.fa-name,.eq-title','.ea-habitats','.pfoot,.fa-foot,.eq-stamp','.floatbar']){
    const u=st.querySelector(s),v=eq.querySelector(s);
    if(!u&&!v)continue;
    if(!u||!v||Math.abs(rect(u).top-rect(st).top-rect(v).top+rect(eq).top)>.1||
       Math.abs(rect(u).height-rect(v).height)>.1||Math.abs(rect(u).width-rect(v).width)>.1)fail(s);
   }
   if(a.querySelectorAll('.ea-stat').length!==3||a.querySelector('[data-attr=length] b').textContent!=='509'||
      !a.querySelector('[data-attr=mass]').textContent.includes('kg'))fail('atributos');
   if(rect(a).bottom>rect(st.querySelector('.floatbar,.eq-stamp')).top+1)fail('rodapé');
   if(rect(b.querySelector('.eq-effect')).bottom>rect(eq.querySelector('.floatbar,.eq-stamp')).top+1)fail('efeito');
   const cost=b.querySelector('.eq-cost');
   if(!/^\d$/.test(cost.innerText.trim())||!rect(cost.querySelector('svg')).width||
      rect(cost).width>=rect(b.querySelector('.stat')).width)fail('energia');
   for(const entry of st.querySelectorAll('.ea-stat,.ea-float,.ea-rank,.ea-float-row'))
    if(entry.scrollWidth>entry.clientWidth+1)fail(entry.className);
   const marks=st.querySelector('.ea-rank'),meter=st.querySelector('[role="meter"]');
   if(!marks||marks.dataset.rank!=='lendaria_reversa'||!marks.querySelector('svg')||
      marks.textContent!==''||rect(marks).width>width*.1||rect(marks.querySelector('svg')).width<width*.05||
      marks.getAttribute('aria-label')!==(eq.dataset.eq==='55'||eq.querySelector('[data-eq="55"]')?'Reverse legendary':'Lendária reversa'))
    fail('selo');
   for(const card of [st,eq]){
    if(card.querySelector('.ea-holo,.cs-holotag')||/\bHolo\b/.test(card.innerText))fail('selo de acabamento');
    const star=card.querySelector('.ea-rank');
    if(!star||star.outerHTML!==marks?.outerHTML||card.querySelectorAll('.ea-rank').length!==1){fail('estrela ausente ou duplicada');continue}
    const r=rect(star),bar=card.querySelector('.ea-track');
    if(bar){
     const track=rect(bar);
     if(r.left<=track.right||Math.abs(r.top+r.height/2-track.top-track.height/2)>1)fail('estrela na barra');
    }else{
     const num=rect(card.querySelector('.eq-number')),foot=rect(card.querySelector('.eq-stamp'));
     if(r.left<=num.right||r.top<foot.top||r.bottom>foot.bottom)fail('estrela no rodapé');
    }
   }
   if(st.querySelectorAll('[role="meter"]').length!==1||meter.getAttribute('aria-valuenow')!=='0.000127'||
      !rect(meter.querySelector('.ea-track')).width||/0[.,]000127/.test(st.innerText))fail('barra de float');
   count++;
  }
 }
 // A cópia antiga sem float deve mostrar uma única estrela junto à série.
 for(const width of [128,199,390]){
  container.style.width=width+'px';
  ReactDOM.flushSync(()=>root.render(['holographic','holo_full_art'].map(art_style_key=>
   h(WildLensCards.Face,{key:art_style_key,model:'legacy',lang:'pt',c:{...landingGalleryCards[0],art_style_key,
    minted_at:null,rarity_tier:'lendaria',float_score:null,serial_number:12345,max_supply:50000}}))));
  for(const card of container.children){
   const star=card.querySelector('.ea-series-mark .ea-rank'),serial=card.querySelector('.pserial');
   if(!star||!serial||rect(star).left<=rect(serial).right||card.querySelector('[role=meter]')||
      card.querySelectorAll('.ea-rank').length!==1)problems.push([width,'estrela sem float']);
  }
 }
 root.unmount();container.remove();
 return {count,problems:problems.slice(0,12)};
}

async function inspect(nodes){
 const checks=[],errors=[];
 const bounds=n=>n.getBoundingClientRect();
 const whole=n=>{const r=document.createRange();r.selectNodeContents(n);return r.getBoundingClientRect()};
 await document.fonts.ready;
 for(const card of nodes){
  const q=s=>card.querySelector(s);
  const c=EmaeFrenteEQ.get(Number(card.dataset.eq));
  const info=(why,...details)=>errors.push([c.id,why,...details]);
  const frame=bounds(card),width=frame.width;
  const pos=s=>bounds(q(s)),axis=s=>(pos(s).top-frame.top)/width;
  const effect=q('.eq-effect'),skill=q('.eq-skill');
  const end=pos('.eq-stamp'),stats=pos('.eq-stats');
  if(!width||Math.abs(frame.height-width*88/63)>1)info('proporção',width,frame.height);
  if(Math.abs(pos('.eq-photo').height-width*.71)>1||Math.abs(pos('.eq-photo').width-width)>1)info('imagem');
  if(Math.abs(axis('.eq-stats')-.8715)>.003||Math.abs(axis('.eq-rules')-1.0255)>.003)info('posição');
  if(c.kind==='fauna' && card.dataset.frame==='legacy' && card.dataset.edition!=='original'){
   const title=q('.eq-title'),img=q('.eq-photo img');
   const style=getComputedStyle(title),full=card.dataset.style.endsWith('full_art');
   if(style.textAlign!=='center'||!style.fontFamily.includes('EmaeSerif'))info('nome Herbário');
   if(!title.matches('.eq-wide,.eq-long')&&!getComputedStyle(title,'::before').backgroundImage.includes('ramo.svg'))info('ramos');
   if(!getComputedStyle(q('.eq-photo'),'::after').backgroundImage.includes(full?'folhagem.svg':'janela.svg'))info('ornamento');
   if(img&&Math.abs(bounds(img).width-width*(full?1:.926))>1)info('recorte');
   const hasBiome=card.classList.contains('eq-wild')?!!EmaeFaunaEQ[c.id]?.biome:true;
   if(!!q('.eq-biome')!==hasBiome||(hasBiome&&pos('.eq-biome').bottom>pos('.eq-identity').top))info('bioma');
  }else if(card.classList.contains('eq-herbario')||q('.eq-biome'))info('frente indevida');
  if(q('.eq-title').textContent!==c.name||effect.textContent!==c.effect||effect.innerText.trim()==='')info('efeito');
  if((skill?.textContent||'')!==(c.name===c.ability?'':c.ability))info('habilidade');
  if([...card.querySelectorAll('.stat b')].map(x=>x.textContent).join()!==c.points.join())info('fatores');
  if(q('.eq-cost b').textContent!==String(c.energy))info('custo');
  for(const name of ['.eq-title','.eq-byline','.eq-rules','.eq-effect','.eq-stamp']){
   const node=q(name),box=bounds(node),text=whole(node);
   if(!box.height||text.left<frame.left-.8||text.right>frame.right+.8||text.bottom>frame.bottom+1||
    node.scrollWidth>node.clientWidth+1)info(name,'limites',node.scrollWidth-node.clientWidth);
  }
  for(const group of ['.eq-stamp','.eq-stats','.eq-byline']){
   const children=[...q(group).children].map(whole).sort((a,b)=>a.left-b.left);
   if(children.some((n,i)=>i&&n.left<children[i-1].right-.55))info(group,'colisão');
  }
  const body=whole(effect),line=whole(q('.eq-byline'));
  if(body.bottom>end.top+.5||bounds(effect).bottom>end.top+.5)info('rodapé',Math.round((body.bottom-end.top)*10)/10);
  if(line.bottom>stats.top+.6||whole(q('.eq-title')).bottom>line.top+1)info('subtítulo');
  if(pos('.eq-rules').top<stats.bottom-.5)info('faixa');
  if(getComputedStyle(effect).overflow==='hidden'||getComputedStyle(effect).textOverflow==='ellipsis')info('corte');
  checks.push(c.id);
 }
 return {checks,errors};
}
module.exports=async function auditFaces(browser){
 const out=process.env.WL_ARTIFACTS;
 const page=await browser.newPage({viewport:{width:1366,height:860},hasTouch:true,reducedMotion:'reduce'});
 const writes=[],errors=[],failures=[];
 let total=0;
 page.setDefaultTimeout(9000);
 try{
  page.on('pageerror',e=>errors.push(e.message));
  await routeApp(page,writes);
  // Espelha o cabeçalho de fontes do site também no iframe de origem opaca.
  await page.route('**/*.woff',route=>route.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'font/woff',
   path:path.join(__dirname,'..',new URL(route.request().url()).pathname)}));
  // Em rede lenta o cabeçalho pode chegar antes de mesa.js.
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  await page.route('**/equilibrio/mesa.js*',async route=>{
   await gate;
   await route.fallback();
  });
  await page.goto(origin+'/?modo=equilibrio',{waitUntil:'domcontentloaded'});
  await page.locator('.wl-welcome-dialog').waitFor();await page.keyboard.press('Escape');
  const board=page.frameLocator('.ea-equilibrio iframe');
  const pick=s=>board.locator(s);
  try{
   await pick('#setup').waitFor();
   assert.ok(await pick('#setup').isDisabled(),'Não perder o primeiro toque enquanto a mesa carrega');
  }finally{release()}
  await pick('html[data-ready="true"]').waitFor({state:'attached'});
  assert.ok(await pick('#setup').isEnabled());
  await pick('#setup').click();
  await pick('#area').selectOption('flores');
  const group=pick('#pool .eq-print');
  const actual=await pick('#pool').evaluate(()=>{
   const cards=[...document.querySelectorAll('#pool .eq-print')];
   return cards.every(el=>{
    const id=Number(el.dataset.eq),metadata=EmaeFaunaEQ[id],photo=el.querySelector('img');
    if(!metadata)return photo.getAttribute('src')==='pixel/'+id+'.webp';
    if(!metadata.credit)return !photo;
    return photo.getAttribute('src')==='fauna/'+id+'.webp'&&el.querySelector('.eq-credit').innerText.includes(metadata.credit);
   });
  });
  assert.ok(actual);
  assert.equal(await group.count(),87);
  await group.evaluateAll(async all=>{
   await Promise.all(all.map(el=>el.querySelector('img')).filter(Boolean).map(img=>{img.loading='eager';return img.decode()}));
   await document.fonts.ready;
  });
  const check=async (list,kind,w)=>{
   const result=await list.evaluateAll(inspect);
   assert.equal(new Set(result.checks).size,87);
   total+=result.checks.length;
   if(result.errors.length)failures.push([kind,w,result.errors.length,result.errors.slice(0,8)]);
  };
  if(out)fs.mkdirSync(out,{recursive:true});
  for(const width of [1366,850,600,412,390,360,320]){
   await page.setViewportSize({width,height:850});
   await check(group,'mesa',width);
   assert.ok(await pick('#picker').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(out&&[1366,390,320].includes(width)){
    await pick('#pool').evaluate(el=>el.parentElement.scrollTop=el.offsetTop-82);
    await page.screenshot({path:path.join(out,'mesa-'+width+'.png')});
   }
  }
  await pick('#cancel').click();
  await page.evaluate(()=>{
   const host=document.createElement('div');
   host.id='review-eq';
   host.style.cssText='position:absolute;left:0;top:0;z-index:100000;background:#efece2';
   document.querySelector('#root .wl-book').append(host);
   const root=ReactDOM.createRoot(host),h=React.createElement;
   window.populate=(model,art_style_key,lang,minted_at='2026-12-21T19:04:00Z')=>{
    ReactDOM.flushSync(()=>root.render(EmaeDadosEQ.cards.map(c=>c.kind==='fauna'?
     h(WildLensCards.Face,{model,lang,key:c.id,notebookView:{equilibrio:true,lang},
      c:{...landingGalleryCards[0],minted_at,image_url:c.id===55?'equilibrio/fauna/55.webp':null,art_style_key,serial_number:12345,max_supply:50000,
       photographer:'Felipe Peters',primary_biome:'Mata Atlântica',family:'Thraupidae',
       common_name:c.name,scientific_name:c.latin}}):h(EmaeAcervo.Support,{id:c.id,key:c.id,en:lang==='en',copy:12}))));
   };
  });
  const host=page.locator('#review-eq'),list=host.locator('.eq-print');
  for(const model of ['legacy','atlas','kraft','jade','film','water','sun']){
   for(const type of ['common_frame','holographic','full_art','holo_full_art']){
    await page.evaluate(([m,t])=>populate(m,t,t==='full_art'?'en':'pt'),[model,type]);
    assert.ok(await host.evaluate((el,[model,type])=>{
     const animals=[...el.querySelectorAll('.eq-print[data-kind=fauna]')];
     const hasFoil=['holographic','holo_full_art'].includes(type);
     const hasTrim=!['legacy','atlas'].includes(model);
     return animals.length===57&&animals.every(card=>
      card.dataset.frame===model&&card.dataset.style===type&&
      !!card.querySelector('.cs-foil')===hasFoil&&
      !!card.querySelector('.cs-engrave')===hasTrim&&!!card.querySelector('.eq-emblem')===hasTrim&&
      !!card.querySelector('.eq-bleed')===(card.dataset.eq==='55'&&type.endsWith('full_art')));
    },[model,type]),model+' '+type);
    for(const width of [128,143,178,248,300,390,520]){
     await host.evaluate((el,w)=>el.style.width=w+'px',width);
     await check(list,model+' '+type,width);
    }
   }
  }
  // Cartas anteriores ao corte usam os elementos autênticos do Legado.
  for(const type of ['common_frame','holographic','full_art','holo_full_art']){
   await page.evaluate(t=>populate('legacy',t,'pt','2026-12-21T16:03:59-03:00'),type);
   const classic=host.locator('.tcard[data-frame=legacy]:has(.eq-classic)');
   assert.equal(await classic.count(),57);
   for(const width of [128,143,178,248,300,390,520]){
    await host.evaluate((el,w)=>el.style.width=w+'px',width);
    const faults=await classic.evaluateAll(async(cards,type)=>{
     const rect=el=>el.getBoundingClientRect(),errors=[];
     await document.fonts.ready;
     for(const card of cards){
      const q=s=>card.querySelector(s),c=EmaeFrenteEQ.get(Number(q('.eq-classic').dataset.eq));
      const fail=message=>errors.push([c.id,message]);
      if(!!q('.holo')!==type.includes('holo')||!!q('.fa-scrim')!==type.includes('full_art'))fail('acabamento');
      const meter=q('.floatbar'),foot=q('.pfoot,.fa-foot'),effect=q('.eq-effect');
      if(q('.ea-rank')?.textContent!==''||!q('.ea-float-row .ea-rank[data-rank=rara][aria-label="Rara"] svg')||
         !q('.pserial')||!foot.textContent.includes('Felipe Peters'))fail('identidade');
      if(q('.ea-holo')||/\bHolo\b/.test(card.innerText))fail('selo de acabamento');
      if(!q('.fa-scrim')&&rect(card).bottom-rect(q('.plate')).bottom>rect(card).width*.09)fail('faixa inferior');
      if(!effect.innerText||effect.textContent!==c.effect||q('.eq-cost b').textContent!==String(c.energy)||
        [...card.querySelectorAll('.stat b')].map(n=>n.textContent).join()!==c.points.join())fail('conteúdo');
      if(rect(effect).bottom>rect(meter).top+1||rect(meter).bottom>rect(foot).top+1||
         rect(foot).bottom>rect(card).bottom+1||rect(q('.artwin,.fa-img')).height<rect(card).width*.38)fail('limites');
      for(const el of card.querySelectorAll('.eq-factor,.eq-effect,.eq-skill,.prow,.pfoot,.fa-foot'))
       if(el.scrollWidth>el.clientWidth+1)fail(el.className);
     }
     return errors;
    },type);
    total+=57;
    if(faults.length)failures.push(['Legado original '+type,width,faults.length,faults.slice(0,8)]);
   }
  }
  const twins=await host.evaluate(compareModes);
  assert.equal(twins.count,480);
  assert.deepEqual(twins.problems,[]);
  console.log('Comparações entre modalidades',twins.count);
  console.log('Frentes conferidas',total,'grupos com falha',failures.length,JSON.stringify(failures.slice(0,8)));
  assert.deepEqual(failures.slice(0,1),[]);
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 }finally{await page.close()}
};
if(require.main===module)(async()=>{
 const browser=await chromium.launch();
 try{await module.exports(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
