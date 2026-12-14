'use strict';
window.openPantanal = function openPantanal(host) {
if(window===window.parent||!host)throw Error('Abra pelo WildLens.');
$('direct').hidden=true;
$('table').hidden=false;
const Cartas={
 // A face é montada pelo React do WildLens. A mesa só fornece os dois campos do rodapé.
 paint(){
   host.paint(Array.from(document.querySelectorAll('[data-face]'),node=>{
    const [u,i]=node.dataset.face.split('/').map(Number);
    return {node,card:copy(u,i),back:node.hasAttribute('data-back'),habitat:[...A[i].sites].map(k=>L[k]).join(' / '),ability:A[i].ability};
   }));
 }
};

const {animals:A,names:L,cards:C,preset,labels,options,award,resolve,start,cycle,lightSites,pair}=Campo;
function $(id){return document.getElementById(id)}
const btn=(op,title,cl='',off=false,on=false)=>'<button data-do="'+op+'" class="'+cl+(on?' selected':'')+'" '+(off?'disabled':'')+(on?' aria-pressed="true"':'')+'>'+title+'</button>';
const small=t=>'<small>'+t+'</small>';
const title=t=>'<div class="ey">'+t+'</div>';
const sites=s=>[...s].map(h=>L[h]).join(' · ')||'Sem luz natural';
const when=h=>'Dia '+((h>>1)+1)+' · '+(h%2?'Tarde':'Manhã');
const profiles=['Direto','Planejador','Marcador'];
const config=()=>({mode:1,rotation:0,players:structuredClone(preset.slice(0,2))});
let cfg=config(),draft,setup=0,g,side=0,stage,chosen,pending,history=[],focus=0;
// Vinhetas vetoriais do ensaio. Não representam fotos nem novos registros.
const Art=(()=>{
  const banner=`<svg class="scene" viewBox="0 0 540 186" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#418074"/><stop offset="1" stop-color="#ffd487"/></linearGradient>
  <linearGradient id="fade"><stop stop-color="#103f39"/><stop offset=".62" stop-color="#103f39" stop-opacity="0"/></linearGradient>
  <path id="tree" d="M-2 0l-2-28-12-15 13 11 4-17 2 15 12-9-12 15L2 0M-25-36q-7-8 4-11 0-6 8-6 5-7 11-4 7-7 14 1 13-4 13 5 11 4 3 12l-20 4-11-4-12 4Z"/>
  <path id="reed" d="M0 0Q-1-25-22-43-9-41 0-17L4-56 5-15Q14-41 29-41 11-27 9 0Z"/>
  </defs>
  <path fill="url(#sky)" d="M0 0H540V186H0Z"/><circle cx="359" cy="76" r="44" fill="#ffe5a0"/>
  <path fill="#69927b" d="M0 104Q94 70 171 88T340 98T540 70V150H0"/>
  <g fill="#366e60"><use href="#tree" transform="translate(214 105) scale(.9)"/><use href="#tree" transform="translate(453 118) scale(.68)"/><use href="#tree" transform="translate(141 120) scale(1.6)"/><path d="M0 86L160 91Q278 117 399 107L540 90V186H0Z"/></g>
  <path fill="#92b19a" d="M98 117L464 112Q320 127 509 132L360 162H140Z"/>
  <path fill="none" stroke="#ffdd93" stroke-width="2" d="M314 115h85m-72 5h39m-17 4h37m-57 6h26m14 3h25m-61 7h36"/>
  <path fill="none" stroke="#194a41" stroke-width="2.5" stroke-linecap="round" d="M255 42q9-3 14 6 4-9 14-10m15 24q6-2 9 4 4-7 10-6m-8-35q6-3 10 4 4-8 10-8"/>
  <g fill="#103f39"><use href="#tree" transform="translate(508 133) scale(2.12)"/><use href="#tree" transform="translate(183 149) scale(1.24)"/>
  <path d="M0 122Q139 120 238 159Q355 172 443 134L540 125V186H0Z"/>
  <use href="#reed" transform="translate(263 170) scale(.65)"/><use href="#reed" transform="translate(452 164) scale(1.5)"/><use href="#reed" transform="translate(419 172)"/><use href="#reed" transform="translate(215 164) scale(1.2)"/>
  <path d="M300 159l-2-15q-7-1-8-9l6-8 1-7 8 4q18-8 30-1l8-8 3-7 5 7 8 3 5 10-14 4-5 15-1 11h-6l1-16-26-1-6 19Z"/>
  </g><path fill="url(#fade)" d="M0 0H540V186H0Z"/></svg>`;
  return {banner};
})();
$('land').innerHTML=Art.banner;
const personal=Colecao.bySpecies(host.cards),pool=Colecao.combine(personal);
let inspection,showIntro=true,sent=false,sending=false;
document.addEventListener('error',e=>{
 const img=e.target;
 if(img.tagName!=='IMG'||!img.matches('.artwin img,.fa-img,.cs-photograph img'))return;
 const area=img.closest('.artwin,.cs-photograph,.fullart');
 if(area){img.hidden=true;area.classList.add('semfoto')}
},true);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const choices=u=>u===2?pool:Colecao.loans;
function copy(u,i){
 // O instantâneo da partida continua o mesmo durante a edição de um novo baralho.
 if(u<2)return cfg.players[u].cards?.[i]||Colecao.loans[i][0];
 return Colecao.get(choices(u),i,draft.players[u-2].copies?.[i]);
}
const face=(u,i,back=false)=>'<div class="original" data-face="'+u+'/'+i+'" '+(back?'data-back':'')+'></div>';
const inspect=(u,i,content,cl='link')=>btn('ver:'+u+'/'+i,content,cl);
function thumb(u,i){
 const c=copy(u,i);
 if(!c.image_url)return inspect(u,i,'Ampliar');
 return inspect(u,i,'<img src="'+safe(c.image_url||'')+'" alt="Ampliar '+A[i].name+'" style="object-position:'+Number(c.focal_x??50)+'% '+Number(c.focal_y??50)+'%">','portrait');
}
function zoom(u,i,back=false){
 const c=copy(u,i),a=A[i];
 inspection={u,i,back};
 modal(a.name,'<div class="inspection"><div>'+face(u,i,back)+btn('virar',back?'Ver frente':'Ver verso','wide')+'</div><div>'+
 title(c.card_id?'Minha coleção':'Empréstimo de treino')+'<p><i>'+safe(c.scientific_name)+'</i></p>'+
 '<p>'+safe(Colecao.label(c))+'</p>'+small(c.photographer?'© '+safe(c.photographer):'Crédito indisponível')+
 '<hr>'+title('Habitat')+'<p>'+sites(a.sites)+'</p><h3>'+a.ability+'</h3><p>'+a.when+'</p>'+
 '<p>Use 1 carga para recuperar uma luz ausente (+1). Há uma ativação por equipe, mesmo se a condição falhar.</p>'+
 small('A foto, o float, a raridade e o acabamento não alteram os pontos.')+'</div></div>');
}
function rosterCard(v,i){
 const u=setup+1,c=copy(u,i),all=choices(u)[i],selected=v.deck.includes(i);
 const opts=all.map((other,j)=>'<option value="'+j+'" '+(c===other?'selected':'')+'>'+safe(Colecao.label(other))+'</option>').join('');
 return '<div class="specimen '+(selected?'in':'')+'">'+
 inspect(u,i,face(u,i),'openface')+
 (all.length>1?'<select data-copy="'+i+'" aria-label="Exemplar de '+A[i].name+'">'+opts+'</select>':
 small(c.card_id?'Minha coleção':'Empréstimo'))+
 '<div class="controls">'+btn('deck:'+i,selected?'✓ Retirar':'Incluir','',!selected&&v.deck.length===5,selected)+inspect(u,i,'Ampliar')+'</div></div>';
}
function owned(){return personal.filter(row=>row.length).length}
function inventory(v){
 const count=v.deck.filter(i=>copy(2,i).card_id).length;
 return '<div class="stock"><div>'+title('Minha coleção')+(owned()?
 '<b>'+personal.flat().length+' exemplares · '+owned()+' de 11 espécies</b>'+small('No baralho · '+count+' da coleção e '+(v.deck.length-count)+' de empréstimo. Escolha a cópia sob cada carta.'):
 '<b>Treino com cartas de empréstimo</b>'+small('As fotos oficiais permitem jogar mesmo sem cartas do Pantanal. Sua coleção permanece intacta.'))+
 '</div><div class="buttons">'+(owned()?btn('usar','Priorizar minhas cartas'):'')+'</div></div>';
}
function prioritize(){
 const v=draft.players[0],have=A.map((a,i)=>i).filter(i=>personal[i].length);
 const order=[...new Set([...v.deck.filter(i=>have.includes(i)),...have,...v.deck,...A.keys()])];
 v.deck=order.slice(0,5);
 v.copies=v.copies||{};
 for(const i of have)if(!personal[i].some(c=>c.card_id===v.copies[i]))v.copies[i]=personal[i][0].card_id;
 align(v);
}
$('dialog').addEventListener('close',()=>{
 if(!$('dialog').open){$('body').replaceChildren();inspection=null;Cartas.paint()}
});

function modal(heading,content){
  $('heading').textContent=heading;$('body').innerHTML=content;Cartas.paint();
  $('dialog').showModal();$('dialog').scrollTop=0;
}
function nav(){
  document.querySelectorAll('nav button').forEach(el=>{
    const op=el.dataset.do;
    el.disabled=stage==='pass'&&op!=='guia'||stage==='pick'&&side===1&&(op==='nova'||op==='colecao');
    el.classList.toggle('current',op===(setup?'nova':'mesa'));
  });
}
function mount(mark,top=true){
  nav();$('table').classList.toggle('playing',!setup && stage==='pick');$('app').innerHTML=mark;
  $('intro').innerHTML=showIntro&&!setup&&stage==='pick'&&g.h===0?
    '<section class="primer'+(host.unavailable?' unavailable':'')+'"><div><strong>Faça sua primeira foto</strong>'+small('Escolha uma espécie e uma preparação. Veja os pontos possíveis e toque em Fotografar.')+
    small((host.unavailable?'A coleção não carregou. Para tentar de novo, reabra o Caderno. ':owned()?'Usando exemplares da sua coleção. ':'')+(owned()===11?'Nenhuma carta é gasta.':'Empréstimos completam o baralho sem custo.'))+'</div>'+
    btn('guia','Ver regras','link')+btn('entendi','Entendi')+'</section>':'';Cartas.paint();
  if(top)window.scrollTo(0,0);
}
function timeline(sky,h){
  return '<div class="calendar">'+sky.map((s,i)=>'<div class="'+(i===(h>>1)?'now':i<(h>>1)?'done':'')+'">'+
    title('Dia '+(i+1))+'<b>'+(s.length===4?'Todos':sites(s))+'</b></div>').join('')+'</div>';
}

function battery(p){
  return '<span class="charge" aria-label="'+p.bat+' de 3 cargas">'+[1,2,3].map(i=>'<i class="'+(p.bat>=i?'filled':'')+'"></i>').join('')+'</span> '+p.bat+'/3';
}
function name(u){return cfg.mode===3?'Fotógrafo '+(u+1):u?'Rival · '+profiles[cfg.mode]:'Você'}
function badge(k){return '<span class="chip">'+simbolo(k)+C[k].title+'</span>'}
function scoreBar(){
 return '<div class="scores">'+g.players.map((p,u)=>'<div class="score '+(u===side?'turn':'')+'"><div>'+
  title(name(u))+'<div class="energy">'+battery(p)+' &nbsp; '+p.pairs.length+'/3 séries</div></div><strong>'+p.points+'</strong></div>').join('')+'</div>';
}
function events(){
 const e=g.weather;
 return '<div class="band"><div class="spread"><h2>'+when(g.h)+'</h2><b>'+simbolo('sun')+' '+sites(lightSites(g.sky[g.h>>1],e))+'</b></div>'+
 (e?'<p>'+simbolo(e)+' <b>'+C[e].title+'</b> · '+C[e].text.replace('No próximo período, ','').replace('Jogue de manhã. Na tarde de hoje, ','').replace(/^./,s=>s.toUpperCase())+'</p>':'')+
 g.players.map((p,i)=>p.tripod?'<p>'+name(i)+' · Tripé em '+L[p.tripod]+' nesta tarde.</p>':'').join('')+'</div>';
}
function support(k,op,selected,off,reason){
 const a=C[k];
 return btn(op,'<div class="spread">'+simbolo(k)+'<span class="cost">'+(a.cost?'1 carga':'Grátis')+'</span></div>'+title(a.kind)+
 '<b>'+a.title+'</b>'+small(reason||a.text),'support '+(Campo.terrain(k)?'env':''),off,selected);
}
function animalCard(p,i,op,selected,off){
 const id=p.ids[i],loc=L[p.pos[i]]||'Reserva',c=copy(side,id);
 return '<div class="piece">'+btn(op,'<span class="place">'+(p.am===i?'Descansa':loc)+'</span>'+face(side,id)+'<span class="mini-name">'+A[id].name+'</span>','animalcard',off,selected)+
 '<div class="controls">'+small(c.card_id?'Coleção':'Treino')+inspect(side,id,'Ampliar')+'</div></div>';
}
function teamInfo(u){
 const p=g.players[u];
 return '<h3>'+name(u)+'</h3>'+p.ids.map((k,i)=>'<div class="line">'+thumb(u,k)+'<div><b>'+A[k].name+' · '+(L[p.pos[i]]||'Reserva')+'</b>'+small('<i>'+A[k].sci+'</i>')+small(A[k].ability+' · '+A[k].when)+'</div></div>').join('')+
 '<p>Habilidade '+(p.used?'usada':'livre')+' · Permanência '+(p.stay?'usada':'livre')+'</p>'+
 [[0,1],[0,2],[1,2]].map(([a,b])=>small(A[p.ids[a]].name+' + '+A[p.ids[b]].name+' · '+(p.pairs.includes(pair(a,b))?'Concluída':'Disponível'))).join('')+
 '<hr>'+p.kit.map(k=>'<p><b>'+C[k].title+(p.discard.includes(k)?' · Usada':'')+'</b>'+small(C[k].text)+'</p>').join('');
}
function opponent(p){
 return '<aside class="paper rival"><div class="compact-rival"><div>'+title(name(1-side))+
   '<span>'+p.pos.map((h,i)=>h&&i!==p.am?L[h]:'').filter(Boolean).join(' · ')+'</span></div>'+btn('times','Ver equipes','link')+'</div><div class="spread">'+title('Postos · '+name(1-side))+btn('times','Equipes','link')+'</div>'+
 p.ids.map((id,i)=>'<div class="line">'+thumb(1-side,id)+'<div><b>'+A[id].name+'</b>'+small((L[p.pos[i]]||'Reserva')+(p.am===i?' · Descansa':''))+'</div></div>').join('')+
 '<div class="chips">'+p.kit.filter(k=>!p.discard.includes(k)).map(badge).join('')+'</div></aside>';
}
function desc(m,p){
 const a=A[p.ids[m.i]];
 if(C[m.t])return C[m.t].text;
 return ({foto:'Guarde a bateria. Os postos continuam como estão.',
 mover:'Mude o posto para '+L[m.h]+' e fotografe aqui. A posição permanece.',
 trocar:'Entre em '+L[m.h]+'. '+(m.off>=0?A[p.ids[m.off]].name:'')+' vai para a reserva.',
 detalhe:'Ganhe +2 se o rival escolher outro local. Se coincidir, a foto básica continua valendo.',
 contexto:'Ganhe +1 se os dois escolherem o mesmo local.',
 poder:a.when+' Recupera uma luz ausente. O uso da equipe é gasto mesmo se a condição falhar.'})[m.t];
}
function optionName(m,p){
 if(m.t==='trocar')return 'Entrar · '+L[m.h];
 if(m.t==='mover')return 'Mover · '+L[m.h];
 if(m.t==='poder')return A[p.ids[m.i]].ability;
 return labels[m.t];
}
function none(k,p){
 if(p.discard.includes(k))return 'Usada nesta partida.';
 if(!p.pos[focus])return 'A troca já ocupa a preparação. Selecione uma espécie no posto.';
 if(g.h===9&&k!=='lente')return 'Não há outro período.';
 if(C[k].cost>p.bat)return 'Sem carga. Você ainda pode registrar.';
 if(k==='bateria')return 'Disponível quando a câmera chegar a zero.';
 if(k==='poeira'||k==='tripe')return 'Disponível pela manhã.';
 if(k==='lente')return 'Não há luz a recuperar com a lente neste posto.';
 return 'Indisponível agora.';
}
function decision(m,p,r){
 const other=options(g,1-side);
 const range=[false,true].map(same=>{
   const valid=other.some(z=>(z.h===m.h)===same),x=award(g,side,m,same);
   return '<div>'+small(same?'Mesmo local':'Outro local')+'<strong>'+(valid?'+'+x.total:'—')+'</strong>'+small(valid?x.why.map(w=>w[0]).join(' + '):'Fora de alcance')+'</div>';
 }).join('');
 return '<div class="summary"><div class="spread">'+title(labels[m.t])+'<b>'+(m.c?'1 carga':'Grátis')+'</b></div><h3>'+A[p.ids[m.i]].name+' · '+L[m.h]+'</h3>'+
 '<p>'+desc(m,p)+'</p>'+(Campo.terrain(m.t)?small('Se o rival jogar outro ambiente, ambos recuperam as cartas e as cargas.'):'')+
 '<div class="range">'+range+'</div>'+btn('confirmar',simbolo('foto')+(cfg.mode===3?'Fechar escolha':'Fotografar'),'go wide')+'</div>';
}
function render(top=false){
 if(setup)return builder(top);
 if(stage==='pass')return mount('<div class="paper curtain">'+simbolo('foto')+'<h2>Vez de '+name(side)+'</h2><p>Passe o aparelho. As escolhas só aparecem juntas, depois da segunda confirmação.</p>'+btn('pronto','Estou com o aparelho','go')+'</div>');
 if(stage==='result')return reveal();
 const p=g.players[side],r=g.players[1-side],list=options(g,side);
 let m=list.find(z=>z.key===chosen);
 if(!m){m=list.find(x=>x.t==='foto');chosen=m.key}
 focus=m.i;
 const current=list.filter(z=>z.i===focus);
 const supports=p.kit.map(k=>{
  const a=current.find(z=>k===z.t);
  return support(k,a?'play:'+a.key:'',m.t===k,!a,a?'':none(k,p));
 }).join('');
 const normal=current.filter(z=>!C[z.t]).map(z=>btn('play:'+z.key,optionName(z,p)+
  small((z.c?'1 carga':'Grátis')+(z.off>=0?' · Sai '+A[p.ids[z.off]].name:z.t==='detalhe'?' · +2 a sós':z.t==='contexto'?' · +1 juntos':'')),'action',false,z.key===chosen)).join('');
 const active=A[p.ids[focus]];
 mount(scoreBar()+timeline(g.sky,g.h)+events()+
 '<div class="grid"><div class="paper choose">'+
 '<div class="spread"><h3>'+ (cfg.mode===3?name(side):'Sua equipe')+'</h3>'+btn('times','Ver habilidades','link')+'</div>'+
 '<div class="hand">'+p.ids.map((id,i)=>animalCard(p,i,'sel:'+i,i===focus,!list.some(z=>z.i===i))).join('')+'</div>'+
 '<p class="hint"><b>'+active.ability+'</b> · '+active.when+' '+(p.used?'A equipe já usou a habilidade.':p.lit?'Luz do dia já conquistada.':current.some(x=>x.t==='poder')?'Ative por 1 carga para tentar recuperar +1 de luz.':'Habilidade indisponível nesta foto.')+'</p>'+
 '<div class="spread"><h3>Preparação</h3>'+btn('resultado','Ver pontos ↓','link atalho')+'</div><div class="actions">'+normal+'</div>'+
 (g.weather==='poeira'&&p.pos[focus]==='C'?'<p class="hint">Poeira · Detalhe indisponível no Campo até o fim desta tarde.</p>':'')+
 '<div class="spread"><h3>Apoios na mão</h3>'+btn('apoios','Ver cartas','link')+'</div><div class="hand supporthand">'+supports+'</div>'+
 '<p class="hint">Escolha uma preparação ou guarde a carga. Cada apoio pode ser usado uma vez.</p></div>'+
 '<div class="right">'+opponent(r)+decision(m,p,r)+'</div></div>',top);
}
function outcome(rec,u){
 const {move:m,cost,score}=rec.results[u],p=rec.before.players[u];
 const notes=[];
 if(m.t==='bateria')notes.push('Recuperou 1 carga.');
 if(m.t==='tripe')notes.push('Tripé em '+L[m.h]+' para a tarde.');
 if(p.tripod&&p.tripod!==m.h)notes.push('O tripé ficou em '+L[p.tripod]+'.');
 if(m.t==='poder'&&score.light!=='Habilidade')notes.push('Habilidade gasta sem recuperar luz.');
 if(m.t==='lente'&&score.light!=='Teleobjetiva')notes.push('A luz já veio de outra fonte. A lente foi usada.');
 if(p.tripod===m.h&&rec.clash)notes.push('O rival chegou ao posto e bloqueou o bônus do tripé.');
 if(m.t==='detalhe'&&rec.clash)notes.push('Local compartilhado. Detalhe não pontuou.');
 if(m.t==='contexto'&&!rec.clash)notes.push('Locais distintos. Contexto não pontuou.');
 if(m.t==='mover'&&!cost)notes.push('Deslocamento gratuito pela cheia.');
 return '<div class="result">'+title(name(u))+'<div class="line">'+inspect(u,p.ids[m.i],face(u,p.ids[m.i]),'reportface')+'<div><b>'+A[p.ids[m.i]].name+'</b>'+small(L[m.h]+' · '+labels[m.t])+'</div><strong>+'+score.total+'</strong></div>'+
 '<p>'+score.why.map(([n,v])=>n+' +'+v).join(' · ')+'</p>'+small('Custo de bateria · '+cost+' '+notes.join(' '))+'</div>';
}
function notice(rec){
 const e=rec.state.weather;
 if(rec.conflict)return '<div class="notice"><b>Ambientes incompatíveis</b> · As duas cartas e as cargas voltaram. O calendário permanece.</div>';
 if(e)return '<div class="notice">'+simbolo(e)+' <b>'+C[e].title+'</b> · '+C[e].text+' '+(rec.results.every(x=>x.move.t===e)?'O efeito vale uma única vez.':'')+'</div>';
 return '';
}
function reveal(){
 const rec=history.at(-1),over=g.h===10,d=g.players[0].points-g.players[1].points;
 const head=over?(!d?'Empate':cfg.mode===3?name(d>0?0:1)+' venceu':d>0?'Você venceu!':'Vitória do rival'):rec.clash?'Encontro em '+L[rec.results[0].move.h]:'Dois locais, duas fotos';
 mount(scoreBar()+'<div class="paper reveal">'+title(when(g.h-1)+(over?' · Fim da expedição':' · Revelação'))+
 '<h2>'+head+'</h2><div class="two">'+outcome(rec,0)+outcome(rec,1)+'</div>'+notice(rec)+
 '<p class="hint">'+(over?'O placar final é a soma de dez fotografias de cada lado.':g.h%2?'As espécies da manhã descansam até amanhã.':'A bateria já recebeu a recarga da manhã, até o limite de três.')+'</p>'+
 '<div class="buttons">'+(over?btn('again','Revanche','go')+btn('nova','Alterar baralhos')+btn('avaliar','Avaliar treino'):btn('seguir','Continuar · '+when(g.h),'go'))+btn('diario','Ver histórico')+'</div></div>');
}
function plan(){
 side=0;chosen='';stage=cfg.mode===3?'pass':'pick';
 pending=cfg.mode===3?null:escolherFoto(g,cfg.mode);
 render(true);
}
function begin(){
 sent=false;history=[];setup=0;g=start(...cfg.players,cfg.rotation);plan();
}
function lock(){
 if(stage!=='pick'||!options(g,side).some(m=>m.key===chosen))return;
 if(cfg.mode===3&&side===0){pending=chosen;side=1;stage='pass';chosen='';render(true);return}
 const rec=side===1?resolve(g,pending,chosen):resolve(g,chosen,pending);
 history.push({...rec,before:g});
 g=rec.state;side=0;pending=null;stage='result';render(true);
}
function buildPlayer(){return draft.players[setup-1]}
function builder(top=false){
 const v=buildPlayer(),who=draft.mode===3?'Fotógrafo '+setup:setup===1?'Sua equipe':'Computador';
 const mode=[...profiles,'Duas pessoas'].map((x,i)=>btn('mode:'+i,x,'',false,draft.mode===i)).join('');
 const deck=A.map((a,i)=>rosterCard(v,i)).join('');
 const supports=Object.keys(C).map(k=>support(k,'kit:'+k,v.kit.includes(k),false,'')).join('');
 const sky=cycle.slice(draft.rotation).concat(cycle.slice(0,draft.rotation));
 const ready=v.deck.length===5&&v.kit.length===3;
 const pick=(a,sel)=>a.map(([i,s])=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+s+'</option>').join('');
 const team=v.team.map((id,i)=>'<div class="slot"><label>'+(i===2?'Reserva':'Posto '+(i+1))+
 '<select data-member="'+i+'">'+pick(v.deck.map(k=>[k,A[k].name]),id)+'</select></label>'+
 (i===2?small(sites(A[id].sites)):'<label>Local<select data-post="'+i+'">'+pick([...A[id].sites].map(h=>[h,L[h]]),v.posts[i])+'</select></label>')+
 small(A[id].ability+' · '+A[id].when)+'</div>').join('');
 const teams=draft.players.map((p,u)=>btn('edit:'+(u+1),(draft.mode===3?'Fotógrafo '+(u+1):u?'Computador':'Você')+' · '+p.deck.length+'/5','',false,u+1===setup)).join('');
 const valid=draft.players.every(x=>x.deck.length===5&&x.kit.length===3);
 mount('<article class="paper builder"><div class="spread"><h2>Nova partida</h2>'+btn('mesa','Cancelar')+'</div>'+
 '<div class="buttons">'+mode+'</div><p class="hint">'+['Busca pontos imediatos.','Prevê disputas e considera a tarde.','Tenta bloquear o posto mais provável.','Revezem o aparelho. Cada fotógrafo confirma em segredo.'][draft.mode]+'</p>'+
 '<div class="buttons">'+teams+'</div><hr><div class="spread"><h3>'+who+' · Baralho '+v.deck.length+'/5</h3>'+btn('preset','Trocar conjunto')+btn('start','Iniciar expedição','go',!valid)+'</div>'+
 (setup===1?inventory(v):'')+'<p>Escolha cinco espécies diferentes. Retire uma antes de incluir outra. Toque na carta para ler a habilidade.</p><div class="roster">'+deck+'</div>'+
 '<div class="spread"><h3>Apoios · '+v.kit.length+'/3</h3>'+btn('apoios','Ver regras','link')+'</div>'+
 '<p>Escolha dois equipamentos e um ambiente. Toque em um ambiente para substituir o atual. Para trocar equipamento, retire um antes.</p>'+
 '<div class="kit">'+supports+'</div><hr><div class="spread"><h3>Calendário compartilhado</h3>'+btn('girar','Girar calendário')+'</div>'+
 timeline(sky,0)+'<h3>Equipe e postos</h3><p>Escolha três das cinco espécies. Ao selecionar uma já escalada, as duas trocam de vaga.</p>'+
 (v.deck.length===5?'<div class="hand">'+team+'</div>':'<p class="notice">Complete o baralho para posicionar a equipe.</p>')+
 '<div class="buttons">'+btn('start','Confirmar e jogar','go',!valid)+btn('edit:'+(3-setup),'Ver outro lado')+'</div>'+
 (!valid?'<p class="notice">'+(ready?'Confira o outro lado. ':'')+'Cada lado precisa de cinco espécies, dois equipamentos e um ambiente.</p>':'')+'</article>',top);
}
function align(v){
 v.team=v.team.filter(i=>v.deck.includes(i));
 for(const i of v.deck)if(v.team.length<3&&!v.team.includes(i))v.team.push(i);
 v.posts=v.team.slice(0,2).map((id,i)=>A[id].sites.includes(v.posts[i])?v.posts[i]:A[id].sites[0]);
}
function catalogInfo(){
 return '<p>O apoio substitui a preparação. Jogue em um posto já montado. A fotografia continua valendo.</p>'+
 '<p>Ambientes afetam os dois lados por um único período, depois da revelação. Se forem diferentes, as cartas e as cargas voltam. Se forem iguais, ambos gastam e o efeito é único.</p>'+
 Object.entries(C).map(([k,a])=>'<div class="line">'+simbolo(k)+'<div><b>'+a.title+'</b> · '+a.kind+' · '+(a.cost?'1 carga':'Grátis')+small(a.text)+'</div></div>').join('');
}
function guide(){
 modal('Como jogar','<h3>Dez fotos em cinco dias</h3><p>Vence o maior placar. A bateria restante não desempata. A partida já abre contra o planejador. Em Nova partida, monte os dois baralhos ou escolha Duas pessoas.</p>'+
 '<h3>Escolha o posto</h3><p>Leve cinco espécies e escale três. Duas começam posicionadas e uma fica na reserva. A espécie fotografada de manhã descansa à tarde. Os postos persistem. Seu rival fecha a escolha em segredo.</p>'+
 '<h3>Uma preparação por foto</h3><p>Comece com 2 cargas. Cada nova manhã recupera 1 até o limite de 3. Fotografar no posto é grátis. Mover, trocar, usar habilidade ou enquadrar custa 1. Se mover ou trocar, fotografe a espécie que chegou. Os apoios ocupam a mesma preparação.</p>'+
 '<h3>Como pontuar</h3><ul><li>Cada foto vale 1, mesmo sem bateria.</li><li>Uma luz por dia vale +1. Ela vem do local em destaque se o rival estiver em outro lugar. Ipê ou Capinzal podem compartilhar a luz.</li>'+
 '<li>Uma vez na partida, registrar de novo o local da manhã à tarde recupera uma luz ausente. Essa permanência é automática.</li>'+
 '<li>Depois da permanência, uma habilidade declarada pode salvar a luz. Há um uso por equipe, gasto mesmo se a condição falhar. A teleobjetiva pode recuperar a luz inclusive em um posto disputado. Cada equipamento é gratuito e ocupa a preparação. O ambiente custa 1 carga.</li>'+
 '<li>Um par de espécies fotografadas no dia rende +1 na primeira vez, em qualquer ordem. Há três pares possíveis.</li>'+
 '<li>À tarde, Detalhe rende +2 em locais diferentes. Contexto rende +1 no mesmo local. Se errar, a foto básica continua valendo.</li></ul>'+
 '<p>Nas cartas, Campo significa Campo inundável e Mata significa Mata ciliar. Os efeitos dos apoios são regras de jogo. O histórico dura até a próxima partida ou recarga da página.</p>'+catalogInfo());
}
$('app').addEventListener('change',e=>{
 const v=buildPlayer(),d=e.target.dataset;
 if(d.copy!==undefined){
  const i=Number(d.copy),c=choices(setup+1)[i][e.target.value];
  if(!c)return;
  (v.copies??={})[i]=Colecao.id(c);
 }else if(d.member!==undefined){
  const i=Number(d.member),k=Number(e.target.value),j=v.team.indexOf(k);
  if(j!==-1)v.team[j]=v.team[i];
  v.team[i]=k;align(v);
 }else if(d.post!==undefined)v.posts[Number(d.post)]=e.target.value;
 builder();
});
const presets=[0,1];
document.addEventListener('click',e=>{
 const node=e.target.closest('button[data-do]');
 if(!node||node.disabled)return;
 const [op,arg]=node.dataset.do.split(':'),i=Number(arg),v=setup&&buildPlayer();
 switch(op){
 case 'ver':zoom(...arg.split('/').map(Number));break;
 case 'virar':zoom(inspection.u,inspection.i,!inspection.back);break;
 case 'resultado':document.querySelector('.summary').scrollIntoView({block:'center'});break;
 case 'entendi':showIntro=false;$('intro').replaceChildren();break;
 case 'sair':host.close();break;
 case 'avaliar':evaluate();break;
 case 'usar':prioritize();builder();break;
 case 'colecao':if(!setup)draft=structuredClone(cfg);setup=1;builder(true);document.querySelector('.stock').scrollIntoView({block:'start'});break;
 case 'fechar':$('dialog').close();break;
 case 'guia':guide();break;
 case 'times':modal('Equipes e séries','<div class="two">'+[0,1].map(x=>'<div>'+teamInfo(x)+'</div>').join('')+'</div>');break;
 case 'apoios':modal('Cartas de apoio',catalogInfo());break;
 case 'diario':modal('Histórico',history.map(rec=>'<h3>'+when(rec.before.h)+' · '+rec.state.players.map(p=>p.points).join(' × ')+'</h3><div class="two">'+outcome(rec,0)+outcome(rec,1)+'</div>'+notice(rec)).join('<hr>')||'<p>Nenhuma fotografia revelada.</p>');break;
 case 'mesa':setup=0;render(true);break;
 case 'nova':draft=structuredClone(cfg);setup=1;builder(true);break;
 case 'preset':{
  const u=setup-1;
  presets[u]=(presets[u]+1)%preset.length;
  draft.players[u]={...structuredClone(preset[presets[u]]),copies:v.copies};builder();break;
 }
 case 'edit':setup=i;builder(true);break;
 case 'mode':draft.mode=i;builder();break;
 case 'girar':draft.rotation=(draft.rotation+1)%5;builder();break;
 case 'deck':
  if(v.deck.includes(i))v.deck=v.deck.filter(k=>k!==i);
  else if(v.deck.length<5)v.deck.push(i);
  align(v);builder();break;
 case 'kit':
  if(v.kit.includes(arg))v.kit=v.kit.filter(k=>k!==arg);
  else if(Campo.terrain(arg))v.kit=v.kit.filter(k=>!Campo.terrain(k)).concat(arg);
  else if(v.kit.filter(k=>!Campo.terrain(k)).length<2)v.kit.unshift(arg);
  else {modal('Dois equipamentos','<p>Toque primeiro num equipamento já escolhido para abrir uma vaga.</p>');break}
  builder();break;
 case 'start':commitDeck();break;
 case 'again':begin();break;
 case 'sel':chosen=options(g,side).find(z=>z.i===i&&z.t==='foto')?.key||options(g,side).find(z=>z.i===i).key;render();break;
 case 'play':chosen=arg;render();break;
 case 'confirmar':lock();break;
 case 'seguir':if(g.h<10&&stage==='result')plan();break;
 case 'pronto':stage='pick';render(true);break;
 }
 if(!e.detail&&!$('dialog').open)Array.from(document.querySelectorAll('button[data-do]')).find(b=>b.dataset.do===node.dataset.do)?.focus({preventScroll:true});
});
function commitDeck(){
 draft.players.forEach((v,u)=>{
  v.cards=Object.fromEntries(v.deck.map(i=>[i,copy(u+2,i)]));
  v.copies=Object.fromEntries(Object.entries(v.cards).map(([i,c])=>[i,Colecao.id(c)]));
 });
 cfg=structuredClone(draft);
 begin();
}
function leave(){
 if(sending)return;
 if($('dialog').open&&$('review')){
  $('response').textContent='Envie sua avaliação ou toque em Fechar para descartá-la antes de sair.';
  $('review').querySelector('textarea').focus();
  return;
 }
 // A jogada prévia do computador não representa uma decisão do jogador.
 if(!setup && (g.h===10 || (g.h===0 && (cfg.mode!==3 || !pending))) && !$('dialog').open)return host.close();
 modal('Sair do treino?', '<p>A partida local, o histórico e as alterações no baralho de treino serão descartados. Sua coleção e as salas por código ficam intactas.</p>'+
 '<div class="buttons">'+btn('fechar','Continuar no treino','go')+btn('sair','Sair do treino')+'</div>');
}
function evaluate(){
 if(sending)return;
 if($('dialog').open&&$('review'))return $('review').querySelector('textarea').focus();
 if(sent)return modal('Avaliação enviada','<p>Obrigado por testar! Você pode avaliar novamente após iniciar outra partida.</p>');
 if(stage==='pass'||side===1)return modal('Escolhas em andamento','<p>Avalie o treino depois que as duas fotos forem reveladas.</p>');
 modal('Avaliar treino',
  '<form id="review"><p>Como foi jogar o novo Caderno de Campo?</p>'+
  '<fieldset><legend>Nota de 1 a 5</legend>'+[1,2,3,4,5].map(x=>'<label><input type="radio" required name="score" value="'+x+'"><span>'+x+'</span></label>').join('')+'</fieldset>'+
  '<label>Sobre o que quer falar?<select name="topic">'+['Experiência geral','Equilíbrio','Cartas e leitura','Regras','Erro'].map(x=>'<option>'+x+'</option>').join('')+'</select></label>'+
  '<label>Comentário opcional<textarea name="note" rows="3" maxlength="800" placeholder="Algum apoio pareceu forte demais? O que mudaria?"></textarea></label>'+
  (g.h===10?'<label class="consent"><input type="checkbox" name="summary">Incluir adversário, trios, apoios e placar desta partida, sem os números das cartas.</label>':'')+
  small('Sua avaliação será enviada à equipe do WildLens pela sua conta.')+
  '<p role="alert" id="response"></p><button type="submit" class="go">Enviar avaliação</button></form>');
}
$('dialog').addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id!=='review'||sending||sent)return;
 const form=e.target,data=new FormData(form),submit=form.querySelector('[type=submit]');
 const summary=data.has('summary')&&g.h===10?{
  mode:profiles[cfg.mode]||'Duas pessoas',
  sides:g.players.map(p=>({trio:p.ids.map(i=>A[i].name),kit:p.kit,points:p.points}))
 }:null;
 const close=$('dialog').querySelector('button');
 sending=submit.disabled=close.disabled=true;
 $('response').textContent='Enviando…';
 try{
  sent=await host.review({score:Number(data.get('score')),topic:data.get('topic'),note:data.get('note').trim(),summary});
 }catch{sent=false}
 finally{sending=submit.disabled=close.disabled=false}
 if(sent)modal('Avaliação enviada','<p>Obrigado por ajudar a melhorar o Caderno de Campo!</p>');
 else $('response').textContent='Não foi possível enviar. Sua resposta continua aqui para tentar novamente.';
});
$('dialog').addEventListener('cancel',e=>{if(sending)e.preventDefault()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open){e.preventDefault();leave()}
});
draft=structuredClone(cfg);
if(owned())prioritize();
commitDeck();
return {leave,evaluate};
};
