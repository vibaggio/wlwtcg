// Main already guards the route. Check the session again before mounting either
// analytics or the existing tools. The reporting RPC independently checks admins.
(()=>{
 'use strict';
 if(typeof AdminTab!=='function')return;
 const Original=AdminTab,{createElement:h,useEffect,useState}=React;
 let style;
 function styles(){
   return style||(style=new Promise((resolve,reject)=>{
     const el=document.createElement('link');el.rel='stylesheet';el.href='emae/admin-painel.css?v=1';
     el.onload=resolve;el.onerror=()=>{style=null;el.remove();reject(Error())};
     document.head.append(el);
   }))
 }
 AdminTab=function AdminGate(){
   const [entry,set]=useState(null),[generation,reset]=useState(0);
   useEffect(()=>{
     let active=true,serial=0,owner;
     const blocked=()=>{serial++;if(active)set(false)};
     async function verify(){
       const ticket=++serial;
       try{
         const {data:{session}}=await db.auth.getSession();
         const id=session?.user?.id;
         if(!id||owner&&id!==owner)throw Error();
         owner=id;
         const {data,error}=await db.rpc('app_is_admin');
         if(error||data!==true)throw Error();
         if(!active||ticket!==serial)return;
         const [mod]=await Promise.all([import('./admin-painel.js?v=1-petalas1-ciclos2-contas1-vendas1-fim1'),styles()]);
         if(active&&ticket===serial)set({view:mod.default,owner})
       }catch{if(active&&ticket===serial)blocked()}
     }
     const auth=db.auth.onAuthStateChange((event,session)=>{
       if(event==='SIGNED_OUT'||owner&&owner!==session?.user?.id)blocked();
     });
     const check=()=>{if(!document.hidden)verify()};
     const hide=()=>{serial++;set(null)};
     const visibility=()=>document.hidden?hide():verify();
     window.addEventListener('pagehide',hide);window.addEventListener('pageshow',check);
     document.addEventListener('visibilitychange',visibility);
     const id=setInterval(check,60000);
     verify();
     return ()=>{active=false;serial++;clearInterval(id);auth.data.subscription.unsubscribe();
       window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',check);
       document.removeEventListener('visibilitychange',visibility)}
   },[generation]);
   if(!entry)return h('div',{className:'panel',role:'status'},entry===null?'Verificando acesso…':
      h(React.Fragment,null,'Não foi possível autorizar o painel. ',h('button',{type:'button',onClick:()=>{set(null);reset(g=>g+1)}},'Verificar novamente')));
   return h(entry.view,{key:entry.owner,client:db,Tools:Original,deny:()=>set(false)})
 }
})();
