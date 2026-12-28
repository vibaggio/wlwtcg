'use strict'
const {rehabCards,rehabLists,notes,station,care,flowers,specialists,definitions,raw,scenarios,initial,dry}=EmaeDadosEQ

// book
// O catálogo tem somente dados. Novas regras usam os operadores permitidos abaixo.

const deckRules=freeze({min:16,max:20,opening:5,perRound:1})
// O baralho e as frentes usam o catálogo. Depois de embaralhar, a mão, a
// pilha e os efeitos persistentes precisam distinguir cada exemplar em jogo.
// Reservamos os milhares para cópias internas. A primeira mantém o ID usual.
const slotId=(id,index)=>id+1000*index
const printedId=card=>card.catalogId??card.id
const axes='ARCT'
const names=['Água','Refúgio','Conexão','Teia']
const goals=[[0,1],[1,2],[3,2]]
const seasons=['Estiagem','Fragmentação','Retorno das chuvas']
const events={
 seco:'Tempo estável', seca:'Seca extrema', fogo:'Incêndio severo',
 caca:'Caça ilegal', corte:'Desmatamento', poluicao:'Poluição hídrica',
 corrupcao:'Corrupção', invasao:'Invasão biológica', carga:'Sobrecarga local'
}
function check(ok,why){if(!ok)throw new Error(why)}
function freeze(o){
 if(o && typeof o==='object' && !Object.isFrozen(o)){
  Object.freeze(o)
  for(const v of Object.values(o)) freeze(v)
 }
 return o
}
const vec=t=>[...axes].map(x=>t.split(x).length-1)
function predicate(s){
 const fixed={
  O:d=>!d.pos, F:d=>!!d.pos, seca:d=>d.k===0, corte:d=>d.k===1, chuva:d=>d.k===2,
  antesA:d=>d.past.some(c=>c.v[0]), antesT:d=>d.past.some(c=>c.v[3]),
  semR:d=>!d.earlier.some(c=>c.v[1]), duasR:d=>d.earlier.filter(c=>c.v[1]).length>=2,
  presas:d=>d.earlier.some(c=>d.diet?.includes(c.id)),
  seloR1:d=>d.flags.includes('0R'), seloA:d=>d.flags.includes('0A'), seloR2:d=>d.flags.includes('1R'),
  falhaR:d=>!d.flags.includes('0R'), total3:d=>d.first.base.length===3
 }
 if(Object.hasOwn(fixed,s))return fixed[s]
 const m=/^([xy]?)(!?)([ARCT])(=?)([1-4]?)$/.exec(s)
 check(m && !(m[2] && m[5]) && (!m[4] || m[5]),'Condição inválida '+s)
 const key=m[1]==='x'?'otherFirst':m[1]==='y'?'otherLast':'first'
 const i=axes.indexOf(m[3]),n=Number(m[5]||1)
 return d=>{
  const value=d[key].v[i]
  return m[2]?value===0:m[4]?value===n:value>=n
 }
}
function compile(t){
 const a=t.split(' '),op=a.pop()
 check(/^(?:[+]{1,2}|[-]{1,2})[ARCT]$|^[?]$/.test(op),'Operação inválida '+op)
 const gates=a.map(predicate)
 return {op,test:d=>gates.every(g=>g(d))}
}
function catalog(cards=raw,areas=scenarios){
 const dict=Object.create(null), keys=new Set()
 for(const c of cards){
  check(Number.isSafeInteger(c.id)&&c.id>0&&!dict[c.id]&&typeof c.key==='string'&&c.key&&!keys.has(c.key),'Identidade inválida ou repetida')
  check(typeof c.name==='string' && c.name.trim() && typeof c.text==='string','Falta descrição')
  check(['fauna','flora','fungo','paisagem','equipe','estrutura','equipamento'].includes(c.kind),'Tipo inválido')
  check(/^[ARCT]{1,4}$/.test(c.base)&&Array.isArray(c.rules)&&c.rules.length<=3,'Base ou regras inválidas')
  if(c.aid!==undefined)check(c.kind==='equipe'&&({87:'vet',88:'rescue',89:'first'})[c.id]===c.aid,'Equipe inválida')
  check(!c.symbiosis||/^[ARCT]$/.test(c.symbiosis),'Associação inválida')
  check(!c.growth||/^[ARCT]{1,2}$/.test(c.growth),'Crescimento inválido')
  if(c.maturity!==undefined)check(c.growth?.length===2&&(c.maturity==='tree'&&c.kind==='flora'||c.maturity==='forest'&&c.kind==='paisagem'),'Maturidade inválida')
  if(c.accelerator!==undefined)check(c.accelerator===true&&c.kind==='fungo','Associação de crescimento inválida')
  if(c.seedBank!==undefined)check(c.seedBank===true&&c.kind==='equipe','Troca de sementes inválida')
  check(c.kind!=='fauna'||(typeof c.family==='string'&&c.family.length>0),'Família ausente')
  check(!('attack' in c)&&!(c.id>=70&&c.id<=75),'Reservado ao sistema')
  check(!c.shield||Array.isArray(c.shield)&&c.shield.every(s=>Object.hasOwn(events,s)&&s!=='seco'),'Defesa inválida')
  keys.add(c.key)
  dict[c.id]={...structuredClone(c),v:vec(c.base),ops:c.rules.map(compile)}
 }
 const sets=Object.create(null),extra=cards.filter(c=>c.kind!=='fauna').map(c=>c.id)
 for(const c of cards)if(c.partners) check(c.maturity==='tree'&&Array.isArray(c.partners)&&c.partners.length>0&&new Set(c.partners).size===c.partners.length&&c.partners.every(n=>dict[n]?.kind==='fauna'),'Parceiro desconhecido')
 for(const c of cards){
  if(c.visitors!==undefined)check(c.kind==='flora'&&c.growth&&!c.maturity&&Array.isArray(c.visitors)&&c.visitors.length>0&&new Set(c.visitors).size===c.visitors.length&&c.visitors.every(id=>Number.isInteger(id)&&dict[id]?.kind==='fauna'),'Visitante inválido')
  if(c.pollination!==undefined)check(c.pollination===true&&c.visitors,'Polinização inválida')
  if(c.supply!==undefined)check(['peixes','frutos','abrigo'].includes(c.supply)&&['flora','paisagem'].includes(c.kind)&&c.growth,'Recurso inválido')
  if(c.feeds!==undefined)check(['peixes','frutos'].includes(c.feeds)&&c.kind==='fauna','Alimento inválido')
  if(c.stages!==undefined)check(['flora','paisagem'].includes(c.kind)&&c.growth?.length===2&&Array.isArray(c.stages)&&c.stages.length===2&&c.stages.every(s=>typeof s==='string'&&s.trim()),'Estágios inválidos')
  if(c.waterStart!==undefined)check(c.waterStart===true&&c.stages&&!c.maturity,'Aceleração hídrica inválida')
  if(c.networkDiet!==undefined)check(!c.diet&&c.kind==='fauna'&&Array.isArray(c.networkDiet)&&c.networkDiet.length&&new Set(c.networkDiet).size===c.networkDiet.length&&c.networkDiet.every(n=>Number.isInteger(n)&&n!==c.id&&dict[n]?.kind==='fauna'),'Presa de rede inválida')
  if(c.diet!==undefined)check(c.kind==='fauna'&&Array.isArray(c.diet)&&c.diet.length&&new Set(c.diet).size===c.diet.length&&c.diet.every(n=>Number.isInteger(n)&&n!==c.id&&dict[n]?.kind==='fauna'),'Presa inválida')
  check(!c.rules.some(t=>t.split(' ').includes('presas'))||c.diet,'Dieta ausente')
  for(const tag of ['openPatch','edgePatch'])if(c[tag]!==undefined)check(c[tag]===true&&['flora','paisagem'].includes(c.kind),'Formação inválida')
 }
 for(const [key,area] of Object.entries(areas)){
  check(['pulso','mosaico','livre'].includes(area.region??'livre'),'Região inválida')
  check(Array.isArray(area.fauna)&&area.fauna.every(id=>Number.isInteger(id)&&dict[id]?.kind==='fauna'),'Fauna não cadastrada')
  const ids=area.fauna.concat(area.extras??extra)
  check(ids.length>=16 && new Set(ids).size===ids.length && ids.slice(area.fauna.length).every(id=>Number.isInteger(id)&&dict[id]&&dict[id].kind!=='fauna'),'Cenário inconsistente')
  sets[key]={name:area.name,region:area.region??"livre",ids,allowed:Object.fromEntries(ids.map(n=>[n,true]))}
 }
 // As cópias partilham os dados imutáveis. Não são novos títulos no catálogo.
 for(const c of Object.values(dict)){
  check(c.id<1000,'Código reservado a uma cópia')
  if(c.kind==='fauna')continue
  for(let j=1;j<deckRules.max;j++){
   const id=slotId(c.id,j)
   Object.defineProperty(dict,id,{value:Object.freeze({...c,id,catalogId:c.id})})
  }
 }
 return freeze({dict,sets})
}
// O novo acervo é optativo. A ordem e as elegibilidades da 0.7 permanecem intactas.
function flowerBook(extension=flowers.cards){
 const extra=raw.filter(c=>c.kind!=='fauna').map(c=>c.id)
 const areas=Object.fromEntries(Object.entries(scenarios).map(([k,v])=>[k,{extras:extra,...v}]))
 areas.flores={name:'Flores e visitantes',region:'livre',
  fauna:areas.laboratorio.fauna.concat(extension.filter(c=>c.kind==='fauna').map(c=>c.id))}
 areas.flores.extras=extra.concat(extension.filter(c=>c.kind!=='fauna').map(c=>c.id))
 return catalog(raw.concat(extension,care,rehabCards),areas)
}
const book=flowerBook()
// Só três espécies mudaram de condição. Preservar inclusive os identificadores
// não enumeráveis das cópias de apoio ao reproduzir partidas antigas.
const currentVersion='0.9.1'
const previousBook=(()=>{
 const dict=Object.create(book.dict)
 for(const [id,rule] of [[40,'O xC2 +R'],[48,'F A xC +C'],[55,'F C2 +C']]){
  Object.defineProperty(dict,id,{value:{...book.dict[id],rules:[rule],ops:[compile(rule)]},enumerable:true})
 }
 return freeze({...book,dict})
})()
freeze(goals);freeze(events);freeze(names);freeze(seasons)
const zero=()=>[0,0,0,0]
function skill(card,d){
 const add=zero()
 for(const {test,op} of card.ops){
  if(!test(card.diet?{...d,diet:card.diet}:d))continue
  if(op==='?'){
   const choices=[...goals[d.k],0,1,2,3].filter(i=>d.first.v[i]===2)
   if(choices.length)add[choices.includes(d.choice)?d.choice:choices[0]]++
  }else{
   const i=axes.indexOf(op.at(-1))
   add[i]+=(op[0]==='+'?1:-1)*(op.length-1)
  }
 }
 return {add}
}

