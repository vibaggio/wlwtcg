const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=read('app.min.js'),notebook=read('field-notebook.js');
const from=(source,start,end)=>{const i=source.indexOf(start),j=source.indexOf(end,i+start.length);assert.ok(i>=0&&j>i,start);return source.slice(i,j)};
const species=from(app,'async function emaeSessionMatches(','async function encyclopediaCatalog(')
 +from(app,'function projectEncyclopediaPhotos(','function QuizTab(');
const collection=from(notebook,'function NotebookCollection(','function notebookDetails(');
const journey=from(read('field-journal.js'),'function calculateNaturalistJourney(','function FieldAlbums(');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.route('http://wildlens.test/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div>'}));
  await page.goto('http://wildlens.test/');
  for(const file of ['styles.css','field-journal.css','field-notebook.css','clean-interface.css','app-experience.css','emae/enciclopedia-ra04.css'])await page.addStyleTag({content:read(file)});
  for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
  await page.addScriptTag({content:read('emae/enciclopedia-ra04.js')});
  const harness=`
   const {useState,useEffect}=React,h=React.createElement;
   window.EmaeAcervo={Shelf:()=>h('strong',null,'Apoios')};
   const NotebookView=React.createContext(null);
   ${collection}
   ${species}
   ${journey}
   const calls=[];window.rpcCalls=calls;
   const client={rpc:async(name)=>{calls.push(name);await new Promise(resolve=>setTimeout(resolve,35));return {data:[{card_id:'card-1',species_id:'ariranha',habitats:['Rio','Lagoa'],ability:'search'}],error:null}}};
   const photo='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
   const catalog=[
    {species_id:'ariranha',common_name:'Ariranha',scientific_name:'Pteronura brasiliensis',family:'Mustelidae',biomes:['Pantanal'],primary_biome:'Pantanal',conservation_status:'EN',description:'Predadora semiaquática de rios e áreas úmidas.',photos:[{id:'p1',src:photo,credit:'João Fotógrafo'}],attribute_ranges:{mass:{min:22,max:35,unit:'kg',display_name:'Massa'}}},
    {species_id:'capivara',common_name:'Capivara',scientific_name:'Hydrochoerus hydrochaeris',family:'Caviidae',biomes:['Pantanal'],primary_biome:'Pantanal',conservation_status:'LC',description:'Roedor semiaquático e social.',photos:[],attribute_ranges:{}},
    {species_id:'long-name',common_name:'Espécie de nome muito comprido para testar a quebra de linha no celular',scientific_name:'Species longissima',family:'Testidae',biomes:['Cerrado'],primary_biome:'Cerrado',conservation_status:'DD',description:'Descrição de teste.',photos:[],attribute_ranges:{}}
   ];
   const progressRows=[
    {species_id:'ariranha',owned_count:2,all_rarities:false,n_comum:1,n_incomum:1,n_rara:0,n_lendaria:0,best_float:.8},
    {species_id:'capivara',owned_count:0,all_rarities:false,n_comum:0,n_incomum:0,n_rara:0,n_lendaria:0}
   ];
   const db={auth:{getSession:async()=>({data:{session:{user:{id:'qa-user'}}}})},rpc:async(name)=>({data:name==='app_my_progress'?progressRows:[],error:null}),from:()=>({select:()=>Promise.resolve({data:[{species_id:'ariranha',primary_biome:'Pantanal'},{species_id:'capivara',primary_biome:'Pantanal'}],error:null})})};
   const encyclopediaCatalog=async()=>({data:catalog,error:null});
   const biomeStyle=value=>({s:value,c:value==='Pantanal'?'#28634a':'#806b42'});
   const conservLabel=value=>({EN:'Em perigo',LC:'Pouco preocupante',DD:'Dados insuficientes'}[value]||value);
   const rarityLabel=value=>({comum:'Comum',incomum:'Incomum',rara:'Rara',lendaria:'Lendária'}[value]||value);
   const RARITY={comum:{color:'#9aa0a6'},incomum:{color:'#3c9d72'},rara:{color:'#3979ba'},lendaria:{color:'#d1a348'}};
   const ATTR_ORDER=['mass'];
   const attrUnitLabel=(key,unit)=>unit||'';
   const AttrIcon=({title})=>h('span',null,title||'Atributo');
   const EncyclopediaPhotos=({species})=>h('div',{className:'test-photo-gallery'},(species.photos||[]).map(photo=>h('span',{key:photo.id},photo.credit||'Sem crédito')));
   const FieldEcologyNote=({card,lang})=>h('details',{className:'field-ecology-note'},h('summary',null,lang==='en'?'In nature':'Na natureza'),h('p',null,card.common_name+' · perfil ecológico de teste'));
   function ModeProbe(){const view=React.useContext(NotebookView);return h('p',{id:'mode-probe','data-mode':view?'campo':'super'},view?(view.equilibrio?'Equilíbrio':'invalid')+' · '+view.lang:'Super Trunfo')}
   function CollectionDemo(){return h(NotebookCollection,{client,userId:'qa-user',lang:'pt'},h(ModeProbe))}
   function SpeciesDemo(){const [target,setTarget]=useState(''),[route,setRoute]=useState('');return h('div',null,h(SpeciesTab,{lang:'pt',ownerId:'qa-user',target,setTarget,onNavigate:setRoute}),h('span',{id:'species-route'},route))}
  `;
  await page.addScriptTag({content:harness});
  await page.evaluate(()=>{window.root=ReactDOM.createRoot(document.getElementById('root'));window.root.render(React.createElement(CollectionDemo))});
  await page.getByRole('button',{name:'Equilíbrio'}).click();
  await page.getByText('Equilíbrio · pt',{exact:true}).waitFor();
  assert.equal(await page.locator('#mode-probe').getAttribute('data-mode'),'campo');
  assert.equal(await page.evaluate(()=>localStorage.getItem('wl_collection_view_qa-user')),'campo');
  assert.equal(await page.locator('.wl-collection-view .notebook-view-switch button[aria-pressed=true]').textContent(),'Equilíbrio');
  await page.evaluate(()=>window.root.unmount());
  await page.evaluate(()=>{window.root=ReactDOM.createRoot(document.getElementById('root'));window.root.render(React.createElement(CollectionDemo))});
  await page.getByText('Equilíbrio · pt',{exact:true}).waitFor();
  assert.equal(await page.locator('#mode-probe').getAttribute('data-mode'),'campo','saved card view should survive leaving and reopening Collection');
  await page.getByRole('button',{name:'Super Trunfo'}).click();
  assert.equal(await page.locator('#mode-probe').getAttribute('data-mode'),'super');
  assert.equal(await page.evaluate(()=>localStorage.getItem('wl_collection_view_qa-user')),'super');
  await page.evaluate(()=>window.root.unmount());
  await page.evaluate(()=>{window.root=ReactDOM.createRoot(document.getElementById('root'));window.root.render(React.createElement(SpeciesDemo))});
  await page.getByRole('button',{name:/Ariranha/}).waitFor();
  assert.equal(await page.locator('.wl-species-filters').evaluate(el=>el.open),false,'advanced filters start collapsed');
  assert.equal(await page.locator('.wl-species-science').count(),0);
  await page.getByRole('button',{name:/Ariranha/}).click();
  await page.locator('.wl-species-thumb figcaption').getByText('João Fotógrafo',{exact:true}).waitFor();
  await page.locator('.ex-nature').getByText('Em perigo',{exact:true}).waitFor();
  await page.getByText('Na natureza',{exact:true}).waitFor();
  assert.equal(await page.locator('.wl-species-science .ex-game details').evaluate(el=>el.open),false,'scientific and collection statistics start collapsed');
  await page.getByRole('region',{name:'Dados científicos e coleção'}).waitFor();
  await page.getByText('Minha coleção',{exact:true}).click();
  await page.getByText('A raridade da carta não indica o risco de extinção da espécie.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Quero encontrar'}).click();
  await page.getByRole('button',{name:'Ver minha meta'}).waitFor();
  await page.getByRole('button',{name:'Ver minha meta'}).click();
  assert.equal(await page.locator('#species-route').textContent(),'hoje');
  console.log('Collection browser: search species input is present.');
  await page.locator('input[type=search][aria-label="Buscar espécies"]').fill('Capivara');
  await page.getByRole('button',{name:/Capivara/}).waitFor();
  assert.equal(await page.locator('.wl-species-card').count(),1);
  console.log('Collection browser: clear species search.');
  await page.locator('input[type=search][aria-label="Buscar espécies"]').fill('');
  await page.locator('.wl-species-filters>summary').click();
  await page.getByLabel('Estado de conservação').selectOption('DD');
  assert.equal(await page.locator('.wl-species-card').count(),1);
  await page.setViewportSize({width:320,height:568});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  await page.setViewportSize({width:768,height:1024});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  await page.setViewportSize({width:1440,height:900});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  // New read-only journey uses the same goal callback and remains collapsed.
  await page.evaluate(()=>{
    window.root.render(React.createElement(NaturalistJourney,{species:catalog,deposits:[{species_id:'ariranha',biome:'Pantanal'}],lang:'pt',target:'',onGoal:key=>window.qaJourneyGoal=key}));
  });
  const journeyPanel=page.locator('.wl-naturalist-journey');
  await journeyPanel.waitFor();
  assert.equal(await journeyPanel.evaluate(el=>el.open),false);
  await journeyPanel.locator('summary').click();
  assert.equal(await journeyPanel.locator('li').count(),2);
  await journeyPanel.getByRole('button',{name:'Definir meta de Pantanal',exact:true}).click();
  assert.equal(await page.evaluate(()=>window.qaJourneyGoal),'biome:Pantanal');
  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:844});
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  }
  await page.evaluate(()=>window.root.render(React.createElement(NaturalistJourney,{species:catalog,deposits:[{species_id:'ariranha',biome:'Pantanal'}],lang:'en',target:'biome:Pantanal',onGoal:()=>{}})));
  await journeyPanel.getByText('Journey through biomes',{exact:true}).waitFor();
  assert.equal(await journeyPanel.getByRole('button',{name:'Set goal for Pantanal',exact:true}).getAttribute('aria-pressed'),'true');
  // Check the actual production cascade at the two forest heroes.
  const luminance=hex=>hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  for(const [theme,width] of [['light',320],['dark',390],['light',1280],['dark',1280]]){
    await page.setViewportSize({width,height:844});
    await page.evaluate(theme=>{
      document.documentElement.dataset.theme=theme;
      document.getElementById('qa-hero-contrast')?.remove();
      const shell=document.createElement('div');shell.id='qa-hero-contrast';shell.className='revista-shell';
      shell.innerHTML='<main class="revista-page" data-view="colecao"><section class="wl-collection-hero"><div class="wl-collection-hero-copy"><span class="wl-eyebrow">ACERVO DE CAMPO</span></div></section></main><main class="revista-page" data-view="albuns"><header class="wl-album-hero"><div><span class="wl-eyebrow">CADERNO DE DESCOBERTAS</span></div></header></main>';
      document.body.append(shell);
    },theme);
    for(const [selector,stops] of [['.wl-collection-hero',['103b30','235a43','337553']],['.wl-album-hero',['153d31','2c624a','397657']]]){
      const label=page.locator('#qa-hero-contrast '+selector+' .wl-eyebrow');
      assert.equal(await label.evaluate(el=>getComputedStyle(el).color),'rgb(240, 255, 239)');
      for(const stop of stops)assert.ok(contrast('f0ffef',stop)>=4.5,selector+' '+stop);
    }
  }
  await page.evaluate(()=>document.getElementById('qa-hero-contrast')?.remove());
  assert.deepEqual(errors,[]);
  const rpcCalls=await page.evaluate(()=>window.rpcCalls);
  assert.equal(rpcCalls.includes('app_field_notebook_cards'),false);
  console.log('Chromium: same-card view switch, user preference persistence, species photos/credits, ecology, conservation, rarity separation, search, filters and 320-1440px layouts passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
