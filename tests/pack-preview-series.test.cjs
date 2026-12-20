const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name));
const shop=read('shop-and-album.js').toString();
function load(){
 const React={createElement:(name,props,...children)=>({name,props,children})};
 const context=vm.createContext({React});
 vm.runInContext(shop,context);
 return {context,React,series:vm.runInContext('PACK_PREVIEW_SERIES',context)};
}
test('All 20 teasers are localized, uniquely illustrated and independent of shop offers',()=>{
 const {context,series}=load(),models=[...vm.runInContext('PACK_LOCKED_PREVIEWS',context),...series.flatMap(s=>s.packs)];
 assert.equal(models.length,20);
 assert.equal(new Set(models.map(m=>m.key)).size,20);
 const images=new Set();
 for(const model of models){
  for(const field of Object.keys(model))assert.ok(['key','title','stamp','kind','art','cover'].includes(field));
  for(const prop of [model.title,model.kind,...(model.stamp?[model.stamp,model.cover]:[])]){
   assert.equal(prop.length,2);
   assert.ok(prop.every(s=>s.trim().length));
  }
  images.add(read(model.art).toString('base64'));
 }
 assert.equal(images.size,models.length);
});
test('Only the editorial series becomes visible at its UTC boundary, even in an open shop',()=>{
 const {context,React,series}=load();
 const at=Date.UTC(2030,0,1),timers=new Map();
 let now=at-10,clock=now,dispose;
 context.Date=class extends Date{static now(){return clock}};
 context.setTimeout=(fn,ms)=>{timers.set(ms,fn);return ms};
 context.clearTimeout=id=>timers.delete(id);
 React.useState=init=>init===null?[null,()=>{}]:[now,value=>{now=value}];
 React.useEffect=effect=>{dispose?.();dispose=effect()};
 series[0].previewFrom='2030-01-01T00:00:00Z';
 series[1].previewFrom='2030-02-30T00:00:00Z';
 series[2].previewFrom='invalid';
 const render=()=>context.PackPreviewSeries({lang:'pt'});
 assert.equal(render(),null);
 assert.ok(timers.has(10));
 clock=at;
 timers.get(10)();
 const grid=render().children[1];
 assert.equal(grid.props['data-series'],'fauna');
 assert.equal(grid.children[0].length,6);
 assert.equal(timers.size,0);
 series[0].previewFrom='2099-01-01T00:00:00Z';
 assert.equal(render(),null);
 assert.ok(timers.has(2147483647));
 dispose();
 assert.equal(timers.size,0);
});
