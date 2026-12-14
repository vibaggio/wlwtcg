// Local React components and the published stylesheet order. No live sessions or network requests.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname,'..'), read = name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'), app=read('app.min.js');
const out=process.env.WL_ARTIFACTS;
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:360,height:800}});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin!=='https://field.test')return route.abort();
      if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<body[^>]*>[\s\S]*/i,'<body><div id="root"></div></body></html>')});
      if(!/^\/(?:[\w.-]+\.css|brand\/[\w\/-]+\.(?:webp|woff|svg))$/.test(u.pathname))return route.abort();
      return route.fulfill({path:path.join(root,u.pathname)});
    });
    await page.goto('https://field.test/');
    for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(root,'node_modules',pkg,'umd',pkg+'.production.min.js')});
    await page.evaluate(()=>{
      const cards=Array.from({length:6},(_,i)=>({
        card_id:'copy-'+i, species_id:'species-'+i, rarity_tier:'comum',art_style_key:'common_frame',
        common_name:['Jaguarundi','Zorrilho','Rabo-branco-de-garganta-rajada'][i%3],
        scientific_name:['Herpailurus yagouaroundi','Conepatus chinga','Phaethornis eurynome'][i%3],
        image_url:'brand/naturalismo/'+['jaguarundi','zorrilho','rabo-branco'][i%3]+'.webp',
        photographer:i%3===2?'Alan da Costa':'Felipe Peters',primary_biome:'Pantanal',biomes:['Pantanal'],
        serial_number:i+1,max_supply:25,attributes:{mass:{value:12,unit:'kg'}},ability:'search',
        habitats:['Rio','Lagoa'],float_score:'0.042',family:'QA'
      }));
      window.requests=[];
      const tables={v_card_full:cards,v_species_catalog:cards.slice(0,3),achievements:[
        {id:'example',category:'album',title:'Colecionador',description:'Registre espécies.',target_value:10,reward_currency:0}
      ]};
      const methods={
        app_free_pack_today:false,app_next_free_pack:new Date(Date.now()-1000).toISOString(),
        app_match_status:[{rewarded_today:0,max_rewarded:8}],app_quiz_coins_today:0,
        app_checkin_status:[{can_checkin:true,streak:2,next_reward:15}],
        app_missions_status:[{mission_key:'quiz',progress:0,target:1,reward:15,claimed:false},
          {mission_key:'all',progress:0,target:3,reward:30,claimed:false}],
        app_field_notebook_cards:cards,app_my_summary:[{total_cards:6,distinct_species:3,total_species:11}],app_quiz_status:[{plays:0,max_plays:3}],app_timed_expedition:{routes:[]}};
      const client={
        from(table){
          const q={data:tables[table]||[],error:null,then(resolve,reject){return Promise.resolve({data:q.data,error:null}).then(resolve,reject)}};
          for(const name of ['select','order','eq','neq','in','limit','range','is','maybeSingle','single','not','gt'])q[name]=()=>q;
          return q;
        },
        rpc:async name=>{window.requests.push(name);return {data:methods[name]??null,error:null}}
      };
      window.supabase={createClient:()=>client};
    });
    for(const [,file] of html.matchAll(/<script\b[^>]*src="([\w.-]+\.js)(?:\?[^"]*)?"/g)){
      if(['profile-seals.js','admin-card-counts.js','landing-gallery.js'].includes(file))continue;
      await page.addScriptTag({content:file==='app.min.js'?app.slice(0,app.lastIndexOf('ReactDOM.createRoot')):read(file)});
    }
    assert.deepEqual(errors,[]);
    await page.evaluate(()=>{
      const h=React.createElement, mount=ReactDOM.createRoot(document.getElementById('root'));
      const pages={hoje:HojeTab,jogar:JogarTab,quiz:QuizTab,caderno:FieldNotebook,albuns:FieldAlbums,colecao:HomeTab,
        especies:SpeciesTab,mercado:MarketTab,trocas:TradesTab,conquistas:AchievementsTab,ranking:RankingTab,
        conta:SettingsTab,instrucoes:InstructionsTab};
      const noop=()=>{},userId='test';
      let round=0;
      window.openView=(view,lang='pt',canRanked=true,showRanked=true)=>{
        const props={lang,posts:[],session:{user:{id:userId}},userId,playerId:userId,client:db,profile:{username:'WildLens'},
          canRanked,showRanked,onChanged:noop,onNavigate:noop,onClaimed:noop,onReplay:noop,target:'',setTarget:noop};
        let content=h(pages[view],props);
        if(view==='hoje')content=h(React.Fragment,null,h(WildLensCards.Shortcut,props),content);
        if(view==='colecao')content=h(NotebookCollection,props,content);
        const groups=[{key:'hoje'},{key:'explorar',items:[{key:'especies'}]},
          {key:'jogar',items:[{key:'quiz'},{key:'jogar'},{key:'caderno'}]},
          {key:'colecao',items:[{key:'colecao'},{key:'albuns'}]},{key:'loja',items:[{key:'mercado'}]},
          {key:'mais',items:[{key:'instrucoes'}]}];
        mount.render(h(WildLensCards.Provider,{userId,key:++round},h('div',{className:'revista-shell wrap wl-book'},
          h('div',{className:'revista-layout'},h(AtlasNav,{items:groups,current:view,label:key=>tr(lang,key),badges:{},pick:noop,en:lang==='en'}),
          h('main',{className:'revista-page','data-view':view},content,h(GameFooter,props))))));
      };
    });
    const show=async(view,...args)=>{
      await page.evaluate(([v,...a])=>{window.scrollTo(0,0);window.openView(v,...a)},[view,...args]);
      await page.locator('main[data-view='+view+']').waitFor();
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(90);
      assert.deepEqual(errors,[],view+': '+errors.join(' '));
    };
    const modes=page.locator('.wl-game-modes button');
    await show('jogar','pt',false,false);
    assert.equal(await modes.count(),0);
    await show('jogar','pt',false,true);
    assert.equal(await modes.count(),2);
    await modes.last().click();
    await page.getByText(/autorização do responsável/).waitFor();
    await show('jogar','pt');
    assert.equal(await modes.count(),3);
    assert.equal(await modes.first().getAttribute('aria-pressed'),'true');
    const rules=page.locator('.wl-rules-toggle');
    await rules.focus();await page.keyboard.press('Enter');
    assert.equal(await rules.getAttribute('aria-expanded'),'true');
    await page.keyboard.press('Space');
    const pick=page.locator('.wl-candidate'),start=page.locator('.wl-begin');
    await pick.first().waitFor();
    assert.ok(await start.isDisabled());
    for(let i=0;i<5;i++)await pick.nth(i).press('Enter');
    assert.ok(await start.isEnabled());
    assert.equal(await pick.last().getAttribute('aria-disabled'),'true');
    await page.locator('.wl-roster summary').click();
    await page.locator('.wl-team-filters summary').click();
    for(const width of [320,360,851,1280]){
      await page.setViewportSize({width,height:800});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Expanded roster overflow '+width);
    }
    await page.locator('.wl-roster summary').click();
    await pick.nth(2).press('Space');
    assert.ok(await start.isDisabled());
    assert.equal(await page.locator('.wl-spots [data-filled=true]').count(),4);
    await page.locator('.wl-roster summary').click();
    await page.locator('.wl-roster button').first().click();
    assert.equal(await page.locator('.wl-spots [data-filled=true]').count(),3);
    assert.deepEqual(await page.evaluate(()=>requests.filter(n=>n.startsWith('app_match'))),[]);
    // Inspect the actual rendered controls. A class match alone misses overrides from older skins.
    const checkActions=async (selector,count)=>{
      const actions=page.locator(selector);
      await actions.first().waitFor();
      assert.equal(await actions.count(),count,selector);
      const rendered=await actions.evaluateAll(nodes=>nodes.map(el=>{
        const s=getComputedStyle(el), rect=el.getBoundingClientRect();
        return {name:el.textContent,image:s.backgroundImage,color:s.color,shadow:s.boxShadow,
          radius:s.borderRadius,font:s.fontFamily,weight:s.fontWeight,height:rect.height,
          clipped:el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1};
      }));
      for(const b of rendered){
        assert.match(b.image,/naturalismo\/capa\.webp/,b.name);
        assert.equal(b.color,'rgb(255, 242, 207)',b.name);
        assert.match(b.shadow,/rgb\(222, 182, 108\)/,b.name);
        assert.equal(b.radius,'6px',b.name);
        assert.match(b.font,/^DM/,b.name);
        assert.equal(b.weight,'700',b.name);
        assert.ok(b.height>=44&&!b.clipped,b.name);
      }
    };
    for(const [width,theme,lang] of [[360,'light','pt'],[360,'dark','pt'],[1280,'light','pt'],[320,'light','en'],[851,'light','pt'],[851,'dark','en'],[700,'light','pt']]){
      await page.setViewportSize({width,height:830});
      await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
      for(const view of ['hoje','jogar','quiz','caderno','albuns','colecao','especies','mercado','trocas','conquistas','ranking','conta','instrucoes']){
        await show(view,lang);
        const issues=await page.evaluate(()=>{
          if(document.documentElement.scrollWidth<=innerWidth+1)return [];
          return ['overflow', ...[...document.querySelectorAll('main *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName+'.'+el.className).slice(0,5)];
        });
        assert.deepEqual(issues,[],view+' overflow '+width+' '+issues);
        if(view==='hoje'){
          await checkActions('.cs-shortcut,.today-activity button,.today-checkin-panel button',5);
          const intact=await page.locator('.today-checkin-panel button').evaluate(button=>{
            const label=button.previousElementSibling.firstElementChild.firstChild;
            const word=document.createRange();
            word.setStart(label,0);
            word.setEnd(label,label.textContent.split(' ')[0].length);
            return word.getClientRects().length===1;
          });
          assert.ok(intact,'check-in label broken across lines at '+width);
          const pending=page.locator('.today-mission-total button');
          assert.ok(await pending.isDisabled());
          assert.equal(await pending.evaluate(el=>getComputedStyle(el).backgroundImage),'none');
        }else{
          assert.equal(await page.locator('.wl-highlights,.cs-shortcut,.wl-entries').count(),0);
        }
        if(view==='quiz'){
          await checkActions('.quiz-home button',3);
          const duel=page.locator('.quiz-mode .btn').first();
          await page.locator('.quiz-daily-main button').focus();
          await page.keyboard.press('Tab');
          assert.ok(await duel.evaluate(el=>document.activeElement===el));
          assert.notEqual(await duel.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
          await duel.evaluate(el=>{el.blur();window.scrollTo(0,0)});
        }
        if(out)await page.screenshot({path:path.join(out,view+'-'+width+'-'+theme+'.png'),animations:'disabled'});
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Naturalismo: keyboard, match setup, restricted modes, action buttons, thirteen views and five widths passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
