// Mesmo index.html de Hoje, edição publicada e permissões simuladas.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');

function bulletin(){
 const client=window.supabase.createClient(),from=client.from;
 const picture=key=>location.origin+'/brand/naturalismo/'+key+'.webp';
 const news=window.bulletin={reads:[],error:false,slow:localStorage.getItem('news-slow')==='yes',posts:[
  {title:'Novos caminhos em Trilhas',category:'Novidades',pinned:true,image_url:picture('jaguarundi'),image_credit:'Felipe Peters',
   summary:'Escolha um ambiente e prepare a câmera.',body:'Uma sombra se move entre as folhas. Você espera ou tenta a foto agora?\n\nEm Trilhas, cada saída começa pela escolha do caminho.',
   cta_tab:'trilhas',cta_label:'Jogar Trilhas'},
  {title:'O beija-flor e a flor',category:'Conservação',image_url:picture('rabo-branco'),image_credit:'Alan da Costa',
   summary:'Observe os detalhes da fotografia.',body:'Observe os detalhes da fotografia.',cta_tab:'loja',cta_label:'Cosméticos'},
  {title:'Histórias do Pampa',category:'Projeto parceiro',image_url:picture('zorrilho'),image_credit:'Felipe Peters',
   body:'Uma noite no campo.',link_url:'https://example.org/relatos'},
  {title:'Um diário de campo',category:'Novidades',body:'Um diário sem imagem.',cta_tab:'admin',cta_label:'Admin'},
  {title:'Um retrato no álbum',category:'Animais',image_url:picture('foto-ausente'),summary:'Visite o álbum para rever as espécies.',cta_tab:'albuns'},
  {title:'Caderno de Campo',category:'Novidades',cta_tab:'caderno',link_url:'http://example.org/',body:'A partida no Pantanal.'},
  {title:'Resumo da semana',category:'Novidades',body:'Texto de exemplo.'}
 ].map((p,i)=>({id:i+1,is_published:true,published_at:'2026-12-'+(19-i)+'T16:00:00Z',...p}))};
 client.from=table=>{
  if(table!=='news_posts')return from(table);
  const log=[];news.reads.push(log);
  const query={then:async(resolve,reject)=>{
   if(news.slow)await new Promise(done=>news.release=done);
   if(news.error==='throw')return reject(Error('offline'));
   return resolve(news.error?{error:{message:'offline'}}:{data:news.posts.filter(x=>x.is_published===true)});
  }};
  for(const method of ['select','eq','order'])query[method]=(...args)=>{log.push([method,...args]);return query};
  return query;
 };
}

