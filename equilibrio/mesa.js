'use strict'
const modern=()=>true
const networkGame=()=>g?.version===currentVersion
function networkState(p){
 const n=p.network
 if(!n)return ''
 const items=[]
 if(n.center)items.push('Centro ativo')
 if(n.radio)items.push('Rádio · '+n.radio+(n.radio===1?' resposta grátis':' respostas grátis'))
 if(n.corridor)items.push('Corredor · '+n.corridor+(n.corridor===1?' desvio':' desvios'))
 if(n.technician)items.push('Técnica · −1 na fauna principal')
 if(n.vacancies)items.push('Hospital · '+n.vacancies+(n.vacancies===1?' vaga':' vagas')+' até R4')
 for(const bed of n.beds)items.push(art[bed.id].name+' · alta após R'+bed.release)
 if(n.journal.some(x=>x.type==='volta'&&x.source===91))items.push('Alta concluída')
 if(n.expired)items.push('Prazo de internação encerrado')
 return items.length?'<div class="services">'+items.map(x=>'<span>'+x+'</span>').join('')+'</div>':''
}
function patientTag(p,id,main=true){
 if(!p.network)return ''
 const base=price(id),cost=actualPrice(p,id,main),token=p.network.passes.find(t=>t.id===id)
 const tags=[]
 if(token)tags.push(weakNow(p,id)?'Debilitado · sem bônus da habilidade nesta rodada':'Recuperado')
 if(cost<base)tags.push('De '+base+' por '+cost+(token&&voucher(p,id)?' até R'+Math.min(6,token.until):' como principal'))
 return tags.length?'<span class="careFlag">'+tags.join(' · ')+'</span>':''
}
function newNotes(before,after){
 if(!after.network)return ''
 return after.network.journal.slice(before.network.journal.length).map(x=>{
  const name=art[x.id].name
  if(x.type==='internacao')return '<p class="note09">Hospital · '+name+' em tratamento. Alta após a rodada '+(x.day+1)+'.</p>'
  if(x.type==='volta'&&x.source===91)return '<p class="note09">Alta · '+name+' voltou à mão sem debilidade.</p>'
  if(x.type==='corredor')return '<p class="note09">Corredor · '+name+' ficou no setor. O dano continua.</p>'
  if(x.type==='radio')return '<p class="note09">Rádio usado · resposta sem custo.</p>'
  if(x.type==='reentrada')return '<p class="note09">Reintrodução · '+name+(x.weak?' sem bônus de habilidade.':' saudável.')+'</p>'
  return ''
 }).join('')
}
function watchCare(p,m){
 if(!p.network)return ''
 const ids=moveIds(m).map(id=>printedId(art[id])),n=p.network,notices=[]
 if(ids.includes(91))notices.push(n.day>=4?'Sem tempo para internar. O Hospital ainda oferece atributos.':'Vaga automática até R4. Após a internação, jogue mais uma rodada para a alta.')
 if(ids.includes(90))notices.push(n.center?'O Centro já está ativo. Outra cópia só fornece os pontos da carta.':'Centro ativo a partir desta jogada, inclusive para retornos simultâneos.')
 if(ids.includes(93))notices.push(n.day===5?'Última rodada. Aproveite apenas os atributos.':'Na próxima rodada use uma fauna como principal por até 1 a menos.')
 if(ids.includes(92))notices.push('Respostas gratuitas disponíveis após a jogada · '+(n.radio+ids.filter(id=>id===92).length)+'. No máximo uma por crise.')
 for(const id of ids){
  if(weakNow(p,id))notices.push(art[id].name+' mantém a base, as penalidades e a presença ecológica. O bônus individual volta se você esperar.')
 }
 if(n.day===5&&aidPlan(p,m).back.length)notices.push('O animal retorna sem tempo para nova jogada.')
 return notices.map(x=>'<p class="note09">'+x+'</p>').join('')
}
function linksUI(id,list){
 // O valor e a condição do bônus já estão impressos na habilidade.
 const v=planCard(id,list),seq=sequenceFor(id,list)
 const suggestion=seq?'Abra com '+art[seq.id].name:v.partner?'Combina com '+art[v.partner.other].name:v.caution
 return '<span class="cardTip"><b>'+(seq?.stage||v.stage)+'</b> · '+suggestion+'</span>'
}
function readDeck(ids){
 if(!modern())return ''
 const nFauna=ids.filter(id=>art[id].kind==='fauna').length,cc=coverage(ids)
 const tips=[]
 if(!nFauna)tips.push('Inclua fauna para completar a Teia e dar alvos às equipes.')
 if(ids.includes(93)&&!ids.some(id=>art[id].kind==='fauna'&&price(id)>1))tips.push('Falta fauna de custo 2 ou 3 para o desconto da Técnica.')
 if(ids.includes(90)&&!ids.some(id=>[87,88,89,91].includes(id)))tips.push('O Centro precisa de alguém que traga animais de volta.')
 if(ids.includes(89)&&ids.includes(92))tips.push('Rádio em jogo e Socorrista na mão permitem responder mesmo com saldo zero.')
 if(ids.includes(91)&&ids.includes(88))tips.push('O Hospital retira o primeiro alvo disponível. Confira o descarte antes de usar Resgate.')
 if(nFauna&&nFauna<6)tips.push('Para aprender, experimente ao menos seis espécies. O modo livre aceita menos.')
 if(ids.filter(id=>price(id)===1).length<2)tips.push('Poucas cartas de custo 1 para formar duplas.')
 const scarce=cc.slice().sort((x,y)=>x.n-y.n)[0]
 if(scarce.n<4)tips.push('Cobertura baixa de '+scarce.name+'. A ação de campo custa 2.')
 return '<div class="deckLab"><strong>Cartas por fator</strong><div class="traits">'+cc.map((z,j)=>pill(j,z.n)).join('')+'</div><p>'+tips.join(' ')+'</p><small>As sugestões de fase usam a base impressa. Os parceiros vêm da lista selecionada e podem entrar em rodadas diferentes.</small></div>'
}
function clinicGuide(){
 const path=[43,91,78,43,68,93]
 const steps=['Abra com o Quati, sozinho. Deixe a Reserva desmarcada.','Jogue só o Hospital veterinário. A poluição afasta o Quati e a vaga será usada.','Use Passagem de fauna com o Gavião-belo como reforço de +1 Conexão. O Quati recebe alta ao final da rodada.','Selecione o Quati. Reintroduza-o sozinho por 1 de energia.','Jogue só Registro de campo para preparar a Teia.','Feche com a Técnica de fauna. Aqui o que interessa são os atributos da carta.']
 const moves=turnLog.slice(1).map(x=>x[0]).filter(x=>x?.id)
 if(turnLog[0][0].swap.length||!moves.every((m,j)=>m.id===path[j]&&m.field===undefined&&!m.reserve&&m.manage!==false&&(j===2?m.plus?.length===1&&m.plus[0].id===20&&m.plus[0].axis===2:!m.plus)))return '<p class="note09">Você escolheu outro caminho. Continue livremente.</p>'
 return '<div class="guide"><b>Hospital · '+(g.round+1)+'/6</b><p>'+steps[g.round]+'</p></div>'
}
function networkScene(){
 return '<svg class="riverScene" viewBox="0 0 340 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<rect width="340" height="112" rx="14" fill="#d3e6cb"/><circle cx="248" cy="43" r="31" fill="#fff0aa"/>'+
 '<path fill="#8ebb9a" d="M0 47Q38 18 96 46T193 47T287 40L340 50V95H0Z"/>'+
 '<path fill="#57957a" d="M0 50Q43 53 51 45Q75 26 90 56Q110 46 122 60Q147 70 190 60L243 56L273 52Q308 30 340 43V77H0Z"/>'+
 '<path fill="#8ecdc5" d="M0 66H340V98H0Z"/><path d="M195 71H287M237 78H309M254 72H320M49 74H93" stroke="#f5f0c4" stroke-width="2" stroke-linecap="round"/>'+
 '<path d="M198 29q7-5 12 1q6-7 13-5M223 17q4-3 8 1q3-4 8-2" fill="none" stroke="#306255" stroke-width="2"/>'+
 '<path fill="#30644c" d="M18 0H34L39 42L61 20L68 23L41 57L48 94H11L26 50Z"/>'+
 '<path fill="#245645" d="M0 14Q0 0 15 0H109Q86 31 53 20Q29 50 0 30Z"/>'+
 '<path fill="#326d55" d="M0 78Q72 70 151 83T275 92T340 75V99Q340 112 326 112H14Q0 112 0 98Z"/>'+
 '<path fill="#164c40" d="M0 98Q88 78 154 90T340 93V99Q340 112 326 112H14Q0 112 0 98Z"/>'+
 '<g transform="translate(4,-2)"><path d="M128 69C107 58 121 9 89 18" stroke="#623e2f" stroke-width="13" stroke-linecap="round" fill="none"/>'+
 '<path d="M128 69C107 58 121 9 89 18" stroke="#d88b4d" stroke-width="12" stroke-dasharray="7 7" fill="none"/>'+
 '<path fill="#4f332c" d="M130 70L128 89H140L137 85L145 72M169 74L174 91H185L180 86L181 71M144 70L152 89H163L158 84L158 70"/>'+
 '<path fill="#b66539" d="M118 69Q120 50 144 51Q165 51 177 59L187 51Q198 49 202 60L221 71L218 75L195 71Q184 81 163 79L147 74Q127 84 118 69Z"/>'+
 '<path fill="#f1d39e" d="M186 63L202 60L222 71L217 75L194 72L177 77Z"/>'+
 '<path fill="#4a362f" d="M184 57Q187 42 195 55Z M186 65L198 58L206 65L195 68Z"/>'+
 '<circle cx="198" cy="63" r="1.7" fill="#fff6c5"/><circle cx="220" cy="72" r="3.4" fill="#352f26"/></g>'+
 '<path fill="#226047" d="M297 105Q278 69 259 67Q292 65 302 88Q301 46 325 30Q323 62 312 81Q328 64 340 66V98Q335 111 310 111Z"/>'+
 '<path fill="#89b955" d="M62 99Q41 78 35 81Q56 77 67 91Q71 71 90 67L77 94L95 87L83 100Z M270 106L248 92L269 97L259 79L278 98L299 83L287 107Z"/></svg>'
}
// Seleção local. O motor só recebe a decisão completa ao confirmar.
let draft=null
const usesPower=modern
const gamePower=()=>networkGame()||g?.version==='0.8'
const costLabel=(id,p=null,main=true)=>'<span class="coin" aria-label="Custo de energia '+actualPrice(p,id,main)+'"><i aria-hidden="true">ϟ</i> '+actualPrice(p,id,main)+'</span>'
function taxonomy(id){
 id=printedId(art[id])
 if(!notes[id])return ''
 const latin=({34:'Spatula platalea',35:'Spatula versicolor'})[id]||art[id].latin||'Ficus spp.'
 return '<details class="ecoNote"><summary>Nota ecológica · <i>'+latin+'</i></summary>'+notes[id]+'</details>'
}
function energyStrip(p){
 const marks=Array.from({length:budget.cap},(_,j)=>'<i class="'+(j<p.energy?'filled':'')+'"></i>').join('')
 return '<div id="energyBar"><div><b>Energia '+p.energy+' de '+budget.cap+'</b><div class="fuel">'+marks+'</div></div><span>'+(g.round===5?'Última rodada':'+2 por rodada · máximo 3')+'</span></div>'
}
function hospital(p){
 if(!p.discard.length)return ''
 return '<div class="hospital"><b>Descarte de fauna · '+p.discard.length+'</b>'+p.discard.map(d=>'<div>'+art[d.id].name+' · '+events[d.cause]+'</div>').join('')+'</div>'
}
function explainResult(r,answer){
 const x=affected(r,answer)
 if(!x)return ''
 return '<p class="notice">'+events[x.cause]+' · '+art[x.id].name+(answer?.urgent?' voltou à mão com o Socorrista.':' foi para o descarte de fauna.')+'</p>'
}
function energyMove(){
 const m={id:choice}
 if(draft.plus.length)m.plus=draft.plus.map(c=>({...c}))
 if(draft.reserve)m.reserve=true
 if(g.phase==='close')m.manage=draft.manage
 if(draft.axis!==undefined)m.choice=draft.axis
 if(draft.target!==undefined)m.target=draft.target
 return m
}
function showPower(){
 const p=g.players[0],card=art[choice],m=energyMove(),cost=charge(m,book,p),free=p.energy-cost
 const close=g.phase==='close',cue=revealed(g).at(-1),prev=close?played(g.first[0]):null
 const extra=moveIds(m),pool=targets(p.discard,choice)
 const returned=aidPlan(p,m).back
 const option=(id,html)=>'<button type="button" class="rem" data-remove="'+id+'">'+html+' ×</button>'
 const chosen=draft.plus.map(t=>option(t.id,art[t.id].name+' · +1 '+names[t.axis])).join('')
 const allies=p.hand.filter(id=>!extra.includes(id)&&actualPrice(p,id,false)<=free).map(id=>{
  const c=art[id]
  return '<div class="partner"><div>'+costLabel(id,p,false)+' <b>'+c.name+'</b>'+patientTag(p,id,false)+'</div><div>'+c.v.map((v,j)=>v?'<button class="a'+j+'" type="button" data-reinforce="'+id+'" data-axis="'+j+'">+1 '+names[j]+'</button>':'').join('')+'</div></div>'
 }).join('')
 let controls=watchCare(p,m)
 if(pool.length>1)controls+='<label>Animal a recuperar<select id="careTarget">'+pool.map(x=>'<option value="'+x.id+'" '+(x.id===(m.target||pool[0].id)?'selected':'')+'>'+art[x.id].name+'</option>').join('')+'</select></label>'
 if(returned.length)controls+='<p class="return">Retorna à mão ao confirmar · '+returned.map(id=>art[id].name).join(' e ')+'</p>'
 else if(['vet','rescue'].includes(card.aid))controls+='<p class="small">Nenhum animal elegível agora. Você ainda pode jogar a base ou guardar a carta.</p>'
 // O ponto de habilidade da Catita é independente do fator de reforço.
 const catita=draft.plus.find(x=>x.id===9)
 if((choice===9||catita)&&prev&&!weakNow(p,9)){
  const eligible=[...new Set([...goals[g.k],0,1,2,3])].filter(j=>prev.v[j]===2)
  const selected=(catita?catita.choice:draft.axis)??eligible[0]
  const options=eligible.map(j=>'<option value="'+j+'" '+(selected===j?'selected':'')+'>'+names[j]+'</option>').join('')
  controls+=options?'<label>Bônus da Catita · +1<select id="pickAxis">'+options+'</select></label>':
   '<p class="small">Sem bônus da Catita. Nenhum fator da principal de abertura tem exatamente 2.</p>'
 }
 if(!cue.gate&&p.reserve)controls+='<label><input id="reserve" type="checkbox" '+(draft.reserve?'checked':free<1?'disabled':'')+'> Reserva · +1 energia para proteger contra '+cue.title+' nesta rodada</label>'
 if(close&&p.move)controls+='<label><input id="use" type="checkbox" '+(draft.manage?'checked':'')+'> Usar manejo se completar uma meta</label>'
 let forecast=''
 if(free>=0){
  const first=close?g.first[0]:m,last=close?m:null
  const pair=[played(first),close?{...card,choice:m.choice}:unknown],other=[close?played(g.first[1]):unknown,unknown]
  const a=prepare(p,pair,other,g.k,book,profile04,book.sets[g.area].region,g.growthMode,g.ecologyMode,supports(first,last))
  const bad=a.triggers.filter(t=>extra.includes(t.id)&&t.add.some(n=>n<0))
  if(bad.length)forecast+=bad.map(t=>'<p class="notice">'+art[t.id].name+' · '+t.add.map((v,j)=>v<0?'−'+(-v)+' de '+names[j]:'').filter(Boolean).join(' e ')+'</p>').join('')
  if(cue.gate)forecast+='<p class="small">'+(qualifies(cue,card)?'A principal ativa +1 de '+names[cue.axis]+'.':'A principal não ativa a oportunidade.')+'</p>'
  if(close){
   const r=resolveSide({...g,_last:[m]},0,a,{pair:other},m.manage,book)
   const activated=a.triggers.filter(t=>extra.includes(t.id)&&t.add.some(v=>v>0))
   for(const t of activated)forecast+='<p class="small">'+art[t.id].ability+' · '+t.add.map((v,j)=>v>0?'+'+v+' '+names[j]:'').filter(Boolean).join(' · ')+'</p>'
   if(extra.includes(39)&&!activated.some(t=>t.id===39)&&!weakNow(p,39))forecast+='<p class="small">Onça sem bônus. Precisa de uma presa ainda no setor ou jogada na abertura.</p>'
   forecast+='<div class="estimate"><small>Estimativa antes da escolha rival</small><div>'+goals[g.k].map(j=>pill(j,r.score[j]+' / 3')).join('')+'</div><small>Demanda '+a.ecology.demand+' de '+a.ecology.capacity+(a.crowd?' · Sobrecarga':'')+'</small>'+
    (r.gap?'<p>Teia incompleta · −1 sem fauna no fechamento final.</p>':'')+networkInfo(a.ecology,g.k)+
    (r.diverted?'<p>Corredor ativo · '+art[r.diverted.id].name+' pode ficar no setor.</p>':'')+
    (r.incident?'<p>Em risco · '+art[r.incident.id].name+' por '+events[r.incident.cause].toLowerCase()+'. '+(free||!replyPrice(p,a.pair)?'':'Sem energia para responder.')+'</p>':'')+
    (r.options.some(x=>x.urgent)?'<p>Socorrista disponível na resposta.</p>':'')+'</div>'
  }
  if(extra.some(id=>printedId(art[id])===86)&&g.k===0)forecast+='<p class="notice">A Ruélia sai antes da Teia final. Considere plantar a partir da Fragmentação.</p>'
  if(extra.some(n=>art[n].visitors||[82,83,4,5,44].includes(n)))forecast+='<p class="small">'+(a.ecology.links.some(l=>art[l.source].pollination&&!p.matured.includes(l.source))&&g.k<2?'Polinização · troca após o fechamento.':'A visita só pontua na última crise, com a planta ativa.')+'</p>'
 }
 const usable=free>=0
 el('special').innerHTML='<div class="box planBox"><div class="row"><b>'+card.name+'</b><b class="spend '+(usable?'':'short')+'">'+cost+' / '+p.energy+' energia</b></div><div class="eq-plan-front">'+printTile(choice,actualPrice(p,choice),eventBonus(choice,cue))+'</div>'+(networkGame()&&usable?'<p class="small" role="status">Saldo após a jogada · '+free+(g.round<5?' &nbsp; Próxima rodada · '+refill(free)+' antes de eventuais respostas':' · Última rodada')+'</p>':'')+patientTag(p,choice)+taxonomy(choice)+
  (chosen?'<div class="selectedPlus">'+chosen+'</div>':'')+
  (usable?'<div class="allies">'+(allies?'<b>Acrescentar reforço</b><p class="small">Escolha um fator por carta. O reforço entra em jogo e ativa suas habilidades.</p>'+allies:'<small>'+(free?'Nenhum outro reforço cabe no saldo.':'Toda a energia está comprometida.')+'</small>')+'</div>'+controls+forecast:'<p class="notice">Energia insuficiente. Escolha outra carta ou use uma ação de campo.</p>')+
  '<div class="actions"><button id="confirm" class="go" '+(usable?'':'disabled')+'>Jogar '+extra.length+(extra.length===1?' carta':' cartas')+'</button><button id="cancelPlan">Desfazer seleção</button></div>'+
  '<div class="fieldActions"><small>Alternativa · descarte apenas a principal por 2 de energia. Sem reforços, resgate ou habilidade.</small><div class="actions">'+goals[g.k].map(j=>'<button data-field="'+j+'" '+(draft.plus.length||2+Number(draft.reserve)>p.energy?'disabled':'')+'>+2 '+names[j]+'</button>').join('')+'</div></div></div>'
 for(const b of el('hand').querySelectorAll('button[data-id]')){
  const id=+b.dataset.id,on=extra.includes(id),main=!on||id===choice
  const stamp=printTile(id,actualPrice(p,id,main),eventBonus(id,cue,main))
  if(b.dataset.use!==(main?'main':'ally')){
   b.querySelector('.eq-print').outerHTML=stamp
   b.dataset.use=main?'main':'ally'
  }
  b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',String(on))
 }
 if(el('reserve'))el('reserve').onchange=()=>{draft.reserve=el('reserve').checked;showPower()}
 if(el('use'))el('use').onchange=()=>{draft.manage=el('use').checked;showPower()}
 if(el('pickAxis'))el('pickAxis').onchange=()=>{if(catita)catita.choice=+el('pickAxis').value;else draft.axis=+el('pickAxis').value;showPower()}
 if(el('careTarget'))el('careTarget').onchange=()=>{draft.target=+el('careTarget').value;showPower()}
}
function powerPress(b){
 if(b.disabled)return
 if(b.id==='cancelPlan'){choice=null;draft=null;render();return}
 if(b.dataset.id){
  choice=+b.dataset.id;draft={plus:[],reserve:false,manage:true}
  showPower();el('special').scrollIntoView({block:'start'});return
 }
 if(!draft)return
 if(b.dataset.reinforce){
  draft.plus.push({id:+b.dataset.reinforce,axis:+b.dataset.axis});showPower();return
 }
 if(b.dataset.remove){draft.plus=draft.plus.filter(t=>t.id!==+b.dataset.remove);showPower();return}
 if(b.id==='confirm'||b.hasAttribute('data-field')){
  const m=energyMove()
  if(b.hasAttribute('data-field')){
   if(draft.plus.length)return
   delete m.target;delete m.choice;m.field=+b.dataset.field
  }
  if(!canPay(g.players[0],m))return
  draft=null
  commit(m)
 }
}
const el=id=>document.getElementById(id)
const art=book.dict
const labels={...Object.fromEntries(Object.entries(plans).map(([key,x])=>[key,x.name])),Varzea:'Várzea',personalizado:'Personalizado',Galeria:'Galeria'}
const kinds={fauna:'Fauna',flora:'Flora',fungo:'Fungos',paisagem:'Paisagem',equipe:'Equipe',estrutura:'Estrutura',equipamento:'Equipamento'}
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2})
const pill=(i,n)=>'<span class="pill a'+i+'">'+names[i]+' '+n+'</span>'
const points=a=>a.map((n,i)=>n?pill(i,n):'').join('')
const tag=x=>'<span class="tag">'+x+'</span>'
// A mesa funciona sem React. O documento inerte serializa apenas nós e texto
// do catálogo local, sem fazer downloads durante a montagem do baralho.
const inert=document.createElement('template').content.ownerDocument
function element(tag,props,...children){
 const svg=['svg','path','circle','image','defs','symbol','use','g','rect'].includes(tag)
 const node=svg?inert.createElementNS('http://www.w3.org/2000/svg',tag):inert.createElement(tag)
 for(const [name,value] of Object.entries(props||{})){
  if(value==null||name==='key')continue
  if(name==='style'){
   for(const [key,v] of Object.entries(value)){
    if(key.startsWith('--'))node.style.setProperty(key,v)
    else node.style[key]=v
   }
   continue
  }
  const attr=name==='className'?'class':name==='referrerPolicy'?'referrerpolicy':name.replace(/^stroke([A-Z])/,(_,letter)=>'stroke-'+letter.toLowerCase())
  node.setAttribute(attr,value)
 }
 for(const child of children.flat(Infinity))if(child!=null&&child!==false)node.append(child)
 return node
}
const engravings=globalThis.EmaeGravuras?.(element)
if(engravings)document.body.append(engravings.definitions())
const prints=new Map()
const ownedDesigns=new Map()
let useOwnedDesigns=false
function printTile(id,cost,signal,editing=false){
 const design=(editing?onlyMine():useOwnedDesigns)?ownedDesigns.get(id):null
 id=printedId(art[id])
 const key=[id,cost,signal,design?.frame,design?.format,design?.original].join('|')
 if(!prints.has(key)){
  const species=EmaeFaunaEQ[id]
  const meta=species?{...species,format:design?.format,src:species.credit?'fauna/'+id+'.webp':null}:{format:design?.format}
  const theme=EmaeFrenteEQ.frameIndex(design?.frame)-1
  const front=EmaeFrenteEQ.print(element,EmaeFrenteEQ.get(id),{board:true,frame:design?.frame,original:design?.original,meta,cost,signal,
   engraving:theme>0&&engravings?.symbol('engrave','art',theme),
   emblem:theme>0&&engravings?.symbol('seal','seal',theme)})
  prints.set(key,front.outerHTML)
 }
 return prints.get(key)
}
function eventBonus(id,event,main=true){
 if(!event)return ''
 if(event.gate)return main&&qualifies(event,art[id])?'+1 '+names[event.axis]:''
 return art[id].shield?.includes(event.key)?'Defesa direta':''
}
function tile(id,on=false,event=null,bought=false,energy=gamePower(),editing=false){
 const state=!editing&&networkGame()?g.players[sideId]:null
 const c=art[id],face=printTile(id,energy?actualPrice(state,id):null,eventBonus(id,event),editing)
 const owned=editing&&mine?.has(id)?'<span class="eq-have">Na coleção'+(stock.has(id)?' × '+stock.get(id):'')+'</span>':''
 const counter=editing&&c.kind!=='fauna'?copyControls(id):''
 const extra=state?patientTag(state,id):editing&&modern()?linksUI(id,deck):''
 return '<div class="eq-slot"><button type="button" data-id="'+id+'" data-use="main" aria-pressed="'+on+'" class="card '+(on?'chosen':'')+'">'+
  face+owned+(bought?'<span class="fit">Nova na mão</span>':'')+extra+'</button>'+counter+
  '<button type="button" class="eq-read" aria-haspopup="dialog" aria-label="Ampliar '+c.name+'">Ampliar</button></div>'
}
// A lupa nunca seleciona, troca ou joga a carta. O custo e o bônus vêm da
// própria frente já renderizada e acompanham o estado atual da partida.
const lens=document.createElement('dialog')
lens.className='eq-lens'
lens.innerHTML='<div></div><button type="button" autofocus>Fechar</button>'
document.body.append(lens)
lens.querySelector('button').onclick=()=>lens.close()
lens.onclose=()=>lens.firstElementChild.replaceChildren()
document.addEventListener('click',event=>{
 const read=event.target.closest('.eq-read')
 if(!read)return
 event.stopPropagation()
 const front=read.parentElement.querySelector('.eq-print').cloneNode(true)
 lens.setAttribute('aria-label',front.querySelector('.eq-title').textContent)
 lens.firstElementChild.replaceChildren(front)
 const card=EmaeFrenteEQ.get(Number(front.dataset.eq))
 if(card?.kind==='fauna'){
  const habitats=globalThis.EmaeAmbientes?.list(element,card.latin)
  if(habitats)lens.firstElementChild.append(element('div',{className:'eq-lens-habitats'},element('b',null,'Ambientes'),habitats))
 }
 lens.showModal()
},true)
document.addEventListener('error',event=>{
 const img=event.target
 if(img.matches?.('.eq-print img'))img.hidden=true
},true)
let available=lists
function resetDecks(){
 available=tableLists(el('area').value,usesPower(),modern())
 const choices=Object.keys(available).map(k=>'<option value="'+k+'">'+(labels[k]||k)+'</option>').join('')
 el('own').innerHTML=choices+'<option value="personalizado">Personalizado</option>'
 el('opp').innerHTML=choices
 el('own').value=Object.keys(available)[0]
 el('opp').value=available.Arrancada?'Arrancada':available.Resgate?'Resgate':'Bromelias'
}
resetDecks()
let deck=available[el('own').value].slice(),g,sideId,ai,style,seed,config,turnLog=[],historyLog=[],choice=null,nextRobot,last=''
const modeTitle={duelo:'Duelo',cooperacao:'Cooperação'}
const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const randomSeed=()=>1+Math.floor(Math.random()*99999998)
function presetFor(own){
 const list=available[el(own?'own':'opp').value]
 return list?list.slice():null
}
function blossomIcon(){
 return '<svg class="treeIcon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#dcebc7"/><path d="M24 41V21 M24 37Q10 37 10 27Q20 27 24 37 M24 35Q26 24 39 24Q38 33 24 35" fill="#3b8559" stroke="#296a51" stroke-width="2"/><g fill="#9b4d60"><ellipse cx="24" cy="17" rx="6" ry="13"/><ellipse cx="24" cy="17" rx="6" ry="13" transform="rotate(60 24 17)"/><ellipse cx="24" cy="17" rx="6" ry="13" transform="rotate(120 24 17)"/></g><circle cx="24" cy="17" r="5" fill="#ffce5b"/></svg>'
}
function flowerMatches(ids){
 if(el('area').value!=='flores')return ''
 const list=flowers.cards.filter(c=>c.visitors&&ids.includes(c.id)).map(c=>{
  const ready=c.visitors.filter(id=>ids.includes(id))
  return '<div><b>'+c.name+'</b> · '+(ready.length?ready.map(n=>art[n].name).join(' ou '):'inclua '+c.visitors.map(n=>art[n].name).join(' ou '))+'</div>'
 })
 return '<div class="bloomPairs">'+(list.join('')||'Inclua uma planta com flores para ver os visitantes compatíveis.')+'</div>'
}
function deckNote(key,ids){
 const info=composition(ids),plan=plans[key]
 return '<div class="deckNote"><b>'+(labels[key]||key)+'</b> · '+(plan?.tip||'Escolha cartas que se complementem nas três crises.')+
 '<div class="traits"><span>'+info.families+' famílias</span><span>'+info.plants+' formações vegetais</span><span>'+info.pairs+' pares de predador e presa</span><span>'+info.shields+' defesas de seca, fogo ou poluição</span></div>'+(usesPower()?'<p class="small">Custo de energia · '+[1,2,3].map(n=>ids.filter(id=>price(id)===n).length+' com custo '+n).join(' · ')+'</p>':'')+flowerMatches(ids)+readDeck(ids)+'</div>'
}
// A coleção é opcional. Os números filtram o construtor local, sem efeitos na conta.
let mine=null
const stock=new Map()
const quantity=id=>deck.filter(x=>x===id).length
const capacity=id=>art[id].kind==='fauna'?1:onlyMine()?(stock.get(id)||1):deckRules.max
function copyControls(id){
 const n=quantity(id),max=capacity(id),name=art[id].name
 const control=(delta,label,sign,disabled)=>'<button type="button" data-change="'+delta+'" data-support="'+id+'" aria-label="'+label+' '+name+'"'+(disabled?' disabled':'')+'>'+sign+'</button>'
 return '<div class="eq-copies" role="group" aria-label="Cópias de '+name+' no baralho">'+
  control(-1,'Retirar uma cópia de','−',!n)+
  '<span aria-live="polite">'+n+(onlyMine()?' / '+max:'')+'</span>'+
  control(1,'Adicionar uma cópia de','+',n>=max||deck.length>=deckRules.max)+'</div>'
}
// Preserve as escolhas na ordem em que foram feitas e descarte apenas o
// excedente ao passar do modo livre para uma coleção menor.
function compatible(ids,legal){
 const used=new Map()
 return ids.filter(id=>{
  if(!legal.includes(id))return false
  const n=used.get(id)||0
  used.set(id,n+1)
  return n<capacity(id)
 })
}
function completeDeck(size,legal){
 const next=compatible(deck,legal).slice(0,size)
 // Dê preferência a títulos diferentes antes de completar com repetidas.
 for(let n=1;n<=deckRules.max&&next.length<size;n++){
  const more=legal.filter(id=>capacity(id)>=n&&next.filter(x=>x===id).length<n)
  if(!more.length)continue
  next.push(...more.slice(0,size-next.length))
 }
 return next
}
const onlyMine=()=>mine!==null&&el('mineOnly').checked
function legalPool(){
 const all=poolFor(el('area').value,usesPower(),modern())
 return onlyMine()?all.filter(id=>mine.has(id)):all
}
function applyCollection(){
 if(onlyMine()){
  const legal=legalPool()
  deck=completeDeck(Math.max(18,deck.length),legal)
  el('own').value='personalizado'
 }
 el('own').disabled=onlyMine()
 el('search').value=''
 pool()
}
el('mineOnly').onchange=applyCollection
if(window.parent!==window)window.addEventListener('message',event=>{
 if(event.source!==window.parent||event.data?.type!=='eq-owned'||mine!==null)return
 const ids=event.data.ids
 el('eqOwned').hidden=false
 if(!Array.isArray(ids)||ids.length>Object.keys(art).length||!ids.every(id=>Number.isInteger(id)&&art[id]&&!art[id].catalogId)){
  el('eqCount').textContent='Não foi possível ler suas cartas. Os baralhos livres continuam disponíveis.'
  el('mineOnly').disabled=true
  if(event.data.plan)openPlan(event.data.plan)
  return
 }
 mine=new Set(ids)
 const copies=event.data.copies
 if(Array.isArray(copies)&&copies.length<=mine.size){
  for(const row of copies){
   if(!Array.isArray(row)||row.length!==2)continue
   const [id,n]=row
   if(mine.has(id)&&art[id].kind!=='fauna'&&Number.isInteger(n)&&n>=2&&n<=deckRules.max)stock.set(id,n)
  }
 }
 const supportPrints=event.data.supportPrints
 if(Array.isArray(supportPrints)&&supportPrints.length<=mine.size){
  for(const row of supportPrints){
   if(!Array.isArray(row)||row.length!==2)continue
   const [id,formats]=row
   if(!mine.has(id)||art[id].kind==='fauna'||!Array.isArray(formats)||formats.length>(stock.get(id)||1))continue
   formats.forEach((code,index)=>{
    const design=EmaeFrenteEQ.design(1,code)
    if(design)ownedDesigns.set(slotId(id,index),design)
   })
  }
 }
 const designs=event.data.designs
 if(Array.isArray(designs)&&designs.length<=mine.size){
  for(const row of designs){
   if(!Array.isArray(row)||row.length!==3)continue
   const [id,frame,format]=row
   const design=EmaeFrenteEQ.design(frame,format)
   if(design&&mine.has(id)&&art[id].kind==='fauna')ownedDesigns.set(id,design)
  }
 }
 if(!event.data.plan||!openPlan(event.data.plan))pool()
})
// Uma seleção explícita do planejador abre a revisão. Nunca inicia a partida.
function openPlan(plan){
 const {cards,area,owned}=plan
 if(!['pantanal','cerrado','laboratorio','flores'].includes(area)||typeof owned!=='boolean'||
    !Array.isArray(cards)||cards.length<deckRules.min||cards.length>deckRules.max||
    !cards.every(id=>Number.isInteger(id)&&poolFor(area,true,true).includes(id)))return false
 if(hasProgress()||el('picker').open||g?.phase!=='exchange'||turnLog.length>0)return false
 const changed=owned&&(!mine||cards.some(id=>!mine.has(id)||cards.filter(x=>x===id).length>(stock.get(id)||1)))
 if(changed){
  deck=[]
  el('own').value='personalizado'
  el('setup').click()
  el('eqCount').textContent='Sua coleção mudou ou não pôde ser consultada. Revise o deck em Decks e desejos.'
  return true
 }
 if(cards.some((id,i)=>art[id].kind==='fauna'&&cards.indexOf(id)!==i))return false
 el('area').value=area
 resetDecks()
 el('mineOnly').checked=owned
 el('own').disabled=owned
 el('own').value='personalizado'
 deck=cards.slice()
 el('setup').click()
 return true
}
function pool(){
 if(mine){
  const titles=poolFor(el('area').value,true,true).filter(id=>mine.has(id))
  const total=titles.reduce((n,id)=>n+(stock.get(id)||1),0)
  el('eqCount').textContent=total+' cartas disponíveis neste cenário, incluindo cópias de apoio. '+(onlyMine()?
   total<deckRules.min?'Faltam '+(deckRules.min-total)+'. Experimente Acervo misto ou desmarque Minha coleção.':
   'Os contadores mostram as cópias no baralho e as que você tem.':
   'Marque para usar apenas suas cartas. No modo livre, experimente qualquer quantidade de apoios.')
 }

 el('deckNote').innerHTML=deckNote(el('own').value,deck)
 const q=normalize(el('search').value)
 el('pool').innerHTML=legalPool().filter(id=>normalize([art[id].name,art[id].ability,EmaeFrenteEQ.get(id).effect,art[id].latin,globalThis.EmaeAmbientes?.names(EmaeFrenteEQ.get(id).latin),notes[id],art[id].family,kinds[art[id].kind]].join(' ')).includes(q)).map(id=>tile(id,deck.includes(id),null,false,usesPower(),true)).join('')||'Nenhuma carta encontrada.'
 el('load').textContent=deck.length+' selecionadas · 16 a 20'+(deck.length<16?' · Faltam '+(16-deck.length):deck.length===20?' · Retire uma para incluir outra':'')
 el('begin').disabled=deck.length<deckRules.min||deck.length>deckRules.max
 el('eventNote').textContent=el('cadence').value==='livre'?'Cada rodada tem 50% de chance de oportunidade ou risco. Podem ocorrer sequências longas.':'Três oportunidades e três riscos, em ordem sorteada. No máximo dois do mesmo sinal seguidos.'
}
el('setup').onclick=()=>{el('advanced').open=false;el('seed').value=randomSeed();el('search').value='';pool();el('picker').showModal();el('picker').scrollTop=0}
el('cancel').onclick=()=>el('picker').close()
el('own').onchange=()=>{if(onlyMine())return;const ready=presetFor(true);if(ready)deck=ready;pool()}
el('cadence').onchange=pool
el('area').onchange=()=>{
 const custom=el('own').value==='personalizado',prev=deck.slice()
 resetDecks()
 if(onlyMine())return applyCollection()
 el('mode').onchange()
 if(custom){
  deck=prev.filter(id=>poolFor(el('area').value,usesPower(),modern()).includes(id))
  el('own').value='personalizado'
  pool()
 }
}
el('mode').onchange=()=>el('own').onchange()
el('pool').onclick=e=>{
 const b=e.target.closest('button[data-id],button[data-change]');if(!b||b.disabled)return
 const id=Number(b.dataset.support||b.dataset.id)
 if(!legalPool().includes(id))return
 const n=quantity(id),change=Number(b.dataset.change)||(n?-1:1)
 if(change===1){
  if(n>=capacity(id))return
  if(deck.length>=deckRules.max){el('load').textContent='Limite de 20 cartas. Retire uma para incluir outra.';return}
  deck.push(id)
 }else if(change===-1&&n)deck.splice(deck.lastIndexOf(id),1)
 else return
 el('own').value='personalizado';pool()
 const card=el('pool').querySelector('button[data-id="'+id+'"]')
 const control=b.dataset.change&&card?.parentElement.querySelector('[data-change="'+change+'"]:enabled')
 if(card)(control||card).focus({preventScroll:true})
}
el('search').oninput=pool
el('clear').onclick=()=>{deck=[];el('own').value='personalizado';pool()}
for(const [button,size] of [['shortDeck',16],['fillDeck',18],['selectAll',20]]){
 el(button).onclick=()=>{
  deck=completeDeck(size,shuffle(legalPool(),random(+el('seed').value+29)))
  el('own').value='personalizado';pool()
 }
}
el('mix').onclick=()=>el('seed').value=randomSeed()
// A primeira mão automática é uma prévia. Uma escolha explícita já é uma partida.
let started=false,protectedGame=false
function hasProgress(){
 return g?.phase!=='end'&&(started||marked.size>0||turnLog.length>0)
}
function warnUnload(event){
 event.preventDefault()
 event.returnValue=true
}
function syncProgress(){
 const active=hasProgress()
 if(active===protectedGame)return
 protectedGame=active
 if(window.parent!==window)window.parent.postMessage(active?'eq-playing':'eq-idle','*')
 else if(active)window.addEventListener('beforeunload',warnUnload)
 else window.removeEventListener('beforeunload',warnUnload)
}
const replaceGame=el('replaceGame')
function replaceWith(label,action){
 if(!hasProgress())return action()
 if(replaceGame.open)return
 el('keepGame').textContent=el('picker').open?'Voltar à preparação':'Continuar jogando'
 el('discardGame').textContent=label
 el('discardGame').onclick=()=>{
  replaceGame.close()
  action()
 }
 replaceGame.showModal()
 if(window.parent!==window)window.parent.postMessage('eq-center','*')
}
el('keepGame').onclick=()=>replaceGame.close()
replaceGame.onclose=()=>{if(!replaceGame.open)el('discardGame').onclick=null}
function prepareBoard(){
 if(!el('seed').validity.valid||!el('seed').value)el('advanced').open=true
 if(compatible(deck,legalPool()).length!==deck.length||el('begin').disabled||!el('seed').value||!el('seed').reportValidity()||deck.length<deckRules.min||deck.length>deckRules.max)return
 replaceWith('Começar nova partida',startSelected)
}
function startSelected(){
 seed=+el('seed').value
 const m=el('mode').value;sideId=0
 const bot=presetFor(false)
 style=el('bot').value
 config={...(modern()?{rehab:true}:{}),...(usesPower()?{energy:true}:{}),perRound:Number(el('perRound').value)||1,cadence:el('cadence').value||'equilibrada',decks:[deck.slice(),bot],seed,area:el('area').value,mode:m}
 useOwnedDesigns=onlyMine()
 guided=false;el('picker').close();beginGame()
}
let marked=new Set(),incoming=[],guided=false
function beginGame(){
 started=!!g
 marked.clear();incoming=[]
 g=start(config);ai=random(seed*41+5)
 turnLog=[];historyLog=[];last='';el('history').open=false
 el('log').textContent='O histórico aparece depois da primeira jogada.'
 fresh()
}
function fresh(){
 choice=null;draft=null
 nextRobot=g.phase==='end'?null:choose(g,1-sideId,style,ai)
 if(g.phase==='nursery'&&!g.offers[sideId].length)return commit(null)
 render();syncProgress();window.scrollTo(0,0)
}
function outcomeText(z){
 if(z.winner==='ambos')return 'Vocês conservaram a bacia'
 if(z.winner==='cenario')return 'A bacia ficou vulnerável'
 if(z.winner===null)return 'Empate'
 return z.winner===sideId?'Você venceu':'O robô venceu'
}
function treeIcon(adult){
 return '<svg class="treeIcon" viewBox="0 0 52 52" aria-hidden="true"><ellipse cx="26" cy="45" rx="21" ry="4" fill="#cadbb6"/>'+
  (adult?'<path d="M10 34A11 11 0 0 1 9 13A14 14 0 0 1 34 9A10 10 0 0 1 44 21Q52 37 27 36Z" fill="#24674f"/><path fill="#51936b" d="M7 19Q9 4 20 6Q32 -2 36 14Q32 29 18 24Z"/><path d="M26 45V22M26 34L16 24M26 30L35 23" stroke="#784825" stroke-width="4" fill="none"/><g fill="#f0c76e"><circle cx="16" cy="17" r="3"/><circle cx="31" cy="13" r="3"/><circle cx="39" cy="27" r="3"/></g>':'<path d="M26 45V29" stroke="#78532c" stroke-width="3"/><path d="M27 35Q10 35 8 19Q26 18 27 35" fill="#478859"/><path d="M25 31Q24 12 43 11Q42 30 25 31" fill="#22654a"/>')+'</svg>'
}
function grassIcon(adult){
 return '<svg class="treeIcon" viewBox="0 0 52 52" aria-hidden="true"><ellipse cx="26" cy="42" rx="21" ry="5" fill="#cadbb6"/><path d="M26 41 Q17 12 4 16 Q16 26 18 41 M26 41 Q35 12 48 16 Q36 26 34 41" fill="#4f9268"/><path d="M26 41 Q18 21 26 6 Q34 21 26 41" fill="#23664b"/>'+(adult?'<path d="M26 42L14 8M26 42L38 8" stroke="#327052" stroke-width="2"/><g fill="#c98d2f"><ellipse cx="13" cy="8" rx="3" ry="6"/><ellipse cx="39" cy="8" rx="3" ry="6"/></g>':'')+'</svg>'
}
function garden(p){
 const plants=p.board.filter(b=>art[b.id].stages)
 if(!plants.length)return ''
 const families=new Set(p.population.map(x=>art[x.id].family)).size
 return '<div class="garden">'+plants.map(b=>{
  const card=art[b.id],tree=card.maturity==='tree'
  const stage=card.stages[b.age]
  const info=!card.maturity?(b.age?'Oferece '+card.supply:g.k===2?'Última crise':'Avança no fechamento'):b.age?(p.harvest?.source===b.id?'Bônus recebido':p.harvest?'Limite já usado':'Sem bônus de diversidade'):
    p.matured.includes(b.id)?'Em recuperação':g.k===2?'Última crise':tree?'Cresce no fechamento':'Famílias distintas · '+families+' de 2'
  return '<div class="plant">'+(card.waterStart?grassIcon(b.age):treeIcon(b.age))+'<div><b>'+card.name+'</b><small>'+stage+' · '+info+'</small></div></div>'
 }).join('')+(plants.some(b=>b.age===1)?'<small class="cover">+1 de capacidade por vegetação madura</small>':'')+'</div>'
}
function receipt(p){
 const h=p.harvest
 if(!h||h.round!==g.round||!['open','nursery'].includes(g.phase))return ''
 return '<div class="fruit" id="harvest" role="status">'+treeIcon(true)+'<div><b>'+art[h.source].name+' · compra extra</b><p>Você recebeu '+art[h.id].name+(p.hand.includes(h.id)?'.':' e devolveu a carta na troca.')+'</p></div></div>'
}
function guide(){
 if(!guided||!['open','close'].includes(g.phase))return ''
 if(guided==='hospital')return clinicGuide()
 return ''
}
function scoreLine(i){
 const p=g.players[i]
 const label=sideId===i?'Você':'Robô'
 const first=p.board[0]
 const growing=first?art[first.id].name+' +1 '+names[axes.indexOf(art[first.id].growth[first.age])] : ''
 const residents=p.population.map(x=>art[x.id].name+' ×'+x.level).join(', ')
 const total=p.population.reduce((n,x)=>n+x.level,0)
 return '<div class="wrap"><small>'+label+'</small><br><b>'+p.flags.length+'/6 selos</b> · '+p.progress+'/18<br>'+(gamePower()?'<small>Energia '+p.energy+' / 3</small>'+hospital(p)+networkState(p)+'<br>':'')+'<small>Eventos bem manejados · '+p.managed+'/6</small><br><small>Manejo '+(p.move?'disponível':'usado')+' · Reserva '+(p.reserve?'disponível':'usada')+' · Família '+(p.family?'disponível':'usada')+'</small>'+
 '<details class="stock"><summary>População · '+total+'</summary><small>'+(residents||'Nenhuma espécie estabelecida')+(p.stress?' · Pressão herdada':'')+'</small></details>'+
 p.board.filter(b=>art[b.id].visitors).map(b=>'<div class="plant">'+blossomIcon()+'<div><b>'+art[b.id].name+'</b><small>'+(p.matured.includes(b.id)?'Troca já oferecida':g.k===2||art[b.id].growth.length===1?'Última floração':'Floração ativa')+'</small></div></div>').join('')+
 garden(p)+(growing?'<small>Próxima contribuição de '+growing+'.'+(p.board.length>1?' Só a primeira carta persistente pontua. As demais mantêm seus outros efeitos.':'')+'</small>':'')+'</div>'
}
const playName=m=>m.field===undefined?art[m.id].name+(m.plus||[]).map(t=>' + '+art[t.id].name+' ('+names[t.axis]+')').join(''):art[m.id].name+' como ação de '+names[m.field]
function chainText(link){
 return art[link.source].name+' ('+link.resource+') → '+(link.prey?art[link.prey].name+' → ':'')+art[link.consumer].name
}
function networkInfo(e,k){
 const text=e.webPoint?'+1 de Teia'+(e.links.length>1?' · limite de um ponto':''):k===2?'Sem cadeia completa':'Só valem pontos os elos ativos no final'
 return (e.links.length||k===2)?'<div class="network"><b>'+text+'</b>'+e.links.map(x=>'<div>'+chainText(x)+'</div>').join('')+'</div>':''
}
function summary(r){
 const issues=r.hazards.map(h=>(events[h.type]||'Habilidade')+' ('+h.origin+')'+(h.reserved?' · reserva usada':!h.applies?' · sem alvo':h.guarded?' · protegido':h.lost?' −'+h.lost+' em '+names[h.axis]:' sem perda')).join(' · ')
 const e=r.ecology
 const story=[...r.accelerated.map(t=>(t.by==='agua'?'Selo de Água':art[t.by].name)+' acelerou '+art[t.id].name),
  ...r.cycle.matured.map(id=>art[id].pollination?'Polinização de '+art[id].name+' · troca oferecida':art[id].name+(printedId(art[id])===58?' estabelecida com '+r.cycle.families+' família(s)':' adulta')),
  r.cycle.draw?'Compra extra pela '+art[r.cycle.draw].name:'',
  r.cycle.short?'Pilha curta, troca disponível no lugar da compra':'',
  r.cycle.blocked?'Corrupção suspendeu a troca do Banco de sementes':'',
  'Eventos bem manejados · '+r.managed+'/2',...r.opportunities.map(o=>environmental[o.type].title+(o.gained?' +1 '+names[o.axis]:' sem bônus')),'Demanda '+e.demand+' de '+e.capacity,
  e.control?art[e.control.predator].name+' regulou '+art[e.control.prey].name.toLowerCase():'',
  e.cover?'Vegetação madura amplia a capacidade em 1':'',e.pulse?'Capacidade extra pelo pulso de cheia':'',e.mosaic?'Mosaico preservado':'',
  e.excess?'Excesso de demanda':'',r.competition?'Disputa de recurso':'',
  r.setback?'Crescimento atrasado de '+art[r.setback].name:''].filter(Boolean).join(' · ')
 const eff=r.triggers.map(t=>art[t.id].name+' · '+t.add.map((v,i)=>v?(v>0?'+':'')+v+' '+names[i]:'').filter(Boolean).join(', ')).join(' · ')
 return '<div>'+points(r.score)+'</div>'+(r.gap?'<small>Teia incompleta · −1 sem fauna</small>':'')+(e.webPoint?networkInfo(e,2):'')+'<p class="flow">'+story+'</p><small>'+(eff||'Sem habilidade de fauna ativada')+(r.growth.length?' · Persistência de '+r.growth.map(x=>art[x.id].name).join(', '):'')+(issues?' · '+issues:'')+(r.aid!==null?' · Apoio do corredor':'')+(r.transfer?' · '+(r.transfer.source==='familia'?'Família':'Manejo')+' de '+names[r.transfer.from]+' para '+names[r.transfer.to]:'')+'</small>'
}
function commit(m){
 const moves=sideId?[nextRobot,m]:[m,nextRobot],prev=g
 const r=step(g,moves);turnLog.push(moves);g=r.state
 if(prev.phase==='nursery'){
  const [mine,other]=r.audit.exchanges
  const human=mine?(mine.received.length?'Você devolveu '+art[mine.returned[0]].name+' e recebeu '+art[mine.received[0]].name+'.':'Você manteve a mão.'):''
  const bot=other?(other.received.length?'O robô trocou uma carta.':'O robô manteve a mão.'):''
  const sources=mine?.sources.map(id=>art[id].name).join(' e ')||'Outro setor'
  incoming=incoming.concat(mine?.received||[]).filter(id=>g.players[0].hand.includes(id))
  historyLog.unshift('<div class="replay"><b>Entre crises · '+sources+'</b><p>'+human+' '+bot+'</p></div>')
  el('log').innerHTML=historyLog.join('');marked.clear()
  fresh();return
 }
 if(prev.phase==='exchange'){
  const mine=r.audit.exchanges[sideId]
  incoming=mine.received
  const labels=ids=>ids.map(id=>art[id].name).join(' e ')
  const count=r.audit.exchanges[1-sideId].returned.length
  const note=incoming.length?'Você devolveu '+labels(mine.returned)+' e recebeu '+labels(incoming)+'.':'Você manteve a mão inicial.'
  const botNote=count?'O robô trocou '+count+(count===1?' carta.':' cartas.'):'O robô manteve a mão.'
  historyLog.push('<div class="replay"><b>Preparação</b><p>'+note+' '+botNote+'</p></div>')
  el('log').innerHTML=historyLog.join('');marked.clear()
  fresh();return
 }
 const h=g.players[sideId].harvest
 incoming=h&&h.round===g.round&&!prev.players[sideId].harvest?[h.id]:[]
 const entry=[sideId,1-sideId].map(i=>{
  const x=moves[i],title=i===sideId?'Você':'Robô'
  const label=prev.phase==='repair'?(x?.axis===-1?'Socorrista · atendimento imediato':x?art[x.id].name+' recupera 1 em '+names[x.axis]:'sem resposta'):playName(x)+(x.reserve?' · usou reserva':'')
  const seals=g.players[i].flags.slice(prev.players[i].flags.length).map(t=>names[axes.indexOf(t[1])])
  const cost=gamePower()?(prev.phase==='repair'?Number(!!x)*replyPrice(prev.players[i]):charge(x,book,prev.players[i])):0
  const back=gamePower()&&prev.phase!=='repair'?aidPlan(prev.players[i],x).back:[]
  const summaryCare=gamePower()?(prev.phase==='repair'?explainResult(prev.pending[i],x?.axis===-1?{urgent:true}:x):r.audit.results&&g.phase!=='repair'?explainResult(r.audit.results[i],null):''):''
  return '<div><b>'+title+'</b> · '+label+(cost?' · '+cost+' energia':'')+(back.length?'<p>De volta à mão · '+back.map(n=>art[n].name).join(' e ')+'</p>':'')+summaryCare+newNotes(prev.players[i],g.players[i])+(r.audit.results?summary(r.audit.results[i]):'')+(seals.length?'<br><b>Selos de '+seals.join(' e ')+'</b>':'')+'</div>'
 }).join('')
 const cue=prev.phase==='repair'?'':revealed(prev).at(-1).title
 const purchase=prev.players[0].bought.map(id=>art[id].name).join(' e ')
 const reward=incoming.length?'<p>Compra extra · '+art[h.source].name+' trouxe '+art[h.id].name+'.</p>':''
 const body=reward+(purchase?'<p>Compra · '+purchase+'</p>':'')+(cue?'<p><b>'+cue+'</b> · evento comum</p>':'')+'<div class="aside">'+entry+'</div>'
 last=prev.phase==='open'?'':body
 historyLog.unshift('<div class="replay"><b>'+g.round+' · '+seasons[prev.k]+' / '+({open:'abertura',close:'fechamento',repair:'resposta'})[prev.phase]+'</b>'+body+'</div>')
 el('log').innerHTML=historyLog.join('');fresh()
}
function eventPanel(){
 const seen=revealed(g),d=seen.at(-1),positive=!!d.gate,first=seen.length===2?seen[0]:null
 const icon=positive?'<path d="M19 33V18C6 20 4 10 4 6c11-1 15 4 15 12m0-2C20 5 27 3 35 3c0 10-6 15-16 13M10 34h19"/>':'<path d="M20 4 37 34H3ZM20 15v8M20 28v1"/>'
 let past=''
 if(first){
  const move=g.first[0]
  const note=first.gate?(qualifies(first,played(move))?' · +1 '+names[first.axis]+' garantido':' · sem bônus'):move.reserve?' · coberto pela reserva':' · '+first.text
  past='<div class="past"><b>Na abertura</b> · '+first.title+note+'</div>'
 }
 return '<article id="eventCard" class="eventBox '+(positive?'spring':'risk')+'" aria-live="polite" data-event="'+d.key+'"><svg viewBox="0 0 40 40" aria-hidden="true">'+icon+'</svg><div><small>'+(positive?'Oportunidade':'Risco')+' · para os dois setores</small><h3>'+d.title+'</h3><p>'+d.text+'</p></div></article>'+past
}
function nurseryPanel(){
 const p=g.players[sideId],src=g.offers[sideId]
 const origin=src.map(id=>art[id].name).join(' e ')
 el('mesa').innerHTML='<section id="nursery" class="box dealBox">'+tag('Entre crises · rumo a '+seasons[g.k])+
  '<h2>'+origin+'</h2>'+receipt(p)+'<p>Você pode trocar uma carta ou manter a mão. A compra normal e a revelação do evento vêm em seguida.</p>'+
  (src.some(id=>art[id].pollination)?'<p class="guide">Polinização · uma troca opcional'+(guided==='pom'?'. Para seguir o guia, marque Restauração de nascente e confirme a troca.':'.')+'</p>':'')+
  (src.some(id=>art[id].maturity)?'<p class="hint">A pilha está reservada para as compras normais. A compra extra virou uma troca.</p>':'')+
  '<div class="bar">'+goals[g.k].map(j=>pill(j,'≥ 3')).join('')+'</div></section>'+
  '<div class="grid startHand" id="hand">'+p.hand.map(id=>tile(id,false,null,incoming.includes(id))).join('')+'</div>'+
  '<div class="box swapBar"><div><b id="swapCount" role="status"></b><small id="swapTip"></small></div>'+
  '<div class="swapButtons"><button id="clearSwap">Limpar</button><button id="lockHand" class="go"></button></div></div>'
 showSelection()
}
function deckTitle(ids){
 const name=Object.entries(tableLists(g.area,gamePower(),networkGame())).find(([,list])=>list.join()===ids.join())?.[0]
 return labels[name]||name||'Personalizado'
}
function missingNote(p){
 const absent=[0,1].filter(j=>p.hand.every(n=>art[n].v[j]===0))
 if(!absent.length||guided)return ''
 return '<div class="shortage"><span>'+(absent.length===1?'Falta ':'Faltam ')+absent.map(j=>names[j]).join(' e ')+' na base da mão. A troca pode ajudar.</span><button type="button" id="suggest">Sugerir troca</button></div>'
}
function exchangePanel(){
 const p=g.players[sideId]
 const intro=guided?
  '<div class="guide"><b>Resgate do Quati</b><p>Escolha <b>Manter a mão</b>. Siga o Quati do resgate até a volta ao setor, com o manejo ativo e sem usar a Reserva.</p></div>':
  '<nav class="tutorials" aria-label="Começar a jogar">'+
  '<button type="button" id="demoHospital">'+networkScene()+'<span>Aprender a jogar<small>Resgate do Quati</small></span></button>'+
  '<button type="button" id="quickPlay">Partida normal</button><button type="button" id="readGuide">Manual de jogo</button></nav>'
 el('mesa').innerHTML=intro+'<section class="box dealBox"><div class="row">'+tag(modeTitle[g.mode]+' · '+book.sets[g.area].name)+'</div>'+
  '<div class="introHand">'+
  '<div><h2 tabindex="-1" id="prepareHand">Prepare sua mão</h2><p>Em seis rodadas, proteja o seu setor e conquiste selos. Marque até duas cartas para trocar ou mantenha as cinco.</p></div></div>'+
  '<p class="small"><b>'+deckTitle(config.decks[0])+'</b> · '+(g.mode==='duelo'?'contra':'com')+' '+deckTitle(config.decks[1])+' · '+({planejador:'Planejador',imediato:'Imediata',previsor:'Previsão',controle:'Prevenção',cultivo:'Cultivo'})[style]+'</p>'+
  '<div class="bar"><b>Primeira crise · Estiagem</b>'+pill(0,'≥ 3')+pill(1,'≥ 3')+'</div>'+
  '<small>As substitutas vêm do topo da pilha. As devolvidas vão para o fundo. A troca não gasta a Reserva.</small>'+
  missingNote(p)+
  (gamePower()?'<p class="powerIntro"><b>3 de energia · até 3 cartas</b><br>Escolha uma principal e adicione reforços. Guarde 1 para responder no fechamento, salvo se houver Rádio em jogo.</p>':'')+
  '<div class="grid startHand" id="hand">'+p.hand.map(id=>tile(id)).join('')+'</div>'+
  '<div class="box swapBar"><div><b id="swapCount" role="status"></b><small id="swapTip"></small></div>'+
  '<div class="swapButtons"><button id="clearSwap">Limpar</button><button id="lockHand" class="go"></button></div></div>'
 showSelection()
}
function showSelection(){
 syncProgress()
 const limit=g.phase==='nursery'?1:exchangeLimit,full=marked.size===limit
 for(const button of el('hand').querySelectorAll('button[data-id]')){
  const active=marked.has(+button.dataset.id)
  button.classList.toggle('chosen',active)
  button.setAttribute('aria-pressed',String(active))
  button.setAttribute('aria-disabled',String(full&&!active))
 }
 el('swapCount').textContent=marked.size+' de '+limit+' para trocar'
 el('swapTip').textContent=full?'Desmarque uma carta para escolher outra.':'Toque em uma carta para marcar ou desmarcar.'
 el('lockHand').textContent=marked.size?'Trocar '+marked.size+(marked.size===1?' carta':' cartas'):'Manter a mão'
 el('clearSwap').disabled=!marked.size
}
function render(){
 if(g.phase==='exchange')return exchangePanel()
 if(g.phase==='nursery')return nurseryPanel()
 const k=g.k,P=g.players[sideId],done=g.phase==='end',extra=g.phase==='repair',close=g.phase==='close'
 const phase=done?'Fim da partida':extra?'Resposta':close?'Fechamento':'Abertura'
 let top='<div class="box hero"><div class="row">'+tag(modeTitle[g.mode]+' · '+book.sets[config.area].name)+'<small>'+(done?'Semente '+seed+' · Fim da partida · '+g.round+' rodadas':'Rodada '+(g.round+(extra?0:1))+' de 6')+'</small></div><h2>'+ (done?outcomeText(outcome(g)):seasons[k]+' · '+phase)+'</h2>'
 if(!done)top+='<div class="bar">'+goals[k].map(j=>pill(j,'≥ 3')).join('')+'</div>'
 if(!done&&gamePower())top+=energyStrip(P)
 if(!done&&!extra)top+=eventPanel()+receipt(P)+guide()
 if(!done&&k===0&&g.phase==='open')top+='<p class="small">'+({pantanal:'Garanta Água nesta crise para ampliar a capacidade na última.',cerrado:'Combine Campo nativo com Arbusto nativo ou Mata ciliar para resistir ao corte.',flores:'Priorize Água e Refúgio. Você pode jogar a planta e o visitante em crises diferentes, desde que a flor continue ativa.',laboratorio:'O acervo misto permite combinações livres de todas as regiões.'})[config.area]+'</p>'
 if(g.mode==='cooperacao')top+='<p class="small">Vocês precisam de pelo menos 5 selos em cada setor.</p>'
 top+='<div class="score">'+scoreLine(sideId)+scoreLine(1-sideId)+'</div>'
 if(close)top+='<div class="small">Na abertura, você jogou <b>'+playName(g.first[sideId])+'</b> '+points(played(g.first[sideId]).v)+' · Robô jogou <b>'+playName(g.first[1-sideId])+'</b> '+points(played(g.first[1-sideId]).v)+'</div>'
 if(last)top+='<details class="tall" '+(done||extra?'open':'')+'><summary>Última resolução</summary>'+last+'</details>'
 top+='</div>'
 if(done)top+='<div class="box"><p>Confira o histórico para rever as escolhas. No duelo, conte selos, depois progresso e por fim os eventos bem manejados.</p><div class="actions"><button id="restart" class="go">Repetir cenário</button><button id="other">Outra partida</button></div><a id="saveLog" download="equilibrio-'+g.version+'-partida.json" href="data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({version:g.version,config,turns:turnLog,result:outcome(g),person:sideId}))+'">Salvar partida para revisão</a></div>'
 else if(extra){
  const opts=g.pending[sideId].options,incident=g.pending[sideId].incident
  top+='<div class="box"><h3>Resposta única</h3>'+(gamePower()?'<p>'+(replyPrice(P)?'Uma resposta custa 1 energia. ':'Rádio disponível · resposta sem custo de energia. ')+(incident?art[incident.id].name+' corre risco de afastamento.':'')+'</p>':'')+'<p>'+(opts.length?(gamePower()?'Escolha a resposta ou guarde suas cartas.':'Descarte uma carta para recuperar uma meta perdida. A resposta encerra esta crise.'):'A outra equipe pode responder. A sua pontuação já está definida.')+'</p><div class="actions">'+opts.map((o,j)=>'<button class="go" data-answer="'+j+'">'+(o.urgent?'Socorrista · devolver '+art[incident.id].name+' à mão':art[o.id].name+' · +1 '+names[o.axis])+(o.specific?'':' · emergência')+'</button>').join('')+'<button data-answer="-1">'+(opts.length?'Guardar cartas':'Continuar')+'</button></div></div>'
 }else{
  top+='<div class="cardsHead row"><h3>Sua mão · '+P.hand.length+' · Pilha '+P.pile.length+'</h3><small>'+(P.bought.length?'Compra da rodada · '+P.bought.map(id=>art[id].name).join(' e ')+(incoming.length?' · Outras entradas · '+incoming.map(id=>art[id].name).join(' e '):''):incoming.length?'Você recebeu · '+incoming.map(id=>art[id].name).join(' e '):'Mão inicial · '+g.opening+' cartas. A partir da próxima rodada, compre '+g.perRound+(g.perRound===1?' carta':' cartas')+'.')+'</small></div><section id="special"></section><div class="grid" id="hand">'+P.hand.map(id=>tile(id,false,revealed(g).at(-1),incoming.includes(id)||P.bought.includes(id))).join('')+'</div>'
 }
 el('mesa').innerHTML=top
}
el('backToBoard').onclick=()=>{
 el('help').open=false
 const back=el('readGuide')||el('setup')
 back.focus({preventScroll:true})
 el('mesa').scrollIntoView({block:'start'})
}
el('mesa').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(g.phase==='exchange'&&b.id==='suggest'){
  marked=new Set(openingChoice(g.players[0].hand).swap)
  showSelection()
  el('swapTip').textContent='Sugestão marcada. Confira as cartas antes de confirmar.'
  return
 }
 if(g.phase==='exchange'&&b.id==='quickPlay'){
  started=true
  syncProgress()
  el('prepareHand').focus({preventScroll:true})
  el('prepareHand').scrollIntoView({block:'start'})
  return
 }
 if(g.phase==='exchange'&&b.id==='readGuide'){
  const help=el('help')
  help.open=true
  help.querySelector('summary').focus()
  help.scrollIntoView({block:'start'})
  return
 }
 if(g.phase==='exchange'&&b.id==='demoHospital'){
  return replaceWith('Iniciar o tutorial',()=>{
   useOwnedDesigns=false
   guided='hospital';seed=40;sideId=0;style='previsor'
   config={decks:[rehabLists.pantanal.Rede.slice(),rehabLists.pantanal.Arrancada.slice()],energy:true,rehab:true,seed,area:'pantanal',mode:'duelo',cadence:'equilibrada',perRound:1}
   beginGame()
  })
 }
 if(['exchange','nursery'].includes(g.phase)){
  const renew=g.phase==='nursery'
  if(b.id==='lockHand')return commit(renew?{renew:[...marked]}:{swap:[...marked]})
  if(b.id==='clearSwap')marked.clear()
  if(b.dataset.id){
   const id=+b.dataset.id
   if(marked.has(id))marked.delete(id)
   else if(marked.size<(renew?1:exchangeLimit))marked.add(id)
  }
  showSelection();return
 }
 if(b.id==='restart')return beginGame()
 if(b.id==='other')return el('setup').click()
 if(b.hasAttribute('data-answer')){
  const a=g.pending[sideId].options[+b.dataset.answer]
  return commit(a?{id:a.id,axis:a.axis}:null)
 }
 if(['open','close'].includes(g.phase))return powerPress(b)
}
el('seed').value=randomSeed()
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.defaultPrevented&&!document.querySelector('dialog[open]')&&window.parent!==window)
  window.parent.postMessage('eq-reduce','*')
})
el('begin').onclick=prepareBoard
prepareBoard()
document.documentElement.dataset.ready='true'
el('setup').disabled=false
if(window.parent!==window)window.parent.postMessage('emae-equilibrio-ready','*')
