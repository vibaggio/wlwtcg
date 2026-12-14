'use strict';
// Os exemplares pertencem à interface. O motor só recebe os índices das espécies.
const Colecao=(()=>{
 const src=typeof module==='undefined'?Acervo:require('./dados.js').Acervo;
 const {animals}=typeof module==='undefined'?Campo:require('./campo.js');
 const frames={legacy:'Legado',atlas:'Atlas',kraft:'Caderneta',jade:'Reserva',film:'Fotograma',water:'Várzea',sun:'Jubileu'};
 const styles={common_frame:'Normal',holographic:'Holo',full_art:'Arte total',holo_full_art:'Holo total'};
 const idPattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
 const framesOf=(c)=>frames[c.frame_key]||frames.legacy;
 const approved=src.url+'/storage/v1/object/public/fotos/';
 function photo(s){
   if(typeof s!=='string'||!s.startsWith(approved))return null;
   try {const url=new URL(s);return url.href.startsWith(approved)?url.href:null}catch{return null}
 }
 function bySpecies(rows){
   if(!Array.isArray(rows))throw Error('Leitura inválida');
   const seen=new Set(),groups=animals.map(()=>[]);
   for(const c of rows){
     if(!c||typeof c.card_id!=='string'||!idPattern.test(c.card_id)||seen.has(c.card_id))continue;
     const i=animals.findIndex(a=>a.id===c.species_id);
     if(i<0||!Object.hasOwn(styles,c.art_style_key)||!Object.hasOwn(frames,c.frame_key??'legacy'))continue;
     if(c.image_url&&!photo(c.image_url))continue;
     const fields=['species_id','card_id','primary_biome','common_name','scientific_name','family','conservation_status','art_style_key',
       'rarity_tier','float_score','serial_number','max_supply','photographer','alt_art','focal_x','focal_y'];
     const card={frame_key:c.frame_key??'legacy',image_url:photo(c.image_url)};
     for(const f of fields)if(['string','number','boolean'].includes(typeof c[f]))card[f]=c[f];
     if(!card.common_name||!card.scientific_name)continue;
     seen.add(c.card_id);
     groups[i].push(Object.freeze(card));
   }
   return groups;
 }
 const loans=animals.map(a=>src.photos.filter(x=>x.species_id===a.id).map(x=>Object.freeze({...x,
   frame_key:'legacy',art_style_key:'common_frame',image_url:photo(x.image_url)})));
 const id=c=>c.card_id||c.photo_id;
 const get=(pool,i,key)=>pool[i].find(c=>id(c)===key)||pool[i][0];
 function combine(groups){
   return loans.map((cards,i)=>[...groups[i],...cards]);
 }
 function label(c){
   if(!c.card_id)return 'Empréstimo · '+(c.alt_art?'Foto alternativa':'Foto principal');
   return [c.serial_number?'Nº '+String(c.serial_number):c.card_id.slice(0,8),framesOf(c),styles[c.art_style_key],
     c.alt_art?'Alternativa':'',c.float_score!=null?'Float '+String(c.float_score).replace('.',','):''].filter(Boolean).join(' · ');
 }
 return {animals,loans,combine,id,get,bySpecies,label,frames,styles};
})();
if(typeof module!=='undefined')module.exports=Colecao;
