// RA03 • Apenas ensaio. A coleção e o servidor continuam donos do inventário.
(()=>{
  'use strict';
  const {createElement:h,useMemo,useRef,useState,useLayoutEffect,useSyncExternalStore}=globalThis.React||{};
  const prefix='emae:ensaio:ra03:protecao:v1:';
  const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(id)
    && !/^(null|undefined|false|true|0|00000000-0000-0000-0000-000000000000)$/i.test(id);
  const failed=Symbol('read failure');
  const listeners=new Set();
  const refresh=()=>listeners.forEach(fn=>fn());
  function raw(owner){
    if(!valid(owner))return failed;
    try{return localStorage.getItem(prefix+owner)}catch{return failed}
  }
  function decode(owner,value){
    if(value===null)return new Set();
    if(typeof value!=='string')return null;
    try{
      const row=JSON.parse(value);
      if(row?.version!==1||row.owner!==owner||Object.keys(row).length!==3||
        !Array.isArray(row.ids)||!row.ids.every(valid))return null;
      const ids=new Set(row.ids);
      return ids.size===row.ids.length?ids:null;
    }catch{return null}
  }
  function state(ids,id){
    return !ids||!valid(id)?'indisponivel':ids.has(id)?'protegida':'livre';
  }
  // Contrato de A1/A3. Nunca confiar no último desenho da interface ao confirmar.
  function estado(ownerId,cardId){
    return state(decode(ownerId,raw(ownerId)),cardId);
  }
  function subscribe(notify){
    const changed=e=>{if(e.key===null||e.key?.startsWith(prefix))notify()};
    listeners.add(notify);
    window.addEventListener('storage',changed);
    window.addEventListener('pageshow',notify);
    window.addEventListener('focus',notify);
    document.addEventListener('visibilitychange',notify);
    return ()=>{
      listeners.delete(notify);
      window.removeEventListener('storage',changed);
      window.removeEventListener('pageshow',notify);
      window.removeEventListener('focus',notify);
      document.removeEventListener('visibilitychange',notify);
    };
  }
  function inventory(owner,rows){
    const byId=new Map();
    for(const c of rows){
      const id=c.card_id;
      if(valid(id))byId.set(id,!byId.has(id)&&c.owner_id===owner?c:null);
    }
    return byId;
  }
  function same(a,b){return a.length===b.length&&a.every((id,i)=>id===b[i])}
  // Compartilhar a mesma fila de exclusão com o Álbum, sem repetir intenções antigas.
  const inFlight=new Set();
  async function activeOwner(client,owner){
    try{
      const result=await client.auth.getSession();
      return valid(owner)&&!result.error&&result.data?.session?.user?.id===owner;
    }catch{return false}
  }
  async function withOwner(owner,en,task){
    const denied=()=>new Error(en?'Action in progress. Check the selection again.':'Ação em andamento. Confira a seleção novamente.');
    if(!valid(owner)||inFlight.has(owner))throw denied();
    inFlight.add(owner);
    try{
      if(!navigator.locks?.request)return await task();
      return await navigator.locks.request(prefix+owner,{ifAvailable:true},lock=>{
        if(!lock)throw denied();
        return task();
      });
    }finally{inFlight.delete(owner)}
  }
  function useCollection(owner,rows,selection,en){
    const t=(pt,eng)=>en?eng:pt;
    const value=useSyncExternalStore(subscribe,()=>raw(owner));
    const ids=useMemo(()=>decode(owner,value),[owner,value]);
    const byId=useMemo(()=>inventory(owner,rows),[owner,rows]);
    const chosen=useMemo(()=>Object.keys(selection).filter(id=>selection[id]),[selection]);
    const current=useRef(null);
    useLayoutEffect(()=>{
      current.current={owner,byId,chosen};
      return ()=>{current.current=null};
    },[owner,byId,chosen]);
    const status=id=>byId.get(id)?state(ids,id):'indisponivel';
    const label=id=>status(id)==='protegida'?t('Protegida neste navegador','Protected in this browser'):
      status(id)==='indisponivel'?t('Proteção indisponível','Protection unavailable'):'';
    function present(list,batch){
      const now=current.current;
      return now?.owner===owner&&list.length>0&&new Set(list).size===list.length&&
        list.every(id=>now.byId.get(id))&&(!batch||same(now.chosen,list));
    }
    function can(list,batch=false){
      const fresh=decode(owner,raw(owner));
      return !!fresh&&present(list,batch)&&list.every(id=>!fresh.has(id));
    }
    const exclusive=task=>withOwner(owner,en,task);
    // Compare a revisão exibida dentro da seção crítica. Uma única gravação
    // troca o conjunto inteiro. Nenhuma escrita substitui um registro inválido.
    async function change(list,batch,unlock){
      function commit(){
        const before=raw(owner),next=decode(owner,before);
        if(!present(list,batch)||!next||before!==value)return 'stale';
        for(const id of list)if(unlock)next.delete(id);else next.add(id);
        const after=JSON.stringify({version:1,owner,ids:[...next].sort()});
        localStorage.setItem(prefix+owner,after);
        return raw(owner)===after?'ok':'failed';
      }
      try{
        return await exclusive(commit);
      }catch{return 'failed'}finally{refresh()}
    }
    function mark(id){
      const text=label(id);
      return text&&h('span',{className:'el-mark','aria-hidden':true,title:text,'data-state':status(id)},
        status(id)==='protegida'?icon(false):'!');
    }
    function controls(list,busy,batch=false){
      return h(Controls,{key:owner,byId,value,status,t,en,list,batch,busy,change});
    }
    return {can,exclusive,mark,label,status,controls,blocked:chosen.some(id=>status(id)!=='livre')};
  }

  function icon(open){
    return h('svg',{width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      strokeWidth:1.9,strokeLinecap:'round','aria-hidden':true},
      h('rect',{x:4,y:10,width:16,height:12,rx:3}),
      h('path',{d:(open?'M7 10V7a5 5 0 0 1 10 0':'M7 10V7a5 5 0 0 1 10 0v3')+'M12 15v2'}));
  }
  const button=(label,click,props)=>h('button',{type:'button',onClick:click,...props},label);

  function Review({review,stale,t,en,close,confirm,pending}){
    const ref=useRef(),cancel=useRef(),title=React.useId();
    useLayoutEffect(()=>{
      const el=ref.current;
      el.showModal();
      cancel.current.focus({preventScroll:true});
      return ()=>el.close();
    },[]);
    return h('dialog',{ref,className:'el-review','aria-labelledby':title,'aria-describedby':title+'-note',
      onCancel:e=>{e.preventDefault();e.stopPropagation();if(!pending)close()},
      onClick:e=>{e.stopPropagation();if(e.target===ref.current&&!pending)close()}},
      h('section',null,
        h('h3',{id:title},review.cards.length===1?t('Desbloquear esta cópia?','Unlock this copy?'):
          t('Desbloquear cópias','Unlock copies')+' ('+review.cards.length+')'),
        h('p',{id:title+'-note'},t('Você poderá devolver ou colar a seleção. O desbloqueio vale só neste navegador.',
          'You will be able to return or paste the selection. Unlocking applies only in this browser.')),
        stale?h('p',{role:'alert'},t('A coleção ou a proteção mudou. Cancele e confira a seleção.',
          'Your collection or protection changed. Cancel and review the selection.')):
        h('ul',{tabIndex:0},review.cards.map(c=>h('li',{key:c.card_id},
          h('b',null,(en&&c.english)||c.common_name,' · ',/^[1-9]\d*$/.test(c.serial_number)?'#'+c.serial_number:t('Sem número','No number')),
          h('small',null,[globalThis.WildLensCards?.modelName(c.frame_key||'legacy',en),
            globalThis.EmaeAcervo?.floatText(c.float_score,en),t('Final do ID ','ID ending ')+c.card_id.slice(-8)].filter(Boolean).join(' · '))))),
        h('div',null,button(t('Cancelar','Cancel'),close,{ref:cancel,disabled:pending}),
          button(t('Desbloquear','Unlock'),confirm,{className:'el-accept',disabled:pending||stale}))));
  }

  function Controls({byId,value,status,t,en,list,batch,busy,change}){
    const [review,ask]=useState(null),[error,report]=useState(null),[pending,set]=useState(false);
    const guard=useRef(false),trigger=useRef(),panel=useRef();
    const missing=list.some(id=>status(id)==='indisponivel');
    const locked=list.filter(id=>status(id)==='protegida');
    const all=locked.length===list.length;
    const stale=review&&(missing||value!==review.value||!same(review.list,list));
    function restore(){
      ask(null);
      requestAnimationFrame(()=>{
        const el=trigger.current;
        (el?.isConnected&&!el.disabled?el:panel.current?.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
      });
    }
    async function apply(unlock){
      if(guard.current||busy||missing||stale||(unlock&&!review))return;
      guard.current=true;set(true);report(null);
      try{
        const result=await change(list,batch,unlock);
        if(result!=='ok')report(result);
      }finally{
        guard.current=false;set(false);restore();
      }
    }
    const action=(unlock,label)=>button(h(React.Fragment,null,icon(unlock),label),e=>{
      trigger.current=e.currentTarget;report(null);
      if(unlock)ask({list,value,cards:locked.map(id=>byId.get(id))});
      else apply(false);
    },{key:unlock?'unlock':'lock',className:unlock?'el-unlock':'el-lock',disabled:busy||pending,
       'aria-haspopup':unlock?'dialog':undefined});
    return h('div',{className:'el-controls',ref:panel,'data-locked':!!locked.length},
      h('div',{className:'el-line'},
        h('strong',{role:'status'},missing?t('Proteção indisponível','Protection unavailable'):
          batch?t('Protegidas','Protected')+' · '+locked.length+'/'+list.length:
          all?t('Cópia protegida','Copy protected'):t('Proteção da cópia','Copy protection')),
        !missing&&!all&&action(false,batch?t('Proteger','Protect')+' ('+(list.length-locked.length)+')':t('Proteger','Protect')),
        !missing&&locked.length>0&&action(true,t('Desbloquear','Unlock')+(batch?' ('+locked.length+')':''))),
      h('p',null,missing?t('Não foi possível conferir as cópias. Devolução e colagem bloqueadas.',
        'Could not verify copies. Return and paste are blocked.'):
        t('Só neste navegador. Limpar os dados remove a proteção.','Only in this browser. Clearing data removes protection.')),
      batch&&!missing&&locked.length>0&&h('p',null,t('Para devolver, desmarque as protegidas.','Deselect protected copies to return the rest.')),
      error&&h('p',{role:'alert'},error==='stale'?t('A seleção ou a proteção mudou. Confira as cópias.',
        'Selection or protection changed. Review the copies.'):t('Não foi possível confirmar a gravação. Confira a proteção antes de continuar.',
        'Could not verify the save. Check protection before continuing.')),
      review&&h(Review,{review,stale,t,en,close:restore,confirm:()=>apply(true),pending}));
  }
  globalThis.EmaeProtecao=Object.freeze({estado,useCollection,withOwner,activeOwner});
})();
