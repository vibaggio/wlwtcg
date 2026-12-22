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
const {verify,expected}=require('../scripts/check-frontend-integrity.cjs');
test('three pinned same-origin scripts load in order after the startup guard',()=>{
 assert.equal(verify().length,3);
 assert.ok(html.indexOf('id="wl-startup-guard"')<html.indexOf(expected[0][1]));
 assert.ok(html.indexOf(expected[2][1])<html.indexOf('src="field-sprites.js'));
 assert.match(html,/<script src="app\.min\.js[^"]*" data-startup>/);
 for(const [,file] of expected)assert.ok(fs.existsSync(path.join(__dirname,'..',path.dirname(file),'LICENSE.txt')));
});
test('the integrity check rejects modified bytes, external URLs, stale hashes and duplicates',()=>{
 assert.throws(()=>verify(html,()=>Buffer.from('unexpected')),/mismatch/);
 for(const url of ['https://example.test/other.js','//example.test/other.js'])assert.throws(()=>verify(html+'<script src="'+url+'"></script>'),/External/);
 assert.throws(()=>verify(html.replace(expected[1][2],'old')),/tag/);
 assert.throws(()=>verify(html+'<script src="'+expected[1][1]+'"></script>'),/tag/);
});
