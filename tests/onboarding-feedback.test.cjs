const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=read('app.min.js'),shop=read('shop-and-album.js'),html=read('index.html');
const source=app.slice(app.indexOf('function FirstPackNext('),app.indexOf('function PackContents('));
function setup({count=1,fail=false,storageFail=false,cards=Array.from({length:5},(_,i)=>({card_id:String(i)}))}={}){
 let states=[false,false],index=0,effect,stored,navigated;
 const React={createElement:(type,props,...children)=>({type,props,children}),useState:()=>{const i=index++;return [states[i],v=>{states[i]=v}]},useEffect:fn=>{effect=fn}};
 const context={React,db:{from:()=>({select:async()=>{if(fail)throw Error('network');return {count}}})},localStorage:{setItem:(k,v)=>{if(storageFail)throw Error('storage');stored=[k,v]}}};
 vm.runInNewContext(source,context);
 const render=()=>{index=0;return context.FirstPackNext({cards,onNavigate:v=>{navigated=v},lang:'pt'})};
 return {render,async init(){render();effect();await new Promise(r=>setImmediate(r));return render()},stored:()=>stored,navigated:()=>navigated};
}
test('first pack selects exact five cards and navigates',async()=>{const s=setup(),view=await s.init();assert.ok(view);view.children[0].props.onClick();assert.deepEqual(s.stored(),['wl_lastteam','["0","1","2","3","4"]']);assert.equal(s.navigated(),'jogar')});
test('later packs, failed count, and duplicate IDs do not offer shortcut',async()=>{for(const options of [{count:2},{fail:true},{cards:Array.from({length:5},()=>({card_id:'same'}))}])assert.equal(await setup(options).init(),null)});
test('storage failure leaves player in place and displays recovery',async()=>{const s=setup({storageFail:true}),view=await s.init();view.children[0].props.onClick();assert.equal(s.navigated(),undefined);assert.equal(s.render().children[1].props.role,'status')});
test('explicit integration in both pack paths and feedback',()=>{assert.match(app,/allRevealed&&React.createElement\(React.Fragment,null,React.createElement\(FirstPackNext/);assert.match(app,/summary:packSummary,onNavigate,visitAlbum:/);assert.match(shop,/h\(PackReveal,\{lang,coins,onNavigate,/);assert.match(app,/function FeedbackTab\(props\).*FeedbackForm.*ReturnQuestion/);assert.doesNotMatch(html,/<script[^>]+src="alpha-onboarding.js"/);new vm.Script(app);new vm.Script(shop)});
