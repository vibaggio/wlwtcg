# Naturalismo Digital · Expedições

Incremento da interface de Expedição fotográfica sobre a versão 74f67d3, na branch feat/naturalismo-expedicoes. Relacionado à issue #34.

## Direção

Ilustrar as sete trilhas como paisagens de um caderno de campo. Mostrar o bioma, a trilha e o equipamento selecionados, facilitar a comparação de previsões e manter as consultas opcionais recolhidas. Dar destaque à saída em curso, à escolha em caso de chuva ou neblina e ao resultado confirmado.

## Limites

Manter a prévia, a partida, as decisões e a revelação sob controle do servidor. Preservar a identidade do pedido nas tentativas de recuperação. Não alterar o catálogo, o inventário, os preços, a duração, as probabilidades ou as fotografias. Reutilizar os diários e as orientações de habitat.

## Revisão e manutenção

As paisagens em brand/trilhas são ilustrações originais geradas para o jogo. Cada trilha usa uma imagem WebP independente. O mapa é esquemático e mostra apenas referências visuais de biomas. Nenhum ponto indica avistamentos ou coordenadas reais de jogadores. O seletor inclui somente destinos oferecidos pelo servidor.

O teste scripts/test-expedition-browser.cjs verifica a navegação no mapa, as imagens, a retomada da saída, chuva e neblina, o relógio, a recuperação após falha e o resultado com e sem carta. Para salvar capturas das simulações locais, defina WL_ARTIFACTS com um diretório de saída. A homologação autenticada usa contas descartáveis.

Para reverter, reverta o incremento do frontend com suas referências de cache e ilustrações. Não há migração de banco de dados.