// ecology
// Indicadores de jogo, sem unidade biológica. Uma entrada por espécie presente.
// Calculamos no fechamento, antes de gastar a ficha de manejo.
const ecologyModes=Object.freeze(['anterior','teia','sucessao','integral'])
const hasWeb=mode=>mode==='teia'||mode==='integral'
const hasStages=mode=>mode==='sucessao'||mode==='integral'

// Recurso e consumidor podem entrar em ordens diferentes. A cadeia mais longa
// aparece primeiro, mas todo o setor disputa o mesmo ponto da crise final.
function foodWeb(residents,sources,lib){
 const links=[]
 for(const r of residents){
  const c=lib.dict[r.id],diet=c.networkDiet||c.diet
  if(diet){
   const prey=residents.find(x=>diet.includes(x.id))
   const source=sources.find(x=>x.supply==='abrigo')
   if(source&&prey)links.push({source:source.id,resource:'abrigo',prey:prey.id,consumer:c.id})
  }
  if(c.feeds){
   const source=sources.find(x=>x.supply===c.feeds)
   if(source)links.push({source:source.id,resource:c.feeds,prey:null,consumer:c.id})
  }
 }
 return links.sort((a,b)=>Number(!!b.prey)-Number(!!a.prey))
}
function population(p, visitors, live, k, region, lib, mode='integral') {
 const previous=p.population||[]
 const restored=k>0 && p.flags.filter(x=>x[0]===String(k-1)).length===2
 const residents=previous.map(x=>({...x,level:Math.min(2,x.level+Number(restored && !p.stress))}))
 for(const c of visitors)if(!residents.some(x=>x.id===c.id))residents.push({id:c.id,level:1})
 const pulse=Number(region==='pulso'&&k===2&&p.flags.includes('0A'))
 const mosaic=Number(region==='mosaico'&&live.some(c=>c.openPatch)&&live.some(c=>c.edgePatch))
 const structure=Number(live.some(c=>['paisagem','flora'].includes(c.kind)))
 const mature=(p.board||[]).filter(x=>x.age===1&&lib.dict[x.id].stages).map(x=>x.id)
 const cover=Number(hasStages(mode)&&mature.length>0)
 const capacity=5+structure+pulse+mosaic+cover
 const supplies=live.filter(c=>c.supply&&(!c.stages||mature.includes(c.id)))
 const links=hasWeb(mode)?foodWeb(residents,supplies,lib):[]
 if(hasWeb(mode))for(const flower of live){
  if(!flower.visitors)continue
  const visitor=residents.find(x=>flower.visitors.includes(x.id))
  if(visitor)links.push({source:flower.id,resource:'néctar',prey:null,consumer:visitor.id})
 }
 const webPoint=Number(k===2&&links.length>0)
 const initial=residents.reduce((v,x)=>v+x.level,0)
 let control=null
 for(const pred of residents){
  const card=lib.dict[pred.id],diet=card.diet||(hasWeb(mode)&&card.networkDiet)
  const prey=diet&&residents.find(x=>x.level>1&&diet.includes(x.id))
  if(prey){
   prey.level--
   control={predator:pred.id,prey:prey.id}
   break
  }
 }
 const demand=initial-Number(!!control)
 return {links,webPoint,cover,mature,residents,initial,capacity,demand,control,pulse,mosaic,structure,excess:demand>capacity}
}

// Incêndio com perda efetiva atrasa um estágio de vegetação. Aberturas naturais
// conservam seu papel. Ações de resposta recuperam pontos, sem reverter o relógio.
function succession(a,hazards,lib){
 const next=a.next.map(item=>({...item}))
 let setback=null
 if(hazards.some(h=>h.type==='fogo'&&h.lost>0)){
  const affected=next.find(item=>item.age>0&&lib.dict[item.id].kind==='flora')
  if(affected){setback=affected.id;affected.age--}
 }
 return {next,setback}
}

// events
function validateEvents(items){
 const keys=new Set()
 for(const d of items){
  check(typeof d.key==='string'&&d.key&&!keys.has(d.key)&&d.title&&d.text,'Evento repetido ou incompleto')
  check(d.seasons.length&&d.seasons.every(k=>Number.isInteger(k)&&goals[k]?.includes(d.axis)),'Evento fora da crise')
  check(d.gate?/^[ARCT]$/.test(d.gate):Object.hasOwn(events,d.key)&&!['seco','carga'].includes(d.key),'Efeito inválido')
  keys.add(d.key)
 }
 return freeze(Object.fromEntries(items.map(d=>[d.key,{...d,kind:d.gate?'bonus':'risk'}])))
}
const environmental=validateEvents(definitions)
const signs=freeze(Array.from({length:64},(_,i)=>i.toString(2).padStart(6,'0'))
 .filter(x=>x.split('1').length===4&&!/000|111/.test(x)))
function drawEvents(r,cadence='equilibrada',region='pulso'){
 check(['equilibrada','livre'].includes(cadence),'Distribuição inválida')
 const pattern=cadence==='equilibrada'?signs[Math.floor(r()*signs.length)]:null
 const out=[]
 for(let n=0;n<6;n++){
  const bonus=pattern?pattern[n]==='1':r()<.5
  const possible=definitions.filter(d=>!out.includes(d.key)&&d.seasons.includes(n>>1)&&!!d.gate===bonus)
  if(!bonus){
   const preferred=region==='mosaico'?'seca':region==='pulso'?'poluicao':''
   const local=possible.find(x=>x.key===preferred)
   if(local)possible.push(local)
  }
  check(possible.length,'Sem evento elegível')
  out.push(possible[Math.floor(r()*possible.length)].key)
 }
 return out
}
function checkSchedule(a){
 check(Array.isArray(a)&&a.length===6&&new Set(a).size===6&&[...a].every((key,n)=>
  typeof key==='string'&&Object.hasOwn(environmental,key)&&environmental[key].seasons.includes(n>>1)),'Calendário inválido')
}
const revealed=g=>['exchange','nursery','end'].includes(g.phase)?[]:g.calendar.slice(2*g.k,2*g.k+(g.phase==='open'?1:2)).map(k=>environmental[k])
const qualifies=(d,c)=>!!d.gate&&c.id!==0&&c.v[axes.indexOf(d.gate)]>0

// hand
// Operações puras de mão e pilha. Só o motor escolhe o momento e a quantidade.
// Nenhuma operação aqui gasta recursos, joga a carta ou avança o calendário.
const exchangeLimit=2
function takeCards(p,n){
 check(Number.isSafeInteger(n)&&n>=0&&n<=p.pile.length,'Quantidade de compra inválida')
 const received=p.pile.slice(0,n)
 return {hand:p.hand.concat(received),pile:p.pile.slice(n),received}
}
function replaceCards(p,ids,limit){
 check(Number.isSafeInteger(limit)&&limit>=0&&Array.isArray(ids)&&ids.length<=limit,'Limite de troca inválido')
 const requested=new Set(ids)
 check(requested.size===ids.length&&[...requested].every(x=>Number.isSafeInteger(x)&&p.hand.includes(x)),'Carta inválida para troca')
 // Devolva na ordem original da mão, independentemente da ordem dos cliques.
 const returned=p.hand.filter(x=>requested.has(x))
 const kept=p.hand.filter(x=>!requested.has(x))
 const {hand,pile,received}=takeCards({hand:kept,pile:p.pile},returned.length)
 return {hand,pile:pile.concat(returned),returned,received}
}
function prepareHands(g,moves){
 check(g.phase==='exchange'&&g.round===0&&g.k===0&&Array.isArray(moves)&&moves.length===2,'Troca inicial indisponível')
 const exchanges=[]
 const players=g.players.map((p,i)=>{
  const m=moves[i]
  check(m&&Object.getPrototypeOf(m)===Object.prototype&&Object.hasOwn(m,'swap')&&Object.keys(m).length===1,'Confirme a mão inicial')
  const {hand,pile,returned,received}=replaceCards(p,m.swap,exchangeLimit)
  exchanges.push({returned,received})
  return {...p,hand,pile}
 })
 return {state:{...g,phase:'open',players},audit:{phase:'exchange',exchanges}}
}

// growth
// A sucessão e o fogo já foram aplicados ao avaliar as recompensas.
// Cada exemplar tem seu próprio ID no setor. O histórico não se apaga se a idade regredir.

