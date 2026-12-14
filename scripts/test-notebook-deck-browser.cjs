const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const luminance=hex=>{
 const rgb=hex.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
};
const contrast=(a,b)=>{
 const rgb=s=>s.match(/[0-9.]+/g).slice(0,3).map(x=>Math.round(Number(x)).toString(16).padStart(2,'0')).join('');
 const x=luminance(rgb(a)),y=luminance(rgb(b));
 return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
};

(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://wildlens.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div class="revista-shell"><main class="revista-page" data-view="caderno"><div id="root"></div></main></div>'}));
 await page.goto('http://wildlens.test/');
 for(const file of ['styles.css','revista.css','clean-interface.css','field-notebook.css'])await page.addStyleTag({content:read(file)});
 for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
 await page.addScriptTag({content:`
 const h=React.createElement,calls=[];
 const card=(card_id,species_id,common_name,serial_number,habitats,ability,alt_art=false,scientific_name=null)=>({card_id,species_id,scientific_name,common_name,serial_number,habitats,ability,alt_art,rarity_tier:alt_art?'lendaria':'comum'});
 const owned=[
  card('cap-original','f33a44b4-1b46-4c93-ac38-5cd4dd8127f6','Capivara',101,['Lagoa','Campo inundável'],'lagoon'),
  card('cap-alt','f33a44b4-1b46-4c93-ac38-5cd4dd8127f6','Capivara',102,['Lagoa','Campo inundável'],'lagoon',true),
  card('otter','62a7d94c-e0a4-44de-a3de-0a1a079d42e9','Ariranha',103,['Rio','Lagoa'],'search'),
  card('coati','qa-generated-coati-id','Quati',104,['Mata ciliar','Campo inundável'],'forest',false,'Nasua nasua'),
  card('rhea','a884369a-358c-4023-8613-b8d8d64c82bd','Ema com nome de exemplo muito comprido',105,['Campo inundável'],'none'),
 ];
 const CardFace=({c,fieldInfo})=>h('div',{className:'tcard',style:{overflowWrap:'anywhere'}},h('strong',null,c.common_name),fieldInfo);
 const CardBack=()=>h('div',null,'Verso');
 const rarityLabel=tier=>tier;
 const loadNotebookObservations=()=>[],mergeRevealed=(a,b)=>a.concat(b),notebookRevealed=()=>[],saveNotebookObservations=()=>{},clearNotebookObservations=()=>{};
 const waiting={code:'ABCDEF012345',waiting:true,me:0,step:0,players:[{name:'QA',hand:{},sites:{},points:0,visited:{}},null]};
 const client={rpc:async(name,args={})=>{
  calls.push({name,args});
  if(name==='app_field_notebook_cards')return {data:owned};
  if(name==='app_field_notebook_room')return {data:waiting};
  throw Error('Unexpected request');
 }};
 `+read('field-notebook-ecology.js')+read('field-notebook.js')+`
 const root=ReactDOM.createRoot(document.getElementById('root'));
 const mount=(lang,userId)=>root.render(h(FieldNotebook,{key:userId,client,userId,lang}));
 const mountPractice=(lang,userId)=>root.render(h(FieldNotebookPractice,{key:userId,client,userId,lang,onNavigate:()=>{}}));
 `});
 const choose=async name=>{
  await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:'Escolher para o baralho',exact:true}).click();
 };
 const mutations=()=>page.evaluate(()=>calls.filter(c=>c.name==='app_field_notebook_room'&&c.args.p_action!=='state'));
 await page.evaluate(()=>mount('pt','synthetic-pt'));
 await page.getByText('0/3 espécies',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Capivara, número 101',exact:true}).waitFor();
 assert.equal(await page.locator('.field-deck-details').evaluate(el=>el.open),false);
 assert.equal(await page.getByRole('button',{name:'Criar sala',exact:true}).isEnabled(),false);
 await choose('Capivara, número 101');
 await page.getByRole('button',{name:'Consultar selecionada: Capivara #101',exact:true}).click();
 await page.locator('.field-ecology-note').waitFor();
 assert.equal(await page.locator('.field-ecology-note').evaluate(el=>el.open),false);
 await page.locator('.field-ecology-note summary').click();
 await page.getByText('Grazadora social de áreas úmidas',{exact:true}).waitFor();
 const sourceLink=page.locator('.field-ecology-sources a').first();
 const sourceColors=await sourceLink.evaluate(el=>({foreground:getComputedStyle(el).color,background:getComputedStyle(el.closest('dialog')).backgroundColor,rel:el.rel,target:el.target}));
 assert.ok(contrast(sourceColors.foreground,sourceColors.background)>=4.5,'ecology source link contrast below WCAG AA: '+JSON.stringify(sourceColors));
 assert.equal(sourceColors.rel,'noopener noreferrer');assert.equal(sourceColors.target,'_blank');
 await page.setViewportSize({width:320,height:568});
 assert.equal(await page.locator('.field-dialog').evaluate(el=>getComputedStyle(el).overflowY),'auto');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'ecology detail horizontal overflow on small phone');
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.locator('.field-ecology-sources a').first().getAttribute('href'),'https://animaldiversity.org/accounts/Hydrochoerus_hydrochaeris/');
 await page.getByRole('button',{name:'Fechar carta',exact:true}).click();
 const serial=page.locator('.field-deck-serial').first();
 for(const theme of ['light','dark']){
  await page.locator('html').evaluate((el,dark)=>dark?el.setAttribute('data-theme','dark'):el.removeAttribute('data-theme'),theme==='dark');
  const colors=await serial.evaluate(el=>({foreground:getComputedStyle(el).color,background:getComputedStyle(el.parentElement).backgroundColor}));
  assert.ok(contrast(colors.foreground,colors.background)>=4.5,'serial number contrast below WCAG AA in '+theme+' theme: '+JSON.stringify(colors));
 }
 await page.locator('html').evaluate(el=>el.removeAttribute('data-theme'));
 await page.getByText('2/4 locais possíveis',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Capivara, foto alternativa, número 102',exact:true}).click();
 await page.getByRole('button',{name:'Trocar a cópia no baralho',exact:true}).click();
 await page.getByRole('button',{name:'Consultar selecionada: Capivara #102',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Consultar selecionada: Capivara #101',exact:true}).count(),0);
 await page.getByText('1/3 espécies',{exact:true}).waitFor();
 const filter=page.getByRole('combobox',{name:'Local',exact:true});
 await filter.selectOption('missing');
 await page.getByRole('button',{name:'Capivara, foto alternativa, número 102',exact:true}).waitFor({state:'detached'});
 assert.equal(await page.getByRole('button',{name:'Ema com nome de exemplo muito comprido, número 105',exact:true}).count(),0);
 await choose('Ariranha, número 103');
 await page.getByText('3/4 locais possíveis',{exact:true}).waitFor();
 await choose('Quati, número 104');
 await page.getByRole('button',{name:'Consultar selecionada: Quati #104',exact:true}).click();
 await page.locator('.field-ecology-note summary').click();
 await page.getByText('Forrageador onívoro diurno',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Fechar carta',exact:true}).click();
 await page.getByText('3/3 espécies',{exact:true}).waitFor();
 await page.getByText('4/4 locais possíveis',{exact:true}).waitFor();
 await page.getByText('Até 3 em campo',{exact:true}).waitFor();
 await page.getByText('Nenhuma carta encontrada com estes filtros.',{exact:true}).waitFor();
 await page.locator('.field-deck-details summary').press('Enter');
 await page.getByText('Grupo familiar: 3 espécies compatíveis',{exact:true}).waitFor();
 assert.equal(await page.locator('.field-deck-sites li').filter({hasText:'Lagoa'}).getByText('2/3',{exact:true}).count(),1);
 assert.equal(await page.locator('.field-deck-sites li').filter({hasText:'Campo inundável'}).getByText('com apoio',{exact:false}).count(),0);
 for(const width of [320,360,390,768,1366]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.locator('.field-deck-guide').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'deck guide overflow at '+width);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'page overflow at '+width);
 }
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Consultar selecionada: Quati #104',exact:true}).press('Enter');
 await page.getByRole('button',{name:'Remover do baralho',exact:true}).click();
 await page.getByText('2/3 espécies',{exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Criar sala',exact:true}).isEnabled(),false);
 await choose('Quati, número 104');
 await filter.selectOption('Lagoa');
 await page.getByRole('checkbox',{name:'Fotos alternativas',exact:true}).check();
 assert.equal(await page.locator('.field-card-grid .field-tile').count(),1);
 await page.getByRole('searchbox',{name:'Buscar espécie',exact:true}).fill('Ariranha');
 await page.getByText('Nenhuma carta encontrada com estes filtros.',{exact:true}).waitFor();
 assert.deepEqual(await mutations(),[]);
 await page.getByRole('button',{name:'Criar sala',exact:true}).click();
 await page.getByText('Convide outro jogador',{exact:true}).waitFor();
 assert.deepEqual((await mutations()).map(x=>x.args),[{p_action:'create',p_cards:['cap-alt','otter','coati']}]);
 await page.evaluate(()=>mount('en','synthetic-en'));
 await page.getByText('0/3 species',{exact:true}).waitFor();
 await page.getByRole('combobox',{name:'Site',exact:true}).waitFor();
 await choose('Capivara, número 101');await choose('Ariranha, número 103');await choose('Quati, número 104');
 await page.getByRole('button',{name:'Inspect selected: Capivara #101',exact:true}).click();
 await page.locator('.field-ecology-note summary').click();
 await page.getByText('Social wetland grazer',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Fechar carta',exact:true}).click();
 await page.getByText('4/4 possible sites',{exact:true}).waitFor();
 await page.locator('.field-deck-details summary').click();
 await page.getByText('Family group: 3 compatible species',{exact:true}).waitFor();
 await page.getByRole('textbox',{name:'Código da sala',exact:true}).fill('abcdef012345');
 await page.getByRole('button',{name:'Entrar na sala',exact:true}).click();
 await page.getByText('Convide outro jogador',{exact:true}).waitFor();
 assert.deepEqual((await mutations()).map(x=>x.args),[{p_action:'create',p_cards:['cap-alt','otter','coati']},{p_action:'join',p_cards:['cap-original','otter','coati'],p_code:'ABCDEF012345'}]);
 const onlineCalls=await page.evaluate(()=>calls.filter(c=>c.name==='app_field_notebook_room').length);
 await page.evaluate(()=>mountPractice('pt','synthetic-practice'));
 const practice=page.locator('[data-notebook-practice]');
 await practice.getByRole('button',{name:'Capivara #101',exact:true}).click();
 await practice.getByRole('button',{name:'Capivara #102',exact:true}).click();
 await practice.getByRole('button',{name:'Ariranha #103',exact:true}).click();
 assert.ok(await practice.getByRole('button',{name:'Iniciar treino'}).isDisabled());
 await practice.getByRole('button',{name:'Quati #104',exact:true}).click();
 assert.equal(await practice.getByRole('button',{name:'Criar sala',exact:true}).count(),0);
 assert.equal(await practice.getByRole('button',{name:'Entrar na sala',exact:true}).count(),0);
 await practice.getByRole('button',{name:'Iniciar treino'}).click();
 await practice.getByText('Dia 1/5',{exact:true}).waitFor();
 await practice.getByRole('button',{name:'Capivara',exact:true}).click();
 await practice.getByRole('button',{name:'Jogar em Lagoa',exact:true}).click();
 const lagoon=practice.locator('.field-site').filter({has:page.getByRole('heading',{name:'Lagoa',exact:true})});
 await lagoon.getByRole('button',{name:'Associar apoio',exact:true}).click();
 await practice.getByText('Dia 2/5',{exact:true}).waitFor();
 await lagoon.getByRole('button',{name:'Fotografar',exact:true}).click();
 await practice.getByText('3 pontos',{exact:true}).waitFor();
 assert.ok(await lagoon.getByRole('button',{name:'Fotografar',exact:true}).isDisabled());
 for(let i=0;i<7;i++)await practice.getByRole('button',{name:'Passar ação',exact:true}).click();
 await practice.getByText('Treino concluído',{exact:true}).waitFor();
 await practice.getByText('3 pontos',{exact:true}).waitFor();
 await practice.getByRole('button',{name:'Treinar novamente',exact:true}).click();
 await practice.getByRole('button',{name:'Iniciar treino',exact:true}).waitFor();
 for(const width of [320,390,768,1366]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'practice overflow at '+width);
 }
 assert.equal(await page.evaluate(()=>calls.filter(c=>c.name==='app_field_notebook_room').length),onlineCalls);
 assert.deepEqual(errors,[]);
 console.log('Notebook solo practice: exact card substitution, valid habitat, support, daily bonus, ten actions and no room RPC passed (mock cards).');
 console.log('Notebook preparation: five viewports, exact-card swap/removal, advisory filters, PT/EN guide and preserved room payloads passed (mock backend/card faces).');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
