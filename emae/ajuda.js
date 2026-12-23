// Telas de ajuda do aplicativo autenticado. Use os mesmos destinos do menu.
(()=>{
 if(typeof React==='undefined'||typeof InstructionsTab!=='function')return;
 const {createElement:h,useState,useRef,useEffect}=React;
 const tr=lang=>(pt,en)=>lang==='en'?en:pt;
 const icon=name=>h(CleanNavIcon,{name});
 const paragraph=text=>h('p',null,text);
 const action=(text,onClick,style='',props={})=>h('button',{type:'button',className:style,onClick,...props},text);
 function Page({title,extra,children}){
  React.useLayoutEffect(()=>{window.scrollTo(0,0);return ()=>window.scrollTo(0,0)},[]);
  return h('section',{className:'ea-help'},h('header',null,h('h1',null,title),extra),children);
 }
 function Photo({bird=false,t}){
  const [failed,fail]=useState(false);
  const species=bird?t('Rabo-branco-de-garganta-rajada','Scale-throated hermit'):'Jaguarundi';
  if(failed)return null;
  return h('figure',null,
   h('img',{src:'brand/naturalismo/'+(bird?'rabo-branco':'jaguarundi')+'.webp',alt:species,
    width:1000,height:bird?667:640,onError:()=>fail(true)}),
   h('figcaption',null,species,' · ',bird?'Alan da Costa':'Felipe Peters'));
 }
 function Fold({title,symbol,id,children}){
  return h('details',{'data-topic':id,className:'ea-fold'},
   h('summary',null,symbol&&icon(symbol),h('span',null,title)),
   h('div',{className:'ea-answer'},children));
 }
 const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function questions(t){
  return [
   ['collection','colecao',0,t('Onde vejo minhas cartas?','Where are my cards?'),
    t('Em Coleção, abra uma carta para ver a foto, os atributos e o nome de quem fotografou. Alterne entre Super Trunfo e Equilíbrio para consultar energia, fatores e habilidades. Abra Meus apoios para ver as cartas extras.',
      'Open a card in Collection to see the photo, attributes and photographer. Switch between Super Trump and Equilíbrio to see energy, factors and abilities. Open My support cards to see the extras.'),
    t('Abrir coleção','Open collection')],
   ['frames','colecao',0,t('Como funcionam as molduras de carta?','How do card frames work?'),
    t('Cada carta aleatória de pacote tem as mesmas chances para todos. Legado 97%, Atlas 1,5%, Caderneta 1% e Reserva 0,5%. Nos Dias de Campo de Áreas Úmidas, aniversário da primeira série e Fotografia de 2027, Legado passa a 96,5% e a moldura do evento tem 0,5% (Várzea, Jubileu ou Fotograma).',
      'Pack odds are the same for everyone. Legacy 97%, Atlas 1.5%, Caderneta 1% and Reserva 0.5%. During the 2027 Wetlands, First Series Anniversary and Photography Field Days, Legacy drops to 96.5% and the event frame gets 0.5% (Várzea, Jubileu or Fotograma).'),
    t('Abrir coleção','Open collection'),'personalizar saldo apoio definir sorteio permanente chance venda frame sale',
    t('Abra uma carta Legado e toque em Personalizar moldura para experimentar de graça. Com saldo, confirme para gastar uma aplicação. A moldura é definitiva, acompanha a carta na venda e mantém os atributos. Retire o anúncio antes de aplicar. Os versos continuam independentes.',
      'Open a Legacy copy and select Customize frame to preview it for free. With a balance, confirm to spend one application. The frame is permanent, stays on the card when sold and leaves stats unchanged. Remove the listing first. Card backs remain separate.')],
   ['petals','loja',0,t('Para que servem as Pétalas?','What are Petals for?'),
    t('Use Pétalas para escolher roupas, cenários, versos e outros visuais. Ganhe 10 pelo check-in e mais 10 pela primeira recompensa em moedas do dia no Quiz, nos Desafios ou na Revista. O máximo é 20 por dia, no horário de Brasília.',
      'Spend Petals on outfits, scenes, card backs and other cosmetics. Earn 10 for checking in and another 10 for your first coin reward of the day in Quiz, Challenges or Revista. The daily limit is 20, using Brasília time.'),
    t('Ver cosméticos','View cosmetics'),'moedas visuais saldo coins balance'],
   ['packs','pacotes',0,t('Como abro um pacote?','How do I open a pack?'),
    t('Vá a Loja → Pacotes. Você recebe dois pacotes grátis por dia, à meia-noite de Brasília, até guardar quatro. Em cinco dias diferentes de segunda a domingo, faça check-in, abra um pacote, termine um Quiz ou Desafio de Campo ou ganhe moedas na Revista. Você recebe dois pacotes de bônus por semana, mesmo com a reserva cheia. Eles ficam guardados até você usar. Sete check-ins seguidos rendem 200 moedas. Onde a compra estiver disponível, cada pacote extra custa 100 moedas. Cada pacote traz cinco cartas de fauna. Depois delas, tanto o pacote grátis quanto o de moedas trazem um apoio (70%) ou dois (30%). O primeiro apoio é uma estrutura. Cada apoio pode vir na versão comum (92%), holográfica (4,5%), arte completa (2,5%) ou arte completa holográfica (1%). As 30 cartas de apoio aparecem antes de se repetir. Confira quando o próximo fica disponível e revele as cartas para ver quais espécies chegaram.',
      'Go to Shop → Packs. Get two free packs at midnight Brasília time each day and save up to four. On five different days from Monday through Sunday, check in, open a pack, finish a quiz or field challenge, or earn coins from the magazine. You earn two bonus packs per week, even with a full reserve. They stay available until you use them. Seven consecutive check-ins earn 200 coins. Where purchases are available, an extra pack costs 100 coins. Every pack includes five wildlife cards. Both free and coin packs then give one support (70%) or two (30%). A structure comes first. Each support can be standard (92%), holographic (4.5%), full art (2.5%) or holographic full art (1%). All 30 supports appear before repeats. Check when the next one is available and reveal the cards to see which species you found.'),
    t('Abrir pacotes','Open packs'),'gratis free primeiros passos getting started inicio comecar first cards'],
   ['albums','albuns',0,t('Como completo um álbum?','How do I finish an album?'),
    t('Abra Coleção → Álbuns e escolha um bioma. Confira as espécies que faltam. Antes de colar uma carta, confira qual exemplar vai para o álbum.',
      'Open Collection → Albums and pick a biome. Look for missing species. Before placing a card, check which copy you will add to your album.'),
    t('Ver álbuns','View albums'),'colar repetidas duplicates'],
   ['nature','especies',0,t('Uma carta rara indica uma espécie ameaçada?','Does a rare card mean a threatened species?'),
    t('A raridade depende dos atributos do exemplar no jogo. Na Enciclopédia, consulte a ficha da espécie para ver o estado de conservação, quando disponível, e o crédito da fotografia.',
      'Rarity depends on the attributes of this card. Check the species page in the Encyclopedia for conservation status when available and the photo credit.'),
    t('Abrir Enciclopédia','Open Encyclopedia'),'fotografos photographers extincao'],
   ['looks','loja',0,t('Como funciona o desconto dos conjuntos?', 'How does the set discount work?'),
    t('Em Loja → Cosméticos → Conjuntos, escolha um conjunto para conferir o preço das peças e do cenário. Se faltarem dois ou mais itens pagos, o desconto é de 20% sobre o que falta. Se faltar apenas um, vale o preço avulso. Você nunca paga pelo que já tem. Depois da compra, toque em Salvar visual para usar a combinação.',
      'In Shop → Cosmetics → Sets, pick a set to review its items and scene. Save 20% when you need at least two paid items. A single missing item costs its regular price. You only pay for what you need. After purchase, select Save outfit to wear the set.'),
    t('Abrir cosméticos','Open cosmetics'),'cenário roupas visuais scene clothes outfit'],
   ['market','loja',0,t('Onde posso comprar ou vender cartas?','Where can I buy or sell cards?'),
    t('Se sua conta tiver acesso, abra Loja → Mercado. Para vender, escolha a carta e defina o preço em moedas. Confira a carta, o preço e a taxa antes de publicar. Você pode retirar o anúncio em Meus anúncios enquanto a carta não for vendida.',
      'If your account has access, open Shop → Market. To sell, choose a card and set its price in coins. Review the card, price and fee before listing. You can remove an unsold card under My listings.'),
    null,'moedas venda anúncios repetidas coins duplicates listings'],
   ['prices','loja',0,t('Como comparar preços de cartas?','How do I compare card prices?'),
    t('Na Loja, abra Mercado → Histórico de preços para consultar uma espécie. Toque em Preços no anúncio ou abra a ficha na Coleção para comparar com a sua carta. O mesmo modelo reúne a mesma espécie, moldura, acabamento e raridade. Com ± 0,05, um float de 0,70 inclui de 0,65 a 0,75. Selecione Todos para remover esse limite. A média usa o preço pago antes da taxa em cada venda. Anúncios ainda abertos aparecem à parte.',
      'In Shop, open Market → Price history to check a species. Select Prices on a listing or open a card in Collection to compare it. Same model matches the species, frame, finish and rarity. At ± 0.05, a float of 0.70 includes 0.65 to 0.75. Select All to remove that limit. The mean uses each sale price before fees. Active listings appear separately.'),
    null,'gráfico média mínimo máximo histórico float preços moedas chart price average low high'],
   ['trilhas','trilhas',1,t('Como fotografo em Trilhas?','How do I take photos in Trilhas?'),
    t('Em Jogar → Trilhas, siga a marca dourada na saída guiada para treinar. Cada saída dura até três minutos. Escolha e revele até três fotos.',
      'Open Play → Trilhas. Follow the gold marker in Saída guiada to practise. Each outing lasts up to three minutes. Pick and reveal up to three photos. Trilhas is in Portuguese.'),
    t('Abrir Trilhas','Open Trilhas'),'expedições camera',
    t('Na saída livre, use a câmera básica ou seu equipamento para ganhar moedas com a Revista. As fotos somem ao sair. As moedas e o equipamento ficam na conta.',
      'In Saída livre, use the basic camera or your own gear to earn coins through Revista. Photos disappear when you leave. Coins and gear stay in your account.')],
   ['trunfo','jogar',1,t('Como escolho uma carta nos Desafios?','Which card should I play in Challenges?'),
    t('Escolha cinco cartas para cinco rodadas de Super Trunfo. Leia o desafio antes de jogar. Se a rodada pede o animal mais leve, por exemplo, procure a menor massa.',
      'Pick five cards for five rounds of Super Trump. Read the challenge first. If the round asks for the lightest animal, look for the lowest mass.'),
    t('Abrir Desafios','Open Challenges'),'partida arena'],
   ['field','caderno',1,t('Como jogo Equilíbrio?','How do I play Equilíbrio?'),
    t('Monte um baralho de 16 a 20 cartas. Use + e − nos apoios para incluir cópias. Em Minha coleção, vale a quantidade que você tem. Em seis rodadas, enfrente o robô ou coopere com ele. Use até 3 de energia por rodada para jogar uma principal e até dois reforços.',
      'Build a deck of 16 to 20 cards. Use + and − to choose support copies. My collection limits copies to those you own. Play six rounds with or against a bot. Spend up to 3 energy per round on one main card and up to two supporting cards. The board is in Portuguese.'),
    t('Jogar Equilíbrio','Play Equilíbrio'),'baralho deck caderno de campo pantanal cerrado hospital',
    t('Em Aprender a jogar, acompanhe o resgate do Quati. Em Nova partida, use Minha coleção para montar seu baralho ou jogue com cartas livres. A partida é local e não consome cartas. Sair encerra a partida. Consulte as expedições em Mais → Diário de campo.',
      'Choose Aprender a jogar for a guided rescue. Use Minha coleção in Nova partida to play with your own cards, or choose free play. Leaving ends the session. View past outings under More → Field diary.')],
   ['quiz','quiz',1,t('Como ganho pontos de conhecimento?','How do I earn knowledge points?'),
    t('Em Jogar → Quiz, responda às perguntas sobre a fauna e leia a explicação de cada resposta. Há um limite diário de sessões.',
      'Go to Play → Quiz, answer wildlife questions and read the explanation after each answer. There is a daily session limit.'),
    t('Jogar quiz','Play quiz')],
   ['diary','diario',1,t('Onde está meu diário de campo?','Where is my field diary?'),
    t('Abra Mais → Diário de campo para rever suas saídas. As fotos das partidas de Trilhas ficam disponíveis só durante a partida.',
      'Open More → Field diary to revisit past outings. Photos from Trilhas are only available during that game.'),
    t('Abrir diário','Open diary'),'expedições histórico history'],
   ['prizes','conquistas',2,t('Como resgato meus prêmios?','How do I claim rewards?'),
    t('Abra Mais → Conquistas e escolha Para resgatar. Você pode resgatar uma recompensa ou todas de uma vez. Em progresso mostra quanto falta para cada meta.',
      'Open More → Achievements and pick Ready to claim. Claim one reward or all at once. In progress shows how far you are from each goal.'),
    t('Ver conquistas','View achievements'),'moedas avatar coins'],
   ['field_rewards','conquistas',2,t('Como consigo visitantes e molduras?','How do I earn visitors and frames?'),
    t('Abra Mais → Conquistas → Ver recompensas. Em Trilhas, escolha Saída livre. Fotografe a capivara em Margens do rio para recebê-la no perfil. Para cultivar uma moldura, cole espécies no álbum de Mata Atlântica, Cerrado ou Pantanal. Os estágios são 10%, 25%, 50%, 75% e 100%. O estágio mais alto fica salvo. Em Recompensas, toque em Equipar para exibir o item.',
      'Open More → Achievements → View rewards. In Trilhas, choose Saída livre. Photograph the capybara on Margens do rio. Paste species in the Mata Atlântica, Cerrado or Pantanal album to grow a frame at 10%, 25%, 50%, 75% and 100%. You keep the highest stage. Choose Equip under Rewards to show an item.'),
    t('Ver minhas metas','View my goals'),'broto progressão visitante vaga-lumes título chuva crescimento sprout rain title'],
   ['guardians27','conquistas',2,t('Como evoluir nos Guardiões de 2027?','How do I progress in Guardians of 2027?'),
    t('Em Mais → Conquistas, abra Guardiões de 2027. Ganhe um selo de participação no Dia de campo ou some ao menos um ponto no ciclo. Cada evento conta uma vez. Com 5, 10, 20, 30 e 40 participações você ganha títulos, selos e uma moldura que evolui. Pontue nos seis biomas de cada temporada para ganhar o troféu correspondente. A galeria guarda as paisagens restauradas pela comunidade. A retrospectiva abre em dezembro. Só os itens que você equipar aparecem no perfil público.',
      'Open Guardians of 2027 under More → Achievements. Earn a Field Day stamp or score one point in a cycle. Each event counts once. Earn titles, pins and a growing frame at 5, 10, 20, 30 and 40 events. Score in all six biomes of a season for its trophy. The gallery keeps landscapes restored by the community. Your recap opens in December. Only equipped items appear on your public profile.'),
    t('Ver Conquistas','See Achievements'),'álbum guardião anual troféu moldura assiduidade retrospectiva gallery trophy recap'],
   ['dates','conquistas',2,t('Como jogar nos Dias de campo?','How do I play Field Days?'),
    t('Consulte Hoje → Novidades ou Mais → Conquistas → Dias de campo. Cada rodada dura três dias. Veja o período de participação no horário de Brasília. Ele pode começar antes ou depois da data da homenagem. Na primeira tentativa você ganha um selo que pode usar como broche privado no perfil. Acerte as três pistas para ganhar o verso da edição. Nos eventos coletivos, seis acertos da comunidade liberam também o verso ouro para quem acertou ao menos uma pista. Cada pessoa soma até três. Os prêmios ficam salvos mesmo se você sair antes do encerramento.',
      'Visit Today → News or More → Achievements → Field Days. Each round lasts three days. Check the play dates in Brasília time. They may start before or after the occasion. Your first attempt earns a stamp you can wear as a private profile pin. Solve three clues to earn the card back. In community rounds, six correct matches also earn a gold back for everyone with at least one match. Each player adds up to three. Rewards stay yours even if you leave before closing.'),
    t('Ver calendário em Conquistas','Calendar in Achievements'),'eventos datas comemoração aniversário selo verso ouro calendário field days gold stamp'],
   ['cycles','conquistas',2,t('Como participar da expedição coletiva?','How can I join the community expedition?'),
    t('Abra Hoje → Ciclos da Natureza ou Mais → Conquistas. Confira o bioma da vez, os limites diários e as datas das duas temporadas. Nos intervalos, a próxima expedição aparece como agendada. Trilhas, Quiz, Revista e Super Trunfo somam pontos para a meta coletiva durante cada período. Até 80 pontos por pessoa entram no placar coletivo. Para exibir a paisagem, alcance 20 pontos e ajude o grupo a completar a meta. Os Guardiões registram todos os seus pontos, mesmo se a meta não for alcançada. Em Classificação, seus pontos desde a abertura valem até o fim. Aos 80, você recebe selo e título. O pódio depende do número de pessoas com 20 pontos. Empates recebem o mesmo prêmio após 24 horas de conferência. Nome e avatar ficam ocultos por padrão. Toque em um evento passado para rever sua paisagem ou exibi-la no perfil.',
      'Open Today → Nature Cycles or More → Achievements. Check the active biome, daily limits and dates for both seasons. Between cycles you can preview the next expedition. Trails, Quiz, Revista and Top Trumps contribute during each event. Each player contributes up to 80 points. Score 20 points and help reach the group goal to unlock the landscape. Guardians keeps your full score even if the group falls short. Standings include all points from the start. At 80 you earn a seal and title. Podium size depends on how many players reach 20 points. Ties get identical awards after a 24-hour review. Names and avatars are hidden by default. Pick a past event to revisit or display it on your profile.'),
    t('Ver conquistas','View achievements'),'eventos comunidade paisagem calendário community event landscape calendar'],
   ['horizons','conquistas',2,t('Como viro Guardião de um bioma?','How do I become a biome Guardian?'),
    t('Abra Mais → Conquistas → Horizontes. O passaporte reúne as descobertas, trilhas, fotos, perguntas do Quiz e desafios de ambientes. Escolha um bioma para conferir as seis etapas. A última exige todas as espécies na Coleção e 15 espécies fotografadas naquele bioma. No diário, selecione até três memórias e toque em Salvar destaques. As datas permanecem privadas.',
     'Open More → Achievements → Horizons. Your passport tracks discoveries, trails, photos, Quiz questions and habitat challenges. Choose a biome to see the six stages. The last one requires every species in Collection and 15 species photographed in that biome. Choose up to three memories and save highlights. Dates stay private.'),
    t('Ver conquistas','View achievements'),'horizontes estações guardião diário memórias passaporte horizons passport guardian memories'],
   ['discoveries','conquistas',2,t('Como completo uma prancha de Descobertas?','How do I complete a Discoveries plate?'),
    t('Abra Mais → Conquistas → Descobertas. Em Encontros, procure uma espécie. Descubra a carta, fotografe em uma saída livre de Trilhas e acerte uma pergunta em uma sessão regular concluída do Quiz, em qualquer ordem. Para espécies sem pergunta, use o Quiz de campo. Em Equilíbrio, os desafios de ambientes usam as cartas já descobertas. A partida local é independente. As oito especializações avançam juntas. Só os destaques que você escolher aparecem no perfil público.',
      'Open More → Achievements → Discoveries. Under Encounters, search for a species. Discover its card, photograph it on a free outing in Trilhas and answer a question correctly in a completed regular Quiz session, in any order. Use the Field Quiz for species without a question. Equilíbrio habitat challenges use discovered cards and are separate from local matches. All eight specializations progress together. Only items you select appear on your public profile.'),
    t('Ver conquistas','View achievements'),'encontros pranchas descobertas especializações diorama ecólogo encounters discoveries'],
   ['roots','conta',2,t('Como evoluo a Estação de Campo?','How do I grow my Field Station?'),
    t('Em Conta → Perfil, abra o viveiro da Estação de Campo. As sete plantas crescem juntas com atividades registradas no jogo. A bromélia pede 5, 10, 18, 28 e 40 espécies diferentes fotografadas em saídas livres de Trilhas. O buriti também exige explorar biomas. A varanda chega no nível 10 e o mirante no 20. Escolha a planta, o horário e toque em Salvar estação. As prévias não liberam etapas.',
      'In Account → Profile, find the Field Station nursery. All seven plants grow together through recorded play. The bromeliad needs 5, 10, 18, 28 and 40 different species photographed on free outings. The buriti palm also requires different biomes. Unlock the veranda at level 10 and the lookout at 20. Pick a plant and time of day, then save. Previews do not unlock stages.'),
    t('Abrir conta','Open account'),'raízes raizes árvores viveiro ipê araucária mandacaru quaresmeira vitória régia crescimento progresso station'],
   ['profile','conta',2,t('Como personalizo meu perfil?','How do I customise my profile?'),
    t('Abra Mais → Personalizar. Combine Corpo, Postura, Cabelo e Pele como quiser. Se escolher Sem cabelo, a cor fica guardada para o próximo penteado. Em Detalhes, escolha as sobrancelhas, os cílios, o brinco e a barra da calça. A prévia mostra como fica com o chapéu e o cenário. Toque em Salvar visual para atualizar também o perfil público. Corpo, postura, cabelo, pele, detalhes e os cenários Pantanal, Mata e Anoitecer são grátis. Você pode trocar o avatar, ver as insígnias e escolher até três selos.',
      'Open More → Customize. Mix and match Body, Stance, Hair and Skin. If you choose No hair, your color is saved for the next hairstyle. Under Details, choose eyebrows, lashes, earring and trouser cuffs. The preview keeps your hat and scene. Select Save outfit to update your public profile too. Body, stance, hair, skin, details and the Pantanal, Forest and Nightfall scenes are free. You can change your avatar, view insignias and choose up to three seals.'),
    t('Abrir conta','Open account'),'penteado hairstyle'],
   ['privacy','conta',2,t('Quem pode ver minha coleção?','Who can see my collection?'),
    t('Em Conta → Perfil, desative Mostrar minha coleção para outros para manter a coleção completa privada. As cartas em destaque continuam no perfil público.',
      'In Account → Profile, turn off Show my collection to others to keep the full collection private. Featured cards stay on your public profile.'),
    t('Ver perfil','View profile'),'privacidade privacy'],
   ['access','conta',2,t('Onde altero meus dados ou permissões?','Where can I change my details or permissions?'),
    t('Em Conta → Acesso, edite o nome, o e-mail e a senha. A aba Família reúne convites, vínculos e permissões do responsável.',
      'In Account → Sign-in, edit your name, email or password. Family contains invites, linked accounts and guardian permissions.'),
    t('Abrir conta','Open account'),'login'],
   ['support','feedback',2,t('Como aviso sobre um problema?','How do I report a problem?'),
    t('Em Mais → Feedback e contato, conte o que fez e o que aconteceu. Em Seus envios, acompanhe as mensagens recentes.',
      'In More → Feedback and contact, describe what you did and what happened. Track recent messages under Your submissions.'),
    t('Abrir Feedback','Open Feedback'),'bug ajuda suporte help']
  ];
 }
 InstructionsTab=function Instructions({lang,onNavigate,onReplay}){
  const t=tr(lang),[group,setGroup]=useState(0),[query,search]=useState(''),input=useRef(null);
  const words=normalize(query).split(/\s+/).filter(Boolean);
  const groups=[t('Coleção','Collection'),t('Jogar','Play'),t('Conta','Account')];
  const matches=questions(t).filter(([id,key,g,...info])=>{
   if(!words.length)return g===group;
   const context=normalize([key,groups[g],...info].join(' '));
   return words.every(word=>context.includes(word));
  });
  const clear=()=>{search('');input.current.focus()};
  const go=key=>{onNavigate(key);window.scrollTo(0,0)};
  return h(Page,{title:t('Instruções','Instructions'),extra:action(t('Ver apresentação','Show welcome'),onReplay,'ea-replay')},
   h('div',{className:'ea-guide'},
    h('div',{className:'ea-lookup'},
     h('div',{className:'ea-search'},
      h('svg',{width:22,height:22,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,'aria-hidden':true},
       h('circle',{cx:10,cy:10,r:7}),h('path',{d:'m15 15 6 6'})),
      h('input',{type:'search',ref:input,value:query,onChange:e=>search(e.target.value),
       placeholder:t('Busque uma dúvida','Search for a topic'),'aria-label':t('Buscar instruções','Search instructions')}),
      query&&action(t('Limpar','Clear'),clear)),
     words.length?h('p',{role:'status'},matches.length===1?t('1 resultado','1 result'):matches.length+t(' resultados',' results')):
      h('div',{className:'ea-options',role:'group','aria-label':t('Assuntos','Topics')},groups.map((label,i)=>
       action(label,()=>setGroup(i),'',{key:i,'aria-pressed':group===i}))),
     matches.length?h('div',{className:'ea-folds'},matches.map(([id,key,g,title,body,link,tags,detail])=>
      h(Fold,{key:id,title,id,symbol:key},paragraph(body),detail&&paragraph(detail),link&&action(link,()=>go(key),'ea-cta')))):
      h('div',{className:'ea-box'},paragraph(t('Nenhum assunto encontrado. Tente outra palavra.','No matching topic. Try another word.')),
       action(t('Ver assuntos','Browse topics'),clear))),
    h('aside',{className:'ea-start'},
     h(Photo,{t}),h('div',null,h('h2',null,t('Primeiros passos','Getting started')),
      paragraph(t('Abra um pacote e escolha uma carta. O que chama sua atenção na foto? Explore a ficha para conhecer a espécie.',
       'Open a pack and pick a card. What catches your eye in the photo? Explore the species page to learn more.')),
      action(t('Ver pacotes','View packs'),()=>go('pacotes'),'ea-gold')))));
 };

 const categories={problema:['Problema','Problem'],sugestao:['Sugestão','Suggestion'],outro:['Outro','Other']};
 const states={novo:['Novo','New'],visto:['Visto','Seen'],resolvido:['Resolvido','Resolved']};
 const areas=[['Coleção','Collection'],['Enciclopédia','Encyclopedia'],['Desafios de Campo','Field Challenges'],
  ['Ranqueada','Ranked'],['Mercado','Market'],['Quiz','Quiz'],['Conquistas','Achievements'],['Álbuns','Albums'],
  ['Pacotes','Packs'],['Cartas','Cards'],['Conta e login','Account and login'],['Trilhas','Trilhas'],
  ['Equilíbrio','Equilíbrio'],['Outro','Other']];
 function History({lang,revision}){
  const t=tr(lang),[result,set]=useState(null),[attempt,retry]=useState(0);
  useEffect(()=>{
   let live=true;
   set(null);
   (async()=>{
    try{
     const {data,error}=await db.from('feedback').select('category, area, message, status, created_at')
      .order('created_at',{ascending:false}).limit(10);
     if(error||!Array.isArray(data))throw Error();
     if(live)set(data);
    }catch{if(live)set(false)}
   })();
   return ()=>{live=false};
  },[revision,attempt]);
  function row(item,index){
   const label=(dict,key)=>Object.hasOwn(dict,key)?t(...dict[key]):key;
   const area=areas.find(pair=>pair.includes(item.area));
   const date=new Date(item.created_at);
   return h('article',{key:index},
    h('div',null,h('strong',null,label(categories,item.category)),
     h('span',{'data-status':item.status},label(states,item.status))),
    h('small',null,[area?t(...area):item.area,Number.isFinite(+date)&&date.toLocaleDateString(lang==='en'?'en-US':'pt-BR')].filter(Boolean).join(' · ')),
    h('p',null,item.message));
  }
  return h('section',{className:'ea-box ea-history'},h('h2',null,t('Seus envios','Your submissions')),
   result===null?h('p',{role:'status'},t('Carregando…','Loading…')):
   result===false?h('div',{role:'alert'},paragraph(t('Não foi possível carregar seus envios.','Could not load your submissions.')),
    action(t('Tentar de novo','Try again'),()=>retry(n=>n+1))):
   !result.length?paragraph(t('Quando você enviar uma mensagem, acompanhe o andamento aqui.','Track your messages here after you send them.')):
   h(React.Fragment,null,result.slice(0,3).map(row),result.length>3&&h('details',null,
    h('summary',null,t('Ver anteriores','View older messages'),' (',result.length-3,')'),result.slice(3).map(row))));
 }
 function Composer({lang,question=false,onSent}){
  const t=tr(lang),[category,choose]=useState('problema'),[area,where]=useState(''),[layout,hand]=useState('');
  const [text,write]=useState(''),[state,set]=useState(''),lock=useRef(false),input=useRef(null);
  const sending=state==='busy',done=state==='sent';
  async function send(event){
   event.preventDefault();
   if(lock.current||done)return;
   const message=text.trim();
   if(message.length<3){set('short');input.current.focus();return}
   lock.current=true;set('busy');
   try{
    // O endereço de diagnóstico não deve levar parâmetros de acesso ou fragmentos.
    const context=question?{question:'return_intent_v1'}:{hand_layout:layout||null,ua:navigator.userAgent,
     url:location.origin+location.pathname,screen:innerWidth+'x'+innerHeight,ts:new Date().toISOString()};
    const {error,data}=await db.rpc('app_send_feedback',{p_category:question?'outro':category,
     p_area:question?'Outro':area===''?null:t(...areas[area]),p_message:message,p_context:context});
    if(error||data?.ok===false)throw Error();
    set('sent');write('');where('');onSent();
   }catch{set('error')}
   finally{lock.current=false}
  }
  if(question&&done)return h('p',{role:'status'},t('Agradecemos sua resposta!','Answer received. Thank you!'));
  const label=question?t('O que você gostaria de fazer na próxima vez que entrar?','What would you like to do next time you play?'):
   category==='problema'?t('O que aconteceu?','What happened?'):category==='sugestao'?t('Qual é a sua ideia?','What is your idea?'):t('Sua mensagem','Your message');
  const reset=()=>{if(!sending)set('')};
  return h('form',{onSubmit:send,className:question?'ea-return':'ea-box ea-composer'},
   !question&&h('div',{className:'ea-options',role:'group','aria-label':t('Tipo de mensagem','Message type')},
    Object.entries(categories).map(([key,pair])=>action(t(...pair),()=>{choose(key);reset()},'',{key,disabled:sending,'aria-pressed':category===key}))),
   h('label',null,label,h('textarea',{rows:question?3:5,value:text,disabled:sending,maxLength:question?1000:undefined,
    ref:input,onChange:e=>{write(e.target.value);reset()},'aria-invalid':state==='short',
    placeholder:question?'':category==='problema'?t('O que você tentou fazer? Em que momento algo deu errado?','What did you try to do? When did something go wrong?'):
     t('Conte um pouco mais.','Tell us a little more.')})),
   !question&&h('label',null,t('Onde foi? (opcional)','Where? (optional)'),
    h('select',{value:area,disabled:sending,onChange:e=>{where(e.target.value);reset()}},
     h('option',{value:''},t('Escolha uma área','Choose an area')),areas.map((pair,i)=>h('option',{value:i,key:i},t(...pair))))),
   !question&&h('details',null,h('summary',null,t('Formato da mão de cartas (opcional)','Card hand layout (optional)')),
    h('label',null,t('Qual você mais usou?','Which did you use most?'),
     h('select',{value:layout,disabled:sending,onChange:e=>{hand(e.target.value);reset()}},
      [['',t('Não informar','Skip')],['Lista',t('Lista','List')],['Deck','Deck'],['Ambos',t('Ambos por igual','Both equally')]]
       .map(([value,name])=>h('option',{value,key:value},name))))),
   !question&&h('small',null,t('Não inclua senhas. O envio inclui navegador, página, tamanho da tela e horário.',
    'Leave out passwords. The browser, page, screen size and time are included.')),
   state==='short'&&h('p',{role:'alert'},t('Escreva pelo menos 3 caracteres.','Enter at least 3 characters.')),
   state==='error'&&h('p',{role:'alert'},t('Não foi possível confirmar o envio. Sua mensagem continua aqui.','Could not confirm delivery. Your message is still here.')),
   done&&h('p',{role:'status'},t('Agradecemos sua mensagem!','Message received. Thank you!')),
   h('button',{className:'ea-cta',disabled:sending||done||(question&&text.trim().length<3),type:'submit'},
    sending?t('Enviando…','Sending…'):question?t('Enviar resposta','Send answer'):t('Enviar feedback','Send feedback')));
 }
 function FeedbackPage({lang,onNavigate}){
  const t=tr(lang),[version,reload]=useState(0),onSent=()=>reload(n=>n+1);
  return h(Page,{title:t('Feedback e contato','Feedback and contact')},h(GameContact,{lang,onNavigate}),
   h('div',{className:'ea-support'},
   h(Composer,{lang,onSent}),h('div',{className:'ea-side'},
    h(History,{lang,revision:version}),
    h(Fold,{id:'future',symbol:'jogar',title:t('Na próxima partida (opcional)','Next time you play (optional)')},h(Composer,{lang,onSent,question:true})),
    h(Fold,{id:'practice',symbol:'instrucoes',title:t('Partidas de treino','Practice games')},
     h('h3',null,'Equilíbrio'),
     paragraph(t('Jogue com o robô ou contra ele, sem prêmios ou mudanças na coleção. Em Nova partida, escolha um baralho livre ou marque Minha coleção para usar suas cartas.',
       'Play with or against the bot without rewards or changes to your collection. In Nova partida, choose a free deck or select Minha coleção to use your cards.')),
     paragraph(t('Os atributos descrevem as regras do jogo. O acervo misto reúne espécies de regiões diferentes.',
       'Attributes describe the game rules. The mixed collection combines species from different regions.'))))));
 }
 FeedbackTab=function Feedback({session,lang,onNavigate}){
  return h(FeedbackPage,{key:session?.user?.id,lang,onNavigate});
 };

 function Privacy({t}){
  const [pending,ask]=useState(''),[notice,tell]=useState(''),[busy,wait]=useState(false);
  const dialog=useRef(null),lock=useRef(false);
  const labels={exportacao:t('Solicitar meus dados','Request my data'),exclusao:t('Solicitar exclusão da conta','Request account deletion')};
  React.useLayoutEffect(()=>{
   if(!pending)return;
   const modal=dialog.current,trigger=document.activeElement;
   modal.showModal();
   return ()=>{modal.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
  },[pending]);
  async function confirm(){
   if(lock.current||!pending)return;
   lock.current=true;wait(true);
   try{
    const {data,error}=await db.rpc('app_request_data_action',{p_kind:pending});
    tell(error?'error':data?.ok?pending:data?.error==='muitos_pedidos'?'limit':'error');
   }catch{tell('error')}
   finally{ask('');lock.current=false;wait(false)}
  }
  const messages={exportacao:t('Pedido de cópia registrado.','Data request registered.'),
   exclusao:t('Pedido de exclusão registrado.','Deletion request registered.'),
   limit:t('Muitos pedidos. Tente mais tarde.','Too many requests. Try again later.'),
   error:t('Não foi possível confirmar o pedido.','Could not confirm the request.')};
  return h('div',{className:'ea-data'},
   Object.entries(labels).map(([kind,title])=>action(title,()=>{tell('');ask(kind)},kind==='exclusao'?'ea-danger':'',
    {key:kind,'aria-haspopup':'dialog',disabled:busy})),
   notice&&h('p',{role:['error','limit'].includes(notice)?'alert':'status'},messages[notice]),
   pending&&h('dialog',{ref:dialog,'aria-labelledby':'ea-request-title',onCancel:e=>{e.preventDefault();if(!lock.current)ask('')}},
    h('h2',{id:'ea-request-title'},labels[pending]+'?'),
    paragraph(pending==='exclusao'?t('A equipe receberá um pedido para excluir sua conta.','The team will receive a request to delete your account.'):
     t('A equipe receberá um pedido de cópia dos seus dados.','The team will receive a request for a copy of your data.')),
    action(t('Cancelar','Cancel'),()=>ask(''),'',{disabled:busy}),
    action(busy?t('Enviando…','Sending…'):t('Confirmar pedido','Confirm request'),confirm,pending==='exclusao'?'ea-danger':'ea-cta',{disabled:busy})));
 }
 function SpeciesOdds({lang,t}){
  const [result,setResult]=useState(null),[name,setName]=useState(''),[busy,setBusy]=useState(false);
  const [error,setError]=useState(false),request=useRef(0);
  useEffect(()=>()=>{request.current++},[]);
  const percent=v=>(100*v).toLocaleString(lang==='en'?'en-US':'pt-BR',
    {minimumFractionDigits:2,maximumFractionDigits:2})+'%';
  async function load(){
   const current=++request.current;
   setBusy(true);setError(false);
   try{
    const {data,error}=await db.rpc('app_encounter_odds');
    if(current!==request.current)return;
    if(error||typeof data?.ecological!=='boolean'||!Number.isSafeInteger(data.size)||data.size<1||
      !Array.isArray(data.species)||!data.species.length||
      !data.species.every(row=>typeof row?.name==='string'&&row.name&&
       [row.card,row.pack].every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&row.pack>=row.card))throw Error('odds');
    const list=data.species.slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    setResult({...data,species:list});
    setName(old=>list.some(r=>r.name===old)?old:list[0].name);
   }catch{
    if(current===request.current){setResult(null);setError(true)}
   }finally{if(current===request.current)setBusy(false)}
  }
  const row=result?.species.find(r=>r.name===name);
  const label=busy?t('Consultando…','Loading…'):error?t('Tentar novamente','Try again'):
   row?t('Atualizar chances','Refresh odds'):t('Consultar por espécie','Look up a species');
  return h('section',{className:'ea-encounters','aria-busy':busy},
   h('h3',null,t('Chances por espécie','Species odds')),
   row?h(React.Fragment,null,
    paragraph(result.ecological?
      t('O jogo combina conservação, distribuição, habitat e facilidade de fotografia. Densidade e época do ano entram quando há dados locais. São chances do jogo.',
        'The game combines conservation, range, habitat and ease of photography. Density and season are used where local data is available. These are in-game odds.'):
      t('Nesta rodada, a chance de cada espécie depende do estado de conservação cadastrado.',
        'The current odds for each species depend on its conservation status in the catalog.')),
    h('label',null,t('Escolha a espécie','Choose a species'),
     h('select',{value:name,onChange:e=>setName(e.target.value)},
      result.species.map(r=>h('option',{key:r.name,value:r.name},r.name)))),
    h('div',{className:'ea-species-values','aria-live':'polite','aria-atomic':true},
     h('b',null,row.name),
     h('span',null,t('Por carta','Per card'),h('strong',null,percent(row.card))),
     h('span',null,t('Por pacote','Per pack'),h('strong',null,percent(row.pack)))),
    h('small',null,t('Por pacote indica a chance de encontrar a espécie ao menos uma vez entre '+result.size+' cartas. Pode haver repetidas.',
      'Per pack means the chance of at least one copy in '+result.size+' draws. Repeats are possible.'))):
    paragraph(t('O pacote básico e o extra têm as mesmas chances por espécie. A raridade de cada exemplar depende dos atributos sorteados.',
      'The free and extra packs have the same species odds. Each card’s rarity depends on the attributes rolled.')),
   error&&h('p',{role:'alert'},t('Não foi possível consultar as chances agora.','Could not retrieve the latest odds.')),
   action(label,load,'',{disabled:busy}));
 }
 function Odds({lang,t}){
  function chart(title,rows){
   return h('section',null,h('h3',null,title),rows.map(([key,label,p])=>
    h('div',{key,className:'ea-odds'},h('span',null,label),
     h('span',{'aria-hidden':true},h('i',{style:{width:p+'%'}})),
     h('strong',null,p.toLocaleString(lang==='en'?'en-US':'pt-BR')+'%'))));
  }
  return h(React.Fragment,null,
   paragraph(t('Médias por carta. Um pacote básico tem cinco cartas.','Averages per card. A basic pack contains five cards.')),
   h(SpeciesOdds,{lang,t}),
   chart(t('Raridade','Rarity'),[['comum',t('Comum','Common'),80.7],['incomum',t('Incomum','Uncommon'),16.7],
    ['rara',t('Rara','Rare'),2.5],['lendaria',t('Lendária','Legendary'),0.1]]),
   chart(t('Estilo de arte','Art style'),[['base',t('Enquadramento comum','Standard frame'),92],['holo',t('Holográfica','Holographic'),4.5],
    ['full',t('Arte plena','Full art'),2.5],['both',t('Holo arte plena','Holo full art'),1]]),
   paragraph(t('Se a espécie tiver foto alternativa, a chance de ela aparecer é de cerca de 6%, independente do estilo de arte. Os estilos especiais dependem da oferta restante.',
    'If the species has an alternate photo, it has about a 6% chance of appearing, independently of the art style. Special styles depend on remaining supply.')));
 }
 function Badges({t}){
  const rows=[
   [t('Conhecimento · pontos do quiz','Knowledge · quiz points'),'150','450','1000','2000'],
   [t('Espécies na coleção','Species collected'),'25%','50%','75%','100%'],
   [t('Espécies com todas as raridades','Species with all rarities'),'1','3','6',t('Todas','All')],
   [t('Espécies de um bioma','Species in one biome'),'3','5','7',t('Todas','All')],
   [t('Arena · pontuação ranqueada','Arena · ranked rating'),'1100','1200','1300','1450']];
  const tiers=['Bronze',t('Prata','Silver'),t('Ouro','Gold'),t('Diamante','Diamond')];
  return h(React.Fragment,null,paragraph(t('As insígnias aparecem no perfil. Veja o que cada nível exige.',
   'Insignias appear on your profile. Check the requirements for each tier.')),
   rows.map(([title,...values])=>h('div',{className:'ea-tiers',key:title},h('h3',null,title),
    h('dl',null,tiers.map((tier,i)=>h('div',{key:tier},h('dt',null,tier),h('dd',null,values[i])))))),
   paragraph(t('O diamante de bioma fica disponível conforme os biomas crescem. Para a insígnia de família, complete uma família com pelo menos três espécies. Ela tem um único nível.',
    'The diamond tier becomes available as biomes grow. Complete a family with at least three species for the single-tier family insignia.')));
 }
 // O botão de chances da coleção e o menu Mais levam à mesma
 // página. Apenas o primeiro pede para abrir a seção de probabilidades.
 let openOdds=false;
 if(typeof HomeTab==='function'){
  const Collection=HomeTab;
  HomeTab=function CollectionLinks(props){
   const {onNavigate,lang}=props;
   if(!onNavigate)return h(Collection,props);
   function follow(view){
    openOdds=view==='sobre';
    onNavigate(view);
   }
   return h(React.Fragment,null,h(Collection,{...props,onNavigate:follow}),
    action(tr(lang)('Ver pacotes','View packs'),()=>onNavigate('pacotes'),'ea-first-pack'));
  };
 }
 SobreTab=function About({lang}){
  const t=tr(lang),about=useRef(null);
  useEffect(()=>{
   if(!openOdds)return;
   openOdds=false;
   const odds=about.current.querySelector('[data-topic="odds"]');
   odds.open=true;
   const title=odds.querySelector('summary');
   title.focus({preventScroll:true});
   title.scrollIntoView({block:'start',behavior:'instant'});
  },[]);
  const section=(id,symbol,title,...body)=>h(Fold,{id,symbol,title},...body);
  return h(Page,{title:t("Sobre o Ema'ẽ","About Ema'ẽ")},
   h('div',{className:'ea-story'},
    h(Photo,{bird:true,t}),
    h('div',null,h('blockquote',null,t('que tudo aquilo que a gente coleciona aqui, continue vivo lá fora',
     'may everything we collect here keep living out in the wild')),
     paragraph(t("Cada carta do Ema'ẽ reúne uma fotografia da fauna brasileira e um pouco da história daquela espécie. No jogo, você conhece seus hábitos, descobre onde ela vive e encontra o nome de quem fez a foto.",
      "Each Ema'ẽ card pairs a photograph of Brazilian wildlife with a little of that species’ story. Discover its habits, find out where it lives and meet the photographer behind the image.")))),
   h('div',{className:'ea-about',ref:about},
    h('section',null,h('h2',null,t('Cartas e regras','Cards and rules')),
     section('cards','colecao',t('O que torna cada carta única?','What makes a card unique?'),
      paragraph(t('Massa, comprimento e longevidade são sorteados dentro da faixa da espécie. O jogo também sorteia um bioma e uma foto entre os disponíveis.',
       'Mass, length and lifespan are drawn from the species’ ranges. The game also draws one of the available biomes and photos.')),
      paragraph(t('O float é a média das posições dos três atributos nas faixas da espécie. Toque na carta e abra os detalhes para ver o valor exato. A carta é comum a partir de 0,06, incomum a partir de 0,65 e rara a partir de 0,82.',
       'Float is the average position of the three attributes within their ranges. Tap a card and open its details to see the exact value. Common starts at 0.06, uncommon at 0.65 and rare at 0.82.')),
      paragraph(t('O círculo cinza indica uma carta comum, o triângulo verde uma incomum e o losango azul uma rara. A estrela dourada indica uma lendária (float a partir de 0,94) e a estrela violeta invertida uma lendária reversa (abaixo de 0,06).',
       'A gray circle marks a common card, a green triangle an uncommon card and a blue diamond a rare card. A gold star marks a legendary card (float of 0.94 or above) and an inverted violet star a reverse legendary card (below 0.06).')),
      paragraph(t('O símbolo aparece ao lado da barra de float ou no rodapé das cartas sem barra. O brilho indica o acabamento holográfico. Toque na carta para confirmar a raridade e o acabamento.',
       'Look for the symbol next to the float bar or in the footer on cards without a bar. The shimmer indicates a holographic finish. Tap the card to check its rarity and finish.'))),
     section('odds','pacotes',t('Chances do pacote','Pack odds'),h(Odds,{lang,t})),
     section('badges','conquistas',t('Insígnias e níveis','Insignias and tiers'),h(Badges,{t})),
     section('coins','mercado',t('Moedas, Pétalas e recompensas','Coins, Petals and rewards'),
      paragraph(t('Há um pacote básico gratuito por dia. Conforme o acesso da sua conta, você pode usar moedas de jogo em pacotes extras, no Mercado e em equipamentos. Devolver uma carta rende moedas e retira o exemplar da coleção.',
       'One basic pack is free each day. Depending on your access, you can spend game coins on extra packs, Market cards and gear. Returning a card gives you coins and removes that copy from your collection.')),
      paragraph(t('As Pétalas servem para personalizar a coleção. Os pontos de conhecimento do Quiz registram o que você aprendeu e nunca são gastos. Os dois saldos são independentes, sem câmbio entre eles ou saque em dinheiro.',
       'Petals let you personalize your collection. Quiz knowledge points track your progress and are never spent. The two balances are separate. Neither can be exchanged or cashed out.')))),
    h('section',null,h('h2',null,t('Transparência','Transparency')),
     section('nature','especies',t('Fotografia e conservação','Photography and conservation'),
      paragraph(t('A gente protege aquilo que ama. E só pode amar aquilo que tem a oportunidade de conhecer.',
       'We protect what we love. And we can only love what we have the chance to know.')),
      paragraph(t('As fotos passam por aprovação e confirmação dos direitos de uso. O crédito acompanha cada carta e a ficha na Enciclopédia. Revisamos os dados biológicos e sinalizamos incertezas.',
       'Photographs go through approval and rights clearance. Credits appear on each card and in the Encyclopedia. We review biological data and flag uncertainty.')),
      paragraph(t('A raridade de uma carta e o estado de conservação da espécie são informações distintas.',
       'Card rarity and species conservation status measure different things.'))),
     section('terms','sobre',t('Privacidade e Termos','Privacy and Terms'),h('div',{className:'ea-policy'},h(LegalContent,{lang}))),
     section('data','conta',t('Seus dados','Your data'),
      paragraph(t('Pela LGPD, você pode pedir uma cópia dos seus dados ou solicitar a exclusão da conta.','Under the LGPD, you can request a copy of your data or ask to have your account deleted.')),
      h(Privacy,{t})))));
 };
})();
