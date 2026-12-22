// The calendar and eligibility come from the server. Each plate has three
// clues and a separate set of labels. No correct indices or dates here.
window.EmaeDateThemes=(()=>{
 'use strict';
 const book={};
 function theme(code,colors,pt,en){
   const parse=([occasion,title,note,clues,labels])=>({occasion,title,note,clues:clues.split('|'),labels:labels.split('|')});
   book[code]={colors:colors.split(' ').map(c=>'#'+c),pt:parse(pt),en:parse(en)};
 }
 theme('aurora','143447 2b7877 f3ac64',[
  'Ano-Novo · Confraternização Universal','Primeira luz',
  'Você voltou ao mesmo trecho de rio três vezes no dia. Dá para pôr as fotos em ordem só pela luz e pela sombra dos galhos?',
  'Uma faixa rosada anuncia a chegada do Sol.|A sombra do galho fica mais curta perto deste momento.|As estrelas começam a aparecer depois que o Sol se põe.',
  'Entardecer|Amanhecer|Meio-dia solar'
 ],[
  'New Year’s Day','First light',
  'The year begins before the first click. From the riverbank, watch the sky change until night falls again.',
  'A pink glow announces the arrival of the Sun.|The branch casts its shortest shadow around this time.|Stars begin to appear after the Sun sets.',
  'Dusk|Dawn|Solar noon'
 ]);
 theme('brejo','113939 337c75 99daac',[
  'Dia Mundial das Áreas Úmidas','Nas margens da lagoa',
  'Uma ave espera imóvel na beira da lagoa. Um pouco mais perto, há um par de asas quase transparente. Quem mais está por ali?',
  'Tem quatro asas transparentes e faz curvas rápidas sobre a água.|Coaxa entre as folhas e começa a vida como girino.|De pernas compridas, espera por peixes com o bico apontado para a água.',
  'Perereca|Garça|Libélula'
 ],[
  'World Wetlands Day','At the pond’s edge',
  'A rustle in the grass, wings in the air and a reflection in the water. Who shares this pond with you?',
  'It has four clear wings and turns swiftly above the water.|It calls among leaves and begins life as a tadpole.|On long legs, it waits for fish with its bill pointing down.',
  'Tree frog|Heron|Dragonfly'
 ]);
 theme('fauna','392c45 814458 f2ae7c',[
  'Dia Mundial da Vida Selvagem','Rastros na mata',
  'A trilha parece vazia. Aí você encontra um buraco fresco na terra. Que outros sinais os bichos deixaram pelo caminho?',
  'Garras fortes abriram um cupinzeiro para uma língua muito comprida.|Um bico grande e colorido alcança os frutos de um galho fino.|Um casco de placas articuladas desaparece na entrada de uma toca.',
  'Tucano|Tamanduá-bandeira|Tatu'
 ],[
  'World Wildlife Day','Forest tracks',
  'The animals have moved on. The trail still holds clues to three visitors.',
  'Strong claws opened a termite mound for a very long tongue.|A large colourful bill reaches fruit on a thin branch.|A shell of jointed plates disappears into a burrow.',
  'Toucan|Giant anteater|Armadillo'
 ]);
 theme('agua','123553 197e99 83dfeb',[
  'Dia Mundial da Água','Do olho-d’água ao mar',
  'Onde começa o rio que passa pela sua cidade? Nesta rodada, siga a água da nascente até o encontro com o mar.',
  'Água subterrânea aflora entre as pedras.|Um curso menor deságua no rio principal.|O rio termina seu percurso e encontra o mar.',
  'Foz|Afluente|Nascente'
 ],[
  'World Water Day','Spring to sea',
  'A river starts small on the map. Follow its current all the way to the coast.',
  'Groundwater comes to the surface among the rocks.|A smaller stream joins the main river.|The river ends its journey and meets the sea.',
  'River mouth|Tributary|Spring'
 ]);
 theme('solo','422b21 985533 e9bf74',[
  'Dia Nacional da Conservação do Solo','O chão que vive',
  'Levante uma folha caída e olhe bem de perto. O que há entre a camada de folhas e a terra úmida?',
  'Esta camada de folhas caídas amortece o impacto da chuva.|Abrem galerias que ajudam o ar e a água a entrar na terra.|Prendem as plantas ao chão e ajudam a segurar a terra na encosta.',
  'Serapilheira|Raízes|Minhocas'
 ],[
  'National Soil Conservation Day · Brazil','Living ground',
  'Look beneath a fallen leaf. A miniature forest is working under your feet.',
  'This layer of fallen leaves softens the impact of rain.|They tunnel through soil, letting air and water in.|They anchor plants and help hold hillside soil in place.',
  'Leaf litter|Roots|Earthworms'
 ]);
 theme('caatinga','462638 964737 eec35b',[
  'Dia Nacional da Caatinga','Chuva no sertão',
  'Como o umbuzeiro atravessa os meses de seca? As pistas desta rodada estão nas raízes, nas folhas e no caule.',
  'Sou um cacto alto que guarda água no caule verde.|Guardo água em estruturas arredondadas nas raízes e dou o umbu.|Muitas árvores perdem estas estruturas durante a seca para reduzir a perda de água.',
  'Folhas|Mandacaru|Umbuzeiro'
 ],[
  'National Caatinga Day · Brazil','Rain in the backlands',
  'In the Caatinga, each plant tells a story of waiting for rain. Recognise three ways of coping with drought.',
  'I am a tall cactus storing water in a green stem.|I store water in rounded structures on my roots and bear umbu fruit.|Many trees shed these during drought to reduce water loss.',
  'Leaves|Mandacaru cactus|Umbu tree'
 ]);
 theme('vida','1d3a35 4c7940 d1da71',[
  'Dia Internacional da Diversidade Biológica','Muitas vidas numa folha',
  'Mesmo numa só árvore, duas folhas nunca são bem iguais. Comece por essas diferenças e vá abrindo o enquadramento até caber a paisagem inteira.',
  'Mesmo entre indivíduos de uma espécie há diferenças herdadas.|Na flor há uma abelha, um besouro e uma borboleta.|A região reúne uma floresta, um campo e uma lagoa.',
  'Diversidade de ecossistemas|Diversidade de espécies|Diversidade genética'
 ],[
  'International Day for Biological Diversity','Many lives on a leaf',
  'One landscape, seen up close or from a distance. Explore three scales of biodiversity.',
  'Even members of one species have inherited differences.|There is a bee, a beetle and a butterfly on a flower.|The region includes a forest, a grassland and a pond.',
  'Ecosystem diversity|Species diversity|Genetic diversity'
 ]);
 theme('ambiente','153a31 27845a edd383',[
  'Dia Mundial do Meio Ambiente','Pontes verdes',
  'A estrada separou dois trechos de mata. Por onde um bicho pequeno conseguiria atravessar sem passar pelo asfalto?',
  'Uma faixa de vegetação liga dois fragmentos de floresta.|Uma estrutura permite aos animais atravessar por baixo da pista.|Esta vegetação cresce nas margens e protege o curso d’água.',
  'Passagem subterrânea de fauna|Corredor ecológico|Mata ciliar'
 ],[
  'World Environment Day','Green bridges',
  'A road cuts through the landscape. Help the team reconnect forest patches and care for the riverbank.',
  'A strip of vegetation links two forest patches.|A structure allows animals to cross below the road.|This vegetation grows on the banks and protects the stream.',
  'Wildlife underpass|Ecological corridor|Riparian forest'
 ]);
 theme('oceanos','122b50 3753a0 7ccfca',[
  'Dia Mundial dos Oceanos','Sob a superfície',
  'Três silhuetas passam debaixo do barco. Uma delas precisa voltar à superfície para respirar. Qual você espera ver primeiro?',
  'Subo para respirar pelo espiráculo e amamento meus filhotes.|Meus oito braços têm ventosas.|Sou um peixe com esqueleto de cartilagem e fendas branquiais laterais.',
  'Polvo|Tubarão|Baleia'
 ],[
  'World Oceans Day','Below the surface',
  'Three silhouettes pass beneath the boat. One must surface for air.',
  'I breathe through a blowhole and nurse my young.|My eight arms have suckers.|I am a fish with a skeleton of cartilage and gill slits on my sides.',
  'Octopus|Shark|Whale'
 ]);
 theme('mangue','193735 477560 e69e61',[
  'Dia Internacional para a Conservação do Ecossistema de Manguezais','Raízes de maré',
  'A maré baixou e deixou à mostra as raízes e os buracos na lama. De quem são os rastros que chegam até a água?',
  'Minhas raízes saem do tronco como escoras sobre o lodo.|Faço tocas na lama e tenho um par de pinças.|Aqui a água doce do rio se mistura à água salgada do mar.',
  'Mangue-vermelho|Estuário|Caranguejo-uçá'
 ],[
  'International Day for the Conservation of the Mangrove Ecosystem','Tidal roots',
  'As the sea retreats, paths emerge between mangrove roots. Each mark in the mud tells a coastal story.',
  'My prop roots grow from the trunk like stilts over mud.|I dig burrows in mud and have a pair of claws.|Fresh river water mixes with salty seawater here.',
  'Red mangrove|Estuary|Mangrove crab'
 ]);
 theme('foto','292839 775362 edae75',[
  'Dia Mundial da Fotografia','À distância de um olhar',
  'A ave pousou longe. Para conseguir a foto sem dar mais um passo, o que você tiraria da mochila?',
  'Aproxima o enquadramento sem encurtar a distância até a ave.|Um tempo de exposição bem curto ajuda a congelar o bater das asas.|Este suporte de três pernas mantém a câmera firme durante a espera.',
  'Tripé|Teleobjetiva|Obturador em alta velocidade'
 ],[
  'World Photography Day','A respectful distance',
  'A bird lands far from the trail. Make its portrait without disturbing it.',
  'It tightens the frame without bringing you closer to the bird.|A very short exposure helps freeze beating wings.|This three-legged support keeps a camera steady while you wait.',
  'Tripod|Telephoto lens|Fast shutter speed'
 ]);
 theme('biologia','133637 297864 b5d981',[
  'Dia do Biólogo · Brasil','Caderno de quem observa',
  'Amanhã, outra pessoa vai voltar ao lugar onde você avistou uma ave. O que vale a pena anotar antes de ir embora?',
  'Permite ver de longe o desenho das penas de uma ave.|Guarda data, horário, local e condições de cada observação.|Uma sequência de escolhas entre características ajuda a identificar uma espécie.',
  'Caderno de campo|Chave de identificação|Binóculo'
 ],[
  'Biologist’s Day · Brazil','Observer’s notebook',
  'Someone will try to repeat today’s observations. Help the biology team organise its field notes.',
  'It brings distant feather patterns into view.|It holds the date, time, place and conditions of each observation.|A sequence of choices between traits helps identify a species.',
  'Field notebook|Identification key|Binoculars'
 ]);
 theme('vet','362948 76517c eab8ca',[
  'Dia do Médico-Veterinário · Brasil','O caminho de volta',
  'A ave já pode voltar a voar. Abra a ficha de atendimento e acompanhe o que a equipe fez antes e depois da soltura.',
  'A equipe clínica registra exames e a evolução de cada animal aqui.|Nesta etapa, a equipe acompanha a recuperação das habilidades para a vida livre.|Depois da soltura, os pesquisadores acompanham o retorno da ave ao ambiente.',
  'Reabilitação|Prontuário veterinário|Monitoramento pós-soltura'
 ],[
  'Veterinarian’s Day · Brazil','The way home',
  'A wildlife team follows a recovering bird. From its first record to free flight, every step has a purpose.',
  'Clinicians record examinations and each animal’s progress here.|The team tracks the return of skills needed in the wild during this stage.|Researchers follow the bird after it returns to its habitat.',
  'Rehabilitation|Veterinary record|Post-release monitoring'
 ]);
 theme('ave','222e4e 3e6692 f1c963',[
  'Dia da Ave · Brasil','Coral da manhã',
  'Tem barro novo no alto do poste e alguém anda batendo no tronco. Quantas aves você reconhece sem ver nenhuma delas?',
  'Paro no ar diante da flor para alcançar o néctar.|Meu bico bate no tronco como um tambor.|Minha casa arredondada é feita de barro e lembra um forno.',
  'João-de-barro|Pica-pau|Beija-flor'
 ],[
  'Bird Day · Brazil','Dawn chorus',
  'Before you see the singers, look for signs of them in the garden.',
  'I hover in front of a flower to reach nectar.|My bill drums against a tree trunk.|My round mud house resembles an oven.',
  'Rufous hornero|Woodpecker|Hummingbird'
 ]);
 theme('pantanal','14333f 2d736e f19b78',[
  'Dia do Pantanal','O pulso da planície',
  'A mesma régua aparece em três fotos da margem do rio. A marca da água conta em que época cada uma foi tirada.',
  'As águas sobem e começam a alcançar os campos.|O nível alto mantém grandes áreas inundadas.|O nível baixa e volta a mostrar as margens.',
  'Vazante|Enchente|Cheia'
 ],[
  'Pantanal Day · Brazil','Pulse of the floodplain',
  'A river gauge follows the rhythm of water. Gather records from three moments on the plain.',
  'The water rises and begins to reach the grasslands.|High water keeps large areas flooded.|The level drops and reveals the banks again.',
  'Receding water|Rising water|High water'
 ]);
 theme('onca','392824 924a25 f6c856',[
  'Dia Nacional da Onça-Pintada','Assinatura de rosetas',
  'A câmera da outra trilha registrou uma onça na mesma noite. Como saber se é a que passou por aqui?',
  'Estas manchas formam padrões individuais que permitem comparar o mesmo lado do corpo.|Registra o animal que passa diante de um sensor sem a presença do fotógrafo.|É a impressão da pata na lama.',
  'Rosetas|Pegada|Armadilha fotográfica'
 ],[
  'National Jaguar Day · Brazil','Signature rosettes',
  'Two night photographs arrive at camp. Did the same jaguar walk along both trails?',
  'These markings have individual patterns that can be compared on the same flank.|It records an animal passing a sensor without the photographer being there.|A paw leaves this impression in the mud.',
  'Rosettes|Footprint|Camera trap'
 ]);
 theme('montanha','1c3048 546795 d5ccec',[
  'Dia Internacional das Montanhas','Além da neblina',
  'Quando a neblina abriu, deu para ver o caminho inteiro. Em que trecho da subida foi feita cada anotação do diário?',
  'É o ponto mais alto da montanha.|É a parte inclinada que sobe em direção ao topo.|É a faixa mais baixa entre duas montanhas.',
  'Encosta|Vale|Cume'
 ],[
  'International Mountain Day','Beyond the mist',
  'The clouds part and the landscape emerges. Identify the three places in the mountain diary.',
  'The highest point of the mountain.|The sloping side leading to the top.|The lower land between two mountains.',
  'Slope|Valley|Summit'
 ]);
 theme('pampa','243d38 6f803e efcd82',[
  'Dia do Bioma Pampa','Onde o vento passa',
  'O capim alto esconde quase tudo. Uma cabeça aparece acima dele enquanto um alarme soa lá adiante. Quem está de vigia?',
  'Sou a maior ave do Brasil. Corro pelos campos e não voo.|Sou um canídeo de focinho fino e cauda peluda que percorre os campos.|Meu grito parece repetir meu nome. Faço o ninho no chão em áreas abertas.',
  'Graxaim-do-campo|Ema|Quero-quero'
 ],[
  'Pampa Biome Day · Brazil','Where the wind passes',
  'In the southern grasslands, the grass moves before you hear the wind. Look for a running bird, a small canid and a sentinel.',
  'I am Brazil’s largest bird. I run across the grassland and cannot fly.|I am a slender-snouted canid with a bushy tail roaming the fields.|My loud alarm call carries over the fields. I nest on open ground.',
  'Pampas fox|Greater rhea|Southern lapwing'
 ]);
 theme('polen','482a48 934652 ffd279',[
  'Expedição dos polinizadores','O recado da flor',
  'Você deixou a câmera apontada para uma flor. Na volta, encontrou três visitantes nas fotos. Quem passou por lá?',
  'Minhas asas têm escamas coloridas e desenrolo uma tromba para beber néctar.|Bato as asas tão rápido que pareço parado diante da flor. Tenho penas.|Voltei para a colmeia com pelotas de pólen nas pernas.',
  'Abelha|Borboleta|Beija-flor'
 ],[
  'Pollinator expedition','A message from a flower',
  'Three visitors shared a garden. Find out who left each clue among the flowers.',
  'My wings have colourful scales. I unroll a long tube to sip nectar.|I beat my wings so fast I seem to hover at the flower. I have feathers.|I flew back to the hive with balls of pollen on my legs.',
  'Bee|Butterfly|Hummingbird'
 ]);
 theme('coro','102c43 19656d bceaa2',[
  'Noite dos anfíbios','O coro da lagoa',
  'Choveu e a lagoa voltou a encher. Entre os primeiros ovos e a rã que já salta na margem, o que mudou?',
  'Na primeira imagem, há pequenas esferas de gelatina com centros escuros.|Na segunda, nado com a cauda e ainda não tenho patas.|Na última, minhas quatro patas estão formadas e a cauda desapareceu.',
  'Girino|Rã jovem|Ovos'
 ],[
  'Amphibian night','The pond chorus',
  'Summer rain filled a pond. Join the community to put together a photographic record of a frog.',
  'The first image shows jelly spheres with dark centres.|In the second I swim with my tail and have no legs yet.|In the last image all four legs have formed and my tail is gone.',
  'Tadpole|Young frog|Eggs'
 ]);
 theme('inventario','253342 3e6d72 e8c489',[
  'Expedição científica','Três cadernos de campo',
  'Um observador ficou parado, outro seguiu a trilha e uma câmera passou a noite na mata. De quem é cada registro?',
  'Uma paca disparou sozinha o sensor da câmera na madrugada.|Sem sair do lugar, contei por dez minutos as aves que consegui ver ou ouvir.|Percorri a mesma linha marcada no mapa em todas as visitas.',
  'Ponto de contagem|Armadilha fotográfica|Transecto'
 ],[
  'Research expedition','Three field notebooks',
  'Two observers and a camera returned from the trail. Match each observation to its survey method.',
  'A paca triggered the camera sensor on its own before dawn.|From one spot, I counted every bird I saw or heard for ten minutes.|On each visit I walked the same line marked on a map.',
  'Point count|Camera trap|Transect'
 ]);
 theme('atlantica','103831 21775c fdbca6',[
  'Dia da Mata Atlântica','Um andar de cada vez',
  'Uma foto foi feita rente ao chão. Outra, tão alto que o sol bate direto nas folhas. Onde a terceira se encaixa?',
  'Folhas caídas e gravetos formam uma camada sobre o solo.|Arbustos e mudas crescem à sombra das árvores maiores.|As copas vizinhas formam um teto verde acima da trilha.',
  'Serapilheira|Dossel|Sub-bosque'
 ],[
  'Atlantic Forest Day','One layer at a time',
  'Follow the lens from the damp ground into the light. Identify the layer in each forest photo.',
  'Fallen leaves and twigs form a layer on the ground.|Shrubs and saplings grow in the shade of taller trees.|Neighbouring crowns form a green roof over the trail.',
  'Leaf litter|Canopy|Understorey'
 ]);
 theme('serie','37264b 79466a fbd480',[
  'Aniversário da primeira série','A primeira carta',
  'A primeira série saiu em 10 de junho de 2026. Para o aniversário, separe uma carta de que você gosta e olhe os dois lados dela.',
  'Mostro o animal fotografado e o nome da espécie.|Mesmo com a carta virada para baixo, minha ilustração fica visível.|Reúno as cartas que você escolheu colar nas páginas.',
  'Álbum|Verso|Frente'
 ],[
  'First series anniversary','The very first card',
  'Our first series arrived on 10 June 2026. Revisit your collection to help build the anniversary exhibit.',
  'I show the photographed animal and its species name.|My illustration is visible even when the card is face down.|I hold the cards you chose to stick on my pages.',
  'Album|Card back|Card front'
 ]);
 theme('mico','562e22 a44b2a fbd574',[
  'Conservação do mico-leão-dourado','Uma ponte entre copas',
  'Os micos chegaram à última árvore antes da estrada. Que caminho permitiria chegar às copas do outro lado?',
  'Sou a ilha de mata cercada por pastos.|Sou uma faixa de vegetação que conecta dois trechos de floresta.|Passo por cima da estrada e ofereço uma travessia entre as copas.',
  'Ponte de dossel|Fragmento florestal|Corredor ecológico'
 ],[
  'Golden lion tamarin conservation','A bridge between crowns',
  'A group of tamarins lives in an isolated patch of Atlantic Forest. Help the team read the landscape map.',
  'I am an island of forest surrounded by pasture.|I am a strip of vegetation linking two forest patches.|I cross above a road to connect the treetops on either side.',
  'Canopy bridge|Forest fragment|Wildlife corridor'
 ]);
 theme('amazonia','102e3d 116658 bde48e',[
  'Dia da Amazônia','O mapa do rio',
  'Na curva do rio, a canoa passa por uma faixa de terra cercada de água. Que outras formas aparecem nas fotos da viagem?',
  'Sou um curso de água estreito que passa entre árvores.|Dois rios se encontram neste ponto do mapa.|Fico cercada por água de todos os lados, em pleno rio.',
  'Confluência|Ilha fluvial|Igarapé'
 ],[
  'Amazon Day','The river map',
  'The canoe rounds a bend. Compare the features in three expedition photos.',
  'I am a narrow stream flowing between trees.|Two rivers meet at this point on the map.|Water surrounds me on all sides in the middle of the river.',
  'Confluence|River island|Forest stream'
 ]);
 theme('cerrado','50332a 925232 ffe490',[
  'Dia do Cerrado','Água sob o capim',
  'De cima da chapada, o capim parece ir até o horizonte. Repare onde começam as árvores para descobrir por onde passa a água.',
  'Sou uma área úmida onde se destacam buritis.|As copas das árvores se tocam acima do pequeno curso de água, formando um túnel.|Sou uma extensão aberta de gramíneas e outras ervas, quase sem arbustos.',
  'Vereda|Campo limpo|Mata de galeria'
 ],[
  'Cerrado Day','Water under the grass',
  'From the plateau, follow the water and spot three different Cerrado habitats.',
  'I am a wetland dotted with buriti palms.|The trees meet over a stream to form a tunnel of foliage.|I am open grassland with herbs and almost no shrubs.',
  'Palm wetland|Open grassland|Gallery forest'
 ]);
 theme('morcegos','171e3d 554686 fbbd78',[
  'Expedição dos morcegos','Quando a noite abre as asas',
  'Assim que escureceu, três morcegos passaram pelo pomar. Um parou junto a uma flor. O que os outros vieram buscar?',
  'Minha língua alcança o líquido doce no fundo da flor.|Carrego um figo maduro para comer em um galho.|Capturei uma mariposa em pleno voo.',
  'Frutos|Néctar|Insetos'
 ],[
  'Bat expedition','When night spreads its wings',
  'Three bat species visit an orchard. The images reveal the food each one prefers.',
  'My tongue reaches the sweet liquid deep in a flower.|I take a ripe fig to a branch to eat it.|I snatched a moth in mid-air.',
  'Fruit|Nectar|Insects'
 ]);
 theme('pegadas','332a28 725244 e3cb99',[
  'Expedição científica','O que ficou na trilha',
  'A câmera disparou tarde demais. Ainda dá para descobrir quem passou por ali olhando o barro, a casca das árvores e os galhos baixos?',
  'Uma sequência de marcas de patas atravessa a lama.|Há um conjunto de riscos paralelos feitos por garras na casca.|Fios da pelagem ficaram presos em um ramo baixo.',
  'Pelos|Arranhões|Pegadas'
 ],[
  'Research expedition','Left on the trail',
  'The camera caught an empty path. Study the mud, a tree trunk and the undergrowth to complete your notes.',
  'A line of paw impressions crosses the mud.|Claws left parallel marks on the bark.|Strands from a coat caught on a low branch.',
  'Fur|Scratches|Tracks'
 ]);
 theme('natal','112e30 206154 ffd593',[
  'Natal na floresta','Luzes de dezembro',
  'Na última saída do ano, aparecem três luzes perto do rio. Uma pisca no capim. Outra se desfaz cada vez que a água se mexe.',
  'Sou um inseto que produz pequenos sinais luminosos enquanto voa.|Sou a faixa prateada que se desfaz em ondas na superfície do rio.|Por trás das árvores, sou o satélite natural que ilumina a paisagem.',
  'Vaga-lume|Lua|Reflexo'
 ],[
  'Christmas in the forest','December lights',
  'The team gathers by the river for the last watch of the season. Where does each glimmer come from?',
  'I am an insect flashing tiny signals as I fly.|I am a silver band that breaks into ripples on the river.|Behind the trees, I am the natural satellite lighting up the landscape.',
  'Firefly|Moon|Reflection'
 ]);
 return book;
})();
