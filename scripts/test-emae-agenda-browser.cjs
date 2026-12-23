// Public schedule snapshot, anonymous local fixtures. No network or answer keys.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {origin,routeApp}=require('./test-emae-home-browser.cjs');
const dates=[["aurora","2027-01-01","2027-01-06",0],
 ["polen","2027-01-29","2027-01-28",0],
 ["brejo","2027-02-02","2027-02-01",6],
 ["coro","2027-02-26","2027-02-25",6],
 ["fauna","2027-03-03","2027-03-02",0],
 ["agua","2027-03-22","2027-03-21",6],
 ["solo","2027-04-15","2027-04-14",0],
 ["inventario","2027-04-21","2027-04-20",0],
 ["caatinga","2027-04-28","2027-04-27",6],
 ["vida","2027-05-22","2027-05-21",0],
 ["atlantica","2027-05-27","2027-05-26",6],
 ["ambiente","2027-06-05","2027-06-03",6],
 ["oceanos","2027-06-08","2027-06-07",0],
 ["serie","2027-06-10","2027-06-10",6],
 ["mangue","2027-07-26","2027-07-25",6],
 ["foto","2027-08-19","2027-08-18",0],
 ["mico","2027-08-26","2027-08-25",6],
 ["biologia","2027-09-03","2027-09-01",0],
 ["amazonia","2027-09-05","2027-09-04",0],
 ["vet","2027-09-09","2027-09-08",6],
 ["cerrado","2027-09-11","2027-09-11",6],
 ["ave","2027-10-05","2027-10-04",0],
 ["morcegos","2027-10-31","2027-10-30",0],
 ["pantanal","2027-11-12","2027-11-10",6],
 ["onca","2027-11-29","2027-11-29",0],
 ["pegadas","2027-12-05","2027-12-04",0],
 ["montanha","2027-12-11","2027-12-10",6],
 ["pampa","2027-12-17","2027-12-16",0],
 ["natal","2027-12-25","2027-12-24",6]];
const cycles=[["aguas","2026-12-22"],
 ["chuvas","2027-01-12"],
 ["igapo","2027-02-08"],
 ["neblina","2027-03-06"],
 ["veredas","2027-03-27"],
 ["voos","2027-05-04"],
 ["vazante","2027-06-18"],
 ["orvalho","2027-07-07"],
 ["castanhas","2027-07-31"],
 ["florada","2027-09-16"],
 ["luar","2027-10-11"],
 ["campinas","2027-11-14"]];
