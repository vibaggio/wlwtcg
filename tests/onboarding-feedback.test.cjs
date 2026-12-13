const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=read('app.min.js'),shop=read('shop-and-album.js'),html=read('index.html');
const source=app.slice(app.indexOf('function FirstPackNext('),app.indexOf('function PackContents('));
function setup({count=1,fail=false,storageFail=false,userId='qa-user',busy=false,cards=Array.from({length:5},(_,i)=>({card_id:String(i)}))}={}){
 let states=[false,false],index=0,effect,stored,navigated,reads=[];
 const React={createElement:(type,props,...children)=>({type,props,children}),useState:()=>{const i=index++;return [states[i],v=>{states[i]=v}]},useEffect:fn=>{effect=fn}};
 const context={React,db:{from:table=>({select:cols=>({eq:(field,owner)=>({limit:async n=>{reads.push([table,cols,field,owner,n]);if(fail)throw Error('network');return {data:Array.from({length:Math.min(count,n)},(_,i)=>({id:String(i)}))}}})})})},localStorage:{setItem:(k,v)=>{if(storageFail)throw Error('storage');stored=[k,v]}}};
 vm.runInNewContext(source,context);
 const render=()=>{index=0;return context.FirstPackNext({cards,onNavigate:v=>{navigated=v},lang:'pt',userId,busy})};
 return {render,async init(){render();effect();await new Promise(r=>setImmediate(r));return render()},stored:()=>stored,navigated:()=>navigated,reads:()=>reads};
}
test('first pack selects exact five cards and navigates',async()=>{const s=setup(),view=await s.init();assert.ok(view);assert.deepEqual(s.reads(),[['pack_openings','id','user_id','qa-user',2]]);view.children[0].props.onClick();assert.deepEqual(s.stored(),['wl_lastteam','["0","1","2","3","4"]']);assert.equal(s.navigated(),'jogar')});
test('later packs, failed count, and duplicate IDs do not offer shortcut',async()=>{for(const options of [{count:0},{count:2},{count:10},{fail:true},{userId:null},{cards:Array.from({length:5},()=>({card_id:'same'}))}])assert.equal(await setup(options).init(),null)});
test('first pack shortcut cannot navigate while checkout is busy',async()=>{const s=setup({busy:true}),view=await s.init();assert.equal(view.children[0].props.disabled,true);view.children[0].props.onClick();assert.equal(s.stored(),undefined);assert.equal(s.navigated(),undefined)});
test('storage failure leaves player in place and displays recovery',async()=>{const s=setup({storageFail:true}),view=await s.init();view.children[0].props.onClick();assert.equal(s.navigated(),undefined);assert.equal(s.render().children[1].props.role,'status')});
test('legacy onboarding CSS must not hide the integrated first-pack shortcut',()=>{
 assert.doesNotMatch(html,/\.pack-play-next\s*\{\s*display\s*:\s*none/);
 assert.doesNotMatch(html,/\.first-pack-flow:has/);
});
test('explicit integration in both pack paths and feedback',()=>{assert.match(app,/allRevealed&&React.createElement\(React.Fragment,null,React.createElement\(FirstPackNext/);assert.match(app,/summary:packSummary,onNavigate,userId:session.user.id,target,visitAlbum:/);assert.match(shop,/h\(PackReveal,\{lang,coins,onNavigate,/);assert.match(app,/function FeedbackTab\(props\).*FeedbackForm.*ReturnQuestion/);assert.doesNotMatch(html,/<script[^>]+src="alpha-onboarding.js"/);new vm.Script(app);new vm.Script(shop)});

test('optional feedback renders independently, validates input, retries and prevents duplicate submissions',async()=>{
 const q=app.slice(app.indexOf('function ReturnQuestion('),app.indexOf('function FeedbackTab('));
 let states=['',''],index=0,attempts=[],response;
 const ref={current:false};
 const React={Fragment:'fragment',createElement:(type,props,...children)=>({type,props,children}),useRef:()=>ref,useState:()=>{const i=index++;return [states[i],v=>{states[i]=v}]}};
 const ctx={React,db:{rpc:(name,args)=>{attempts.push({name,args});return new Promise(resolve=>{response=resolve})}}};
 vm.runInNewContext(q,ctx);
 const render=()=>{index=0;return ctx.ReturnQuestion({lang:'pt'})};
 const event={preventDefault(){}};
 let view=render();assert.equal(view.type,'form');
 await view.props.onSubmit(event);assert.equal(attempts.length,0);
 view.children[0].children[0].children[1].props.onChange({target:{value:'  Explorar mais  '}});
 view=render();let pending=view.props.onSubmit(event);await view.props.onSubmit(event);assert.equal(attempts.length,1);assert.equal(attempts[0].name,'app_send_feedback');assert.equal(attempts[0].args.p_message,'Explorar mais');assert.equal(attempts[0].args.p_context.question,'return_intent_v1');
 response({error:Error('network')});await pending;assert.equal(render().children[0].children[2].props.role,'alert');
 pending=render().props.onSubmit(event);response({error:null});await pending;assert.equal(render().children[0].props.role,'status');await render().props.onSubmit(event);assert.equal(attempts.length,2);
});
