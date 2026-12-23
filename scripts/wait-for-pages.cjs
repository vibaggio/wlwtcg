// Probe the deployment without executing any old page and before exposing QA credentials.
const {readFileSync,appendFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {setTimeout:sleep}=require('node:timers/promises');
const {join}=require('node:path');
const {verify}=require('./check-frontend-integrity.cjs');
const root=join(__dirname,'..');
const site='https://wildlens.com.br';
function sha256(body){return createHash('sha256').update(body).digest('hex')}
function deployment(runs,sha){
 return runs.filter(r=>r.head_sha===sha&&r.head_branch==='main'&&r.event==='dynamic'&&r.path==='dynamic/pages/pages-build-deployment')
  .sort((a,b)=>b.id-a.id)[0];
}
async function main(){
 const {GITHUB_SHA:sha,GITHUB_TOKEN:token,GITHUB_OUTPUT:output}=process.env;
 if(!token||!output||!/^[0-9a-f]{40}$/.test(sha))throw Error('Missing deployment context');
 const files=['index.html',...verify(),'emae/datas-arte.js','emae/datas.js','emae/datas.css','emae/calendario.js','emae/guardioes.js',
  ...[1,2,3,4,5].map(n=>'emae/versos/dias-de-campo/ouro-'+n+'.webp')];
 const expected=new Map(files.map(p=>[p,sha256(readFileSync(join(root,p)))]));
 const api='https://api.github.com/repos/vibaggio/wlwtcg/actions/runs?head_sha='+sha+'&per_page=100';
 let passed=false;
 for(let i=1;i<=36;i++){
  if(i>1)await sleep(8000);
  try{
   if(!passed){
    const apiResponse=await fetch(api,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!apiResponse.ok)throw Error('Pages API HTTP '+apiResponse.status);
    const run=deployment((await apiResponse.json()).workflow_runs,sha);
    console.log('Pages',sha,run?.id||'pending',run?.conclusion||run?.status||'waiting');
    if(!run||run.status!=='completed')continue;
    if(run.conclusion!=='success'){process.exitCode=1;return}
    passed=true;
   }
   for(const path of files){
    const url=site+'/'+(path==='index.html'?'':path)+'?qa_release='+sha+'-'+i;
    const response=await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error(path+' HTTP '+response.status);
    if(sha256(Buffer.from(await response.arrayBuffer()))!==expected.get(path))throw Error(path+' awaiting exact content');
   }
   console.log('Published files match',sha,files.join(' '));
   appendFileSync(output,'html='+expected.get('index.html')+'\n');
   return;
  }catch(err){console.log('Publication probe',i,err.message)}
 }
 throw Error('No confirmed release, skipping login');
}
if(require.main===module)main().catch(err=>{console.error(err.message);process.exitCode=1});
module.exports={deployment,sha256};