const time=s=>Date.parse(s+'T00:00:00-03:00'),day=86400000,iso=t=>new Date(t).toISOString();
function session(){
 const api=window.supabase.createClient(),rpc=api.rpc;
 if(localStorage.getItem('langQA'))window.fixture.lang='en';
 api.auth.getSession=async()=>({data:{session:{user:{id:'fixture'},access_token:'test'}}});
 api.rpc=async(n,args={})=>['app_nature_cycle','app_field_dates'].includes(n)?{data:await calendarQA(n,args)}:rpc(n,args);
}
(async()=>{
 const b=await chromium.launch();
 try{
 const page=await b.newPage({viewport:{width:390,height:890},timezoneId:'Pacific/Kiritimati',reducedMotion:'reduce'});
 let now=time('2027-06-10'),errors=[],writes=[];
 const cal=cycles.map(([code,d],i)=>{const start=i?time(d):Date.parse('2026-12-22T18:29:00.939Z');return {code,start:iso(start),end:iso(start+14*day)}});
 const items=dates.map(([code,date,d,goal])=>({code,date,goal,start:iso(time(d)),end:iso(time(d)+3*day),announce:iso(time(d)-7*day+9*3600000),points:0}));
 const all=items.concat(cal).sort((a,b)=>a.start.localeCompare(b.start));
 for(let i=1;i<all.length;i++)assert.ok(all[i].start>=all[i-1].end,all[i].code);
 page.setDefaultTimeout(6000);
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 page.on('console',msg=>{if(msg.text().includes('attribute d:'))errors.push(msg.text())});
 await page.exposeFunction('calendarQA',(n,args)=>{
  if(args.p_show!=null||args.p_pin!=null||args.p_clue!=null)writes.push(n);
  const clock=iso(now);
  if(n==='app_field_dates')return {clock,next:iso(now+day),items:items.map(x=>({...x,phase:clock<x.start?'scheduled':clock<x.end?'live':'past',posted:x.start<=clock&&clock<x.end?x.start:null}))};
  const calendar=cal.map(c=>({...c,closed:clock>=c.end})),active=cal.find(c=>c.start<=clock&&c.end>clock);
  const e=cal.find(c=>c.code===args.p_code)||active||calendar.find(c=>!c.closed)||cal.at(-1),upcoming=clock<e.start;
  return {clock,calendar,active:active?.code||null,edition:e.code,started:e.start,ends:e.end,ended:clock>=e.end,upcoming,
   phase:upcoming?0:3,goal:upcoming?null:120,points:upcoming?0:60,mine:0,today:{}}
 });
 await routeApp(page,writes,session);
 const q=s=>page.locator(s),tap=s=>q(s).first().click(),esc=()=>page.keyboard.press('Escape');
 async function snap(file){if(process.env.WL_ARTIFACTS)await q('dialog:visible').first().screenshot({path:path.join(process.env.WL_ARTIFACTS,file+'.png')})}
 async function fit(width){
  await page.setViewportSize({width,height:900});await page.waitForTimeout(45);
  assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('.cy-book,.cy-guide,.cy-guide li,.cy-book button,.cy-banner,.dt-hero,.dt-book,.dt-book button')).filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>x.className)),[])
 }
 await page.goto(origin);await q('.wl-welcome-dialog').waitFor();await esc();
 await q('.cy-banner').getByText('Baías da vazante').waitFor();
 assert.match(await q('.cy-banner').first().innerText(),/Próxima expedição/);
 assert.match(await q('.cy-banner .gg-clock').first().innerText(),/Abre em/);
 await tap('.cy-banner');await q('.cy-guide summary').waitFor();
 assert.equal(await q('.cy-score').count(),0);assert.equal(await q('.cy-calendar button').count(),12);
 assert.match(await q('.cy-date').innerText(),/18.*jun.*01.*jul.*23:59/);
 await tap('.cy-guide summary');assert.equal(await q('.cy-guide li').count(),4);
 assert.match(await q('.cy-guide li[data-live=true]').innerText(),/primeira carta/);
 await snap('agenda');await q('.cy-guide select').selectOption('*');
 assert.equal(await q('.cy-guide li').count(),41);
 for(let w of [1366,1024,850,720,560,390,350,320])await fit(w);
 await q('.cy-guide select').selectOption('2027-09');assert.equal(await q('.cy-guide li').count(),5);
 await tap('.cy-guide summary');
 const drawings=new Set();
 for(const [id] of cycles.slice(6)){
  await tap('[data-event='+id+']');await q('[data-event='+id+'][aria-pressed=true]').waitFor();await fit(320);
  drawings.add(await q('.cy-hero canvas').evaluate(c=>c.toDataURL()));
  for(let i=0;i<5;i++){
   await q('.cy-steps button').nth(i).click();
   drawings.add(await q('.cy-hero canvas').evaluate(c=>c.toDataURL()))
  }
  assert.equal(await q('.cy-action').count(),0)
 }
 assert.equal(drawings.size,36);
 await esc();await tap('.dt-banner:not(.dt-info)');await q('.dt-play').waitFor();await snap('serie');
 assert.equal(await q('[data-day]').count(),29);
 const stamps=new Set();
 const panels={
  brejo:[1,0,0],agua:[1,1,0],caatinga:[1,0,1],ambiente:[1,1,1],
  mangue:[2,0,0],vet:[2,1,0],pantanal:[2,0,1],montanha:[2,1,1],
  coro:[3,0,0],atlantica:[3,1,0],serie:[4,0,0],mico:[4,1,0],cerrado:[5,0,0],natal:[5,1,0]
 };
 const illustrated=new Set();
 // New Year's Day is not the opening date. Only the server can lift the cover.
 async function setDay(day){
  now=time(day);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 }
 await setDay('2027-01-01');await q('.dt-hero [data-surprise=stamp]').waitFor();
 const covers=new Set();
 for(const [code,date,start,goal] of dates){
  await tap('[data-day="'+date+'"]');await fit(320);
  assert.deepEqual(await q('.dt-book [data-surprise]').evaluateAll(ns=>ns.map(n=>n.dataset.surprise)),
   ['stamp','stamp','back',...(goal?['gold']:[])],code);
  assert.equal(await q('.dt-book :is(image,[data-emblem],[data-landscape],[aria-description],.dt-use,.dt-play)').count(),0);
  for(const svg of await q('.dt-book [data-surprise]').evaluateAll(ns=>ns.map(n=>n.outerHTML)))covers.add(svg);
  await setDay(start);
  await q('.dt-play').waitFor();await fit(320);
  assert.equal(await q('.dt-book [data-surprise]').count(),0);
  const seal=q('.dt-hero .dt-seal').first();
  const symbol=await seal.locator('path').evaluateAll(paths=>paths.map(p=>p.getAttribute('d')).join('|'));
  assert.ok(symbol);stamps.add(symbol);
  if(code==='biologia'||code==='vet'){
   assert.equal(await seal.locator('[data-emblem]').getAttribute('data-emblem'),code);
  }
  assert.equal(await q('.dt-print').count(),goal?2:1);
  const scene=q('.dt-print [data-landscape]');
  assert.equal(await scene.count(),goal?1:0);
  if(goal){
   assert.equal(await q('.dt-print').last().locator('[data-landscape]').getAttribute('data-landscape'),code);
   const [sheet,col,row]=panels[code],img=scene.locator('image');
   const panel=await img.evaluate(async node=>{
    const url=node.getAttribute('href'),asset=new Image();
    asset.src=url;await asset.decode();
    return [url,...['x','y','width','height'].map(k=>Number(node.getAttribute(k))),
     node.parentNode.getAttribute('visibility')!=='hidden',node.closest('svg').querySelector('text').textContent];
   });
   assert.deepEqual(panel,['emae/versos/dias-de-campo/ouro-'+sheet+'.webp',-127-col*254,-177-row*354,508,sheet<=2?708:354,true,'2027']);
   illustrated.add(code)
  }
  assert.ok(await page.evaluate(c=>['pt','en'].every(lang=>['labels','clues'].every(k=>new Set(EmaeDateThemes[c][lang][k]).size===3)),code))
 }
 assert.equal(covers.size,3);assert.equal(stamps.size,29);assert.equal(illustrated.size,14);await esc();
 await page.evaluate(()=>localStorage.setItem('langQA','en'));now=time('2027-10-20');await page.reload();
 await q('.cy-banner').getByText('Moonlit cacti').waitFor();assert.match(await q('.cy-banner .gg-clock').first().innerText(),/Closes in/);await tap('.cy-banner');await q('.cy-score').waitFor();
 await tap('.cy-guide summary');await fit(320);assert.match(await q('.cy-guide li[data-live=true]').innerText(),/Moonlit cacti/);
 for(const date of ['2027-01-02','2027-04-03','2027-07-01','2027-08-02','2027-11-01','2027-12-01']){
   now=time(date);
   await page.reload();await tap('.cy-banner');await tap('.cy-guide summary');
   assert.equal(await q('.cy-guide select').inputValue(),date.slice(0,7));
   await q('.cy-guide select').selectOption('2027-10');
   await page.evaluate(()=>window.dispatchEvent(new Event('online')));
   await page.waitForTimeout(80);
   assert.equal(await q('.cy-guide select').inputValue(),'2027-10');
   await esc();
 }
 assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
 console.log('PASS 41 events, 12 cycles, 36 new scenes, 29 openings, 3 neutral covers, 29 stamps, 14 illustrated gold backs, intervals, 8 widths, PT/EN, UTC+14, no writes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
