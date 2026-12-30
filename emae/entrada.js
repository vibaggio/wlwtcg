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
   css.href='emae/entrada.css?v=a08-4-conservacao-2-contas1-semente1-creditos2-rios1-arte1-leitura1-padrao1';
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
 },[fallback,lang]);
 return fallback?React.createElement(Previous,{lang,setLang,onEnter}):React.createElement(React.Fragment,null,
  React.createElement('div',{id:'emae-entrada',ref}),
  scene&&ReactDOM.createPortal(React.createElement(PackEnvelope,scene.props),scene.node));
};

function mountEntry(surface,host,lang,setLang,onEnter,setScene){
 const openAlpha=document.documentElement.dataset.alfa==='aberto';
 // Reutiliza as nove cartas públicas, sem consultar tabelas ou contas.
 const especies=landingGalleryCards.map(c=>({
  pt:c.common_name,en:c.english,latin:c.scientific_name,family:c.family,
  biome:c.primary_biome,status:c.conservation_status,rarity:c.rarity_tier,
  photo:c.image_url,author:c.photographer,position:`${c.focal_x}% ${c.focal_y}%`,
  stats:['mass','length','lifespan'].map(k=>c.attributes[k].value)
 }));
 const area=document.createElement('div');
 area.id='inicio';

 const en=lang==='en',t=(pt,english)=>en?english:pt;
 const accessLabel=openAlpha?t('Jogar agora','Play now'):t('Já tenho convite','I have an invite');
 host.lang=en?'en':'pt-BR';
 let dark=document.documentElement.dataset.theme==='dark';
 // Recorte de papel, com a mesma borda em todos os tamanhos de tela.
 let seed=46;
function rand(){return (seed=seed*16807%2147483647)/2147483647}
let pts='',delta=0;
for(let x=0;x<=2048;x+=2){delta=.91*delta+3*(rand()-.5);let y=21+delta+rand()*5+3.7*Math.sin(x/101)+4*Math.cos(x/160)+1.7*Math.sin(x/31);pts+='L'+x+' '+Math.round(y)}
const edge='<svg viewBox="0 0 2048 44" preserveAspectRatio="none"><path d="M0 44'+pts+'L2048 44Z"/></svg>'
 area.innerHTML=`<svg class="symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<symbol id="leaf" viewBox="0 0 60 60"><path d="M10 48Q4 7 53 6Q55 51 10 48ZM3 56Q24 29 47 12M21 35L22 21M21 35L40 33M33 23L44 22" stroke-width="3.2"/></symbol>
<symbol id="user" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4.1"/><path d="M4.4 21C4.4 11.6 19.6 11.6 19.6 21"/></symbol>
<symbol id="deck" viewBox="0 0 24 24"><rect x="9.4" y="3" width="11.7" height="16.4" rx="2" transform="rotate(10 15.2 11.2)"/><path d="M6.1 6.5 4 7q-2 .5-1.5 2.5l2.7 11q.5 1.6 2.1 1.3l4-.9"/><path d="M12.4 14q-.4-5.9 5.6-6-1.1 5.9-5.6 6Z" stroke-width="1.35"/></symbol>
<symbol id="expand" viewBox="0 0 24 24"><path d="M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5"/></symbol>
<symbol id="cam" viewBox="0 0 24 24"><path d="M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4"/></symbol>
<symbol id="swap" viewBox="0 0 24 24"><path d="M4 8a9 9 0 0 1 15-2l2 3V4m0 5h-5M20 16a9 9 0 0 1-15 2l-2-3v5m0-5h5"/></symbol>
<symbol id="eye" viewBox="0 0 24 24"><path d="M1.6 12s3.8-7 10.4-7 10.4 7 10.4 7-3.8 7-10.4 7S1.6 12 1.6 12Z"/><circle cx="12" cy="12" r="3.4"/></symbol>
<symbol id="pack" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="m4 6 8 4 8-4M4 18h16"/><circle cx="12" cy="11" r="1.6"/></symbol>
<symbol id="foot" viewBox="0 0 24 24" fill="currentColor" stroke="none"><ellipse cx="8.7" cy="5.5" rx="2.35" ry="3.25" transform="rotate(-9 8.7 5.5)"/><ellipse cx="15.3" cy="5.5" rx="2.35" ry="3.25" transform="rotate(9 15.3 5.5)"/><ellipse cx="3.6" cy="10.6" rx="2.15" ry="3" transform="rotate(-22 3.6 10.6)"/><ellipse cx="20.4" cy="10.6" rx="2.15" ry="3" transform="rotate(22 20.4 10.6)"/><path d="M12 10c2.7 0 3.7 3.6 5.7 5.4 2.7 3.6.1 7-3.5 5.7-1.9-.8-3.5-.8-5.4 0-3.6 1.3-6.2-2.1-3.5-5.7C8 13.6 9.3 10 12 10"/></symbol>
<symbol id="bars" viewBox="0 0 24 24"><path d="M2 6h20M2 12h20M2 18h20"/></symbol>
<symbol id="close" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol>
<symbol id="pin" viewBox="0 0 24 24"><path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></symbol>
<symbol id="moon" viewBox="0 0 24 24"><path d="M20.7 14.6A9 9 0 0 1 9.5 3.3a8.8 8.8 0 1 0 11.2 11.3Z"/></symbol>
<symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></symbol>
</defs></svg>
<a class="skip" href="#principal">${t("Ir para o conteúdo","Skip to content")}</a>
<header>
  <div class="wrap bar">
    <a class="brand" href="#inicio" aria-label="${t("Ema'ẽ, início","Ema’ẽ, home")}"><img src="emae/semente.svg" alt="">Ema'ẽ</a>
    <nav id="nav" aria-label="${t("Principal","Main")}">
      <a href="#jogo">${t("O jogo","The game")}</a><a href="#fotografos">${t("Fotógrafos","Photographers")}</a><a href="#conservacao">${t("Conservação","Conservation")}</a>
      <a href="#transparencia">${t("Transparência","Transparency")}</a>
      <button data-act="contact" aria-haspopup="dialog">${t('Contato','Contact')}</button>
      <button class="mobile-access" data-act="login">${t('Entrar','Sign in')}</button>
      <div class="preferences">
        <div class="languages" role="group" aria-label="${t('Idioma','Language')}">
          <button lang="pt-BR" data-act="pt" aria-label="Português" aria-pressed="${!en}">PT</button>
          <button lang="en" data-act="en" aria-label="English" aria-pressed="${en}">EN</button>
        </div>
        <button class="round" id="theme"></button>
      </div>
    </nav>
    <button class="login access outline" data-act="login"><svg aria-hidden="true"><use href="#user"/></svg>${t("Entrar","Sign in")}</button>
    <button id="menu" class="round" aria-label="Menu" aria-expanded="false" aria-controls="nav"><svg aria-hidden="true"><use href="#bars"/></svg></button>
  </div>
</header>
<main id="principal">
  <section class="hero" id="capa" aria-labelledby="slogan">
    <div class="hero-pic"><img fetchpriority="high" src="brand/naturalismo/rabo-branco.webp" alt="${t("Um rabo-branco-de-garganta-rajada, pousado num galho, de bico curvo e duas longas pontas brancas na cauda.","A scale-throated hermit perched on a branch, its bill curved and its tail ending in two long white tips.")}"></div>
    <div class="wrap cover">
      ${openAlpha?`<a class="alpha-link" href="#participar">${t('Alfa Aberto','Open Alpha')} <span aria-hidden="true">↓</span></a>`:''}
      <h1 id="slogan"><span>${t("que tudo aquilo que","may everything")}</span> <span>${t("a gente coleciona aqui,","we collect here")}</span> <span>${t("continue vivo lá fora","live on in the wild")}</span></h1>
      <p>${t("Um jogo de cartas e expedições fotográficas pela natureza brasileira, pra quem já parou no meio de uma conversa e disse","A game of cards and photo expeditions through Brazil’s wild places, for anyone who’s ever stopped mid-sentence to say")} <q>${t("olha ali!","look over there!")}</q></p>
      <div class="actions"><a href="#jogo" class="btn gold"><svg aria-hidden="true"><use href="#deck"/></svg>${t("Conhecer o jogo","Explore the game")}</a><a class="under purpose" href="#conservacao">${t("O que nos move","Why we’re here")}</a></div>
    </div>
    <div class="wrap creditline">
      <button id="covercredit" data-zoom="capa" aria-haspopup="dialog" aria-label="${t("Ampliar fotografia de Alan da Costa","Enlarge photo by Alan da Costa")}">
        <span><strong>${t("Rabo-branco-de-garganta-rajada","Scale-throated hermit")}</strong><small><svg aria-hidden="true"><use href="#cam"/></svg>Alan da Costa</small></span>
        <span class="round"><svg aria-hidden="true"><use href="#expand"/></svg></span>
      </button>
    </div>
    <div class="tear" aria-hidden="true">${edge}</div>
  </section>
  <section id="jogo" class="paperblock" aria-labelledby="albumTitle">
    <div class="wrap duo collection">
      <div id="display"></div>
      <div class="copy">
        <div class="over"><svg aria-hidden="true"><use href="#deck"/></svg>${t("Cartas colecionáveis","Collectible cards")}</div>
        <h2 id="albumTitle">${t("“Essa eu ainda","“I haven’t got")}<br>${t("não tenho!”","this one yet!”")}</h2>
        <p>${t("Você reconhece as pintas antes de ler o nome. É ele, o gato-maracajá que faltava na sua página da Mata Atlântica. E agora, pra quem você vai mostrar primeiro?","You recognize the spots before you read the name. It’s the margay, the one missing from your Atlantic Forest page. Who will you show first?")}</p>
        <p>${t("Todo dia tem dois pacotes grátis no Ema'ẽ. Dá pra guardar até quatro. Aos poucos, as fotos vão ocupando os álbuns dos biomas brasileiros. E se vier uma repetida? Pode ser justamente a que falta pra um amigo.","Get two free packs every day in Ema'ẽ. You can save up to four. Photo by photo, you fill albums from across Brazil’s biomes. Another copy? It could be just the card a friend has been looking for.")}</p>
        <button class="btn pine" data-act="pack" aria-haspopup="dialog"><svg aria-hidden="true"><use href="#pack"/></svg>${t("Espiar um pacote","Peek inside a pack")}</button><button id="moreart" class="under" aria-haspopup="dialog">${t("Ver outras capas","See other covers")}</button>
      </div>
    </div>
    <div class="wrap play">
      <div>
        <h3>${t("Quando as cartas vão pra mesa","When the cards hit the table")}</h3>
        <div id="modes"></div>
        <button id="rivers" type="button" aria-haspopup="dialog" hidden>
          <span><small>${t('Novidades do alfa','New in the alpha')}</small>Rios de Dentro</span>
          <span aria-hidden="true">↗</span>
        </button>
        <button class="under" id="gallery" aria-haspopup="dialog">${t('Folhear a galeria de cartas','Browse the card gallery')}</button>
      </div>
      <div class="playart" id="playart"></div>
    </div>
  </section>
  <section id="fotografos" aria-labelledby="authorsTitle">
    <div class="wrap">
      <h2 id="authorsTitle">${t("Fotógrafos","Photographers")}</h2>
      <div id="bylines"></div>
    </div>
  </section>
  <section id="conservacao" aria-labelledby="cons-title">
    <div class="wrap">
      <div class="over"><svg aria-hidden="true"><use href="#leaf"/></svg>${t("Projetos de conservação","Conservation projects")}</div>
      <h2 id="cons-title">${t("A gente protege aquilo que ama.","We protect what we love.")} <span>${t("E só pode amar aquilo que tem a oportunidade de conhecer.","And we can only love what we have the chance to know.")}</span></h2>
      <p class="intro">${t("É por isso que a gente fez o Ema'ẽ. A primeira vez que você vê um bicho pode ser numa carta. Daí vem a vontade de saber onde ele vive, o que ameaça aquele lugar e quem dedica a vida a cuidar dele.","That’s why we made Ema'ẽ. You might first meet an animal on a card. Then you start wondering where it lives, what threatens that place and who’s spending a lifetime caring for it.")}</p>
      <div class="projects">
        <article id="felinos" tabindex="-1">
          <button class="print" data-zoom="jaguarundi" aria-label="${t("Ampliar fotografia do jaguarundi, de Felipe Peters","Enlarge jaguarundi photo by Felipe Peters")}" aria-haspopup="dialog"></button>
          <small>${t("Jaguarundi · Foto de Felipe Peters","Jaguarundi · Photo by Felipe Peters")}</small>
          <h3>Felinos do Pampa</h3>
          <p>${t("O gato-maracajá da carta e o jaguarundi desta foto têm algo em comum. As duas espécies vivem no Pampa. E as duas fotos são de Felipe Peters, um dos idealizadores do Felinos do Pampa. A equipe estuda esses animais e trabalha com famílias da zona rural pra que todos possam dividir o mesmo território.","The margay on the card and the jaguarundi in this photo both live in the Pampa. Both photos are by Felipe Peters, who helped start Felinos do Pampa. The team studies wild cats and works with rural families to find ways to share the same land.")}</p>
          <a class="under" href="https://procarnivoros.org.br/projeto/grupo-de-trabalho-do-gato-do-mato-grande-no-leste-geo%EF%AC%80roys-cat-working-group-east-gcwg-east-acoes-de-conservacao-em-um-hotspot-global-para-felinos-selvagens/" rel="noopener noreferrer" target="_blank">${t("Conhecer o projeto no Pró-Carnívoros","Meet the project at Pró-Carnívoros")}</a>
        </article>
        <article id="antas" tabindex="-1">
          <button class="print" data-zoom="anta" aria-label="${t("Ampliar fotografia da anta, de Joares May","Enlarge tapir photo by Joares May")}" aria-haspopup="dialog"></button>
          <small>${t("Anta · Foto de Joares May","Lowland tapir · Photo by Joares May")}</small>
          <h3>${t("Por onde anda a anta?","Where do tapirs go?")}</h3>
          <p>${t("Na foto de Joares May, a anta atravessa um trecho alagado. E quando o caminho cruza uma estrada? Com pegadas e dados de GPS, a equipe da Iniciativa Nacional para a Conservação da Anta Brasileira, do IPÊ, mapeia as rotas das antas. Também estuda os atropelamentos nas rodovias de Mato Grosso do Sul.","In this photo by Joares May, a tapir wades across a flooded field. What if its path takes it across a road? IPÊ’s Lowland Tapir Conservation Initiative uses footprints and GPS data to map tapir movements. The team also studies vehicle collisions on highways in Mato Grosso do Sul.")}</p>
          <a class="under" href="https://ipe.org.br/projetos/pantanal-e-cerrado/iniciativa-nacional-para-a-conservacao-da-anta-brasileira/" rel="noopener noreferrer" target="_blank">${t("Conhecer a iniciativa no IPÊ","Meet the initiative at IPÊ")}</a>
        </article>
      </div>
      <p class="invite">${t("Trabalha com conservação e quer contar o que acontece em campo?","Working in conservation and want to share a story from the field?")} <a class="under" href="mailto:contato@wildlens.com.br?subject=Projeto%20de%20conserva%C3%A7%C3%A3o">${t("Escreva pra gente","Write to us")}</a>.</p>
    </div>
  </section>
  <section id="transparencia" aria-label="${t('Transparência','Transparency')}">
    <div class="wrap"><emae-contas lang="${host.lang}"></emae-contas></div>
  </section>
  <section id="final" aria-labelledby="closeTitle">
    <div class="wrap">
      <h2 id="closeTitle">${t("Amanhã, quando passar pela árvore de sempre, dá mais uma olhada.","Tomorrow, as you walk past that same old tree, take another look.")}</h2>
      <div class="entry-actions"><button class="btn gold play-now" data-act="login"><svg aria-hidden="true"><use href="#user"/></svg>${accessLabel}</button>
      <emae-instalar capa lang="${host.lang}" hidden></emae-instalar></div>
      ${openAlpha?`<aside id="participar" tabindex="-1" aria-labelledby="alpha-title">
        <h3 id="alpha-title">${t('Como foi sua primeira saída a campo?','How was your first field trip?')}</h3>
        <p>${t('Em algum momento bateu aquela dúvida de onde clicar? Conta pra gente em','Was there a moment when you wondered what to do next? Tell us about it in')} <strong>${t('Mais → Feedback e contato','More → Feedback and contact')}</strong>.</p>
        <p>${t('Se puder, diga em que tela estava e o que tentou fazer. Isso já ajuda muito.','If you can, include the screen you were on and what you tried to do. That really helps.')}</p>
        <p>${t('Nesta etapa, o jogo é para quem tem 18 anos ou mais.','At this stage, the game is for people aged 18 or older.')}</p>
        <button class="under" data-act="login">${t('Entrar ou consultar os termos','Sign in or read the terms')}</button>
      </aside>`:`<small>${t("Alfa fechado · Em fase de testes","Closed alpha · Testing in progress")}</small>`}

      <details id="privacidade"><summary>${t('Acesso e privacidade','Access and privacy')}</summary><p>${privacy()}</p></details>
      <a class="under" href="#inicio">${t('Voltar ao topo','Back to top')}</a>
    </div>
  </section>
</main>

<dialog id="reader" aria-labelledby="modal-title"><button id="dismiss" class="round" aria-label="${t("Fechar","Close")}"><svg aria-hidden="true"><use href="#close"/></svg></button><div id="sheet"></div></dialog>
`;
 surface.append(area);
const biomeLabel=n=>en?({'Amazônia':'Amazon','Mata Atlântica':'Atlantic Forest'}[n]||n):n;
const credits={'Felipe Peters':'peters.felipe','Joares May':'mayjoares'};
const credit=(n,prefix='© ')=>credits[n]?`<a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/${credits[n]}/">${prefix}${n}</a>`:prefix+n;
function theme(){
 document.documentElement.dataset.theme=dark?'dark':'light';
 host.dataset.theme=dark?'dark':'light';
 const btn=$('#theme'); if(!btn)return;
 btn.innerHTML=icon(dark?'sun':'moon');
 btn.title=dark?t('Ativar modo claro','Use light mode'):t('Ativar modo escuro','Use dark mode');
 btn.setAttribute('aria-label',btn.title);
}
function privacy(){
 if(openAlpha)return t('Antes de jogar, você vai ler os termos de uso e o acordo de confidencialidade. Você pode compartilhar suas descobertas públicas. Mantenha em sigilo os recursos ainda não lançados e as informações internas do teste. Para jogar, declare que tem 18 anos ou mais. Use seu e-mail para entrar e recuperar a conta. A política de privacidade está na tela de acesso.','Before playing, you’ll see the terms of use and confidentiality agreement. You can share your public discoveries. Please keep unreleased features and internal test information private. To play, declare that you are 18 or older. Use your email to sign in and recover your account. The privacy policy is on the sign-in screen.');
 return t('O teste é fechado e exige um termo de confidencialidade. Seu e-mail serve para acessar e recuperar a conta. Antes de jogar, o jogo pede sua data de nascimento e seu país. Os termos de uso e a política de privacidade estão na tela de acesso.','The closed test requires a confidentiality agreement. Your email is used to sign in and recover your account. The game asks for your date of birth and country before you play. Terms of use and privacy information are on the sign-in screen.');
}
const themes={'Amazônia':'canopy','Mata Atlântica':'atlantic','Pantanal':'river','Cerrado':'savanna','Pampa':'grassland'};
function stat(i){
 const [m,l,y]=especies[i].stats;
 const fmt=(v)=>Number(v.toPrecision(3)).toLocaleString(en?'en-US':'pt-BR',{maximumFractionDigits:2});
 return [[t('Massa','Mass'),fmt(m<0.1?m*1000:m),m<0.1?'g':'kg'],[t('Comp.','Length'),fmt(l),'cm'],[t('Vida','Life'),fmt(y),t('anos','yrs')]];
}
function status(c){return c.status==='Vulneravel'?['VU',t('Vulnerável','Vulnerable')]:c.status==='Quase ameacada'?['NT',t('Quase ameaçada','Near threatened')]:['LC',t('Pouco preocupante','Least concern')]}
function contact(){
 const list=['Felipe Peters','Joares May','Alan da Costa'];
 display('simple',`<h2 id="modal-title">${t('Feedback e contato','Feedback and contact')}</h2>
 <a class="contact-link" href="mailto:contato@wildlens.com.br">contato@wildlens.com.br</a>
 <a class="btn pine" href="mailto:contato@wildlens.com.br?subject=Ema%27%E1%BA%BD%20-%20Feedback">${t('Enviar feedback por e-mail','Send feedback by email')}</a>
 <details><summary>${t('Créditos','Credits')}</summary>
 ${list.map((author,k)=>`<p><strong>${credit(author)}</strong><br>${[k===0?'Jaguarundi':k===2?t('Rabo-branco-de-garganta-rajada','Scale-throated hermit'):null,...especies.filter(c=>c.author===author).map(c=>t(c.pt,c.en))].filter(Boolean).join(' · ')}</p>`).join('')}
 <p>${t('As paisagens são ilustrações do jogo Trilhas.','The landscapes are illustrations from Trilhas.')}</p>
 <p>${t('Os projetos de conservação são indicações editoriais. As fontes estão na seção de cada projeto.','The conservation projects are editorial selections. Sources are linked beside each story.')}</p>
 <a href="emae/OFL.txt" rel="noopener" target="_blank">Fraunces · DM Sans · SIL Open Font License</a></details>`);

}
const $=s=>area.querySelector(s), $$=s=>[...area.querySelectorAll(s)];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const nav=$('#nav'), toggle=$('#menu');
function menu(open){
 nav.classList.toggle('visible',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.innerHTML=icon(open?'close':'bars');
}
toggle.onclick=()=>{const open=!nav.classList.contains('visible');menu(open);if(open)nav.querySelector('a').focus({preventScroll:true})};
area.addEventListener('click',event=>{if(nav.classList.contains('visible')&&!event.composedPath().includes(toggle))menu(false)});
area.addEventListener('focusin',event=>{if(nav.classList.contains('visible')&&!event.target.closest('header'))menu(false)});
area.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&nav.classList.contains('visible')){menu(false);toggle.focus()}
});

