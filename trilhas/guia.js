// The guide is available without downloading the game. No profile or saved progress.
(() => {
  'use strict';

  // The captions mirror "Ver 7 trilhas" and "Saída guiada" in the Portuguese game.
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
      h('div',null,
        h('h2',null,t('Guia das trilhas','Trail guide')),
        h('p',null,t('Consulte os percursos aqui. A escolha da saída é feita na base, dentro do jogo.',
          'Preview the routes here. Choose your outing at base camp in the game. Names match the Portuguese menu.'))),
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
            h('p',null,t('Na base, escolha o roteiro. Vá até a marca dourada e use Vasculhar.',
              'Choose a route at camp under Saída guiada. Go to the gold marker and select Vasculhar.')),
            h('ul',null,trips.map(([name,pt,en])=>h('li',{key:name},h('strong',{lang:'pt-BR'},name),' ',t(pt,en))))):
            h('p',null,t('Na base, abra Ver 7 trilhas e escolha Mata ciliar. Inicie uma saída livre, abra o mapa e procure marcas perto da mata.',
              'At base camp, open Ver 7 trilhas and choose Mata ciliar. Pick Saída livre, open the map and look for tracks near the forest.')))),
      h('details',null,h('summary',null,t('Como fotografar em uma saída livre','How to take a photo on a free outing')),
        h('p',null,t('Na base, abra Ver 7 trilhas e escolha a paisagem. Em Saída livre, toque para andar ou use as setas. Perto de uma marca, use Esconder, espere três segundos e toque em Vasculhar.',
          'At base camp, open Ver 7 trilhas and choose a landscape. In Saída livre, tap to walk or use the arrow keys. Near a track, select Esconder, wait three seconds and select Vasculhar.')),
        h('p',null,t('No visor, alinhe a mira com o animal. Quando a mira ficar verde, toque em Fotografar ou pressione Espaço.',
          'Line up the animal in the viewfinder. When the reticle turns green, tap Fotografar or press Space.'))),
      h('details',null,h('summary',null,t('Revelação, Minhas fotos e Revista','Revealing photos, Minhas fotos and Revista')),
        h('p',null,t('Selecione até três fotos no resumo e revele a seleção. Na base, use Minhas fotos para rever o álbum da visita.',
          'Select and reveal up to three photos in the summary. At camp, open Minhas fotos to see this visit’s album.')),
        h('p',null,t('Para publicar, faça uma saída livre com a câmera básica ou equipamentos próprios. Se houver uma oferta da Revista, confirme uma foto antes de voltar à base. Saídas guiadas e itens emprestados não rendem moedas.',
          'To publish, take a free outing with the basic camera or your own gear. If Revista makes an offer, confirm one photo before returning to camp. Guided outings and loaned gear do not earn coins.')),
        h('p',null,t('A primeira publicação de cada espécie na semana rende 5 moedas, até 25 no total. Melhorar uma foto da mesma espécie não paga de novo. O saldo e as compras ficam na conta mesmo depois que as fotos da visita são apagadas.',
          'The first publication of each species each week earns 5 coins, up to 25 in total. Improving a photo of the same species does not pay again. Your balance and purchases remain in your account after this visit’s photos disappear.'))),
      h('details',null,h('summary',null,t('Qual a diferença para a expedição automática?','How does an automatic expedition differ?')),
        h('p',null,t('Em Trilhas, você caminha e fotografa. Na expedição automática, você escolhe o percurso e o equipamento, confirma uma saída diária e volta para revelar o resultado. Conclua a expedição antes de jogar Trilhas.',
          'In Trilhas you walk and take photos. In an automatic expedition you choose a route and gear, confirm a daily outing and return to reveal the result. Finish the expedition before playing Trilhas.')),
        h('button',{type:'button',onClick:()=>onNavigate('expedition')},t('Ver expedições','View expeditions'))));
  }
  window.WildLensTrailPages=Object.freeze({Invitation,Shortcut,Guide});
})();
