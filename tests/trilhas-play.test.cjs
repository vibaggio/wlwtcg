'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const app=read('app.min.js'),index=read('index.html'),play=read('trilhas/play.js');
const asset=read('trilhas/campo-v6.json');

test('Trilhas is a separate destination in both Play menus',()=>{
  const mobile=app.slice(app.indexOf('function AtlasMobile('),app.indexOf('function AtlasNav('));
  assert.match(mobile,/menuGroups=items\.map/);
  assert.ok(mobile.includes('(item.items||[item]).map(child=>child.key)'));
  assert.ok(app.includes('h(AtlasMobile,{items,current,pick,label,badges,en,account})'));
  assert.ok(app.includes('key:"jogar",items:[{key:"trilhas"},{key:"quiz"},{key:"jogar"},{key:"caderno"}]'));
  assert.equal(app.split('tab_trilhas:"Trilhas"').length,3);
  assert.ok(app.includes('a==="trilhas"&&React.createElement(window.WildLensTrilhas||TrilhasUnavailable,{key:e.user.id,userId:e.user.id,character:c?.character,client:db'));
  assert.ok(index.includes('trilhas/play.js?v=') && index.indexOf('trilhas/play.js?v=')<index.indexOf('app.min.js?v='));
  assert.ok(index.includes('trilhas/play.css?v='));
  assert.doesNotMatch(index,/campo-v6\.json/);
  new vm.Script(play);
});

test('The standalone data file carries the sandboxed game with intact script hashes',()=>{
  const {document:doc,version}=JSON.parse(asset);
  assert.equal(version,6);
  assert.equal(doc.split('__WL_SPECIES__').length,2);
  assert.ok(play.includes("client.rpc('app_species_expansion',{p_mode:'trilhas'})"));
  assert.ok(play.includes(createHash('sha256').update(asset).digest('hex')));
  assert.ok(doc.includes("connect-src 'none'"));
  assert.match(doc,/const peloSite=\(\)=>true/);
  assert.equal(doc.split('__WL_EQUIPMENT__').length,2);
  assert.equal(doc.split('__WL_WALLET__').length,2);
  assert.equal(doc.split('__WL_THEME__').length,2);
  assert.doesNotMatch(doc,/saldo:150|s.saldo\+=5|saldo de teste/i);
  assert.match(play,/app_trilhas_wallet/);
  assert.match(play,/e.isTrusted/);
  assert.match(play,/event.source !== frame.current.contentWindow/);
  assert.match(play,/event.origin==='null'/);
  assert.doesNotMatch(doc,/SUPABASE_ANON|\.supabase\.co|service_role|sb_secret_/);
  const csp=doc.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  const scripts=Array.from(doc.matchAll(/<script>([\s\S]*?)<\/script>/g));
  assert.ok(scripts.length);
  for(const [,js] of scripts)assert.ok(csp.includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
  assert.match(play,/sandbox:'allow-scripts'/);
  assert.doesNotMatch(play,/allow-same-origin|\.insert\(|\.update\(|\.delete\(/);
  assert.equal(play.split('.rpc(').length,4);
});

function mount({who='A',status={},bytes=asset,fail=false}={}){
  const calls=[];
  const window={addEventListener(){}};
  const source=play.replace('window.WildLensTrilhas = Trilhas;','window.test = {check,readGame};');
  vm.runInNewContext(source,{window,crypto:webcrypto,TextDecoder,fetch:async(file,options)=>{
    calls.push(file);assert.equal(options.credentials,'omit');
    return {ok:!fail,arrayBuffer:async()=>new TextEncoder().encode(bytes).buffer};
  }});
  const client={auth:{getUser:async()=>({data:{user:{id:who}}})},rpc:async(name,args)=>{
    calls.push([name,args.p_action]);
    return {data:{active:null,owned:['tripod','other','binoculars'],used:0,finished:0,
      now:'2026-01-01T00:00:00Z',reset:'2026-01-02T00:00:00Z',...status}};
  }};
  return {calls,run:signal=>window.test.check(client,'A',signal||new AbortController().signal),load:()=>window.test.readGame(new AbortController().signal)};
}
test('Read-only expedition status supplies the current profile gear even when daily outings are exhausted',async()=>{
  const s=mount({status:{used:3}});
  assert.equal(await s.run(),'tripod,binoculars');
  assert.deepEqual(s.calls,[['app_timed_expedition','status']]);
  assert.equal(await mount({status:{owned:[]}}).run(),'');
});
test('Wrong account and cancellation block entry before status',async()=>{
  for(const who of [null,'B','A']){
    const s=mount({who});
    await assert.rejects(s.run(who==='A'?AbortSignal.abort():undefined),/session/);
    assert.deepEqual(s.calls,[]);
  }
});
test('An active outing, invalid counters or missing equipment prevent entry',async()=>{
  for(const status of [{active:{}},{active:undefined},{used:-1},{finished:null},{owned:null},{reset:'2025-12-31'}]){
    const s=mount({status});
    await assert.rejects(s.run(),/status|outing/);
    assert.equal(s.calls.length,1);
  }
});
test('Missing or modified content fails before display',async()=>{
  await assert.rejects(mount({bytes:asset+' '}).load(),/load/);
  await assert.rejects(mount({fail:true}).load(),/load/);
  assert.equal(await mount().load(),JSON.parse(asset).document);
});

test('Regional factors apply only to free outings and leave guided visits intact',()=>{
  const doc=JSON.parse(asset).document;
  const program=doc.slice(doc.indexOf('const fieldFactors='),doc.indexOf('function optionsAt('));
  const run=value=>vm.runInNewContext(program+";fieldFactor('Pantanal','sp')",
    {document:{querySelector:()=>({content:encodeURIComponent(JSON.stringify({Pantanal:{sp:value}}))})}});
  for(const x of [null,'1.2',0,1.5,-1])assert.equal(run(x),1);
  assert.equal(run(.875),.875);
  assert.equal(run(1.12),1.12);
  assert.match(doc,/if\(tune==='final'\)weight\*=fieldFactor\(biomes\[bio\],sp.key\)/);
  assert.ok(doc.includes("resources,trail,trip?'guided':'final'"));
  assert.equal(doc.split('__WL_ECO__').length,2);
  require('node:child_process').execFileSync(process.execPath,[path.resolve(__dirname,'../scripts/atlas/encounters.cjs'),'--check']);
});

test('The preserved v4 still reproduces v5 and the active launcher verifies v6',()=>{
  require('node:child_process').execFileSync(process.execPath,[path.resolve(__dirname,'../scripts/atlas/camp/build.cjs'),'--check']);
});