theme();
const media={
 capa:'brand/naturalismo/rabo-branco.webp',jaguarundi:'brand/naturalismo/jaguarundi.webp',
 gato:'assets/landing/gato-maracaja.webp',ave:'assets/landing/beija-flor.webp',
 anta:'assets/landing/anta.webp',carcara:'assets/landing/carcara.webp',jiboia:'assets/landing/jiboia.webp',
 arara:'brand/packs/arara-fechado-v1.webp',felidae:'brand/packs/felidae-fechado-v2.webp',pampa:'brand/packs/pampa-fechado-v2.webp'
};
// O texto editorial é independente dos atributos das cartas, lidos da galeria.
const photos={
 capa:{name:t("Rabo-branco-de-garganta-rajada","Scale-throated hermit"),who:"Alan da Costa",box:[0, 0, 1000, 667],size:[1000, 667],
  alt:t("Um beija-flor pousado num galho, com as duas penas brancas compridas da cauda em destaque.","A hummingbird perched on a branch, showing its long white tail feathers."),
 },
 jaguarundi:{name:"Jaguarundi",who:"Felipe Peters",box:[0, 0, 1000, 667],size:[1000, 667],
  alt:t("Um gato-mourisco de pelagem escura olha diretamente para a câmera.","A dark jaguarundi looks straight at the camera."),
 },
 gato:{name:t(especies[1].pt,especies[1].en),who:"Felipe Peters",box:[24, 166, 1060, 713],size:[1113, 1536],art:"reserva",label:"Guardiãs da mata",
  alt:t("O gato-maracajá espreita entre ramos e folhas iluminados pelo sol.","A margay looks out between sunlit leaves and twigs."),
 },
 anta:{name:t(especies[0].pt,especies[0].en),who:"Joares May",box:[34, 110, 832, 570],size:[900, 1260],art:"legado",label:"Entre copas",
  alt:t("Uma anta de perfil caminha na água entre touceiras de capim.","A tapir wades through water between clumps of grass."),
 },
 ave:{name:t(especies[2].pt,especies[2].en),who:"Alan da Costa",box:[68, 153, 975, 787],size:[1125, 1536],art:"ceu",label:"Céu nas asas",
  alt:t("Um beija-flor de peito azul e cabeça verde se equilibra num galho fino.","A green-headed hummingbird with a blue breast balances on a twig."),
 },
 jiboia:{name:t(especies[7].pt,especies[7].en),who:"Joares May",box:[34, 110, 832, 570],size:[900, 1260],art:"micelio",label:"Micélio",
  alt:t("Jiboia entre galhos e folhas secas, com a cabeça erguida à direita.","A boa among dry leaves and branches, head raised on the right."),
 },
 carcara:{name:t(especies[5].pt,especies[5].en),who:"Joares May",box:[34, 110, 832, 570],size:[900, 1260],art:"guara",label:"Guará de papel",
  alt:t("Carcará de asas abertas em pleno voo contra um céu azul.","A caracara in flight, wings spread against a blue sky."),
 },
};
const album=['anta','gato','ave','furao','gaviao','carcara','ema','jiboia','graxaim'];
const sample=['gato','anta','ave','jiboia','carcara'];
function photo(k,full=false){
 const entry=photos[k];
 if(!entry){
  const c=especies[album.indexOf(k)];
  return `<span class="photo remote" role="img" aria-label="${t(c.pt,c.en)}">
   <img src="brand/trilhas/${themes[c.biome]}.webp" alt="">
   <span>${t('Ilustração do bioma','Biome illustration')}</span>
   <img class="original" referrerpolicy="no-referrer" style="object-position:${c.position}" alt="" data-original="${c.photo}" src="${globalThis.EmaeMedia?.url(c.photo,full?'ampliacao':'carta')||c.photo}"></span>`;
 }
 const {alt,box,size:[w,h]}=entry;
 const style=full?`style="aspect-ratio:${box[2]}/${box[3]};max-width:${62*box[2]/box[3]}svh"`:'';
 return `<span class="photo" role="img" aria-label="${alt}" ${style}><svg aria-hidden="true" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid ${full?'meet':'slice'}"><image href="${media[k]}" width="${w}" height="${h}"/></svg></span>`;
}
function card(k){
 const idx=album.indexOf(k),c=especies[idx],name=t(c.pt,c.en);
 return `<span class="card" data-model="herbario" style="--n:${Math.min(8.2,147/name.length)}cqw">
  <span class="mast">${biomeLabel(c.biome)}</span>${photo(k)}
  <span class="data"><strong class="species">${name}</strong>
   <span class="taxonomy"><i class="sciname">${c.latin}</i><b>${c.family}</b><span>${status(c)[0]}</span></span>
   <span class="attributes">${stat(idx).map(([label,value,unit])=>`<span><small>${label}</small><b>${value}</b>${unit}</span>`).join('')}</span>
  </span><span class="signature"><span class="word">Ema'ẽ</span><span class="by">${c.author}</span></span></span>`;
}
function back(k){
 const {art='reserva',label='Guardiãs da mata'}=photos[k]||{};
 return `<img class="back" alt="${t('Verso','Card back')} ${label}" src="emae/versos/artes/mini/${art}.webp">`;
}
function envelope(file,alt){
 return `<span class="packet" data-cover="${file}"><img alt="${alt}" src="${media[file]}"><span class="ea-pack-band emae-word"><svg aria-hidden="true" viewBox="0 0 720 1000"><image href="emae/semente.svg" width="720" height="1000"/></svg>Ema'ẽ</span></span>`;
}
$('#display').innerHTML=`<button data-packet class="fan" aria-haspopup="dialog" aria-label="${t('Espiar o pacote de demonstração','Preview the sample pack')}">${back('gato')}${card('carcara')}${envelope('arara',t('Envelope com uma arara-azul e um lacre dourado','Pack with a hyacinth macaw and a gold seal'))}</button>`;
const modes=[
 [t("Super Trunfo","Top Trumps"),t("A anta parece uma aposta segura. Até a rodada pedir o animal mais leve. Aí, a carta que você queria na mão era a do beija-flor. Nos Desafios, dá pra testar suas escolhas em partidas com outras pessoas.","The tapir seems a safe bet. Until the round calls for the lightest animal. Suddenly you wish you had that hummingbird. In Challenges you can try your picks against other players."),card('anta')+card('ave'),t("Anta, de Joares May · Beija-flor, de Alan da Costa","Tapir by Joares May · Hummingbird by Alan da Costa")],
 ["Equilíbrio",t("Um quati precisa de resgate. Que cartas você usaria? Jogue contra o computador ou em dupla com ele. Os baralhos prontos agora incluem as 55 espécies. Experimente Rastros e Abrigos no Acervo misto e abra o manual na mesa para descobrir como combinar duas cartas.","A coati needs rescuing. Which cards would you play? Challenge the computer or team up with it. The starter decks now feature all 55 species. Try Rastros and Abrigos in Acervo misto and open the guide at the table to learn how to pair two cards."),card('jiboia')+card('gato'),t("Jiboia, de Joares May · Gato-maracajá, de Felipe Peters","Boa by Joares May · Margay by Felipe Peters")],
 ["Quiz",t("Um beija-flor pesa mais ou menos que uma moeda? Se já bateu a vontade de pesquisar, você vai gostar do Quiz. Cada rodada traz perguntas sobre a fauna e explica as respostas, inclusive as que você acertou no chute.","Does a hummingbird weigh more or less than a coin? If you’re already itching to look it up, try the Quiz. Each round explains the answers, even the ones you guessed right."),card('ave')+card('carcara'),t("Beija-flor, de Alan da Costa · Carcará, de Joares May","Hummingbird by Alan da Costa · Caracara by Joares May")],
 [t("Enciclopédia","Encyclopedia"),t("Uma carta difícil de conseguir no jogo pode trazer um bicho comum na natureza. Pra saber se a espécie corre risco de desaparecer, vale consultar a ficha dela na Enciclopédia. É ali que dá pra conhecer melhor o animal da sua foto.","A hard-to-find card might show an animal that’s common in the wild. Check the species entry in the Encyclopedia to see whether it’s threatened and learn more about the animal in your photo."),card('anta')+card('gato'),t("Anta, de Joares May · Gato-maracajá, de Felipe Peters","Tapir by Joares May · Margay by Felipe Peters")],
 [t("Coleção e visuais","Collection and styles"),t("Escolha um verso para sua carta favorita. Em Luz de Campo e Rios de Dentro, as fotos que você faz, os quizzes e os álbuns também rendem novos visuais para usar no jogo.","Choose a back for your favorite card. In Luz de Campo and Rios de Dentro, taking photos, playing quizzes and filling albums also earn you new ways to personalize the game."),back('anta')+back('gato'),t("Versos Entre copas e Guardiãs da mata","Entre copas and Guardiãs da mata card backs")]
];
function pickMode(n){
 $('#playart').innerHTML='<figure><button class="spread" data-packet data-start="'+[1,3,2,1,0][n]+'" aria-haspopup="dialog" aria-label="'+t('Ver as cartas e experimentar os versos','See the cards and try the backs')+'">'+modes[n][2]+'</button><figcaption>'+modes[n][3]+'</figcaption></figure>'
}
$('#modes').innerHTML=modes.map(([name,body],i)=>'<details '+(!i?'open':'')+'><summary>'+name+'</summary><p>'+body+'</p></details>').join('');
const folds=$$('#modes details');
folds.forEach((d,i)=>{d.addEventListener('toggle',()=>{
 if(d.open){folds.forEach(o=>{if(o!==d)o.open=false});pickMode(i)}
})});
pickMode(0);
$('#bylines').innerHTML=['ave','gato','jiboia'].map(key=>{
 const {who,name}=photos[key],account=credits[who];
 const social=account?`<a class="under" href="https://www.instagram.com/${account}/" target="_blank" rel="noopener noreferrer" aria-label="Instagram · ${who} (@${account})">@${account} <span aria-hidden="true">↗</span></a>`:'';
 return `<figure><button class="print" aria-haspopup="dialog" data-zoom="${key}" aria-label="${t('Ampliar foto de ','Enlarge photo by ')}${who} · ${name}"></button><figcaption><h3>${who}</h3>${social}</figcaption></figure>`;
}).join('');
$$('.print').forEach(b=>{b.innerHTML=photo(b.dataset.zoom)+'<span class="round">'+icon('expand')+'</span>'});

