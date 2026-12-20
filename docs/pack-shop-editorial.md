# Ema'ẽ · Pacotes em preparação

Na Loja, em **Pacotes**, a oferta de **Fauna do Brasil** continua no topo. Pampa e Felidae mantêm a posição e os arquivos WebP originais. As novas capas ficam em **Próximas coleções**, com seis por tema. A seleção inicial é Fauna. Apenas o tema selecionado entra na página. A seleção continua visível ao trocar o idioma e após pausar uma abertura.

## Programação da vitrine

A ordem de `PACK_PREVIEW_SERIES` em `shop-and-album.js` define a ordem dos temas. `previewFrom: null` deixa uma série visível a partir da implantação. Esse é o valor inicial das três. Para adiar uma prévia, use uma data UTC completa no formato `AAAA-MM-DDTHH:mm:ssZ`. Uma data inválida oculta a série. A página aberta atualiza a seleção disponível quando o horário chega. O relógio do navegador controla só a apresentação. Os arquivos públicos podem ser vistos antes de qualquer data.

Para editar uma capa, ajuste a entrada `plannedPack` e a arte em `brand/packs`. Cada par de textos contém português e inglês, nessa ordem. O jogo imprime o nome e o título localizado sobre a arte de 560 × 909 px. A ilustração da capa tem descrição para leitores de tela.

Nenhuma das vinte prévias pode ser comprada ou aberta. Elas não geram oferta, recibo, telemetria de compra, preço, moedas, chances, cartas ou alterações no banco. A data de uma prévia nunca ativa um produto. As capas são ilustrações. A seleção abaixo serve para pesquisa e curadoria, sem garantia de distribuição. Antes de transformar as sugestões em cartas, revisar a taxonomia, a ocorrência regional e as fotografias com crédito e autorização. Ver [controle do catálogo](catalog-expansion-validation.md). Os ambientes internacionais precisam de vínculo próprio antes de entrar nos encontros.

## Seleção editorial

A primeira sugestão de cada linha representa a capa. Os nomes comuns são referências de pesquisa. Não são identificadores de espécie ou listas de sorteio.

| Coleção | Sugestões para cinco cartas |
| --- | --- |
| Aves do mundo | Martim-pescador-comum, Beija-flor-tesoura-verde, Grou-do-japão, Avestruz, Cacatua-de-crista-amarela |
| Canídeos | Raposa-vermelha, Lobo-cinzento, Raposa-do-ártico, Feneco, Graxaim-do-campo |
| Ursos | Panda-gigante, Urso-polar, Urso-pardo, Urso-de-óculos, Urso-malaio |
| Abelhas | Mamangava, Jataí, Mandaçaia, Uruçu-nordestina, Abelha-europeia |
| Golfinhos e orcas | Orca, Golfinho-nariz-de-garrafa, Golfinho-rotador, Golfinho-comum, Baleia-piloto-de-aleta-curta |
| Pinguins | Pinguim-imperador, Pinguim-de-adélia, Pinguim-rei, Pinguim-de-magalhães, Pinguim-das-galápagos |
| Savana africana | Elefante-da-savana, Girafa-masai, Zebra-das-planícies, Gnu-azul, Guepardo |
| Taiga | Alce, Castor-canadense, Lince-do-canadá, Lebre-americana, Carcaju |
| Tundra ártica | Boi-almiscarado, Rena, Coruja-das-neves, Lebre-ártica, Lêmingue-marrom |
| Desertos da Austrália | Canguru-vermelho, Diabo-espinhoso, Bilby-grande, Varano-perentie, Rato-saltador-de-spinifex |
| Recifes de coral | Peixe-palhaço, Tridacna-gigante, Tartaruga-verde, Bodião-napoleão, Tubarão-de-pontas-brancas-de-recife |
| Florestas temperadas | Esquilo-vermelho, Pica-pau-malhado-grande, Texugo-europeu, Corço, Gaio-europeu |
| Amazônia | Tucano-toco, Boto-cor-de-rosa, Peixe-boi-da-amazônia, Gavião-real, Preguiça-real |
| Cerrado | Lobo-guará, Tamanduá-bandeira, Seriema, Tatu-canastra, Ipê-amarelo-do-cerrado |
| Pantanal | Capivara, Tuiuiú, Cervo-do-pantanal, Jacaré-do-pantanal, Ariranha |
| Caatinga | Tatu-bola-do-nordeste, Mocó, Asa-branca, Arara-azul-de-lear, Mandacaru |
| Mata Atlântica | Mico-leão-dourado, Saíra-sete-cores, Muriqui-do-norte, Jacutinga, Pau-brasil |
| Manguezais | Guará, Caranguejo-uçá, Garça-branca-grande, Mangue-vermelho, Mangue-branco |
| Pampa | Veado-campeiro, Ema, Quero-quero, Zorrilho, Tuco-tuco-das-dunas |
| Felidae | Onça-pintada, Tigre, Leopardo, Puma, Gato-maracajá |

## Referências para a curadoria

- [IBGE sobre os biomas brasileiros](https://educa.ibge.gov.br/jovens/materias-especiais/21592-os-biomas-brasileiros.html) e [National Geographic sobre biomas](https://education.nationalgeographic.org/resource/five-major-types-biomes/).
- [Animal Diversity Web](https://animaldiversity.org/) para os grupos de fauna e [NOAA sobre orcas](https://www.fisheries.noaa.gov/species/killer-whale).
- [Parks Canada sobre a floresta boreal](https://www.parks.canada.ca/pn-np/ns/cbreton/decouvrir-discover/environ/eco/boreale-boreal) e [Parks Australia sobre a fauna do deserto](https://uluru.gov.au/discover/nature/animals/).

## Testes

Rode `node --test tests/*.test.cjs pantanal/*.test.cjs`. Com as dependências do fluxo de navegador, rode `node scripts/test-shop-checkout-browser.cjs` e `node scripts/test-emae-pacotes-browser.cjs`. Verifique os rótulos, as imagens, a alternativa textual, a navegação com teclado, os dois idiomas, os temas e a retomada do mesmo pedido.
