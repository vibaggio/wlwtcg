const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const app=read('app.min.js'),css=read('app-experience.css'),html=read('index.html');
const mobile=app.slice(app.indexOf('function AtlasMobile('),app.indexOf('function AtlasNav('));
const main=app.slice(app.indexOf('function Main('),app.indexOf('function AuthCallback('));
test('app bundle parses',()=>new vm.Script(app));
test('mobile and desktop share the five primary destinations and a persistent profile',()=>{
 const primary=Array.from(main.matchAll(/type:"(?:tab|group)",key:"(\w+)"/g),entry=>entry[1]);
 assert.deepEqual(primary,['hoje','colecao','jogar','loja','mais']);
 assert.doesNotMatch(mobile,/["']explorar["']|["']expedition["']/);
 assert.match(mobile,/menuGroups=items\.map/);
 assert.match(mobile,/className:"atlas-strip".*menuGroups\.map\(toggle\)/);
 assert.doesNotMatch(mobile,/className:"atlas-mobile-tools"/);
 assert.match(app,/className:"ea-nav-head".*h\(JournalMark,\{en,home:.*pick\("hoje"\).*\}\),\s*h\(AtlasPlayer,/);
 assert.doesNotMatch(main.slice(main.indexOf('const account='),main.indexOf('const [accessFailed')),/h\(AtlasPlayer|el\(Avatar/);
 assert.match(mobile,/"aria-expanded":id === "hoje" \? undefined : open === id/);
 assert.match(mobile,/"aria-haspopup":id === "hoje" \? undefined : "dialog"/);
 assert.match(mobile,/onClick:\(\) => id === "hoje" \? navigate\(id\) : setOpen\(id\)/);
 assert.match(mobile,/querySelector\('\[data-group="'\+open\+'"]'\)/);
});
test('desktop navigation preserves all secondary routes',()=>{
 const start=main.indexOf('p=['),end=main.indexOf('];return',start),nav=main.slice(start,end);
 assert.ok(nav.startsWith('p=[{type:"tab",key:"hoje"},{type:"group",key:"colecao",items:[{key:"colecao"},{key:"albuns"},{key:"especies"}]'));
 assert.doesNotMatch(nav,/key:"explorar"|key:"expedition"/);
 for(const key of ['colecao','hoje','jogar','loja','mais','instrucoes','conquistas','ranking','conta','feedback','sobre','admin'])assert.ok(nav.includes('key:"'+key+'"'),key);
});
test('first-access preference is scoped to the authenticated user and device',()=>{
 assert.match(main,/localStorage\.getItem\("wl_app_welcome_v1_"\+e\.user\.id\)/);
 assert.match(main,/localStorage\.setItem\("wl_app_welcome_v1_"\+e\.user\.id,"seen"\)/);assert.ok(main.includes("catch{return true}}),[replayWelcome"));
 assert.match(main,/defer:showWelcome\|\|replayWelcome/);
});
test('welcome dialog supports accessible keyboard dismissal and focus restoration',()=>{
 assert.match(app,/function WelcomeDialog\(/);
 assert.match(app,/role:"dialog","aria-modal":true/);
 assert.match(app,/event\.key==="Escape"/);
 assert.match(app,/event\.key==="Tab"/);
 assert.match(app,/returnFocus\.current\.focus\(\)/);
 assert.match(app,/document\.body\.style\.overflow="hidden"/);
});
test('instructions are permanent, searchable and link to existing destinations',()=>{
 assert.match(app,/function InstructionsTab\(/);
 assert.match(app,/type:"search"/);
 assert.match(app,/data-topic/);assert.match(app,/tab_instrucoes:"Instruções"/);assert.match(app,/tab_instrucoes:"Instructions"/);
 assert.match(main,/a==="instrucoes"&&React\.createElement\(InstructionsTab/);
 assert.match(main,/onReplay:\(\)=>setReplayWelcome\(true\)/);
});
test('homepage prioritizes daily tasks, calendar and news while keeping personal screens reachable',()=>{
 assert.match(app,/Jogar Trilhas/);
 assert.match(app,/wl-feature-action/);
 const today=app.slice(app.indexOf('function HojeTab('),app.indexOf('const LADDER_META='));
 assert.match(today,/today-activities-panel/);
 assert.match(today,/today-news/);
 assert.match(today,/!calendar&&React\.createElement\("div",\{className:"panel today-checkin-panel"/);
 assert.match(read('emae/calendario.js'),/fc-trigger/);
 assert.doesNotMatch(today,/today-first-steps|today-collection-panel|app_my_summary|DiscoveryDiaryHub|AlbumGoalToday|QuickLinks/);
 assert.match(main,/a==="diario"&&React\.createElement\(DiscoveryDiaryHub/);
 assert.match(main,/a==="jornada"&&React\.createElement\(PlayerJourney/);
 assert.match(read('emae/mobile.js'),/row\('jornada'/);
 assert.doesNotMatch(app,/Em três passos você já entra no jogo|Three steps and you're in the game/);
});
test('responsive styles and cache version are present',()=>{
 assert.match(read('emae/inicio.css'),/repeat\(5,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:850px\)/);
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(html,/app-experience\.css\?v=5-shop-experience-1-colecao-1["']/);
 assert.match(html,/app\.min\.js\?v=ra01a2-collection-experience-1/);
});
