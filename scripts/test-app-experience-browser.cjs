const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const app=read('app.min.js');
// Load every local stylesheet and inline style in actual document order.
const html=read('index.html');
const css=[...html.matchAll(/<link\b[^>]*>|<style\b[^>]*>([\s\S]*?)<\/style>/gi)].flatMap(m=>{
 if(m[1]!==undefined)return [m[1]];
 if(!/\brel=["']stylesheet["']/i.test(m[0]))return [];
 const href=m[0].match(/\bhref=["']([^"']+)["']/i)?.[1];
 if(!href||/^https?:\/\//i.test(href))return []; // external fonts are not part of cascade assertions
 return [read(href.split('?')[0])];
}).join('\n');
const from=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return app.slice(i,j)};
const icons=from('const atlasIcons={','function AtlasNav(');
const welcome=from('function WelcomeDialog(','/* WL_ACCOUNT_ACCESS_BEGIN */');
const footer=from('function GameFooter(','const atlasIcons=');
const game=from('function JogarTab(','\nfunction usePublishedNews(');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setContent('<!doctype html><html><body><main id="root"></main></body></html>');
  await page.route('https://wildlens.test/**',route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if(!/^brand\/[a-z0-9/-]+\.(svg|webp|woff)$/.test(file))return route.abort();
    return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},path:path.resolve(__dirname,'..',file)});
  });

  await page.evaluate(()=>{
    const base=document.createElement('base');
    base.href='https://wildlens.test/';
    document.head.appendChild(base);
  });
  await page.addStyleTag({content:css});
  for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
  const harness=`
   const {useState,useEffect,useRef}=React;const h=React.createElement;
   ${icons}
   ${welcome}
   ${footer}
   ${game}
   const cards=Array.from({length:5},(_,index)=>({card_id:'card-'+index,common_name:'Espécie '+index,attributes:{}}));
   const db={from:()=>({select:()=>({order:()=>Promise.resolve({data:cards})})})};
   const biomeOptions=()=>[],filterCards=items=>items;
   function SelectedRow({ids}){return h('div',{className:'selected-row'},ids.length+' / 5')}
   function FilterBar(){return h('div',{className:'test-filter-bar'})}
   function PickCard({c,onClick,selected}){return h('button',{type:'button',onClick,'aria-pressed':selected},c.common_name)}
   function FieldGuide(){return h('div',{id:'friendly-mode'},'Amistoso')}
   function RankedTab(){return h('div',{id:'ranked-mode'},'Ranqueada')}
   function GameDemo(){return h('div',{className:'revista-shell'},h('main',{className:'revista-page','data-view':'jogar'},h(JogarTab,{playerId:'qa',lang:'pt',onChanged:()=>{},canRanked:true,showRanked:true})))}
   const labels={tab_expedition:'Expedição',tab_especies:'Espécies',tab_quiz:'Quiz',tab_jogar:'Desafios',tab_caderno:'Caderno de Campo',tab_colecao:'Coleção',tab_albuns:'Álbuns',tab_pacotes:'Pacotes',tab_loja:'Cosméticos',tab_mercado:'Mercado',tab_trocas:'Trocas',tab_apoiador:'Apoiador',tab_instrucoes:'Instruções',tab_conquistas:'Conquistas',tab_ranking:'Ranking',tab_conta:'Conta',tab_feedback:'Feedback',tab_sobre:'Sobre',tab_admin:'Admin'};
   const items=[{type:'tab',key:'hoje'},{type:'group',key:'explorar',items:[{key:'expedition'},{key:'especies'}]},{type:'group',key:'jogar',items:[{key:'quiz'},{key:'jogar'},{key:'caderno'}]},{type:'group',key:'colecao',items:[{key:'colecao'},{key:'albuns'}]},{type:'group',key:'loja',items:[{key:'pacotes'},{key:'mercado'},{key:'loja'},{key:'trocas'},{key:'apoiador'}]},{type:'group',key:'mais',items:[{key:'instrucoes'},{key:'conquistas'},{key:'ranking'},{key:'conta'},{key:'feedback'},{key:'sobre'}]}];
   function NavDemo(){const [current,setCurrent]=useState('hoje');return h(AtlasMobile,{items,current,pick:setCurrent,label:key=>labels[key]||key,badges:{},en:false})}
   function WelcomeDemo(){const [open,setOpen]=useState(false),[route,setRoute]=useState('');return h(React.Fragment,null,h('button',{id:'welcome-launch',onClick:()=>setOpen(true)},'Abrir apresentação'),h('span',{id:'welcome-route'},route),open&&h(WelcomeDialog,{lang:'pt',onClose:()=>setOpen(false),onInstructions:()=>{setRoute('instrucoes');setOpen(false)}}))}
  `;
  await page.addScriptTag({content:harness});
  await page.evaluate(()=>{window.testRoot=ReactDOM.createRoot(document.getElementById('root'));window.testRoot.render(React.createElement(NavDemo))});
  const primary=await page.locator('.atlas-strip button').allTextContents();
  assert.deepEqual(primary,['Hoje','Explorar','Jogar','Coleção','Loja']);
  assert.equal(await page.locator('.atlas-strip button').count(),5);
  assert.equal(await page.locator('.atlas-mobile-tools button').count(),1);
  const columns=await page.locator('.atlas-strip').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  assert.equal(columns,5);
  await page.getByRole('button',{name:'Coleção'}).click();
  await page.locator('.atlas-flyout').getByRole('button',{name:'Álbuns'}).waitFor();
  await page.locator('.atlas-flyout').getByRole('button',{name:'Coleção'}).click();
  await page.getByRole('button',{name:'Mais opções'}).click();
  await page.locator('.atlas-flyout').getByRole('button',{name:'Instruções'}).click();
  await page.getByRole('button',{name:'Mais opções'}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.atlas-flyout').count(),0);
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-group')),'mais');
  await page.evaluate(()=>window.testRoot.render(React.createElement(WelcomeDemo)));
  await page.getByRole('button',{name:'Abrir apresentação'}).click();
  const dialog=page.getByRole('dialog',{name:'Bem-vindo à natureza'});
  await dialog.waitFor();
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Fechar apresentação');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Ver instruções');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Fechar apresentação');
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>document.activeElement.id),'welcome-launch');
  await page.getByRole('button',{name:'Abrir apresentação'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Ver instruções'}).click();
  assert.equal(await page.locator('#welcome-route').textContent(),'instrucoes');
  assert.equal(await page.getByRole('dialog').count(),0);
  await page.evaluate(()=>window.testRoot.render(React.createElement(GameDemo)));
  await page.locator('.wl-game-team').waitFor();
  assert.equal(await page.locator('.wl-game-modes button').count(),3);
  // Assert authored content, not CSS text-transform or newline formatting.
  assert.equal(await page.locator('.wl-game-intro .section-title').textContent(),'Desafios de Campo');
  assert.equal(await page.locator('.wl-game-intro p').textContent(),'Escolha 5 cartas e vença a natureza em 5 rodadas.');
  assert.ok(await page.locator('.wl-game-intro .section-title').isVisible());
  await page.getByText('Como funciona',{exact:true}).click();
  await page.getByText('Escolha 5 cartas para o seu time.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Amistoso'}).click();
  await page.locator('#friendly-mode').waitFor();
  await page.getByRole('button',{name:'Ranqueada'}).click();
  await page.locator('#ranked-mode').waitFor();
  await page.getByRole('button',{name:'Contra a natureza'}).click();
  await page.locator('.wl-game-intro').waitFor();
  await page.setViewportSize({width:390,height:844});
  const mobileModeColumns=await page.locator('.wl-game-modes').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  assert.equal(mobileModeColumns,1);
  await page.setViewportSize({width:1440,height:900});
  const desktopModeColumns=await page.locator('.wl-game-modes').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  assert.equal(desktopModeColumns,3);
  // Use the real shared footer and theme cascade, not a mock button.
  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:844});
    for(const theme of ['light','dark']){
      for(const lang of ['pt','en']){
        await page.evaluate(({theme,lang})=>{
          document.documentElement.dataset.theme=theme;
          window.testRoot.render(React.createElement('div',{className:'revista-shell'},React.createElement('main',{className:'revista-page','data-view':'hoje'},React.createElement(GameFooter,{lang,onNavigate:()=>{}}))));
        },{theme,lang});
        const button=page.getByRole('button',{name:lang==='en'?'About':'Sobre',exact:true});
        await button.waitFor();
        await page.mouse.move(0,0);
        await button.evaluate(el=>el.scrollIntoView({block:'nearest'}));
        await page.waitForFunction(el=>getComputedStyle(el).color==='rgb(240, 255, 239)'&&getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)',await button.elementHandle());
        const actual=await button.evaluate(el=>({fg:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor,visible:el.getBoundingClientRect().width>0}));
        assert.equal(actual.visible,true);
        assert.equal(actual.fg,'rgb(240, 255, 239)');
        assert.equal(actual.bg,'rgba(0, 0, 0, 0)');
        await button.focus();
        assert.equal(await button.evaluate(el=>document.activeElement===el),true);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
    }
  }
  console.log('Chromium: real footer contrast and focus in PT/EN, light/dark, 320/390/1280px');
  // Mount the authenticated shell with isolated account and editorial fixtures.
  const highlights=from('const headerPhotos =','function WildLensWordmark(');
  const shell=from('function AtlasNav(','function InstructionsTab(');
  const main=from('/* WL_ACCOUNT_ACCESS_BEGIN */','function AuthCallback(');
  const news=from('function newsCatColor(','function readWildLensTheme(');
  const family=from('/* WL_FAMILY_AUTH_BEGIN */','/* WL_FAMILY_AUTH_END */');
  const consent=from('function ConsentGate(','function AlphaWelcome(');
  await page.route('https://jpwaszlegloctkrfvpca.supabase.co/storage/v1/object/public/fotos/**',route=>route.fulfill({path:path.resolve(__dirname,'..','brand/trilhas/forest.webp')}));
  await page.addScriptTag({content:`
   (()=>{
    ${highlights}
    ${shell}
    ${news}
    ${main}
    ${family}
    ${consent}
    const LegalContent=()=>h("p",null,"Fixture privacy and terms"),NDA_PT=["Termo de teste fictício"],NDA_EN=["Fixture closed-test terms"];
    const MOTTO="Conhecer para conservar";
    const useFieldWeather=()=>null;
    const AccessPending=()=>null,AlphaWelcome=()=>null,AlbumGoalToday=()=>h('section',{className:'panel today-goal'},h('h3',null,'Meu objetivo'),h('strong',null,'Fauna do Pantanal'),h('progress',{max:10,value:6}),h('button',{className:'ghost'},'Ver álbum / alterar meta')),DiscoveryDiaryHub=()=>null;
    ${read('field-sprites.js')}
    ${from('function Avatar(props)','function PixelCharacter(props)')}
    ${from('function LangToggle(','function NavGroup(')}
    const FieldAlbums=()=>h('h1',{style:{minHeight:'200vh'}},'Meu álbum'),FieldExpedition=()=>h('h1',null,'Expedição');
    const NotebookCollection=({children})=>children,HomeTab=()=>h('h1',null,'Acervo');
    const QuizTab=()=>h('h1',null,'Quiz'),PackShop=()=>h('h1',null,'Pacotes');
    const HojeTab=({posts})=>h(NewsTab,{posts,lang:"pt"});
    const tr=(lang,k)=>({tab_hoje:"Hoje",hi:"Olá, ",coins:"Moedas",knowledge:"Conhecimento",signout:"Sair",nav_explorar:"Explorar",nav_jogar:"Jogar",nav_colecao:"Coleção",nav_loja:"Loja",nav_mais:"Mais"})[k]||labels[k]||k;
    // Include the optional studio destination in mobile width checks.
    window.WildLensCards={Shortcut:()=>h('button',{className:'cs-shortcut'},'Estúdio de cartas')};
    window.feedReads=0;
    window.mountOffline=()=>{
      function Offline(){
        const posts=usePublishedNews("qa",true,true);
        return h("div",{"data-loaded":posts!==null},h(JournalCover,{posts,lang:"pt"}));
      }
      db.from=()=>{throw Error("offline")};
      window.testRoot.render(h(Offline));
    };
    assertSlides();
    function assertSlides(){
      const unpublished={id:4,title:"Rascunho",is_published:false};
      if(fieldHighlights([unpublished]).some(item=>item.post))throw Error("draft in carousel");
    }
    const posts=[
      {id:1,is_published:true,title:"Boletim de campo",category:"Novidades",body:"Relato do dia",cta_tab:"admin"},
      {id:2,is_published:true,title:"Projeto de teste",category:"Projeto parceiro",link_url:"https://example.org/"},
      {id:3,is_published:false,title:"Rascunho"}
    ];
    window.missionCalls=[];
    let lessonClaimed=false,lessonVersion="naturalist-v1:"+"a".repeat(32);
    const missionSlots=[
      {species_id:"animal-a",common_name:"Cuíca de teste",biome:"Pampa",state:"available"},
      {species_id:"animal-b",common_name:"Capivara de teste",biome:"Pantanal",state:"study"},
      {species_id:"animal-c",common_name:"Lobo de teste",biome:"Pampa",state:"unavailable"}
    ];
    function missionPreview(state="available"){
      return {state,kind:"album",version:lessonVersion,card:{
        species_id:"animal-a",common_name:"Cuíca de teste",biome:"Pampa",scientific_name:"Fixture animalis",family:"Fixtureidae",
        photo_url:"https://jpwaszlegloctkrfvpca.supabase.co/storage/v1/object/public/fotos/fixture.webp",photographer:"Fotógrafo de teste",
        attributes:[{key:"mass",value:1,unit:"kg"},{key:"length",value:10,unit:"cm"},{key:"lifespan",value:5,unit:"anos"}],
        questions:[{key:"scientific_name",options:["Other animalis","Fixture animalis","Third animalis"]},{key:"family",options:["Otheridae","Fixtureidae","Thirdidae"]}]
      }};
    }
    window.familyCalls=[];
    let familyRole="guardian",declared=false,familyState=null;
    const requestId="fixture-family-request",inviteCode="A".repeat(32);
    const db={
      auth:{signOut:async()=>{}},
      rpc:async(name,args)=>{
        if(name==="app_legal_status_v2")return {data:{accepted:familyRole==="guardian"||familyState==="active",requires_guardian:familyRole==="child"&&declared&&familyState!=="active"}};
        if(name==="app_accept_terms_v2"){
          window.familyCalls.push({name,args});
          if(args.p_parental!==false)throw Error("Unexpected self-authorization");
          declared=true;return {data:{ok:false,reason:"consentimento_responsavel"}};
        }
        if(name==="app_family_status"){
          const request=familyState&&familyState!=="revoked"?{request_id:requestId,state:familyState}:null;
          return {data:{can_create:familyRole==="guardian",can_redeem:familyRole==="child"&&!request,
            my_request:familyRole==="child"?request:null,managed:familyRole==="guardian"&&request?[{...request,username:"Explorador de teste"}]:[]}};
        }
        if(name==="app_family_create_invite"){
          window.familyCalls.push({name,args});
          if(familyRole!=="guardian")throw Error("Unexpected invite");
          return {data:{ok:true,code:inviteCode}};
        }
        if(name==="app_family_redeem_invite"){
          window.familyCalls.push({name,args});
          if(familyRole!=="child"||args.p_code!==inviteCode)throw Error("Unexpected redeem");
          familyState="awaiting_proof";return {data:{ok:true,state:"pending"}};
        }
        if(name==="app_family_confirm_request"){
          window.familyCalls.push({name,args});
          if(familyRole!=="guardian"||familyState!=="awaiting_confirmation"||args.p_request!==requestId||args.p_accept!==true)throw Error("Unexpected confirm");
          familyState="active";return {data:{ok:true,state:"active"}};
        }
        if(name==="app_family_cancel_request"){
          window.familyCalls.push({name,args});
          if(args.p_request!==requestId)throw Error("Unexpected cancel");
          familyState="revoked";return {data:{ok:true,state:"revoked"}};
        }
        if(name==="app_my_access")return {data:window.fixtureAccess};
        if(name==="app_naturalist_starter")return {data:{state:"not_needed"}};
        if(name==="app_naturalist_progress"){
          window.missionCalls.push(args);
          if(args.p_action==="list")return {data:{state:"ready",slots:missionSlots.map(s=>s.species_id==="animal-a"&&lessonClaimed?{...s,state:"owned"}:s)}};
          if(args.p_action==="detail"&&args.p_species==="animal-a"&&args.p_biome==="Pampa")return {data:missionPreview()};
          if(args.p_action==="claim"&&args.p_species==="animal-a"&&args.p_biome==="Pampa"){
            if(args.p_answers?.[0]!=="Fixture animalis"||args.p_answers?.[1]!=="Fixtureidae")return {data:{state:"try_again"}};
            if(lessonVersion.endsWith("a")){lessonVersion="naturalist-v1:"+"b".repeat(32);return {data:missionPreview("refresh")}};
            if(args.p_version!==lessonVersion)throw Error("Stale preview");
            lessonClaimed=true;return {data:{state:"claimed",version:lessonVersion,kind:"album",card_id:"fixture-card"}};
          }
          throw Error("Unexpected mission request");
        }
        return {data:null};
      },
      from:table=>{
        if(table==='v_card_full')return {select:()=>({order:()=>({limit:async()=>({data:[{common_name:'Jaguarundi',scientific_name:'Herpailurus yagouaroundi',photographer:'Felipe Peters',image_url:'brand/naturalismo/jaguarundi.webp'}]})})})};
        if(table==='profiles')return {select:()=>({eq:()=>({single:async()=>({data:{username:"Explorador",nda_accepted_at:"ok",nda_version:"2026-12-02"}})})})};
        const query={select:()=>query,eq:(field,value)=>{
          if(table!=="news_posts"||field!=="is_published"||value!==true)throw Error("Unexpected query");
          window.feedReads++;
          return query;
        },order:key=>key==="published_at"?Promise.resolve({data:posts.filter(post=>post.is_published)}):query};
        return query;
      }
    };
    const adultAccess={account_mode:"verified_adult",is_child:false,play_allowed:true,show_purchases:true,allow_purchases:true,allow_random_pack:true,can_use_shop:true,can_spend_coins:true,can_use_market:true,can_trade:true,show_ranked:true,allow_ranked:true};
    window.mountShell=(lang,mode="adult")=>{
      window.fixtureAccess=mode==="adult"?adultAccess:{account_mode:"protected",is_child:true,play_allowed:true};
      window.testRoot.render(h(Main,{key:mode,session:{user:{id:"qa"}},lang,setLang:()=>{}}));
    };
    window.mountFamily=role=>{
      familyRole=role;
      window.testRoot.render(role==="guardian"?h(FamilyPanel,{key:"guardian",lang:"pt"}):h(ConsentGate,{key:"child",lang:"pt"},h("div",{"data-family-game":true},"Jogo educativo")));
    };
    window.setFamilyState=state=>{familyState=state;window.dispatchEvent(new Event("focus"))};
    window.mountShell("pt");
   })();
  `});
  await page.locator('.wl-highlights').waitFor({timeout:5000});
  assert.equal(await page.locator('.revista-shell>.topbar,.wl-highlights picture,.atlas-nav .wl-highlights').count(),0);
  assert.equal(await page.locator('main[data-view=hoje]>.wl-highlights').count(),1);
  await page.locator('.wl-welcome-dialog button').first().click();
  await page.locator('.wl-welcome-dialog').waitFor({state:'hidden'});
  page.setDefaultTimeout(5000);
  const feed=page.locator('.wl-highlights');
  await feed.getByText('Jaguarundi',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>window.feedReads),1);
  await page.mouse.move(0,0);
  await feed.getByText('Boletim de campo').waitFor({timeout:12000});
  await feed.getByRole('button',{name:'Pausar'}).click();
  await feed.getByRole('button',{name:'Destaque anterior'}).click();
  await feed.getByRole('button',{name:'Reproduzir'}).click();
  await page.emulateMedia({reducedMotion:'reduce'});
  await feed.getByRole('button',{name:'Reproduzir'}).waitFor();
  for(const width of [320,360,390,430,768,851,1024,1440]){
    await page.setViewportSize({width,height:844});
    for(const theme of ['light','dark']){
      await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
      for(const lang of ['pt','en']){
        await page.evaluate(lang=>window.mountShell(lang),lang);
        await feed.getByRole('button',{name:lang==='pt'?'Próximo destaque':'Next highlight'}).waitFor();
        const shortcut=await page.locator('.cs-shortcut').boundingBox();
        assert.ok(shortcut.x+shortcut.width<=width+1,'studio shortcut width '+width);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width);
        await feed.locator('img').evaluate(el=>el.decode());
        if(process.env.WL_ARTIFACTS&&lang==='pt'&&theme==='light'){
          await page.evaluate(()=>document.fonts.ready);
          await page.screenshot({path:path.join(process.env.WL_ARTIFACTS,'cover-'+width+'.png')});
        }
      }
    }
  }
  await page.evaluate(()=>window.mountShell("pt"));
  const nav=page.locator('.atlas-list');
  if(process.env.WL_ARTIFACTS){
    for(const width of [1440,320,390]){
      await page.setViewportSize({width,height:844});
      await page.evaluate(()=>document.documentElement.dataset.theme='light');
      for(let slide=1;slide<=5;slide++){
        await feed.getByRole('button',{name:'Próximo destaque'}).click();
        await feed.locator('img').evaluate(el=>el.decode());
        await page.screenshot({path:path.join(process.env.WL_ARTIFACTS,'slide-'+width+'-'+slide+'.png'),animations:'disabled'});
      }
    }
    await page.setViewportSize({width:1440,height:844});
  }
  await nav.locator('[data-group=mais]').click();
  async function checkPlayer(menu){
    const player=menu.locator('.wl-player');
    await player.waitFor();
    const portrait=await player.locator('canvas').boundingBox();
    assert.ok(portrait.width>=36 && portrait.width===portrait.height,'undistorted avatar');
    assert.ok(await player.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.equal(await player.locator('.wl-prefs button:visible').count(),3);
  }
  await checkPlayer(nav);
  await page.setViewportSize({width:320,height:680});
  await page.locator('.atlas-mobile-tools [data-group=mais]').click();
  const sheet=page.locator('dialog.atlas-flyout[open]');
  await checkPlayer(sheet);
  await page.keyboard.press('Escape');
  await sheet.waitFor({state:'hidden'});
  await page.setViewportSize({width:1440,height:844});
  await nav.locator('[data-group=explorar]').click();
  await nav.locator('[data-group=loja]').click();
  assert.equal(await nav.locator('section>div:visible').count(),1);
  assert.equal(await nav.getByRole('button',{name:'Mercado'}).count(),1);
  await nav.locator('.wl-fold').click();
  assert.equal(await nav.locator('section>div:visible').count(),0);
  await nav.locator('[data-group=colecao]').click();
  await nav.getByRole('button',{name:'Álbuns'}).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await nav.locator('section>div:visible').count(),0);
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText('Boletim de campo').click();
  const article=page.locator('.wl-news-dialog');
  await article.getByText('Relato do dia').waitFor();
  assert.equal(await article.getByRole('button',{name:'Abrir'}).count(),0);
  await page.keyboard.press('Escape');
  await article.waitFor({state:'detached'});
  assert.equal(await feed.locator('.wl-read').evaluate(el=>document.activeElement===el),true);
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText(/Alan da Costa/).waitFor();
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText('Projeto parceiro').waitFor();
  await feed.getByText('Projeto de teste').click();
  assert.equal(await article.locator('a').getAttribute('href'),'https://example.org/');
  await article.getByRole('button',{name:'Fechar'}).click();
  await feed.getByRole('button',{name:'Destaque anterior'}).click();
  await feed.getByText(/Alan da Costa/).waitFor();
  assert.equal(await page.evaluate(()=>window.feedReads),1);
  // Navigate the mounted app, including the real sibling keys in Main.
  const homeOnly='.wl-highlights,.wl-entries,.wl-record,.today-goal,.cs-shortcut,.cs-entry,.cs-dialog';
  for(const width of [360,1280]){
    const mobile=width<851;
    await page.setViewportSize({width,height:800});
    async function go(group,label,view){
      if(mobile){
        await page.locator('.atlas-strip [data-group='+group+']').click();
        await sheet.getByRole('button',{name:label,exact:true}).click();
      }else if(group==='hoje'){
        await nav.getByRole('button',{name:label,exact:true}).click();
      }else{
        const trigger=nav.locator('[data-group='+group+']');
        if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.click();
        await nav.locator('#atlas-'+group).getByRole('button',{name:label,exact:true}).click();
      }
      await page.locator('main[data-view='+view+']').waitFor();
    }
    for(const [group,label,view] of [
      ['colecao','Álbuns','albuns'],['colecao','Coleção','colecao'],['explorar','Expedição','expedition'],
      ['jogar','Quiz','quiz'],['loja','Pacotes','pacotes']
    ]){
      if(mobile&&view==='albuns'){
        await page.locator('.cs-shortcut').scrollIntoViewIfNeeded();
        await page.evaluate(()=>window.scrollTo(0,220));
        assert.ok(await page.evaluate(()=>window.scrollY>0));
      }
      await go(group,label,view);
      if(view==='albuns')assert.equal(await page.evaluate(()=>window.scrollY),0);
      assert.deepEqual(await page.locator(homeOnly).evaluateAll(els=>els.map(el=>el.className)),[],view+' at '+width);
      await go('hoje','Hoje','hoje');
      for(const sel of ['.wl-highlights','.wl-record','.today-goal','.cs-shortcut'])
        assert.equal(await page.locator(sel).count(),1,sel+' on return from '+view);
    }
  }
  console.log('Today cover, album goal and studio are exclusive to Today across ten round trips.');
  await page.route('**/rabo-branco.webp',route=>route.abort());
  await page.setViewportSize({width:390,height:844});
  const feedReadsBeforeProtected=await page.evaluate(()=>window.feedReads);
  await page.evaluate(()=>window.mountShell("pt","protected"));
  await page.locator('[data-protected-today=true]').waitFor();
  const protectedWelcome=page.locator('.wl-welcome-dialog');
  // about:blank test harness may lack persistent storage. Dismiss the normal
  // onboarding if it reappears when the fixture account mode is remounted.
  if(await protectedWelcome.isVisible()){
    await protectedWelcome.getByRole('button',{name:'Fechar apresentação'}).click();
    await protectedWelcome.waitFor({state:'hidden'});
  }
  assert.equal(await page.locator('.atlas-strip button').count(),4);
  assert.equal(await page.locator('.atlas-strip [data-group=loja]').count(),0);
  assert.equal(await page.getByText('Moedas',{exact:true}).count(),0);
  assert.equal(await page.locator('.wl-news-dialog').count(),0);
  assert.equal(await page.evaluate(()=>window.feedReads),feedReadsBeforeProtected);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.setViewportSize({width:1280,height:900});
  assert.equal(await page.locator('.atlas-list [data-group=loja]').count(),0);
  // The protected route mounts the real deterministic learning screen, not FieldExpedition.
  await page.setViewportSize({width:390,height:844});
  await page.locator('.today-activity').filter({hasText:'Trilhas de conhecimento'}).getByRole('button').click();
  const trails=page.locator('[data-naturalist-progress=list]');
  await trails.waitFor();
  await trails.locator('select').selectOption('Pampa');
  await trails.getByText('Lobo de teste',{exact:true}).waitFor();
  assert.equal(await trails.getByRole('button',{name:'Estudar',exact:true}).count(),1);
  assert.equal(await trails.getByText('Em revisão',{exact:true}).count(),1);
  await trails.getByRole('button',{name:'Estudar',exact:true}).click();
  const lesson=page.locator('[data-naturalist-progress=lesson]');
  await lesson.waitFor();
  await lesson.getByText('Fotógrafo de teste',{exact:false}).waitFor();
  assert.ok(await lesson.getByRole('button',{name:'Concluir missão e receber carta'}).isDisabled());
  assert.equal(await page.evaluate(()=>window.missionCalls.filter(c=>c.p_action==="claim").length),0);
  await lesson.getByRole('radio',{name:'Other animalis',exact:true}).check();
  await lesson.getByRole('radio',{name:'Fixtureidae',exact:true}).check();
  await lesson.getByRole('button',{name:'Concluir missão e receber carta'}).click();
  await lesson.getByRole('status').filter({hasText:'Revise a ficha'}).waitFor();
  await lesson.getByRole('radio',{name:'Fixture animalis',exact:true}).check();
  await lesson.getByRole('button',{name:'Concluir missão e receber carta'}).click();
  await lesson.getByRole('status').filter({hasText:'A ficha foi atualizada'}).waitFor();
  assert.ok(await lesson.getByRole('button',{name:'Concluir missão e receber carta'}).isDisabled());
  assert.equal(await page.evaluate(()=>window.missionCalls.filter(c=>c.p_action==="claim").length),2);
  await lesson.getByRole('radio',{name:'Fixture animalis',exact:true}).check();
  await lesson.getByRole('radio',{name:'Fixtureidae',exact:true}).check();
  await lesson.getByRole('button',{name:'Concluir missão e receber carta'}).click();
  await page.locator('[data-naturalist-progress=complete]').waitFor();
  assert.equal(await page.evaluate(()=>window.missionCalls.filter(c=>c.p_action==="claim").length),3);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.getByRole('button',{name:'Continuar explorando'}).click();
  await trails.getByText('No acervo',{exact:true}).waitFor();
  await page.setViewportSize({width:1280,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  // Full family UX: separate guardian/child fixture accounts; no real provider or users.
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>window.mountFamily("guardian"));
  const familyPanel=page.locator('[data-family-panel=true]');
  await familyPanel.getByRole('button',{name:'Gerar convite'}).click();
  await familyPanel.getByText('A'.repeat(32),{exact:true}).waitFor();
  await page.evaluate(()=>window.mountFamily("child"));
  await page.getByLabel('Sua data de nascimento').fill('2013-06-01');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  const familyGate=page.locator('[data-family-gate=true]');
  await familyGate.waitFor();
  assert.equal(await page.locator('[data-family-game=true]').count(),0);
  assert.equal(await familyGate.getByRole('button',{name:'Gerar convite'}).count(),0);
  await familyGate.getByLabel('Código do responsável').fill('A'.repeat(32));
  await familyGate.getByRole('button',{name:'Solicitar vínculo'}).click();
  await familyGate.getByText('Aguardando comprovação do vínculo legal',{exact:true}).waitFor();
  assert.equal(await page.locator('[data-family-game=true]').count(),0);
  await page.evaluate(()=>window.setFamilyState("awaiting_confirmation"));
  await familyGate.getByText('Aguardando confirmação do responsável',{exact:true}).waitFor();
  assert.equal(await familyGate.getByRole('button',{name:'Confirmar autorização'}).count(),0);
  await page.evaluate(()=>window.mountFamily("guardian"));
  await familyPanel.getByRole('button',{name:'Revisar autorização'}).click();
  await familyPanel.getByRole('button',{name:'Ler termos e privacidade'}).click();
  await familyPanel.getByText('Fixture privacy and terms').waitFor();
  assert.ok(await familyPanel.getByRole('button',{name:'Confirmar autorização'}).isDisabled());
  await familyPanel.getByRole('checkbox').check();
  await familyPanel.getByRole('button',{name:'Confirmar autorização'}).click();
  await familyPanel.getByText('Autorização ativa',{exact:true}).waitFor();
  await page.evaluate(()=>window.mountFamily("child"));
  await page.locator('[data-family-game=true]').waitFor();
  await page.evaluate(()=>window.setFamilyState("paused"));
  await familyGate.waitFor();
  await familyGate.getByText('Autorização suspensa',{exact:true}).waitFor();
  assert.equal(await page.locator('[data-family-game=true]').count(),0);
  await familyGate.getByRole('button',{name:'Retirar autorização ou cancelar pedido'}).click();
  await familyGate.getByRole('button',{name:'Confirmar retirada'}).click();
  await familyGate.getByText('Autorização retirada. O acervo permanece preservado.',{exact:true}).waitFor();
  assert.equal(await page.locator('[data-family-game=true]').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await page.evaluate(()=>window.familyCalls.filter(c=>c.name==="app_family_confirm_request").length),1);
  assert.equal(await page.evaluate(()=>window.familyCalls.find(c=>c.name==="app_accept_terms_v2").args.p_parental),false);
  console.log("Chromium: separate guardian/child sessions, pending invite, explicit confirmation, revocation and fail-closed consent UI passed (mock backend).");
  await page.evaluate(()=>window.mountOffline());
  await page.locator('[data-loaded=true] .wl-highlights').waitFor();
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText('Jaguarundi',{exact:true}).waitFor();
  await feed.locator('img').evaluate(el=>el.decode());
  assert.match(await feed.locator('figcaption').innerText(),/Felipe Peters/);
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText('Zorrilho').waitFor();
  assert.equal(await feed.locator('img').count(),1);
  console.log('Chromium: authenticated shell fixture, editorial highlights, access restrictions, desktop disclosure, PT/EN and both themes');
  // Support cosmetics are local preview only; exercise the actual component in Chromium.
  await page.addScriptTag({content:from('function SupportInsignia(','function SobreTab(')});
  for(const width of [320,390,768,1280]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(()=>window.testRoot.render(React.createElement(ApoiadorTab,{lang:'pt',allowed:true})));
   const support=page.getByRole('region',{name:'Identidades de apoio'});
   await support.waitFor();
   for(const name of ['Semente','Broto','Guardião','Patrono']){
    const button=support.getByRole('button',{name:'Visualizar '+name,exact:true});
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.equal(await support.locator('button[aria-pressed=true]').count(),1);
    await support.locator('[aria-live=polite]').getByText(name,{exact:true}).waitFor();
   }
   assert.equal(await support.locator('svg').count(),5);
   // Check the actual SVG paint definitions, not just the React element count.
   assert.equal(await support.locator('svg').evaluateAll(svgs=>svgs.every(svg=>{
    const shape=svg.querySelector(':scope > path'),bounds=svg.getBoundingClientRect();
    if(!shape||bounds.width<48||bounds.height<48)return false;
    return ['fill','stroke'].every(attr=>{
     const value=shape.getAttribute(attr)||'',match=value.match(/^url\(#(.+)\)$/);
     return !!match&&!!document.getElementById(match[1])&&svg.contains(document.getElementById(match[1]));
    });
   })),true);
   const seed=support.getByRole('button',{name:'Visualizar Semente',exact:true});
   await seed.focus();
   await seed.press('Enter');
   assert.equal(await seed.getAttribute('aria-pressed'),'true');
   fs.mkdirSync('qa-support-screens',{recursive:true});
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.screenshot({path:'qa-support-screens/support-pt-'+width+'.png',fullPage:true,animations:'disabled'});

   assert.equal(await support.locator('a,form,input').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await page.evaluate(()=>window.testRoot.render(React.createElement(ApoiadorTab,{lang:'en',allowed:true})));
  await page.getByRole('button',{name:'Preview Patron',exact:true}).waitFor();
  await page.evaluate(()=>window.testRoot.render(React.createElement(ApoiadorTab,{lang:'en',allowed:false})));
  await page.getByRole('region',{name:'Support identities'}).waitFor({state:'detached'});
  console.log('Chromium: support preview, four tiers, four viewport widths, PT/EN and permission revocation.');
  assert.deepEqual(errors,[]);
  console.log('Chromium: five mobile destinations, More menu, welcome accessibility, and Play mode selector passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
