'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const js=read('trilhas/guia.js'), app=read('app.min.js'), html=read('index.html');
const doc=JSON.parse(read('trilhas/campo-v4.json')).document;
function pages(index){
  const window={WildLensTrilhas:()=>{}};
  const React={createElement:(tag,props,...children)=>({tag,props,children}),useState:()=>[index,()=>{}]};
  vm.runInNewContext(js,{window,React});
  return window;
}
function all(node,tag){
  if(!node||typeof node!=='object')return [];
  if(Array.isArray(node))return node.flatMap(item=>all(item,tag));
  return [...(node.tag===tag?[node]:[]),...all(node.children,tag)];
}
test('The route selector matches the seven actual landscapes, biomes and twelve guided outings',()=>{
  const routes=JSON.parse(doc.match(/const routes=(\[.*?\]);/)[1]);
  const trips=[...doc.match(/const fieldTrips=\[([\s\S]*?)\];/)[1].matchAll(/trail:'([^']+)'[^\n]*?title:'([^']+)'/g)];
  assert.equal(trips.length,12);
  assert.equal(routes.length,7);
  const seen=new Set();
  for(let i=0;i<routes.length;i++){
    const view=pages(i).WildLensTrailPages.Guide({lang:'pt'});
    const img=all(view,'img')[0].props.src;
    assert.ok(fs.existsSync(path.join(__dirname,'..',img)));
    const id=path.basename(img,'.webp'),route=routes.find(r=>r.id===id);
    seen.add(id);
    assert.ok(route);
    const title=all(view,'figcaption')[0].children[0];
    assert.ok(title.startsWith(route.biome+' · '));
    assert.ok(doc.includes(id+":'"+title.split(' · ')[1]+"'"));
    assert.deepEqual(all(view,'li').map(li=>li.children[0].children[0]).sort(),
      trips.filter(m=>m[1]===id).map(m=>m[2]).sort());
  }
  assert.equal(seen.size,7);
});
test('Entry uses normal sign-in, shortcuts navigate only and the live game remains optional',()=>{
  const w=pages(0),{Invitation,Shortcut}=w.WildLensTrailPages, visited=[];
  const onNavigate=view=>visited.push(view);
  const invite=Invitation({onEnter:()=>visited.push('login')});
  assert.deepEqual(visited,[]);
  all(invite,'button')[0].props.onClick();
  for(const active of [null,{id:'out'}])all(Shortcut({active,limit:true,onNavigate}),'button')[0].props.onClick();
  assert.deepEqual(visited,['login','trilhas','expedition']);
  w.WildLensTrilhas=null;
  assert.equal(Shortcut({onNavigate}),null);
  assert.doesNotMatch(js,/\.rpc\(|localStorage|sessionStorage|fetch\(|postMessage\(/);
});
test('The guide is loaded before the player and links to existing destinations',()=>{
  const order=['trilhas/guia.js?v=','trilhas/play.js?v=','app.min.js?v='].map(x=>html.indexOf(x));
  assert.ok(order[0]>0 && order[1]>order[0] && order[2]>order[1]);
  assert.match(app,/id:"trilhas",title:en\?.+key:"trilhas"/);
  assert.match(app,/FieldExpedition,\{[^}]+onNavigate:s/);
  assert.match(read('field-journal.js'),/!trailPractice && window.WildLensTrailPages.+state\?\.active===null && !busy && !error && !expired/);
});

test('The guide and profile use the current wallet, with no temporary balance promise',()=>{
  assert.ok(app.includes('client:db,lang:t,onNavigate:s,onChanged:I'));
  const play=read('trilhas/play.js');
  assert.doesNotMatch(play+js,/moedas de teste|saldo de teste|test coins|não altera seu saldo/i);
  assert.match(play,/5 moedas, até 25/);
  assert.match(js,/Saídas guiadas e itens emprestados não rendem moedas/);
  assert.match(play,/app_trilhas_wallet/);
});
