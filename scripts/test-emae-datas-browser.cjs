// Full site with a synthetic session. All HTTP writes are blocked. The same
// scenarios can use a disposable database through an in-process RPC adapter.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function client(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 if(localStorage.getItem('fieldLang'))window.fixture.lang='en';
 api.auth.getSession=async()=>({data:{session:{user:{id:'fixture'},access_token:'test'}}});
 const control=window.fieldQA={fail:false,requests:[],calls:0};
 api.rpc=async(name,args={})=>{
   if(name==='app_nature_cycle')return {data:await window.cycleRead(args)};
   if(!['app_field_dates','app_card_backs'].includes(name))return rpc(name,args);
   if(args.p_player!=='fixture')throw Error('session mismatch');
   if(name==='app_card_backs'&&args.p_operation==='level_notice')return {data:{status:'seen'}};
   if(control.fail)return {error:{message:'offline'}};
   if(args.p_edition){control.requests.push(args);await new Promise(r=>setTimeout(r,60))}
   const data=await window.bridge(name,args);
   control.calls++;return {data}
 }
}
function mock(){
 const codes='aurora brejo fauna agua solo caatinga vida ambiente oceanos mangue foto biologia vet ave pantanal onca montanha pampa'.split(' ');
 const dates='01-01 02-02 03-03 03-22 04-15 04-28 05-22 06-05 06-08 07-26 08-19 09-03 09-09 10-05 11-12 11-29 12-11 12-17'.split(' ');
 const entries={},owned=['original'];let base=owned[0],points=0,pin=null;
 return {choices:[3,2,1],group:async()=>{points=6;owned.push('data-vet-2027-ouro')},base:async()=>base,
  async bridge(name,p,clock){
   if(name==='app_card_backs'){
    if(p.p_operation==='all'&&owned.includes(p.p_code))base=p.p_code;
    return {owned,base,revision:0,cards:{},status:p.p_operation==='all'?'saved':'ok'}
   }
   let status=null;
   if(p.p_pin!=null)pin=p.p_pin?p.p_edition:null;
   else if(p.p_edition){
     const matches=entries[p.p_edition]??=[];
     if(p.p_choice!==[3,2,1][p.p_clue-1])status='retry';
     else if(!matches.includes(p.p_clue)){
       matches.push(p.p_clue);points++;status='correct';
       if(matches.length===3)owned.push('data-vet-2027')
     }
   }
   const items=codes.map((code,i)=>{
    const date='2027-'+dates[i],at=new Date(date+'T03:00Z').valueOf()+(code==='aurora'?6*86400000:0);
    const local=(days,hour=0)=>new Date(at+86400000*days+hour*3600000).toISOString();
    const events=[['preview',local(-8,9)],['open',local(-1)],['live',local(0)],['last',local(1,9)],
      [entries[date]?'result':'past',local(2)],['past',local(4)]];
    const [phase,time]=events.filter(([,iso])=>Date.parse(clock)>=Date.parse(iso)).at(-1)||['scheduled',null];
    return {code,date,goal:[1,3,5,7,9,12,14,16].includes(i)?6:0,solved:entries[date]||null,phase,points:code==='vet'?points:0,
      announce:local(-8,9),posted:phase==='past'?null:time,start:local(-1),end:local(2)}
   });
   return {items,status,clock,pin,next:new Date(Date.parse(clock)+600000).toISOString()}
  }}
}
async function run(driver=mock()){
 let clock='2027-09-03T12:00:00Z',arm=false;
 const b=await chromium.launch();
 try{
   const page=await b.newPage({viewport:{width:1366,height:890},timezoneId:'Pacific/Honolulu',hasTouch:true,reducedMotion:'reduce'});
   const errors=[],writes=[],artRequests=[];page.setDefaultTimeout(6500);
   page.on('request',r=>{if(r.url().includes('/dias-de-campo/ouro-'))artRequests.push(r.url())});
   page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   page.on('console',e=>{if(e.text().includes('attribute d:'))errors.push(e.text())});
   await page.exposeFunction('bridge',async(name,p)=>{
     const data=await driver.bridge(name,p,clock);
     if(arm&&name==='app_field_dates'){arm=false;data.next=new Date(Date.parse(clock)+600).toISOString()}
     return data
   });
   // Only a local, read-only fixture. The change of biome happens during Wetlands Day.
   const first=Date.parse('2026-12-22T18:29:00.939Z'),start=i=>new Date(first+14*86400000*i).toISOString();
   const cycles=['aguas','chuvas','igapo','neblina','veredas','voos'].map((code,i)=>({code,start:start(i),end:start(i+1)}));
   const cycleWrites=[];
   await page.exposeFunction('cycleRead',p=>{
     if(p.p_show!=null)cycleWrites.push(p);
     const active=cycles.find(c=>c.start<=clock&&c.end>clock);
     const selected=cycles.find(c=>c.code===p.p_code)||active||cycles.at(-1);
     return {clock,edition:selected.code,active:active?.code,calendar:cycles.map(c=>({...c,closed:c.end<=clock})),
       started:selected.start,ends:selected.end,upcoming:clock<selected.start,ended:clock>=selected.end,
       goal:120,phase:2,points:33,mine:4,today:{},featured:null}
   });
   await routeApp(page,writes,client);
   const q=s=>page.locator(s),tap=s=>q(s).first().click(),esc=()=>page.keyboard.press('Escape');
   async function snap(file,sel='dialog:has(.dt-book)'){
    if(process.env.WL_ARTIFACTS)await q(sel).first().screenshot({path:path.join(process.env.WL_ARTIFACTS,file+'.png')})
   }
   async function advance(to){
     clock=to;
     const before=await page.evaluate(()=>{const n=fieldQA.calls;window.dispatchEvent(new Event('online'));return n});
     await page.waitForFunction(n=>fieldQA.calls>n,before);
     await page.waitForTimeout(65)
   }
   async function fit(width){
     await page.setViewportSize({width,height:890});await page.waitForTimeout(55);
     const bad=await page.evaluate(()=>[...document.querySelectorAll('.dt-banner,.dt-book,.dt-hero,.dt-prize,.dt-play,.dt-book button,.dt-link,.vb-picker,.vb-picker button')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.className,n.clientWidth,n.scrollWidth]));
     assert.deepEqual(bad,[],width+' '+JSON.stringify(bad))
   }
   await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();await page.evaluate(()=>document.fonts.ready);
   const banner='.dt-banner:not(.dt-info)';
   await q(banner).waitFor();
   assert.match(await q(banner).innerText(),/Biólogo/);
   await fit(390);await q('.ea-bell .dt-badge').waitFor();assert.equal(await q('.dt-badge').first().innerText(),'2');
   await tap('.ea-bell');await q('.dt-info').first().waitFor();
   assert.equal(await q('.dt-info').count(),2);
   const bulletin=await q('.dt-info').allInnerTexts();
   assert.match(bulletin[0],/03.09.2027.*00:00/);assert.match(bulletin[1],/01.09.2027.*09:00/);
   await q('.dt-info[data-phase=preview] .dt-story time').waitFor();
   assert.equal(await q('.dt-info[data-phase=preview] [data-surprise=stamp]').count(),1);
   assert.equal(await q('.dt-info[data-phase=live] [data-emblem=biologia]').count(),1);
   for(const width of [320,360,390,768,1366]){
     await fit(width);
     assert(await q('.dt-info').evaluateAll(nodes=>nodes.every(el=>{
       const r=e=>e.getBoundingClientRect(),badge=r(el.querySelector('.dt-seal')),title=r(el.querySelector('b'));
       return badge.right<=title.left&&title.height>0&&r(el).bottom>=r(el.querySelector('time')).bottom;
     })),'seal and title at '+width);
   }
   await fit(390);await snap('avisos','.today-news');
   await tap('.dt-info[data-phase=preview]');await q('.dt-book').waitFor();
   assert.match(await q('.dt-hours').innerText(),/08.09.2027.*00:00.*10.09.2027.*23:59/);
   assert.equal(await q('.dt-play').count(),0);
   assert.deepEqual(await q('.dt-stamp b,.dt-prize b').allTextContents(),['Selo de participação','Verso comemorativo','Verso de ouro']);
   assert.match(await q('.dt-reveal').innerText(),/abertura/);
   assert.equal(await q('.dt-book [data-surprise]').count(),4);
   assert.equal(await q('.dt-book :is(image,[aria-description],[data-emblem])').count(),0);
   assert.deepEqual(artRequests,[]);await fit(320);
   await q('.dt-reveal').evaluate(n=>n.scrollIntoView({block:'start'}));await snap('surpresa');
   await esc();assert.equal(await q('.dt-badge').first().innerText(),'1');
   await tap('.today-news summary');
   await tap(banner);await q('.dt-play').waitFor();
   assert.equal(await q('[data-day]').count(),18);
   await tap('[data-day="2027-09-09"]');
   arm=true;await advance('2027-09-08T02:59:59.400Z');clock='2027-09-08T03:00:00Z';
   assert.equal(await q('.dt-print[data-surprise=gold]').count(),1);
   await q('.dt-play').waitFor();await q('.dt-print [data-landscape=vet] image').waitFor();
   assert.equal(await q('.dt-book [data-surprise],.dt-book .dt-reveal').count(),0);
   assert.equal(await q('.dt-use').count(),0);
   await advance('2027-12-20T12:00:00Z');
   const designs=new Set(),landscapes=new Set(),sheets=new Set();
   const goldByDay={'02-02':'brejo','03-22':'agua','04-28':'caatinga','06-05':'ambiente',
     '07-26':'mangue','09-09':'vet','11-12':'pantanal','12-11':'montanha'};
   for(const day of await q('[data-day]').evaluateAll(nodes=>nodes.map(node=>node.dataset.day))){
     await tap('[data-day="'+day+'"]');await fit(320);
     const gold=goldByDay[day.slice(5)],landscape=q('.dt-print [data-landscape]');
     assert.equal(await landscape.count(),gold?1:0);
     if(gold){
       assert.equal(await landscape.getAttribute('data-landscape'),gold);
       const img=landscape.locator('image'),url=await img.getAttribute('href');
       assert.deepEqual(await img.evaluate(async el=>{
         const file=new Image();file.src=el.getAttribute('href');await file.decode();
         return [file.naturalWidth,file.naturalHeight]
       }),[1060,1484]);
       assert.notEqual(await img.evaluate(el=>el.parentNode.getAttribute('visibility')),'hidden');
       sheets.add(url);
       landscapes.add(JSON.stringify([url,await img.getAttribute('x'),await img.getAttribute('y')]));
     }
     const mark={'09-03':'biologia','09-09':'vet'}[day.slice(5)];
     if(mark)for(const scope of ['.dt-hero .dt-seal','.dt-print']){
       assert.equal(await q(scope).first().locator('[data-emblem="'+mark+'"]').count(),1);
     }
     designs.add(await q('.dt-print').first().getAttribute('aria-label'));
   }
   assert.equal(designs.size,18);assert.equal(landscapes.size,8);assert.equal(sheets.size,2);
   await tap('.dt-filters button:nth-child(2)');assert.equal(await q('[data-day]').count(),10);
   await tap('.dt-filters button:nth-child(3)');assert.equal(await q('[data-day]').count(),8);
   await esc();await advance('2027-09-09T14:00:00Z');
   await tap(banner);await q('.dt-play').waitFor();
   for(const width of [1366,1024,850,720,580,390,350,320]){
    await fit(width);if([1366,390].includes(width))await snap('vet-'+width);
   }
   await q('.dt-play button').first().evaluate(e=>{e.click();e.click()});
   await q('.dt-stamp[data-earned=true]').waitFor();
   assert.equal(await page.evaluate(()=>fieldQA.requests.length),1);
   assert.equal(await q('.dt-use').count(),0);
   for(const i of driver.choices){
    await tap('.dt-play button:nth-child('+i+')');await page.waitForFunction(n=>fieldQA.requests.length===n,driver.choices.indexOf(i)+2);
    await page.waitForFunction(n=>document.querySelector('.dt-progress progress')?.value===n,driver.choices.indexOf(i)+1)
   }
   assert.equal(await q('.dt-use').count(),1);
   await driver.group(clock);await tap('.dt-progress button');await q('.dt-use').nth(1).waitFor();
   await fit(390);await snap('ganhos');
   await tap('.dt-use');
   await q('.vb-picker .vb-choice svg.vb-image').waitFor();
   assert.equal(await q('.vb-picker .vb-option svg.vb-image').count(),2);
   await fit(320);await snap('verso','.vb-picker');
   await tap('.vb-picker .vb-primary');await q('.vb-modal').last().getByText('Confirmar',{exact:true}).click();
   await q('.vb-picker').waitFor({state:'detached'});assert.equal(await driver.base(),'data-vet-2027');
   await q('.dt-use').nth(1).click();
   await q('.vb-choice [data-landscape="vet"] image').waitFor();
   await fit(390);await snap('verso-ouro','.vb-picker');
   await tap('.vb-picker .vb-primary');await q('.vb-modal').last().getByText('Confirmar',{exact:true}).click();
   await q('.vb-picker').waitFor({state:'detached'});assert.equal(await driver.base(),'data-vet-2027-ouro');
   arm=true;await advance('2027-09-11T02:59:59.400Z');clock='2027-09-11T03:00:00Z';
   await q('.dt-play').waitFor({state:'detached'});
   await q('.dt-hero').getByText(/Resultado/).waitFor();
   assert.equal(await q('.dt-use').count(),2);assert.equal(await q(banner).count(),0);
   await esc();await advance('2027-09-13T03:00:00Z');
   assert.equal(await q('.dt-info').count(),0);assert.equal(await q('.dt-badge').count(),0);
   await fit(1366);await tap('.ea-tabs [data-group=mais]');await q('.ea-hub button').filter({hasText:/Conquistas/}).first().click();
   await tap('.ea-awards .dt-link');await tap('.dt-filters button:last-child');
   assert.equal(await q('[data-day]').count(),1);await tap('[data-day="2027-09-09"]');
   assert.equal(await q('.dt-use').count(),2);
   await tap('.dt-pin-btn');await q('.dt-pin-btn[aria-pressed=true]').waitFor();await esc();
   await tap('.ea-player .fs-avatar');await q('.dt-pin').waitFor();assert.match(await q('.dt-pin').innerText(),/O caminho de volta/);
   await tap('.dt-pin');await tap('.dt-pin-btn');await q('.dt-pin-btn[aria-pressed=false]').waitFor();
   assert.equal(await q('.dt-pin').count(),0);
   await page.evaluate(()=>{fieldQA.fail=true;window.dispatchEvent(new Event('online'))});
   await q('.dt-book [role=alert]').waitFor();await page.evaluate(()=>fieldQA.fail=false);
   await tap('.dt-book [role=alert] button');await q('.dt-hero').waitFor();await esc();
   await page.evaluate(()=>{localStorage.setItem('fieldLang','en')});
   clock='2027-07-26T12:00:00Z';await page.reload();await q(banner).waitFor();
   await tap(banner);await q('.dt-play').waitFor();await fit(320);
   assert.match(await q('.dt-hero').innerText(),/Mangrove Ecosystem/);
   await snap('mangue-en');
   await tap('[data-day="2027-12-11"]');
   assert.match(await q('[data-surprise=gold]').getAttribute('aria-label'),/Gold card back.*revealed/);
   await esc();
   await page.evaluate(()=>localStorage.removeItem('fieldLang'));
   clock='2026-12-30T11:59:59.000Z';
   await page.reload();await q('.cy-banner').waitFor();await q('.dt-link').first().waitFor({state:'attached'});
   assert.equal(await q('.dt-badge,.dt-info,'+banner).count(),0);
   await advance('2026-12-30T12:00:00.000Z');
   assert.equal(await q(banner).getAttribute('data-phase'),'preview');
   assert.match(await q('.dt-info').textContent(),/30.12.2026.*09:00/);
   await advance('2027-01-01T03:00:00.000Z');
   assert.equal(await q(banner+' [data-surprise=stamp]').count(),1);
   await advance('2027-01-06T03:00:00.000Z');await tap(banner);
   assert.equal(await q('.dt-book [data-surprise]').count(),0);
   assert.match(await q('.dt-hours').innerText(),/06.01.2027.*00:00.*08.01.2027.*23:59/);
   await esc();
   clock='2027-02-02T18:29:00.600Z';
   await page.reload();await q('.cy-banner').getByText('Caminhos do igapó').waitFor();
   await tap(banner);await q('.dt-play').waitFor();
   clock='2027-02-02T18:29:01.000Z';
   await q('.cy-banner').getByText('Brumas da serra').waitFor();
   assert.match(await q('.dt-hero').innerText(),/Áreas Úmidas/);
   await tap('.dt-play button');await q('.dt-stamp[data-earned=true]').waitFor();
   await esc();await tap('.cy-banner');await q('.cy-calendar').waitFor();
   assert.match(await q('.cy-score').innerText(),/33 \/ 120/);
   assert.equal(await q('.cy-calendar button').count(),6);await esc();
   await advance('2027-09-03T15:00:00.000Z');await tap(banner);await tap('.dt-play button');
   await q('.dt-stamp[data-earned=true]').waitFor();await esc();
   await advance('2027-09-05T03:00:00.000Z');
   assert.equal(await q('.dt-info[data-phase=result]').count(),1);
   assert.equal(await q('.dt-info[data-phase=result] [data-emblem=biologia]').count(),1);
   assert.equal(await q('.dt-info[data-phase=preview] [data-surprise=stamp]').count(),1);
   assert.equal(await q(banner).getAttribute('data-edition'),'2027-09-09');
   assert.equal(await q(banner).getAttribute('data-phase'),'preview');
   assert.deepEqual(cycleWrites,[]);assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
   console.log('PASS · quiet before publication, midnight rollover, independent scores during biome handoff, simultaneous result and preview');
   console.log('PASS · 18 editions, solo and group filters, 8 widths, PT/EN, Honolulu, 2 notices, double tap, private pin, free stamp, 2 backs, equip, live close, archive and retry')
 }finally{await b.close()}
}
module.exports={run};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
