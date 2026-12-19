'use strict';
// Mensagens antigas são descartadas. Apenas uma leitura por vez, com retomada ao voltar à aba.
function conectarDuelo(api,ui){
 let room=null,version=0,writing=false,timer,closed=false,failures=0,controller=null;
 const terminal=r=>r.closedBy!==null||r.step===10;
 const readable=()=>room&&!closed&&!terminal(room);
 const notify=msg=>ui.status(msg,room);
 function schedule(immediate=false){
  clearTimeout(timer);
  if(!readable()||writing)return;
  const delay=failures?Math.min(12000,900*2**failures):document.hidden?9000:room.mine||room.waiting?1500:3800;
  timer=setTimeout(()=>request('state',room.code,room.rev),immediate?0:delay);
 }
 function wake(){if(!document.hidden&&!controller)schedule(true)}
 async function request(action,code=null,n=null,data=null){
  const poll=action==='state';
  if(closed||writing||(poll&&controller))return;
  clearTimeout(timer);
  const ticket=++version;
  controller?.abort();
  const local=new AbortController();controller=local;
  if(!poll){writing=true;ui.freeze(true);notify(action==='move'?'Confirmando sua foto…':'Conectando à sala…')}
  let timeout;
  try{
   const res=await Promise.race([
     api.call(action==='resume'?'state':action,code,n,data,local.signal),
     new Promise((_,reject)=>{timeout=setTimeout(()=>{reject(Error('Tempo esgotado'));local.abort()},10500)})
   ]);
   if(closed||ticket!==version)return;
   if(!res||!/^P[A-F0-9]{11}$/.test(res.code)||(code&&res.code!==code))throw Error('Sala divergente');
   failures=0;
   if(res.preview){notify('');ui.preview(res);return}
   if(!res.same&&(!room||res.rev>room.rev)){
    const previous=room;
    ui.update(res,previous);
    room=res;
    api.save(res.closedBy===null?res.code:'');
   }
   notify('');
   if(action==='close'&&room.closedBy===null&&room.step<10)ui.warn('A partida avançou. Confira a mesa antes de encerrar.');
  }catch(e){
   if(closed||ticket!==version)return;
   if(e.rule){
    const missing=e.message==='Sala indisponível.';
    if(missing&&(poll||action==='resume'||room)){
      api.save('');dispose();ui.expired();return;
    }
    notify('');ui.warn(e.message);
   }else{
    failures++;
    if(room){
      notify('Reconectando… Aguardando o servidor confirmar a situação da sala.');
      if(action==='move')ui.warn('A confirmação ainda não chegou. A mesa será atualizada automaticamente. Reenviar a mesma foto é seguro.');
    }else{
      notify('Falha de conexão. Tente novamente.');
      ui.warn('Verifique sua conexão e tente novamente. Se já entrou, use o mesmo código.');
    }
   }
  }finally{
   clearTimeout(timeout);
   if(!closed&&ticket===version){
    controller=null;writing=false;ui.freeze(false);schedule();
   }
  }
 }
 function dispose(){
  closed=true;version++;clearTimeout(timer);controller?.abort();
  window.removeEventListener('online',wake);document.removeEventListener('visibilitychange',wake);
 }
 window.addEventListener('online',wake);document.addEventListener('visibilitychange',wake);
 return {request,dispose,get busy(){return writing},get room(){return room},refresh:wake};
}
