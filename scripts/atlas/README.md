# Mapa de trilhas

Acesse **Mapa de trilhas** na Base de campo ou **Mapa** na mochila. Toque no Brasil e escolha o bioma pela região ou pelo nome. O Pantanal oferece Margens do rio e Mata ciliar.

**Usar na base** confirma o destino. **Planejar saída** abre a mochila da saída livre. Trocar de trilha a partir da mochila mantém o equipamento, a tenda e a opção de variar o terreno. Fechar o mapa sem confirmar preserva o destino anterior. A comparação abre a paisagem destacada e só altera a base quando o jogador confirma. Depois da primeira confirmação, o mapa volta ao destino da visita. Fechar o jogo encerra essa lembrança.

## Base de campo

**Saída guiada** destaca Frutos na mata e mantém os outros onze roteiros, o treino no visor e os desafios em seções expansíveis. Os objetivos ficam no Caderno. **Saída livre** permite partir com a câmera básica ou montar uma mochila de seis espaços. As condições e o destino orientam a sugestão. Um empréstimo impede o pagamento até quando o acessório fica guardado. Retirar empréstimos mantém itens próprios e o guia incluído.

Em **Equipamentos**, a comparação usa o catálogo do jogo, a função de oscilação da mira e o tempo de foco de cada acessório. Assistir e a demonstração de vento afetam somente a prévia. A câmera continua disponível durante a partida. O jogador pode trocar os binóculos pelo tripé ou pelo monopé antes de vasculhar.

## Manutenção

As versões publicadas continuam disponíveis para clientes com o lançador antigo. O gerador do mapa produz a v3 e chama o gerador de encontros da v4. A pasta `camp/` contém os fontes da interface da v5. O gerador da v5 verifica a v4, atualiza a política de scripts do documento isolado e registra o SHA-256 do pacote no lançador. Não há carga de mapas externos nem alteração de carteira ou banco.

Edite os arquivos de origem desta pasta. Na raiz do repositório, execute os comandos abaixo com Node.js. O ensaio de navegador usa React 18.3.1, ReactDOM 18.3.1 e Playwright com Chromium e dados simulados.

```sh
node scripts/atlas/build.cjs --check
node scripts/atlas/camp/build.cjs
node scripts/atlas/camp/build.cjs --check
node --test tests/trilhas-play.test.cjs tests/trilhas-guia.test.cjs
node scripts/test-trilhas-pages-browser.cjs
```

Em novas publicações, atualize a versão do lançador no índice. Para reverter esta publicação, reverta o commit de integração. As versões anteriores do jogo ficam intactas.

## Cartografia

O arquivo de geometria contém caminhos vetoriais projetados para exibição em tela. Os nomes ligam os seis polígonos ao catálogo de rotas do jogo. As cores representam destinos disponíveis no jogo. O cinza informa que não existem trilhas disponíveis naquela região.

- [IBGE, Biomas e Sistema Costeiro-Marinho do Brasil, 2025](https://geoftp.ibge.gov.br/informacoes_ambientais/estudos_ambientais/biomas/vetores/2025_Biomas-e-Sistema-Costeiro-Marinho-do-Brasil-1-250000_shp.zip), escala original de 1 para 250.000. Polígonos simplificados em conjunto para preservar limites comuns, com remoção de ilhas pequenas para esta escala de tela.
- [Natural Earth](https://www.naturalearthdata.com/), malha mundial de países em 1 para 110 milhões, distribuição @d3-maps/atlas 1.0.0. Projeção Natural Earth 1 com d3-geo 3.1.1. Os pontos de chamada dos biomas foram calculados no interior dos polígonos. Não correspondem a locais de ocorrência de espécies.
