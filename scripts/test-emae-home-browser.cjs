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
     v_card_full:fixture.empty?[]:photos.slice(0,3),v_species_catalog:photos,ranked_teams:{rating:1200}};
    return Promise.resolve({data:values[table]??(single?null:[]),error:null}).then(resolve,fail);
   }};
   for(const method of ['select','eq','neq','gt','gte','lt','lte','in','is','not','or','filter','limit','order','range','ilike','like'])q[method]=()=>q;
   q.single=q.maybeSingle=()=>{single=true;return q};
   return q;
  },
  async rpc(name,args={}){
   calls.push([name,args]);
   const values={app_legal_status_v2:{accepted:true},app_my_access:{show_purchases:false,show_ranked:false},app_is_admin:false,
    app_account_status:{level:3,xp_into:15,xp_need:60},app_achievements_to_claim:0,
    app_my_summary:[{total_cards:fixture.empty?0:12,distinct_species:fixture.empty?0:8,total_species:55}],
    app_next_free_pack:new Date(Date.now()-1000).toISOString(),app_free_pack_today:false,
    app_quiz_status:[{plays:0,max_plays:3}],app_match_status:[{rewarded_today:1,max_rewarded:8}],app_quiz_coins_today:10,
    app_checkin_status:[{can_checkin:!checked,streak:2,next_reward:5}],
    app_missions_status:[{mission_key:'quiz',progress:1,target:1,reward:5,claimed},{mission_key:'all',progress:1,target:3,claimed:false,reward:10}],
    app_timed_expedition:{routes:[{id:'river',biome:'Pantanal'}],active:fixture.active?{trail:'river'}:null,used:0}};
   if(name==='app_checkin'){checked=true;return {data:[{reward:5,streak:3}]}}
   if(name==='app_claim_mission'){claimed=true;return {data:5}}
   if(name==='app_set_lang')fixture.lang=args.p_lang;
   return {data:values[name]??null,error:null};
  }
 };
 window.supabase={createClient:()=>client};
}
async function test(){
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors=[],writes=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url()),p=url.pathname;
   if(req.method()!=='GET'){writes.push(req.method());return route.abort()}
   if(url.origin==='https://unpkg.com'){
    const name=p.split('/').at(-1);
    if(['react.production.min.js','react-dom.production.min.js'].includes(name))
     return route.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/javascript',
      path:path.join(root,'node_modules',name.split('.')[0],'umd',name)});
   }
   if(url.origin!==origin)return route.abort();
   if(p==='/'){
    const stub='<script>('+service.toString()+')()</script>';
    return route.fulfill({contentType:'text/html',body:html.replace(/<script[^>]+src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/[^"]+"[^>]*><\/script>/,()=>stub)});
   }
   if(!/^\/[\w./-]+$/.test(p)||p.includes('..'))return route.abort();
   const file=path.join(root,p);
   return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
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
   assert.equal(await mark.locator('svg path').getAttribute('d'),leaf);
  };
  const leaf=fs.readFileSync(path.join(root,'emae/acesso.js'),'utf8').match(/leaf: '([^']+)'/)[1];
  await logo('.ea-welcome-word');
  await shot('welcome');
  await page.keyboard.press('Escape');
  await q('.wl-welcome-dialog').waitFor({state:'hidden'});
  await q('.wl-entries .ea-copy .cs-author').waitFor();
  assert.equal(await q('.ea-hello').innerText(),'Olá, Naturalista');
  assert.deepEqual(await q('.ea-total b').allTextContents(),['145','18']);
  assert.equal(await q('.wl-record .cs-author').innerText(),'Felipe Peters');
  await logo('.wl-record .cs-wl-lock');
  await logo('.ea-footer-word');
  const fit=async width=>{
   await page.setViewportSize({width,height:width<700?844:850});
   const mobile=width<=850;
   const mark=mobile?'.atlas-mobile-tools .wl-signature':'.atlas-list .wl-signature';
   await q(mark).waitFor();
   await logo(mark);
   const boxes=await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const a=rect('.ea-hello'),b=rect('.ea-today>div'),c=rect('.wl-record .ea-copy'),d=rect('.wl-record h2');
    return [document.documentElement.scrollWidth<=innerWidth+1,a.right<=b.left,c.right<=d.left,c.width>60,d.right<=innerWidth];
   });
   assert.deepEqual(boxes,[true,true,true,true,true],'largura '+width);
   assert.equal(await q('.atlas-strip button:visible').count(),mobile?5:0);
  };
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.wl-record img,.wl-plate img')].map(i=>i.decode())));
  await fit(1366);
  assert.ok(await q('.wl-entry-link').evaluate(e=>parseFloat(getComputedStyle(e).paddingRight)>=12));
  await shot('desktop');
  await q('.wl-fold').click();
  assert.equal(await q('.atlas-list .wl-signature svg').isVisible(),true);
  await q('.wl-fold').click();
  await button('Próximo destaque').click();
  await q('.wl-feature-copy[data-post=true]').waitFor();
  await button('Destaque anterior').click();
  await q('.wl-feature-copy[data-post=false]').waitFor();
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const width of [1366,1024,851,768,390,360,320]){
    await fit(width);
    if(width===390)await shot(theme==='light'?'mobile':'dark');
   }
  }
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
  assert.equal(await count('app_checkin'),0);
  assert.equal(await count('app_claim_mission'),0);
  await q('.today-checkin-panel button').click();
  await page.waitForFunction(()=>calls.some(([key])=>key==='app_checkin'));
  await q('.today-activity').getByRole('button',{name:'Resgatar'}).click();
  await page.waitForFunction(()=>calls.some(([key])=>key==='app_claim_mission'));
  assert.equal(await count('app_checkin'),1);
  assert.equal(await count('app_claim_mission'),1);
  await page.evaluate(()=>{
   fixture.empty=true;
   fixture.active=true;
   window.dispatchEvent(new Event('wl-packs-updated'));
  });
  await page.getByText('Primeiros registros',{exact:true}).waitFor();
  await button('Retomar expedição').waitFor();
  assert.equal(await q('.ea-copy').count(),0);
  await page.evaluate(()=>window.scrollTo(0,0));
  await shot('empty');
  await page.evaluate(()=>{
   fixture.empty=false;
   fixture.active=false;
   fixture.credits='Photographer: © Joares May';
   window.dispatchEvent(new Event('focus'));
  });
  await button('Explorar expedições').waitFor();
  await q('.ea-copy .cs-author').waitFor();
  assert.equal(await q('.ea-copy .cs-author').innerText(),'Joares May');
  await page.evaluate(()=>localStorage.setItem('test-name','Arara-azul-de-lear-do-sertão-brasileiro'));
  await page.reload();
  await q('.ea-copy .cs-author').waitFor();
  assert.equal(await q('.wl-welcome-dialog').count(),0);
  await fit(320);
  await fit(851);
  await button('Explorar expedições').click();
  await q('main[data-view=expedition]').waitFor();
  assert.equal(await q('.ea-today').count(),0);
  await q('.atlas-list').getByRole('button',{name:'Hoje',exact:true}).click();
  await q('.ea-today').waitFor();
  assert.deepEqual(errors,[]);
  assert.deepEqual(writes,[]);
  console.log('PASS Hoje com sessão simulada, marca, créditos, destaques, resgates, coleção, expedição, dois temas e sete larguras');
 }finally{await browser.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1});
