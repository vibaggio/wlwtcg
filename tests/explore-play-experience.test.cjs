const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=n=>fs.readFileSync(path.resolve(__dirname,'..',n),'utf8');
const app=read('app.min.js'),field=read('field-journal.js'),css=read('app-experience.css'),html=read('index.html');
const game=app.slice(app.indexOf('function JogarTab('),app.indexOf('function usePublishedNews('));
const expedition=field.slice(field.indexOf('function FieldExpedition('));
test('game and expedition scripts parse',()=>{new vm.Script(app);new vm.Script(field)});
test('Play modes and compact game intro preserve detailed rules on demand',()=>{
 assert.match(game,/wl-game-modes/);assert.match(game,/wl-game-intro/);assert.match(game,/wl-game-guide/);
 assert.match(game,/Pick 5 cards and beat nature in 5 rounds\.|Escolha 5 cartas e vença a natureza em 5 rodadas/);
 assert.match(game,/Como funciona|How it works/);
});
test('Explore shows the illustrated biome scene before departure without starting an outing',()=>{
 assert.match(expedition,/className:"expedition-scene-preview"/);
 assert.match(expedition,/h\(FieldScene,\{biome:route\.biome,gear,character,active:null,departure:false/);
 assert.match(expedition,/p_action:"start_v2"/);
 assert.match(expedition,/p_action:"preview"/);
 assert.match(expedition,/Iniciar expedição/);
});
test('Explore hero uses the scene preview instead of duplicating the editorial hero',()=>{
 const main=app.slice(app.indexOf('function Main('),app.indexOf('function AuthCallback('));
 assert.match(main,/a==="hoje"&&React\.createElement\(RevistaFeature/);
 assert.doesNotMatch(main,/a==="expedition"\)\&\&React\.createElement\(RevistaFeature/);
});
test('visual changes do not alter expedition or game economy contracts',()=>{
 assert.match(game,/app_match_start/);assert.match(game,/app_match_play/);
 assert.match(expedition,/app_timed_expedition/);assert.match(expedition,/p_action:"start_v2"/);
 assert.doesNotMatch(expedition,/\.insert\(|\.update\(|\.delete\(/);
});
test('Explore and Play styles are responsive and preserve reduced motion',()=>{
 assert.match(css,/wl-game-intro/);assert.match(css,/expedition-scene-preview/);
 assert.match(css,/@media\(max-width:520px\)/);assert.match(css,/prefers-reduced-motion/);
 assert.match(html,/app-experience\.css\?v=5-shop-experience-1-colecao-1["']/);
});
