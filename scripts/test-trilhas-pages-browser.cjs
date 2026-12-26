// Run from the repository with Playwright and React 18.3.1. No external requests.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'), origin='https://wildlens.test';
const out=process.env.WL_ARTIFACTS;
(async()=>{
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    page.setDefaultTimeout(6500);
    let games=0;
    const errors=[];
    page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin!==origin)return route.abort();
      if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')});
      if(u.pathname==='/trilhas/campo-v10.json')games++;
      if(!/^\/(?:[\w.-]+\.css|brand\/[\w/-]+\.(?:webp|woff|svg)|trilhas\/(?:play\.css|campo-v10\.json))$/.test(u.pathname))
        return route.abort();
      return route.fulfill({path:path.join(root,u.pathname)});
    });
    await page.goto(origin);
    for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(root,'node_modules',pkg,'umd',pkg+'.production.min.js')});
    await page.evaluate(()=>{
      window.calls=[];
      window.wallet={balance:120,owned:['tripod'],paid:[],showShop:true,canBuy:true,
        prices:{tripod:5,monopod:5,binoculars:5,capa:75,rec:100,tenda:125,macro:150,tele:200}};
      window.refreshes=0;
      window.statusFixture={routes:[{id:'river',biome:'Pantanal',minutes:15,base:40}],active:null,owned:['tripod'],used:3,finished:3,now:new Date().toISOString(),reset:new Date(Date.now()+86400000).toISOString()};
      window.identity='A';
      const client={
        auth:{getUser:async()=>({data:{user:{id:window.identity}}}),
          onAuthStateChange(fn){window.authEvent=fn;return {data:{subscription:{unsubscribe(){window.authEvent=null}}}}}},
        from:()=>{const q={then:(ok,no)=>Promise.resolve({data:[]}).then(ok,no)};
          for(const method of ['select','order','eq','limit','range','single','maybeSingle','is','not'])q[method]=()=>q;
          return q},
        rpc:async(name,args={})=>{
          window.calls.push([name,args.p_action||'status']);
          if(name==='app_species_expansion'){if(args.p_mode!=='trilhas')throw Error('mode');return {data:[]}}
          if(name==='app_trilhas_wallet'){
            if(args.p_profile!=='A')return {error:{message:'session'}};
            if(args.p_action==='buy'){
              if(!window.wallet.canBuy || window.wallet.owned.includes(args.p_item) ||
                args.p_data.price!==5 || args.p_data.balance!==120 || !args.p_request) return {error:{message:'quote'}};
              window.wallet.balance-=5;
              window.wallet.owned.push(args.p_item);
            }else if(args.p_action!=='status')return {error:{message:'restricted'}};
            return {data:structuredClone(window.wallet)};
          }
          if(name==='app_trilhas_passaporte')return {data:{rows:Array.from({length:6},()=>({photos:[],field:[],quiz:5,open:true}))}};
          if(name==='app_timed_expedition')return {data:structuredClone(window.statusFixture)};
          return {data:null};
        }
      };
      window.supabase={createClient:()=>client};
    });
    for(const [,file] of html.matchAll(/<script\b[^>]*src="([\w.\/-]+\.js)(?:\?[^"]*)?"/g)){
      // React is already mounted for this harness. Keep the in-memory Supabase client.
      if(file.startsWith('assets/runtime/'))continue;
      if(['admin-card-counts.js','landing-gallery.js','profile-seals.js','shop-and-album.js'].includes(file))continue;
      const js=read(file);
      await page.addScriptTag({content:file==='app.min.js'?js.slice(0,js.lastIndexOf('ReactDOM.createRoot')):js});
    }
    await page.evaluate(()=>{
      if(db!==window.supabase.createClient())throw Error('Expected the simulated Trilhas client');
      const h=React.createElement, mount=ReactDOM.createRoot(document.getElementById('root'));
      let revision=0;
      window.show=(tab,lang='pt')=>{
        const props={key:++revision,lang,userId:'A',client:db,posts:[],onNavigate:next=>window.show(next,lang),onChanged:()=>window.refreshes++,onEnter:()=>window.entered=true};
        if(tab==='public')return mount.render(h(Landing,props));
        const View={hoje:RevistaFeature,expedition:FieldExpedition,instrucoes:InstructionsTab,trilhas:window.WildLensTrilhas}[tab];
        mount.render(h('div',{className:'revista-shell wrap wl-book'},h('main',{className:'revista-page','data-view':tab},h(View,props),tab==='hoje'&&h(HojeTab,{...props,key:'daily'+revision}))));
      };
    });
    const show=(tab,lang='pt')=>page.evaluate(([tab,lang])=>window.show(tab,lang),[tab,lang]);
    const one=selector=>page.locator(selector).first();
    const shot=async(selector,name)=>{
      const el=one(selector);
      await el.waitFor();
      await page.evaluate(()=>document.fonts.ready);
      if(out)await el.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
    };
    const fit=async selector=>{
      await one(selector).waitFor();
      const bad=await one(selector).evaluate(el=>[el,...el.querySelectorAll('h1,h2,h3,p,summary,button,li,figcaption,label')].filter(n=>n.offsetWidth && (n.scrollWidth>n.clientWidth+2||n.getBoundingClientRect().right>innerWidth+2||n.getBoundingClientRect().left< -2)).map(n=>[n.className,n.tagName,n.textContent.slice(0,60),n.scrollWidth,n.clientWidth]));
      assert.deepEqual(bad,[],selector+' '+JSON.stringify(bad));
    };
    for(const [width,height] of [[320,520],[390,844],[844,390],[1280,820]]){
      await page.setViewportSize({width,height});
      for(const [lang,theme] of [['pt','light'],['en','dark']]){
        await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
        await show('public',lang);
        await fit('.trails-cover');
        await shot('.trails-cover','landing-'+width+'-'+lang);
        await one('.trails-cover button').click();
        assert.ok(await page.evaluate(()=>window.entered));
        await show('trilhas',lang);
        await fit('.trails-intro');
        await one('.trails-guide details summary').click();
        await fit('.trails-intro');
        await shot('.trails-intro','play-'+width+'-'+lang);
        await show('hoje',lang);
        await fit('.nh-trails');
        await shot('.nh-recent','today-'+width+'-'+lang);
        await one('.nh-trails').click();
        await one('.trails-start').waitFor();
        await show('expedition',lang);
        await fit('.trail-page .trails-link');
        await one('.trail-page .trails-link button').click();
        await one('.trails-start').waitFor();
        await show('instrucoes',lang);
        await one('input[type=search]').fill('Trilhas');
        await one('[data-topic=trilhas] summary').click();
        await one('[data-topic=trilhas] button').click();
        await one('.trails-start').waitFor();
      }
    }
    await page.setViewportSize({width:851,height:620});
    const enlarged=await page.addStyleTag({content:'main[data-view=trilhas]{max-width:638px!important} .trails-intro :is(button,p,summary,li){font-size:23px!important}'});
    await fit('.trails-intro');
    await page.setViewportSize({width:320,height:520});
    await fit('.trails-intro');
    await enlarged.evaluate(el=>el.remove());
    assert.equal(games,0);
    assert.equal(await page.evaluate(()=>window.calls.filter(([n])=>n==='app_trilhas_wallet').length),0);
    console.log('PASS public sign-in and signed-in shortcuts, four viewports plus enlarged text at 320 and 851, PT/light and EN/dark, no game preload');
    await page.setViewportSize({width:390,height:844});
    await show('trilhas');
    await page.getByText('Sua primeira foto',{exact:true}).waitFor();
    const list=one('.trails-guide select');
    assert.equal(await list.locator('option').count(),7);
    const titles=[];
    for(let i=0;i<7;i++){
      await list.selectOption(String(i));
      await one('.trails-atlas img').scrollIntoViewIfNeeded();
      await one('.trails-atlas img').evaluate(img=>img.decode());
      const title=await one('.trails-atlas figcaption').textContent();
      assert.equal(title,await list.locator('option:checked').textContent());
      titles.push(...await page.locator('.trails-atlas li strong').allTextContents());
      await fit('.trails-guide');
    }
    assert.equal(titles.length,12);
    await page.locator('.trails-guide summary').last().click();
    await one('.trails-guide button').click();
    await one('main[data-view=hoje] .nh-trails').waitFor();
    await show('expedition');
    await one('.trail-page .trails-link').waitFor();
    assert.match(await one('.trail-page .trails-link').textContent(),/ainda pode jogar/);
    await page.evaluate(()=>window.statusFixture.active={id:'busy',trail:'river',ready:new Date(Date.now()+60000).toISOString()});
    await show('hoje');
    await page.getByRole('button',{name:'Retomar expedição',exact:true}).waitFor();
    await one('.nh-resume').click();
    await one('.expedition-active').waitFor();
    assert.equal(await page.locator('.trails-link').count(),0);
    await show('trilhas');
    await one('.trails-start').click();
    await page.getByText(/Você já está em uma expedição/).waitFor();
    assert.equal(games,0);
    await page.evaluate(()=>{window.statusFixture.active=null;window.identity='B'});
    await one('.trails-start').click();
    await page.getByText(/A sessão mudou/).waitFor();
    assert.equal(games,0);
    console.log('PASS all landscapes, 12 guided entries, daily quota, active expedition and different account');
    await page.evaluate(()=>window.identity='A');
    await one('.trails-start').click();
    const game=page.frameLocator('.trails-player iframe');
    await game.locator('#trips').waitFor({timeout:18000});
    assert.equal(await game.locator('dialog[open]').count(),0);
    await require("./atlas/camp/check.cjs")(page,game);
    await require("./atlas/check.cjs")(page,game);
    await game.locator('#trips').click();
    assert.equal(await game.locator('[data-trip]').count(),12);
    const labels=await game.locator('[data-trip] strong').allTextContents();
    assert.deepEqual(titles.sort(),labels.sort());
    await one('[data-exit]').click();
    await one('[data-keep]').click();
    assert.ok(await game.locator('#modal').isVisible());
    assert.equal(games,1);
    await one('[data-exit]').click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement?.matches('.trails-player iframe'));
    await game.locator('[data-trip]').filter({hasText:'Frutos na mata'}).click();
    const field=page.frames().find(f=>f.parentFrame()===page.mainFrame());
    // Poll from Node. Playwright's in-frame waitForFunction needs eval, forbidden by the game CSP.
    const waitForGame=async predicate=>{
      const deadline=Date.now()+15000;
      while(Date.now()<deadline){
        if(await field.evaluate(predicate))return;
        await field.waitForTimeout(50);
      }
      throw Error('Timed out waiting for '+predicate);
    };
    await waitForGame(()=>mode==='walk'||!!document.querySelector('#pularViagem:not(:disabled)'));
    if(await game.locator('#pularViagem').isVisible())await game.locator('#pularViagem').click();
    await waitForGame(()=>mode==='walk'&&session&&!modal.open);
    // Accelerate only walking in the local fixture. Keep real camera timing and scoring.
    await field.evaluate(()=>{
      const walk=()=>{
        for(let i=0;i<400&&path.length;i++)movement(now(),.06);
        if(path.length)throw Error('Incomplete path');
        updateHint(now());
      };
      path=route(...session.population.trip.start);
      walk();
      $('search').click();
      $('use').click();
      $('bearing').click();
      walk();
      $('hide').click();
    });
    await field.waitForTimeout(3200);
    await field.evaluate(()=>{tick();updateHint(now());draw(now());$('search').click()});
    await waitForGame(()=>mode==='cam');
    await game.locator('#g-assistir').click();
    await waitForGame(()=>now()-focus.start>=4.6);
    await game.locator('#click').click();
    await waitForGame(()=>!!focus?.shot);
    await game.locator('#pass').click();
    await game.locator('#end').click();
    await game.locator('#leave').click();
    await game.locator('#escolha-0').press('Enter');
    await game.locator('#verFichas').press('Enter');
    await game.locator('#tituloFotos').waitFor();
    assert.equal(await game.locator('#fichasSelecionadas article').count(),1);
    console.log('PASS Frutos na mata, camera, selection and reveal in a temporary outing');
    await one('[data-exit]').click();
    await one('[data-confirm]').click();
    await page.waitForFunction(()=>!document.querySelector('.trails-player') && document.activeElement?.matches('.trails-start'));
    await one('.trails-start').click();
    await game.locator('#begin').waitFor();
    await game.locator('#caderno').click();
    await game.locator('#aceitarCampo').click();
    assert.equal(await one('.trails-balance').textContent(),'120 moedas');
    assert.deepEqual(await page.evaluate(()=>window.calls.filter(([n,op])=>n==='app_trilhas_wallet'&&op!=='status')),[]);
    await game.locator('#store').click();
    const buy=game.getByRole('button',{name:/Comprar · 5 moedas/}).first();
    await buy.click();
    await one('.trails-purchase').waitFor();
    assert.match(await one('#trails-purchase-info').textContent(),/de 120 para 115/);
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    await game.getByText('Compra cancelada.',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.wallet.balance),120);
    assert.equal(await page.evaluate(()=>window.calls.filter(([,op])=>op==='buy').length),0);
    await buy.click();
    await page.getByRole('button',{name:'Comprar por 5 moedas',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('.trails-balance')?.textContent==='115 moedas');
    assert.equal(await page.evaluate(()=>window.wallet.balance),115);
    assert.equal(await page.evaluate(()=>window.calls.filter(([,op])=>op==='buy').length),1);
    assert.equal(await page.evaluate(()=>window.refreshes),1);
    console.log('PASS simulated wallet, guided trip with no credit, cancellation and one confirmed debit');

    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await one('.trails-player iframe').waitFor({state:'hidden'});
    assert.ok(await one('.trails-player iframe').evaluate(el=>el.inert));
    await page.evaluate(()=>{
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await one('.trails-player iframe').waitFor();
    assert.equal(await one('.trails-player iframe').evaluate(el=>el.inert),false);
    assert.equal(await one('.trails-balance').textContent(),'115 moedas');
    await page.evaluate(()=>window.authEvent('SIGNED_OUT',null));
    await page.getByText(/A sessão mudou/).waitFor();
    assert.equal(await page.locator('iframe').count(),0);
    assert.equal(await page.evaluate(()=>document.body.style.overflow),'');
    assert.deepEqual(await page.evaluate(()=>window.calls.filter(([name,op])=>name==='app_timed_expedition'&&op!=='status')),[]);
    assert.deepEqual(errors,[]);
    console.log('PASS actual sandboxed game, keep and cancel, focus restoration, exit, sign-out and read-only status');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
