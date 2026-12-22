/* Capa pública do Ema'ẽ. A sessão e a navegação são responsabilidade de App. */
(() => {
'use strict';
window.EmaeEntrada=function EmaeEntrada({lang,setLang,onEnter,fallback:Previous}){
 const ref=React.useRef(null);
 const [scene,setScene]=React.useState(null);
 const [fallback,fail]=React.useState(false);
 React.useLayoutEffect(()=>{
  if(fallback)return;
  let disposed=false, teardown;
  const host=ref.current;
  const deadline=setTimeout(recover,5500);
  function recover(){
   if(!disposed){clearTimeout(deadline);fail(true)}
  }
  try{
   const root=host.shadowRoot||host.attachShadow({mode:'open'});
   const css=document.createElement('link');
   css.rel='stylesheet';
   css.href='emae/entrada.css?v=3-app-1-contato-1';
   css.onerror=recover;
   css.onload=()=>{
    if(disposed)return;
    try{
     clearTimeout(deadline);
     teardown=mountEntry(root,host,lang,setLang,onEnter,setScene);
    }catch{recover()}
   };
   // A capa usa Shadow DOM. Reutilize a versão do CSS da abertura carregada pelo jogo.
   const motion=document.querySelector('link[href^="pack-envelope.css"]');
   root.replaceChildren(css);
   if(motion)root.append(motion.cloneNode());
  }catch{recover()}
  return ()=>{
   disposed=true;
   clearTimeout(deadline);
   teardown?.();
   host.shadowRoot?.replaceChildren();
  };
 },[fallback]);
 return fallback?React.createElement(Previous,{lang,setLang,onEnter}):React.createElement(React.Fragment,null,
  React.createElement('div',{id:'emae-entrada',ref}),
  scene&&ReactDOM.createPortal(React.createElement(PackEnvelope,scene.props),scene.node));
};

function mountEntry(surface,host,lang,setLang,onEnter,setScene){
 // Reutiliza as nove cartas públicas, sem consultar tabelas ou contas.
 const especies=landingGalleryCards.map(c=>({
  pt:c.common_name,en:c.english,latin:c.scientific_name,family:c.family,
  biome:c.primary_biome,status:c.conservation_status,rarity:c.rarity_tier,
  photo:c.image_url,author:c.photographer,position:`${c.focal_x}% ${c.focal_y}%`,
  stats:['mass','length','lifespan'].map(k=>c.attributes[k].value)
 }));
 const area=document.createElement('div');
 area.id='inicio';
 area.innerHTML=`<svg class="library" aria-hidden="true" width="0" height="0" xmlns="http://www.w3.org/2000/svg">
<defs>
<symbol id="emae-icon-leaf" viewBox="0 0 60 60">
<path d="M10 48Q4 7 53 6Q55 51 10 48Z" fill="currentColor" opacity=".08" stroke="none"/>
<path d="M10 48Q4 7 53 6Q55 51 10 48ZM3 56Q24 29 47 12M21 35L22 21M21 35L40 33M33 23L44 22" stroke-width="3.2"/>
</symbol>
<symbol id="emae-icon-moon" viewBox="0 0 24 24"><path d="M20.7 14.6A9 9 0 0 1 9.5 3.3a8.8 8.8 0 1 0 11.2 11.3Z"/></symbol>
<symbol id="emae-icon-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></symbol>
<symbol id="emae-icon-person" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4.5 21v-2.3c0-3.3 3-5.1 7.5-5.1s7.5 1.8 7.5 5.1V21Z"/></symbol>
<symbol id="emae-icon-eye" viewBox="0 0 24 24"><path d="M1.5 12S5 4.8 12 4.8 22.5 12 22.5 12 19 19.2 12 19.2 1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3.1"/></symbol>
<symbol id="emae-icon-expand" viewBox="0 0 24 24"><path d="M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5"/></symbol>
<symbol id="emae-icon-camera" viewBox="0 0 24 24"><path d="M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4"/></symbol>
<symbol id="emae-icon-play" viewBox="0 0 24 24"><path d="M5 4.6C5 3 6.5 2.4 7.8 3.1l13 7.3c1.2.69 1.2 2.49 0 3.18l-13 7.3c-1.3.72-2.8.12-2.8-1.47Z" fill="currentColor" stroke="none"/></symbol>
<symbol id="emae-icon-pack" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M4 6.1 12 10l8-3.9M4 18.5h16M11 9.6h2"/></symbol>
<symbol id="emae-icon-paw" viewBox="0 0 24 24"><g stroke="none" fill="currentColor"><ellipse cx="8.7" cy="5.5" rx="2.35" ry="3.25" transform="rotate(-9 8.7 5.5)"/><ellipse cx="15.3" cy="5.5" rx="2.35" ry="3.25" transform="rotate(9 15.3 5.5)"/><ellipse cx="3.6" cy="10.6" rx="2.15" ry="3" transform="rotate(-22 3.6 10.6)"/><ellipse cx="20.4" cy="10.6" rx="2.15" ry="3" transform="rotate(22 20.4 10.6)"/><path d="M12 10c2.7 0 3.7 2.3 6 5.4 2.7 3.6.1 7-3.3 5.7-1.9-.8-3.5-.8-5.4 0C6 22.4 3.3 19 6 15.4 8.3 12.3 9.3 10 12 10"/></g></symbol>
<symbol id="emae-icon-cards" viewBox="0 0 24 24"><rect x="9.8" y="3.8" width="11.7" height="16.4" rx="2" transform="rotate(9 15.6 12)"/><path d="M6.2 6.1 3 7a1.8 1.8 0 0 0-1.4 2.2l2.7 11c.3 1.3 1.2 1.7 2.4 1.4l2.5-.6"/></symbol>
<symbol id="emae-icon-map" viewBox="0 0 24 24"><path d="m2.5 5.8 6.1-2.6L15.4 6l6.1-2.5v14.8L15.4 21l-6.8-2.9-6.1 2.4ZM8.6 3.2v14.9M15.4 6v15"/></symbol>
<symbol id="emae-icon-prev" viewBox="0 0 24 24"><path d="m14.8 5.5-6.5 6.5 6.5 6.5"/></symbol>
<symbol id="emae-icon-next" viewBox="0 0 24 24"><path d="m9.2 5.5 6.5 6.5-6.5 6.5"/></symbol>
<symbol id="emae-icon-close" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol>
<symbol id="emae-icon-plus" viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></symbol>
<symbol id="emae-icon-menu" viewBox="0 0 24 24"><path d="M2 6h20M2 12h20M2 18h20"/></symbol>
<symbol id="emae-icon-lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/></symbol>
<symbol id="emae-icon-loupe" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.2"/><path d="M15.2 15.2 22 22M7 10h6m-3-3v6"/></symbol>
<symbol id="emae-icon-pin" viewBox="0 0 24 24"><path d="M19.5 10c0 4.3-4.9 9.2-7.5 12-2.6-2.8-7.5-7.7-7.5-12a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/></symbol>
<symbol id="emae-icon-replay" viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/></symbol>
</defs>
</svg><div id="app"></div><dialog id="viewer" aria-labelledby="dialog-title"></dialog>`;
 surface.append(area);
 const find=q=>surface.querySelector(q),app=find('#app'),modal=find('#viewer');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let en=lang==='en',dark=document.documentElement.dataset.theme==='dark';

const icon=id=>`<svg aria-hidden="true" class="ico ${id}"><use href="#emae-icon-${id}"/></svg>`;
const brand=`<span class="word">${icon('leaf')}Ema'ẽ</span>`;
let scene=0, selected=0, opener=null, currentSlide=0, timer;
const t=(pt,eng)=>en?eng:pt;
const hiRes='https://jpwaszlegloctkrfvpca.supabase.co/storage/v1/object/public/fotos/fpeters/Felipe%20Peters_jaguarundi_H.%20yagouaroundi_Cachoeira%20do%20Sul_RS_Brazil.jpg';
const names=['canopy','river','atlantic','savanna','grassland','scrub','forest'];
const routes=[
 ['Amazônia','Copas da floresta','Forest canopy','Procure o movimento entre as folhas. Consegue ver as patas da onça à esquerda da trilha?','Look for movement in the leaves. Can you spot the jaguar’s paws to the left of the trail?'],
 ['Pantanal','Margens do rio','Riverbank','Siga as pegadas até a água e espere a capivara entrar no rio.','Follow the tracks to the water and wait for the capybara to enter the river.'],
 ['Mata Atlântica','Trilha da serra','Mountain trail','As folhas se mexeram. Procure o focinho de um quati entre elas.','Something stirred in the foliage. Look for a coati’s nose among the leaves.'],
 ['Cerrado','Vereda dos buritis','Palm wetland','Prepare a câmera. Espere o instante em que o bico do beija-flor toca a flor.','Get your camera ready. Wait for the moment a hummingbird’s bill touches a flower.'],
 ['Pampa','Campos do sul','Southern grasslands','Observe como o capim se curva com cada passo da ema.','Watch how the grass bends as a greater rhea walks by.'],
 ['Caatinga','Sertão pedregoso','Rocky backlands','Repare na fresta entre as pedras à esquerda. Há um mocó por perto.','Check the gap between the rocks on your left. There’s a rock cavy nearby.'],
 ['Pantanal','Mata ciliar','Riverside forest','Olhe a mata refletida na água. Onde você enquadraria a sua primeira foto?','Look at the forest reflected in the water. How would you frame your first shot?']
];
const biomeLabel=n=>en?({'Amazônia':'Amazon','Mata Atlântica':'Atlantic Forest'}[n]||n):n;
const credits={'Felipe Peters':'peters.felipe','Joares May':'mayjoares'};
const credit=(n,prefix='© ')=>credits[n]?`<a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/${credits[n]}/">${prefix}${n}</a>`:prefix+n;
const artist=n=>`<span class="credit">${icon('camera')}${credit(n)}</span>`;
const round=(action,ico,name,extra='')=>`<button class="round" data-act="${action}" aria-label="${name}" title="${name}" ${extra}>${icon(ico)}</button>`;
const eyebrow=(id,name)=>`<span class="tag">${icon(id)}${name}</span>`;
const go=(label,cl='')=>`<button type="button" class="btn ${cl}" data-act="login">${label}</button>`;
function theme(){
 document.documentElement.dataset.theme=dark?'dark':'light';
 host.dataset.theme=dark?'dark':'light';
 const btn=find('#theme'); if(!btn)return;
 btn.innerHTML=icon(dark?'sun':'moon');
 btn.title=dark?t('Ativar modo claro','Use light mode'):t('Ativar modo escuro','Use dark mode');
 btn.setAttribute('aria-label',btn.title);
}
function heroText(){
 return `<div class="story">
 ${eyebrow('paw',t('Jogo de cartas · Alfa fechado','Card game · Closed alpha'))}
 <h1>${t('Explore o Brasil, <br>carta por carta.','Explore Brazil, <br>card by card.')}</h1>
 <p>${t('Fotografe animais nas trilhas, monte sua coleção e convide alguém para uma partida.','Photograph wildlife on the trails, build your collection and challenge other players.')}</p></div>
 <div class="actions">
 ${go(icon('play')+t('Jogar agora','Play now'),'gold play-now')}
 <emae-instalar capa lang="${en?'en':'pt-BR'}" hidden></emae-instalar>
 <button class="under try-pack" data-act="pack" aria-haspopup="dialog">${icon('pack')}<span>${t('Abrir pacote de teste','Open a sample pack')}</span></button></div>`;
}
function draw(){
 host.lang=en?'en':'pt-BR';

 app.innerHTML=`<a class="skip" href="#capa">${t('Pular para o conteúdo','Skip to content')}</a>
 <header><a class="logo" href="#inicio" aria-label="${t("Ema'ẽ, início","Ema'ẽ, home")}">${brand}</a>
 <nav id="nav" aria-label="${t('Menu principal','Main menu')}">
 <a href="#cartas">${t('Cartas','Cards')}</a><a href="#trilhas">Trilhas</a><a href="#sobre">${t('Sobre','About')}</a>
 <button data-act="contact" aria-haspopup="dialog">${t('Contato','Contact')}</button>${go(t('Entrar','Sign in'),'mobile-access')}</nav>
 <div class="tools">
 <div class="languages" role="group" aria-label="${t('Idioma','Language')}">
 <button lang="pt-BR" data-act="pt" aria-label="Português" aria-pressed="${!en}">PT</button><button lang="en" data-act="en" aria-label="English" aria-pressed="${en}">EN</button></div>
 ${round('theme','moon','','id="theme"')}
 ${go(icon('person')+t('Entrar','Sign in'),'access')}
 ${round('menu','menu',t('Menu','Menu'),'id="menu" aria-controls="nav" aria-expanded="false"')}</div></header>
 <main>
 <section id="capa" class="hero" tabindex="-1">
 <div class="portrait"><img src="brand/naturalismo/jaguarundi.webp" fetchpriority="high" alt="${t('Jaguarundi de pelagem escura olhando para a câmera','A dark jaguarundi looking into the camera')}" referrerpolicy="no-referrer"></div>
 <div class="hero-copy">${heroText()}</div>
 <img class="branch" src="emae/ramo.svg" alt="">
 ${round('cat','expand',t('Ampliar fotografia','Enlarge photograph'),'aria-haspopup="dialog"')}
 ${artist('Felipe Peters')}</section>
 <section id="cartas" aria-labelledby="cards-title">
 <div class="intro">${eyebrow('cards',t('Cartas colecionáveis','Collectible cards'))}
 <h2 id="cards-title">${t('Abra um pacote.<br>Conheça uma espécie.','Open a pack.<br>Meet a species.')}</h2>
 <p>${t('Escolha uma carta para ver a foto de perto e conhecer a espécie. No jogo, você pode levar suas favoritas para uma partida ou guardá-las no álbum.','Choose a card to take a closer look at the photo and get to know the species. In the game, bring your favourites to a match or keep them in your album.')}</p>
 <button class="text-btn" data-act="sample">${icon('loupe')}${t('Explorar as cartas','Explore the cards')}</button></div>
 <div class="gallery" role="region" aria-label="${t('Galeria de cartas','Card gallery')}">
 <div class="rack">${especies.map((c,i)=>`<button class="specimen" data-card="${i}" aria-haspopup="dialog" aria-label="${t('Explorar carta','Explore card')} · ${en?c.en:c.pt}">${card(i)}</button>`).join('')}</div>
 <div class="pager">${round('prevCard','prev',t('Cartas anteriores','Previous cards'))}<div class="dots"></div>${round('nextCard','next',t('Próximas cartas','Next cards'))}
 <span class="sr" id="pos" aria-live="polite"></span></div></div></section>
 <section class="trails-cover" id="trilhas" aria-labelledby="trail-title">
 <div class="panorama">
 <div class="land" aria-live="polite" aria-atomic="true"></div>
 <div class="switch">${round('prevTrail','prev',t('Trilha anterior','Previous trail'))}${round('nextTrail','next',t('Próxima trilha','Next trail'))}</div>
 </div><div class="trail-copy">
 ${eyebrow('map',t('Trilhas · Fotografia de natureza','Trilhas · Wildlife photography'))}
 <h2 id="trail-title">${t('De quem são essas pegadas?','Can you spot the tracks?')}</h2>
 <p>${t('Siga as pistas e enquadre a cena na mata ilustrada. São sete trilhas em seis biomas brasileiros, com até três minutos por saída.','Follow the clues and frame a shot in an illustrated forest. Explore seven trails across six Brazilian biomes on outings of up to three minutes.')}</p>
 ${go(t('Entrar para explorar','Sign in to explore'),'gold')}<small>${t('Alfa fechado · Jogar › Trilhas','Closed alpha · Play › Trilhas · In Portuguese')}</small>
 </div></section>
 <section id="sobre" aria-labelledby="purpose">
 <div>${eyebrow('leaf',t('Conhecer para conservar','Knowing wildlife is a first step'))}
 <h2 id="purpose" lang="pt-BR">que tudo aquilo que a gente coleciona aqui, continue vivo lá fora</h2>
 <p>${t("Ema'ẽ é um jogo de cartas e expedições fotográficas. A gente quer que, depois de encontrar um beija-flor no álbum, você pare para observar o próximo que passar por perto.","Ema'ẽ is a game of collectible cards and photography expeditions. After meeting a hummingbird in your album, we hope you’ll stop to watch the next one that flies by.")}</p>
 <button class="text-btn" data-act="about">${t('Sobre o projeto','About the project')}</button></div>
 <figure><img src="brand/naturalismo/rabo-branco.webp" alt="${t('Rabo-branco-de-garganta-rajada pousado em um galho','Scale-throated hermit on a branch')}" loading="lazy">
 ${round('bird','expand',t('Ampliar foto do beija-flor','Enlarge hummingbird photo'))}
 <figcaption>${t('Rabo-branco-de-garganta-rajada','Scale-throated hermit')} ${credit('Alan da Costa')}</figcaption></figure></section>
 <details id="privacidade"><summary>${t('Sobre o acesso alfa e a privacidade','About alpha access and privacy')}${icon('plus')}</summary>
 <p>${privacy()}</p>${go(t('Acessar o alfa','Access the alpha'))}</details>
 </main>`;
 theme(); showTrail(); wireRack();
}
function privacy(){
 return t('O teste é fechado e exige um termo de confidencialidade. Seu e-mail serve para acessar e recuperar a conta. Antes de jogar, o jogo pede sua data de nascimento e seu país. Os termos de uso e a política de privacidade estão na tela de acesso.','The closed test requires a confidentiality agreement. Your email is used to sign in and recover your account. The game asks for your date of birth and country before you play. Terms of use and privacy information are on the sign-in screen.');
}
function showTrail(){
 const [place,pt,english,hint,translation]=routes[scene];
 find('.land').innerHTML=`<img alt="" src="brand/trilhas/${names[scene]}.webp">
 <div class="land-info"><span>${icon('pin')}${biomeLabel(place)} · ${scene+1} / 7</span><h3>${t(pt,english)}</h3><p>${t(hint,translation)}</p></div>`;
}

// As imagens locais de reserva são as cartas originais vistas pela janela da fotografia.
const local=['anta.png','gato-maracaja.webp','beija-flor.webp',null,null,'carcara.png',null,'jiboia.png',null];
const palette={'Amazônia':'#164539','Mata Atlântica':'#68492c','Pantanal':'#1e4d59','Cerrado':'#70472d','Pampa':'#4d5030'};
const themes={'Amazônia':'canopy','Mata Atlântica':'atlantic','Pantanal':'river','Cerrado':'savanna','Pampa':'grassland'};
function photo(i,enlarged=false){
 const c=especies[i], landscape='brand/trilhas/'+themes[c.biome]+'.webp';
 const type=i===1?'margay':i===2?'birdcrop':'sample';
 const fallback=local[i]?`<img alt="" class="fallback ${type}" src="assets/landing/${local[i]}">`:`<img alt="" class="habitat" src="${landscape}"><span class="hab-label">${t('Ilustração do bioma','Biome illustration')}</span>`;
 // As cinco prévias locais bastam para a vitrine e o pacote de teste.
 const preview=local[i]&&!enlarged;
 return `<span class="photo-window" role="img" aria-label="${t(c.pt,c.en)}">${fallback}<img class="original" alt="" data-src="${c.photo}" ${preview?'data-preview':''} loading="lazy" decoding="async" style="object-position:${c.position}" referrerpolicy="no-referrer"></span>`;
}
function stat(i){
 const [m,l,y]=especies[i].stats;
 const fmt=(v)=>Number(v.toPrecision(3)).toLocaleString(en?'en-US':'pt-BR',{maximumFractionDigits:2});
 return [[t('Massa','Mass'),fmt(m<0.1?m*1000:m),m<0.1?'g':'kg'],[t('Comp.','Length'),fmt(l),'cm'],[t('Vida','Life'),fmt(y),t('anos','yrs')]];
}
function status(c){return c.status==='Vulneravel'?['VU',t('Vulnerável','Vulnerable')]:c.status==='Quase ameacada'?['NT',t('Quase ameaçada','Near threatened')]:['LC',t('Pouco preocupante','Least concern')]}
function card(i){
 const c=especies[i],name=t(c.pt,c.en);
 return `<span class="card" style="--frame:${palette[c.biome]};--size:${Math.min(9.25,144/name.length)}cqw">
 <span class="card-head">${brand} <span>${biomeLabel(c.biome)}</span></span>
 ${photo(i)}
 <span class="data"><span class="species">${name}</span><i>${c.latin}</i>
 <span class="family">${c.family}<b>${status(c)[0]}</b></span>
 <span class="values">${stat(i).map(([n,v,u])=>`<span>${n}<strong>${v}<small> ${u}</small></strong></span>`).join('')}</span></span>
 <span class="by">${c.author}</span></span>`;
}
surface.addEventListener('load',e=>{
 const el=e.target;
 if(!el.classList?.contains('original'))return;
 el.parentNode?.classList.add('ready');
},true);
surface.addEventListener('error',e=>{
 const el=e.target;
 if(el.matches?.('.portrait img')&&el.src!==hiRes){
  el.src=hiRes;
  return;
 }
 if(el.classList?.contains('fallback')){
  const original=el.parentNode?.querySelector('.original[data-preview]');
  if(original){
   original.removeAttribute('data-preview');
   watchPhotos(el.parentNode);
  }
  return;
 }
 if(!el.classList?.contains('original'))return;
 const box=el.parentNode;
 box.classList.add('missing');
 if(box.querySelector('.habitat')){
  if(box.closest('.showcase')){const z=modal.querySelector('[data-act=zoomCard]');if(z)z.hidden=true}
  if(box.closest('.zoomed')){const cap=modal.querySelector('.caption div');if(cap)cap.innerHTML='<h2 id="dialog-title">'+t('Fotografia indisponível','Photo unavailable')+'</h2>'}
  box.setAttribute('aria-label',t('Fotografia indisponível. Ilustração do bioma.','Photo unavailable. Biome illustration.'));
  const foot=box.closest('.card')?.querySelector('.by');if(foot)foot.textContent=t('Ilustração do bioma','Biome illustration');
 }
},true);
function many(){return window.matchMedia('(max-width: 680px)').matches?1:3}
const automatic=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(items=>{
 for(const item of items){
  if(item.isIntersecting){
   const image=item.target;
   automatic.unobserve(image);
   image.src=image.dataset.src;
  }
 }
},{rootMargin:'130px 24px'}):null;
function watchPhotos(area){
 // Sem IntersectionObserver, updatePager carrega só o grupo visível.
 if(!automatic&&area===app)return;
 for(const img of area.querySelectorAll('.original:not([data-preview])')){
  if(img.hasAttribute('src'))continue;
  if(automatic&&!modal.contains(img))automatic.observe(img);
  else img.src=img.dataset.src;
 }
}
function wireRack(){
 automatic?.disconnect();watchPhotos(app);
 const rack=find('.rack');clearTimeout(timer);
 rack.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(syncRack,70)},{passive:true});
 moveTo(Math.floor(currentSlide/many())*many(),false);
}
function syncRack(){
 const rack=find('.rack'), per=many(), first=rack.children[0];
 let step=rack.children[1].offsetLeft-first.offsetLeft;
 currentSlide=Math.min(9-per,Math.max(0,Math.round(rack.scrollLeft/step/per)*per));
 updatePager();
}
function updatePager(){
 const per=many(),page=Math.floor(currentSlide/per),pages=9/per;
 const dots=find('.dots');
 if(dots.childElementCount!==pages)dots.innerHTML=Array.from({length:pages},(_,idx)=>`<button aria-label="${(per===1?t('Carta','Card'):t('Grupo','Group'))} ${idx+1}" data-page="${idx*per}"></button>`).join('');
 [...dots.children].forEach((dot,n)=>dot.setAttribute('aria-pressed',String(n===page)));
 find('#pos').textContent=t('Cartas','Cards')+' '+(currentSlide+1)+(per===1?'':' – '+(currentSlide+per))+' / 9';
 [...find('.rack').children].forEach((el,n)=>{
  el.tabIndex=(n>=currentSlide&&n<currentSlide+per)?0:-1;
  if(!automatic&&el.tabIndex===0)watchPhotos(el);
 });
}
function moveTo(index,smooth=true){
 const rack=find('.rack');
 currentSlide=(index+9)%9;
 rack.scrollTo({left:rack.children[currentSlide].offsetLeft-rack.children[0].offsetLeft,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
 updatePager();
}
let last=many();
function onResize(){
 if(last===many())return;
 last=many();moveTo(Math.floor(currentSlide/last)*last,false);
}
function display(type,inner){
 if(!modal.open)opener=surface.activeElement;
 modal.querySelectorAll('.original').forEach(img=>automatic?.unobserve(img));
 modal.className=type;
 modal.innerHTML=round('close','close',t('Fechar','Close'),'autofocus')+inner;
 if(!modal.open)modal.showModal();
 document.documentElement.setAttribute('data-emae-modal','');
 watchPhotos(modal);
 modal.scrollTop=0;
 modal.querySelector('[data-act=close]').focus({preventScroll:true});
}
function readCard(i,viewPhoto=false){
 selected=(i+9)%9;const c=especies[selected],name=t(c.pt,c.en);
 const actions=inPack?packControls():`<div class="paginate">${round('earlier','prev',t('Carta anterior','Previous card'))}<span>${selected+1} / 9</span>${round('later','next',t('Próxima carta','Next card'))}</div>`;
 if(viewPhoto){
  display('viewer photo-view',`<div class="zoomed">${photo(selected,true)}</div>
  <div class="caption"><div><h2 id="dialog-title">${name}</h2>${credit(c.author,'')}</div>
  <button class="btn" data-act="returnCard">${t('Ver carta','See card')}</button></div>`);return;
 }
 display(inPack?'viewer showcase preview-card':'viewer showcase',`<span class="card-index">${icon('cards')}${inPack?t('Carta de teste','Sample card'):t('Carta','Card')} ${inPack?packIndex+1:selected+1} / ${inPack?packOrder.length:9}</span><div class="full-card">${card(selected)}</div><div class="facts">
 ${eyebrow('cards',inPack?t('Pacote de teste','Sample pack'):t('Cartas colecionáveis','Collectible cards'))}
 <h2 id="dialog-title">${name}</h2><i>${c.latin}</i>
 <dl>${[[t('Família','Family'),c.family],[t('Bioma','Biome'),biomeLabel(c.biome)],[t('Conservação','Status'),status(c)[1]+' ('+status(c)[0]+')'],[t('Raridade','Rarity'),{rara:t('Rara','Rare'),comum:t('Comum','Common'),incomum:t('Incomum','Uncommon')}[c.rarity]],[icon('camera'),credit(c.author,'')]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <button class="btn" data-act="zoomCard">${icon('expand')}${t('Ampliar foto','Enlarge photo')}</button>${actions}</div>`);
 if(inPack&&many()===3)modal.querySelector('.pack-steps .btn')?.focus({preventScroll:true});
}
function lightbox(cat){
 const name=cat?'Jaguarundi':t('Rabo-branco-de-garganta-rajada','Scale-throated hermit');
 display('viewer photo-view',`<img src="brand/naturalismo/${cat?'jaguarundi':'rabo-branco'}.webp" alt="${name}">
 <div class="caption"><div><h2 id="dialog-title">${name}</h2>${credit(cat?'Felipe Peters':'Alan da Costa')}</div></div>`);
 if(cat){
  // A prévia continua no diálogo se a foto grande demorar ou falhar.
  const preview=modal.querySelector('img'), original=new Image();
  original.alt=name;
  original.referrerPolicy='no-referrer';
  original.onload=()=>{if(modal.open&&preview.isConnected)preview.replaceWith(original)};
  original.src=hiRes;
 }
}
// Demonstração local. Sem conta, sorteio da loja, compra ou emissão de cartas.
const packPool=[0,1,2,5,7];
let packOrder=[], packIndex=0, inPack=false;
function newPack(){
 packOrder=packPool.slice();
 for(let i=packOrder.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [packOrder[i],packOrder[j]]=[packOrder[j],packOrder[i]];
 }
 packIndex=0;
 inPack=true;
 const open=t('Revelar as cartas','Reveal cards');
 display('packet',`<div class="pack-stage wl-opening-stage"></div>
 <div class="pack-copy">${eyebrow('cards',t('Demonstração','Preview'))}
 <h2 id="dialog-title">${t('Pacote de teste','Sample pack')}</h2>
 <p>${t('Abra grátis e conheça cinco espécies da galeria.','Open for free and meet five species from the gallery.')}</p>
 <button class="btn" data-act="unseal">${icon('pack')}${open}</button>
 <p class="note">${t('As cartas de teste não vão para o álbum.','Sample cards aren’t added to your album.')}</p></div>`);
 const node=modal.querySelector('.pack-stage');
 const onBegin=()=>{modal.querySelector('[data-act=unseal]').disabled=true};
 const onReveal=()=>{
  if(!inPack||!modal.open||!node.isConnected)return;
  setScene(null);
  showPackCard(0);
 };
 if(typeof PackEnvelope==="function")setScene({node,props:{lang:en?'en':'pt',onBegin,onReveal}});
 else node.hidden=true;
}
function unseal(){
 if(!inPack||!modal.classList.contains('packet'))return;
 const button=modal.querySelector('.wl-envelope-trigger');
 if(button)button.click();
 else if(modal.querySelector('.pack-stage').hidden)showPackCard(0);
}
function showPackCard(n){
 if(n<0||n>=packOrder.length)return;
 packIndex=n;
 readCard(packOrder[n]);
}
function packControls(){
 const copy=t('Carta de teste','Sample card');
 return `<div class="progress" aria-live="polite">${copy} · ${packIndex+1} / ${packOrder.length}</div>
 <div class="pack-steps">
 ${packIndex>0?round('earlier','prev',t('Carta anterior','Previous card')):''}
 ${packIndex+1===packOrder.length?
 go(icon('play')+t('Jogar agora','Play now'),'play-now'):
 `<button class="btn" data-act="later">${t('Próxima carta','Next card')}</button>`}
 </div>`;
}
function stepCard(by){
 if(inPack)showPackCard(packIndex+by);
 else readCard(selected+by);
}

function about(){
 display('panel',`${eyebrow('leaf',"Ema'ẽ")}<h2 id="dialog-title">${t('Um convite para olhar','An invitation to look closer')}</h2>
 <p>${t('Uma fotografia de uma folha. Quando você amplia a imagem, aparecem duas pernas, depois mais quatro. O que parecia uma folha é um inseto.','A photograph of a leaf. When you zoom in, two legs appear, then four more. What looked like a leaf is an insect.')}</p>
 <p>${t("É esse segundo olhar que inspira o Ema'ẽ. No álbum, cada carta guarda o nome da espécie e de quem a fotografou. Nas trilhas ilustradas, você escolhe o instante de fazer a foto.","That second look is what inspires Ema'ẽ. Each card records the name of the species and its photographer. On the illustrated trails, you decide when to take the shot.")}</p>
 <p>${t('A gente protege aquilo que ama. E só pode amar aquilo que tem a oportunidade de conhecer.','We protect what we love. And we can only love what we get a chance to know.')}</p>`);
}
function contact(){
 const list=['Felipe Peters','Joares May','Alan da Costa'];
 display('panel',`${eyebrow('leaf',"Ema'ẽ")}<h2 id="dialog-title">${t('Feedback e contato','Feedback and contact')}</h2>
 <a class="contact-link" href="mailto:contato@wildlens.com.br">contato@wildlens.com.br</a>
 <a class="btn" href="mailto:contato@wildlens.com.br?subject=Ema%27%E1%BA%BD%20-%20Feedback">${t('Enviar feedback por e-mail','Send feedback by email')}</a>
 <details><summary>${t('Créditos','Credits')}${icon('plus')}</summary>
 ${list.map((author,k)=>`<p><strong>${credit(author)}</strong><br>${[k===0?'Jaguarundi':k===2?t('Rabo-branco-de-garganta-rajada','Scale-throated hermit'):null,...especies.filter(c=>c.author===author).map(c=>t(c.pt,c.en))].filter(Boolean).join(' · ')}</p>`).join('')}
 <p>${t('As paisagens são ilustrações do jogo Trilhas.','The landscapes are illustrations from Trilhas.')}</p>
 <a href="emae/OFL.txt" rel="noopener" target="_blank">Fraunces · DM Sans · SIL Open Font License</a></details>`);
 if(find('#menu').getClientRects().length)opener=find('#menu');
}
function menu(v){
 const button=find('#menu');
 button.setAttribute('aria-expanded',v);
 find('#nav').classList.toggle('open',v);
 button.innerHTML=icon(v?'close':'menu');
 if(v)find('#nav a').focus({preventScroll:true});
}
const actions={
 menu:()=>menu(!find('#nav').classList.contains('open')),
 theme:()=>{dark=!dark;theme();try{localStorage.setItem('wildlens.theme',dark?'dark':'light')}catch{}},
 pack:newPack,unseal,close:()=>modal.close(),
 prevCard:()=>moveTo(currentSlide-many()),nextCard:()=>moveTo(currentSlide+many()),
 earlier:()=>stepCard(-1),later:()=>stepCard(1),
 sample:()=>readCard(currentSlide),zoomCard:()=>readCard(selected,true),returnCard:()=>readCard(selected),
 nextTrail:()=>{scene=(scene+1)%7;showTrail()},prevTrail:()=>{scene=(scene+6)%7;showTrail()},
 cat:()=>lightbox(true),bird:()=>lightbox(false),about,contact
};
surface.addEventListener('click',e=>{
 if(!e.target.closest('#menu')&&find('#nav').classList.contains('open'))menu(false);
 const anchor=e.target.closest('a[href^="#"]');
 if(anchor){
  e.preventDefault();
  const destination=surface.getElementById(anchor.hash.slice(1));
  if(destination){
   destination.tabIndex=-1;
   destination.focus({preventScroll:true});
   destination.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
  }
  return;
 }
 if(e.target.closest('[data-act=login]')){
  e.preventDefault();
  if(modal.open)modal.close();
  window.scrollTo(0,0);
  onEnter();
  return;
 }
 let target=e.target.closest('button'); if(!target)return;
 const {act,card,page}=target.dataset;
 if(card!==undefined){readCard(+card);return}
 if(page!==undefined){moveTo(+page);return}
 if(act==='pt'||act==='en'){
  if(en!==(act==='en')){en=act==='en';setLang?.(act);draw();find('[data-act='+act+']').focus({preventScroll:true})}return;
 }
 actions[act]?.();
});
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&find('#nav').classList.contains('open')){menu(false);find('#menu').focus();return}
 const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(!step||e.altKey||e.metaKey||e.ctrlKey)return;
 if(modal.open){
  if(modal.classList.contains('showcase')){e.preventDefault();stepCard(step)}
  return;
 }
 if(e.target.closest('.gallery')){
  e.preventDefault();moveTo(currentSlide+step*many(),false);
  if(e.target.closest('.rack'))find('.rack').children[currentSlide].focus({preventScroll:true});
 }else if(e.target.closest('.switch')){e.preventDefault();actions[step>0?'nextTrail':'prevTrail']()}
});
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
});
modal.addEventListener('close',()=>{if(modal.open)return;document.documentElement.removeAttribute('data-emae-modal');inPack=false;setScene(null);modal.querySelectorAll('.original').forEach(img=>automatic?.unobserve(img));modal.replaceChildren();if(opener?.isConnected)opener.focus({preventScroll:true});opener=null});
draw();
window.addEventListener('resize',onResize);
return ()=>{
 window.removeEventListener('resize',onResize);
 automatic?.disconnect();
 clearTimeout(timer);
 inPack=false;
 opener=null;
 if(modal.open)modal.close();
 document.documentElement.removeAttribute('data-emae-modal');
};
}
})();
