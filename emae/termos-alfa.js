/* Minuta do Alfa Aberto. A edição fechada continua em app.min.js.
   Em qualquer alteração de conteúdo, emitir nova versão e atualizar o registro do laboratório. */
(() => {
 'use strict';
 const version='emae-aberto-1-rc6';
 // A página fixa o resumo do arquivo inteiro. Sem integridade válida, apenas leitura.
 const integrity=document.currentScript?.integrity||'';
 const digest=/^sha256-[A-Za-z0-9+/]{43}=$/.test(integrity)
   ?Array.from(atob(integrity.slice(7)),c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join(''):'';
 const controller='Vinícius Baggio de Souza';
 const contact='contato@wildlens.com.br';
 const h=React.createElement;
 const pt={
   terms:'Termos de Uso', privacy:'Aviso de Privacidade', nda:'Compromisso de confidencialidade',
   intro:'Antes de sair a campo',
   short:'O Ema’ẽ ainda está em teste. Nesta etapa, só pode jogar quem já completou 18 anos. Jogar, colecionar e enviar sugestões não dá direito a pagamento nem a retorno financeiro.',
   guide:'Se você ainda não tem 18 anos, saia da conta. Seu progresso fica guardado. Use um apelido. Não mostre sua escola, endereço, senha ou localização. Se alguém pedir uma foto pessoal, dinheiro ou um segredo, pare a conversa e procure um adulto de confiança.',
   use:[
    ['O que muda no Alfa Aberto','Pode haver falhas, pausas e ajustes nas regras. A passagem para o Alfa Aberto preserva sua conta, cartas individuais, moedas, Pétalas, conquistas e escolhas de visual. Se algo faltar, informe o que aconteceu em Mais → Feedback e contato. Não envie sua senha.'],
    ['Coleção e recompensas','Cartas, molduras, moedas e Pétalas servem para jogar. O Ema’ẽ não oferece saque, conversão em dinheiro, recompra ou garantia de valorização. Raridade e preços internos não indicam valor em reais. Participar não é investir e não dá participação nas receitas.'],
    ['Pacotes e apoio','O conteúdo dos pacotes é aleatório. Consulte as chances antes de abrir. No Alfa, pacotes aleatórios não são vendidos por dinheiro real. Você ganha moedas jogando. Antes de confirmar um pacote extra, confira o custo em moedas. O apoio não aumenta as chances. Se houver oferta paga, você verá preço, duração, renovação, forma de cancelar e benefícios antes de decidir. Seus direitos legais, inclusive ao reembolso quando aplicável, continuam valendo.'],
    ['Conta e convivência','Proteja seu acesso. Não use robôs, explore falhas ou engane outras pessoas. Assédio, discriminação, pedidos de dados pessoais e fraudes são proibidos. Para denunciar, use Mais → Feedback e contato ou o e-mail abaixo. Podemos restringir o acesso para proteger pessoas ou apurar violações. Peça a revisão pelo mesmo canal.'],
    ['Quem pode participar','Nesta primeira etapa, só pode jogar quem tem 18 anos ou mais. Antes de jogar, você declara que tem essa idade. Se ainda não puder entrar, sua conta e suas conquistas ficam guardadas. Se achar que houve um erro, peça uma revisão pelo e-mail abaixo. Não envie documentos.'],
    ['Criações e fotografias','Você pode compartilhar suas descobertas públicas, respeitando a privacidade e os créditos. Uma carta não transfere os direitos da fotografia. Envie apenas material que possa usar. Mandar uma proposta ou um portfólio não autoriza o uso da obra. Publicar uma foto ou ilustração exige uma licença separada, com crédito e condições de uso definidos. Não divulgue locais sensíveis de fauna.'],
    ['Saída e alterações','Você pode parar de jogar e solicitar a exclusão da conta. Mudanças relevantes serão comunicadas e, quando necessário, pediremos novo aceite. Aplicam-se as leis brasileiras, sem afastar direitos obrigatórios.']
   ],
   data:[
    ['Quem decide sobre os dados','O controlador dos dados pessoais do Ema’ẽ é '+controller+', pessoa física. Contato: '+contact+'.'],
    ['Conta e acesso','O serviço de autenticação usa seu e-mail e senha para criar a conta, iniciar sessões e recuperar o acesso. Usamos seu nome no jogo para identificar seu perfil. Para saber quais condições você leu, cada confirmação registra o documento, a versão, o idioma, a data e um identificador do conteúdo.'],
    ['Idade e família','Na etapa fechada pedimos data de nascimento e país. Nesta etapa, registramos sua declaração de maioridade e consideramos os dados de idade e vínculo familiar já registrados para avaliar o acesso. Se houver divergência, você pode pedir revisão. Não envie documentos em mensagens. A ciência deste aviso não autoriza usos opcionais.'],
    ['O que outras pessoas veem','Salvamos coleção, partidas, expedições, saldos, recompensas e preferências para retomar o jogo. Nome de jogador, personagem, vitrine, conquistas e resultados podem aparecer em perfis ou classificações conforme a função e as opções de visibilidade. Evite colocar dados pessoais no nome de jogador.'],
    ['Reações no quiz','As reações começam desligadas em cada duelo. Só vocês dois podem vê-las, se ambos ativarem. Toque em Silenciar para parar. São frases prontas, sem texto livre. Guardamos uma preferência por conta com o identificador da partida, o horário e a última reação, para exibi-la por até oito segundos e limitar repetições. Ao silenciar, apagamos a sua frase. Ao ativar em outro duelo, substituímos o registro.'],
    ['Suporte e funcionamento','Usamos relatos e registros técnicos de acesso para dar suporte, corrigir problemas e prevenir abusos. Se você enviar uma fotografia, o fluxo de envio explica como são usados a imagem e o crédito.'],
    ['Finalidades e bases','Usamos os dados necessários para prestar o serviço solicitado, cumprir deveres legais e exercer direitos. Para segurança e melhorias, avaliamos o legítimo interesse e o impacto sobre as pessoas. Quando o tratamento depender de consentimento, ele será pedido de forma específica e poderá ser revogado. Para menores, prevalece o melhor interesse.'],
    ['Prestadores e conservação','O Supabase mantém a autenticação, o banco de dados e arquivos. A Cloudflare pode entregar fotos por media.wildlens.com.br e o Supabase também pode fornecê-las. Para levar mensagens de acesso até você, o serviço de envio de e-mail recebe seu endereço e a mensagem. O navegador também solicita fontes ao Google Fonts. Ao carregar esses arquivos, os serviços recebem dados técnicos como o endereço IP. Pode haver tratamento fora do Brasil. Pelo contato abaixo você pode pedir os países, destinatários e garantias aplicáveis. Mantemos o progresso enquanto necessário à conta. Guardamos as confirmações para comprovar a versão apresentada e os pedidos de suporte para responder e acompanhar o caso. Após a exclusão, a retenção de registros depende de finalidade e base legal próprias, como cumprir obrigação legal ou defender direitos.'],
    ['Seus direitos','Em Privacidade e Termos, solicite cópia dos dados ou exclusão da conta. Pelo contato abaixo, você ou seu representante pode pedir confirmação, acesso, correção, informações sobre compartilhamento, anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desacordo com a lei, portabilidade quando aplicável, oposição, revogação de consentimento ou revisão de decisões automatizadas. Mesmo sem entrar no jogo, escreva para '+contact+'. Indique o pedido e, se possível, use o e-mail da conta. Não envie senha, códigos, fotos nem documentos. Podemos confirmar sua identidade para proteger a conta. Você também pode recorrer à ANPD e aos órgãos de defesa do consumidor.']
   ],
   secret:[
    ['O que pode ser compartilhado','Você pode falar do Ema’ẽ, mostrar sua coleção pública, comentar sua experiência e fazer críticas. Respeite a autoria das imagens e a privacidade de outras pessoas.'],
    ['O que fica em sigilo','Não divulgue recursos ainda não publicados, materiais internos identificados como restritos, credenciais ou dados privados de outras pessoas. O sigilo sobre uma novidade termina quando ela é divulgada oficialmente. Dados pessoais e credenciais continuam protegidos.'],
    ['Falar sobre problemas','Este compromisso não impede denúncias, pedidos de ajuda a responsáveis ou profissionais, comunicações às autoridades ou o exercício de direitos. Não há pagamento pela participação no teste.']
   ]
 };
 const en={
   terms:'Terms of Use', privacy:'Privacy Notice', nda:'Confidentiality Agreement',
   intro:'Before you head out',
   short:'Ema’ẽ is still in testing. You must be at least 18 to play during this stage. Playing, collecting cards and sharing feedback do not entitle you to payment or financial returns.',
   guide:'If you are under 18, sign out. Your progress will be saved. Use a nickname. Keep your school, address, password and location private. If someone asks for a personal photo, money or a secret, stop the conversation and tell a trusted adult.',
   use:[
    ['Moving to Open Alpha','There may be bugs, interruptions or rule changes. Your account, individual cards, coins, Petals, achievements and appearance settings carry over to Open Alpha. If anything is missing, tell us what happened in More → Feedback and contact. Never send your password.'],
    ['Collections and rewards','Cards, frames, coins and Petals are for use in the game. Ema’ẽ does not offer withdrawals, cash conversion, buybacks or guaranteed appreciation. Rarity and in-game prices do not indicate a cash value. Participation is not an investment and does not grant a share of revenue.'],
    ['Packs and support','Packs contain random items. Check the odds before opening one. Random packs are not sold for real money in the alpha. You earn coins by playing. Check the cost in coins before confirming an extra pack. Support does not improve the odds. Any paid offer will explain pricing, duration, renewal, cancellation and benefits before you decide. Your legal rights, including applicable refund rights, remain in effect.'],
    ['Accounts and conduct','Protect your account. Do not use bots, exploit bugs or deceive others. Harassment, discrimination, requests for personal details and fraud are prohibited. Report problems in More → Feedback and contact or by email below. We may restrict access to protect people or investigate violations. You can request a review through the same channel.'],
    ['Eligibility','For this first stage you must be 18 or older to play. We ask you to declare this before playing. If you cannot enter yet, your account and progress are preserved. If you think there is a mistake, request a review by email below. Do not send identity documents.'],
    ['Creative work and photos','You can share public discoveries while respecting privacy and credits. A card does not transfer rights to its photograph. Submit only material you may use. Sending a proposal or portfolio does not grant rights to the work. Publishing photos or illustrations requires a separate license specifying credit and terms of use. Do not disclose sensitive wildlife locations.'],
    ['Leaving and changes','You may stop playing and request account deletion. We will communicate significant changes and ask for renewed acceptance when needed. Brazilian law applies without limiting mandatory rights.']
   ],
   data:[
    ['Who decides how data is used','The data controller for Ema’ẽ is '+controller+', acting as an individual. Contact: '+contact+'.'],
    ['Account and access','The authentication service uses your email and password for registration, login and recovery. Your player name identifies your profile. Each confirmation records the document, version, language, date and a content identifier so we can tell which text you saw.'],
    ['Age and family','In the closed alpha we asked for date of birth and country. We record your declaration that you are 18 or older and consider any age and family information already on file to assess access. You can request a review if there is a discrepancy. Do not send identity documents by message. Acknowledging this notice does not authorize optional uses.'],
    ['What others see','We save collections, games, expeditions, balances, rewards and preferences so you can resume play. Your player name, character, showcase, achievements and results may appear on profiles or leaderboards depending on the feature and visibility settings. Keep personal information out of your player name.'],
    ['Quiz reactions','Reactions start off in each duel. Only the two of you can see them, and only if you both opt in. Select Mute to stop. Messages are preset, with no free text. We keep one preference per account with the game identifier, time and latest reaction to show it for up to eight seconds and limit repeats. Muting clears your message. Opting in for another duel replaces the record.'],
    ['Support and operation','We use reports and technical access logs to provide support, fix problems and prevent abuse. The photo submission process explains how we use the image and credit.'],
    ['Purposes and legal grounds','We use necessary data to provide the service you request, meet legal duties and exercise rights. For security and improvements, we assess legitimate interests and the impact on people. When we rely on consent, we will ask separately and you may withdraw it. The best interests of minors take priority.'],
    ['Providers and retention','Supabase provides authentication, database and file storage. Photos may load through Cloudflare at media.wildlens.com.br or from Supabase. The email delivery service receives your address and message to deliver account emails. Your browser also requests fonts from Google Fonts. These services receive technical data such as your IP address when loading files. Data may be processed outside Brazil. Contact us below to ask about countries, recipients and safeguards. We retain gameplay data while needed for your account. We keep confirmations to establish which version we showed you and support requests to respond and follow up. After deletion, keeping records requires a separate purpose and legal basis, such as meeting legal obligations or defending rights.'],
    ['Your rights','In Privacy and Terms, request a copy of your data or account deletion. You or your representative may contact us below for confirmation, access, correction, sharing details, anonymization, blocking or deletion of unnecessary, excessive or unlawfully processed data, portability where applicable, objections, withdrawal of consent or review of automated decisions. Even if you cannot sign in, email '+contact+' with your request, using your account email if possible. Never send passwords, codes, photos or identity documents. We may verify your identity to protect the account. You can also contact Brazil’s ANPD and consumer protection authorities.']
   ],
   secret:[
    ['What you can share','You can talk about Ema’ẽ, show your public collection, discuss your experience and offer criticism. Respect image credits and other people’s privacy.'],
    ['What stays private','Do not disclose unreleased features, internal materials marked as restricted, credentials or other people’s private information. Confidentiality for an upcoming feature ends when it is officially announced. Personal data and credentials remain protected.'],
    ['Reporting concerns','This agreement does not prevent reporting concerns, asking guardians or professionals for help, contacting authorities or exercising your rights. Participation in the test is unpaid.']
   ]
 };
 function Documents({lang}){
  const english=lang==='en', copy=english?en:pt;
  return h('article',{'data-legal-version':version,lang:english?'en':'pt-BR',style:{overflowWrap:'anywhere',fontSize:'1rem',lineHeight:1.55}},
   h('p',null,english?'Open Alpha · Draft for legal review':'Alfa Aberto · Minuta para revisão jurídica',' · ',version),
   h('h3',null,copy.intro),h('p',null,copy.short),h('p',null,copy.guide),
   [[copy.terms,copy.use],[copy.privacy,copy.data],[copy.nda,copy.secret]].map(([title,parts])=>
    h('section',{key:title},h('h3',null,title),parts.map(([heading,body])=>
     h('div',{key:heading},h('strong',null,heading),h('p',{style:{margin:'4px 0 16px'}},body))))),
   h('a',{href:'mailto:'+contact},contact));
 }
 // Só a resposta da edição ativa pode encaminhar para o jogo.
 function Review({lang,client,children}){
  const english=lang==='en', t=(a,b)=>english?b:a;
  const [state,set]=React.useState(null);
  const [busy,wait]=React.useState(false);
  const [problem,fail]=React.useState(false);
  const [entered,enter]=React.useState(false);
  const seq=React.useRef(0);
  const call=React.useCallback(async key=>{
   const id=++seq.current;
   wait(true); fail(false);
   try{
    if(!digest){set({});return}
    const {data,error}=await client.rpc('app_alpha_legal',{
     p_version:version,p_document:key,p_language:english?'en':'pt',p_digest:digest
    });
    if(id!==seq.current)return;
    if(error||!data)throw Error();
    set(data);
    if(data.play!==true)enter(false);
    else if(key==='status')enter(true);
   }catch{
    if(id===seq.current){fail(true);set({});enter(false)}
   }finally{if(id===seq.current)wait(false)}
  },[client,english]);
  React.useEffect(()=>{
   call('status');
   function resume(){if(document.visibilityState==='visible')call('status')}
   function restore(e){if(e.persisted)resume()}
   document.addEventListener('visibilitychange',resume);
   window.addEventListener('pageshow',restore);
   window.addEventListener('online',resume);
   return ()=>{
    ++seq.current;
    document.removeEventListener('visibilitychange',resume);
    window.removeEventListener('pageshow',restore);
    window.removeEventListener('online',resume);
   };
  },[call]);
  const ready=!!digest&&state?.ready===true&&state.version===version&&state.digest===digest&&Array.isArray(state.documents);
  const complete=ready&&state.complete===true&&['terms','privacy_notice','confidentiality'].every(k=>state.documents.includes(k));
  const play=complete&&state.play===true&&!!children;
  if(play&&entered)return children;
  const labels=[
   ['terms',t('Aceito os Termos de Uso','I accept the Terms of Use')],
   ['privacy_notice',t('Li o Aviso de Privacidade','I have read the Privacy Notice')],
   ['confidentiality',t('Aceito o compromisso de confidencialidade','I accept the Confidentiality Agreement')]
  ];
  return h('main',{className:'wrap'},h('div',{className:'panel',style:{maxWidth:700,margin:'0 auto'}},
   h('h2',null,t('Documentos do Alfa Aberto','Open Alpha documents')),
   h('button',{type:'button',className:'ghost',onClick:()=>client.auth.signOut()},t('Sair da conta','Sign out')),
   h('p',{role:'status'},!state?t('Consultando a versão…','Checking the version…'):
    problem?t('Não conseguimos conferir os registros. Confira a conexão e tente de novo.','We could not check your records. Check your connection and try again.'):
    state.reason==='declare'?t('Esta etapa é para adultos. Se você ainda não tem 18 anos, pode sair. Seu progresso fica guardado.','This stage is for adults. If you are under 18, you can sign out. Your progress is safe.'):
    !ready?state.reason==='review'?t('Ainda precisamos confirmar que você tem 18 anos ou mais. Seu progresso está guardado. Não envie documentos pelo jogo.','We still need to verify that you are 18 or older. Your progress is safe. Do not send identity documents through the game.'):
    t('A minuta está disponível para leitura. Nenhum novo aceite será registrado.','This draft is for reading only. No new acceptance will be recorded.'):
    complete?t('Confirmações registradas no ambiente de teste.','Confirmations recorded in the test environment.'):
    t('Leia cada documento antes de confirmar. Você pode sair e voltar depois.','Read each document before confirming. You can leave and come back later.')),
   state?.reason==='declare'&&state.digest===digest&&state.version===version&&h('button',{type:'button',disabled:busy,onClick:()=>call('declare_adult'),style:{minHeight:46,whiteSpace:'normal',width:'100%'}},t('Declaro que tenho 18 anos ou mais','I declare that I am 18 or older')),
   !ready&&h('p',null,t('Para pedir revisão, ajuda ou acesso aos seus dados, escreva para ','For a review, help or a copy of your data, email '),h('a',{href:'mailto:'+contact,style:{overflowWrap:'anywhere'}},contact),'.'),
   (problem||state?.reason==='review')&&h('button',{type:'button',disabled:busy,onClick:()=>call('status')},t('Conferir de novo','Check again')),
   h(Documents,{lang}),
   ready&&labels.map(([key,label])=>{
    const done=state.documents.includes(key);
    const pending=key==='confidentiality'&&!['terms','privacy_notice'].every(k=>state.documents.includes(k));
    return h('button',{type:'button',key,disabled:busy||done||pending,'data-legal-action':key,
      onClick:()=>call(key),style:{display:'block',minHeight:46,width:'100%',marginTop:12,whiteSpace:'normal'}},
      done?t('Registrado','Recorded')+' · '+label:label)
   }),
   play&&h('button',{type:'button',disabled:busy,onClick:()=>call('status'),style:{minHeight:46,marginTop:16}},t('Entrar no jogo','Enter the game'))));
 }
 window.EmaeOpenLegal=Object.freeze({version,digest,Documents,Review});
})();
