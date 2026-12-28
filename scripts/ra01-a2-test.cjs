// Execute na raiz do frontend. Nenhum servidor, sessão ou banco necessário.
const integrate=require("./ra01-a2-integracao.cjs");
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
// document.fonts.ready também resolve quando uma fonte não foi encontrada.
// Exigir os arquivos do frontend evita comparar a base com fontes substitutas.
const fontPaths=['emae/fraunces-400.woff','emae/fraunces-700.woff','emae/dm-sans-400.woff','emae/dm-sans-700.woff',
  ...Array.from(read('card-studio.css').matchAll(/url\(["']?(brand\/type\/[^"')]+\.woff)/g),m=>m[1])];
assert(fontPaths.length>=11,'Verifique as fontes de card-studio.css');
for(const file of [...fontPaths,'emae/entrada.css'])assert(fs.existsSync(file),'Falta o arquivo '+file);
const out=process.env.RA01_OUT||'/tmp/ra01-a2';
fs.mkdirSync(out,{recursive:true});
const origin='https://ra01.invalid';
function fixture({lang,theme,n,fail,goal,pack}){
  const id='a2-test';
  const pool=[0,1,2,5,7], files=['anta','gato-maracaja','beija-flor','carcara','jiboia'];
  const rows=Array.from({length:n},(_,i)=>{
    const k=i%pool.length;
    return {...landingGalleryCards[pool[k]],image_url:'assets/landing/'+files[k]+'.webp',
      owner_id:id,card_id:'c'+i,species_id:'s'+k,serial_number:1000+i,max_supply:99999,
      minted_at:i===7?'2026-12-01T00:00:00Z':new Date(Date.UTC(2026,11,27)-i*60000).toISOString(),
      frame_key:['legacy','atlas','kraft','jade','film','water','sun'][i%7],
      art_style_key:['common_frame','holographic','full_art','holo_full_art'][i%4],alt_art:i%3===2};
  });
  let before;
  const profile={username:'Naturalista',lang,soft_currency:315,education_points:12,
    nda_version:'2026-12-02',nda_accepted_at:'2026-12-03'};
  const planner={revision:1,content:{decks:[],wishes:[1]}};
  const backs={status:'seen',base:'original',owned:['original'],cards:{}};
  const openings=[{id:'cafecafe-0000-4000-8000-000000000001',opened_at:'2026-12-26T00:01:00Z',source:'free',user_id:id}];
  const tables={v_species_catalog:rows.slice(0,5),profiles:profile,v_card_full:rows,pack_openings:openings,card_instances:[]};
  const progress=()=>JSON.stringify([profile,planner,backs,openings]);
  const snapshot=progress();
  window.audit={calls:[],intact:()=>before===JSON.stringify(rows)&&snapshot===progress()};
  let fault=fail;
  const fake={
    from(name){
      const q={};let range;
      for(const op of ['eq','order','limit','in','select','range','single','maybeSingle','is','neq','gt','filter','not'])q[op]=()=>q;
      q.range=(start,end)=>{range=[start,end+1];return q};
      q.then=(resolve,reject)=>{
        audit.calls.push(name);
        if((name==='v_card_full'&&['reject','error'].includes(fault))||(name==='pack_openings'&&fault==='support')){
          const rejectIt=fault==='reject';
          fault='';
          return (rejectIt?Promise.reject(new Error('offline')):Promise.resolve({error:{message:'offline'},data:null})).then(resolve,reject);
        }
        return Promise.resolve({data:range?(tables[name]||[]).slice(...range):tables[name]||[]}).then(resolve,reject);
      };
      return q;
    },
    async rpc(name,args){
      if(name==='app_field_rewards'&&args.p_action!=='view'||
         name==='app_card_backs'&&!['mine','level_notice'].includes(args.p_operation)||
         name==='app_card_planner'&&args.p_content!==null)audit.calls.push('WRITE');
      audit.calls.push(name);
      const results={app_card_backs:backs,app_card_planner:planner,app_my_access:{},app_my_summary:[{total_cards:n,total_species:55,distinct_species:Math.min(n,5)}],
        app_account_status:{level:2},app_achievements_to_claim:0,app_is_admin:false};
      return {data:results[name]??null};
    },
    auth:{async getSession(){return {data:{session:{user:{id},access_token:'offline'}}}},onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}}
  };
  window.supabase={createClient:()=>fake};
  document.documentElement.dataset.theme=theme;
  localStorage.clear();
  localStorage.setItem('wl_app_welcome_v1_'+id,'seen');
  if(goal)localStorage.setItem('wl_species_goal_'+id,'s2');
  window.mountTest=async()=>{
    // Mesmas janelas fotográficas de emae/entrada.js, sem carregar mídia externa.
    const photos=await Promise.all(files.map(async(file,i)=>{
      const image=new Image();
      image.src='assets/landing/'+file+'.webp';
      await image.decode();
      const box=i===1?[24,166,1060,713]:i===2?[68,153,975,787]:[34,110,832,570];
      const canvas=document.createElement('canvas');
      canvas.width=480;canvas.height=Math.round(480*box[3]/box[2]);
      canvas.getContext('2d').drawImage(image,...box,0,0,canvas.width,canvas.height);
      return URL.createObjectURL(await new Promise(resolve=>canvas.toBlob(resolve)));
    }));
    rows.forEach((row,i)=>row.image_url=fail==='image'&&i===0?'/unavailable.webp':photos[i%5]);
    before=JSON.stringify(rows);
    const h=React.createElement, routes=EmaeMobile.useRoutes;
    EmaeMobile.useRoutes=()=>{
      const [view,go,nav]=routes(()=> 'colecao');
      if(pack&&view==='colecao')nav.memo.packIds=['c0','c3'];
      return [view,go,nav];
    };
    document.documentElement.dataset.theme=theme;
    ReactDOM.createRoot(document.getElementById('root')).render(h(WildLensCards.Provider,{userId:id},
      h(Main,{session:{user:{id}},lang,setLang:()=>{}})));
  };
}
async function setup(browser,config){
  const {width,height,after,lang,theme}=config;
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block',
    reducedMotion:'reduce',colorScheme:theme,locale:lang==='en'?'en-US':'pt-BR'});
  page.setDefaultTimeout(4500);
  const errors=[];
  page.on('requestfailed',req=>{
    const url=new URL(req.url());
    if(url.origin===origin&&req.resourceType()==='font')errors.push('Fonte ausente '+url.pathname);
  });
  page.on('pageerror',e=>{errors.push(e.message); console.error(e.stack?.slice(0,480))});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin)return route.abort();
    const file=url.pathname.slice(1)||'index.html';
    if(file.includes('..')||!fs.existsSync(file))return route.abort();
    if(file==='index.html'){
      let body=read(file).replace(/<script [^>]*src="assets\/runtime\/supabase[^>]*><\/script>/,'')
        .replace('<script src="app.min.js','<script>('+fixture.toString()+')('+JSON.stringify(config)+')</script><script src="app.min.js')
        .replace('</body>','<script>mountTest()</script></body>');
      if(after)body=integrate(file,body);
      return route.fulfill({body,contentType:'text/html'});
    }
    if(file==='app.min.js'||file==='field-notebook.js'){
      let body=read(file).replace('ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App,null));','');
      if(after)body=integrate(file,body);
      return route.fulfill({body,contentType:'text/javascript'});
    }
    return route.fulfill({path:path.resolve(file)});
  });
  await page.goto(origin);
  page.errors=errors;
  return page;
}
const grid='.wl-collection-cards', first=grid+' > :first-child';
const sizes=[[320,568],[360,800],[390,844],[432,960],[768,1024],[1024,768],[1366,768]];
const results=[];
async function checkPage(p){
  assert.deepEqual(p.errors,[]);
  assert(await p.evaluate(()=>audit.intact()&&!audit.calls.some(n=>/WRITE|burn|purchase|buy_|set_|paste|claim_reward/.test(n))));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
}
async function run(browser,c,fn){
  console.log(JSON.stringify(c));
  const p=await setup(browser,c);
  try{
    await fn(p);
    await checkPage(p);
  }catch(e){
    await p.screenshot({path:out+'/failure.png'});
    console.log(await p.evaluate(()=>({text:document.body.innerText.slice(0,350),calls:audit.calls})));
    throw e;
  }finally{await p.close()}
}
async function ready(p){
  await p.locator(first).waitFor();
  await p.evaluate(async()=>{await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.wl-collection-cards img')].slice(0,4).map(i=>i.decode().catch(()=>{})))});
}
const organizer='.ea-organize',search='.ea-card-tools input',repeat='[data-filter=repeats]';
const mode='.notebook-view-switch button',filter='.wl-collection-filters',toolbar='.wl-collection-toolbar';
async function close(p,key='Escape'){
  await p.keyboard.press(key);
  await p.waitForFunction(()=>!document.querySelector('dialog[open]')&&!history.state?.emae?.sheet);
}
async function interact(p,lang){
  const en=lang==='en', el=s=>p.locator(s);
  await ready(p);
  await el('.ep-launch').tap();
  await el('.ep-tabs button:last-child').tap();
  assert.match(await el('.ep-body').innerText(),en?/My list/:/Minha lista/);
  await close(p);
  await el(organizer).press('Enter');
  await el(toolbar+' button:first-child').tap();
  await el('.vb-picker .vb-option').waitFor();
  await close(p);
  await el(filter+' summary').tap();
  const sort=el(filter+' select:last-of-type');
  await sort.selectOption('name');
  await el(filter+' select:first-of-type').selectOption('rara');
  await el(search).fill('anta');
  await el(repeat).tap();
  assert.equal(await el(organizer+' span').textContent(),'2');
  await el(organizer).tap();
  await el(filter).waitFor({state:'hidden'});
  const cards=el(grid+' > [role=button]');
  assert.equal(await cards.count(),20);
  for(const touch of [false,true]){
    const card=cards.nth(13);
    await card.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
    const y=await p.evaluate(()=>scrollY);
    assert(y>0);
    if(touch)await card.tap();else await card.press('Enter');
    await el('.ea-specimen[open]').waitFor();
    assert.match(await el('.ea-spec-bar').innerText(),/#1065/);
    await el('.ea-spec-tools button:first-child').tap();
    await el('.flip3d.flipped').waitFor();
    await el('.ea-spec-tools button:nth-child(2)').tap();
    assert.match(await el('.ea-spec-photo figcaption').textContent(),/Joares May/);
    if(touch){
      await el('.ea-spec-bar button').tap();
      await p.waitForFunction(()=>!document.querySelector('dialog[open]')&&!history.state.emae.sheet);
    }else await close(p);
    assert(Math.abs(await p.evaluate(()=>scrollY)-y)<=1,'scroll changed');
    assert.equal(await el(search).inputValue(),'anta');
    assert.equal(await sort.inputValue(),'name');
    assert.equal(await el(filter+' select:first-of-type').inputValue(),'rara');
    assert.equal(await el(repeat).getAttribute('aria-pressed'),'true');
    assert.equal(await cards.count(),20);
    if(!touch)assert(await card.evaluate(node=>node===document.activeElement),'focus not restored');
  }
  await el(organizer).tap();
  await el(toolbar+' button:last-of-type').tap();
  const choices=el(grid+' [role=checkbox]');
  await choices.first().press('Space');
  await choices.nth(1).tap();
  assert.equal(await el('.selcard.on').count(),2);
  assert(await el(repeat).isDisabled());
  await el(organizer).tap();
  assert(await el(toolbar+' button').isVisible());
  await el('.wl-collection-bulk button').first().tap();
  assert.equal(await el('.selcard.on').count(),20);
  await el('.wl-collection-bulk button').nth(1).tap();
  assert.equal(await el('.selcard.on').count(),0);
  await el(toolbar+' button').tap();
  await el(organizer).tap();
  await el(filter+' summary').press('Escape');
  assert.equal(await el(organizer).getAttribute('aria-expanded'),'false');
  assert(await el(organizer).evaluate(el=>el===document.activeElement));
  await el(search).fill('zzzz');
  assert.match(await el('.wl-collection-panel > p').textContent(),/No cards|Nenhuma carta/);
  assert(!await el('.ea-first-pack').isVisible());
}
async function compare(p,c){
  await ready(p);
  const {width,lang,theme,after}=c;
  const tabs=p.locator('.ea-segments button');
  assert.deepEqual(await tabs.evaluateAll(nodes=>nodes.map(b=>b.dataset.to)),['colecao','albuns','especies']);
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),theme);
  const prefix=[width,lang,theme,after?'depois':'antes'].join('-');
  const y=Math.round((await p.locator(first).boundingBox()).y);
  const rect=await p.locator(first+' .tcard').boundingBox();
  const shapes=await p.locator(grid+' > * > .tcard').evaluateAll(cards=>cards.map(c=>[c.dataset.frame,c.dataset.style,c.innerText]));
  assert.equal(shapes.length,c.n);
  await p.screenshot({path:out+'/'+prefix+'.png'});
  if(!after)return {y,rect,shapes};
  if(width===320){
    assert(y<=300);
    assert(rect.y+rect.height<=(await p.locator('.ea-tabs').boundingBox()).y);
  }
  assert.equal(await p.locator('.ea-organize').innerText(),lang==='en'?'Organize':'Organizar');
  assert(await p.locator('.ep-launch,.ea-organize,.notebook-view-switch button,.ea-card-tools input,.ea-card-tools button,.ea-segments button').evaluateAll(list=>
    list.length===9&&list.every(n=>n.getBoundingClientRect().height>=44&&n.scrollWidth<=n.clientWidth+1)),prefix);
  await p.locator(mode).last().tap();
  assert.equal(await p.locator('.wl-collection-view').getAttribute('data-mode'),'campo');
  assert.equal(Math.round((await p.locator(first).boundingBox()).y),y);
  await p.locator(organizer).tap();
  await p.locator('.eq-library summary').tap();
  await p.locator('.eq-shelf .eq-support').first().waitFor();
  await checkPage(p);
  await p.locator('.eq-library summary').tap();
  await p.locator(mode).first().press('Enter');
  await p.locator(filter+' summary').tap();
  await p.locator(filter+' select').first().waitFor();
  await checkPage(p);
  await p.locator(filter+' summary').tap();
  await p.locator(organizer).tap();
  await p.locator(repeat).tap();
  await p.locator(search).fill('maracajá');
  assert.equal(await p.locator(grid+' > *').count(),2);
  assert.equal(await p.locator(first+' .eq-credit').innerText().then(x=>x.includes('Felipe Peters')),true);
  return {y,rect,shapes};
}
async function special(browser,base){
 for(const lang of ['pt','en']){
  const config={...base,lang,theme:lang==='pt'?'dark':'light'};
  await run(browser,{...config,n:0},async p=>{
    await p.locator('.ea-first-pack').waitFor();
    assert.equal(await p.locator(grid).count(),0);
    await p.locator(organizer).tap();
    await p.locator('.wl-rarity-legend summary').tap();
    assert(await p.locator('.wl-rarity-items').isVisible());
    assert(await p.locator('.ea-first-pack').isVisible());
  });
  await run(browser,{...config,n:1},async p=>{
    await ready(p);
    await p.locator(repeat).tap();
    assert.equal(await p.locator(grid).count(),0);
    await p.locator(repeat).tap();
    assert.equal(await p.locator(first).count(),1);
  });
  for(const fail of ['error','reject','support','image']){
    await run(browser,{...config,n:5,fail},async p=>{
      if(fail==='error'||fail==='reject'){
        await p.locator('.ea-collection-error [role=alert]').waitFor();
        assert(!await p.locator('.ea-first-pack').isVisible());
        await p.locator('.ea-collection-error button').tap();
        await ready(p);
        assert.equal(await p.locator(grid+' > *').count(),5);
      }else if(fail==='support'){
        await ready(p);
        await p.locator(mode).last().tap();
        await p.locator(organizer).tap();
        await p.locator('.eq-library summary').tap();
        await p.locator('.eq-retry button').tap();
        await p.locator('.eq-variant').first().waitFor();
      }else{
        await ready(p);
        await p.locator(first).tap();
        await p.locator('.ea-spec-tools button:nth-child(2)').tap();
        await p.locator('.ea-spec-photo [role=status]').waitFor();
        await close(p);
      }
    });
  }
  await run(browser,{...config,n:9,goal:true,pack:true},async p=>{
    await ready(p);
    assert.equal(await p.locator(grid+' > *').count(),2);
    await p.locator('[data-filter=all]').tap();
    assert.equal(await p.locator(grid+' > *').count(),9);
    await p.locator('[data-filter=pack]').tap();
    assert.equal(await p.locator(grid+' > *').count(),2);
    await p.locator(organizer).tap();
    await p.locator('.wl-collection-goal button').waitFor();
    await p.locator(filter+' summary').tap();
    await p.evaluate(()=>document.documentElement.style.fontSize='20px');
    await checkPage(p);
  });
 }
 await run(browser,{...base,n:300,width:390,height:844},async p=>{
   await ready(p);
   assert.equal(await p.locator(grid+' > *').count(),300);
   await p.locator(search).fill('Thalurania');
   assert.equal(await p.locator(grid+' > *').count(),60);
   const last=p.locator(grid+' > *').last();
   await last.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
   const y=await p.evaluate(()=>scrollY);
   await last.press('Enter');
   await p.locator('.ea-specimen[open]').waitFor();
   await p.evaluate(()=>history.back());
   await p.locator('.ea-specimen[open]').waitFor({state:'hidden'});
   assert(Math.abs(y-await p.evaluate(()=>scrollY))<=1);
 });
}
async function routes(browser,base){
 for(const lang of ['pt','en'])await run(browser,{...base,lang,n:25},async p=>{
   await ready(p);
   await p.locator(organizer).tap();
   await p.locator(filter+' summary').tap();
   await p.locator(filter+' select:last-of-type').selectOption('name');
   await p.locator(search).fill('anta');
   await p.locator(repeat).tap();
   for(const [tab,selector] of [['albuns','.wl-album-controls'],['especies','.wl-species-page']]){
     await p.locator('.ea-segments [data-to='+tab+']').tap();
     await p.locator(selector).waitFor();
     assert.equal(await p.locator(organizer).count(),0);
     await p.locator('.ea-return').tap();
     await ready(p);
     assert.equal(await p.locator(organizer).getAttribute('aria-expanded'),'true');
     assert.equal(await p.locator(filter+' select:last-of-type').inputValue(),'name');
     assert.equal(await p.locator(search).inputValue(),'anta');
     assert.equal(await p.locator(repeat).getAttribute('aria-pressed'),'true');
     assert.equal(await p.locator(grid+' > *').count(),5);
   }
 });
}
async function main(browser){
 const base={width:320,height:568,theme:'light',lang:'pt',after:true,n:100};
 await routes(browser,base);
 await special(browser,base);
 for(const [width,height,lang] of [[320,568,'pt'],[1366,768,'en']])
   await run(browser,{...base,width,height,lang},p=>interact(p,lang));
 for(const [width,height] of sizes)for(const lang of ['pt','en'])for(const theme of ['light','dark']){
   const pair=[];
   for(const after of [false,true]){
     const c={width,height,lang,theme,after,n:9};
     await run(browser,c,async p=>{pair.push(await compare(p,c))});
   }
   const [a,b]=pair;
   assert.deepEqual(b.shapes,a.shapes);
   assert.equal(b.rect.width,a.rect.width);
   assert.equal(b.rect.height,a.rect.height);
   results.push({width,height,lang,theme,before:a.y,after:b.y});
   fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));
 }
 console.table(results);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{await main(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