const dialog=$('#reader'),sheet=$('#sheet');
let opener=null;
function display(type,html){
 if(!dialog.open)opener=surface.activeElement;
 dialog.className=type;
 sheet.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 document.documentElement.setAttribute('data-emae-modal','');
 dialog.scrollTop=0;
 $('#dismiss').focus({preventScroll:true});
}
function clear(){
 document.documentElement.removeAttribute('data-emae-modal');
 sheet.replaceChildren();
}
$('#dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
dialog.addEventListener('close',()=>{
 if(!dialog.open&&host.isConnected&&area.isConnected){
  clear();setScene(null);
  opener?.focus({preventScroll:true});
  opener=null;
 }
});
// Só há uma foto externa quando o visitante pede uma carta sem cópia local.
sheet.addEventListener('error',e=>{
 const img=e.target;
 if(img.matches('img.original[data-original]') && img.getAttribute('src')!==img.dataset.original){
  img.src=img.dataset.original;
 }
},true);
sheet.addEventListener('load',e=>{
 if(e.target.matches('img.original'))e.target.parentNode.classList.add('loaded');
},true);
const other={capa:'ave',ave:'capa',jaguarundi:'gato',gato:'jaguarundi',jiboia:'carcara',carcara:'anta',anta:'jiboia'};
function zoom(k,backToCard){
 const info=photos[k], c=especies[album.indexOf(k)];
 const name=info?.name||t(c.pt,c.en),who=info?.who||c.author;
 display('lightbox',`<figure>${photo(k,true)}<figcaption><h2 id="modal-title">${name}</h2>
 <small>${t('Fotografia de ','Photo by ')}${credit(who,'')}</small>${!info&&c?.latin?`<p>${c.latin}</p>`:''}
 ${backToCard?`<button class="under nextphoto" data-act="returnCard">${icon('deck')}${t('Voltar à carta','Back to card')}</button>`:
 `<button class="under nextphoto">${icon('cam')}${t('Outra foto de ','Another photo by ')}${who}</button>`}</figcaption></figure>`);
 $('.nextphoto').onclick=backToCard||(()=>{zoom(other[k]);$('.nextphoto').focus({preventScroll:true})});
}
// Só o catálogo editorial local. Não consultar conta, preços ou saldo na capa.
const rivers=$('#rivers');
if(window.EmaeRios?.register&&window.FieldRewards?.fields){
 const goals=[],shop=Object.fromEntries(Object.keys(window.FieldRewards?.fields||{}).map(key=>[key,[]]));
 window.EmaeRios.register((slot,id,pt,eng,to,a,b)=>goals.push({id,name:t(pt,eng),note:t(a,b)}),shop);
 const offers=Object.values(shop).flat().map(([id,pt,eng])=>({id,name:t(pt,eng)}));
 const art=[['rio-seis','encontro'],['rio-mapa','mapa'],['rio-linho','linho'],['rio-ladrilho','cais']];
 rivers.hidden=false;
 rivers.onclick=()=>{
  display('river-book',`
   <div class="river-head"><small>${t('Visuais do alfa','Alpha cosmetics')}</small><h2 id="modal-title">Rios de Dentro</h2></div>
   <div class="river-art" aria-hidden="true"></div>
   <div class="river-picks" role="group" aria-label="${t('Prévia das artes','Preview artwork')}"></div>
   <div class="river-label" aria-live="polite" aria-atomic="true"><strong></strong><p></p></div>
   <details class="river-goals"><summary>${t('Como ganhar os dez visuais','How to earn all ten cosmetics')}</summary><ul></ul></details>
   <details class="river-shop"><summary>${t('Quatro opções na Loja','Four options in the shop')}</summary><p></p><ul></ul></details>`);
  const buy=t('Disponível na Loja com Pétalas, para contas com acesso a compras.','Available for Petals in the shop for accounts with purchase access.');
  $('.river-shop p').textContent=buy;
  for(const item of [...goals,...offers]){
   const li=document.createElement('li'),name=document.createElement('strong');
   name.textContent=item.name;
   li.append(name);
   if(item.note)li.append(document.createTextNode(item.note));
   $(item.note?'.river-goals ul':'.river-shop ul').append(li);
  }
  const picks=$('.river-picks');
  for(const [id,pattern] of art){
   const item=[...goals,...offers].find(x=>x.id===id);
   if(!item)continue;
   const b=document.createElement('button');
   b.type='button';
   b.setAttribute('aria-label',item.name);
   b.setAttribute('aria-pressed','false');
   b.style.setProperty('--pattern','url("'+new URL('emae/rios/'+pattern+'.svg',document.baseURI).href+'")');
   b.onclick=()=>{
    for(const other of picks.children)other.setAttribute('aria-pressed',String(b===other));
    $('.river-art').style.setProperty('--pattern',b.style.getPropertyValue('--pattern'));
    $('.river-art').classList.toggle('tiles',pattern==='cais');
    $('.river-label strong').textContent=item.name;
    $('.river-label p').textContent=item.note||buy;
   };
   picks.append(b);
  }
  picks.firstElementChild?.click();
 };
}
function openPack(){
 display('packet',`<div class="pack-stage wl-opening-stage"></div>
 <div class="pack-copy"><div class="over">${t('Pacote de amostra','Sample pack')}</div>
 <h2 id="modal-title">${t('Qual será a primeira?','Which one will it be?')}</h2>
 <button class="btn pine" data-act="unseal">${icon('pack')}${t('Revelar as cartas','Reveal the cards')}</button>
 <small>${t('As cartas da demonstração não vão para o seu álbum.','Sample cards aren’t added to your album.')}</small></div>`);
 const node=$('.pack-stage'),button=$('[data-act=unseal]');
 const onBegin=()=>{button.disabled=true};
 const onReveal=()=>{
  if(!dialog.open||!node.isConnected)return;
  setScene(null);preview(0);
  $('#next').focus({preventScroll:true});
 };
 if(typeof PackEnvelope==='function')setScene({node,props:{lang,onBegin,onReveal}});
 else node.hidden=true;
 button.onclick=()=>{
  const trigger=node.querySelector('.wl-envelope-trigger');
  if(trigger)trigger.click();
  else onReveal();
 };
}
function preview(pos,order=sample){
 const inPack=order===sample;
 display('demo'+(inPack?' preview-card':''),`<div id="sample"><div class="full-card">
  <button id="holder" aria-label="${t('Virar a carta','Flip card')}"><span id="flip"></span></button>
  <div class="card-tools"><button id="scan">${icon('swap')}<span></span></button>
  <button data-act="zoomCard">${icon('expand')}${t('Ampliar foto','Enlarge photo')}</button></div></div>
  <div><div id="counter" class="over progress" aria-live="polite"></div>
  <div id="record" aria-live="polite"></div><a id="outside" class="under" hidden></a>
  <div class="tools"><button id="last" class="btn outline">${t('Anterior','Previous')}</button>
  <button id="next" class="btn pine"></button></div>
  ${inPack?`<small id="demo-note">${t('Demonstração · As cartas ficam só nesta prévia.','Preview only · These cards stay in the demo.')}${openAlpha?'':t(' O Alfa Fechado é por convite.',' The closed alpha is by invitation only.')}</small>`:''}</div></div>`);
 const front=$('#flip'),prev=$('#last'),next=$('#next'),record=$('#record'),outside=$('#outside');
 function description(turn){
  const k=order[pos],c=especies[album.indexOf(k)],info=photos[k];
  const title=turn?(info?.label||'Guardiãs da mata'):t(c.pt,c.en);
  const rarity={rara:t('Rara','Rare'),comum:t('Comum','Common'),incomum:t('Incomum','Uncommon')}[c.rarity];
  const details=`<dl>${[[t('Família','Family'),c.family],[t('Bioma','Biome'),biomeLabel(c.biome)],[t('Conservação','Status'),status(c)[1]+' ('+status(c)[0]+')'],[t('Raridade','Rarity'),rarity]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const story=t('Escolha o verso que quiser usar na sua coleção. Do outro lado, a foto e os atributos da sua carta continuam os mesmos.','Pick a back for your collection. The photo and the card’s attributes stay the same.');
  record.innerHTML=`<h2 id="modal-title">${title}</h2>
   ${turn?`<p class="sample-text">${story}</p>`:inPack?'':details}
   <small>${turn?t("Verso colecionável de Ema'ẽ","Ema'ẽ collectible back"):c.latin+t(' · Foto de ',' · Photo by ')+credit(c.author,'')}</small>`;
  outside.hidden=turn||!['gato','anta'].includes(k);
  outside.href=k==='gato'?'#felinos':'#antas';
  outside.textContent=k==='gato'?t('Quem estuda o gato-maracajá?','Who studies margays?'):t('Quem acompanha as antas?','Who tracks tapirs?');
  $('#scan span').textContent=turn?t('Ver a frente','See front'):t('Ver o verso','See back');
  $('#holder').setAttribute('aria-pressed',String(turn));
 }
 function draw(){
  const k=order[pos],finished=inPack&&pos===order.length-1;
  front.classList.remove('turned');
  front.innerHTML=card(k)+back(k);
  $('#counter').textContent=(inPack?t('Pacote de amostra','Sample card'):t('Galeria','Gallery'))+' · '+(pos+1)+' / '+order.length;
  prev.disabled=inPack&&pos===0;
  next.textContent=finished?accessLabel:t('Próxima carta','Next card');
  next.dataset.act=finished?'login':'later';
  if(finished)next.setAttribute('aria-describedby','demo-note');
  else next.removeAttribute('aria-describedby');
  next.classList.toggle('play-now',finished);
  description(false);
 }
 $('#scan').onclick=$('#holder').onclick=()=>description(front.classList.toggle('turned'));
 $('[data-act=zoomCard]').onclick=()=>zoom(order[pos],()=>{preview(pos,order);$('[data-act=zoomCard]').focus({preventScroll:true})});
 prev.onclick=()=>{pos=(pos+order.length-1)%order.length;draw();if(prev.disabled)next.focus({preventScroll:true})};
 next.onclick=e=>{if(next.dataset.act==='later'){e.stopPropagation();pos=(pos+1)%order.length;draw()}};
 draw();
}
$('#gallery').onclick=()=>preview(0,album);
$('#moreart').onclick=()=>{
 display('artproof',`<div class="over">${t('Pacotes em preparação','Upcoming packs')}</div>
 <h2 id="modal-title">${t('Felidae e Pampa','Felidae and Pampa')}</h2>
 <div class="proof">${envelope('felidae',t('Pacote Felidae com uma onça-pintada entre folhas','Felidae pack with a jaguar among leaves'))}
 ${envelope('pampa',t('Pacote Pampa com um veado nos campos do sul','Pampa pack with a deer on the grasslands'))}</div>
 <p>${t('Uma família de bichos ou um lugar inteiro? Pra quem coleciona felinos, a onça-pintada dá as boas-vindas. Pra quem prefere os campos do Sul, o convite vem do Pampa.','A family of animals or an entire landscape? A jaguar welcomes cat collectors. If you love the southern grasslands, the invitation comes from the Pampa.')}</p>
 <small>${t('Prévias das capas · Estes pacotes ainda não estão disponíveis.','Cover previews · These packs aren’t available yet.')}</small>`);
};
// As setas percorrem a galeria sem acionar o acesso ao chegar à última carta.
area.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(!step)return;
 if(dialog.open&&$('#sample')){
  e.preventDefault();
  const action=$(step<0?'#last':'#next');
  if(action.dataset.act!=='login')action.click();
 }
});
function navigate(target){
 if(target.id==='transparencia')target.querySelector('emae-contas')?.reveal?.();
 opener=null;
 if(dialog.open){
  dialog.close();
  // A navegação deve poder rolar antes do evento assíncrono de fechamento.
  document.documentElement.removeAttribute('data-emae-modal');
 }
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
area.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link){
  e.preventDefault();
  const target=surface.getElementById(link.hash.slice(1));
  if(target)navigate(target);
  return;
 }
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.zoom){zoom(b.dataset.zoom);return}
 if(b.dataset.start!==undefined){preview(+b.dataset.start);return}
 if(b.hasAttribute('data-packet')){openPack();return}
 switch(b.dataset.act){
  case 'contact':
   contact();if(toggle.getClientRects().length)opener=toggle;break;
  case 'pack':openPack();break;
  case 'login':
   if(dialog.open)dialog.close();
   window.scrollTo(0,0);onEnter();break;
  case 'pt':case 'en':
   if(toggle.getClientRects().length)toggle.focus({preventScroll:true});
   setLang(b.dataset.act);break;
 }
});
$('#theme').onclick=()=>{
 dark=!dark;theme();
 try{localStorage.setItem('wildlens.theme',dark?'dark':'light')}catch{}
 if(toggle.getClientRects().length)toggle.focus({preventScroll:true});
};
const jumpAccounts=()=>{if(location.hash==='#transparencia'&&host.isConnected)navigate($('#transparencia'))};
window.addEventListener('hashchange',jumpAccounts);
if(location.hash==='#transparencia')requestAnimationFrame(jumpAccounts);
return ()=>{
 window.removeEventListener('hashchange',jumpAccounts);
 if(dialog.open)dialog.close();
 clear();
};
}
})();
