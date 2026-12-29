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
const welcome=from('function WelcomeDialog(','function Main(');
const contact=from('function GameContact(','const atlasIcons=');
const game=from('async function emaeSessionMatches(','async function encyclopediaCatalog(')
 +from('function useMatchOwner(','function WeeklyFieldCase(')
 +from('function JogarTab(','\nfunction usePublishedNews(');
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
    ${read('field-sprites.js')}
    ${from('function Avatar(props)','function PixelCharacter(props)')}
   ${icons}
   ${welcome}
   ${contact}
   ${game}
   const cards=Array.from({length:5},(_,index)=>({card_id:'card-'+index,owner_id:'qa',common_name:'Espécie '+index,attributes:{}}));
   const db={auth:{getSession:async()=>({data:{session:{user:{id:'qa'}}}})},
     from:()=>({select:()=>({order:()=>Promise.resolve({data:cards})})})};
   const biomeOptions=()=>[],filterCards=items=>items;
   function SelectedRow({ids}){return h('div',{className:'selected-row'},ids.length+' / 5')}
   function FilterBar(){return h('div',{className:'test-filter-bar'})}
   function PickCard({c,onClick,selected}){return h('button',{type:'button',onClick,'aria-pressed':selected},c.common_name)}
   function FieldGuide(){return h('div',{id:'friendly-mode'},'Amistoso')}
   function RankedTab(){return h('div',{id:'ranked-mode'},'Ranqueada')}
   function GameDemo(){return h('div',{className:'revista-shell'},h('main',{className:'revista-page','data-view':'jogar'},h(JogarTab,{playerId:'qa',lang:'pt',onChanged:()=>{},canRanked:true,showRanked:true})))}
   const labels={tab_hoje:'Hoje',nav_colecao:'Coleção',nav_jogar:'Jogar',nav_loja:'Loja',nav_mais:'Mais',tab_trilhas:'Trilhas',tab_especies:'Enciclopédia',tab_quiz:'Quiz',tab_jogar:'Desafios',tab_caderno:'Caderno de Campo',tab_colecao:'Coleção',tab_albuns:'Álbuns',tab_pacotes:'Pacotes',tab_loja:'Cosméticos',tab_apoiador:'Apoio',tab_instrucoes:'Instruções',tab_conquistas:'Conquistas',tab_ranking:'Ranking',tab_conta:'Conta',tab_feedback:'Feedback',tab_sobre:'Sobre',tab_admin:'Admin'};
   const items=[{type:'tab',key:'hoje'},{type:'group',key:'colecao',items:[{key:'colecao'},{key:'albuns'},{key:'especies'}]},{type:'group',key:'jogar',items:[{key:'trilhas'},{key:'quiz'},{key:'jogar'},{key:'caderno'}]},{type:'group',key:'loja',items:[{key:'pacotes'},{key:'loja'},{key:'apoiador'}]},{type:'group',key:'mais',items:[{key:'instrucoes'},{key:'conquistas'},{key:'ranking'},{key:'conta'},{key:'feedback'},{key:'sobre'}]}];
   function NavDemo(){const [current,setCurrent]=useState('hoje');return h('div',{className:'revista-shell wl-book'},h('nav',{className:'atlas-nav'},h(AtlasMobile,{items,current,pick:setCurrent,label:key=>labels[key]||key,badges:{},en:false})))}
   function WelcomeDemo(){const [open,setOpen]=useState(false),[route,setRoute]=useState('');return h(React.Fragment,null,h('button',{id:'welcome-launch',onClick:()=>setOpen(true)},'Abrir apresentação'),h('span',{id:'welcome-route'},route),open&&h(WelcomeDialog,{lang:'pt',onClose:()=>setOpen(false),onInstructions:()=>{setRoute('instrucoes');setOpen(false)}}))}
  `;
  await page.addScriptTag({content:harness});
  await page.evaluate(()=>{window.testRoot=ReactDOM.createRoot(document.getElementById('root'));window.testRoot.render(React.createElement(NavDemo))});
  await page.locator('.atlas-strip button').first().waitFor({timeout:4000});
  const primary=await page.locator('.atlas-strip button').allTextContents();
  assert.deepEqual(primary,['Hoje','Coleção','Jogar','Loja','Mais']);
  assert.equal(await page.locator('.atlas-strip button').count(),5);
  assert.equal(await page.locator('.atlas-mobile-tools button').count(),0);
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
  const dialog=page.getByRole('dialog',{name:'Que bom ter você aqui!'});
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
  // Exercise the contact links in the real document cascade.
  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:844});
    for(const theme of ['light','dark']){
      for(const lang of ['pt','en']){
        await page.evaluate(({theme,lang})=>{
          const h=React.createElement;
          document.documentElement.dataset.theme=theme;
          window.testRoot.render(h('div',{className:'revista-shell wl-book'},h('main',{className:'revista-page','data-view':'feedback'},
            h('section',{className:'ea-help'},h(GameContact,{key:theme+lang,lang,onNavigate:()=>{}})))));
        },{theme,lang});
        await page.getByText(lang==='en'?'About and credits':'Sobre e créditos',{exact:true}).click();
        const button=page.getByRole('button',{name:lang==='en'?'About the project':'Sobre o projeto',exact:true});
        await button.waitFor();
        const email=page.locator('.ea-contact-link');
        assert.equal(await email.getAttribute('href'),'mailto:contato@wildlens.com.br');
        assert.ok((await email.boundingBox()).height>=44);
        assert.ok((await button.boundingBox()).height>=44);
        await button.focus();
        assert.equal(await button.evaluate(el=>document.activeElement===el),true);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
    }
  }
  console.log('Chromium: contact links and focus in PT/EN, light/dark, 320/390/1280px');
  // Mount the authenticated shell with isolated account and editorial fixtures.
  const highlights=from('const headerPhotos =','function WildLensWordmark(');
  const shell=from('function AtlasNav(','function InstructionsTab(');
  const main=from('function Main(','function AuthCallback(');
  const news=from('function newsCatColor(','function readWildLensTheme(');
  await page.addScriptTag({content:`
   (()=>{
    ${read('field-reward-art.js')}
    ${read('field-rewards.js')}
    ${highlights}
    ${shell}
    ${news}
    ${main}
    const MOTTO="Conhecer para conservar";
    const useFieldWeather=()=>null;
    const AccessPending=()=>null,AlphaWelcome=()=>null,AlbumGoalToday=()=>h('section',{className:'panel today-goal'},h('h3',null,'Meu objetivo'),h('strong',null,'Fauna do Pantanal'),h('progress',{max:10,value:6}),h('button',{className:'ghost'},'Ver álbum / alterar meta')),DiscoveryDiaryHub=()=>null;
    ${from('function LangToggle(','function NavGroup(')}
    const FieldAlbums=()=>h('h1',{style:{minHeight:'200vh'}},'Meu álbum'),SpeciesTab=()=>h('h1',null,'Enciclopédia');
    const NotebookCollection=({children})=>children,HomeTab=()=>h('h1',null,'Acervo');
    const QuizTab=()=>h('h1',null,'Quiz'),PackShop=()=>h('h1',null,'Pacotes');
    const HojeTab=({posts})=>h("section",{className:"today-dashboard",style:{minHeight:"100vh"}},h(NewsTab,{posts,lang:"pt"}));
    const tr=(lang,k)=>({tab_hoje:"Hoje",hi:"Olá, ",coins:"Moedas",knowledge:"Conhecimento",signout:"Sair",nav_jogar:"Jogar",nav_colecao:"Coleção",nav_loja:"Loja",nav_mais:"Mais"})[k]||labels[k]||k;
    window.mountJourney=lang=>window.testRoot.render(h('div',{className:'wl-book'},
      h('main',{className:'revista-page','data-view':'jornada'},
        h(PlayerJourney,{lang,userId:'qa'},h(AlbumGoalToday)))));
    window.WildLensCards={Shortcut:()=>h('button',{className:'cs-shortcut'},'Estúdio de cartas')};
    window.feedReads=0;
    window.mountOffline=()=>{
      function Offline(){
        const posts=usePublishedNews("qa",true,true);
        return h("div",{"data-loaded":posts!==null},h(JournalCover,{posts,lang:"pt"}));
      }
      // Use a fresh URL so a decoded image from the previous view cannot bypass the failure.
      headerPhotos.find(photo=>photo.preview.endsWith('/rabo-branco.webp')).preview+='?offline=1';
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
    const db={
      rpc:async name=>({data:name==="app_my_access"?{show_purchases:false}:null}),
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
    window.mountShell=lang=>window.testRoot.render(h(Main,{session:{user:{id:"qa"}},lang,setLang:()=>{}}));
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
        assert.equal(await page.locator('.cs-shortcut,.wl-entries,.today-goal').count(),0);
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
    const player=page.locator('.ea-nav-head .ea-player');
    assert.equal(await menu.locator('.ea-player, .fs-avatar').count(),0);
    await player.waitFor();
    const portrait=await player.locator('canvas').boundingBox();
    assert.ok(portrait.width>=36 && portrait.width===portrait.height,'undistorted avatar');
    assert.ok(await player.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.equal(await menu.locator('.wl-prefs button:visible').count(),3);
  }
  await checkPlayer(nav);
  await page.setViewportSize({width:320,height:680});
  await page.locator('.atlas-strip [data-group=mais]').click();
  const sheet=page.locator('dialog.atlas-flyout[open]');
  await checkPlayer(sheet);
  await page.keyboard.press('Escape');
  await sheet.waitFor({state:'hidden'});
  await page.setViewportSize({width:1440,height:844});
  assert.equal(await nav.locator('[data-group=explorar]').count(),0);
  await nav.locator('[data-group=colecao]').click();
  await nav.locator('[data-group=loja]').click();
  assert.equal(await nav.locator('section>div:visible').count(),1);
  assert.equal(await nav.getByRole('button',{name:'Mercado'}).count(),0);
  await nav.locator('.wl-fold').click();
  assert.ok(await page.locator('.ea-player canvas').isVisible());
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
        if(group==='hoje'){
          assert.equal(await sheet.count(),0,'Home must not open a menu');
          assert.equal(await page.locator('.atlas-strip [data-group=hoje]').getAttribute('aria-haspopup'),null);
        }else await sheet.getByRole('button',{name:label,exact:true}).click();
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
      ['colecao','Álbuns','albuns'],['colecao','Coleção','colecao'],['colecao','Enciclopédia','especies'],
      ['jogar','Quiz','quiz'],['loja','Pacotes','pacotes']
    ]){
      if(mobile&&view==='albuns'){
        await page.locator('.today-dashboard').scrollIntoViewIfNeeded();
        await page.evaluate(()=>window.scrollTo(0,220));
        assert.ok(await page.evaluate(()=>window.scrollY>0));
      }
      await go(group,label,view);
      if(view==='albuns')assert.equal(await page.evaluate(()=>window.scrollY),0);
      assert.deepEqual(await page.locator(homeOnly).evaluateAll(els=>els.map(el=>el.className)),[],view+' at '+width);
      await go('hoje','Hoje','hoje');
      assert.equal(await page.locator('.wl-record,.today-goal,.cs-shortcut').count(),0);
      for(const sel of ['.wl-highlights','.today-dashboard'])
        assert.equal(await page.locator(sel).count(),1,sel+' on return from '+view);
    }
  }
  for(const width of [320,360,390,430,768,851,1024,1440]){
    await page.setViewportSize({width,height:844});
    for(const lang of ['pt','en']){
      await page.evaluate(lang=>window.mountJourney(lang),lang);
      await page.locator('main[data-view=jornada] .wl-record').waitFor();
      assert.equal(await page.locator('.today-goal').count(),1);
      assert.equal(await page.locator('.wl-highlights,.today-dashboard').count(),0);
      const shortcut=await page.locator('.cs-shortcut').boundingBox();
      assert.ok(shortcut.x+shortcut.width<=width+1,'studio shortcut width '+width);
    }
  }
  console.log('Cover and tasks stay on Home across ten round trips. Goal and studio stay in My journey.');
  let interrupted=false;
  await page.route(/\/rabo-branco\.webp\?offline=1$/,route=>{interrupted=true;return route.abort()});
  await page.evaluate(()=>window.mountOffline());
  await page.locator('[data-loaded=true] .wl-highlights').waitFor();
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText('Jaguarundi',{exact:true}).waitFor();
  await feed.locator('img').evaluate(el=>el.decode());
  assert.ok(interrupted,'The unavailable photograph was requested');
  assert.match(await feed.locator('figcaption').innerText(),/Felipe Peters/);
  await feed.getByRole('button',{name:'Próximo destaque'}).click();
  await feed.getByText('Zorrilho').waitFor();
  assert.equal(await feed.locator('img').count(),1);
  console.log('Chromium: authenticated shell fixture, editorial highlights, access restrictions, desktop disclosure, PT/EN and both themes');
  assert.deepEqual(errors,[]);
  console.log('Chromium: five mobile destinations, More menu, welcome accessibility, and Play mode selector passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
