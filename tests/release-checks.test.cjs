const test=require('node:test'),assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {watch}=require('../scripts/startup-diagnostics.cjs');
const {deployment}=require('../scripts/wait-for-pages.cjs');
const flow=readFileSync(join(__dirname,'../.github/workflows/wildlens-qa-collection.yml'),'utf8');
const src=flow.split("node <<'JS'\n")[1].split('\n          JS')[0];
test('Pages gate follows the main release, not the order of jobs or previous successful builds',()=>{
 const run={id:21,path:'dynamic/pages/pages-build-deployment',event:'dynamic',head_branch:'main',head_sha:'new',status:'in_progress'};
 const other=[{...run,id:30,head_sha:'old',conclusion:'success'},{...run,id:31,head_branch:'other'},{...run,id:32,path:'tests'}];
 assert.equal(deployment(other,'new'),undefined);
 assert.equal(deployment([...other,{...run,id:20,conclusion:'success'},run],'new'),run);
 assert.match(flow,/login:\n    needs: published/);
 assert.match(flow,/needs.published.outputs.html/);
 assert(!flow.includes('github.event.before'));
 assert(src.indexOf('await landing.body()')>0&&src.indexOf('await landing.body()')<src.indexOf('fill(EMAIL)'));
 assert.equal((src.match(/await p\.goto\(/g)||[]).length,1);
 assert.doesNotThrow(()=>new Function(src));
});
test('QA reads only its own field dates without playing or pinning',()=>{
 const safe=Function('owner',src.slice(src.indexOf('const allowed='),src.indexOf('const dims='))+';return safe')('qa-id');
 assert(safe('app_field_dates',{p_player:'qa-id'}));
 for(const args of [{p_player:'other'},{p_player:'qa-id',p_pin:true},{p_player:'qa-id',p_choice:1},{}])
  assert.equal(safe('app_field_dates',args),false);
 for(const name of ['app_burn_card','app_paste_card','app_buy_pack','app_set_showcase'])assert(!safe(name,{}));
 assert(!safe('app_nature_cycle',{p_show:true}));
});
test('diagnostics isolate source, position, HTTP and step without logging submitted values',()=>{
 const page=new EventEmitter(),log=[],origin='https://wildlens.test';
 const {issues}=watch(page,origin,()=>'public',(...row)=>log.push(row));
 const url=origin+'/app.min.js?token=do-not-log#private';
 page.emit('pageerror',{name:'ReferenceError',message:'React is not defined',stack:'ReferenceError: do-not-log\n    at a ('+url+':22:17)'});
 const req={url:()=>url,resourceType:()=>'script',failure:()=>({errorText:'net::ERR_FAILED'})};
 page.emit('response',{url:req.url,request:()=>req,status:()=>503});
 page.emit('requestfailed',req);
 page.emit('console',{text:()=>'[WildLens startup] WL-REACT 0 0'});
 page.emit('pageerror',{name:'do-not-log',message:'user@example.test',stack:'Error\n    at https://wildlens.test/private.js:2:2'});
 assert.equal(issues.length,5);
 assert.equal(issues[0].file,'app.min.js');
 assert.equal(issues[0].reason,'React missing');
 assert.equal(issues[0].column,17);
 assert.equal(issues[0].line,22);
 assert.equal(issues[1].status,503);
 assert.equal(issues[2].reason,'net::ERR_FAILED');
 assert.equal(issues[3].code,'WL-REACT');
 assert.equal(issues[4].file,'other');
 assert.doesNotMatch(JSON.stringify(log),/do-not-log|token|private|user@/);
});
