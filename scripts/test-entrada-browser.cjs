const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const doc=read('index.html').replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/gi,'');
const app=read('app.min.js');
const out=process.env.WL_ARTIFACTS;
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.origin!=='https://wildlens.test')return route.abort();
    if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:doc});
    if(!/^\/(?:[\w.-]+\.css|brand\/[\w\/-]+\.(?:webp|woff2?|svg))$/.test(u.pathname))return route.abort();
    return route.fulfill({path:path.join(root,u.pathname)});
  });
  const capture=async name=>{
    await page.evaluate(()=>document.fonts.ready);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name);
    if(out)await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  };
  const widths=[[390,844],[320,630],[1280,760],[740,360],[851,766]];
  await page.clock.install();
  await page.goto('https://wildlens.test/');
  const stage=page.locator('#startup'),retry=page.locator('#startup-retry'),trail=page.locator('#startup-trail');
  assert.ok(await stage.isVisible());
  assert.ok(!await retry.isVisible());
  assert.equal(await page.locator('.wl-beacons i').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  for(const [width,height] of widths){
    await page.setViewportSize({width,height});
    await capture('loading-'+width);
    const box=await page.locator('.wl-arrival').boundingBox();
    assert.ok(Math.abs(box.x+box.width/2-width/2)<=1);
    assert.ok(Math.abs(box.y+box.height/2-height/2)<=1);
  }
  await page.setViewportSize({width:390,height:844});
  for(const name of ['react','react-dom'])await page.addScriptTag({path:path.join(root,'node_modules',name,'umd',name+'.production.min.js')});
  await page.evaluate(()=>{
    window.supabase={createClient:()=>({
      auth:{getSession:()=>new Promise(resolve=>window.sessionReady=resolve),
        onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
      rpc:name=>name==='app_legal_status_v2'?new Promise(resolve=>window.consentReady=resolve):Promise.resolve({data:null})
    })};
  });
  await page.addScriptTag({content:app.slice(0,app.lastIndexOf('ReactDOM.createRoot'))});
  await page.evaluate(()=>{
    window.mount=ReactDOM.createRoot(document.getElementById('root'));
    mount.render(React.createElement(App));
  });
  await page.waitForFunction(()=>!!window.sessionReady);
  const first=await trail.textContent();
  await page.clock.fastForward(3100);
  assert.notEqual(first,await trail.textContent());
  await page.evaluate(()=>sessionReady({data:{session:{user:{id:'fixture'}}}}));
  await page.waitForFunction(()=>!!window.consentReady);
  assert.ok(await trail.isVisible()&&!await retry.isVisible());
  await page.clock.fastForward(9200);
  await retry.waitFor();
  assert.match(await stage.textContent(),/demorando/);
  await capture('slow');
  await page.evaluate(()=>consentReady({error:true}));
  await page.getByText(/Não foi possível verificar o acesso/).waitFor();
  await capture('failed');
  await page.evaluate(()=>mount.render(React.createElement(AccessPending,{lang:'en',failed:true})));
  await page.getByRole('button',{name:'Try again'}).waitFor();
  for(const logged of [false,true])for(const [width,height] of widths){
    await page.setViewportSize({width,height});
    await page.evaluate(logged=>{
      const h=React.createElement;
      window.picked=null;
      mount.render(h('div',{className:logged?'revista-shell wrap wl-book':'wl-field'},
        h('main',{className:logged?'revista-page':'','data-view':'albuns'},
          h('div',{style:{height:'130vh'}}),
          h(GameFooter,{lang:'pt',onNavigate:logged?key=>window.picked=key:null}))));
    },logged);
    await page.locator('.wl-colophon').waitFor();
    await stage.waitFor({state:'hidden'});
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
    await capture((logged?'book':'public')+'-'+width);
    const footer=page.locator('.wl-colophon');
    assert.equal(await footer.locator('.wl-contact').getAttribute('href'),'mailto:contato@wildlens.com.br');
    if(logged){
      for(const [name,view] of [['Sobre','sobre'],['Feedback','feedback']]){
        await footer.getByRole('button',{name,exact:true}).click();
        assert.equal(await page.evaluate(()=>picked),view);
      }
    }else{
      await footer.locator('summary').click();
      await footer.locator('details p').waitFor();
      await capture('about-'+width);
      await footer.locator('summary').click();
    }
    await footer.getByRole('button',{name:'Voltar ao topo'}).click();
    await page.waitForFunction(()=>scrollY===0);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS entry, slow and failed access, reduced motion, footer actions, public and signed-in layouts at five widths');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