(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:840},hasTouch:true,reducedMotion:'reduce'});
  const writes=[],errors=[],out=process.env.WL_ARTIFACTS;
  page.setDefaultTimeout(7000);
  page.on('pageerror',err=>errors.push(err.message));
  await routeApp(page,writes,bulletin);
  const q=s=>page.locator(s),feed=q('details.today-news'),toggle=feed.locator('summary');
  const articles=feed.locator('.ea-news-story'),more=feed.locator('.ea-news-pages button');
  const reader=q('.ea-news-reader[open]'),cover=q('.wl-highlights'),next=cover.locator('.wl-rotate').last();
  const key=k=>page.keyboard.press(k);
  const focused=async el=>assert.ok(await el.evaluate(e=>e===document.activeElement));
  const shot=async name=>{
   if(!out)return;
   await page.waitForTimeout(120);
   await page.screenshot({path:path.join(out,name+'.png')});
  };
  const fit=async width=>{
   await page.setViewportSize({width,height:840});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page '+width);
   assert.equal(await q('.atlas-strip button:visible').count(),width<=850?5:0);
   for(const box of [feed,reader,reader.locator('article')]){
    if(await box.isVisible())assert.ok(await box.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'overflow '+box+' '+width);
   }
  };
  const close=async el=>{
   await key('Escape');await reader.waitFor({state:'detached'});await focused(el);
  };
  const home=async()=>{
   await q('.atlas-list').getByRole('button',{name:'Hoje',exact:true}).click();
   await toggle.waitFor();
   await toggle.click();
  };
  const leave=async()=>{
   if(!await q('#atlas-colecao').isVisible())await q('.atlas-list [data-group=colecao]').click();
   await q('#atlas-colecao').getByText('Coleção',{exact:true}).click();
   await q('main[data-view=colecao]').waitFor();
   assert.equal(await q('.today-news,.ea-news-reader,.wl-highlights').count(),0);
  };
  await page.goto(origin);
  await q('.wl-welcome-dialog').waitFor();await key('Escape');
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await feed.evaluate(e=>e.open),false);
  await next.click();
  const headline=cover.locator('.wl-read');
  for(const width of [320,390,701,768,850,851,1024,1366]){
   await fit(width);
   await cover.locator('.wl-plate img').evaluate(img=>img.decode());
   assert.ok(await cover.evaluate(el=>{
    const box=s=>el.querySelector(s).getBoundingClientRect();
    const img=el.querySelector('.wl-plate img'),photo=img.getBoundingClientRect();
    const title=box('.wl-title'),controls=box('.wl-slide-controls'),bounds=el.getBoundingClientRect();
    const visible=getComputedStyle(img).maskImage!=='none'&&Math.abs(bounds.right-photo.right)<2;
    const base=controls.bottom<=photo.bottom+1&&(innerWidth<=850?
      Math.abs(controls.top-bounds.top-10)<2&&Math.abs(bounds.right-controls.right-10)<2:
      controls.top>photo.top+photo.height*.65);
    return visible&&base&&(bounds.width<=650?title.top>=photo.bottom:title.right<=photo.left+photo.width*.12);
   }),'título fora da foto e controles na posição da capa '+width);
   if([320,851,1366].includes(width))await shot('highlight-'+width);
  }
  await headline.focus();await key('Enter');await reader.waitFor();
  assert.equal(await reader.locator('figcaption').innerText(),'Felipe Peters');
  const first=await reader.innerText();
  assert.match(first,/Jogar Trilhas/);
  await close(headline);
  for(let i=0;i<4;i++)await next.click();
  assert.equal(await headline.innerText(),'O beija-flor e a flor');
  await cover.locator('.wl-feature-action').click();await reader.waitFor();
  assert.equal(await reader.locator('footer').count(),0);
  await page.mouse.click(2,2);await reader.waitFor({state:'detached'});
  await toggle.focus();await key('Enter');await key('Tab');
  await focused(articles.first());
  assert.equal(await articles.count(),3);
  assert.equal(await articles.first().locator('[aria-label="Fixada"]').count(),1);
  await key('Enter');await reader.waitFor();
  assert.equal(await reader.innerText(),first);
  await focused(reader.locator('.ea-news-bar button'));
  await close(articles.first());
  await key('Tab');await key('Space');await reader.waitFor();
  assert.equal(await reader.locator('footer').count(),0);
  assert.equal(await reader.locator('p').count(),1);
  await close(articles.nth(1));
  await articles.nth(2).tap();
  const link=reader.locator('a');await link.waitFor();
  assert.deepEqual(await link.evaluate(e=>[e.href,e.target,e.rel]),['https://example.org/relatos','_blank','noopener noreferrer']);
  await reader.locator('button').tap();
  await q('.wl-fold').click();await fit(1024);await q('.wl-fold').click();
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const width of [1366,1024,850,851,768,390,360,320]){
    await fit(width);
    await feed.evaluate(el=>el.scrollIntoView({block:'start'}));
    if([1366,851,390,320].includes(width))await shot(theme+'-list-'+width);
    const rects=await articles.evaluateAll(els=>els.map(e=>e.getBoundingClientRect().y));
    if(width===1366)assert.equal(new Set(rects).size,1);
    if(width<=390)assert.equal(new Set(rects).size,3);
    const y=await page.evaluate(()=>scrollY);
    await articles.first().tap();await reader.waitFor();
    await fit(width);
    if([1366,390,320].includes(width))await shot(theme+'-read-'+width);
    await reader.locator('.ea-news-bar button').tap();
    assert.ok(Math.abs(await page.evaluate(()=>scrollY)-y)<2,'scroll '+width);
   }
  }
  await more.click();await focused(articles.nth(3));
  await key('Enter');await reader.waitFor();
  assert.equal(await reader.locator('footer,figure').count(),0);
  await close(articles.nth(3));
  await articles.nth(5).tap();await reader.waitFor();
  assert.equal(await reader.locator('a').count(),0);
  await key('Escape');
  await more.click();await focused(articles.nth(6));assert.equal(await articles.count(),7);
  await more.click();await focused(articles.first());assert.equal(await articles.count(),3);
  await fit(1366);
  await q('.atlas-list [data-group=mais]').click();
  await q('.atlas-list .wl-prefs').getByText('EN',{exact:true}).click();
  await feed.getByText('Show more',{exact:true}).click();
  await articles.nth(4).click();
  await reader.getByText('Close',{exact:true}).waitFor();
  await reader.locator('img').waitFor({state:'detached'});
  assert.equal(await reader.locator('figure').count(),0);
  assert.deepEqual(await page.evaluate(()=>bulletin.reads),[[['select','*'],['eq','is_published',true],
    ['order','pinned',{ascending:false}],['order','published_at',{ascending:false}]]]);
  await reader.getByText('Open',{exact:true}).click();
  await q('main[data-view=albuns]').waitFor();
  assert.equal(await reader.count(),0);
  await page.evaluate(()=>{localStorage.setItem('test-shop','yes');localStorage.setItem('news-slow','yes')});
  await page.reload();await toggle.waitFor();
  if(await q('.wl-welcome-dialog').isVisible())await key('Escape');
  await toggle.click();await feed.getByText('Carregando notícias…').waitFor();
  await page.waitForFunction(()=>!!bulletin.release);
  await page.evaluate(()=>{bulletin.release();delete bulletin.release});
  await articles.nth(1).click();
  await reader.getByText('Cosméticos',{exact:true}).waitFor();
  await key('Escape');
  await leave();
  await page.evaluate(()=>{bulletin.slow=true;bulletin.error=true});
  await home();await articles.first().waitFor();
  await page.waitForFunction(()=>!!bulletin.release);
  await page.evaluate(()=>bulletin.release());
  await feed.getByText('Sem novidades por enquanto.').waitFor();
  await leave();
  await page.evaluate(()=>{
   bulletin.error=false;bulletin.slow=false;
   bulletin.posts=[{...bulletin.posts[1],is_published:false},{...bulletin.posts[0],
    title:'Caminho'.repeat(40),published_at:'invalid',summary:null,image_url:'http://example.org/no.jpg',
    body:'<i>Relato de campo</i>\n\n'+'registro'.repeat(700)}];
  });
  await home();await articles.first().waitFor();
  assert.equal(await articles.count(),1);
  assert.equal(await articles.locator('time,img').count(),0);
  await fit(1366);await fit(320);await articles.first().tap();
  await reader.waitFor();await fit(320);
  assert.equal(await reader.locator('i').count(),0);
  await key('Tab');await focused(reader.locator('article'));await key('End');
  await page.waitForFunction(()=>document.querySelector('.ea-news-reader article').scrollTop>0);
  await close(articles.first());
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS Novidades • destaques, leitura, permissões, teclado, toque e retorno em Hoje');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
