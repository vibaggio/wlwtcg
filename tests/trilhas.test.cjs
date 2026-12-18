"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"..","field-journal.js"),"utf8");
const flag="const enabled = false;";
const state=()=>({active:null,used:1,finished:1,owned:["tripod"],routes:[],
  now:new Date().toISOString(),reset:new Date(Date.now()+60000).toISOString(),
  practiceAllowed:true,practiceRevision:42});

function setup({enabled=true,read=async()=>state(),rpc=async()=>({data:state()})}={}) {
  const calls=[],links=[],messages=[];
  let auth;
  const context={
    window:{WL_TREINO41:true,addEventListener(){},removeEventListener(){}},
    location:{search:"?trilhas=1",assign:url=>links.push(url)},
    document:{readyState:"complete"},crypto:require("node:crypto").webcrypto,
    localStorage:{setItem:key=>messages.push(key),removeItem(){}},
    AbortController,setTimeout,clearTimeout,
    db:{auth:{onAuthStateChange(fn){auth=fn;fn("INITIAL_SESSION",{user:{id:"A"}})}},
      rpc:(name,args)=>{calls.push([name,args]);return rpc()}},
    fetch:async(url,options)=>{calls.push([url,options]);return {ok:true,json:read}}
  };
  assert.equal(source.split(flag).length,2);
  const js=enabled?source.replace(flag,"const enabled = true;"):source;
  const adapter=vm.runInNewContext(js+"\ntrailPractice",context,{timeout:1500});
  const invite=(data,extra={})=>adapter.invite({
    h:(tag,props,...children)=>({tag,props,children}),t:pt=>pt,state:data,userId:"A",
    pending:{current:false},offset:{current:0},...extra
  });
  return {adapter,calls,links,messages,invite,session:id=>auth(id?"SIGNED_IN":"SIGNED_OUT",{user:{id}}),hasListener:!!auth};
}

test("Static release ignores browser flags and registers no session listener",()=>{
  const s=setup({enabled:false});
  assert.equal(s.adapter,null);
  assert.equal(s.hasListener,false);
  assert.deepEqual(s.calls,[]);
});

test("Only a fresh private response grants entry, without sending the profile or gear in the URL",async()=>{
  const s=setup();
  const {data}=await s.adapter.visit("status",{},"A");
  assert.equal(s.calls.length,1);
  const [url,options]=s.calls[0];
  assert.equal(url,"/trilhas/estado");
  assert.equal(options.cache,"no-store");
  assert.equal(options.headers["X-WL-Perfil"],"A");
  assert.equal(options.credentials,"same-origin");
  assert.equal(options.redirect,"error");
  assert.equal(s.invite({...data}),null);
  for(const value of [{busy:true},{error:true},{expired:true},{userId:"B"},{pending:{current:true}},{offset:{current:120000}}])
    assert.equal(s.invite(data,value),null);
  const button=s.invite(data).children.at(-1),event={currentTarget:{disabled:false}};
  button.props.onClick(event);
  button.props.onClick(event);
  assert.equal(s.links.length,1);
  assert.match(s.links[0],/^\/trilhas\/index\.html\?wlEntrada=(?:\d+-){3}\d+&wlRevisao=42$/);
});

test("Denied, expired, active and malformed responses never open practice",async()=>{
  for(const values of [{practiceAllowed:false},{practiceAllowed:1},{practiceRevision:0},
      {practiceRevision:1.2},{practiceRevision:"42"},{practiceRevision:null},
      {active:{id:"out"}},{reset:"2000-01-01"},{owned:null},{used:-1}]){
    const s=setup({read:async()=>({...state(),...values})});
    const result=await s.adapter.visit("status",{},"A");
    assert.equal(s.invite(result.data),null);
  }
});

test("Sign-out invalidates old buttons, even after the same profile returns",async()=>{
  const s=setup();
  const {data}=await s.adapter.visit("status",{},"A");
  const button=s.invite(data).children.at(-1);
  s.session(null);
  s.session("A");
  button.props.onClick({currentTarget:{disabled:false}});
  assert.deepEqual(s.links,[]);
  assert.equal(s.invite(data),null);
  assert.deepEqual(s.messages,["wl.trilhas.fim40"]);
});

test("Changing accounts during a read discards its grant",async()=>{
  const s=setup({read:async()=>{s.session("B");s.session("A");return state()}});
  const {data}=await s.adapter.visit("status",{},"A");
  assert.equal(s.invite(data),null);
});

test("The automatic expedition stays available and never repeats a write on failure",async()=>{
  for(const action of ["status","sync","start","decide","reveal"]){
    const s=setup({read:async()=>{throw Error("offline")}});
    const args={p_action:action==="start"?"start_v2":action};
    const {data}=await s.adapter.visit(action,args,"A");
    assert.equal(s.invite(data),null);
    assert.deepEqual(s.calls.filter(([name])=>name==="app_timed_expedition"),[["app_timed_expedition",args]]);
    assert.equal(s.calls.length,["start","decide"].includes(action)?1:2);
  }
});

test("A confirmed departure closes training in other tabs",async()=>{
  const s=setup({rpc:async()=>({data:{...state(),active:{id:"out"}}})});
  await s.adapter.visit("start",{p_action:"start_v2"},"A");
  assert.deepEqual(s.messages,["wl.trilhas.fim40"]);
  assert.equal(s.calls.length,1);
});

test("After reveal, counters, equipment and reset must match before practice resumes",async()=>{
  const data=state();
  for(const extra of [{used:2},{finished:2},{owned:[]},{reset:new Date(Date.now()+120000).toISOString()},{}]){
    const s=setup({read:async()=>({...data,...extra}),rpc:async()=>({data})});
    const result=await s.adapter.visit("reveal",{p_action:"reveal"},"A");
    assert.equal(!!s.invite(result.data),!Object.keys(extra).length);
    assert.equal(s.calls.length,2);
  }
});
