const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const source=html.match(/<script id="wl-startup-guard">([\s\S]*?)<\/script>/)[1];
function setup(mounted=false){
 let hasChildren=mounted,reloaded=0;const timers=[],events={};
 const loading={hidden:false},error={hidden:true},retry={addEventListener:(name,fn)=>events[name]=fn};
 const root={hasChildNodes:()=>hasChildren};
 class Script{constructor(marked){this.marked=marked}hasAttribute(name){return name==="data-startup"&&this.marked}}
 const context={HTMLScriptElement:Script,document:{getElementById:id=>({"root":root,"startup-loading":loading,"startup-error":error,"startup-retry":retry}[id])},window:{addEventListener:(name,fn)=>events[name]=fn},location:{reload:()=>reloaded++},setTimeout:(fn,ms)=>timers.push({fn,ms})};
 vm.runInNewContext(source,context);
 return {loading,error,events,timers,Script,mount:()=>{hasChildren=true},reloaded:()=>reloaded};
}
test("startup provides bilingual noscript and accessible recovery",()=>{assert.match(html,/<noscript>\s*<p>Ative o JavaScript/);assert.match(html,/id="startup-loading" role="status"/);assert.match(html,/id="startup-error" hidden>\s*<p role="alert"/);assert.match(html,/mailto:contato@wildlens\.com\.br/);assert.match(html,/#root:not\(:empty\) \+ #startup/);assert.match(html,/@media\(prefers-reduced-motion:reduce\)/)});
test("essential resource failure shows retry immediately; irrelevant errors ignored",()=>{const s=setup();s.events.error({target:new s.Script(false)});s.events.error({target:{}});assert.equal(s.error.hidden,true);s.events.error({target:new s.Script(true)});assert.equal(s.loading.hidden,true);assert.equal(s.error.hidden,false);s.events.click();assert.equal(s.reloaded(),1)});
test("timeout after load handles failed mount but never hides mounted app",()=>{for(const mounted of [true,false]){const s=setup(mounted);s.events.load();assert.equal(s.timers[0].ms,10000);s.timers[0].fn();assert.equal(s.error.hidden,mounted)}const s=setup();s.events.load();s.mount();s.timers[0].fn();assert.equal(s.error.hidden,true)});
test("late script error does not replace an already mounted application",()=>{const s=setup(true);s.events.error({target:new s.Script(true)});assert.equal(s.error.hidden,true)});
test("all three CDN scripts have exact versions, anonymous CORS and SHA-384",()=>{const tags=[...html.matchAll(/<script\b[^>]*\bsrc="https:\/\/[^"]+"[^>]*>/g)].map(m=>m[0]);assert.equal(tags.length,3);for(const tag of tags){assert.match(tag,/data-startup/);assert.match(tag,/crossorigin="anonymous"/);assert.match(tag,/integrity="sha384-[A-Za-z0-9+/]{64}"/);assert.match(tag,/@\d+\.\d+\.\d+\//)}assert.match(tags[2],/@supabase\/supabase-js@2\.120\.0\/dist\/umd\/supabase\.js/);assert.ok(html.indexOf('id="wl-startup-guard"')<html.indexOf(tags[0]));assert.match(html,/<script src="app\.min\.js[^"]*" data-startup>/)});
