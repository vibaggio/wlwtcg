/* Minuta do Alfa Aberto. A edição fechada continua em app.min.js.
   Em qualquer alteração de conteúdo, emitir nova versão e atualizar o registro do laboratório. */
(() => {
 'use strict';
 const version='emae-aberto-1-rc1';
 const controller='';
 const contact='contato@wildlens.com.br';
 const h=React.createElement;
 const pt={
   terms:'Termos de Uso', privacy:'Aviso de Privacidade', nda:'Compromisso de confidencialidade',
   intro:'Antes de sair a campo',
   short:'O Ema’ẽ está em teste. Jogar, colecionar e enviar sugestões não dá direito a pagamento nem a retorno financeiro.',
   guide:'Se você é criança ou adolescente, leia com quem cuida de você. Use um apelido. Não mostre sua escola, endereço, senha ou localização. Se alguém pedir uma foto pessoal, dinheiro ou um segredo, pare a conversa e procure um adulto de confiança.',
   use:[
    ['O que muda no Alfa Aberto','Pode haver falhas, pausas e ajustes nas regras. A passagem para o Alfa Aberto preserva sua conta, cartas individuais, moedas, Pétalas, conquistas e escolhas de visual. Se algo faltar, informe o que aconteceu em Mais → Feedback e contato. Não envie sua senha.'],
    ['Coleção e recompensas','Cartas, molduras, moedas e Pétalas servem para jogar. O Ema’ẽ não oferece saque, conversão em dinheiro, recompra ou garantia de valorização. Raridade e preços internos não indicam valor em reais. Participar não é investir e não dá participação nas receitas.'],
    ['Pacotes e apoio','O conteúdo dos pacotes é aleatório. Consulte as chances antes de abrir. No Alfa, pacotes aleatórios não são vendidos por dinheiro real. As moedas para obtê-los são ganhas no jogo. O apoio não aumenta as chances. Se houver oferta paga, você verá preço, duração, renovação, forma de cancelar e benefícios antes de decidir. Seus direitos legais, inclusive ao reembolso quando aplicável, continuam valendo.'],
    ['Conta e convivência','Proteja seu acesso. Não use robôs, explore falhas ou engane outras pessoas. Assédio, discriminação, pedidos de dados pessoais e fraudes são proibidos. Para denunciar, use Mais → Feedback e contato ou o e-mail abaixo. Podemos restringir o acesso para proteger pessoas ou apurar violações. Peça a revisão pelo mesmo canal.'],
    ['Quem pode participar','A participação de menores depende das proteções adequadas à idade e, quando necessária, de autorização verificada do responsável. Digitar uma data ou marcar uma caixa não comprova essa autorização. Se a verificação estiver pendente, aguarde e peça ajuda. Não envie documentos pelo contato do jogo.'],
    ['Criações e fotografias','Você pode compartilhar suas descobertas públicas, respeitando a privacidade e os créditos. Uma carta não transfere os direitos da fotografia. Envie apenas material que possa usar. A publicação de fotografias exige licença separada. Não divulgue locais sensíveis de fauna.'],
    ['Saída e alterações','Você pode parar de jogar e solicitar a exclusão da conta. Mudanças relevantes serão comunicadas e, quando necessário, pediremos novo aceite. Aplicam-se as leis brasileiras, sem afastar direitos obrigatórios.']
   ],
   data:[
    ['Quem decide sobre os dados',controller?'Controlador: '+controller+'. Contato: '+contact+'.':'Identificação do controlador pendente nesta minuta. Canal do jogo: '+contact+'.'],
    ['Conta e acesso','O serviço de autenticação usa seu e-mail e senha para criar a conta, iniciar sessões e recuperar o acesso. Usamos seu nome no jogo para identificar seu perfil. A versão e a data de cada confirmação registram as condições apresentadas.'],
    ['Idade e família','Na etapa fechada pedimos data de nascimento e país. A verificação de idade, o vínculo familiar e as permissões servem para aplicar proteções e limites. Não envie documentos em mensagens. A ciência deste aviso não autoriza usos opcionais.'],
    ['O que outras pessoas veem','Salvamos coleção, partidas, expedições, saldos, recompensas e preferências para retomar o jogo. Nome de jogador, personagem, vitrine, conquistas e resultados podem aparecer em perfis ou classificações conforme a função e as opções de visibilidade. Evite colocar dados pessoais no nome de jogador.'],
    ['Suporte e funcionamento','Usamos relatos e registros técnicos de acesso para dar suporte, corrigir problemas e prevenir abusos. Se você enviar uma fotografia, o fluxo de envio explica como são usados a imagem e o crédito.'],
    ['Finalidades e bases','Usamos os dados necessários para prestar o serviço solicitado, cumprir deveres legais e exercer direitos. Para segurança e melhorias, avaliamos o legítimo interesse e o impacto sobre as pessoas. Quando o tratamento depender de consentimento, ele será pedido de forma específica e poderá ser revogado. Para menores, prevalece o melhor interesse.'],
    ['Prestadores e conservação','Usamos prestadores de autenticação, banco de dados, hospedagem e entrega de imagens. Mantemos os dados de jogo enquanto necessários à conta. Após a exclusão, a retenção de registros depende de finalidade e base legal próprias, como cumprir obrigação legal ou defender direitos.'],
    ['Seus direitos','Em Privacidade e Termos, solicite cópia dos dados ou exclusão da conta. Pelo contato abaixo, você ou seu representante pode pedir confirmação, acesso, correção, informações sobre compartilhamento, portabilidade quando aplicável, oposição, revogação de consentimento ou revisão de decisões automatizadas. Podemos confirmar sua identidade para proteger a conta. Você também pode recorrer à ANPD e aos órgãos de defesa do consumidor.']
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
   short:'Ema’ẽ is in testing. Playing, collecting cards and sharing feedback do not entitle you to payment or financial returns.',
   guide:'If you are a child or teenager, read this with a trusted adult. Use a nickname. Keep your school, address, password and location private. If someone asks for a personal photo, money or a secret, stop the conversation and tell a trusted adult.',
   use:[
    ['Moving to Open Alpha','There may be bugs, interruptions or rule changes. Your account, individual cards, coins, Petals, achievements and appearance settings carry over to Open Alpha. If anything is missing, tell us what happened in More → Feedback and contact. Never send your password.'],
    ['Collections and rewards','Cards, frames, coins and Petals are for use in the game. Ema’ẽ does not offer withdrawals, cash conversion, buybacks or guaranteed appreciation. Rarity and in-game prices do not indicate a cash value. Participation is not an investment and does not grant a share of revenue.'],
    ['Packs and support','Packs contain random items. Check the odds before opening one. Random packs are not sold for real money in the alpha. The coins used to obtain them are earned in the game. Support does not improve the odds. Any paid offer will explain pricing, duration, renewal, cancellation and benefits before you decide. Your legal rights, including applicable refund rights, remain in effect.'],
    ['Accounts and conduct','Protect your account. Do not use bots, exploit bugs or deceive others. Harassment, discrimination, requests for personal details and fraud are prohibited. Report problems in More → Feedback and contact or by email below. We may restrict access to protect people or investigate violations. You can request a review through the same channel.'],
    ['Eligibility','Minors need age-appropriate protections and, where required, verified guardian approval. Entering a date or ticking a box does not prove permission. If verification is pending, wait and ask for help. Do not send identity documents through game support.'],
    ['Creative work and photos','You can share public discoveries while respecting privacy and credits. A card does not transfer rights to its photograph. Submit only material you may use. Publishing photographs requires a separate license. Do not disclose sensitive wildlife locations.'],
    ['Leaving and changes','You may stop playing and request account deletion. We will communicate significant changes and ask for renewed acceptance when needed. Brazilian law applies without limiting mandatory rights.']
   ],
   data:[
    ['Who decides how data is used',controller?'Controller: '+controller+'. Contact: '+contact+'.':'Controller identification pending in this draft. Game contact: '+contact+'.'],
    ['Account and access','The authentication service uses your email and password for registration, login and recovery. Your player name identifies your profile. Each confirmation records the date and version presented to you.'],
    ['Age and family','In the closed alpha we asked for date of birth and country. Age checks, family links and permissions help apply protections and limits. Do not send identity documents by message. Acknowledging this notice does not authorize optional uses.'],
    ['What others see','We save collections, games, expeditions, balances, rewards and preferences so you can resume play. Your player name, character, showcase, achievements and results may appear on profiles or leaderboards depending on the feature and visibility settings. Keep personal information out of your player name.'],
    ['Support and operation','We use reports and technical access logs to provide support, fix problems and prevent abuse. The photo submission process explains how we use the image and credit.'],
    ['Purposes and legal grounds','We use necessary data to provide the service you request, meet legal duties and exercise rights. For security and improvements, we assess legitimate interests and the impact on people. When we rely on consent, we will ask separately and you may withdraw it. The best interests of minors take priority.'],
    ['Providers and retention','We use authentication, database, hosting and image delivery providers. We retain gameplay data while needed for the account. After deletion, keeping records requires a separate purpose and legal basis, such as meeting legal obligations or defending rights.'],
    ['Your rights','In Privacy and Terms, request a copy of your data or account deletion. You or your representative may contact us below for confirmation, access, correction, sharing details, portability where applicable, objections, withdrawal of consent or review of automated decisions. We may verify your identity to protect the account. You can also contact Brazil’s ANPD and consumer protection authorities.']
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
 // A prévia é somente para leitura. Os testes da interface de confirmação
 // usam um servidor isolado e jamais chamam o aceite da versão fechada.
 function Review({lang,client}){
  const english=lang==='en', t=(a,b)=>english?b:a;
  const [state,set]=React.useState(null);
  const [busy,wait]=React.useState(false);
  const [problem,fail]=React.useState(false);
  const call=document=>client.rpc('app_alpha_legal',{p_version:version,p_document:document,p_language:english?'en':'pt'});
  React.useEffect(()=>{
   let live=true;
   call('status').then(({data,error})=>{if(live)set(error?{}:data||{})}).catch(()=>{if(live)set({})});
   return ()=>{live=false};
  },[client,lang]);
  const ready=state?.ready===true&&state.version===version&&Array.isArray(state.documents);
  async function record(key){
   if(!ready||busy)return;
   wait(true); fail(false);
   try{
    const {data,error}=await call(key);
    if(error||!data)throw Error();
    set(data);
   }catch{fail(true)}finally{wait(false)}
  }
  const labels=[
   ['terms',t('Aceito os Termos de Uso','I accept the Terms of Use')],
   ['privacy_notice',t('Li o Aviso de Privacidade','I have read the Privacy Notice')],
   ['confidentiality',t('Aceito o compromisso de confidencialidade','I accept the Confidentiality Agreement')]
  ];
  return h('main',{className:'wrap'},h('div',{className:'panel',style:{maxWidth:700,margin:'0 auto'}},
   h('h2',null,t('Documentos do Alfa Aberto','Open Alpha documents')),
   h('button',{type:'button',className:'ghost',onClick:()=>client.auth.signOut()},t('Sair da conta','Sign out')),
   h('p',{role:'status'},!state?t('Consultando a versão…','Checking the version…'):
    !ready?state.reason==='review'?t('Ainda precisamos confirmar as condições de acesso. Não envie documentos pelo jogo.','Access checks are pending. Do not send documents through the game.'):
    t('A minuta está disponível para leitura. Nenhum novo aceite será registrado.','This draft is for reading only. No new acceptance will be recorded.'):
    state.complete?t('Confirmações registradas no ambiente de teste.','Confirmations recorded in the test environment.'):
    t('Leia cada documento antes de confirmar. Você pode sair e voltar depois.','Read each document before confirming. You can leave and come back later.')),
   h(Documents,{lang}),
   ready&&labels.map(([key,label])=>{
    const done=state.documents.includes(key);
    const pending=key==='confidentiality'&&!['terms','privacy_notice'].every(k=>state.documents.includes(k));
    return h('button',{type:'button',key,disabled:busy||done||pending,'data-legal-action':key,
      onClick:()=>record(key),style:{display:'block',minHeight:46,width:'100%',marginTop:12,whiteSpace:'normal'}},
      done?t('Registrado','Recorded')+' · '+label:label)
   }),
   problem&&h('p',{role:'alert'},t('Não foi possível confirmar. Tente de novo.','Could not confirm. Please try again.'))));
 }
 window.EmaeOpenLegal=Object.freeze({version,Documents,Review});
})();
