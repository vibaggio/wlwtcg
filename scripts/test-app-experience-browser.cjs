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
const footer=from('function GameFooter(','const atlasIcons=');
const game=from('function JogarTab(','\nfunction HeaderPhoto()');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setContent('<!doctype html><html><body><main id="root"></main></body></html>');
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
  assert.deepEqual(errors,[]);
  console.log('Chromium: five mobile destinations, More menu, welcome accessibility, and Play mode selector passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
