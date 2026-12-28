// A montagem não cria exemplares nem inicia partidas. Só o jogo confirma a seleção.
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.EmaeDecks=factory(EmaeDadosEQ);
})(globalThis,function(data){
 'use strict';
 const catalog=new Map(data.cards.map(c=>[c.id,c]));
 const areas=['laboratorio','pantanal','cerrado','flores'];
 const norm=str=>String(str??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const count=ids=>{
  const counts=new Map();
  for(const id of ids)counts.set(id,(counts.get(id)||0)+1);
  return counts;
 };
 function inventory(rows,support,owner,animal){
  const specimens=new Map(),copies=new Map(support.counts);
  for(const row of rows){
   if(row.owner_id!==owner||!row.card_id||specimens.has(row.card_id))continue;
   const id=animal(row)?.id;
   specimens.set(row.card_id,{...row,id});
   if(id)copies.set(id,(copies.get(id)||0)+1);
  }
  return {specimens,copies};
 }
 function inspect(deck,stock){
  const eq=deck.mode==='eq',n=deck.cards.length,min=eq?16:5,max=eq?20:5;
  const needs=new Map(),counts=count(deck.cards),outside=[];
  const factors=[0,0,0,0],curve=[0,0,0];
  for(const [id,want] of counts){
   const c=catalog.get(id);
   if(eq){
    if(!c||!c.areas.includes(deck.area)||c.kind==='fauna'&&want>1)outside.push(id);
    if(c){
     curve[c.energy-1]+=want;
     c.points.forEach((v,i)=>{factors[i]+=v*want});
    }
   }else if(want>1)outside.push(id);
   const have=eq?(stock.copies.get(id)||0):Number(stock.specimens.has(id));
   if(want>have)needs.set(id,want-have);
  }
  const missing=Array.from(needs.values()).reduce((s,v)=>s+v,0);
  const legal=n>=min&&n<=max&&!outside.length;
  return {min,max,n,counts,needs,missing,outside,curve,factors,legal,ready:legal&&!missing};
 }
 function preset(area){
  const local=data.regionalDecks?.[area];
  return (local?.Pomar||local?.Rastros||data.rehabLists[area==='cerrado'?'cerrado':'pantanal'].Equilibrado).slice();
 }
 function suggestion(area,stock){
  const ideal=preset(area);
  const legal=data.cards.filter(c=>c.areas.includes(area));
  const ids=[];
  // Uma primeira passagem privilegia diversidade. Só os apoios se repetem.
  for(let copy=1;copy<=18&&ids.length<18;copy++){
   const start=ids.length;
   for(const id of new Set([...ideal,...legal.map(c=>c.id)])){
    const c=catalog.get(id);
    if(ids.length===18)break;
    if(c?.areas.includes(area)&&(copy===1||c.kind!=='fauna')&&stock.copies.get(id)>=copy)ids.push(id);
   }
   if(start===ids.length)break;
  }
  return ids;
 }
 function draw(ids,random=Math.random){
  const a=ids.slice();
  for(let n=a.length-1;n>0;n--){
   const i=Math.floor(random()*(n+1));[a[i],a[n]]=[a[n],a[i]];
  }
  return a.slice(0,5);
 }
 function valid(content){
  if(!Array.isArray(content?.decks)||!Array.isArray(content.wishes)||content.decks.length>24||
     new Set(content.wishes).size!==content.wishes.length||!content.wishes.every(id=>catalog.has(id)))return false;
  const okRecord=r=>r===undefined||Array.isArray(r)&&r.length===3&&r.every(n=>Number.isInteger(n)&&n>=0&&n<=99999999);
  const okDeck=d=>['eq','st'].includes(d?.mode)&&typeof d.name==='string'&&d.name.trim()&&
   okRecord(d.record)&&d.name.length<=88&&areas.includes(d.area)&&Array.isArray(d.cards)&&
   (d.mode==='eq'?d.cards.length<=20&&d.cards.every(id=>catalog.has(id)):
    d.cards.length<=5&&new Set(d.cards).size===d.cards.length&&d.cards.every(id=>typeof id==='string'&&id.length===36));
  return content.decks.every(d=>okDeck(d)&&(d.versions===undefined||
   Array.isArray(d.versions)&&d.versions.length<=5&&d.versions.every(v=>okDeck(v)&&v.mode===d.mode&&v.versions===undefined)));
 }
 return Object.freeze({catalog,areas,norm,inventory,inspect,preset,suggestion,draw,valid});
});
