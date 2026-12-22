// node scripts/test-field-reward-art-browser.cjs [optional contact sheet directory]
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = process.argv[2];
const render = `
const visitors=['capivara','quati','beija-flor','coruja','borboletas','onca'];
const skies=['vaga-lumes','chuva','neblina','folhas'];
const scenes=[2,1,5,8,3,0];
const extras=['olhar','naturalista','ornitologo','guardiao','noturna','insetos','amazonia','aves','micro','fosseis',
 'cam-musgo','cam-cobre','cam-azul','couro','herbario','caderno','cortica','museu','lab',
 'plumas','rastro','revelacao','madeira','floresta','estacao','viva','uau'];
const h=React.createElement, tree=ReactDOM.createRoot(document.querySelector('#qa'));
const {Layer, Frame, Icon}=FieldRewardArt;
function album(still=true) {
 const cfg={body:'fem',hairstyle:'trancas',hair:'castanho',outfit:'colete',cabeca:'chapeu',mao:'camera',skin:5};
 function card(i,compact=false) {
   const scene=scenes[i],visitor=visitors[i],effect=skies[i%skies.length];
   return h('div',{className:compact?'ea-portrait':'fs-postcard'},
     h(FieldSprites.Pixel,{className:'fs-land',token:scene,draw:()=>fieldPostcard(scene)}),
     !compact&&h('span',{className:'fs-shadow'}),
     h(FieldSprites.Character,{cfg,scale:compact?3:5}),h(Layer,{visitor,effect,scene,still}));
 }
 function avatar(frame,stage,size) {
   return h('div',{className:'fs-avatar',style:{width:size,height:size}},
     h(FieldSprites.Pixel,{token:'av1',draw:()=>FieldSprites.portrait('av1')}),
     h(Frame,{frame,stage,still}));
 }
 tree.render(h('div',{className:'ea-personal'},
   h('section',{className:'postcards'},...visitors.map((_,i)=>card(i))),
   h('section',{className:'compact'},...visitors.map((_,i)=>card(i,true))),
   ...['mata','cerrado','pantanal'].map(frame=>h('section',{className:'line'},
     ...[1,2,3,4,5].map(stage=>avatar(frame,stage,127)),avatar(frame,5,44))),
   h('section',{className:'line'},
     ...['aguape','fossil','penas'].map(frame=>avatar(frame,1,127)),
     ...['aguape','fossil','penas'].map(frame=>avatar(frame,1,44))),
   h('section',{className:'line'},
     ...[...visitors,...skies].map(item=>h('div',{className:'mini'},h(Icon,{item})))
   ),h('section',{className:'line extras'},
     ...extras.map(item=>h('div',{className:'mini'},h(Icon,{item})))
   )));
}
function stress(still=false) {
 tree.render(h('main',null,...visitors.map(visitor=>h('section',{className:'line'},
   ...skies.map(effect=>h('div',{className:'box'},h(Layer,{visitor,effect,scene:2,still})))
 ))));
}
function unknown() {
 tree.render(h('main',null,h(Layer,{effect:'vaga-lumes',scene:0}),h(Layer,{visitor:'__proto__'}),
    h(Frame,{frame:'constructor'}),h(Icon,{item:'toString'})));
}
album();
`;
(async () => {
 const browser = await chromium.launch();
 try {
  const page = await browser.newPage({viewport:{width:1160,height:1700}});
  const errors = [];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.setContent('<div id="root"><div class="wl-book"><main><div id="qa"></div></main></div></div>');
  for(const name of ['field-studio.css','emae/perfil.css','field-reward-art.css'])
    await page.addStyleTag({path:path.join(root,name)});
  await page.addStyleTag({content:`
    *{box-sizing:border-box}
    body{margin:20px;background:#12382f}
    main{display:grid;gap:14px}
    .postcards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
    .fs-postcard{aspect-ratio:1.58}
    .compact,.line{display:flex;align-items:center;justify-content:space-around;gap:8px}
    .line{background:#f8f4e7;padding:6px;border-radius:16px}
    .mini{width:86px;height:86px}
    .extras{display:grid;grid-template-columns:repeat(9,1fr);justify-items:center}
    .box{position:relative;width:120px;height:75px}
    @media (width<760px) {
      body{margin:6px}
      .postcards,.compact{display:grid;gap:8px;grid-template-columns:repeat(2,1fr)}
      .fs-postcard{aspect-ratio:.85}
      .line{flex-wrap:wrap;gap:1px}
      .extras{grid-template-columns:repeat(3,1fr)}
      .fs-avatar{max-width:84px;max-height:84px}
    }`});
  for (const file of ['node_modules/react/umd/react.production.min.js',
   'node_modules/react-dom/umd/react-dom.production.min.js',
   'field-sprites.js','field-landscapes.js','field-reward-art.js'])
   await page.addScriptTag({path:path.join(root,file)});
  await page.addScriptTag({content:render});
  const settle=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  await settle();
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('.fra-frame').count(),24);
  assert.equal(await page.locator('.fra-scene').count(),12);
  assert.equal(await page.locator('.fra-sample').count(),10);
  assert.equal(await page.locator('.fra-extra').count(),27);
  assert.equal(await page.evaluate(()=>new Set([...document.querySelectorAll('.fra-extra')].map(svg=>svg.innerHTML)).size),27);
  for(const width of [1160,360,320]){
    await page.setViewportSize({width,height:1700});await settle();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.fra-scene')].every(n=>
      n.offsetParent===n.parentNode)),true);
    assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.fra-frame,.fra-scene,.fra-sample')].every(n=>
      n.clientWidth>18&&n.clientHeight>18&&getComputedStyle(n).pointerEvents==='none')),true);
    if(out)await page.screenshot({path:path.join(out,'field-rewards-'+width+'.png'),fullPage:true});
  }
  await page.setViewportSize({width:1160,height:1700});
  await page.evaluate('stress(true)');await settle();
  const digests=()=>page.evaluate(()=>[...document.querySelectorAll('.fra-scene')].map(c=>c.toDataURL()));
  const initial=await digests();
  assert.equal(new Set(initial).size,24);
  await page.waitForTimeout(250);
  assert.ok(initial.every((d,i)=>d.length>1000));
  assert.deepEqual(await digests(),initial);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate('stress()');await settle();await page.waitForTimeout(250);
  assert.deepEqual(await digests(),initial);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(440);
  assert.ok((await digests()).every((d,i)=>d!==initial[i]));
  await page.emulateMedia({reducedMotion:'reduce'});await settle();
  assert.deepEqual(await digests(),initial);
  await page.evaluate('unknown()');await settle();
  assert.equal(await page.locator('svg,canvas').count(),0);
  assert.deepEqual(errors,[]);
  console.log('OK • rewards art, 320/360/1160 px, 24 combinations, still/reduced/live, invalid IDs');
 } finally {await browser.close()}
})().catch(error=>{console.error(error.message.slice(0,400));process.exitCode=1});
