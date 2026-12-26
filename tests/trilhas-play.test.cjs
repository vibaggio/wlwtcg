'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const app=read('app.min.js'),index=read('index.html'),play=read('trilhas/play.js');
const asset=read('trilhas/campo-v10.json');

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
  assert.doesNotMatch(index,/campo-v10\.json/);
  new vm.Script(play);
});

test('The standalone data file carries the sandboxed game with intact script hashes',()=>{
  const {document:doc,version}=JSON.parse(asset);
  assert.equal(version,10);
  require('node:child_process').execFileSync(process.execPath,[path.resolve(__dirname,'../scripts/atlas/fauna/build.cjs'),'--check']);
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
  const endpoints=['app_trilhas_passaporte','app_timed_expedition','app_species_expansion','app_trilhas_publish_receipt','app_trilhas_wallet'];
  assert.equal(play.split('.rpc(').length-1,endpoints.length);
  assert.deepEqual(Array.from(play.matchAll(/\.rpc\('([^']+)'/g),m=>m[1]).sort(),endpoints.sort());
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

test('The preserved v4 still reproduces v5 and the active launcher verifies v10',()=>{
  require('node:child_process').execFileSync(process.execPath,[path.resolve(__dirname,'../scripts/atlas/camp/build.cjs'),'--check']);
});

test('Revista returns only the Petals on this publication, with no second write',async()=>{
  const window={addEventListener(){}};
  const source=play.replace('window.WildLensTrilhas = Trilhas;','window.publish = wallet;');
  vm.runInNewContext(source,{window});
  let value=10;
  const calls=[],client={rpc:async(name,args)=>{
    calls.push(name);
    assert.deepEqual(Object.keys(args).sort(),['p_data','p_profile','p_request']);
    assert.equal(args.p_profile,'A');
    assert.equal(args.p_request,'run');
    assert.equal(args.p_data.photo,'photo');
    return {data:{balance:250,award:5,reward_petals:value,owned:[],paid:[],
      prices:{tripod:5,monopod:5,binoculars:5,capa:75,rec:100,tenda:125,macro:150,tele:200}}};
  }};
  for(const amount of [10,0,-1,0.5,null,'10',undefined]){
    value=amount;
    const d=await window.publish(client,'A',new AbortController().signal,'publish',null,'run',{photo:'photo'});
    assert.equal(d.reward_petals,[0,10].includes(amount)?amount:undefined);
    assert.equal(d.award,5);
  }
  assert.deepEqual(calls,Array(7).fill('app_trilhas_publish_receipt'));
});

function fauna(){
  return vm.runInNewContext(read('scripts/atlas/fauna/cenas.js')+'\nWLCenasFauna',
    {PI:Math.PI,clamp:(v,min,max)=>Math.min(max,Math.max(min,v))});
}

test('Free encounters are stable by seed and animal, with guided scenes preserved',()=>{
  const {casual}=fauna(),a={sp:{id:'jaguatirica'},id:0};
  let special=0;
  for(let seed=0;seed<10000;seed++){
    const pop={seed};
    const initial=casual(pop,a);
    if(!initial)special++;
    assert.equal(casual(pop,{...a,used:true,at:7}),initial);
    assert.equal(casual({seed,trip:{seed}},a),false);
    assert.equal(casual(pop,{...a,margem:true}),false);
  }
  assert.ok(special>2800&&special<3200);
  const choices=Array.from({length:100},(_,id)=>casual({seed:7182},{...a,id}));
  assert.equal(new Set(choices).size,2);
});

test('Feline forelimbs keep both segment lengths while the paws touch the bark',()=>{
  const {felinePose,plan}=fauna();
  const cats=['gato-do-mato-grande','gato-maracaja','jaguarundi','jaguatirica','puma'];
  for(const [v,id] of cats.entries()){
    const base=[34,38,27,34,34][v];
    for(let frame=0;frame<600;frame++){
      const {t,k}=plan(id,frame/60);
      const {trunk,near,far,upper,fore}=felinePose(v,base,t,k);
      for(const [side,p] of [near,far].entries()){
        assert.ok(Math.abs(Math.hypot(p.ex-p.x,p.ey-p.y)-upper)<1e-6);
        assert.ok(Math.abs(Math.hypot(p.px-p.ex,p.py-p.ey)-fore)<1e-6);
        if(k===1)assert.ok(Math.abs(p.px+3-trunk-side*2)<.01);
      }
    }
  }
});