const growthProfiles=Object.freeze(['base','compra','troca','vivo'])
function maturity(g,p,a,next,corrupt,lib){
 const eligible=[],matured=[],renew=[]
 const families=new Set(a.ecology.residents.map(r=>lib.dict[r.id].family)).size
 const full=g.growthMode==='vivo'
 const reward={families,matured,renew,draw:null,blocked:false,short:false}
 if(g.growthMode==='base'||g.k===2)return reward
 for(const item of next){
  const c=lib.dict[item.id]
  if(!c.maturity||item.age!==c.growth.length-1||p.matured.includes(c.id))continue
  matured.push(c.id)
  if(c.maturity==='tree'||(full&&c.maturity==='forest'&&families>=2))eligible.push(c.id)
 }
 // No fechamento o estado de entrada ainda conta apenas a primeira jogada.
 const spare=p.pile.length-(5-g.round)*g.perRound
 if(eligible.length){
  if(g.growthMode==='troca')renew.push(...eligible)
  else if(!p.harvest&&spare>0)reward.draw=eligible[0]
  else if(!p.harvest){reward.short=true;renew.push(...eligible)}
 }
 // A primeira polinização de cada planta utiliza a mesma janela de troca.
 // Registre o direito mesmo se o jogador recusar ou usar outra fonte.
 if(full)for(const link of a.ecology.links){
  const plant=lib.dict[link.source]
  if(!plant.pollination||p.matured.includes(plant.id)||matured.includes(plant.id))continue
  matured.push(plant.id)
  renew.push(plant.id)
 }
 if(full)for(const c of a.pair)if(c.seedBank){
  if(corrupt)reward.blocked=true
  else renew.push(c.id)
 }
 return reward
}

function harvest(p,reward,round){
 const matured=p.matured.concat(reward.matured)
 if(!reward.draw)return {...p,matured}
 const {hand,pile,received}=takeCards(p,1)
 return {...p,matured,hand,pile,harvest:{source:reward.draw,id:received[0],round}}
}

// A troca é simultânea, opcional e anterior à próxima revelação e compra regular.
function nursery(g,moves){
 check(g.phase==='nursery'&&[2,4].includes(g.round)&&Array.isArray(moves)&&moves.length===2,'Troca indisponível')
 const exchanges=[]
 const players=g.players.map((p,i)=>{
  const m=moves[i],sources=g.offers[i]
  if(!sources.length){
   check(m===null,'Setor sem direito a troca')
   exchanges.push(null);return p
  }
  check(m&&Object.getPrototypeOf(m)===Object.prototype&&Object.hasOwn(m,'renew')&&Object.keys(m).length===1,'Opção de troca inválida')
  const {hand,pile,returned,received}=replaceCards(p,m.renew,1)
  exchanges.push({sources:sources.slice(),returned,received})
  return {...p,hand,pile}
 })
 return {state:{...g,phase:'open',players,offers:null},audit:{phase:'nursery',k:g.k-1,exchanges}}
}

// rehab
// Os relógios contam apenas decisões principais concluídas. Uma troca ou
// resposta não acelera a alta nem estende o benefício. Estado exclusivo da 0.9.
function newNetwork(){
 return {day:0,center:false,beds:[],vacancies:0,expired:0,radio:0,technician:false,
  corridor:0,passes:[],admitted:[],tired:[],journal:[]}
}
function copyNet(p){
 const n=p.network
 return {...n,beds:n.beds.slice(),passes:n.passes.slice(),admitted:n.admitted.slice(),tired:n.tired.slice(),journal:n.journal.slice()}
}
const weakNow=(p,id)=>!!p?.network?.passes.some(x=>x.id===id&&x.weak&&x.from===p.network.day+1)
function voucher(p,id){
 return !!p?.network?.passes.some(x=>x.id===id&&x.discount&&x.from<=p.network.day+1&&x.until>=p.network.day+1)
}
function replyPrice(p,cards=[]){
 return p?.network&&(p.network.radio||cards.some(c=>printedId(c)===92))?0:1
}
function returnPass(n,id,source){
 const discount=!n.admitted.includes(id)
 if(discount)n.admitted.push(id)
 const weak=!n.center&&(source===88||source===89)
 n.passes.push({id,source,weak,discount,from:n.day+1,until:n.day+(n.center?2:1)})
 n.journal.push({day:n.day,type:'volta',id,source})
}
function admit(q){
 const n=q.network
 if(n.day>4){n.expired+=n.vacancies;n.vacancies=0;return}
 while(n.vacancies&&q.discard.length){
  const [x,...rest]=q.discard
  q.discard=rest
  n.vacancies--
  n.beds.push({id:x.id,release:n.day+1})
  n.journal.push({day:n.day,type:'internacao',id:x.id})
 }
}
function beforeNext(p,q,m,ids,assistance,lib){
 const n=q.network=copyNet(p)
 const played=m.field===undefined?ids:[]
 const types=played.map(id=>printedId(lib.dict[id]))
 const copies=id=>types.filter(x=>x===id).length
 n.day++
 if(types.includes(90))n.center=true
 n.vacancies+=copies(91)
 n.radio+=copies(92)
 n.corridor+=copies(63)
 n.technician=types.includes(93)&&n.day<6
 for(const id of played){
  if(weakNow(p,id))n.tired.push(id)
  if(n.passes.some(t=>t.id===id))n.journal.push({day:n.day,type:'reentrada',id,weak:weakNow(p,id)})
 }
 // Um passe expirado deixa a carta saudável na mão. A troca ou gasto remove o passe.
 n.passes=n.passes.filter(t=>q.hand.includes(t.id)&&!ids.includes(t.id)).map(t=>({...t,weak:false,discount:t.discount&&t.until>n.day}))
 for(const x of assistance)returnPass(n,x.id,x.source)
 for(const {id,release} of n.beds){
  if(n.day!==release)continue
  q.hand=q.hand.concat(id);returnPass(n,id,91)
 }
 n.beds=n.beds.filter(x=>x.release!==n.day)
 admit(q)
 return q
}
function redirect(p,cards,incident){
 return !!(p?.network&&incident&&(p.network.corridor||cards.some(c=>printedId(c)===63))&&
  ['fogo','invasao','carga','corte'].includes(incident.cause))
}
function completeNetwork(q,p,r,pick){
 const n=q.network=copyNet(p)
 n.tired=[]
 n.passes=n.passes.filter(t=>q.hand.includes(t.id))
 if(pick&&n.radio){n.radio--;n.journal.push({day:n.day,type:'radio',id:pick.id})}
 if(r.diverted){
  n.corridor=Math.max(0,n.corridor-1)
  n.journal.push({day:n.day,type:'corredor',id:r.diverted.id})
 }
 if(pick?.urgent)returnPass(n,r.incident.id,89)
 admit(q)
}

// energy
// O estado da partida é a única fonte de saldo. Nada vem na intenção do jogador.
const budget=freeze({start:3,cap:3,refill:2,field:2,reserve:1,reply:1})
// Exceções de custo em relação à base. IDs locais não mudam com a taxonomia.
function price(id,lib=book){
 const c=lib.dict[id]
 check(c,'Carta sem custo definido')
 return EmaeDadosEQ.cost(c.catalogId?lib.dict[c.catalogId]:c)
}
function actualPrice(p,id,main=true,lib=book){
 const base=price(id,lib)
 return p?.network&&lib.dict[id].kind==='fauna'&&(voucher(p,id)||(main&&p.network.technician))?Math.max(1,base-1):base
}
function charge(m,lib=book,p=null){
 if(p?.network)return (m.field===undefined?actualPrice(p,m.id,true,lib):budget.field)+(m.reserve?budget.reserve:0)+(m.plus||[]).reduce((v,x)=>v+actualPrice(p,x.id,false,lib),0)
 return (m.field===undefined?price(m.id,lib):budget.field)+(m.reserve?budget.reserve:0)+(m.plus||[]).reduce((v,x)=>v+price(x.id,lib),0)
}
const refill=left=>Math.min(budget.cap,left+budget.refill)
function ledger(p,amount){
 if(p.energy===undefined)return {}
 check(Number.isSafeInteger(p.energy)&&p.energy<=budget.cap&&amount<=p.energy&&Number.isSafeInteger(amount)&&amount>=0,'Energia insuficiente')
 return {energy:p.energy-amount}
}
const canPay=(p,m,lib=book)=>p.energy===undefined||charge(m,lib,p)<=p.energy
const versionOf=cfg=>cfg?.rehab===true?currentVersion:cfg?.energy===true?'0.8':cfg?.area==='flores'?'0.7.1':'0.7'

