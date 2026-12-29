const openTools=require('./ra01-organizar.cjs');
// Exercita o HTML publicado com uma sessão fictícia. Todas as rotas são locais.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),origin='https://wildlens.test';
const out=process.env.WL_ARTIFACTS;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function service(){
 const session={user:{id:'fixture'}},calls=window.calls=[];
 const fixture=window.fixture={empty:false,active:false,lang:'pt',name:localStorage.getItem('test-name')||'Naturalista',credits:'Fotógrafo - Felipe Peters'};
 let emit,claimed=false,checked=false;
 const client={
  auth:{getSession:async()=>({data:{session}}),getUser:async()=>({data:{user:session.user}}),
   onAuthStateChange(fn){emit=fn;return {data:{subscription:{unsubscribe(){}}}}},
   async signOut(){emit('SIGNED_OUT',null);return {}}},
  from(table){
   let single=false;
   const q={then(resolve,fail){
    const photos=landingGalleryCards.map((c,i)=>({...c,card_id:'c'+i,species_id:'s'+i,serial_number:24,max_supply:500,
      image_url:'brand/naturalismo/zorrilho.webp',photographer:fixture.credits,frame_key:"atlas",
      common_name:'Zorrilho',scientific_name:'Conepatus chinga',family:'Mephitidae',primary_biome:'Pampa',
      attributes:{mass:{...c.attributes.mass,value:2},length:{...c.attributes.length,value:60},lifespan:{...c.attributes.lifespan,value:7}}}));
    const values={profiles:{username:fixture.name,lang:fixture.lang,avatar:null,soft_currency:145,education_points:18,nda_accepted_at:'ok',nda_version:'2026-12-02'},
     news_posts:[{id:1,is_published:true,title:'Novidades das trilhas',category:'Novidades',body:'Notícia de teste'}],
     v_card_full:fixture.empty?[]:[photos[0],photos[1],{...photos[2],species_id:'s1',frame_key:null}],v_species_catalog:photos,ranked_teams:{rating:1200}};
    return Promise.resolve({data:values[table]??(single?null:[]),error:null}).then(resolve,fail);
   }};
   for(const method of ['select','eq','neq','gt','gte','lt','lte','in','is','not','or','filter','limit','order','range','ilike','like'])q[method]=()=>q;
   q.single=q.maybeSingle=()=>{single=true;return q};
   return q;
  },
  async rpc(name,args={}){
   calls.push([name,args]);
   const values={app_card_planner:{revision:0,content:{decks:[],wishes:[]}},app_legal_status_v2:{accepted:true},app_my_access:{show_purchases:localStorage.getItem('test-shop')==='yes',show_ranked:false},app_is_admin:false,
    app_account_status:{level:3,xp_into:15,xp_need:60},app_achievements_to_claim:0,
    app_my_summary:[{total_cards:fixture.empty?0:12,distinct_species:fixture.empty?0:8,total_species:55}],
    app_next_free_pack:new Date(Date.now()-1000).toISOString(),app_free_pack_today:false,
    app_quiz_status:[{plays:0,max_plays:3}],app_match_status:[{rewarded_today:1,max_rewarded:8}],app_quiz_coins_today:10,
    app_field_calendar:{status:{can_checkin:!checked,streak:checked?3:2,next_reward:5},today:'2026-12-22',
     month:'2026-12-01',min:'2026-06-01',max:'2027-12-01',clock:'2026-12-22T17:10:00-03:00',reset:'2026-12-23T00:00:00-03:00',
     days:checked?{'2026-12-22':{checkin:1}}:{},events:[],missions:{}},
    app_checkin_status:[{can_checkin:!checked,streak:2,next_reward:5}],
    app_missions_status:[{mission_key:'quiz',progress:1,target:1,reward:5,claimed},{mission_key:'all',progress:1,target:3,claimed:false,reward:10}],
    app_encyclopedia_photos:[{species_id:'s0',photo_id:1,url:'brand/naturalismo/zorrilho.webp',credit:'Felipe Peters'}],
    app_timed_expedition:{routes:[{id:'river',biome:'Pantanal'}],active:fixture.active?{id:'old',trail:'river',ready:new Date(Date.now()-1000).toISOString(),chance:40}:null,
     used:1,finished:1,owned:[],now:new Date().toISOString(),reset:new Date(Date.now()+60000).toISOString(),last:fixture.last}
};
   if(name==='app_timed_expedition'&&args.p_action==='reveal'){
    fixture.active=false;
    fixture.last={card:true,species:'Ariranha'};
    return {data:{...values.app_timed_expedition,active:null,last:fixture.last}};
   }
   if(name==='app_expedition_history'){
    if(fixture.failDiary)return {error:true};
    const items=Array.from({length:fixture.history??9},(_,i)=>({
     day:'2026-12-'+String(19-i%19).padStart(2,'0'),source:'timed',gear:'tripod',strategy:'wait',
     trail:['forest','river','grassland'][i%3],biome:['Pantanal','Pantanal','Pampa'][i%3],
     registered:i%3!==1,species:['Gato-maracajá','HIDDEN','Graxaim-do-campo'][i%3]}));
    const filtered=items.filter(r=>(!args.p_trail||args.p_trail===r.trail)&&(!args.p_outcome||r.registered===(args.p_outcome==='registered')));
    return {data:{total:filtered.length,stats:{outings:items.length,registered:items.filter(r=>r.registered).length,biomes:items.length?2:0},items:filtered.slice(args.p_offset,args.p_offset+args.p_limit)}};
   }
   if(name==='app_checkin_receipt'){checked=true;return {data:[{reward:5,reward_petals:10,streak:3}]}}
   if(name==='app_claim_mission_receipt'){claimed=true;return {data:{reward:5,reward_petals:0}}}
   if(name==='app_set_lang')fixture.lang=args.p_lang;
   return {data:values[name]??null,error:null};
  }
 };
 window.supabase={createClient:()=>client};
}
async function routeApp(page,writes,extend,markup=html){
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url()),p=url.pathname;
   if(req.method()!=='GET'){writes.push(req.method());return route.abort()}
   if(url.origin!==origin)return route.abort();
   if(p==='/'){
    const stub='<script>('+service.toString()+')();'+(extend?'('+extend.toString()+')();':'')+'</script>';
    return route.fulfill({contentType:'text/html',body:markup.replace(/<script[^>]+data-dependency="supabase"[^>]*><\/script>/,()=>stub)});
   }
   if(!/^\/[\w./-]+$/.test(p)||p.includes('..'))return route.abort();
   const file=path.join(root,p);
   return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
  });
}
// A troca de idioma usa o mesmo percurso em qualquer largura.
async function switchLanguage(page,choice){
 const view=await page.locator('main[data-view]').getAttribute('data-view');
 await page.locator('.ea-tabs [data-group=mais]').click();
 const button=page.locator('.ea-hub .wl-prefs').getByText(choice,{exact:true});
 await button.click();
 assert.equal(await button.getAttribute('aria-pressed'),'true');
 if(view!=='menu-mais'){
   await page.locator('button.ea-return').click();
   await page.locator('main[data-view="'+view+'"]').waitFor();
 }
}
module.exports={origin,routeApp,switchLanguage};
async function test(){
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors=[],writes=[];
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  await routeApp(page,writes,function balances(){
   const client=window.supabase.createClient(),rpc=client.rpc;
   let petals=500;
   client.rpc=async(name,args={})=>{
    if(name==='app_field_rewards'&&['today','view'].includes(args.p_action))
      return {data:{currency:'petals',balance:petals,wear:{},owned:{},progress:{},prices:{}}};
    const result=await rpc(name,args);
    if(name==='app_checkin_receipt'&&result.data?.[0]?.reward)petals+=10;
    return result;
   };
  });
  const q=s=>page.locator(s);
  const button=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{if(out)await page.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'})};
  await page.goto(origin);
  await q('.wl-welcome-dialog').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  const logo=async selector=>{
   const mark=q(selector);
   assert.equal(await mark.textContent(),"Ema'ẽ");
   const image=mark.locator('svg image');
   assert.equal(await image.getAttribute('href'),seed);
   assert.ok(await image.evaluate(node=>node.getBoundingClientRect().width>0));
  };
  const seed='emae/semente.svg';
  assert.ok(fs.readFileSync(path.join(root,'emae/acesso.js'),'utf8').includes("src:'"+seed+"'"));
  assert.ok(fs.readFileSync(path.join(root,'emae/entrada.js'),'utf8').includes('src="'+seed+'"'));
  assert.equal(await page.evaluate(async src=>{
   const img=new Image(); img.src=src; await img.decode();
   return img.naturalWidth>0 && img.naturalHeight>0;
  },seed),true);
  await logo('.ea-welcome-word');
  await shot('welcome');
  await page.keyboard.press('Escape');
  await q('.wl-welcome-dialog').waitFor({state:'hidden'});
  await q('.today-activity').first().waitFor();
  assert.equal(await q('.ea-hello').innerText(),'Olá, Naturalista');
  assert.equal(await q('.ea-total,.atlas-list').count(),0);
  await q('.fc-trigger').waitFor();
  assert.equal(await q('.wl-entries,.ea-quick,.today-collection-panel,.today-checkin-panel,.discovery-diary-hub,.gg-entry,.fr-entry').count(),0);
  assert.doesNotMatch(await q('main[data-view=hoje]').innerText(),/álbum|diário de campo|sua coleção|check-in diário/i);
  assert.equal(await page.getByText('Pacote grátis',{exact:true}).count(),1);
  assert.equal(await q('.wl-colophon,.wild-footer,.ea-contact').count(),0);
  const fit=async width=>{
   await page.setViewportSize({width,height:width<700?844:850});
   const mark='.ea-nav-head .wl-signature';
   await q(mark).waitFor();
   await logo(mark);
   await page.waitForFunction(()=>document.querySelector('.wl-book').dataset.handheld===String(innerWidth<=850));
   const boxes=await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const a=rect('.ea-hello'),b=rect('.ea-player'),c=rect('.nh-recent'),d=rect('.today-activities-panel');
    return [document.documentElement.scrollWidth<=innerWidth+1,a.right<=innerWidth && (a.left>=b.right || a.top>=b.bottom),innerWidth>850?c.right<=d.left&&c.top<d.bottom&&d.top<c.bottom:d.top>=c.bottom-1,c.width>60,d.right<=innerWidth+1];
   });
   assert.deepEqual(boxes,[true,true,true,true,true],'largura '+width);
   assert.equal(await q('.atlas-strip button:visible').count(),5);
   assert.equal(await q('.ea-nav-head .wl-signature + .ea-player:visible').count(),1);
   assert.deepEqual(await q('.ea-player .ea-funds b').allTextContents(),['145','18','500']);
   assert.match(await q('.ea-player').getAttribute('aria-label'),/Pétalas 500/);
   assert.ok(await q('.ea-player').evaluate(el=>{
     const bounds=el.closest('nav').getBoundingClientRect();
     const rows=[...el.querySelectorAll('.ea-funds')].map(r=>r.getBoundingClientRect());
     return rows.length===3&&rows.every((r,i)=>r.top>=bounds.top&&r.bottom<=bounds.bottom&&(!i||rows[i-1].bottom<=r.top));
   }));
   assert.deepEqual(await q('.ea-player progress').evaluate(el=>[el.value,el.max]),[15,60]);
   assert.ok(await q('.ea-player').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  };
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.nh-envelope img,.nh-cards img')].map(i=>i.decode())));
  await fit(1366);
  await shot('desktop');
  assert.equal(await q('.ea-tabs [aria-current=page]').count(),1);
  assert.equal(await q('.ea-nav-head .wl-signature svg').isVisible(),true);
  assert.equal(await q('.wl-highlights,.wl-slide-controls').count(),0);
  assert.equal(await q('.nh-card').count(),3);
  await q('.nh-card').first().click();await q('.modal .ea-author').waitFor();
  assert.equal(await q('.modal .ea-author').innerText(),'Felipe Peters');
  await q('.modal').getByRole('button',{name:'Fechar',exact:true}).click();
  await q('.nh-goal .nh-invite').click();
  await q('.nh-note textarea').waitFor();
  assert.match(await q('.nh-note textarea').inputValue(),/wildlens\.com\.br/);
  await q('.nh-note').getByText('Duelo de quiz',{exact:true}).click();
  assert.match(await q('.nh-note textarea').inputValue(),/cinco perguntas/);
  await page.keyboard.press('Escape');await q('.nh-note').waitFor({state:'detached'});
  await q('.nh-envelope img').first().evaluate(img=>img.decode());
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const width of [1366,1024,851,768,390,360,320]){
    await fit(width);
    if(width===390)await shot(theme==='light'?'mobile':'dark');
   }
  }
  const journey=async()=>{await q('.ea-tabs [data-group=mais]').click();await q('.ea-hub [data-to=jornada]').click();};
  await journey();
  assert.equal(await q('.wl-record .cs-author').innerText(),'Felipe Peters');
  await logo('.wl-record .cs-wl-lock');
  assert.ok(await q('.wl-entry-link').evaluate(e=>parseFloat(getComputedStyle(e).paddingRight)>=12));
  await q('.wl-record .wl-entry-link').click();
  await q('.modal .ea-author').waitFor();
  assert.equal(await q('.modal .ea-author').innerText(),'Felipe Peters');
  assert.equal(await q('.modal .cs-author').innerText(),'Felipe Peters');
  assert.match(await q('.modal .ea-author a').getAttribute('href'),/instagram.com\/peters.felipe/);
  await q('.modal').getByRole('button',{name:'Ver o verso'}).click();
  await logo('.modal .ea-back-word');
  await q('.modal').getByRole('button',{name:'Fechar',exact:true}).click();
  await q('.modal').waitFor({state:'hidden'});
  const count=name=>page.evaluate(name=>calls.filter(([key])=>key===name).length,name);
  assert.equal(await count('app_checkin_receipt'),0);
  assert.equal(await count('app_claim_mission_receipt'),0);
  await q('.ea-tabs [data-group=hoje]').click();
  await q('.fc-trigger').click();
  await q('.fc-entry .fc-pill').click();
  await q('[aria-current=date][data-check]').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>calls.some(([key])=>key==='app_checkin_receipt'));
  await q('.today-activity').getByRole('button',{name:'Resgatar'}).click();
  await page.waitForFunction(()=>calls.some(([key])=>key==='app_claim_mission_receipt'));
  assert.equal(await count('app_checkin_receipt'),1);
  await page.waitForFunction(()=>document.querySelector('.ea-player [data-unit=petals] b')?.textContent==='510');
  assert.equal(await count('app_claim_mission_receipt'),1);
  const receipt=q('.today-activity .ea-receipt');
  await receipt.waitFor();
  assert.deepEqual(await receipt.locator('span').allTextContents(),['+5 moedas','0 Pétalas']);
  await page.evaluate(()=>{
   fixture.empty=true;
   fixture.active=true;
   window.dispatchEvent(new Event('wl-packs-updated'));
  });
  await journey();
  await page.getByText('Primeiros registros',{exact:true}).waitFor();
  await q('.ea-tabs [data-group=hoje]').click();
  await button('Retomar expedição').waitFor();
  assert.equal(await q('.ea-copy').count(),0);
  await page.evaluate(()=>window.scrollTo(0,0));
  await shot('empty');
  await button('Retomar expedição').click();
  await button('Revelar registro').click();
  await q('.ea-outing-end').waitFor();
  assert.equal(await page.evaluate(()=>calls.filter(([k,a])=>k==='app_timed_expedition'&&a.p_action==='reveal').length),1);
  assert.equal(await q('.expedition-plan').count(),0);
  assert.equal(await count('app_expedition_history'),0);
  await q('.atlas-strip [data-group=hoje]').click();
  await page.evaluate(()=>{
   fixture.empty=false;
   fixture.active=false;
   fixture.credits='Photographer: © Joares May';
   window.dispatchEvent(new Event('focus'));
  });
  await journey();
  await q('.ea-copy .cs-author').waitFor();
  assert.equal(await q('.ea-copy .cs-author').innerText(),'Joares May');
  await page.evaluate(()=>localStorage.setItem('test-name','Arara-azul-de-lear-do-sertão-brasileiro'));
  await page.evaluate(()=>localStorage.setItem('wl_species_goal_fixture','biome:Pantanal'));
  assert.equal(await page.evaluate(()=>calls.filter(([k,a])=>k==='app_timed_expedition'&&['preview','start','start_v2'].includes(a.p_action)).length),0);
  await page.reload();
  await q('.today-activity').first().waitFor();
  assert.equal(await q('.wl-welcome-dialog').count(),0);
  await fit(320);
  await fit(851);
  await q('.ea-tabs [data-group=jogar]').click();await q('.ea-hub [data-to=trilhas]').click();
  await q('main[data-view=trilhas] .trails-start').waitFor();
  assert.equal(await q('.ea-today').count(),0);
  await q('.ea-tabs').getByRole('button',{name:'Início',exact:true}).click();
  await q('.ea-today').waitFor();
  // Inspect the live app tree, including the cascade used on the signed-in site.
  const area=async (selector,name)=>{if(out)await q(selector).screenshot({path:path.join(out,name+'.png'),animations:'disabled'})};
  const diary=q('.discovery-diary-hub');
  const checkWidth=async (width,selector)=>{
   await page.setViewportSize({width,height:844});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   const bad=await q(selector).evaluate(el=>[el,...el.querySelectorAll('button,summary,input,select,h1,h3')].filter(n=>n.offsetWidth&&
    (n.getBoundingClientRect().left< -1||n.getBoundingClientRect().right>innerWidth+1||n.scrollWidth>n.clientWidth+2)).map(n=>n.className+' '+n.tagName+' '+n.innerText?.slice(0,25)));
   assert.deepEqual(bad,[],selector+' at '+width+' '+bad);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'viewport '+width);
  };
  const widths=[1366,1024,851,850,768,390,360,320];
  const toggle=q('.diary-toggle');
  assert.equal(await count('app_expedition_history'),0);
  await q('.ea-tabs [data-group=mais]').click();
  await q('.ea-hub [data-to=especies]').press('Enter');
  await q('main[data-view=diario]').waitFor();
  await q('.ea-entry').first().waitFor();
  assert.deepEqual(await q('.diary-stats strong').allTextContents(),['9','6','2']);
  assert.equal(await q('.ea-entry').count(),3);
  assert.doesNotMatch(await diary.innerText(),/HIDDEN|por espécie/);
  await q('.ea-entry summary').first().click();
  await q('.ea-observation').first().waitFor();
  await q('.ea-entry summary').nth(1).click();
  await diary.getByText(/Espere três segundos/).waitFor();
  await q('.ea-entry summary').nth(1).click();
  for(const [lang,theme] of [['pt','dark'],['en','light']]){
   if(lang==='en'){
    await page.setViewportSize({width:1366,height:844});
    await switchLanguage(page,'EN');
    await q('.ea-entry').first().waitFor();
   }
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const width of widths){
    await checkWidth(width,'.discovery-diary-hub');
    const [a,b]=await q('.ea-diary-actions button').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().top));
    assert.equal(a===b,width>520,'diary columns '+width);
    if([1366,390,320].includes(width))await area('.discovery-diary-hub','diary-'+lang+width);
   }
  }
  await q('.ea-diary-footer button').first().click();
  assert.equal(await q('.ea-entry').count(),9);
  await q('.ea-filters summary').click();
  await q('.diary-filters select').last().selectOption('missed');
  await page.waitForFunction(()=>document.querySelectorAll('.ea-entry').length===3);
  assert.doesNotMatch(await diary.innerText(),/HIDDEN|Gato-maracajá/);
  await q('.diary-filters select').first().selectOption('forest');
  await diary.getByText('No outings match these filters.').waitFor();
  await q('.diary-filters select').first().selectOption('');
  await q('.diary-filters select').last().selectOption('');
  await q('.ea-entry').first().waitFor();
  await page.evaluate(()=>fixture.failDiary=true);
  await diary.getByText('Refresh',{exact:true}).click();
  await page.evaluate(()=>{fixture.failDiary=false;fixture.history=21});
  await diary.getByText('Retry',{exact:true}).click();
  await diary.getByText('Next',{exact:true}).click();
  await diary.getByText('Page 2',{exact:true}).waitFor();
  assert.equal(await q('.ea-entry').count(),1);
  await page.evaluate(()=>fixture.history=0);
  await diary.getByText('Refresh',{exact:true}).click();
  await diary.getByText(/No past outings/).waitFor();
  await toggle.click();
  await area('.discovery-diary-hub','closed-mobile');
  await button('My albums').click();
  await q('main[data-view=albuns]').waitFor();
  await q('.atlas-strip [data-group=colecao]').click();
  await q('.atlas-flyout').getByText('Encyclopedia',{exact:true}).waitFor();
  await page.setViewportSize({width:851,height:844});
  await q('.ea-segments').getByText('Encyclopedia',{exact:true}).waitFor();
  await switchLanguage(page,'PT');
  assert.deepEqual(await q('.ea-tabs button').allTextContents(),
   ['Início','Coleção','Jogar','Loja','Mais']);
  assert.equal(await q('[data-group=explorar]').count(),0);
  await q('.ea-tabs [data-group=colecao]').click();
  await q('.ea-segments').getByText('Enciclopédia',{exact:true}).click();
  await q('.wl-species-summary').first().waitFor();
  const inspect=async (sel,name)=>{
   for(const width of widths){
    await page.evaluate(w=>{document.documentElement.dataset.theme=w===1366||w===320?'dark':'light';window.scrollTo(0,0)},width);
    await checkWidth(width,sel);
    if([1366,390,320].includes(width))await shot(name+width);
   }
  };
  await inspect('.wl-species-page','species');
  await q('.wl-species-summary').first().click();
  await q('.wl-species-detail button[aria-label^="Abrir fotografia"]').first().click();
  await q('.wl-seal-popup[open] figcaption').getByText(/Felipe Peters/).waitFor();
  await page.keyboard.press('Escape');
  await q('.wl-seal-popup[open]').waitFor({state:'detached'});
  await q('.wl-species-thumb img').first().evaluate(e=>{e.src='/missing.webp'});
  await q('.wl-species-thumb img[hidden]').first().waitFor({state:'attached'});
  await q('.atlas-strip [data-group=colecao]').click();
  await q('.atlas-flyout').getByRole('button',{name:'Coleção',exact:true}).click();
  await q('.wl-collection-cards').waitFor();
  await openTools(page);await q('.wl-collection-filters summary').click();
  await inspect('.wl-collection-view','collection');
  assert.equal(await q('.wl-collection-view .wl-collection-goal strong').textContent(),'Meta do álbum · Pantanal');
  assert.equal(await q('.wl-collection-view-head').getByText(/WildLens/i).count(),0);
  await q('.atlas-strip [data-group=loja]').click();
  assert.equal(await q('.atlas-flyout').getByText('Trocas',{exact:true}).count(),0);
  await page.keyboard.press('Escape');

  assert.equal(await page.evaluate(()=>calls.filter(([k,a])=>k==='app_timed_expedition'&&['preview','start','start_v2'].includes(a.p_action)).length),0);
  await page.evaluate(()=>localStorage.setItem('test-shop','yes'));
  await page.reload();
  await q('.atlas-strip [data-group=loja]').click();
  await q('.ea-hub-loja [data-to=loja]').waitFor();
  assert.equal(await q('[data-to=trocas],[data-to=mercado],.ep-open').count(),0);
  for(const width of [320,390,851,1366])await checkWidth(width,'.ea-hub-loja');
  assert.equal(await count('app_set_for_trade'),0);
  assert.deepEqual(errors,[]);
  assert.deepEqual(writes,[]);
  console.log('PASS Hoje com sessão simulada, marca, créditos, destaques, resgates, coleção, diário, retomada de saída, Trilhas, dois idiomas e oito larguras');
 }finally{await browser.close()}
}
if(require.main===module)test().catch(err=>{console.error(err);process.exitCode=1});
