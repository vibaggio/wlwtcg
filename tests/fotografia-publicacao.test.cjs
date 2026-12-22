// Exercita o componente real com transporte simulado. Não usa contas ou fotos de pessoas.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../emae/fotografos.js'),'utf8')
  .replace('return Panel;','return Review;');
async function scenario({status='pendente',rights=true,confirm=true,error=null,failFinish=false}={}){
  const calls=[],messages=[],uploads=[],values=[];
  let i=0;
  const React={useState(value){const index=i++;return [Object.hasOwn(values,index)?values[index]:value,v=>values[index]=v]},
    useRef:current=>({current}),createElement:(tag,props,...children)=>({tag,props,children})};
  const db={rpc:async(name,params)=>{
    calls.push(name);assert.equal(params.p_id,'teste');
    if(name==='app_photo_finish'&&failFinish)throw Error('interrupção');
  },storage:{from:bucket=>({upload:async(key,blob,opts)=>{
    calls.push('upload');uploads.push([bucket,key,blob.type,opts.contentType,opts.upsert]);return {error};
  }})}};
  const Review=vm.runInNewContext(source+'\nEmaePhotography',{React,db,Blob,atob,window:{confirm:()=>confirm},
    fieldResult:x=>x,useFieldProfile:()=>({data:'/9j/2Q=='}),FieldStatus(){}});
  function render(){i=0;return Review({s:{id:'teste',species_id:'especie',status,rev:1},catalog:[],refresh:m=>messages.push(m)}).children.filter(Boolean)}
  if(rights)render().find(n=>n.tag==='label').children[0].props.onChange({target:{checked:true}});
  const button=render().find(n=>n.tag==='button'&&n.props.className==='ea-primary');
  assert.equal(button.props.disabled,!rights);
  if(!button.props.disabled){button.props.onClick();button.props.onClick()}
  await new Promise(resolve=>setImmediate(resolve));
  for(const row of uploads)assert.deepEqual(row,['fotos','submissions/teste.jpg','image/jpeg','image/jpeg',false]);
  return {calls,messages};
}
const success='Publicação concluída.';
test('Crédito sem confirmação ou autorização não publica',async()=>{
  for(const config of [{rights:false},{confirm:false}])assert.deepEqual((await scenario(config)).calls,[]);
});
test('Clique duplo publica um JPEG uma única vez sem sobrescrever',async()=>{
  assert.deepEqual(await scenario(),{calls:['app_photo_accept','upload','app_photo_finish'],messages:[success]});
});
test('Falha de armazenamento mantém a foto aceita e oferece retomada',async()=>{
  const r=await scenario({error:{message:'timeout'}});
  assert.deepEqual(r.calls,['app_photo_accept','upload']);assert.match(r.messages[0],/Concluir publicação/);
});
test('Falha na conclusão permite retomar sem novo aceite',async()=>{
  const r=await scenario({failFinish:true});assert.match(r.messages[0],/incompleta/);
  const retry=await scenario({status:'aceita',error:{error:'Duplicate',message:'already exists'}});
  assert.deepEqual(retry,{calls:['upload','app_photo_finish'],messages:[success]});
});