// rescue
const moveIds=m=>[m.id,...(m.plus||[]).map(c=>c.id)]
function supports(first,last,lib=book){
 if(!first?.plus&&!last?.plus)return []
 return [first,last].flatMap((m,slot)=>(m?.plus||[]).map(b=>({...lib.dict[b.id],boostAxis:b.axis,slot,choice:b.choice})))
}
const environmentalLoss=['seca','poluicao','fogo','corte','invasao']
function targets(discard,id,lib=book){
 const mode=lib.dict[id].aid
 return discard.filter(x=>mode==='vet'||mode==='rescue'&&environmentalLoss.includes(x.cause))
}
function aidPlan(p,m,lib=book){
 const discard=p.discard.slice(),back=[],assistance=[]
 for(const card of [m,...m.plus||[]]){
  const pool=m.field===undefined?targets(discard,card.id,lib):[]
  const chosen=card.target===undefined?pool[0]:pool.find(x=>x.id===card.target)
  check(card.target===undefined||chosen,'Animal indisponível para esta equipe')
  if(chosen){
   discard.splice(discard.indexOf(chosen),1)
   back.push(chosen.id);assistance.push({id:chosen.id,source:printedId(lib.dict[card.id])})
  }
 }
 return {back,discard,assistance}
}
function validatePlan(p,m,lib=book){
 if(p.energy===undefined){
  check(!Object.hasOwn(m,'plus')&&!Object.hasOwn(m,'target'),'Modo sem energia')
  return
 }
 if(m.plus!==undefined){
  check(m.field===undefined&&Array.isArray(m.plus)&&m.plus.length>0&&m.plus.length<p.hand.length,'Reforços inválidos')
  const seen=new Set([m.id])
  for(const b of m.plus){
   check(b&&Object.getPrototypeOf(b)===Object.prototype&&Object.keys(b).every(k=>['id','axis','target','choice'].includes(k))&&Object.hasOwn(b,'id')&&Object.hasOwn(b,'axis'),'Reforço inválido')
   check(p.hand.includes(b.id)&&!seen.has(b.id),'Carta repetida ou fora da mão')
   check(Number.isInteger(b.axis)&&b.axis>=0&&b.axis<4&&lib.dict[b.id].v[b.axis]>0,'Fator de reforço inválido')
   seen.add(b.id)
  }
 }
 if(m.target!==undefined||m.plus||lib.dict[m.id].aid)aidPlan(p,m,lib)
}
function party(p,m,lib){
 const ids=moveIds(m),{back,discard}=aidPlan(p,m,lib)
 return {...p,discard,hand:p.hand.filter(id=>!ids.includes(id)).concat(back),
  spent:m.field===undefined?p.spent:p.spent.concat(m.id)}
}
// Apenas perda efetiva sem cobertura. Cada ponto de apoio cooperativo
// elimina a primeira ocorrência de dano no fator que ele recuperou.
function displace(residents,hazards,harm,aid){
 if(!residents.length)return null
 let shield=aid
 for(const h of hazards){
  if(!h.lost)continue
  if(h.axis===shield){shield=null;continue}
  if(h.type==='corrupcao'||!harm[h.axis])continue
  return {id:residents.at(-1).id,cause:h.type,axis:h.axis}
 }
 return null
}
function affected(r,pick){
 const x=r.incident
 return x&&!(pick&&pick.axis===x.axis&&r.harm[x.axis]===1)?x:null
}
function aftercare(settled,p,r,pick){
 settled.spent=pick?p.spent.concat(pick.id):p.spent
 settled.discard=p.discard
 const x=affected(r,pick)
 if(!x)return
 settled.population=settled.population.filter(z=>z.id!==x.id)
 settled.used=settled.used.filter(id=>id!==x.id)
 if(pick?.urgent)settled.hand=settled.hand.concat(x.id)
 else settled.discard=p.discard.concat(x)
}

// engine
// Resolução determinística. Cada transição recebe as duas intenções já fechadas.
// O chamador só substitui o estado depois de uma validação bem sucedida.

