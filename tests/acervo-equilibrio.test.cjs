const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({structuredClone,EmaeEquilibrio:{active:true}});
const load=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
for(const file of ['equilibrio/cartas.js','equilibrio/motor.js','equilibrio/frente.js','equilibrio/fauna.js','emae/acervo-equilibrio.js'])vm.runInContext(load(file),context);
const {api,book,cards,price,poolFor}=vm.runInContext('({api:EmaeAcervo,book,cards:EmaeDadosEQ.cards,price,poolFor})',context);
const row=(id,source='purchased',time=id,owner='p')=>({id:String(id),source,opened_at:String(time),user_id:owner});
const fauna=(n,when)=>Array.from({length:5*n},()=>({minted_at:String(when)}));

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
  const row={owner_id:'p',card_id:'privado-'+id,scientific_name:latin,frame_key:frame,art_style_key:format};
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
