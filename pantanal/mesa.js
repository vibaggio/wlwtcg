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

const {animals:A,names:L,cards:C,preset,labels,options,award,resolve,start,cycle,series,gear,hand,route,terrain,valid}=Campo;
function $(id){return document.getElementById(id)}
const btn=(op,title,cl='',off=false,on=null)=>'<button data-do="'+op+'" class="'+cl+(on?' selected':'')+'" '+(off?'disabled':'')+(on===null?'':' aria-pressed="'+!!on+'"')+'>'+title+'</button>';
const small=t=>'<small>'+t+'</small>';
const title=t=>'<div class="ey">'+t+'</div>';
const sites=s=>[...s].map(h=>L[h]).join(' · ')||'Sem luz natural';
const when=h=>'Dia '+((h>>1)+1)+' · '+(h%2?'Tarde':'Manhã');
const profiles=['Direto','Planejador','Marcador'];
const config=()=>({mode:1,allowRisk:true,rotation:Math.floor(Math.random()*5),players:structuredClone(preset.slice(0,2))});
const online=host.duel;
let net,roomMode,invite,requestId;
let cfg=config(),draft,setup=0,g,side=0,stage,chosen,pending,history=[];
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
 title(c.card_id?(online&&u===1?'Carta do rival':'Minha coleção'):'Empréstimo')+'<p><i>'+safe(c.scientific_name)+'</i></p>'+
 '<p>'+safe(Colecao.label(c))+'</p>'+small(c.photographer?'© '+safe(c.photographer):'Crédito indisponível')+
 '<hr>'+title('Habitat')+'<p>'+sites(a.sites)+'</p><h3>'+a.ability+'</h3><p>'+a.when+'</p>'+
 '<p>+1 na estreia se cumprir a condição. Uma habilidade por dia, sem gastar carga. Revisitas não ativam habilidades.</p>'+
 small('A foto, o float, a raridade e o acabamento não alteram os pontos.')+'</div></div>');
}
function rosterCard(v,i){
 const u=setup+1,c=copy(u,i),all=choices(u)[i],selected=v.deck.includes(i);
 const opts=all.map((other,j)=>'<option value="'+j+'" '+(c===other?'selected':'')+'>'+safe(Colecao.label(other))+'</option>').join('');
 return '<div class="specimen '+(selected?'in':'')+'">'+
 inspect(u,i,face(u,i),'openface')+
 (all.length>1?'<select data-copy="'+i+'" aria-label="Exemplar de '+A[i].name+'">'+opts+'</select>':
 small(c.card_id?'Minha coleção':'Empréstimo'))+
 '<div class="controls">'+btn('deck:'+i,selected?'✓ Retirar':'Incluir','',!selected&&v.deck.length===8,selected)+inspect(u,i,'Ampliar')+'</div></div>';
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
 v.deck=order.slice(0,8);
 v.copies=v.copies||{};
 for(const i of have)if(!personal[i].some(c=>c.card_id===v.copies[i]))v.copies[i]=personal[i][0].card_id;

}
$('dialog').addEventListener('close',()=>{
 if(!$('dialog').open){$('body').replaceChildren();inspection=null;Cartas.paint()}
});