const profile04=freeze({hit:1,cap:2,plant:1,emergency:1})
function random(seed){
 let x=seed>>>0
 return ()=>{x=(x+0x6D2B79F5)|0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}
}
function shuffle(list,r){
 const out=list.slice()
 for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
function side(deck,n){
 return {matured:[],harvest:null,hand:deck.slice(0,n),pile:deck.slice(n),bought:[],used:[],board:[],flags:[],move:1,emergency:1,population:[],managed:0,reserve:1,family:1,stress:0,progress:0}
}
function start(config,lib=book){
 const {decks,seed=1,area='pantanal',mode='duelo',draw=[seed+10,seed+11],cadence='equilibrada',schedule,opening=deckRules.opening,perRound=deckRules.perRound,growthMode='vivo',ecologyMode='integral'}=config
 check(Object.keys(config).every(x=>['decks','seed','area','mode','draw','cadence','schedule','opening','perRound','growthMode','ecologyMode','energy','rehab'].includes(x)),'Opção incompatível')
 check(config.rehab===undefined||config.rehab===false||config.rehab===true&&config.energy===true,'Reabilitação exige energia')
 check(config.energy===undefined||typeof config.energy==='boolean','Perfil de energia inválido')
 check(Object.hasOwn(lib.sets,area)&&['duelo','cooperacao'].includes(mode),'Configuração desconhecida')
 check(Number.isSafeInteger(seed)&&Array.isArray(draw)&&draw.length===2&&[...draw].every(Number.isSafeInteger),'Semente inválida')
 check(Array.isArray(decks)&&decks.length===2&&decks[0]&&decks[1],'Duas listas obrigatórias')
 check([4,5,6].includes(opening)&&[1,2].includes(perRound),'Ritmo de compra inválido')
 check(ecologyModes.includes(ecologyMode),'Perfil ecológico inválido')
 check(growthProfiles.includes(growthMode),'Regra de crescimento inválida')
 const generated=drawEvents(random(seed^0x1e704),cadence,lib.sets[area].region)
 const calendar=schedule===undefined?generated:schedule
 checkSchedule(calendar)
 const players=decks.map((deck,i)=>{
  check(Array.isArray(deck)&&deck.length>=deckRules.min&&deck.length<=deckRules.max,'Baralho inválido')
  const seen=new Map(),slots=[]
  for(const id of deck){
   const c=lib.dict[id]
   check(Number.isSafeInteger(id)&&c&&c.id===id&&!c.catalogId&&(lib.sets[area].allowed[id]||config.energy&&c.aid||config.rehab&&[90,91,92,93].includes(id)),'Carta indisponível')
   const index=seen.get(id)||0
   check(!index||c.kind!=='fauna','Uma carta por espécie')
   seen.set(id,index+1)
   slots.push(slotId(id,index))
  }
  const p=side(shuffle(slots,random(draw[i])),opening)
  return config.energy?{...p,energy:budget.start,discard:[],spent:[],...(config.rehab?{network:newNetwork()}:{})}:p
 })
 return {version:versionOf(config),ecologyMode,growthMode,offers:null,area,mode,cadence,opening,perRound,calendar:calendar.slice(),seed,players,k:0,round:0,phase:'exchange',first:null,pending:null}
}
const fields=['AA','RR','CC','TT'].map((base,i)=>freeze({id:0,kind:'campo',name:'Ação de campo',base,v:vec(base),ops:[],axis:i}))
function played(m,lib=book){return m.field===undefined?lib.dict[m.id]:fields[m.field]}
function validateMove(g,i,m,lib){
 check(m&&Object.getPrototypeOf(m)===Object.prototype&&Object.keys(m).every(k=>['id','field','choice','manage','reserve','plus','target'].includes(k)),'Ação inválida')
 check(Object.hasOwn(m,'id')&&g.players[i].hand.includes(m.id),'Carta indisponível ou usada')
 check(m.field===undefined||goals[g.k].includes(m.field),'Ação fora da meta')
 validatePlan(g.players[i],m,lib)
 for(const card of [m,...(m.plus||[])]){
  if(card.choice===undefined)continue
  check((card===m||g.version===currentVersion)&&lib.dict[card.id].ops.some(r=>r.op==='?')&&
   m.field===undefined&&g.phase==='close'&&Number.isInteger(card.choice)&&
   played(g.first[i],lib).v[card.choice]===2,'Escolha inválida')
 }
 check(m.reserve===undefined||m.reserve===true&&g.players[i].reserve===1&&!revealed(g).at(-1).gate,'Reserva indisponível')
 check(m.manage===undefined||(typeof m.manage==='boolean'&&g.phase==='close'),'Manejo fora de hora')
}
const plus=(a,b)=>a.map((v,i)=>v+b[i])
// Calcula os contributos antes da interferência. A base das cartas é imutável.
function prepare(p,pair,opp,k,lib=book,profile=profile04,region="livre",growthMode="vivo",ecologyMode="integral",additional=[]){
 const past=p.used.map(id=>lib.dict[id]).filter(Boolean)
 const extra=zero(),negative=zero(),base=plus(pair[0].v,pair[1].v)
 const triggers=[],primaries=pair
 if(additional.length){
  pair=pair.concat(additional)
  for(const c of additional)base[c.boostAxis]++
 }
 for(let index=0;index<pair.length;index++){
  const card=pair[index],pos=index<2?index:card.slot
  const r=skill(card,{k,pos,first:pair[0],otherFirst:opp[0],otherLast:opp[1],past,
   earlier:pos?past.concat(pair[0],additional.filter(c=>!c.slot)):past,flags:p.flags,choice:card.choice})
  if(p.network&&(p.network.tired.includes(card.id)||weakNow(p,card.id)))r.add=r.add.map(n=>Math.min(0,n))
  for(let i=0;i<4;i++){
   extra[i]+=Math.max(0,r.add[i]);negative[i]+=Math.min(0,r.add[i])
  }
  if(r.add.some(Boolean))triggers.push({id:card.id,...r})
 }
 if(additional.length)pair=[pair[0],...additional.filter(c=>c.slot===0),pair[1],...additional.filter(c=>c.slot===1)]
 const live=p.board.map(x=>lib.dict[x.id]).concat(pair)
 const shields=new Set(live.flatMap(c=>c.shield||[]))
 const fauna=pair.filter(c=>c.kind==='fauna')
 const clan=fauna.some((c,j)=>fauna.slice(0,j).concat(past).some(t=>t.family===c.family&&c.id!==t.id))
 const ecology=population(p,fauna,live,k,region,lib,ecologyMode)
 extra[3]+=ecology.webPoint
 if(ecology.mosaic)shields.add('corte')
 const habitat=live.some(c=>c.kind==='flora'||c.kind==='paisagem')
 const capacity=1+Number(habitat||base[1]>=3||base[0]>=3)
 // Pressão sobre o mesmo recurso é uma abstração de jogo. Parentesco, sozinho, não gera dano.
 const shared=fauna.some((c,i)=>fauna.slice(0,i).some(o=>c.v.some((v,j)=>v>=2&&o.v[j]>=2)))
 const load=fauna.length>2?fauna.length:fauna.length===2&&(shared||p.stress>0)?2:Number(fauna.length>0)
 const competition=load>capacity&&fauna.length>=2
 const crowd=competition||ecology.excess
 const accelerated=[],next=[],permanent=zero(),growth=[]
 for(const item of p.board){
  const c=lib.dict[item.id],i=axes.indexOf(c.growth[item.age])
  if(permanent.reduce((a,b)=>a+b,0)<profile.plant){
   permanent[i]++;growth.push({id:c.id,axis:i,age:item.age+1})
  }
  if(k<2 && item.age+1<c.growth.length)next.push({id:c.id,age:item.age+1})
  else if(k<2 && c.partners && item.age===1)next.push({id:c.id,age:1})
 }
 for(const c of pair){
  if(c.symbiosis&&live.some(b=>b.kind==='flora'))extra[axes.indexOf(c.symbiosis)]++
  if(c.growth){
   const partner=c.partners?.find(id=>pair.some(b=>b.id===id)||(growthMode==='vivo'&&p.population?.some(r=>r.id===id)))
   const helper=partner||(growthMode==='vivo'&&c.maturity==='tree'&&live.find(x=>x.accelerator)?.id)
   const irrigated=hasStages(ecologyMode)&&c.waterStart&&p.flags.includes('0A')
   const age=helper||irrigated?1:0
   if(irrigated&&k<2)accelerated.push({id:c.id,by:'agua'})
   if(helper&&k<2)accelerated.push({id:c.id,by:helper})
   if(k<2 && age<c.growth.length)next.push({id:c.id,age})
  }
 }
 return {pair,primaries,accelerated,ecology,competition,base,extra,negative,shields,fauna,clan,habitat,capacity,load,crowd,next,permanent,growth,triggers}
}
const count=(v,k)=>goals[k].filter(a=>v[a]>=3).length
function resolveSide(g,i,a,b,allow,lib=book){
 const p=g.players[i],k=g.k,rule=profile04,G=goals[k]
 const harm=zero(),hazards=[],bonus=a.extra.slice()
 const active=revealed(g),moves=[g.first[i],g._last[i]]
 const opportunities=[],threats=[]
 active.forEach((d,pos)=>{
  if(d.gate){
   const gained=qualifies(d,(a.primaries||a.pair)[pos])
   opportunities.push({type:d.key,axis:d.axis,gained,pos})
   if(gained)bonus[d.axis]++
  }else threats.push({type:d.key,axis:d.axis,origin:'sistema',reserved:!!moves[pos].reserve,pos})
 })
 if(a.crowd)threats.push({type:'carga',axis:G[1],origin:'setor',reserved:false})
 const corrupt=threats.some(j=>j.type==='corrupcao'&&!j.reserved)&&!a.shields.has('corrupcao')&&a.pair.some(c=>c.kind==='equipe')
 const protectedBy=corrupt?new Set([...p.board.map(t=>lib.dict[t.id]),...a.pair].filter(c=>c.kind!=='equipe').flatMap(c=>c.shield||[])):a.shields
 if(a.ecology.mosaic)protectedBy.add('corte')
 const gap=p.energy!==undefined&&k===2&&a.ecology.residents.length===0
 if(gap)bonus[3]--
 const positive=plus(plus(a.base,a.negative),plus(bonus,a.permanent)).map(x=>Math.max(0,x))
 let room=rule.cap
 for(const t of threats){
  const {type,origin,reserved}=t
  let idx=t.axis
  if(type==='fogo'&&a.growth.some(r=>G.includes(r.axis)))idx=a.growth.find(r=>G.includes(r.axis)).axis
  const guarded=reserved||protectedBy.has(type)
  const applies=G.includes(idx)&&(type!=='caca'||a.ecology.residents.length>0)&&(type!=='corrupcao'||a.pair.some(c=>c.kind==='equipe'))
  const lost=guarded||!applies?0:Math.max(0,Math.min(room,rule.hit,positive[idx]-harm[idx]))
  room-=lost;harm[idx]+=lost
  hazards.push({type,origin,axis:idx,lost,guarded,applies,reserved})
 }
 // Corredor cedido pelo outro setor amortece até uma perda no cooperativo.
 const aid=g.mode==='cooperacao' && b.pair.some(c=>printedId(c)===63)?G.find(j=>harm[j]>0):undefined
 if(aid!==undefined)harm[aid]--
 const score=positive.map((x,j)=>Math.max(0,x-harm[j]))
 const clanFree=a.clan&&p.family>0&&!a.crowd
 let transfer=null
 if((allow&&p.move>0)||clanFree){
  const to=G.find(j=>score[j]===2)
  const from=score.findIndex((v,j)=>v>(G.includes(j)?3:0))
  if(to!==undefined&&from!==-1){
   score[from]--;score[to]++;transfer={from,to,source:clanFree?'familia':'manejo'}
  }
 }
 const committed=moveIds(g._last[i])
 const reserve=p.hand.length-committed.length+Math.min(p.pile.length,(5-g.round)*g.perRound)>2*(2-k)
 const options=[]
 const loss=p.energy===undefined?null:displace(a.ecology.residents,hazards,harm,aid)
 const diverted=redirect(p,a.pair,loss)?loss:null
 const incident=diverted?null:loss
 const spare=p.energy===undefined||p.energy-charge(g._last[i],lib,p)>=replyPrice(p,a.pair)
 if(reserve&&spare){
  for(const id of p.hand){
   if(committed.includes(id))continue
   if(incident&&lib.dict[id].aid==='first'&&k<2)options.push({id,axis:-1,specific:true,urgent:true})
   const c=lib.dict[id]
   for(const j of G){
    if(score[j]!==2||positive[j]<3)continue
    const specific=hazards.some(h=>h.lost&&h.axis===j&&c.shield?.includes(h.type))
    if(specific||rule.emergency&&p.emergency&&c.v[j]>=2)options.push({id,axis:j,specific})
   }
  }
 }
 const managed=opportunities.filter(o=>o.gained).length+hazards.filter(h=>
  h.origin==='sistema'&&h.guarded&&h.applies&&positive[h.axis]>0).length
 const resolved=succession(a,hazards,lib)
 const cycle=maturity(g,p,a,resolved.next,corrupt,lib)
 return {...(p.energy===undefined?{}:{incident,gap,...(p.network?{diverted}:{})}),cycle,accelerated:a.accelerated,managed,opportunities,ecology:a.ecology,competition:a.competition,cards:a.pair.map(c=>c.id),base:a.base,bonus,negative:a.negative,permanent:a.permanent,
  growth:a.growth,triggers:a.triggers,capacity:a.capacity,load:a.load,crowd:a.crowd,clan:a.clan,
  positive,harm,aid:aid??null,hazards,transfer,score,options,...resolved}
}

function finish(g,results,answers){
 const players=results.map((r,i)=>{
  const p=g.players[i],pick=answers[i],score=r.score.slice()
  if(pick&&!pick.urgent)score[pick.axis]++
  const flags=goals[g.k].filter(j=>score[j]>=3).map(j=>g.k+axes[j])
  const settled={...ledger(p,pick?replyPrice(p):0),matured:p.matured,harvest:p.harvest,pile:p.pile,bought:[],hand:pick?p.hand.filter(n=>n!==pick.id):p.hand,
   used:p.used.concat(r.cards),flags:p.flags.concat(flags),board:r.next.map(x=>({...x})),
   emergency:p.emergency-Number(!!pick&&!pick.specific),
   move:p.move-Number(r.transfer?.source==='manejo'),family:p.family-Number(r.transfer?.source==='familia'),
   managed:p.managed+r.managed,population:r.ecology.residents.map(x=>({...x})),reserve:p.reserve,
   stress:Number(r.crowd&&!r.hazards.find(h=>h.type==='carga')?.guarded),
   progress:p.progress+goals[g.k].reduce((v,j)=>v+Math.min(3,score[j]),0)}
  if(p.energy!==undefined)aftercare(settled,p,r,pick)
  if(p.network)completeNetwork(settled,p,r,pick)
  return harvest(settled,r.cycle,g.round)
 })
 const done=g.k===2
 const next={...g,players,phase:done?'end':'open',k:g.k+1,first:null,pending:null}
 if(done)return next
 const offers=results.map(r=>r.cycle.renew.slice())
 return offers.some(x=>x.length)?{...next,phase:'nursery',offers}:deal(next)
}
// A compra ocorre ao entrar numa nova decisão, depois de qualquer resposta.
function deal(g){
 check(g.round>=1&&g.round<6&&['open','close'].includes(g.phase),'Compra fora de hora')
 return {...g,players:g.players.map(p=>{
  const {hand,pile,received}=takeCards(p,g.perRound)
  return {...p,...(p.energy===undefined?{}:{energy:refill(p.energy)}),hand,pile,bought:received}
 })}
}
function step(g,moves,lib=book){
 if(lib===book&&g.version!==currentVersion)lib=previousBook
 if(g.phase==='exchange')return prepareHands(g,moves)
 if(g.phase==='nursery'){
  const x=nursery(g,moves)
  if(g.players[0].network)x.state.players=x.state.players.map(p=>({...p,network:{...p.network,passes:p.network.passes.filter(t=>p.hand.includes(t.id))}}))
  return {state:deal(x.state),audit:x.audit}
 }
 check(['open','close','repair'].includes(g.phase)&&Array.isArray(moves)&&moves.length===2,'Turno inválido')
 const h={...g,round:g.round+Number(g.phase!=='repair')}
 if(g.phase==='repair'){
  const answers=[0,1].map(i=>{
   const m=moves[i]
   if(m===null)return null
   check(m&&Object.getPrototypeOf(m)===Object.prototype&&Object.keys(m).length===2&&Object.hasOwn(m,'id')&&Object.hasOwn(m,'axis'),'Resposta inválida')
   const opt=g.pending[i].options.find(o=>o.id===m.id&&o.axis===m.axis)
   check(opt,'Resposta indisponível')
   return opt
  })
  return {state:finish(h,g.pending,answers),audit:{k:g.k,phase:g.phase,answers:structuredClone(answers)}}
 }
 const players=[0,1].map(i=>{
  validateMove(g,i,moves[i],lib)
  const p=g.players[i]
  const cost=p.energy===undefined?0:charge(moves[i],lib,p)
  const m=moves[i]
  const paid={...p,...ledger(p,cost),bought:[],reserve:p.reserve-Number(!!m.reserve)}
  if(p.energy===undefined)return {...paid,hand:p.hand.filter(id=>id!==m.id)}
  const q=party(paid,m,lib)
  return p.network?beforeNext(p,q,m,moveIds(m),aidPlan(p,m,lib).assistance,lib):q
 })
 if(g.phase==='open')return {state:deal({...h,phase:'close',players,first:moves.map(m=>m.plus?structuredClone(m):{...m})}),audit:{phase:g.phase,k:g.k}}
 const pair=[0,1].map(i=>{
  const a=played(g.first[i],lib),b=played(moves[i],lib)
  return [a,moves[i].choice===undefined?b:{...b,choice:moves[i].choice}]
 })
 const z=pair.map((x,i)=>prepare(g.players[i],x,pair[1-i],g.k,lib,profile04,lib.sets[g.area].region,g.growthMode,g.ecologyMode,supports(g.first[i],moves[i],lib)))
 const ctx={...g,_last:moves}
 const results=z.map((a,i)=>resolveSide(ctx,i,a,z[1-i],moves[i].manage!==false,lib))
 const interim={...h,players}
 const pending=results.some(s=>s.options.length)
 return {state:pending?{...interim,phase:'repair',pending:structuredClone(results)}:finish(interim,results,[null,null]),audit:{phase:g.phase,k:g.k,results}}
}
function outcome(g){
 check(g.phase==='end','Partida em curso')
 const seals=g.players.map(p=>p.flags.length),progress=g.players.map(p=>p.progress)
 const managed=g.players.map(p=>p.managed)
 let winner
 if(g.mode==='cooperacao')winner=seals.every(x=>x>=5)?'ambos':'cenario'
 else {
  const edge=seals[0]-seals[1]||progress[0]-progress[1]||managed[0]-managed[1]
  winner=edge>0?0:edge<0?1:null
 }
 return {seals,progress,managed,winner,rounds:g.round}
}
function replay({config,turns,version},lib=book){
 const compatible=version==='0.9'&&config?.rehab===true
 check(compatible||version===versionOf(config),"Versão de replay incompatível")
 let s=start(config,lib)
 if(compatible)s={...s,version}
 const log=[]
 for(const m of turns){const r=step(s,m,lib);log.push(r.audit);s=r.state}
 return {log,result:outcome(s)}
}

// planner
// Recebe só a mão própria, contagem da pilha e dados públicos. Não há
// amostragem pelo seed da partida. Uma carta neutra ocupa a ação rival oculta.

const unknown=freeze({id:0,kind:'campo',base:'',v:[0,0,0,0],ops:[]})
function observation(g,i,lib){
 const p=g.players[i],open=g.phase==='open'
 return {k:g.k,open,area:g.area,mode:g.mode,perRound:g.perRound,ecologyMode:g.ecologyMode,growthMode:g.growthMode,
  player:{network:p.network,energy:p.energy,hand:p.hand,used:p.used,flags:p.flags,board:p.board,move:p.move,family:p.family,stress:p.stress,
   emergency:p.emergency,population:p.population,reserve:p.reserve,matured:p.matured,harvest:p.harvest,
   pile:{length:p.pile.length}},
  cues:revealed(g),first:open?null:g.first[i],other:open?unknown:played(g.first[1-i],lib)}
}
function options(ids,k,lib){
 const future=goals.slice(k+1).flat()
 const weight=id=>future.reduce((s,j)=>s+lib.dict[id].v[j],0)
 const cheap=ids.reduce((a,b)=>weight(a)<=weight(b)?a:b)
 return ids.map(id=>({id})).concat(goals[k].map(field=>({id:cheap,field})))
}
const utility=(score,k)=>goals[k].reduce((s,j)=>s+Math.min(3,score[j])*.52+(score[j]>=3?3.6:0),0)

// Simula a crise seguinte sem prever eventos, usando a mão restante.
// As respostas e o uso da Reserva são revistos a cada decisão.
function horizon(v,line,lib){
 const k=v.k+1,z=line.result,p=v.player
 const keep=p.hand.filter(id=>!line.spent.includes(id))
 if(keep.length<2)return 0
 const flags=goals[v.k].filter(j=>z.score[j]>=3).map(j=>v.k+axes[j])
 const next={used:p.used.concat(z.cards),population:z.ecology.residents,board:z.next,
  flags:p.flags.concat(flags),stress:Number(z.crowd&&!z.hazards.some(t=>t.type==='carga'&&t.guarded))}
 const moves=options(keep,k,lib)
 let best=0
 for(const first of moves)for(const last of moves){
  if(first.id===last.id)continue
  if(line.left!==undefined){
   const available=refill(line.left),paid=charge(first,lib)
   if(paid>available||charge(last,lib)>refill(available-paid))continue
  }
  const a=prepare(next,[played(first,lib),played(last,lib)],[unknown,unknown],k,lib,profile04,lib.sets[v.area].region,v.growthMode,v.ecologyMode)
  const score=a.base.map((n,j)=>Math.max(0,n+a.extra[j]+a.negative[j]+a.permanent[j]))
  if(a.crowd&&!a.shields.has('carga')){
   const j=goals[k][1];score[j]=Math.max(0,score[j]-1)
  }
  const shift=(p.move&&z.transfer?.source!=='manejo')||
    (p.family&&z.transfer?.source!=='familia'&&a.clan&&!a.crowd)
  if(shift&&score.some((n,j)=>n>(goals[k].includes(j)?3:0))){
   const j=goals[k].find(j=>score[j]===2)
   if(j!==undefined)score[j]++
  }
  best=Math.max(best,utility(score,k))
 }
 return best
}

// Cada linha forma uma dupla com a mão visível. Avalie até cinco das
// melhores continuações na crise seguinte, quando ainda há outra crise.
function plan(g,i,deep=true,lib=book,weight=.15){
 const v=observation(g,i,lib),p=v.player,k=v.k,rows=[]
 const current=v.cues.at(-1),reserve=p.reserve&&!current.gate
 const other=[v.other,unknown],future=goals.slice(k+1).flat()
 const starts=v.open?options(p.hand,k,lib):[v.first]
 for(const first of starts){
  if(v.open&&!canPay(p,first,lib))continue
  const hand=v.open?p.hand.filter(id=>id!==first.id):p.hand
  const phase=v.open?'open':'close'
  for(const last of options(hand,k,lib)){
   const pair=[played(first,lib),played(last,lib)]
   const prep=prepare(p,pair,other,k,lib,profile04,lib.sets[v.area].region,v.growthMode,v.ecologyMode,supports(first,last,lib))
   const spent=v.open?[first.id,last.id]:[last.id]
   const cost=spent.reduce((n,id)=>n+future.reduce((s,j)=>s+lib.dict[id].v[j],0),0)
   for(const use of reserve?[false,true]:[false]){
    const lead=use&&v.open?{...first,reserve:true}:first
    const final=use&&!v.open?{...last,reserve:true}:last
    let balance=p.energy
    if(balance!==undefined){
     if(v.open){
      if(!canPay(p,lead,lib))continue
      balance=refill(balance-charge(lead,lib,p))
     }
     if(charge(final,lib,v.open?null:p)>balance)continue
    }
    // Fechamento hipotético. O segundo evento ainda não existe na abertura.
    const ctx={k,phase,calendar:Array(2*k).fill(null).concat(v.cues.map(c=>c.key)),
     mode:v.mode,growthMode:v.growthMode,round:k*2+1,perRound:v.perRound,players:[{...p,hand,energy:balance,
      pile:{length:Math.max(0,p.pile.length-(v.open?v.perRound:0))}}],first:[lead],_last:[final]}
    const z=resolveSide(ctx,0,prep,{pair:other},true,lib)
    let value=utility(z.score,k)+.36*z.managed-.065*cost
    if(z.options.some(o=>!o.urgent))value+=3.35
    const primary=v.open?lead:final
    if(balance!==undefined&&primary.field===undefined&&targets(g.players[i].discard,primary.id,lib).length)value+=k<2?.65:.15
    if(z.transfer?.source==='manejo'&&k<2)value-=.38
    if(p.network&&primary.field===undefined){
     if(g.round<4&&printedId(primary)===91)value+=g.players[i].discard.length?.6:.2
     if(p.network.passes.some(t=>t.id===primary.id&&t.discount))value+=.32
    }
    if(use)value-=k===2?.01:.29
    if(k<2)value+=.36*Number(!!z.cycle.draw)+.09*Number(!!z.cycle.renew.length)+.10*z.next.length
    const left=balance===undefined?undefined:balance-charge(final,lib,v.open?null:p)-(z.options.length?1:0)
    if(k<2&&left===0)value-=.12
    rows.push({action:v.open?lead:final,result:z,spent,value,left})
   }
  }
 }
 rows.sort((a,b)=>b.value-a.value)
 if(!deep||k===2)return rows[0].action
 const shortlist=rows.slice(0,5)
 for(const line of shortlist)line.value+=weight*horizon(v,line,lib)
 return shortlist.sort((a,b)=>b.value-a.value)[0].action
}

// tactics
// A escolha de reforços usa a mão própria, os fatos públicos e o custo.
const blank={id:0,v:[0,0,0,0],kind:'campo',ops:[]}
function reinforce(g,i,m,style,lib=book){
 const p=g.players[i]
 if(p.energy===undefined||m.field!==undefined||charge(m,lib,p)>=p.energy||p.hand.length<2)return m
 const first=g.phase==='open',needs=goals[g.k],cues=revealed(g)
 const opponent=first?blank:played(g.first[1-i],lib)
 const rivals=[opponent,blank],eager=style==='imediato'
 function value(trial){
  const pair=first?[played(trial,lib),blank]:[played(g.first[i],lib),played(trial,lib)]
  const start=first?trial:g.first[i],end=first?null:trial
  const add=supports(start,end,lib)
  const a=prepare(p,pair,rivals,g.k,lib,profile04,lib.sets[g.area].region,g.growthMode,g.ecologyMode,add)
  const material=aidPlan(p,trial,lib).back.length
  const cost=charge(trial,lib,p)
  let score=material*(g.k===2?.35:1.1)-(trial.plus?.length||0)*(eager?.14:.48)
  if(first){
   const live=[pair[0],...add]
   score+=needs.reduce((total,j)=>total+Math.min(3,a.base[j]+a.extra[j]+a.negative[j]+a.permanent[j])*.54,0)
   if(!cues[0].gate&&a.shields.has(cues[0].key)&&!m.reserve)score+=1
   if(g.k<2)score+=live.filter(c=>c.growth).length*.16
   if(a.crowd)score-=1
   if(cost===p.energy&&!eager)score-=.38
  }else{
   const z=resolveSide({...g,_last:{[i]:trial}},i,a,{pair:rivals},trial.manage!==false,lib)
   for(const j of needs)score+=Math.min(3,z.score[j])*.47+(z.score[j]>=3?3:0)
   if(z.options.some(o=>!o.urgent))score+=2.85
   score+=.35*z.managed
   if(z.incident&&g.k<2)score-=.39
   if(z.transfer?.source==='manejo'&&g.k<2)score-=.31
   if(cost===p.energy&&g.k<2&&!eager)score-=.23
  }
  return score
 }
 let best=m,high=value(m)
 for(let n=0;n<2;n++){
  const prev=best
  const rest=p.energy-charge(prev,lib,p)
  if(!rest)break
  for(const id of p.hand){
   if(id===m.id||prev.plus?.some(x=>x.id===id)||actualPrice(p,id,false,lib)>rest)continue
   const c=lib.dict[id]
   const axes=needs.filter(j=>c.v[j])
   if(!axes.length)axes.push(c.v.findIndex(Boolean))
   for(const axis of axes){
    const trial={...prev,plus:[...prev.plus||[],{id,axis}]}
    const u=value(trial)
    if(u>high){high=u;best=trial}
   }
  }
  if(best===prev)break
 }
 return best
}

// agents
// Políticas simuladas veem apenas as próprias cartas, a previsão e as aberturas públicas.
const strategies=['imediato','previsor','controle','cultivo']
const lists=initial
const rosters=area=>area==='cerrado'?dry:lists
// Sem acesso ao evento, à ordem das compras ou às escolhas do outro setor.
// Tenta corrigir falta de Água ou Refúgio na Estiagem. Guarda cartas versáteis.
function openingChoice(hand,lib=book,limit=exchangeLimit){
 const cards=hand.map(id=>lib.dict[id])
 const totals=[0,1].map(j=>cards.reduce((n,c)=>n+c.v[j],0))
 const scarce=totals[0]<=totals[1]?0:1
 const n=Math.min(limit,Math.max(0,2-totals[scarce]))
 if(!n)return {swap:[]}
 const value=c=>5*c.v[scarce]+2*c.v[1-scarce]+Number(!!c.growth)+Number(!!c.shield)+.2*c.base.length
 return {swap:cards.sort((a,b)=>value(a)-value(b)).slice(0,n).map(c=>c.id)}
}
function choose(g,i,style,r,lib=book,limit=exchangeLimit){
 const action=single(g,i,style,r,lib,limit)
 return g.players[i].energy===undefined||!['open','close'].includes(g.phase)?action:reinforce(g,i,action,style,lib)
}
function single(g,i,style,r,lib=book,limit=exchangeLimit){
 if(g.phase==='exchange')return openingChoice(g.players[i].hand,lib,limit)
 const p=g.players[i],k=g.k,G=goals[k],all=lib.dict,phase=g.phase
 if(phase==='nursery'){
  if(!p.hand.length&&g.offers[i].length)return {renew:[]}
  if(!g.offers[i].length)return null
  const future=goals.slice(k).flat()
  const weight=id=>future.reduce((sum,j)=>sum+all[id].v[j],0)
  const id=p.hand.reduce((a,b)=>weight(a)<=weight(b)?a:b)
  return {renew:weight(id)<2?[id]:[]}
 }
 const blind=style==='semLeitura',control=style
 if(blind||style==='primeiro'||style==='leitura'||style==='reserva')style='previsor'
 const useReserve=!blind&&control!=='leitura'&&style!=='imediato'
 if(phase==='repair'){
  const opts=g.pending[i].options
  if(!opts.length)return null
  const [best]=opts.map(o=>[o,(o.urgent?-2:o.specific?5:0)-all[o.id].v.reduce((s,n,j)=>s+n*goals.slice(k+1).filter(q=>q.includes(j)).length,0)*.2+r()*.01]).sort((a,b)=>b[1]-a[1])[0]
  return {id:best.id,axis:best.axis}
 }
 if((style==='planejador'||style==='dupla'||style==='piloto')&&(phase!=='open'||p.hand.length>1))return plan(g,i,style!=='dupla',lib,style==='piloto'?.42:.15)
 const open=phase==='open',lead=open?null:played(g.first[i],lib),other=open?null:played(g.first[1-i],lib)
 const future=goals.slice(k+1).flat()
 const past=p.used.map(id=>all[id]).filter(Boolean),active=p.board.map(x=>all[x.id])
 const board=p.board.slice(0,1).map(x=>'ARCT'.indexOf(all[x.id].growth[x.age]))
 const cues=blind||style==='imediato'?[]:revealed(g)
 const common={k,flags:p.flags,past,earlier:open?past:past.concat(lead),pos:open?0:1}
 let best,high=-Infinity
 const candidates=p.hand.map(id=>({id}))
 // Ação de campo: queime uma carta de valor futuro baixo.
 const cost=c=>future.reduce((s,j)=>s+c.v[j],0)
 const cheap=p.hand.reduce((x,y)=>cost(all[x])<=cost(all[y])?x:y)
 for(const j of G)candidates.push({id:cheap,field:j})
 for(const m of candidates){
  if(!canPay(p,m,lib))continue
  const mayReserve=p.reserve&&canPay(p,{...m,reserve:true},lib)
  const c=played(m,lib),a=open?c:lead,opp=other||{v:[0,0,0,0]}
  const z=skill(c,{...common,first:a,otherFirst:opp,otherLast:{v:[0,0,0,0]}})
  const prior=open?null:skill(lead,{...common,pos:0,earlier:past,first:lead,otherFirst:opp,otherLast:{v:[0,0,0,0]}})
  const score=c.v.map((v,j)=>v+z.add[j]+(open?0:lead.v[j]+prior.add[j])+board.filter(b=>b===j).length)
  let blocked=0,opportunity=0
  const live=open?active.concat(c):active.concat(lead,c)
  for(const [pos,d] of cues.entries()){
   const now=pos===cues.length-1
   if(d.gate){
    if(qualifies(d,now?c:lead)){score[d.axis]++;if(now)opportunity++}
    continue
   }
   if(!now&&g.first[i].reserve)continue
   if(now&&control==='primeiro'&&mayReserve){m.reserve=true;continue}
   if(live.some(card=>card.shield?.includes(d.key))){if(c.shield?.includes(d.key))blocked++;continue}
   if(d.key==='corrupcao'&&!live.some(card=>card.kind==='equipe'))continue
   if(d.key==='caca'&&!p.population.length&&!live.some(card=>card.kind==='fauna'))continue
   const target=d.key==='fogo'&&G.includes(board[0])?board[0]:d.axis
   const later=open&&p.hand.some(x=>x!==m.id&&all[x].shield?.includes(d.key))
   if(now&&useReserve&&mayReserve&&!later&&
     (open?(score[target]>=2&&k===2):score[target]>0&&score[target]<=3)){
    m.reserve=true
   }else score[target]--
  }
  let u=0,free=0
  for(let j=0;j<4;j++){
   const n=Math.max(0,score[j])
   if(G.includes(j)){
    u+=Math.min(n,3)*.64+(n>=3?(open?.36:1.95):0)
    free+=Math.max(n-3,0)
   }else free+=n
  }
  if(!open&&p.move&&free&&G.some(j=>score[j]===2))u+=style==='imediato'?.98:1.84
  if(style!=='imediato'){
   u-=cost(all[m.id])*(style==='previsor'?.135:.08)
   if(c.growth&&k<2)u+=(style==='cultivo'?1.32:.51)
   if(c.symbiosis&&(lead?.kind==='flora'||active.some(f=>f.kind==='flora')))u+=.48
   u+=blocked*(style==='controle'?.52:.12)+opportunity*.05
   if(m.reserve)u-=k===2?.02:.13
   if(p.family&&c.kind==='fauna'&&common.earlier.some(x=>x.family===c.family))u+=.27
   if(c.diet&&p.population.some(x=>c.diet.includes(x.id)))u+=.31
   if(g.area==='cerrado'&&(c.openPatch&&active.some(x=>x.edgePatch)||c.edgePatch&&active.some(x=>x.openPatch)))u+=.40
  }
  if(p.energy!==undefined&&c.aid&&targets(p.discard,c.id,lib).length)u+=k<2?1.25:.35
  if(p.energy!==undefined&&k<2&&charge(m,lib,p)===p.energy)u-=.10
  if(p.network&&m.field===undefined){
   if(g.round<4&&printedId(c)===91)u+=p.discard.length?.92:.23
   if(g.round<4&&printedId(c)===90)u+=.22
   if(printedId(c)===92&&p.hand.some(id=>all[id].aid==="first"))u+=.3
   if(printedId(c)===93&&g.round<5)u+=.17
   if(p.network.passes.some(t=>t.id===m.id&&t.discount))u+=.45
  }
  if(m.field!==undefined)u-=.14
  u+=r()*(style==='imediato'?.78:.34)
  if(u>high){high=u;best=m}
 }
 return best
}
function match(config,styles,seeds,trace=false,lib=book,limits=[]){
 const rng=seeds.map(random)
 let g=start(config,lib)
 const turns=[],log=[]
 while(g.phase!=='end'){
  const moves=[0,1].map(i=>choose(g,i,styles[i],rng[i],lib,limits[i]))
  const x=step(g,moves,lib)
  g=x.state;log.push(x.audit)
  if(trace)turns.push(moves)
 }
 return {version:g.version,config,turns,log,result:outcome(g),players:g.players}
}

// decks
const plans=freeze({
 Rastros:{name:'Rastros',tip:'Abra com o Macaco-prego e feche com o Maracajá na Fragmentação. Ou abra com o Sagui-de-tufos-pretos e feche com o Punaré.'},
 Abrigos:{name:'Abrigos',tip:'Combine Água com Rato-do-mato na Estiagem. Guarde uma abertura com Refúgio para fechar com o Gato-do-mato-grande.'},
 Rede:{name:'Rede de cuidados',tip:'Monte o Hospital até a 4ª rodada. Escolha entre a volta imediata e a alta sem debilidade. O Rádio deixa uma resposta disponível mesmo sem energia.'},
 Economico:{name:'Econômico',tip:'Use a flexibilidade dos custos baixos para cobrir duas metas. Guarde suas equipes para perdas que ainda possam ser revertidas.'},
 Equilibrado:{name:'Equilibrado',tip:'Alterne fauna com formações vegetais para manter opções em cada crise.'},
 Arrancada:{name:'Arrancada',tip:'Busque selos cedo. Reserve energia antes de precisar de uma carta de custo 3.'},
 Posto:{name:'Posto de fauna',tip:'Jogue várias cartas. Guarde o Socorrista para a resposta ou recupere a fauna depois com Resgate e Veterinário.'},
 Pomar:{name:'Pomar de maracujá',tip:'Junte o Maracujá a uma mamangava. Troque uma carta entre crises e mantenha o par ativo até o final.'},
 Bromelias:{name:'Jardim de bromélias',tip:'Combine Billbergia e Rabo-branco. A Ruélia atende aos outros dois beija-flores no fechamento final.'},
 Refugios:{name:'Refúgios da mata',tip:'Use Refúgio antes do Puma. Experimente antecipar o Bugio para escapar da penalidade na Fragmentação.'},
 Veredas:{name:'Margem florida',tip:'Lagoa e Ruélia dão caminhos alternativos para a Teia. Só um ponto de rede vale no último fechamento.'},
 Recuperacao:{name:'Recuperação ambiental',tip:'Plante cedo. Busque a Figueira com Micorrizas e guarde o Banco de sementes para proteger a sucessão.'},
 Biodiversidade:{name:'Biodiversidade',tip:'Estabeleça a Mata ciliar na Estiagem. Reúna duas famílias até o segundo fechamento para comprar uma carta.'},
 Populacoes:{name:'Controle populacional',tip:'Estabeleça a presa antes do predador. Uma Mata ciliar ou um Campo nativo no estágio final pode completar a cadeia.'},
 Clima:{name:'Resiliência climática',tip:'Use as defesas de seca e incêndio na Estiagem. Preserve a Reserva para os riscos que suas cartas não cobrem.'}
})
const decksFor=area=>area==='flores'?flowers.decks:({...rosters(area),...specialists[area==='cerrado'?'cerrado':'pantanal']})
function composition(ids,lib=book){
 const cards=ids.map(id=>lib.dict[id])
 const fauna=cards.filter(c=>c.kind==='fauna')
 const families=new Set(fauna.map(c=>c.family)).size
 const plants=cards.filter(c=>c.stages).length
 const pairs=fauna.reduce((n,c)=>n+(c.diet||c.networkDiet||[]).filter(x=>ids.includes(x)).length,0)
 const shields=cards.filter(c=>c.shield?.some(s=>['fogo','seca','poluicao'].includes(s))).length
 return {families,plants,pairs,shields}
}

function tableLists(area,powered,rehab=false){
 const standard=decksFor(area)
 if(!powered)return standard
 const key=area==='cerrado'?'cerrado':'pantanal'
 if(rehab)return {...rehabLists[key],Posto:station[key],...standard,...EmaeDadosEQ.regionalDecks[area]}
 const {Equilibrado,Arrancada}=rehabLists[key]
 return {Posto:station[key],Equilibrado,Arrancada,...standard}
}
function poolFor(area,powered,rehab=false){
 return powered?book.sets[area].ids.concat(rehab?[87,88,89,90,91,92,93]:[87,88,89]):book.sets[area].ids
}

// strategy
const matches09={63:[91,90,78],87:[90,93],88:[90],89:[90,92],90:[88,89,87,91],91:[90],92:[89,64,65,69],93:[]}
function connections(id,ids,lib=book){
 const c=lib.dict[id],pair=[]
 for(const other of ids){
  if(id===other)continue
  const b=lib.dict[other]
  let effect=''
  for(const [x,y] of [[c,b],[b,c]]){
   if(x.partners?.includes(y.id))effect='antecipa a Figueira'
   if(x.visitors?.includes(y.id))effect='flor e visitante'
   if(x.accelerator&&y.maturity==='tree')effect='antecipa a Figueira'
   if(x.feeds&&x.feeds===y.supply)effect='alimento e consumidor'
   if((x.networkDiet||x.diet)?.includes(y.id))effect='predador e presa'
   if(x.id===93&&y.kind==='fauna'&&price(y.id,lib)>1)effect='fauna na rodada seguinte'
   if(x.id===92&&y.id===89)effect='socorro sem energia'
   if(x.id===90&&[88,89].includes(y.id))effect='retorno sem debilidade'
   if(x.id===90&&[87,91].includes(y.id))effect='desconto prolongado'
   if([87,88,89,91].includes(x.id)&&y.kind==='fauna'&&!effect)effect='recuperação se elegível'
   if(x.family&&x.family===y.family)effect='manejo de família'
  }
  if(effect)pair.push({other,effect})
 }
 return pair.sort((a,b)=>Number(matches09[id]?.includes(b.other)||false)-Number(matches09[id]?.includes(a.other)||false))
}
function planCard(id,ids,lib=book){
 const c=lib.dict[id],v=c.v,score=goals.map(g=>v[g[0]]+v[g[1]])
 const k=score.indexOf(Math.max(...score))
 const partner=connections(id,ids,lib)[0]
 const roles={fauna:'População',equipe:'Apoio',paisagem:'Habitat',flora:'Vegetação',fungo:'Associação',estrutura:'Infraestrutura',equipamento:'Resposta'}
 const caution=({
  63:'O desvio não restitui pontos.',87:'Sem vítima, entrega só a base.',88:'Não cobre caça nem sobrecarga.',89:'Baixar antes impede a resposta.',
  90:'Antecipe o primeiro retorno.',91:'A vaga só abre até a rodada 4.',92:'Guarde também uma resposta legal.',93:'Reserve fauna de custo 2 ou 3 para a próxima rodada.'
 })[id]||(c.rules.some(r=>/ -/.test(r))?'Confira a penalidade na previsão.':price(id,lib)===3?'Guarde 1 de energia na rodada anterior.':c.kind==='fauna'?'Confira a capacidade antes de somar fauna.':c.growth?'Planeje quantos fechamentos ainda restam.':c.shield?'Preserve a defesa até surgir um risco compatível.':'Como reforço fornece apenas um fator.')
 return {role:roles[c.kind],stage:seasons[k],caution,partner}
}
function coverage(ids,lib=book){
 return names.map((name,j)=>({name,n:ids.filter(x=>lib.dict[x].v[j]).length}))
}
// Procura uma abertura da própria lista capaz de ativar o fechamento,
// excluindo efeitos que dependem do adversário ou de selos anteriores.
function sequenceFor(id,ids,lib=book){
 const c=lib.dict[id]
 for(const [i,rule] of c.rules.entries()){
  if(!/^F (?:((?:corte|seca|chuva) )?(?:!?[ARCT]=?[0-3]? |total3 )+\+{1,2}[ARCT]|[?])$/.test(rule))continue
  for(const k of [0,1,2]){
   const eligible=ids.filter(x=>id!==x&&price(id,lib)+price(x,lib)<=5)
   const options=eligible.map(x=>lib.dict[x]).filter(b=>c.ops[i].test({pos:1,k,first:b}))
   for(const first of options){
    const op=c.ops[i].op
    const j=op==='?'?goals[k].find(y=>first.v[y]===2):axes.indexOf(op.at(-1))
    if(j===undefined||!goals[k].includes(j))continue
    return {id:first.id,stage:seasons[k],k,axis:j,bonus:op.startsWith('++')?2:1}
   }
  }
 }
 return null
}
