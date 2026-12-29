const openTools=require('./ra01-organizar.cjs');
// Real index, CSS and React. Synthetic account. routeApp blocks external connections.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');

function service(){
  const client=window.supabase.createClient(),rpc=client.rpc;
  const flags=JSON.parse(localStorage.getItem('nav-flags')||'{}');
  fixture.lang=flags.lang||'pt';
  const balance=999999;
  const character={body:'masc',outfit:'comum',cabeca:'none',olhos:'none',mao:'none'};
  const items=['comum','colete','poncho'].map((key,i)=>({
    key,name:['Roupa comum','Colete','Poncho'][i],slot:'outfit',owned:i<2,price:50
  }));
  window.effects=[];
  client.auth.getSession=async()=>({data:{session:{user:{id:'fixture'},access_token:'fixture'}}});
  client.rpc=async(name,args={})=>{
    // Only the two automatic reads at startup are expected. Keep checking
    // buy, equip, remove and any future action as unexpected effects.
    if(name==='app_field_rewards'&&['today','view'].includes(args.p_action)){
      return {data:{currency:'petals',balance,wear:{},owned:{},prices:{},progress:{},showShop:flags.shop!==false,canBuy:!!flags.buy}};
    }
    if(name==='app_missions_status')return {data:[{mission_key:'pack',progress:1,target:1,reward:5,claimed:false}]};
    if(name==='app_achievements_to_claim')return {data:window.readyAwards??4};
    if(name==='app_is_admin')return {data:!!flags.admin};
    if(name==='app_my_access')return {data:{show_purchases:flags.shop!==false,allow_purchases:!!flags.buy}};
    if(name==='app_my_character')return {data:{currency:'petals',balance,character,items}};
    if(name==='app_card_backs'){
      const op=args.p_operation;
      if(op==='mine')return {data:{owned:['original','alfa'],cards:{},revision:1,base:'original',status:'ok'}};
      if(op==='store')return {data:{currency:'petals',balance,allowed:!!flags.buy,offers:{guara:{price:100,owned:false}},status:'ok'}};
      if(op==='level_notice')return {data:{status:'seen'}};
      effects.push(op);
    }
    if(/^app_(buy|set_character|set_avatar|claim|shop_checkout|checkin$)/.test(name)||args.p_action)effects.push(name);
    return rpc(name,args);
  };
}
async function check(browser,flags={}){
  const desktop=!!flags.desktop;
  const viewport=desktop?{width:1366,height:768}:{width:390,height:844};
  const page=await browser.newPage({hasTouch:!desktop,isMobile:!desktop,viewport,reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const q=s=>page.locator(s),writes=[],errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(flags=>{
    localStorage.setItem('wl_app_welcome_v1_fixture','seen');
    localStorage.setItem('nav-flags',JSON.stringify(flags));
    if(flags.lang==='en')document.documentElement?.setAttribute('data-theme','dark');
  },flags);
  await routeApp(page,writes,service);
  await page.goto(origin);
  const view=id=>q('main[data-view="'+id+'"]').waitFor();
  const tap=selector=>desktop?q(selector).click():q(selector).tap();
  const tab=key=>tap('.ea-tabs [data-group="'+key+'"]');
  const action=key=>tap('.ea-hub [data-to="'+key+'"]');
  const logo=()=>tap('.ea-nav-head .wl-signature');
  const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const overlay=()=>page.waitForFunction(()=>!!history.state?.emae?.sheet);
  const closed=()=>page.waitForFunction(()=>!document.querySelector('dialog[open]')&&!history.state?.emae?.sheet);
  const en=flags.lang==='en';
  async function personalize(){
    await view('menu-mais');
    assert.equal(await q('.ea-hub [data-to=profile]').count(),1);
    assert.equal(await q('.ea-hub :is([data-to=personal],[data-to=avatar])').count(),0);
    await q('.ea-route emae-instalar').getByRole('button',{name:en?'Install app':'Instalar app',exact:true}).waitFor();
    await action('profile');await view('conta');
    const edit=q('.ea-my-profile').getByRole('button',{name:en?'Customize':'Personalizar',exact:true});
    if(desktop)await edit.click();else await edit.tap();
  }
  await view('hoje');
  await q('.today-activity').first().waitFor();
  const packMission=q('.today-activity').filter({hasText:en?'Free pack':'Pacote grátis'});
  await packMission.getByRole('button',{name:en?'Claim':'Resgatar',exact:true}).waitFor();
  assert.equal(await page.getByText(en?'Free pack':'Pacote grátis',{exact:true}).count(),1);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>document.querySelector('.ea-player [data-unit=petals] b')?.textContent==='999999');
  assert.ok((await q('.ea-player').getAttribute('aria-label')).includes(en?'Petals 999999':'Pétalas 999999'));
  const geometry=()=>page.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect();
    const controls=[...document.querySelectorAll('.ea-nav-head .wl-signature,.ea-nav-head .ea-player,.ea-tabs button')];
    const top=rect(controls[1]),rows=[...controls[1].querySelectorAll('.ea-funds')];
    const level=controls[1].querySelector('.ea-player-progress span');
    if(!level.clientWidth||level.scrollWidth>level.clientWidth+1)throw Error('Nível cortado em '+innerWidth);
    if(rows.length!==3||rows.some((row,i)=>{
      const r=rect(row);
      return r.top<top.top||r.bottom>top.bottom||r.right>top.right||r.left<top.left||
        (i>0&&rect(rows[i-1]).bottom>r.top)||row.scrollWidth>row.clientWidth+1;
    }))throw Error('Indicadores do perfil em '+innerWidth+' × '+innerHeight);
    const boxes=controls.map(el=>{
      const {x,y,width,height}=rect(el);
      if(width<44||height<44||x<0||y<0||x+width>innerWidth+1||y+height>innerHeight+1||
        !el.contains(document.elementFromPoint(x+width/2,y+height/2)))throw Error('Alvo encoberto ou pequeno '+[innerWidth,x,y,width,height]+' '+el.outerHTML.slice(0,90));
      return [Math.round(x),Math.round(y),Math.round(width),Math.round(height)];
    });
    if(boxes.length!==7||document.querySelectorAll('.ea-tabs [aria-current=page]').length!==1||
      document.documentElement.scrollWidth>innerWidth+1)throw Error('Navegação ou largura em '+innerWidth);
    return boxes;
  });
  if(desktop){
    assert.equal(await q('.atlas-list,.wl-colophon,.wild-footer').count(),0);
    assert.equal(await q('.ea-shortcuts button').count(),0);
    assert.equal(await q('.today-activity').count(),3);
    for(const [width,scale] of [[851,100],[1024,100],[1101,125],[1366,100],[1440,150],[1920,100]]){
      await page.setViewportSize({width,height:768});
      await page.evaluate(scale=>document.documentElement.style.fontSize=scale+'%',scale);
      await frames();
      const start=await geometry();
      assert.ok(start.slice(2).every(([,y,,height])=>y+height<=76),'Barra no topo '+width);
      assert.ok(await q('.ea-tabs button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)),'Rótulos '+width);
      await page.evaluate(()=>scrollTo(0,800));await frames();
      assert.deepEqual(await geometry(),start,'Menu fixo '+width);
      await logo();await frames();
    }
    await page.setViewportSize(viewport);
    await q('.ea-tabs [data-group=colecao]').press('Enter');await view('colecao');
    await tap('[data-filter=repeats]');
    await q('.ea-card-tools input').fill('Zorrilho');
    for(const width of [850,851,390,1366]){
      await page.setViewportSize({width,height:768});await frames();
      await geometry();
      assert.equal(await q('.ea-card-tools input').inputValue(),'Zorrilho');
      assert.equal(await q('[data-filter=repeats]').getAttribute('aria-pressed'),'true');
      assert.equal(await q('.wl-collection-cards .tcard').count(),2);
      assert.equal(await q('.ea-tabs').evaluate(el=>el.getBoundingClientRect().top>500),width<=850);
    }
    await tab('mais');await view('menu-mais');
    assert.equal(await q('.ea-hub [data-to=avatar]').count(),0);
    const feedback=q('.ea-hub [data-to=feedback]');
    assert.ok(await feedback.evaluate(b=>{
      const r=b.getBoundingClientRect();
      return r.top>=76&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),'Contato visível sem rolar');
    await feedback.press('Enter');await view('feedback');
    assert.equal(await q('.ea-contact-link').getAttribute('href'),'mailto:contato@wildlens.com.br');
    await q('.ea-contact summary').click();
    assert.equal(await q('.ea-contact .ea-credits a').count(),3);
    await page.goBack();await view('menu-mais');
    await q('.ea-hub [data-to=feedback]:focus').waitFor();
    await tap('button.ea-return');await view('colecao');
    await q('[data-filter=repeats][aria-pressed=true]').waitFor();
    assert.equal(await q('.ea-card-tools input').inputValue(),'Zorrilho');
    await tap('.ea-player');await view('conta');
  }else if(!en&&flags.shop!==false){
    for(const [width,height] of [[320,640],[360,800],[390,844],[412,915],[768,1024],[844,390],[915,412]]){
      await page.setViewportSize({width,height});await frames();
      await logo();await frames();
      const start=await geometry();
      const anchors=()=>page.evaluate(()=>['.nh-goal','.nh-packs','.today-activities-panel','.today-activity'].map(sel=>
        Math.round(document.querySelector(sel).getBoundingClientRect().top)));
      await page.evaluate(()=>scrollTo(0,0));await frames();const first=await anchors();
      await tap('.nh-goal .nh-invite');await q('.nh-note').waitFor();await q('.ea-field-dialog[open] header button').click();await closed();await frames();
      await page.evaluate(()=>scrollTo(0,0));await frames();assert.deepEqual(await anchors(),first,'Início instável '+width);
      await page.evaluate(()=>scrollTo(0,800));await frames();
      assert.deepEqual(await geometry(),start,'Cabeçalho em '+width);
      for(const group of ['jogar','loja','mais','colecao']){
        await tab(group);await view(group==='colecao'?group:'menu-'+group);await frames();
        const saved=await geometry();
        assert.deepEqual(saved[0],start[0],'Marca em '+group+' '+width);
        assert.deepEqual(saved.slice(2),start.slice(2),'Atalhos em '+group+' '+width);
        await page.evaluate(()=>scrollTo(0,900));await frames();
        assert.deepEqual(await geometry(),saved,'Rolagem em '+group+' '+width);
      }
    }
    await page.setViewportSize({width:390,height:844});
    await logo();await view('hoje');
    // The frame of the back button stays fixed even when the view has its
    // own rules for all buttons, or collection tabs share the same line.
    for(const [width,height] of [[320,568],[844,390]]){
      await page.setViewportSize({width,height});await frames();
      await tab('colecao');await view('colecao');
      // A seta de rolagem também ocupa espaço junto ao perfil.
      await page.evaluate(()=>document.documentElement.style.fontSize='150%');
      await frames();await geometry();
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await frames();
      const modes=q('.notebook-view-switch button');
      assert.deepEqual(await modes.allTextContents(),['Super Trunfo','Equilíbrio']);
      assert.ok(await modes.evaluateAll(items=>items.every(el=>{
        const r=el.getBoundingClientRect();
        return r.height>=44&&r.width>=44&&r.left>=0&&r.right<=innerWidth&&
          el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      })),'Both collection modes reachable at '+width);
      await modes.last().tap();await openTools(page);await q('.eq-library summary').waitFor();
      assert.equal(await modes.last().getAttribute('aria-pressed'),'true');
      await tab('jogar');await view('menu-jogar');
      await tab('colecao');await view('colecao');await openTools(page);await q('.eq-library summary').waitFor();
      assert.equal(await modes.last().getAttribute('aria-pressed'),'true');
      await modes.first().tap();await q('.wl-collection-view[data-mode=super] .tcard').first().waitFor();
      assert.equal(await modes.first().getAttribute('aria-pressed'),'true');
      assert.equal(await q('.eq-library').count(),0);
      const arrow=()=>q('main .ea-return .ea-nav-circle').boundingBox();
      const anchor=await arrow();
      assert.equal(anchor.width,44);assert.equal(anchor.height,44);
      for(const [group,key] of [['jogar','quiz'],['jogar','jogar'],['mais','ranking'],['loja','pacotes']]){
        await tab(group);await action(key);await view(key);await frames();
        assert.deepEqual(await arrow(),anchor,key+' back, '+width);
        if(key==='pacotes'){
          await q('.wl-shop-header .wl-shop-route').first().waitFor();
          const title=await q('.wl-shop-header h2').boundingBox();
          const link=await q('.wl-shop-header .wl-shop-route').first().boundingBox();
          assert.ok(title.y+title.height<=link.y+1||title.x+title.width<=link.x+1,'Pack header '+width);
        }
      }
    }
    await page.setViewportSize({width:390,height:844});
    await logo();await view('hoje');
    await tap('.nh-species');await view('especies');
    await q('.wl-species-list').waitFor();
    await tap('.ea-return');await view('hoje');
    await tap('.ea-bell');
    await q('details.today-news[open] summary:focus').waitFor();
    assert.equal(await q('.wl-colophon,.wild-footer').count(),0);
    await logo();await view('hoje');await frames();
    assert.equal(await page.evaluate(()=>scrollY),0);
    await tab('colecao');await view('colecao');
    await tap('[data-filter=repeats]');
    assert.equal(await q('.wl-collection-cards .tcard').count(),2);
    await openTools(page);await tap('.wl-collection-filters summary');
    await q('.ea-card-tools input').first().fill('Zorrilho');
    await tap('.ea-segments button:last-child');await view('especies');
    await page.goBack();await view('colecao');
    await q('.wl-collection-filters[open] select').first().waitFor();
    assert.equal(await q('.ea-card-tools input').first().inputValue(),'Zorrilho');
    await q('button[data-filter=repeats][aria-pressed=true]').waitFor();
    await page.goForward();await view('especies');
    await tap('.ea-return');await view('colecao');
    await tab('mais');await view('menu-mais');
    await action('especies');await view('diario');
    await q('.discovery-diary-hub .diary-content').waitFor();
    await page.goBack();await view('menu-mais');
    const helpLink=q('.ea-hub [data-to=instrucoes]');
    await helpLink.scrollIntoViewIfNeeded();
    const helpY=await page.evaluate(()=>window.scrollY);
    await action('instrucoes');await view('instrucoes');
    await page.goBack();await view('menu-mais');
    await q('.ea-hub [data-to=instrucoes]:focus').waitFor();
    await page.waitForFunction(y=>Math.abs(window.scrollY-y)<2,helpY);
    await logo();await view('hoje');
    await tab('mais');await personalize();await overlay();
    assert.deepEqual(await q('dialog.fs-edit .fs-inner > .fs-tabs button').allTextContents(),['Personagem','Avatares','Estação']);
    await tap('dialog [data-shape=d]');
    await q('dialog .fs-pane:not([hidden]) .fs-category select').selectOption({label:'Cabelo'});
    await tap('dialog [data-hair=violeta]');
    await tap('dialog .ea-bridge');await view('loja');
    const shopTabs=q('main .wl-cosmetics-shop .fs-rack > .fs-tabs');
    await shopTabs.getByRole('button',{name:'Tudo',pressed:true}).waitFor();
    assert.deepEqual(await shopTabs.locator('button').allTextContents(),
      ['Tudo','Conjuntos','Cenários','Roupas','Cabeça','Óculos','Mãos','Câmeras','Molduras','Capas','Efeitos','Mais itens']);
    assert.equal(await q('main [data-hair]').count(),0);
    await tap('main .ea-bridge');await overlay();
    await q('dialog [data-hair=violeta][aria-pressed=true]').waitFor();
    await q('dialog .fs-pane:not([hidden]) .fs-category select').selectOption({label:'Roupas'});
    await q('dialog .fs-item').filter({hasText:'Colete'}).tap();
    await tap('dialog .ea-bridge');await view('loja');
    await q('main .fs-item[aria-pressed=true]').filter({hasText:'Colete'}).waitFor();
    await q('main .fs-item').filter({hasText:'Poncho'}).tap();
    await tap('main .ea-bridge');await overlay();
    await q('dialog .fs-item[aria-pressed=true]').filter({hasText:'Colete'}).waitFor();
    assert.equal(await q('dialog .fs-item').filter({hasText:'Poncho'}).count(),0);
    await q('dialog .fs-pane:not([hidden]) .fs-category select').selectOption({label:'Corpo'});
    await q('dialog [data-shape=d][aria-pressed=true]').waitFor();
    await page.goBack();
    await q('.fs-small').getByRole('button',{name:'Descartar e sair'}).tap();
    await closed();await view('loja');
    await logo();await view('hoje');
    await tab('mais');await action('mine');await overlay();
    await tap('.vb-picker .ea-bridge');await view('versos');
    await q('.vb-store').getByRole('button',{name:'Meus versos',exact:true}).tap();
    await q('.vb-picker').waitFor();await overlay();
    // Com toque, o modo de bolso ainda vale em 1024 × 500. A rotação não pode recriar o diálogo.
    const picker=await q('.vb-picker').elementHandle();
    for(const [width,height,handheld] of [[1024,500,true],[1024,501,false],[1025,500,false],[390,844,true]]){
      await page.setViewportSize({width,height});
      await q('.wl-book[data-handheld="'+handheld+'"]').waitFor();
      assert.ok(await picker.isVisible(),'Meus versos em '+width+' × '+height);
      assert.equal(await page.evaluate(()=>history.state.emae.sheet),true);
    }
    await page.goBack();await closed();await view('versos');
    await tap('.ea-player');await view('conta');
    await tap('.ea-sections [data-page=family]');
    await tab('jogar');await page.goBack();await view('conta');
    await q('.ea-sections [data-page=family][aria-pressed=true]').waitFor();
  }
  await logo();await view('hoje');
  assert.deepEqual(await q('.ea-tabs button').allTextContents(),en?['Home','Collection','Play','Shop','More']:['Início','Coleção','Jogar','Loja','Mais']);
  await page.evaluate(()=>window.readyAwards=6);
  await tab('mais');await view('menu-mais');
  await q('.ea-claimable .ea-arrow').filter({hasText:'6'}).waitFor();
  assert.equal(await q('.ea-hub [data-to=admin]').count(),flags.admin?1:0);
  assert.equal(await q('.ea-hub .wl-prefs button:visible').count(),3);
  await tab('jogar');await view('menu-jogar');
  assert.deepEqual(await q('.ea-hub button').evaluateAll(list=>list.map(b=>b.dataset.to)),['trilhas','quiz','jogar','caderno']);
  assert.equal(await q('.ea-hub-jogar .ea-art img').count(),0);
  assert.equal(await q('.ea-hub-jogar .ea-game-mark svg').count(),4);
  await tab('loja');await view('menu-loja');
  assert.equal(await q('.ea-store-tiles button').count(),flags.shop===false?1:3);
  assert.equal(await q('.ea-hub :is([data-to=trocas],[data-to=mercado],[data-to=personal],[data-to=mine])').count(),0);
  await tab('mais');await view('menu-mais');
  assert.equal(await q('.ea-hub [data-to=mine]').count(),1);
  await personalize();await q('dialog .fs-item').first().waitFor();await overlay();
  assert.equal(await q('dialog .ea-bridge').count(),flags.shop===false?0:1);
  await page.goBack();await closed();await view('conta');
  await page.goBack();await view('menu-mais');
  if(flags.shop===false){
    await tap('.ea-hub [data-to=mine]');
    await q('.vb-picker').waitFor();assert.equal(await q('.vb-picker .ea-bridge').count(),0);
    await page.keyboard.press('Escape');await closed();
  }
  assert.deepEqual(await page.evaluate(()=>effects),[]);
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const desktop of [false,true]){
      for(const flags of [{},{shop:false},{admin:true,lang:'en',buy:true}])await check(browser,{...flags,desktop});
    }
    console.log('PASS desktop and mobile navigation, resize, rotation, history, focus, permissions, wardrobe, card backs, PT/EN, no writes');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
