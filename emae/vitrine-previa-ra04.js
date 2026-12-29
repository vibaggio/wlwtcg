// A prévia é uma representação pública local. Nenhum rascunho é persistido aqui.
window.EmaeVitrinePrevia=(()=>{
 'use strict';
 const h=React.createElement;
 const pick=(source,keys)=>{
  const result={};
  for(const key of keys){
   const value=source?.[key];
   if(typeof value==='string'||typeof value==='boolean'||Number.isFinite(value))result[key]=value;
  }
  return result;
 };
 const appearance=['scene','shape','stance','skin','hair','hairstyle','cabeca','olhos','outfit','mao','body'];
 const counters=['distinct_species','total_species','education_points','knowledge_pos','ranked_rating','arena_pos'];
 const cosmetics=['avatar','frame','stage','stamp','title','visitor','camera','effect','display','signature'];
 const photoFields=['common_name','scientific_name','family','photographer','focal_x','focal_y'];
 function photo(card){
  if(!card)return null;
  const result=pick(card,photoFields);
  const number=String(card.serial_number??'').trim();
  if(/^\d+$/.test(number))result.serial_number=number;
  const media=globalThis.EmaeMedia;
  if(!media?.visible?.(card)){
   delete result.photographer;delete result.focal_x;delete result.focal_y;
  }else if(media.approved(card.image_url)&&!card.image_url.includes('?'))result.image_url=card.image_url;
  return result;
 }

 // Mesmo conjunto de campos para a ficha salva e para a seleção provisória.
 // Os IDs de inventário servem só para resolver escolhas antes da projeção.
 function project(source,draft){
  const v=source.vitrine;
  const stats=v.show_stats===true,visible=v.show_card===true;
  const output=pick(source,['username','account_level','avatar',...(stats?counters:[])]);
  output.character=pick(source.character,appearance);
  const medals=draft?.medals??v.badges??[];
  output.insignias=medals.slice(0,5).flatMap(id=>{
   const row=source.insignias?.find(entry=>entry.id===id);
   return row?[pick(row,['title','tier','icon','description'])]:[];
  }).map((row,index)=>({...row,id:'medal-'+index}));
  const seals=draft?.seals??source.seals?.map(s=>s.code)??[];
  output.seals=seals.filter(code=>['founder','pioneer','alpha','photo','field','quiz'].includes(code)).slice(0,3).map(code=>({code}));
  output.vitrine={cover:v.cover==='portrait'?'portrait':'station',show_stats:stats,show_card:visible,
   badges:output.insignias.map(row=>row.id),favorite:visible?photo(draft?draft.card:v.favorite):null};
  return output;
 }
 function eligible(record,draft){
  const medals=new Set(record.insignias?.map(item=>item.id));
  const seals=new Set([...(record.owned_seals||[]),...(record.seals||[]).map(item=>item.code)]);
  return draft.medals.length<=5&&draft.seals.length<=3&&draft.medals.every(id=>medals.has(id))&&
   draft.seals.every(code=>seals.has(code))&&new Set(draft.medals).size===draft.medals.length&&
   new Set(draft.seals).size===draft.seals.length;
 }
 async function ensureOwner(owner){
  const session=await db.auth.getSession();
  if(!owner||session.error||session.data?.session?.user?.id!==owner)throw Error('identity');
 }
 async function read(owner,username){
  const fresh=await readFieldProfile(username);
  await ensureOwner(owner);
  if(!owner||fresh.is_me!==true||fresh.user_id!==owner||fresh.username!==username||
     !Number.isInteger(fresh.vitrine?.revision))throw Error('identity');
  return fresh;
 }
 async function validate(owner,record,draft){
  const fresh=await read(owner,record.username);
  const now=fresh.vitrine,base=record.vitrine;
  if(now.revision!==base.revision||now.show_card!==base.show_card||now.show_stats!==base.show_stats||
     fresh.cards_public!==record.cards_public||!eligible(fresh,draft))throw Error('stale');
  if(!draft.card)return project(fresh,draft);
  const id=draft.card.card_id;
  if(!id)throw Error('removed');
  const rows=fieldRows(await fieldResult(db.from('v_card_full').select('*').eq('owner_id',owner).in('card_id',[id])));
  await ensureOwner(owner);
  const found=rows.filter(c=>c?.card_id===id);
  if(found.length!==1||found[0].owner_id!==owner)throw Error('removed');
  return project(fresh,{...draft,card:found[0]});
 }

 function Preview({record,lang,close}){
  const en=lang==='en',t=(pt,eng)=>en?eng:pt;
  const [guardian,station]=React.useState(null);
  const name=record.username;
  const display=FieldRewards.useDisplays([name])[name];
  const empty=!record.vitrine.favorite&&!record.insignias.length&&!record.seals.length;
  return h(FieldProfileDialog,{title:t('Prévia da vitrine','Showcase preview'),close,en},
   h('div',{className:'ep-draft-visitor'},
    h('p',{className:'ep-draft-note'},t('Rascunho · Só você vê estas mudanças.','Draft · Only you can see these changes.')),
    h(EmaeVitrine.Profile,{record,lang,decor:pick(display,cosmetics),guardian}),
    empty&&h('p',{className:'ep-draft-note'},t('A vitrine vazia não aparece no perfil público.','An empty showcase is hidden on your public profile.')),
    window.EmaeHorizons&&h(EmaeHorizons,{lang,mode:'public',username:name,onStation:station}),
    h('button',{type:'button',className:'ep-draft-back',onClick:close},t('Voltar à edição','Back to editing'))));
 }
 return Object.freeze({project,validate,read,eligible,ensureOwner,Preview});
})();
