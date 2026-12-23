// No live RPCs, real navigation, calendar components and game CSS.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
function session(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 const state=window.calendarQA={now:'2027-06-10',done:false,reads:0,writes:0,fail:false,bad:false};
 const mock=window.fixture;
 if(localStorage.getItem('EN'))mock.lang='en';
 const events=[
  {kind:'cycle',level:1,code:'aguas',start:'2026-12-22T15:29:00-03:00',end:'2027-01-05T15:29:00-03:00'},
  {kind:'field',level:0,code:'aurora',start:'2027-01-06T00:00:00-03:00',end:'2027-01-09T00:00:00-03:00'},
  {kind:'field',level:1,code:'ambiente',start:'2027-06-03T00:00:00-03:00',end:'2027-06-06T00:00:00-03:00'},
  {kind:'field',level:0,code:'oceanos',start:'2027-06-07T00:00:00-03:00',end:'2027-06-10T00:00:00-03:00'},
  {kind:'field',level:1,code:'serie',start:'2027-06-10T00:00:00-03:00',end:'2027-06-13T00:00:00-03:00'},
  {kind:'cycle',level:2,code:'vazante',start:'2027-06-18T00:00:00-03:00',end:'2027-07-02T00:00:00-03:00'}
 ];
 api.rpc=async(name,args={})=>{
   if(name==='app_checkin_receipt'){
     state.writes++;await new Promise(r=>setTimeout(r,120));
     if(state.done||state.bad)return {error:true};
     state.done=true;return {data:[{reward:18,reward_petals:10,streak:4,longest:4}]}
   }
   const status={can_checkin:!state.done,streak:state.done?4:3,next_reward:18};
   if(name==='app_checkin_status')return {data:[status]};
   if(name!=='app_field_calendar')return rpc(name,args);
   state.reads++;
   if(state.fail||args.p_player!=='fixture')return {error:true};
   const now=state.now,month=args.p_month||now.slice(0,7)+'-01',m=month.slice(0,7);
   const clock=now+'T17:10:00-03:00';
   const reset=new Date(Date.parse(now+'T00:00:00-03:00')+86400000).toISOString();
   const days=m==='2027-06'?{'2027-06-07':{checkin:1},'2027-06-08':{checkin:1},'2027-06-04':{outings:2,album:1},'2027-06-09':{quiz:1,checkin:1},
     '2027-06-10':{free:1,quiz:1,finds:2,...(state.done?{checkin:1}:{})}}:{};
   return {data:{status,today:now,month,min:'2026-06-01',max:'2027-12-01',clock,reset,
     events:events.filter(e=>e.start.slice(0,7)<=m&&e.end.slice(0,7)>=m),days,missions:{quiz:2,pack:1,match:0,all:0}}};
 }
}
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Pacific/Kiritimati',reducedMotion:'reduce',hasTouch:true});
 const errors=[],writes=[];p.setDefaultTimeout(4200);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const q=s=>p.locator(s),click=s=>q(s).click(),wait=s=>q(s).waitFor(),state=()=>p.evaluate(()=>calendarQA);
 const shot=async name=>{if(process.env.WL_ARTIFACTS)await p.screenshot({path:path.join(process.env.WL_ARTIFACTS,'fc-'+name+'.png')})};
 await routeApp(p,writes,session);await p.addInitScript(()=>localStorage.setItem('wl_app_welcome_v1_fixture','seen'));
 await p.goto(origin);await wait('.fc-trigger');await p.evaluate(()=>document.fonts.ready);
 assert.equal((await state()).reads,0);await shot('home');
 await click('.fc-trigger');await wait('#fc-sheet .fc-grid');
 assert.equal((await state()).writes,0);assert.equal(await q('.fc-day').count(),30);
 assert.equal(await q('[aria-current=date] .fc-dot').count(),1);
 assert.equal(await q('[data-day="2027-06-13"] .fc-dot').count(),0);
 assert.match(await q('.fc-right').innerText(),/A primeira carta/);
 assert.equal(await q('.fc-right [data-code=serie] svg:not([data-surprise])').count(),1);
 for (const width of [390,320,350,360,412,745,746,768,850,851,1024,1366]){
   await p.setViewportSize({width,height:width===320?660:864});
   await p.waitForTimeout(65);
   const bad=await p.evaluate(()=>[...document.querySelectorAll('#fc-sheet,#fc-sheet *, .ea-today')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.scrollWidth,x.clientWidth]));
   if([390,320,1366].includes(width))await shot(width);
   assert.deepEqual(bad,[],String(width)+' '+JSON.stringify(bad.slice(0,5)));
 }
 await p.setViewportSize({width:390,height:844});
 await click('[data-mode="history"]');await click('[data-log="2027-06-04"]');
 assert.match(await q('.fc-right').innerText(),/Sem check-in/);
 assert.match(await q('.fc-right').innerText(),/Expedições concluídas/);
 assert.equal(await q('.fc-pill').count(),0);await shot('past');
 await click('.fc-date button');await click('.fc-right summary');
 assert.match(await q('.fc-right').innerText(),/Pendente/);
 await click('[data-mode="events"]');await shot('list');
 await click('.fc-list [data-code="vazante"]');await wait('.fc-right canvas');
 for(const width of [320,390,746,850,1024,1366]){
   await p.setViewportSize({width,height:844});
   const fits=await p.evaluate(()=>Array.from(document.querySelectorAll('.fc-event')).every(card=>{
     const [art,copy]=card.children;
     const a=art.getBoundingClientRect(),img=art.firstElementChild.getBoundingClientRect();
     return img.width>0&&img.height>0&&img.left>=a.left-1&&img.right<=a.right+1&&
       img.top>=a.top-1&&img.bottom<=a.bottom+1&&copy.getBoundingClientRect().left>=img.right+6;
   }));
   assert(fits,'calendar thumbnail overlaps its label at '+width);
 }
 await p.setViewportSize({width:390,height:844});
 await click('.fc-month .fc-now');
 await p.evaluate(()=>{calendarQA.bad=true});
 await click('.fc-entry .fc-pill');await wait('.fc-right [role=status]');
 assert.equal(await q('[aria-current=date][data-check]').count(),0);
 assert.equal(await q('.fc-entry .fc-pill').isEnabled(),true);
 assert.equal((await state()).writes,1);
 await p.evaluate(()=>{calendarQA.writes=0;calendarQA.bad=false});
 await q('.fc-entry .fc-pill').evaluate(b=>{b.click();b.click()});
 await wait('[aria-current=date][data-check]');assert.equal((await state()).writes,1);
 assert.equal(await q('.fc-entry button').count(),0);
 assert.deepEqual(await q('#fc-sheet .ea-receipt span').allTextContents(),['+18 moedas','+10 Pétalas']);
 await p.evaluate(()=>document.documentElement.dataset.theme='dark');await shot('done');
 await p.keyboard.press('Escape');await q('#fc-sheet').waitFor({state:'detached'});
 assert.equal(await q('.today-checkin-panel,.today-collection-panel,.wl-entries,.discovery-diary-hub,.gg-entry').count(),0);
 assert.match(await q('.fc-trigger').getAttribute('aria-label'),/check-in feito/);
 await click('.fc-trigger');await wait('[aria-current=date][data-check]');
 await click('.fc-cap button');await click('.ea-tabs button:last-child');await click('[data-to=calendar]');
 await wait('.fc-grid');await p.goBack();await q('#fc-sheet').waitFor({state:'detached'});
 await p.evaluate(()=>{localStorage.setItem('EN','yes')});await p.reload();await wait('.fc-trigger');
 await p.evaluate(()=>{calendarQA.fail=true});await click('.fc-trigger');await wait('#fc-sheet [role=alert]');
 await p.evaluate(()=>{calendarQA.fail=false;calendarQA.now='2026-12-22'});await click('.fc-note button');await wait('.fc-right canvas');
 assert.match(await q('.fc-right').innerText(),/Return of the waters/);
 await click('.fc-month button:last-child');await wait('[data-day="2027-01-01"] .fc-stripe');
 await click('[data-mode=events]');
 await wait('.fc-list [data-code=aurora] [data-surprise=stamp]');
 await click('.fc-list [data-code=aurora]');
 assert.match(await q('.fc-right [data-surprise=stamp]').getAttribute('aria-label'),/Participation stamp.*revealed/);
 await click('[data-mode=month]');
 await q('[data-day="2027-01-01"]').focus();await p.keyboard.press('ArrowLeft');await wait('[data-day="2026-12-31"][aria-pressed=true]');
 await click('.fc-cap button');
 await p.evaluate(()=>{calendarQA.now='2027-06-10'});
 await click('.fc-trigger');await click('.fc-entry .fc-pill');
 await p.waitForFunction(()=>calendarQA.done);await wait('[aria-current=date][data-check]');
 assert.equal(await q('.fc-entry button').count(),0);assert.equal((await state()).writes,1);
 await wait('[aria-current=date][data-check]');
 await p.evaluate(()=>{calendarQA.now='2027-06-11';calendarQA.done=false;window.dispatchEvent(new Event('focus'))});
 await wait('[aria-current=date][data-day="2027-06-11"]');
 assert.equal(await q('.fc-entry button').isEnabled(),true);
 assert.equal((await state()).writes,1);
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);console.log('PASS calendar: on demand, layout, PT/EN, cross-year, check-in, history, keyboard, retry, More, back');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
