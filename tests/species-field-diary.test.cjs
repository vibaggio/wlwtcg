const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8");
const source=read("species-field-diary.js"),journal=read("field-journal.js"),html=read("index.html");
const ctx=vm.createContext({});vm.runInContext(source,ctx);
const entry={species_id:"05387ec0-0eed-4483-8ddc-ce5ec8cf87cd",common_name:"Capivara",scientific_name:"Hydrochoerus hydrochaeris",photographs:2,first_day:"2026-12-01",last_day:"2026-12-12",biomes:["Pantanal","Amazônia"],in_album:false};
const payload=(items=[entry])=>({total:items.length,unresolved:0,items});
test("normalizes valid records, strips unexpected fields",()=>{const r=ctx.normalizeSpeciesFieldHistory(payload([{...entry,player_id:"private",biomes:["Pantanal","Pantanal"]}])).items[0];assert.equal(r.photographs,2);assert.equal(r.biomes.length,1);assert.equal(r.in_album,false);assert.ok(!Object.hasOwn(r,"player_id"))});
test("rejects corrupt dates, counts, ids, duplicate species and unexpected biomes",()=>{for(const p of [null,{...payload(),total:-1},{...payload(),unresolved:-1},{...payload(),total:0},payload([entry,entry]),...Object.entries({species_id:"bad",photographs:0,first_day:"2026-02-30",last_day:"2025-01-01",biomes:["unknown"],in_album:1}).map(([k,v])=>payload([{...entry,[k]:v}]))])assert.throws(()=>ctx.normalizeSpeciesFieldHistory(p))});
function render({open=true,userId="u",lang="pt",revision=1,page=0,attempt=0,result={data:payload()},oldKey,runEffect=false,rpc}={}){
 let i=0;const effects=[],updates=[],calls=[];const key=oldKey??JSON.stringify([userId,revision,page,attempt]);
 const states=[open,page,result&&{key,...result}];
 const mock={React:{createElement:(type,props,...children)=>({type,props,children}),useState:()=>[states[i++],v=>updates.push(v)],useReducer:()=>[attempt,()=>{}],useEffect:fn=>effects.push(fn),Fragment:"fragment"},db:{rpc:(...args)=>{calls.push(args);return rpc?rpc(...args):Promise.resolve({data:payload()})}}};
 const tree=vm.runInNewContext(source+"\nSpeciesFieldDiary("+JSON.stringify({userId,lang,revision})+")",mock);
 const cleanup=runEffect?effects[0]():null;return {tree,calls,updates,cleanup};
}
const tree=o=>JSON.stringify(render(o).tree);
test("Portuguese and English rendering distinguish photography from album",()=>{assert.match(tree(),/Registros fotográficos: 2/);assert.match(tree(),/Ainda não depositada/);assert.match(tree({lang:"en"}),/Photographic records: 2/);assert.match(tree({lang:"en"}),/Amazon/);assert.match(tree({result:{data:payload([{...entry,in_album:true}])}}),/Presente no álbum/)});
test("empty, unresolved, loading and error states",()=>{assert.match(tree({result:{data:{...payload([]),unresolved:2}}}),/sem identificação recuperável: 2/);assert.match(tree({result:{data:payload([])}}),/Nenhum registro/);assert.match(tree({result:null}),/Consultando/);assert.match(tree({result:{error:true}}),/indisponíveis/)});
test("signed out, collapsed and stale account or revision do not reveal records",()=>{assert.equal(render({userId:null}).tree,null);assert.doesNotMatch(tree({open:false}),/Capivara/);for(const oldKey of [JSON.stringify(["other",1,0,0]),JSON.stringify(["u",0,0,0])])assert.doesNotMatch(tree({oldKey}),/Capivara/)});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test("RPC is lazy, read-only, paginated, and takes no account id",async()=>{for(const opts of [{open:false},{userId:null}]){const r=render({...opts,runEffect:true});await settle();assert.equal(r.calls.length,0)}const r=render({page:2,runEffect:true});await settle();assert.equal(r.calls.length,1);assert.equal(r.calls[0][0],"app_species_field_history");assert.equal(JSON.stringify(r.calls[0][1]),JSON.stringify({p_offset:40,p_limit:20}));assert.equal(r.updates.at(-1).data.items[0].photographs,2)});
test("late response is discarded after cleanup",async()=>{let resolve;const r=render({runEffect:true,rpc:()=>new Promise(r=>resolve=r)});await settle();r.cleanup();resolve({data:payload()});await settle();assert.equal(r.updates.length,1);assert.equal(r.updates[0],null)});
test("RPC failure is isolated from expedition",async()=>{const r=render({runEffect:true,rpc:()=>Promise.resolve({error:new Error("offline")})});await settle();assert.equal(r.updates.at(-1).error,true)});
test("retired species view is neither loaded nor mounted",()=>{new vm.Script(source);new vm.Script(journal);assert.doesNotMatch(html,/species-field-diary\.js/);assert.doesNotMatch(journal+read("app.min.js"),/SpeciesFieldDiary/);assert.match(journal,/refreshDiary\(\);onChanged\?\.\(\)/);assert.doesNotMatch(source,/\.(insert|update|delete)\(|localStorage/);assert.ok(source.includes("(page+1)*speciesDiaryPageSize>10000"))});
