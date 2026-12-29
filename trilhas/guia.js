// The guide is available without downloading the game. No profile or saved progress.
(() => {
  'use strict';

  // The captions mirror "Mapa de trilhas" and "Saída guiada" in the Portuguese game.
  const places = [
    ['river','Pantanal','Margens do rio',[
      ['Pegadas na margem','Espere uma capivara entrar na água.','Watch for a capybara entering the water.'],
      ['Frutos na mata','Acompanhe o fruto no bico do tucano.','Follow the fruit in the toucan’s bill.'],
      ['Ondas no canal','Observe quem se aproxima da ariranha.','See who approaches the giant otter.'],
      ['Sol na margem','Observe o jacaré entrar na água.','Watch the caiman enter the water.'],
      ['O outro lado do rio','Procure manchas na outra margem.','Look for spots on the far bank.']
    ]],
    ['forest','Pantanal','Mata ciliar',[]],
    ['canopy','Amazônia','Copas da floresta',[
      ['À sombra da copa','Olhe à esquerda da trilha e observe as patas da onça.','Look left of the trail and watch the jaguar’s paws.']
    ]],
    ['atlantic','Mata Atlântica','Trilha da serra',[
      ['O farfalhar das folhas','Siga o focinho do quati entre as folhas.','Follow the coati’s snout through the leaves.'],
      ['Caudas entre os galhos','Observe quantos quatis sobem juntos.','Watch how many coatis climb together.']
    ]],
    ['savanna','Cerrado','Vereda dos buritis',[
      ['Um instante na flor','Espere o bico do beija-flor tocar a flor.','Wait for the hummingbird’s bill to touch the flower.']
    ]],
    ['scrub','Caatinga','Sertão pedregoso',[
      ['Entre as pedras','Procure o mocó na fresta à esquerda.','Look for the rock cavy in the gap on the left.']
    ]],
    ['grassland','Pampa','Campos do sul',[
      ['Passos no campo','Observe o capim junto aos pés da ema.','Watch the grass around the rhea’s feet.'],
      ['Um sopro na areia','Fique de olho na entrada da toca.','Keep an eye on the burrow entrance.']
    ]]
  ];

  function Invitation({lang,onEnter}) {
    const h=React.createElement, en=lang==='en';
    return h('section',{className:'trails-cover','aria-labelledby':'trails-cover-name'},
      h('img',{loading:'lazy',decoding:'async',src:'brand/trilhas/canopy.webp',alt:''}),
      h('div',null,
        h('span',null,en?'Trilhas  ·  Wildlife photography':'Trilhas  ·  Fotografia de natureza'),
        h('h2',{id:'trails-cover-name'},en?'Can you spot the tracks?':'De quem são essas pegadas?'),
        h('p',null,en?'Follow the clues and frame a shot in an illustrated forest. Explore seven trails across six Brazilian biomes on outings of up to three minutes.':
          'Siga as pistas e enquadre a cena na mata ilustrada. São sete trilhas em seis biomas brasileiros, com até três minutos por saída.'),
        h('button',{type:'button',className:'wl-enter',onClick:onEnter},en?'Sign in to WildLens':'Entrar para explorar'),
        h('small',null,en?'Closed alpha · Play → Trilhas · In Portuguese':'Alfa fechado · Jogar → Trilhas')));
  }

  function Shortcut({lang,onNavigate,active,limit}) {
    const h=React.createElement, en=lang==='en';
    if(typeof onNavigate!=='function' || !window.WildLensTrilhas)return null;
    return h('aside',{className:'trails-link'},
      h('img',{src:'brand/trilhas/'+(active?'river':'savanna')+'.webp',loading:'lazy',decoding:'async',alt:''}),
      h('div',null,
        h('strong',null,active?(en?'Expedition in progress':'Expedição em andamento'):(en?'Trilhas · Wildlife photography':'Trilhas · Fotografia de natureza')),
        h('p',null,active?(en?'Finish your automatic outing before playing Trilhas.':'Conclua a saída automática para jogar Trilhas.'):
          limit?(en?'You can still play Trilhas today without using daily outings.':'Você ainda pode jogar hoje. Trilhas não usa suas saídas diárias.'):
          (en?'Take the camera for up to three minutes, without using a daily outing.':'Assuma a câmera por até três minutos, sem gastar uma saída diária.'))),
      h('button',{type:'button',onClick:()=>onNavigate(active?'expedition':'trilhas')},
        active?(en?'View expedition':'Ver expedição'):(en?'Open Trilhas':'Abrir Trilhas'),
        h('span',{'aria-hidden':true},' →')));
  }

  function Guide({lang,onNavigate}) {
    const h=React.createElement, t=(pt,en)=>lang==='en'?en:pt;
    const [index,choose]=React.useState(0);
    const [id,biome,title,trips]=places[index];
    return h('div',{className:'trails-guide'},
      h('p',{className:'trails-first'},
        h('strong',null,t('Primeira vez? ','First visit? ')),
        t('Em Saída guiada, escolha Frutos na mata e siga o tucano.','Choose Saída guiada, then Frutos na mata to follow a toucan.')),
      h('details',{className:'trails-routes'},
        h('summary',null,t('Guia das trilhas','Trail guide')),
        h('p',null,t('Aqui você pode conhecer as paisagens. Escolha o percurso na Base de Campo.',
          'Preview the landscapes here. Choose your route at Base Camp. The game menus are in Portuguese.')),
        h('div',{className:'trails-atlas'},
          h('div',null,
            h('label',null,t('Paisagem','Landscape'),
              h('select',{value:index,onChange:e=>choose(Number(e.target.value))},
                places.map(([key,region,name],i)=>h('option',{key,value:i,lang:'pt-BR'},region+' · '+name)))),
            h('figure',null,h('img',{key:id,src:'brand/trilhas/'+id+'.webp',alt:'',loading:'lazy',decoding:'async'}),
              h('figcaption',{lang:'pt-BR'},biome+' · '+title))),
          h('div',{'aria-live':'polite','aria-atomic':'true'},
            h('h3',null,trips.length?t('Saída guiada','Guided outing'):t('Saída livre','Free outing')),
            trips.length?h(React.Fragment,null,
              h('p',null,t('Na base, abra Saída guiada. Escolha Frutos na mata ou abra Outros 11 roteiros. Vá até a marca dourada e use Vasculhar.',
                'At camp, open Saída guiada. Pick Frutos na mata or expand Outros 11 roteiros. Go to the gold marker and select Vasculhar.')),
              h('ul',null,trips.map(([name,pt,en])=>h('li',{key:name},h('strong',{lang:'pt-BR'},name),' ',t(pt,en))))):
              h('p',null,t('No Mapa de trilhas, escolha Pantanal e depois Mata ciliar se o bioma já estiver liberado. Toque em Planejar saída. Já na trilha, abra o mapa e procure marcas perto da mata.',
                'If Pantanal is unlocked, open Mapa de trilhas and pick Pantanal, then Mata ciliar. Tap Planejar saída. Once on the trail, open the map and look for tracks near the forest.'))))),
      h('details',null,h('summary',null,t('Treino, saída livre e expedição de teste','Practice, free outings and test expeditions')),
        h('p',null,t('Saída guiada é treino. Você recebe binóculos e aprende a fotografar sem ganhar moedas. Equipamento emprestado também vale só para treino.',
          'Saída guiada includes binoculars so you can practice photography. Guided outings and borrowed gear are for practice only and earn no coins.')),
        h('p',null,t('Em Saída livre, use a câmera básica ou seus próprios equipamentos para avançar no Passaporte e tentar publicar na Revista. No Caderno, você pode ativar objetivos.',
          'In Saída livre, use the basic camera or your own gear to make Passport progress and submit to Revista. Set goals in Caderno.')),
        h('p',null,t('Na Expedição de teste, você usa uma tentativa ao partir. A carta sorteada é temporária. Trilhas não gasta saídas diárias da conta, não dá cartas para a coleção nem pontos no ranking.',
          'Expedição de teste uses one test attempt when you depart. Its random card is temporary. Trilhas uses no daily account outings and awards no collectible cards or ranking points.'))),
      h('details',null,h('summary',null,t('Passaporte e Quiz de campo','Passport and field quiz')),
        h('p',null,t('Em Saída livre, abra Passaporte · Quiz de campo. Para escolher um bioma, cumpra dois dos três objetivos dele. Até lá, uma saída surpresa pode levar você a qualquer um dos seis.',
          'In Saída livre, open Passaporte · Quiz de campo. Meet two of a biome’s three goals to choose it. A surprise outing can take you to any of the six.')),
        h('p',null,t('Valem fotos confirmadas com câmera básica ou equipamento próprio e acertos no Quiz de campo ou no Quiz normal. Cada pergunta conta uma vez. O progresso confirmado fica na conta, mesmo quando as fotos da visita são apagadas.',
          'Confirmed photos with the basic camera or your own gear count, as do correct answers in the field or regular quiz. Each question counts once. Confirmed progress stays on your account after the visit’s photos are cleared.'))),
      h('details',null,h('summary',null,t('Quando usar cada equipamento','When to use each item')),
        h('p',null,t('A câmera básica basta para começar. Compras usam moedas da conta. Em Equipamentos, compare a mesma cena com e sem acessório. Em Saída livre, toque no horário para ajustar as condições e conferir a sugestão para a trilha.',
          'The basic camera is enough to start. Purchases use coins from your account. Compare the same scene with and without gear in Equipamentos. In Saída livre, tap the time to change conditions and see a suggestion.')),
        h('p',null,t('Na busca, os binóculos sugerem a espécie de uma pista distante. Se levou os dois itens, troque os binóculos pelo tripé antes de vasculhar. Ele firma a mira no vento, mas demora mais para focar. Para uma ação rápida, o monopé foca antes, com menor chance de encontro.',
          'Binoculars suggest a species from a distant clue. If you packed both, switch to the tripod before using Vasculhar. It steadies your aim in the wind but takes longer to focus. A monopod focuses faster at the cost of slightly fewer encounters.'))),
      h('details',null,h('summary',null,t('Como fotografar em uma saída livre','How to take a photo on a free outing')),
        h('p',null,t('Na base, abra Mapa de trilhas e escolha um bioma liberado. Toque em Planejar saída. Na trilha, toque para andar ou use as setas. Perto de uma marca, use Esconder, espere três segundos e toque em Vasculhar.',
          'At base camp, open Mapa de trilhas and choose an unlocked biome. Tap Planejar saída. On the trail, tap to walk or use the arrow keys. Near a track, select Esconder, wait three seconds and select Vasculhar.')),
        h('p',null,t('No visor, alinhe a mira com o animal. Quando a mira ficar verde, toque em Fotografar ou pressione Espaço.',
          'Line up the animal in the viewfinder. When the reticle turns green, tap Fotografar or press Space.'))),
      h('details',null,h('summary',null,t('Fotos e moedas da Revista','Photos and Revista coins')),
        h('p',null,t('Selecione até três fotos no resumo e revele a seleção. Na base, use Minhas fotos para rever o álbum da visita.',
          'Select and reveal up to three photos in the summary. At camp, open Minhas fotos to see this visit’s album.')),
        h('p',null,t('Para publicar, faça uma saída livre com a câmera básica ou equipamentos próprios. Se houver uma oferta da Revista, confirme uma foto antes de voltar à base. Saídas guiadas e itens emprestados não rendem moedas.',
          'To publish, take a free outing with the basic camera or your own gear. If Revista makes an offer, confirm one photo before returning to camp. Guided outings and loaned gear do not earn coins.')),
        h('p',null,t('A primeira publicação de cada espécie na semana rende 5 moedas, até 25 no total. Melhorar uma foto da mesma espécie não paga de novo. O saldo e as compras ficam na conta mesmo depois que as fotos da visita são apagadas.',
          'The first publication of each species each week earns 5 coins, up to 25 in total. Improving a photo of the same species does not pay again. Your balance and purchases remain in your account after this visit’s photos disappear.'))),
      h('details',null,h('summary',null,t('As fotos ficam no meu diário?','Are photos saved to my diary?')),
        h('p',null,t('As fotos ficam disponíveis até você sair de Trilhas. O Diário de campo em Mais registra as expedições automáticas.',
          'Photos are available until you leave Trilhas. The Field diary under More lists automatic expeditions.')),
        h('button',{type:'button',onClick:()=>onNavigate('hoje')},t('Voltar ao Início','Back to Home'))));
  }
  window.WildLensTrailPages=Object.freeze({Invitation,Shortcut,Guide});
})();