function modal(heading,content){
  $('heading').textContent=heading;$('body').innerHTML=content;Cartas.paint();
  if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0;
}
const keyFor=(u,i)=>options(g,u).find(m=>m.i===i&&m.t==='foto')?.key;
const name=u=>online?(u?safe(g.players[1]?.name||'Rival'):'Você'):cfg.mode===3?'Fotógrafo '+(u+1):u?profiles[cfg.mode]:'Você';
const past=()=>g.h===10||stage==='result'?g.h-1:g.h;
const tag=(x,active=false)=>'<span class="tag'+(active?' on':'')+'">'+x+'</span>';
const die=n=>'<span class="dice" role="img" aria-label="Face '+n+'">'+
 [1,2,3,4,5,6,7,8,9].map(k=>'<i class="'+([[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n].includes(k)?'dot':'')+'"></i>').join('')+'</span>';
const charge=n=>'<span class="charge" aria-hidden="true">'+[1,2,3].map(k=>'<i class="'+(k<=n?'filled':'')+'"></i>').join('')+'</span> '+n+'/3';
function calendar(sky,h){
 return '<div class="calendar" aria-label="Luz natural nos cinco dias">'+sky.map((sun,i)=>
 '<div class="'+(i===(h>>1)?'now':i<(h>>1)?'done':'')+'"><b>Dia '+(i+1)+'</b><span>'+(sun.length===4?'Todos':sites(sun))+'</span></div>').join('')+'</div>';
}
function score(u){
 const p=g.players[u];
 return '<div class="score '+(side===u?'turn':'')+'"><div>'+title(name(u))+
 '<div class="energy" aria-label="'+p.bat+' de 3 cargas">'+charge(p.bat)+'</div></div><strong>'+p.points+'<sup> pts</sup></strong></div>';
}
function status(){
 return '<div class="status"><div class="scores">'+score(0)+score(1)+'</div>'+
 '<div class="phase">'+title(g.h===10?'Fim de partida':when(past()))+'<b>'+simbolo('sun')+' '+sites(g.sky[past()>>1])+'</b></div></div>';
}
function header(){
 const privateTurn=cfg.mode===3&&(stage==='pass'||side===1||pending);
 for(const node of document.querySelectorAll('nav button')){
  const op=node.dataset.do;
  node.hidden=online?['mesa','nova','colecao'].includes(op):op==='mesa'&&!setup;
  node.disabled=(!setup&&privateTurn&&['nova','colecao'].includes(op))||(op==='diario'&&!history.length);
  node.classList.toggle('current',!!setup&&op==='nova');
 }
 document.body.className=setup?'editing':'playing';
 $('intro').innerHTML=!online&&showIntro&&!setup&&stage==='pick'&&!g.h&&cfg.mode!==3?
 '<div class="primer'+(host.unavailable?' unavailable':'')+'"><div><b>'+(host.unavailable?'A coleção não carregou. Usando empréstimos. ':'Baralho pronto. ')+
 '</b>Escolha uma espécie e um local. Você também pode '+btn('nova','montar seu baralho','link')+'.</div>'+btn('entendi','Entendi')+'</div>':'';
}
function paint(html,top=false){
 header();$('app').innerHTML=html;Cartas.paint();
 if(top){window.scrollTo(0,0);$('app').focus({preventScroll:true})}
}
function scoreSheet(){
 modal('Caderno da partida',[0,1].map(u=>{
 const p=g.players[u];
 return '<h3>'+name(u)+' · '+p.points+' pts</h3><div class="chips">'+
 series.map((s,j)=>tag((p.series.includes(j)?'✓ ':'')+s,p.series.includes(j))).join('')+'</div>'+
 '<p>'+p.used.length+' espécies · '+p.twice.length+'/4 revisitas · '+p.bat+' cargas</p>'+
 small('Disparo especial '+(!g.allowRisk?'desativado':p.lostRisk?'usado':g.h>=8?'encerrado':'disponível')+
 ' · Apoios usados — '+(p.discard.map(k=>labels[k]).join(', ')||'nenhum'))+
 '<p>'+(p.used.map(i=>A[i].name+(p.twice.includes(i)?' ×2':'')).join(' · ')||'Nenhuma foto ainda.')+'</p>';
 }).join('<hr>')+'<hr>'+calendar(g.sky,past())+seriesHelp());
}
function specimen(u,i,active){
 const c=copy(u,i);
 return '<div class="piece">'+btn('sel:'+i,face(u,i)+'<span class="mini-name">'+A[i].name+'</span>','animalcard',false,i===active)+
 '<div class="controls">'+small(c.card_id?'Coleção':'Empréstimo')+inspect(u,i,'Ampliar')+'</div></div>';
}
function archive(){
 const p=g.players[side],list=p.used.map(i=>{
 const reason=p.twice.includes(i)?'Já voltou':p.am===i?'Usada de manhã':p.twice.length>=4?'Limite de revisitas':'';
 return '<div class="archive-item">'+thumb(side,i)+'<div><b>'+A[i].name+'</b>'+small(sites(A[i].sites))+'</div>'+
 btn('voltar:'+i,reason||'Revisitar',reason?'':'go',!!reason)+'</div>';
 });
 modal('Arquivo · '+p.twice.length+'/4 revisitas','<p>Uma volta por espécie, em outro dia. A revisita conserva a mão, sem compra, habilidade ou nova série à tarde.</p>'+list.join(''));
}
function support(k,op,selected,off=false){
 const c=C[k];
 return btn(op,'<span class="tile-top">'+simbolo(c.icon)+'<b>'+c.title+'</b></span>'+
 small(off&&k==='bateria'?'Disponível com 1 carga.':c.text),'support '+(terrain(k)?'env':''),off,selected);
}
function action(m,p){
 if(!m.cost&&g.h%2===0){
  const keys=gear(p,g.h);
  return '<div class="spread"><h3>Preparação</h3>'+btn('acao:foto','Sem apoio','plain',false,m.t==='foto')+'</div>'+
  (keys.length?'<div class="tiles">'+keys.map(k=>support(k,'acao:'+k,m.t===k,k==='bateria'&&p.bat!==1)).join('')+'</div>':
  small('Nenhum apoio restante. O registro continua disponível.'))+
  small('Um apoio por manhã. O efeito termina depois da tarde.');
 }
 const specialAllowed=g.allowRisk&&!p.lostRisk&&g.h<9;
 const gain=g.h===9?3:2;
 return '<div class="spread"><h3>Técnica'+(g.h===9?' · Foto de capa':'')+'</h3><span class="energy" aria-label="'+p.bat+' de 3 cargas">'+charge(p.bat)+'</span></div><div class="tech">'+
 [['foto',0,'Sem bônus'],['detalhe',2,'+'+gain+' se livre'],['contexto',1,'+'+gain+' em disputa']].map(([k,c,desc])=>
 btn('acao:'+k,simbolo(k)+'<b>'+labels[k]+'</b>'+small(desc)+small(c===0?'Grátis':c===1?'1 carga':'2 cargas'),'technique',p.bat<c,k===m.t)).join('')+'</div>'+
 (specialAllowed?'<div class="risk">'+btn('risco',simbolo('especial')+' Disparo especial <span>'+(m.risk?'Desativar':'Ativar')+'</span>','wide',!m.cost,m.risk)+
 small((!m.cost?'Escolha Detalhe ou Contexto. ':'')+'Uma vez, até a tarde do dia 4. Se acertar, o dado substitui o +2. Se errar, gasta a tentativa sem rolar.')+
 '<div class="odds"><b>1 → +0</b><b>2–4 → +2</b><b>5–6 → +3</b></div></div>':
 small(!g.allowRisk?'Disparo especial desativado.':g.h===9?'Foto de capa com bônus fixo. Sem dado.':'Você já usou o disparo especial.'));
}
function outcomeText(s,m){
 return s.why.map(([k,v])=>k+' '+(m.risk&&s.hit&&m.cost&&k===labels[m.t]&&s.die===null?'(dado)':'+'+v)).join(' · ');
}
function estimate(m){
 return '<div class="range">'+[false,true].map(x=>{
 const s=award(g,side,m,x),roll=m.risk&&s.hit;
 return '<div><b>'+(x?'Em disputa':'Local livre')+'</b><strong>'+(roll?(s.total-2)+' / '+s.total+' / '+(s.total+1):s.total)+' pts</strong>'+small(outcomeText(s,m))+'</div>';
 }).join('')+'</div>';
}
function render(top=false){
 if(online&&stage==='locked')return locked(top);

 if(stage==='pass')return paint('<article class="curtain paper">'+simbolo('foto')+title(when(g.h))+'<h2>Vez de '+name(side)+'</h2><p>Passe o aparelho sem mostrar as cartas. As escolhas serão reveladas juntas.</p>'+btn('pronto','Ver minha mão','go')+'</article>',top);
 if(stage==='result')return reveal(top);
 const p=g.players[side],moves=options(g,side);
 const m=moves.find(v=>v.key===chosen)||moves[0];chosen=m.key;
 const a=A[m.i],fresh=!p.used.includes(m.i),inHand=hand(p);
 const morning=p.site?'<div class="morning"><b>Manhã</b> '+[side,1-side].map(u=>{
  const v=g.players[u];return name(u)+' · '+L[v.site]+(v.active!=='foto'?' + '+labels[v.active]:'');
 }).join(' &nbsp; / &nbsp; ')+'</div>':'';
 const available=p.twice.length<4?Campo.archived(p).length:0;
 const handCards=inHand.map(i=>specimen(side,i,m.i)).join('');
 const info=title(fresh?'Estreia · '+a.ability:'Revisita · sem habilidade')+
 '<div class="spread"><h3>'+a.name+'</h3>'+inspect(side,m.i,'Ampliar')+'</div>'+
 small(!fresh?'Não compra carta nem completa série.':p.skill?'Habilidade do dia já pontuada. A estreia ainda pode completar uma série.':'+1 se cumprir a condição. '+a.when);
 const locations=[...a.sites].map(h=>btn('local:'+h,(g.sky[g.h>>1].includes(h)?simbolo('sun'):'')+L[h],'placepick',false,h===m.h)).join('');
 const routeName=p.site?series[route(p.site,m.h)]:null;
 const choice='<article class="paper summary" tabindex="-1"><div class="spread">'+title('Sua foto · '+when(g.h))+btn('times','Ver placar','link')+'</div>'+
 '<div class="spread mobile-aim"><b>'+a.name+'</b>'+btn('mao','↑ Mão','link')+'</div>'+
 '<div class="locations">'+locations+'</div>'+
 (routeName?small(routeName+(p.series.includes(route(p.site,m.h))?' · já pontuada':fresh?' · +1 pela estreia':' · exige estreia à tarde')):'')+
 action(m,p)+estimate(m)+
 btn('confirmar',simbolo('foto')+(m.risk?'Arriscar disparo':'Fotografar')+' · '+L[m.h],'go wide shoot'+(m.risk?' armed':''))+
 small(m.cost?'Gasta '+m.cost+(m.cost===1?' carga':' cargas')+' mesmo se errar. O registro fica garantido.':
 m.t==='foto'?'Registro gratuito. As duas fotos serão reveladas juntas.':'Usar '+labels[m.t]+' nesta manhã.')+'</article>';
 paint(status()+morning+'<div class="game-grid"><div class="left"><article class="paper">'+
 '<div class="spread"><h2>Sua mão</h2>'+btn('arquivo','Arquivo · '+available,'plain',!p.used.length)+'</div>'+
 '<div class="deck-info">'+Math.max(0,8-p.used.length-inHand.length)+' na pilha · '+p.used.length+'/8 espécies · '+p.twice.length+'/4 revisitas</div>'+
 (inHand.length?'<div class="hand">'+handCards+'</div>':'<p class="notice">Todas as espécies estrearam. Escolha uma revisita no arquivo.</p>')+
 '<div class="selected-note">'+info+'</div>'+
 '<div class="chips">'+btn('preparar','Local e foto ↓','link mobile-aim')+tag(p.lit?'✓ Luz':'Luz',p.lit)+tag(p.skill?'✓ Habilidade':'Habilidade',p.skill)+tag(p.series.length+'/3 séries',p.series.length===3)+'</div></article>'+
 '<div class="forecast"><div class="spread">'+title('Luz nos cinco dias')+btn('times','Séries e registros','link')+'</div>'+calendar(g.sky,g.h)+'</div></div>'+choice+'</div>',top);
}
function outcome(rec,u){
 const {move:m,score:s}=rec.results[u],a=A[m.i];
 const diceReport=m.risk?'<div class="roll">'+(s.die?die(s.die)+'<div><b>'+['','Instante perdido','Foto nítida','Foto nítida','Foto nítida','Foto excepcional','Foto excepcional'][s.die]+' · +'+s.gain+'</b>'+
 small('Face '+s.die+' do dado. Bônus da técnica substituído.')+'</div>':'<b>Sem acerto. Tentativa consumida sem rolar.</b>')+'</div>':'';
 const why=s.why.map(([label,v])=>'<li>'+label+' <b>+'+v+'</b></li>').join('');
 return '<article class="paper result"><div class="spread">'+title(name(u))+'<strong>+'+s.total+' pts</strong></div>'+
 '<div class="line">'+inspect(u,m.i,face(u,m.i),'reportface')+'<div><h3>'+a.name+'</h3><b>'+L[m.h]+' · '+(s.first?'Estreia':'Revisita')+'</b>'+
 small(labels[m.t]+(m.cost?' · −'+m.cost+(m.cost===1?' carga':' cargas'):''))+
 '<ul>'+why+'</ul></div></div>'+diceReport+
 (m.cost&&!s.hit?small(m.t==='detalhe'?'Detalhe exigia um local livre.':'Contexto exigia disputa no local.'):'')+
 (m.t==='bateria'?small('Ganhou uma carga. Sem luz nesta manhã.'):C[m.t]?small(C[m.t].text):'')+'</article>';
}
function reveal(top){
 const rec=history.at(-1),over=g.h===10,[p,q]=g.players,d=p.points-q.points;
 const final=d===0?'Empate':online?(d>0?'Você venceu!':'Vitória de '+name(1)):cfg.mode===3?name(d>0?0:1)+' venceu':d>0?'Você venceu!':'Vitória de '+name(1);
 const phase=over?final:rec.clash?'Disputa · '+L[rec.results[0].move.h]:'Locais livres';
 const next=over&&online?btn('sair','Voltar ao Caderno','go')+btn('avaliar','Avaliar partida'):over?btn('again','Revanche','go')+btn('nova','Alterar baralhos')+btn('avaliar','Avaliar treino'):btn('seguir','Continuar · '+when(g.h),'go');
 const hint=over?[p,q].map((v,u)=>name(u)+' · '+v.used.length+' espécies, '+v.series.length+' séries').join(' &nbsp; / &nbsp; '):
 g.h%2?'Os apoios estão revelados. A espécie da manhã não pode voltar nesta tarde.':
 'Amanheceu. A câmera recebeu uma carga, até o limite de três.'+(g.h<=4?' Cada pessoa comprou um apoio.':'');
 paint(status()+'<div class="spread reveal-head"><h2>'+phase+'</h2>'+btn('times','Séries e registros','link')+'</div>'+
 '<div class="two">'+outcome(rec,0)+outcome(rec,1)+'</div><div class="paper next"><div>'+hint+'</div><div class="buttons">'+next+'</div></div>',top);
}
function plan(){
 if(online){if(stage==='result'){stage='pick';chosen='';render(true)}return}
 side=0;chosen='';stage=cfg.mode===3?'pass':'pick';
 pending=cfg.mode===3?null:escolherFoto(g,cfg.mode);
 render(true);
}
function begin(){
 sent=false;history=[];setup=0;g=start(...cfg.players,cfg.rotation,Math.random,cfg.allowRisk);plan();
}
function lock(){
 if(stage!=='pick'||!options(g,side).some(m=>m.key===chosen))return;
 showIntro=false;
 if(online)return net.request('move',net.room.code,g.h,{key:chosen});
 if(cfg.mode===3&&side===0){
  pending=chosen;side=1;stage='pass';chosen='';render(true);return;
 }
 const rec=side===1?resolve(g,pending,chosen):resolve(g,chosen,pending);
 history.push({...rec,before:g});g=rec.state;side=0;pending=null;stage='result';render(true);
}
const buildPlayer=()=>draft.players[setup-1];
function builder(top=false){
 const v=buildPlayer(),n=v.deck.length,k=v.kit.length;
 const ok=online?valid(v):draft.players.every(valid);
 const errors=draft.players.flatMap((x,i)=>valid(x)?[]:[i===0?'primeiro':'segundo']);
 const tabs=[...profiles,'Duas pessoas'].map((s,i)=>btn('mode:'+i,s,'plain',false,draft.mode===i)).join('');
 const presets=preset.map((p,i)=>btn('preset:'+i,p.name,'plain',false,valid(v)&&p.deck.every(x=>v.deck.includes(x))&&p.kit.every(x=>v.kit.includes(x)))).join('');
 const group=env=>{
  const keys=Object.keys(C).filter(key=>terrain(key)===env),count=v.kit.filter(key=>terrain(key)===env).length;
  return '<h3>'+(env?'Ambientes':'Equipamentos')+' · '+count+'/2</h3><div class="kit">'+keys.map(key=>support(key,'kit:'+key,v.kit.includes(key))).join('')+'</div>';
 };
 const coverage=Object.keys(L).map(h=>{const count=v.deck.filter(i=>A[i].sites.includes(h)).length;return tag(L[h]+' · '+count,count>0)}).join('');
 const sky=cycle.slice(draft.rotation).concat(cycle.slice(0,draft.rotation));
 paint('<article class="paper builder"><div class="spread"><h2>Monte o baralho</h2>'+(online?btn('sair','Voltar','link'):btn('mesa','Voltar à partida','link'))+'</div>'+
 '<p>Oito espécies, dois equipamentos e dois ambientes. Para trocar uma carta, retire a anterior.</p>'+
 (online?roomOptions():'<div class="buttons">'+tabs+'</div>'+small(['Direto estima um risco fixo de disputa.','Planejador considera a luz e os apoios revelados.','Marcador procura disputar locais prováveis.','Duas pessoas revezam o aparelho. O segundo baralho usa empréstimos.'][draft.mode])+
 '<div class="buttons">'+btn('riscomodo','Disparo especial · '+(draft.allowRisk?'permitido':'desativado'),'plain',false,draft.allowRisk)+btn('girar','Girar calendário','plain')+'</div>'+
 calendar(sky,-1)+'<hr><div class="buttons">'+btn('edit:1',draft.mode===3?'Fotógrafo 1':'Meu baralho','',false,setup===1)+
 btn('edit:2',draft.mode===3?'Fotógrafo 2':'Baralho do rival','',false,setup===2)+'</div>')+
 '<h3>Listas prontas</h3><div class="chips">'+presets+'</div>'+small(online?'Escolha uma lista e personalize as cartas abaixo.':'Uma lista substitui as 12 cartas do lado selecionado. A cópia preferida de cada espécie é preservada.')+
 (setup===1?inventory(v):'')+'<div class="spread"><h3>Fauna · '+n+'/8</h3><div class="chips">'+coverage+'</div></div>'+
 '<div class="roster">'+A.map((a,i)=>rosterCard(v,i)).join('')+'</div>'+
 '<div class="spread"><h2>Cartas de apoio</h2>'+btn('apoios','Regras dos apoios','link')+'</div>'+group(false)+group(true)+'</article>'+
 '<div class="startbar"><div><b>'+(online?'Meu baralho':setup===1?'Baralho 1':'Baralho 2')+' · '+(n+k)+'/12</b>'+small(online?(ok?'Baralho completo.':'Complete as 12 cartas.'):(ok?'Duas listas completas.':'Complete o '+errors.join(' e o ')+' baralho.'))+'</div>'+
 btn('start',online?(roomMode==='join'?'Entrar na sala':'Criar sala'):'Iniciar partida','go',!ok)+'</div>',top);
}
function commitDeck(){
 if(!draft.players.every(valid))return;
 draft.players.forEach((v,u)=>{
  v.cards=Object.fromEntries(v.deck.map(i=>[i,copy(u+2,i)]));
 });
 cfg=structuredClone(draft);begin();
}
function seriesHelp(){
 return '<h3>Três séries · +1 cada</h3><p>A espécie da tarde deve ser inédita. Cada percurso rende uma vez por partida, em qualquer direção.</p>'+
 '<ul><li><b>Permanência</b> · mesmo local de manhã e à tarde.</li><li><b>Trajeto</b> · Rio e Lagoa ou Campo e Mata. Os dois pares valem uma única série.</li><li><b>Transição</b> · alterne entre água (Rio ou Lagoa) e terra (Campo ou Mata).</li></ul>';
}
function catalogInfo(){
 return '<p>Jogue até um apoio por manhã, sem pagar carga. Cada carta dura até o fim do dia e só pode ser usada uma vez. Ambientes iguais não acumulam. Diferentes abrem duas oportunidades.</p>'+
 Object.values(C).map(c=>'<h3>'+simbolo(c.icon)+' '+c.title+'</h3><p>'+c.text+'</p>').join('');
}
function guide(){
 modal('Como jogar','<h3>Dez fotos em cinco dias</h3><p>Faça mais pontos que o rival. De manhã e à tarde, escolham uma espécie e um local em segredo. As duas fotos aparecem juntas. Locais iguais geram disputa. A igualdade final é empate.</p>'+
 '<h3>Seu baralho de 12 cartas</h3><p>São oito espécies distintas, dois equipamentos e dois ambientes. Comece com três espécies e dois apoios, em pilhas separadas. Compre mais um apoio nas manhãs dos dias 2 e 3. As espécies que faltam podem ser emprestadas. Nada é gasto na sua conta.</p>'+
 '<p>Cada estreia vai para o arquivo e compra outra espécie, se houver. Cada espécie pode voltar uma vez em outro dia, até quatro revisitas no total. Revisitar preserva a mão, sem habilidade ou série à tarde.</p>'+
 '<h3>Ganhe pontos</h3><ul><li><b>Registro</b> · +1 em toda foto, sem custo.</li><li><b>Luz</b> · +1 por dia em local iluminado sem disputa. O sol indica os locais.</li><li><b>Habilidade</b> · +1 por dia na estreia se cumprir a condição da carta. Toque em Ampliar para consultar.</li></ul>'+
 '<h3>Técnicas da tarde</h3><p>Comece com duas cargas e recupere uma por manhã a partir do segundo dia, até três. Detalhe custa duas e exige local livre. Contexto custa uma e exige disputa. O acerto rende +2. Na última tarde, a foto de capa rende +3. O erro gasta a carga e mantém os demais pontos.</p>'+
 '<h3>Disparo especial opcional</h3><p>Uma vez, nas tardes dos dias 1 a 4, escolha uma técnica e ative o disparo antes de fotografar. Se acertar, um dado substitui os dois pontos da técnica. Face 1 vale zero, 2 a 4 valem dois e 5 ou 6 valem três. Se errar, a tentativa acaba sem rolar. '+(online?'Quem cria a sala escolhe se a regra fica disponível para ambos.':'A opção pode ser desligada para ambos em Baralhos. O computador só arrisca quando está atrás.')+'</p>'+
 seriesHelp()+'<h3>Apoios da manhã</h3>'+catalogInfo()+'<hr>'+small(online?'Partida online. Retome a sala na mesma conta. Sem recompensas ou ranking.':'Treino local. Sair ou recarregar descarta a partida. A avaliação é opcional.'));
}
$('app').addEventListener('change',e=>{
 if(!setup||e.target.dataset.copy===undefined)return;
 const i=Number(e.target.dataset.copy),c=choices(setup+1)[i][Number(e.target.value)];
 if(!c)return;
 (buildPlayer().copies??={})[i]=Colecao.id(c);builder();
 document.querySelector('select[data-copy="'+i+'"]')?.focus({preventScroll:true});
});
document.addEventListener('click',e=>{
 const node=e.target.closest('button[data-do]');
 if(!node||node.disabled||sending||net?.busy)return;
 const [op,arg]=node.dataset.do.split(':'),i=Number(arg),v=setup&&buildPlayer();
 const current=()=>options(g,side).find(m=>m.key===chosen);
 if(online&&roomAction(op))return;
 switch(op){
 case 'ver':zoom(...arg.split('/').map(Number));break;
 case 'virar':zoom(inspection.u,inspection.i,!inspection.back);break;
 case 'preparar':
 case 'mao':{
  const section=op==='mao'?$('app'):document.querySelector('.summary');
  section.focus({preventScroll:true});section.scrollIntoView({block:'start'});return;
 }
 case 'entendi':showIntro=false;$('intro').replaceChildren();break;
 case 'sair':host.close();break;
 case 'avaliar':evaluate();break;
 case 'usar':prioritize();builder();break;
 case 'colecao':
 case 'nova':
  if(!setup)draft=structuredClone(cfg);
  setup=1;builder(true);
  if(op==='colecao')document.querySelector('.stock').scrollIntoView({block:'start'});
  break;
 case 'fechar':$('dialog').close();break;
 case 'guia':guide();break;
 case 'times':scoreSheet();break;
 case 'apoios':modal('Cartas de apoio',catalogInfo());break;
 case 'diario':modal('Histórico',history.slice().reverse().map(rec=>'<h3>'+when(rec.before.h)+' · '+rec.state.players.map(p=>p.points).join(' × ')+'</h3><div class="two">'+outcome(rec,0)+outcome(rec,1)+'</div>').join('<hr>'));break;
 case 'mesa':setup=0;render(true);break;
 case 'preset':draft.players[setup-1]={...structuredClone(preset[i]),copies:v.copies};builder();break;
 case 'edit':setup=i;builder();break;
 case 'mode':draft.mode=i;builder();break;
 case 'riscomodo':draft.allowRisk=!draft.allowRisk;builder();break;
 case 'girar':draft.rotation=(draft.rotation+1)%5;builder();break;
 case 'deck':
  if(v.deck.includes(i))v.deck=v.deck.filter(k=>k!==i);else if(v.deck.length<8)v.deck.push(i);
  builder();break;
 case 'kit':
  if(v.kit.includes(arg))v.kit=v.kit.filter(k=>k!==arg);
  else if(v.kit.filter(k=>terrain(k)===terrain(arg)).length<2)v.kit.push(arg);
  else {modal('Duas cartas por tipo','<p>Retire um dos dois '+(terrain(arg)?'ambientes':'equipamentos')+' selecionados antes de incluir outro.</p>');break}
  builder();break;
 case 'start':
  if(online){connectDeck();break}
  if(g.h>0&&g.h<10)modal('Substituir a partida?','<p>Ao iniciar, você perde o progresso e o histórico deste treino.</p><div class="buttons">'+btn('fechar','Cancelar')+btn('reiniciar','Iniciar nova partida','go')+'</div>');
  else commitDeck();break;
 case 'reiniciar':$('dialog').close();commitDeck();break;
 case 'again':begin();break;
 case 'arquivo':archive();break;
 case 'voltar':$('dialog').close();chosen=keyFor(side,i);render();break;
 case 'sel':if(current()?.i!==i){chosen=keyFor(side,i);render()}break;
 case 'local':{const m=current();chosen=options(g,side).find(x=>x.i===m.i&&x.h===arg&&x.t===m.t&&x.risk===m.risk).key;render();break}
 case 'acao':{const m=current();if(m.t===arg)break;chosen=options(g,side).find(x=>x.i===m.i&&x.h===m.h&&x.t===arg&&!x.risk).key;render();break}
 case 'risco':{const m=current();chosen=m.risk?m.key.slice(0,-9):m.key+'/especial';render();break}
 case 'confirmar':lock();break;
 case 'seguir':if(g.h<10&&stage==='result')plan();break;
 case 'pronto':if(stage!=='pass')break;stage='pick';render(true);break;
 }
 if(!e.detail&&!$('dialog').open)Array.from(document.querySelectorAll('button[data-do]')).find(b=>b.dataset.do===node.dataset.do)?.focus({preventScroll:true});
});
function leave(){
 if(sending||net?.busy)return;
 if($('dialog').open&&$('review')){
  $('response').textContent='Envie sua avaliação ou toque em Fechar para descartá-la antes de sair.';
  $('review').querySelector('textarea').focus();
  return;
 }
 if(online)return leaveDuel();
 // A jogada prévia do computador não representa uma decisão do jogador.
 if(!setup && (g.h===10 || (g.h===0 && (cfg.mode!==3 || !pending))) && !$('dialog').open)return host.close();
 modal('Sair do treino?', '<p>A partida local, o histórico e as alterações no baralho de treino serão descartados. Sua coleção e as salas por código ficam intactas.</p>'+
 '<div class="buttons">'+btn('fechar','Continuar no treino','go')+btn('sair','Sair do treino')+'</div>');
}
function evaluate(){
 if(sending||net?.busy)return;
 if($('dialog').open&&$('review'))return $('review').querySelector('textarea').focus();
 if(sent)return modal('Avaliação enviada','<p>Obrigado por testar! Você pode avaliar novamente após iniciar outra partida.</p>');
 if(stage==='pass'||side===1)return modal('Escolhas em andamento','<p>Avalie o treino depois que as duas fotos forem reveladas.</p>');
 modal(online?'Avaliar partida':'Avaliar treino',
  '<form id="review"><p>Como foi jogar o novo Caderno de Campo?</p>'+
  '<fieldset><legend>Nota de 1 a 5</legend>'+[1,2,3,4,5].map(x=>'<label><input type="radio" required name="score" value="'+x+'"><span>'+x+'</span></label>').join('')+'</fieldset>'+
  '<label>Sobre o que quer falar?<select name="topic">'+['Experiência geral','Equilíbrio','Cartas e leitura','Regras','Disparo especial','Erro'].map(x=>'<option>'+x+'</option>').join('')+'</select></label>'+
  '<label>Comentário opcional<textarea name="note" rows="3" maxlength="800" placeholder="Algum apoio pareceu forte demais? O que mudaria?"></textarea></label>'+
  (!online&&g.h===10?'<label class="consent"><input type="checkbox" name="summary">Incluir adversário, baralhos, espécies usadas, calendário, disparos e placar desta partida, sem os números das cartas.</label>':'')+
  small('Sua avaliação será enviada à equipe do WildLens pela sua conta.')+
  '<p role="alert" id="response"></p><button type="submit" class="go">Enviar avaliação</button></form>');
}
$('dialog').addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id!=='review'||sending||sent)return;
 const form=e.target,data=new FormData(form),submit=form.querySelector('[type=submit]');
 const summary=!online&&data.has('summary')&&g.h===10?{
  mode:profiles[cfg.mode]||'Duas pessoas',
  rotation:cfg.rotation,especial:cfg.allowRisk,
  sides:g.players.map((p,u)=>({deck:cfg.players[u].deck.map(i=>A[i].name),kit:cfg.players[u].kit.map(k=>labels[k]),
    species:p.used.length,points:p.points,mid:history[5].state.players[u].points,
    shot:history.filter(rec=>rec.results[u].move.risk).map(rec=>({day:1+(rec.before.h>>1),die:rec.results[u].score.die}))}))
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
// A primeira coluna é sempre a da conta atual, inclusive para quem entrou como convidado.
function openDuel(){
 roomMode=online.mode;
 $('table').classList.add('online');
 showIntro=false;side=0;history=[];stage='lobby';setup=0;
 g={h:0};requestId=crypto.randomUUID();
 document.querySelector('footer').textContent='WildLens · Pantanal 0.3 · Sala online · Sem custo, recompensas ou ranking.';
 net=conectarDuelo(online,{
  freeze:value=>{$('app').inert=value;$('app').setAttribute('aria-busy',String(value))},
  status:roomStatus,update:applyRoom,
  preview:r=>{invite=r.code;draft.allowRisk=r.special;enterBuilder()},
  warn:msg=>modal('Aviso da sala','<p>'+safe(msg)+'</p>'),
  expired:()=>{if($('dialog').open)$('dialog').close();roomPanel('Sala indisponível','Confira o código ou entre em outra sala.',btn('sair','Voltar ao Caderno','go'))}
 });
 if(roomMode==='resume'){
  roomPanel('Retomar sala',online.saved,btn('retomar','Tentar novamente','go')+btn('sair','Voltar'));
  net.request('resume',online.saved);return;
 }
 if(roomMode==='create')return enterBuilder();
 if(roomMode==='join')return inviteForm();
 roomPanel('Sala por código','Monte seu baralho antes de entrar. Cada pessoa usa a própria conta.',
 btn('criar','Criar sala','go')+btn('convite','Entrar com código'));
}
function roomPanel(titleText,description,buttons){
 paint('<article class="paper duel-panel">'+simbolo('foto')+title('Pantanal · Sala online')+
 '<h2>'+titleText+'</h2><p>'+safe(description)+'</p><div class="buttons">'+buttons+'</div></article>',true);
}
function enterBuilder(){
 setup=1;stage='builder';builder(true);
}
function inviteForm(){
 roomMode='join';
 paint('<article class="paper duel-panel">'+title('Convite · Pantanal')+'<h2>Entrar com código</h2>'+
 '<p>Use o código de 12 caracteres que começa com P. Para códigos antigos, volte a Salas clássicas.</p>'+
 '<form id="invitation"><label for="code">Código da sala</label><input id="code" type="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="P1234AB56789" maxlength="22" required>'+
 '<button type="submit" class="go wide">Consultar sala</button><small role="alert" id="invalid"></small></form></article>',true);
 $('code').addEventListener('input',()=>{$('invalid').textContent=''});
 $('invitation').addEventListener('submit',e=>{
  e.preventDefault();
  const code=$('code').value.toUpperCase().replace(/[\s-]/g,'');
  if(!/^P[A-F0-9]{11}$/.test(code)){$('invalid').textContent='Confira o P inicial e os 11 caracteres seguintes.';return}
  net.request('preview',code);
 });
}
function roomOptions(){
 const allow=draft.allowRisk;
 return '<div class="room-settings">'+title(invite?'Convite · '+invite:'Sala por código')+
 (invite?'<b>Disparo especial '+(allow?'permitido':'desativado')+'</b>':
 btn('riscomodo','Disparo especial · '+(allow?'permitido':'desativado'),'plain',false,allow))+
 small((allow?'Cada pessoa pode arriscar uma vez nas tardes dos dias 1 a 4. ':'As duas pessoas jogam sem dado. ')+
 'O calendário é sorteado para a dupla. O baralho fica fixo ao entrar.')+
 (host.unavailable?small('A coleção não carregou. Os empréstimos estão disponíveis.'):'')+
 (online.saved?small('A sala '+online.saved+' ainda pode ser acessada com o código. O botão Retomar ficará com a nova sala.'):'')+'</div>';
}
function connectDeck(){
 const v=buildPlayer();if(!valid(v))return;
 const copies=Object.fromEntries(v.deck.map(i=>[i,Colecao.id(copy(2,i))]));
 net.request(roomMode,invite||null,null,{request:requestId,deck:v.deck,kit:v.kit,copies,special:draft.allowRisk});
}
function roomStatus(msg,r){
 const line=$('signal');
 line.hidden=!msg&&!r;
 line.className='wrap room-signal'+(msg?' warning':'');
 if(msg||!r){line.textContent=msg;return}
 const state=r.closedBy!==null?'Encerrada':r.step===10?'Concluída':r.waiting?'Aguardando entrada':
  r.mine?'Foto confirmada':r.otherReady?'O rival já confirmou':'Sincronizada';
 line.innerHTML='<span>'+r.code+'</span><b>'+state+'</b>'+(!r.waiting&&r.step<10&&r.closedBy===null?btn('opcoes','Sala','link'):'');
}
function loadSide(p){
 if(!p)return null;
 const cards={};
 for(const [i,source] of Object.entries(p.cards)){
   const own=typeof source==='object';
   cards[i]=own?Colecao.bySpecies([source])[i]?.[0]:Colecao.get(Colecao.loans,i,source);
   if(!cards[i])cards[i]=Colecao.loans[i][0];
 }
 return {...p,cards};
}
function applyRoom(r,prev){
 const order=[r.me,1-r.me];
 if(prev&&prev.step===r.step&&prev.waiting===r.waiting&&prev.mine===r.mine&&prev.closedBy===r.closedBy)return;
 const sky=cycle.slice(r.rotation).concat(cycle.slice(0,r.rotation));
 const players=order.map(u=>loadSide(r.players[u]));
 const next={players,h:r.step,sky,allowRisk:r.special};
 const played=[];
 if(!r.waiting){
  let before=Campo.start(preset[0],preset[1],r.rotation,()=>.99999,r.special);
  for(const item of r.history){
   const rec=Campo.replay(before,Object.fromEntries(['keys','dice','totals'].map(k=>[k,order.map(u=>item[k][u])])));
   played.push({...rec,before});before=rec.state;
  }
  if(played.length!==r.step||players.some((p,u)=>p.points!==before.players[u].points))
    throw Error('Histórico inconsistente.');
 }
 history=played;cfg={players,rotation:r.rotation,allowRisk:r.special,mode:4};
 g=next;setup=0;pending=null;chosen='';side=0;
 if($('dialog').open&&!$('review')&&!sending)$('dialog').close();
 if(r.closedBy!==null){
  stage='closed';
  return roomPanel(r.waiting?'Convite cancelado':'Partida encerrada',r.waiting?'O código foi desativado.':
   (r.closedBy===r.me?'Você encerrou a partida.':'O outro jogador encerrou a partida.')+' O histórico das fotos reveladas continua disponível até sair.',
   btn('sair','Voltar ao Caderno','go'));
 }
 if(r.waiting){
  stage='waiting';
  return paint('<article class="paper duel-panel">'+title('Convite · 2 jogadores')+'<h2>Convide outra pessoa</h2>'+
    '<p>Envie o código para quem vai jogar. No Caderno de Campo, a outra pessoa escolhe <b>Entrar com código</b>.</p>'+
    '<strong class="duel-code">'+r.code+'</strong><div class="buttons">'+btn('copiar','Copiar código','go')+btn('opcoes','Opções da sala')+'</div>'+
    '<p class="live-note">Aguardando o outro baralho…</p>'+small('12 cartas · Disparo especial '+(r.special?'permitido':'desativado')+' · Sem ranking')+'</article>',true);
 }
 if(r.mine){stage='locked';chosen=r.mine}
 else stage=r.step?'result':'pick';
 render(true);
}
function locked(top){
 const m=options(g,0).find(x=>x.key===chosen);
 paint(status()+'<article class="paper duel-panel">'+title('Escolha confirmada')+'<h2>Foto em segredo</h2>'+
 '<div class="sealed">'+inspect(0,m.i,face(0,m.i),'reportface')+'<div><h3>'+A[m.i].name+'</h3>'+
 '<p>'+L[m.h]+' · '+labels[m.t]+(m.risk?' · Disparo especial':'')+'</p>'+small('Aguardando '+name(1)+'. As fotos serão reveladas juntas.')+'</div></div>'+
 '<div class="buttons">'+btn('times','Ver placar')+btn('atualizar','Atualizar')+'</div></article>',top);
}
function leaveDuel(){
 const r=net.room;
 if(!r||r.closedBy!==null||r.step===10){
  if(r&&r.step===10)online.save('');
  return host.close();
 }
 modal('Sala '+r.code,'<p>Você pode voltar ao Caderno e retomar esta partida pelo código, com a mesma conta. A sala expira após sete dias sem jogadas.</p>'+
 '<div class="buttons">'+btn('fechar','Continuar','go')+btn('sair','Guardar e sair')+btn('desistir',r.waiting?'Cancelar convite':'Encerrar para ambos','danger')+'</div>');
}
function roomAction(op){
 switch(op){
 case 'criar':roomMode='create';enterBuilder();return true;
 case 'convite':inviteForm();return true;
 case 'retomar':net.request('resume',online.saved);return true;
 case 'atualizar':net.refresh();return true;
 case 'opcoes':leaveDuel();return true;
 case 'sair':if(net.room?.step===10)online.save('');host.close();return true;
 case 'desistir':{
  const r=net.room;
  modal(r.waiting?'Cancelar convite?':'Encerrar a partida para os dois?', '<p>'+(r.waiting?'Este código deixará de aceitar jogadores.':'As escolhas ainda secretas serão descartadas. Esta ação encerra o duelo para os dois jogadores.')+'</p>'+
    '<div class="buttons">'+btn('fechar','Voltar','go')+btn('encerrar','Confirmar encerramento','danger')+'</div>');
  return true;
 }
 case 'encerrar':$('dialog').close();net.request('close',net.room.code,net.room.rev);return true;
 case 'copiar':{
  const node=document.querySelector('[data-do="copiar"]');
  const fallback=()=>{node.textContent='Selecione o código acima'};
  if(!navigator.clipboard)fallback();
  else navigator.clipboard.writeText(net.room.code).then(()=>node.textContent='Copiado',fallback);
  return true;
 }
 }
 return false;
}

draft=structuredClone(cfg);
if(online)openDuel();else commitDeck();
return {leave,evaluate,dispose:()=>net?.dispose()};

};
