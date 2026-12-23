const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=read('app.min.js'),journal=read('field-journal.js');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=b?s.indexOf(b,i+1):s.length;assert.ok(i>=0&&j>i);return s.slice(i,j)};
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://wildlens.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div class="revista-shell"><main class="revista-page" data-view="hoje"><div id="root"></div></main></div>'}));
 await page.goto('http://wildlens.test/');
 for(const file of ['styles.css','field-journal.css','revista.css','clean-interface.css'])await page.addStyleTag({content:read(file)});
 for(const pkg of ['react','react-dom'])await page.addScriptTag({path:path.join(process.cwd(),'node_modules',pkg,'umd',pkg+'.production.min.js')});
 await page.addScriptTag({content:`
 const {useState,useEffect}=React,h=React.createElement;
 const calls=[],nav=[];let checked=false,claimed=false;
 const fmtRemaining=()=> '1 min';
 const NewsTab=()=>h('p',null,'Notícia de teste');
 const FIELD_TRAILS={river:['Margem do rio','Riverbank']};
 const db={from:()=>({select:()=>({maybeSingle:async()=>({data:null})})}),rpc:async(name,args={})=>{
 calls.push({name,args});const values={
 app_my_summary:[{total_cards:8,distinct_species:4,total_species:55}],app_next_free_pack:new Date(Date.now()-1000).toISOString(),app_free_pack_today:false,
 app_quiz_status:[{plays:0,max_plays:3}],app_match_status:[{rewarded_today:1,max_rewarded:8}],app_quiz_coins_today:10,
 app_checkin_status:[{can_checkin:!checked,streak:2,next_reward:5}],app_missions_status:[{mission_key:'quiz',progress:1,target:1,reward:5,claimed},{mission_key:'all',progress:1,target:3,reward:10,claimed:false}],
 app_timed_expedition:{routes:[{id:'river',biome:'Pantanal'}],active:null}};
 if(name==='app_checkin_receipt'){checked=true;return {data:[{reward:5,reward_petals:10,streak:3}]}}
 if(name==='app_claim_mission_receipt'){claimed=true;return {data:{reward:5,reward_petals:0}}}
 return {data:values[name]??null};
 }};
 const goalReadAll=async(table)=>({data:table==='v_species_catalog'?Array.from({length:12},(_,i)=>({species_id:'sp'+i,common_name:'Espécie de nome extremamente comprido '+i,family:'Family',biomes:['Pantanal']})):[]});
 `+slice(app,'const cleanNavIcons=','function AtlasMobile(')+slice(app,'function HojeTab(','const LADDER_META=')+slice(journal,'function calculateAlbumGoal(','function AlbumGoalToday(')+slice(journal,'function AlbumGoalToday(')+`
 const root=ReactDOM.createRoot(document.getElementById('root'));
 root.render(h(React.Fragment,null,h(AlbumGoalToday,{userId:'test-user',target:'family:Family',setTarget:()=>{},lang:'pt',onNavigate:v=>nav.push(v)}),h(HojeTab,{session:{user:{id:'test-user'}},profile:{},lang:'pt',onNavigate:v=>nav.push(v),onChanged:()=>{}})));
 `});
 const free=page.locator('.today-activity').filter({hasText:'Pacote grátis'}).getByRole('button',{name:'Abrir',exact:true});
 await free.waitFor();
 await page.getByText('12 espécies pendentes',{exact:true}).waitFor();
 assert.equal(await page.locator('.today-goal-details').evaluate(el=>el.open),false);
 assert.equal(await page.locator('.today-news').evaluate(el=>el.open),false);
 for(const width of [320,390,768,1366]){
  await page.setViewportSize({width,height:844});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
 }
 await page.setViewportSize({width:390,height:844});
 await free.focus();await page.waitForTimeout(1200);assert.equal(await free.evaluate(el=>document.activeElement===el),true,'clock update must preserve focus');
 await free.click();assert.equal(await page.evaluate(()=>nav.at(-1)),'pacotes');
 await page.locator('.today-activity').filter({hasText:'Quiz da fauna'}).getByRole('button',{name:'Resgatar',exact:true}).click();
 await page.locator('.today-activity .ea-receipt').waitFor();
 assert.deepEqual(await page.locator('.today-activity .ea-receipt span').allTextContents(),['+5 moedas','0 Pétalas']);
 assert.equal(await page.evaluate(()=>calls.filter(c=>c.name==='app_claim_mission_receipt'&&c.args.p_key==='quiz').length),1);
 await page.getByRole('button',{name:'Resgatar',exact:true}).last().click();
 await page.locator('.today-checkin-panel .ea-receipt').waitFor();
 assert.deepEqual(await page.locator('.today-checkin-panel .ea-receipt span').allTextContents(),['+5 moedas','+10 Pétalas']);
 assert.equal(await page.evaluate(()=>calls.filter(c=>c.name==='app_checkin_receipt').length),1);
 await page.getByText('12 espécies pendentes',{exact:true}).click();
 await page.getByText('Espécie de nome extremamente comprido 0',{exact:true}).waitFor();
 await page.locator('.today-goal-list').getByRole('button',{name:'Ver na Enciclopédia',exact:true}).first().click();
 assert.equal(await page.evaluate(()=>nav.at(-1)),'especies');
 assert.equal(await page.evaluate(()=>window.__focusSpecies),'Espécie de nome extremamente comprido 0');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.locator('.today-news summary').click();await page.getByText('Notícia de teste',{exact:true}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('Today compact: four widths, stable focus, navigation, mission, check-in, expandable goal and news passed (mock backend).');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
