# Frentes de carta do Equilíbrio

## O que pertence à carta

A frente mostra nome, identificação, Água, Refúgio, Conexão e Teia, inclusive quando valem zero, custo de Energia, habilidade e efeito integral. Uma habilidade com o mesmo nome da carta aparece só uma vez. O texto inclui os bônus, as penalidades e os complementos de `notes09`. A área de detalhes guarda os cenários, a nota ecológica e dados de coleção.

Na mesa, o custo vem de `actualPrice`. O rodapé sinaliza a oportunidade da rodada ou a defesa direta quando aplicável. Um reforço selecionado usa o seu próprio preço e não recebe o bônus de oportunidade da principal. A ampliação copia a frente já calculada. O total, os recursos disponíveis e a previsão da jogada são informações da partida.

## Molduras e acabamentos

Legado, Atlas, Caderneta, Reserva, Fotograma, Várzea e Jubileu conservam seus motivos próprios. O acervo respeita a moldura e o acabamento de cada exemplar. A arte completa estende a foto sob a área de leitura com contraste reduzido. O acabamento holográfico acrescenta o brilho. As duas características podem coexistir.

O Legado tem duas gerações no Equilíbrio. Antes de 21/12/2026 às 16h04 de Brasília (19h04 UTC), o exemplar usa a moldura original de `ClassicFace`, com a faixa de Energia à esquerda, os quatro fatores e a regra completa. A partir desse instante, usa o modelo escuro com a borda de raridade contínua. A escolha usa `minted_at` da emissão. Uma troca de titular não a altera. Datas ausentes, inválidas ou sem indicação de fuso preservam o original. As seis molduras bônus e o Super Trunfo independem desse corte.

A mesa recebe o índice 7 para o Legado anterior e 0 para o novo. Reproduz a cor do bioma e a ordem dos fatores do original, usando a miniatura da espécie. A data, o medidor e a numeração do exemplar ficam no acervo.

Ao selecionar “Minha coleção”, a mesa recebe uma vaga por espécie. Se houver cópias diferentes, a primeira em ordem de `card_id` define a moldura e o acabamento na partida. A mesa usa a miniatura autorizada da espécie. Os baralhos livres e a partida guiada usam Atlas. A aparência não altera o custo nem o efeito da carta.

## Como manter

1. Use o ID de catálogo estável. Em `equilibrio/cartas.js`, confira se a habilidade descreve cada condição, bônus, duração e exceção do motor. Há um único construtor em `equilibrio/frente.js` para o React do acervo e os elementos da mesa isolada.
2. Para uma espécie, confira a grafia do nome científico, sinônimos em `emae/acervo-equilibrio.js` e correspondência com a ficha. A coleção usa foto, ponto focal, autoria, família, bioma, estado de conservação e número do exemplar quando disponíveis.
3. Na mesa, use apenas miniaturas de fotografias autorizadas em `equilibrio/fauna/ID.webp`. Registre autoria, ponto focal e metadados em `equilibrio/fauna.js`. Na ausência de autorização, mantenha a ficha com a marca de fauna, sem associar outra espécie. Em caso de retirada de autorização, remova também a miniatura e a referência. A mesa recebe somente números de catálogo e índices validados de moldura e acabamento, sem identificadores da conta ou links externos.
4. Para um apoio, use uma ilustração 3:2 em `equilibrio/pixel/ID.webp`, com a ação principal no centro e uma alternativa textual em `description`. A série atual usa pixel art provisória gerada por IA, indicada no rodapé. Ao substituir artes, atualize também os créditos e o texto alternativo. Preserve a sequência das séries de pacotes já abertas.
5. Mantenha a proporção externa de 63 × 88 em todas as molduras. O Legado original mantém a janela interna e o medidor do exemplar. Nas demais frentes, a imagem ocupa a largura e tem altura de 71% da largura. O nome começa no bloco seguinte. A faixa dos fatores começa em 87,15% e as regras em 102,55% da largura. Uma carta de 300 px tem altura de 419,05 px e janela de 300 × 213 px. O conteúdo precisa caber até o rodapé, sem reticências, rolagem interna ou encobrimento da foto.
6. Atualize as versões de cache dos arquivos afetados nos dois HTML e, ao mudar a mesa, em `emae/equilibrio.js`. Preserve o isolamento do iframe. Confira as sete molduras, os quatro formatos, a troca com Super Trunfo e a ampliação.

## Verificação local

Use React e React DOM 18.3.1 com Playwright e Chromium, conforme o fluxo de regressão do repositório. Os testes simulam a sessão e as operações da loja.

```sh
node --test tests/*.test.cjs
node scripts/test-equilibrio-browser.cjs
node scripts/test-emae-cartas-browser.cjs
node scripts/test-emae-estudio-browser.cjs
node scripts/test-emae-pacotes-browser.cjs
```

O teste de Equilíbrio executa também `scripts/test-equilibrio-frentes-browser.cjs`. Ele confere a mesa, as imagens, os atributos, os limites de texto e as posições nos tamanhos de miniatura e de leitura. Defina `WL_ARTIFACTS` para guardar capturas. Em uma expansão, confira as contagens esperadas e a cobertura dos cenários nas séries de teste.

O teste automatizado compara os textos com o catálogo usado pelo motor. Ao criar uma habilidade, revise também se o texto descreve corretamente o comportamento em partida. Faça a conferência visual de nomes longos, créditos e cortes em um aparelho real sempre que disponível.
