# Mapa de trilhas

O mapa substitui as seis miniaturas na Base de campo. A miniatura do mundo e a placa de localização abrem o seletor. Toque no Brasil e escolha o bioma pela região ou pelo nome. O Pantanal oferece Margens do rio e Mata ciliar.

**Usar na base** confirma o destino. **Planejar saída** abre a mochila da saída livre. **Trocar trilha no mapa** mantém o equipamento, a tenda e a opção de variar o terreno. Fechar o mapa sem confirmar preserva o destino anterior. A comparação abre a paisagem destacada e só altera a base quando o jogador confirma. Depois da primeira confirmação, o mapa volta ao destino da visita. Fechar o jogo encerra essa lembrança.

## Manutenção

A versão anterior continua disponível para clientes que já carregaram o lançador antigo. O novo pacote resulta da aplicação das alterações de interface ao documento da v2. A geração confere a identidade da base, atualiza a política de scripts do documento isolado e registra a impressão do pacote no lançador. Não há carga de mapas externos nem alteração de carteira ou banco.

Edite os arquivos de origem desta pasta. Na raiz do repositório, execute os comandos abaixo com Node.js. O ensaio de navegador usa React 18.3.1, ReactDOM 18.3.1 e Playwright com Chromium e dados simulados.

```sh
node scripts/atlas/build.cjs
node scripts/atlas/build.cjs --check
node --test tests/trilhas-play.test.cjs tests/trilhas-guia.test.cjs
node scripts/test-trilhas-pages-browser.cjs
```

Em novas publicações, atualize a versão do lançador no índice. Para reverter esta publicação, reverta o commit de integração. As versões anteriores do jogo ficam intactas.

## Cartografia

O arquivo de geometria contém caminhos vetoriais projetados para exibição em tela. Os nomes ligam os seis polígonos ao catálogo de rotas do jogo. As cores representam destinos disponíveis no jogo. O cinza informa que não existem trilhas disponíveis naquela região.

- [IBGE, Biomas e Sistema Costeiro-Marinho do Brasil, 2025](https://geoftp.ibge.gov.br/informacoes_ambientais/estudos_ambientais/biomas/vetores/2025_Biomas-e-Sistema-Costeiro-Marinho-do-Brasil-1-250000_shp.zip), escala original de 1 para 250.000. Polígonos simplificados em conjunto para preservar limites comuns, com remoção de ilhas pequenas para esta escala de tela.
- [Natural Earth](https://www.naturalearthdata.com/), malha mundial de países em 1 para 110 milhões, distribuição @d3-maps/atlas 1.0.0. Projeção Natural Earth 1 com d3-geo 3.1.1. Os pontos de chamada dos biomas foram calculados no interior dos polígonos. Não correspondem a locais de ocorrência de espécies.
