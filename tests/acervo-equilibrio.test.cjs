const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({structuredClone,EmaeEquilibrio:{active:true}});
const load=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
for(const file of ['equilibrio/cartas.js','equilibrio/motor.js','equilibrio/frente.js','equilibrio/fauna.js','emae/acervo-equilibrio.js'])vm.runInContext(load(file),context);
const {api,book,cards,price,poolFor}=vm.runInContext('({api:EmaeAcervo,book,cards:EmaeDadosEQ.cards,price,poolFor})',context);
const row=(id,source='purchased',time=id,owner='p')=>({id:String(id),source,opened_at:String(time),user_id:owner});
const fauna=(n,when)=>Array.from({length:5*n},()=>({minted_at:String(when)}));

test('Ambientes acompanham o catálogo validado em PT e EN sem deduzir habitat de bioma ou país',()=>{
 const source=JSON.parse(load('data/habitat-catalog-pilot.json'));
 const data=vm.createContext({});
 vm.runInContext(load('equilibrio/ambientes.js'),data);
 const env=data.EmaeAmbientes;
 for(const record of source.species){
  const expected=record.review_status==='literature_reviewed'?record.habitats:[];
  assert.deepEqual([...env.get(record.scientific_name)],expected,record.scientific_name);
 }
 for(const c of cards.filter(c=>c.kind==='fauna')){
  if(['Thrichomys inermis','Sylvilagus brasiliensis'].includes(c.latin)){
   assert.equal(env.list(null,c.latin),'Em revisão');
   assert.equal(env.badge(null,c.latin),null);
  }else{
   assert.ok(env.names(c.latin).length,c.name);
   assert.ok(env.names(c.latin,true).length,c.name);
  }
 }
 assert.equal(env.names('Spatula versicolor'),env.names('Anas versicolor'));
 assert.equal(env.names('  oxyura   Vittata  ',true),'Wetlands · Rivers, lakes and ponds');
 assert.deepEqual([...env.get('Xylocopa frontalis')],['cropland']);
 assert.equal(env.get('Espécie desconhecida').length,0);
 assert.equal(env.options([{scientific_name:'Oxyura vittata',primary_biome:'Pampa'},
  {scientific_name:'Oxyura vittata',primary_biome:'Pantanal'}]).length,2);
 for(const html of [load('index.html'),load('equilibrio/index.html')])assert.match(html,/ambientes\.js\?v=/);
});
test('Cada ficha espelha a mesa, inclusive nomes anteriores, áreas, energia, pontos e habilidade',()=>{
 assert.equal(cards.length,87);
 assert.equal(cards.filter(c=>c.kind!=='fauna').length,30);
 for(const c of cards){
  const rule=book.dict[c.id];
  assert.equal(c.energy,price(c.id));assert.equal(c.name,rule.name);
  assert.deepEqual([...c.points],[...rule.v]);assert.equal(c.ability,rule.ability);
  assert.ok(c.effect.startsWith(rule.text));
  for(const a in book.sets)assert.equal(c.areas.includes(a),poolFor(a,true,true).includes(c.id),a+' '+c.id);
  if(c.kind==='fauna')assert.equal(api.animal({scientific_name:c.latin}).id,c.id);
 }
 assert.equal(api.animal({scientific_name:'  Anas PLATALEA '}).id,34);
 assert.equal(api.animal({scientific_name:'Anas versicolor'}).id,35);
 assert.equal(api.animal({scientific_name:'Indeterminada',common_name:'Quati'}),undefined);
});
test('Minha coleção preserva os 28 visuais, filtra o dono e envia apenas códigos numéricos da primeira cópia',async()=>{
 const display=vm.runInContext('EmaeFrenteEQ',context);
 const frames=['legacy','atlas','kraft','jade','film','water','sun'];
 const formats=['common_frame','holographic','full_art','holo_full_art'];
 const animals=cards.filter(c=>c.kind==='fauna');
 const rows=[],expected=[];
 for(const frame of frames)for(const format of formats){
  const {id,latin}=animals[expected.length];
  const row={owner_id:'p',minted_at:'2026-12-21T19:04:00Z',card_id:'privado-'+id,scientific_name:latin,frame_key:frame,art_style_key:format};
  rows.push({...row,owner_id:'outro',frame_key:'water'},row,{...row,card_id:'duplicado-'+id,frame_key:'sun'});
  expected.push([id,frames.indexOf(frame),formats.indexOf(format)]);
 }
 rows.push({owner_id:'outro',scientific_name:animals.at(-1).latin});
 const client={from(table){return {select(){return this},order(){return this},in(){return this},eq(){return this},
  async range(){return {data:table==='pack_openings'?[]:rows}}}}};
 const result=await api.loadDeck(client,'p');
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{ids:expected.map(r=>r[0]).sort((a,b)=>a-b),designs:expected});
 for(const [,frame,format] of result.designs)
  assert.deepEqual({...display.design(frame,format)},{frame:frames[frame],format:formats[format]});
 assert.equal(display.frameIndex('desconhecida'),0);
 assert.equal(display.formatIndex(null),0);
 for(const bad of [-1,99,1.5,'1',null,{}]){
  assert.equal(display.design(bad,0),null);
  assert.equal(display.design(0,bad),null);
 }
});
test('A emissão determina a geração do Legado e não muda com o dono nem com o fuso do navegador',async()=>{
 const front=vm.runInContext('EmaeFrenteEQ',context);
 const old='2026-12-21T16:03:59.999999-03:00',recent='2026-12-21T19:04:00+00:00';
 for(const minted_at of [old,'2026-12-21T19:03:59Z',null,undefined,'sem data','2026-12-21T21:00:00']){
  const index=front.issuedIndex({frame_key:null,minted_at});
  assert.equal(front.design(index,0).original,true);
  assert.equal(front.issuedIndex({frame_key:'legacy',minted_at,owner_id:'novo'}),index);
 }
 for(const minted_at of [recent,'2026-12-21T16:04:00-03:00','2027-06-01T12:33:00.000Z']){
  assert.equal(front.issuedIndex({frame_key:null,minted_at}),0);
  assert.equal(front.issuedIndex({frame_key:'legacy',minted_at}),0);
 }
 for(const frame_key of ['atlas','kraft','jade','film','water','sun']){
  for(const minted_at of [old,recent,null])assert.equal(front.issuedIndex({frame_key,minted_at}),front.frameIndex(frame_key));
 }
 const rows=[{owner_id:'p',frame_key:null,scientific_name:'Nasua nasua',art_style_key:'holo_full_art',minted_at:old},
  {owner_id:'p',frame_key:'legacy',scientific_name:'Panthera onca',art_style_key:'common_frame',minted_at:recent}];
 const client={from(table){return {select(columns){
  if(table==='v_card_full')assert.ok(columns.split(',').includes('minted_at'));
  return this},order(){return this},in(){return this},eq(){return this},
  async range(){return {data:table==='pack_openings'?[]:rows}}}}};
 const deck=await api.loadDeck(client,'p');
 assert.deepEqual(JSON.parse(JSON.stringify(deck.designs)),[[43,7,3],[39,0,0]]);
 assert.equal(front.design(7,4),null);
 assert.equal(front.design(8,0),null);
});
test('Apoios sem repetição nas 30 primeiras posições, com estrutura e equipe nas duas primeiras',()=>{
 for(let n=0;n<1000;n++){
  const order=api.sequence('seed-'+n);
  assert.equal(new Set(order).size,30);
  assert.equal(book.dict[order[0]].kind,'estrutura');
  assert.equal(book.dict[order[1]].kind,'equipe');
  for(const id of order)assert.notEqual(book.dict[id].kind,'fauna');
 }
});
test('Pacote grátis, lote comprado, reabertura, contas distintas e benefícios alheios à loja',()=>{
 const rows=[row(1,'free'),row(1,'free'),row(2,'quiz_reward'),row(3,'achievement'),row(4,'free',4,'other'),row(5),row(6,'purchased',5)];
 const data=api.collection(rows,'p');
 assert.equal(data.items.length,5);assert.equal(data.counts.size,5);
 assert.equal(api.forReceipt(data,fauna(1,1),true).length,1);
 assert.equal(api.forReceipt(data,fauna(2,5),false).length,4);
 assert.equal(api.forReceipt(data,fauna(1,1),false),null);
 assert.equal(api.forReceipt(data,fauna(1,4),true),null);
 assert.equal(api.forReceipt(data,fauna(1,5),false),null);
 assert.deepEqual(api.collection(rows.concat(rows),'p').items,data.items);
 assert.equal(api.collection(rows,'other').items.length,1);
 const more=api.collection(rows.concat(Array.from({length:15},(_,i)=>row(i+10))),'p');
 assert.equal(more.counts.size,30);assert.equal(more.items.length,35);
 assert.deepEqual(more.items.slice(0,5),data.items);
});
test('Consulta paginada, sem gravações, com isolamento e no máximo uma vaga por espécie',async()=>{
 const rows=Array.from({length:1001},(_,i)=>row(i));
 const animals=[{owner_id:'p',scientific_name:'Nasua nasua'},{owner_id:'p',scientific_name:'Nasua nasua'},{owner_id:'other',scientific_name:'Panthera onca'}];
 const client={from(table){
  return {select(){return this},order(){return this},in(){return this},eq(k,x){assert.equal(x,'p');return this},
   async range(a,b){return {data:(table==='pack_openings'?rows:animals).slice(a,b+1)}}};
 }};
 const data=await api.inventory(client,'p');
 assert.equal(data.items.length,2002);
 const ids=await api.playable(client,'p');
 assert.deepEqual([...ids].filter(id=>book.dict[id].kind==='fauna'),[43]);
 assert.equal(ids.length,31);
 await assert.rejects(api.inventory(client,null));
 await assert.rejects(api.inventory({from:()=>{throw Error('offline')}},'p'));
 assert.doesNotMatch(load('emae/acervo-equilibrio.js'),/\.rpc\(|\.insert\(|\.update\(|\.delete\(|\.upsert\(|localStorage/);
});

test('Efeito completo na frente de 57 animais e 30 apoios, sem duplicação no painel de detalhes',()=>{
 const createElement=(tag,props,...children)=>({tag,props,children:children.flat().filter(x=>x!=null&&x!==false)});
 const ui=vm.createContext({EmaeEquilibrio:{active:true},React:{createElement}});
 vm.runInContext(load('equilibrio/cartas.js'),ui);
 vm.runInContext(load('equilibrio/frente.js'),ui);
 vm.runInContext(load('emae/acervo-equilibrio.js'),ui);
 ui.iucnBadge=()=>null;ui.cardAuthor=s=>s;
 const notes09=vm.runInContext('EmaeDadosEQ.notes09',ui);
 const parts=el=>typeof el!=='object'?[el]:[el,...el.children.flatMap(parts)];
 for(const c of cards){
  const card={scientific_name:c.latin};
  const fauna=c.kind==='fauna',view=ui.EmaeAcervo;
  const front=parts(fauna?view.Fauna({card,lang:'pt'}):view.Support({id:c.id,copy:1}));
  const texts=front.filter(x=>x.props?.className==='eq-effect');
  assert.equal(texts.length,1,c.name);
  const visible=parts(texts[0]).filter(x=>typeof x==='string').join('');
  assert.equal(visible,book.dict[c.id].text+(notes09[c.id]?' '+notes09[c.id]:''),c.name);
  assert.equal(visible,c.effect,c.name);
  assert.equal(front.filter(x=>x===c.ability).length,1,c.name);
  const stats=front.find(x=>x.props?.className==='eq-stats card-factors');
  assert.deepEqual(stats.children.slice(0,4).map(x=>x.children[0].children.at(-1)),[...c.points]);
  assert.equal(stats.children[4].props['aria-label'],'Energia '+c.energy);
  if(fauna){
   const details=parts(view.details(card,'pt'));
   assert.ok(!details.includes(c.effect)&&!details.includes(c.ability));
  }
 }
});

test('Cada apoio tem uma arte local única. A mesa só utiliza fotos com crédito.',()=>{
 const catalog=vm.runInContext('EmaeFaunaEQ',context),assets=new Set();
 for(const c of cards){
  const animal=c.kind==='fauna';
  if(animal)assert.ok(catalog[c.id]?.family,c.name);
  const file=path.join(__dirname,'..','equilibrio',animal?'fauna':'pixel',c.id+'.webp');
  if(animal&&!catalog[c.id].credit){assert.ok(!fs.existsSync(file));continue}
  const bytes=fs.readFileSync(file);
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length>500);
  const key=bytes.toString('base64');
  assert.ok(!assets.has(key),c.name);assets.add(key);
 }
 for(const page of [load('index.html'),load('equilibrio/index.html')]){
  assert.ok(page.includes('frente.css?v='));
  const data=page.indexOf('equilibrio/cartas.js?v=')>=0?'equilibrio/cartas.js?v=':'src="cartas.js?v=';
  assert.ok(page.includes(data)&&page.indexOf('frente.js?v=')>page.indexOf(data));
 }
});

test('Sorteio estável de 70/30 por abertura, nas duas origens e em lote, sem alterar o histórico',()=>{
 const before='2026-12-21T12:00:00Z',after='2026-12-22T00:00:00Z';
 const opening=(n,source,time=after)=>row(n.toString(16).padStart(8,'0')+'-1111-4000-8000-000000000001',source,time);
 for(const source of ['free','purchased']){
  const bins=[0,0,0];
  for(let i=0;i<10000;i++){
   const entry=opening(Math.floor((i+.5)/10000*2**32),source);
   bins[api.supportCount(entry)]++;
  }
  assert.deepEqual(bins,[0,7000,3000]);
  assert.equal(api.supportCount(opening(0xb3333333,source)),1);
  assert.equal(api.supportCount(opening(0xb3333334,source)),2);
  assert.equal(api.supportCount(opening(0xffffffff,source,before)),source==='free'?1:2);
  const rows=[opening(1,source,before),opening(123,source),opening(0xf0010100,source)];
  const old=api.collection(rows.slice(0,1),'p'),data=api.collection(rows,'p');
  assert.deepEqual(data.items.slice(0,old.items.length),old.items);
  assert.deepEqual(api.collection(rows.concat(rows),'p').items,data.items);
  const matches=api.forReceipt(data,fauna(2,after),source==='free');
  assert.equal(matches.length,3);
  assert.equal(new Set(matches.map(x=>x.opening+'-'+x.slot)).size,3);
  assert.equal(api.forReceipt(data,fauna(1,after),source==='free'),null);
  assert.equal(api.forReceipt(data,fauna(2,after),source!=='free'),null);
 }
});
test('Cópias disponíveis no baralho sem transmitir dados da conta nem duplicar fauna',async()=>{
 const rows=Array.from({length:31},(_,i)=>row('anterior-'+i,'purchased','2026-12-01T00:00:00Z'));
 const client={from(table){return {select(){return this},eq(){return this},in(){return this},order(){return this},
  async range(){return {data:table==='pack_openings'?rows:[]}}}}};
 const deck=await api.loadDeck(client,'p');
 assert.equal(deck.ids.length,30);
 assert.equal(deck.copies.length,30);
 assert.equal(deck.copies.reduce((n,[,x])=>n+x,0),62);
 assert.ok(deck.copies.every(([id,n])=>book.dict[id].kind!=='fauna'&&Number.isInteger(n)));
 assert.doesNotMatch(JSON.stringify(deck),/anterior|opening|user_id/);
});
test('Cada apoio conserva o custo, o efeito e sua vez de jogar. Trocar ou gastar uma cópia preserva as demais',()=>{
 const c=vm.createContext({structuredClone,assert});
 for(const name of ['cartas','motor'])vm.runInContext(load('equilibrio/'+name+'.js'),c);
 vm.runInContext(`
 const list=poolFor('flores',true,true);
 const cfg=deck=>({area:'flores',energy:true,rehab:true,seed:32,decks:[deck,deck]});
 assert.equal(list.length,87);
 assert.equal(Object.keys(book.dict).length,87);
 for(const id of list){
  const deck=Array(20).fill(id);
  if(book.dict[id].kind==='fauna'){
   assert.throws(()=>start(cfg(deck)),/espécie/);continue
  }
  let g=start(cfg(deck));
  const first=g.players[0].hand[0],second=g.players[0].hand[1];
  const slots=g.players[0].hand.concat(g.players[0].pile);
  assert.equal(new Set(slots).size,20);
  for(const slot of slots){
   assert.equal(printedId(book.dict[slot]),id);
   assert.equal(price(slot),price(id));
   assert.equal(book.dict[slot].text,book.dict[id].text);
  }
  g=step(g,[{swap:[second]},{swap:[]}]).state;
  assert.equal(g.players[0].hand.length,5);
  assert.ok(g.players[0].hand.includes(first)&&!g.players[0].hand.includes(second));
  assert.equal(g.players[0].pile.at(-1),second);
  const other=g.players[0].hand[1];
  const axis=book.dict[id].v.findIndex(Boolean);
  const move=price(id)===1?{id:first,plus:[{id:other,axis}]}:{id:first};
  const played=step(g,[move,{id:g.players[1].hand[0]}]).state;
  assert.equal(played.players[0].hand.length,price(id)===1?4:5);
  assert.ok(!played.players[0].hand.includes(first));
  assert.equal(played.players[0].hand.includes(other),price(id)!==1);
  assert.throws(()=>step(played,[{id:first},{id:played.players[1].hand[0]}]),/indisponível/);
  assert.throws(()=>start(cfg([slotId(id,1),...deck.slice(1)])),/indisponível/);
 }
 // Uma segunda vaga não substitui um paciente. Dois rádios cobrem duas respostas.
 let p={network:newNetwork(),hand:[],discard:[{id:33},{id:37}]};
 const add=(p,id)=>beforeNext(p,{...p},{id},[id],[],book);
 p=add(p,91);
 assert.equal(p.network.beds[0].id,33);
 p=add(p,slotId(91,1));
 assert.deepEqual(p.hand,[33]);
 assert.equal(p.network.beds[0].id,37);
 p=add(p,92);
 assert.deepEqual(p.hand,[33,37]);
 p=add(p,slotId(92,1));
 assert.equal(p.network.radio,2);
 const q={...p};
 completeNetwork(q,p,{}, {id:56});
 assert.equal(q.network.radio,1);
 assert.equal(p.network.radio,2);
 assert.equal(replyPrice(q),0);
 const animal=aidPlan({discard:[{id:37,cause:'fogo'}]},{id:slotId(88,1)});
 assert.equal(animal.assistance[0].source,88);
 `,c);
});

test('Acabamentos por exemplar, sem mudar a quantidade, os títulos nem as emissões anteriores',async()=>{
 const hex=n=>n.toString(16).padStart(6,'0');
 const start=new Date(api.finishStart).toISOString(),before=new Date(api.finishStart-1).toISOString();
 const opening=(a,b,source='free',time=start,first='ffffffff')=>row(first+'-aaaa-4fff-8000-'+hex(a)+hex(b),source,time);
 for(const source of ['free','purchased']){
  const results=[{},{}];
  for(let i=0;i<10000;i++){
   const a=Math.floor((i+.5)/10000*2**24),b=0xffffff-a;
   const pair=api.collection([opening(a,b,source)],'p').items;
   assert.equal(pair.length,2);
   pair.forEach(({format},slot)=>results[slot][format]=(results[slot][format]||0)+1);
  }
  for(const bins of results)assert.deepEqual(bins,{common_frame:9200,holographic:450,full_art:250,holo_full_art:100});
  const high=0xffffff,middle=Math.ceil(.965*2**24);
  const old=opening(high,high,source,before),two=opening(middle,high,source),one=opening(Math.ceil(.92*2**24),high,source,start,'00000000');
  const data=api.collection([old,two,one],'p');
  assert.deepEqual(Array.from(data.items,x=>x.format),['common_frame','common_frame','full_art','holo_full_art','holographic']);
  assert.deepEqual(api.collection([old,two,one,two],'p').items,data.items);
  assert.deepEqual(Array.from(api.forReceipt(data,fauna(2,start),source==='free'),x=>x.format),['full_art','holo_full_art','holographic']);
 }
 const rows=Array.from({length:15},(_,i)=>opening(i,i));
 rows.push(opening(0xffffff,0xffffff));
 const data=api.collection(rows,'p');
 assert.equal(data.counts.size,30);
 assert.equal(data.variants.size,32);
 assert.equal(data.counts.get(data.items[0].id),2);
 assert.equal(data.variants.get(data.items[0].id+':common_frame').copy,1);
 const client={from(table){return {select(){return this},eq(){return this},in(){return this},order(){return this},
  async range(){return {data:table==='pack_openings'?rows:[]}}}}};
 const deck=await api.loadDeck(client,'p');
 assert.deepEqual(JSON.parse(JSON.stringify(deck.supportPrints)),[[data.items[0].id,[3]],[data.items[1].id,[3]]]);
 assert.doesNotMatch(JSON.stringify(deck),/ffff|aaaa|opening|user_id/);
});

test('Float mantém seis casas nas duas línguas e não inventa um zero para dados ausentes',()=>{
 for(const [n,s] of [[0,'0.000000'],['0.000001','0.000001'],[.059999,'0.059999'],[.06,'0.060000'],
  [.65,'0.650000'],[.82,'0.820000'],[.939999,'0.939999'],['0.94','0.940000'],[.98077,'0.980770'],[1,'1.000000']]){
  assert.equal(api.floatText(n,true),s);
  assert.equal(api.floatText(n,false),s.replace('.',','));
 }
 for(const n of [null,undefined,NaN,Infinity,'',' ','0x1','0,94',true,[],{},-1,1.001])assert.equal(api.floatText(n),null);
});

test('A frente mostra a raridade emitida nas quatro artes, sem recalcular pela barra nem graduar os apoios',()=>{
 const h=(tag,props,...children)=>({tag,props,children:children.flat().filter(x=>x!=null&&x!==false)});
 const ctx=vm.createContext({EmaeEquilibrio:{active:true},React:{createElement:h,Fragment:'fragment'},
  iucnBadge:()=>null,cardAuthor:s=>s,fmtCardValue:n=>String(n??'-'),AttrIcon:'icon',ATTR_ORDER:['mass','length','lifespan']});
 for(const f of ['equilibrio/cartas.js','equilibrio/frente.js','emae/acervo-equilibrio.js'])vm.runInContext(load(f),ctx);
 const app=load('app.min.js');
 vm.runInContext('const '+app.slice(app.indexOf('RARITY={'),app.indexOf('const SCRAP='))+
  'const rarityOf=k=>RARITY[k]||RARITY.comum;'+app.slice(app.indexOf('function packRarityPresentation('),app.indexOf('function PackCardIdentity(')),ctx);
 const visit=el=>typeof el!=='object'?[el]:[el,...el.children.flatMap(visit)];
 const match=(nodes,cls)=>nodes.filter(e=>e.props?.className===cls);
 const card={scientific_name:'Puma concolor',float_score:.98077,minted_at:'2026-12-22T00:00:00Z'};
 const withoutIcon=ctx.EmaeAcervo.Fauna({card:{...card,rarity_tier:'lendaria'},lang:'pt'});
 assert.equal(match(visit(withoutIcon),'ea-rank').length,0);
 ctx.WildLensCards={editionIcon:tier=>h('svg',{tier})};
 const withoutFloat=visit(ctx.EmaeAcervo.Fauna({card:{...card,float_score:null,rarity_tier:'lendaria'},lang:'pt',equilibrio:false}));
 assert.equal(match(withoutFloat,'ea-series-mark').length,1);
 assert.equal(match(withoutFloat,'ea-float').length,0);
 for(const lang of ['pt','en'])for(const format of ['common_frame','holographic','full_art','holo_full_art']){
  for(const rarity_tier of ['comum','incomum','rara','lendaria','lendaria_reversa',null,'desconhecida']){
   const input=Object.freeze({...card,art_style_key:format,rarity_tier});
   for(const equilibrio of [false,true]){
    const tree=visit(ctx.EmaeAcervo.Fauna({card:input,lang,equilibrio}));
    const rank=ctx.packRarityPresentation(input,lang);
    const badges=match(tree,'ea-rank');
    assert.equal(badges.length,rank?1:0);
    if(rank){
     assert.equal(badges[0].props['data-rank'],rarity_tier);
     assert.equal(badges[0].children.length,1);
     assert.equal(badges[0].props.role,'img');
     assert.equal(badges[0].props['aria-label'],rank.label);
     assert.equal(badges[0].children[0].props.tier,rarity_tier);
     assert.equal(match(tree,'ea-float-row').length,equilibrio?0:1);
     assert.equal(match(tree,'ea-series-mark').length,equilibrio?1:0);
     assert.ok(!tree.includes(rank.label));
    }
    assert.equal(match(tree,'ea-holo').length,0);
    assert.ok(!tree.includes('Holo'));
    assert.equal(match(tree,'ea-float').length,equilibrio?0:1);
    if(!equilibrio)assert.equal(match(tree,'ea-fill')[0].props.style.width,'98.077%');
    assert.ok(!tree.some(v=>typeof v==='string'&&v.includes('98077')));
   }
  }
  const support=visit(ctx.EmaeAcervo.Support({id:90,copy:1,en:lang==='en',format}));
  assert.equal(match(support,'ea-rank').length+match(support,'ea-float').length,0);
 }
});
