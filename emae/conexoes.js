// Regras de montagem puras. Os links contêm só códigos do catálogo público.
(function(root,make){
 if(typeof module==='object'&&module.exports)module.exports=make;
 else root.EmaeLab=make(EmaeDadosEQ,EmaeDecks);
})(globalThis,function(data,D){
 'use strict';
 const book=D.catalog;
 const count=ids=>{
  const result=new Map();
  for(const id of ids)result.set(id,(result.get(id)||0)+1);
  return result;
 };
 function diff(old,next){
  const a=count(old.cards),b=count(next.cards);
  const minus=(x,y)=>[...x].map(([id,n])=>[id,n-(y.get(id)||0)]).filter(([,n])=>n>0);
  return {added:minus(b,a),removed:minus(a,b)};
 }
 function same(a,b){
  if(!a||!b||a.mode!==b.mode||a.area!==b.area||a.cards.length!==b.cards.length)return false;
  return diff(a,b).added.length===0;
 }
 function snapshot({name,mode,cards,area,record}){
  return {name,mode,cards:cards.slice(),area,...(record?{record:record.slice()}:{})};
 }
 function revise(old,draft){
  const d=snapshot(draft);
  if(!old){delete d.record;return d}
  if(same(old,d)){
   if(old.record)d.record=old.record.slice();
   if(old.versions)d.versions=old.versions;
  }else{
   delete d.record;
   d.versions=[snapshot(old),...(old.versions||[]).map(snapshot)].slice(0,5);
  }
  return d;
 }
 // Probabilidade complementar de cinco compras sem reposição.
 function chance(n,k){
  if(!Number.isInteger(n)||!Number.isInteger(k)||n<5||k<0||k>n)return null;
  let none=1;
  for(let i=0;i<5;i++)none*=Math.max(0,n-k-i)/(n-i);
  return 1-none;
 }
 // Inclusão e exclusão. Uma única carta pode trazer os dois fatores.
 function openingCoverage(ids){
  if(ids.length<5||!ids.every(id=>book.has(id)))return null;
  const withFactor=axis=>ids.filter(id=>book.get(id).points[axis]).length;
  const either=ids.filter(id=>book.get(id).points.slice(0,2).some(Boolean)).length;
  const p=chance(ids.length,withFactor(0))+chance(ids.length,withFactor(1))-chance(ids.length,either);
  return Math.max(0,Math.min(1,p));
 }
 const nature=new Map();
 function note(action,partners,pt,en,url){
  for(const id of partners)nature.set(action+'/'+id,{pt,en,url});
 }
 note(56,[1],'Foram encontradas sementes de figueiras nas fezes de antas no Brasil.','Fig seeds have been found in lowland tapir dung in Brazil.','https://www.bfa.fcnym.unlp.edu.ar/catalogo/doc_num.php?explnum_id=1988#page=2');
 note(84,[82,83],'As duas espécies de mamangava polinizam o maracujá-amarelo.','Both carpenter bee species pollinate yellow passion fruit.','https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/162694/1/OPB2384.pdf#page=1');
 note(39,[7,26],'No Pantanal, capivaras e jacarés estão entre as presas da onça-pintada.','In the Pantanal, jaguars prey on capybaras and caimans.','https://eazawebsite-prod.s3.nl-ams.scw.cloud/uploads/Panthera_Onca_BP_Gs_2022_DOI_e601d75e8a.pdf#page=12');
 const edges=[];
 for(const c of [...data.raw,...data.flowers.cards]){
  for(const id of new Set([...(c.partners||[]),...(c.visitors||[]),...(c.networkDiet||[]),...(c.diet||[])])){
   if(book.has(id)&&book.has(c.id))edges.push({a:c.id,b:id,source:nature.get(c.id+'/'+id)});
  }
 }
 function matches(d){
  const picked=new Set(d.cards);
  return edges.filter(({a,b})=>(picked.has(a)||picked.has(b))&&[a,b].every(id=>book.get(id).areas.includes(d.area)))
   .map(pair=>({...pair,missing:[pair.a,pair.b].find(id=>!picked.has(id))}))
   .sort((x,y)=>Number(!!x.missing)-Number(!!y.missing)||Number(!!y.source)-Number(!!x.source));
 }
 function parse(hash){
  if(typeof hash!=='string'||hash.length>100||!/^[a-z0-9#=.]+$/.test(hash))return null;
  const [v,mode,area,...codes]=hash.split('.');
  if(v!=='#deck=1'||!['st','eq'].includes(mode)||!D.areas.includes(area)||!codes.length||
     codes.length>(mode==='st'?5:20)||codes.some(c=>!/^[1-9][0-9]{0,2}$/.test(c)))return null;
  const cards=codes.map(Number);
  if(mode==='st'&&area!=='laboratorio')return null;
  for(const [id,n] of count(cards)){
   const c=book.get(id);
   if(!c||(mode==='eq'?(!c.areas.includes(area)||c.kind==='fauna'&&n>1):c.kind!=='fauna'))return null;
  }
  return {mode,area,cards};
 }
 function encode(d,stock){
  const ids=d.mode==='eq'?d.cards:d.cards.map(key=>stock.specimens.get(key)?.id);
  const hash=['#deck=1',d.mode,d.area,...ids].join('.');
  return parse(hash)?hash:null;
 }
 function resolve(plan,stock){
  // No Super Trunfo, cada exemplar tem atributos próprios. Nunca escolher entre cópias.
  const groups=[];
  for(const [id,want] of count(plan.cards)){
   const candidates=plan.mode==='st'?[...stock.specimens.values()].filter(c=>c.id===id):[];
   const have=plan.mode==='eq'?stock.copies.get(id)||0:candidates.length;
   groups.push({id,want,have,candidates});
  }
  return groups;
 }
 function affected(decks,ids,rows,animal){
  const lost=new Set(ids),before=new Map(),after=new Map(),seen=new Set();
  for(const row of rows){
   if(seen.has(row.card_id))continue;
   seen.add(row.card_id);
   const id=animal(row)?.id;
   if(!id)continue;
   before.set(id,true);
   if(!lost.has(row.card_id))after.set(id,true);
  }
  return decks.filter(d=>d.cards.some(id=>d.mode==='st'?lost.has(id):before.has(id)&&!after.has(id))).map(d=>d.name);
 }
 function confirmImpact(names,en,error){
  const t=(pt,eg)=>en?eg:pt;
  return new Promise(resolve=>{
   const modal=document.createElement('dialog');
   modal.className='ep-guard';
   function add(tag,label){
    const node=document.createElement(tag);
    node.textContent=label;modal.append(node);return node;
   }
   add('h2',error?t('Não foi possível verificar os decks','Could not check decks'):t('Isso afeta seus decks','This affects your decks')).id='ep-impact';
   modal.setAttribute('aria-labelledby','ep-impact');
   if(error)add('p',t('A ação foi interrompida. Confira sua conexão e tente de novo.','Action stopped. Check your connection and try again.'));
   else{
    add('p',t('Você perderá um exemplar escolhido ou a última cópia de uma espécie. Estes decks precisarão de revisão para jogar com a coleção.','This removes a chosen card or your last copy of a species. Review these decks to play from your collection.'));
    for(const name of names)add('strong',name);
   }
   const cancel=add('button',error?t('Fechar','Close'):t('Cancelar','Cancel'));
   cancel.autofocus=true;
   // O evento close pode chegar no quadro seguinte, depois de outra tecla.
   // Cancele já. Somente o fluxo de confirmação pode autorizar a operação.
   cancel.onclick=()=>{
    modal.onclose=null;
    modal.close();
    modal.remove();
    resolve(false);
   };
   if(!error)add('button',t('Continuar mesmo assim','Continue anyway')).onclick=()=>modal.close('continue');
   modal.onclose=()=>{modal.remove();resolve(modal.returnValue==='continue')};
   (document.querySelector('#root .wl-book')||document.body).append(modal);
   modal.showModal();
  });
 }
 async function protect(client,userId,ids,en){
  try{
   if(!userId||!ids.length)throw Error();
   const {data:r,error}=await client.rpc('app_card_planner',{p_owner:userId,p_revision:0,p_content:null});
   if(error||!D.valid(r?.content))throw Error();
   const {decks}=r.content,rows=[];
   if(decks.some(d=>d.mode==='eq'&&d.cards.length)){
    for(let start=0;;start+=500){
     const {data,error}=await client.from('v_card_full').select('card_id,owner_id,scientific_name')
      .eq('owner_id',userId).order('card_id').range(start,start+499);
     if(error||!Array.isArray(data)||data.some(row=>row.owner_id!==userId))throw Error();
     rows.push(...data);
     if(data.length<500)break;
    }
    if(ids.some(id=>!rows.some(r=>r.card_id===id)))throw Error();
   }
   const names=affected(decks,ids,rows,EmaeAcervo.animal);
   return !names.length||await confirmImpact(names,en,false);
  }catch{return confirmImpact([],en,true)}
 }
 return Object.freeze({diff,same,snapshot,revise,chance,openingCoverage,matches,parse,encode,resolve,affected,protect});
});
