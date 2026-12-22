# Frentes de carta do Equilíbrio

## O que pertence à carta

A frente mostra nome, identificação, Água, Refúgio, Conexão e Teia, inclusive quando valem zero, custo de Energia, habilidade e efeito integral. Uma habilidade com o mesmo nome da carta aparece só uma vez. O texto inclui os bônus, as penalidades e os complementos de `notes09`. A área de detalhes guarda os cenários, a nota ecológica e dados de coleção.

Na mesa, o custo vem de `actualPrice`. O rodapé sinaliza a oportunidade da rodada ou a defesa direta quando aplicável. Um reforço selecionado usa o seu próprio preço e não recebe o bônus de oportunidade da principal. A ampliação copia a frente já calculada. O total, os recursos disponíveis e a previsão da jogada são informações da partida.

## Molduras e acabamentos

Legado, Atlas, Caderneta, Reserva, Fotograma, Várzea e Jubileu conservam seus motivos próprios. O acervo respeita a moldura e o acabamento de cada exemplar. A arte completa estende a foto sob a área de leitura com contraste reduzido. O acabamento holográfico acrescenta o brilho. As duas características podem coexistir.

O mesmo exemplar tem a mesma frente em Super Trunfo e Equilíbrio. A modalidade troca apenas o painel de dados. Super Trunfo mostra massa, comprimento, expectativa de vida, raridade e float. Equilíbrio mostra os quatro fatores, o custo em forma de raio e número e a regra completa. O leitor de tela anuncia o nome e o valor da Energia. A foto, a moldura, o título, os símbolos de ambiente, o acabamento e o rodapé ficam nas mesmas posições.

Na coleção, a raridade aparece à direita da barra de float. Nas cartas sem barra, o símbolo fica junto à numeração no rodapé. O círculo cinza marca a Comum, o triângulo verde a Incomum, o losango azul a Rara, a estrela dourada a Lendária e a estrela violeta invertida a Lendária reversa. Os nomes aparecem na ficha e ficam disponíveis aos leitores de tela. O brilho holográfico e a borda iridescente da moldura recente indicam o acabamento. O nome do acabamento fica nos detalhes. A frente respeita `rarity_tier` e `art_style_key` da emissão, inclusive ao reabrir um pacote. Os apoios têm acabamento próprio e não recebem o float da fauna.

A barra do Super Trunfo usa a escala de 0 a 1 e mantém o marcador visível nos extremos. No Legado original ela aparece também em Equilíbrio. A ficha mostra o float com seis casas decimais em “Detalhes da carta”. Quando falta o float, a carta mantém o selo de raridade e omite o medidor. O rodapé compacto do Legado original preserva a autoria e a numeração.

O Legado tem duas gerações. Antes de 21/12/2026 às 16h04 de Brasília (19h04 UTC), o exemplar usa a moldura original de `ClassicFace`. A partir desse instante, usa o modelo escuro com a borda de raridade contínua. A escolha usa `minted_at` da emissão nos dois jogos. Uma troca de titular não a altera. Datas ausentes, inválidas ou sem indicação de fuso preservam o original. As seis molduras bônus independem desse corte.

A mesa recebe o índice 7 para o Legado anterior e 0 para o novo. Reproduz a cor do bioma e a ordem dos fatores do original, usando a miniatura da espécie. A data, o medidor e a numeração do exemplar ficam no acervo.

Ao selecionar “Minha coleção”, a mesa recebe uma vaga por espécie. Se houver cópias diferentes, a primeira em ordem de `card_id` define a moldura e o acabamento na partida. A mesa usa a miniatura autorizada da espécie. Os baralhos livres e a partida guiada usam Atlas. A aparência não altera o custo nem o efeito da carta.

## Apoios nos pacotes e na mesa

Desde 21/12/2026 às 19h47 de Brasília (22h47 UTC), cada pacote grátis ou de moedas traz cinco cartas de fauna e um apoio (70%) ou dois (30%). Vale o instante de abertura confirmado pelo servidor. Os pacotes anteriores conservam a regra vigente na emissão, inclusive ao retomar uma compra. As outras origens de recompensa continuam fora dessa distribuição.

O servidor sorteia um UUID v4 por abertura. A função `supportCount` usa os oito primeiros dígitos hexadecimais como uma fração de 32 bits. Valores abaixo de 0,70 dão uma carta. Os demais dão duas. Cada abertura do lote tem um resultado próprio, inclusive quando a data é compartilhada. Mantemos a rotação completa dos 30 títulos e a primeira estrutura garantida. A combinação da abertura com a posição do apoio identifica a unidade no histórico. A estante soma as unidades por título e acabamento, mantendo a contagem de títulos distintos. Um eventual mercado exigirá controle de titularidade e transações no servidor.

A partir de 21/12/2026 às 20h21 de Brasília (23h21 UTC), cada apoio usa uma metade diferente dos 12 dígitos finais desse UUID. Cada bloco de seis dígitos representa uma fração de 24 bits. Os intervalos começam em 0 para comum, 0,92 para holográfica, 0,965 para arte completa e 0,99 para arte completa holográfica. Aberturas anteriores conservam os apoios comuns. O acabamento acompanha a unidade na ampliação e na mesa. Ao escolher cópias de um título, entram primeiro as versões de arte completa holográfica, arte completa e holográfica, seguidas das comuns.

Na revelação, os apoios aparecem um a um após a fauna. O resumo identifica cada apoio recebido. Os cinco animais continuam formando a equipe inicial do Super Trunfo. Retomar uma abertura ou repetir a consulta dos apoios preserva o resultado.

No Equilíbrio, os botões + e − ajustam a quantidade de cada apoio. O baralho livre aceita repetições até o limite geral de 20 cartas. Em Minha coleção, cada apoio também respeita o estoque do jogador. A fauna mantém uma vaga por espécie. Jogar preserva a coleção.

O baralho registra os números de catálogo em ordem, inclusive os repetidos. Antes de embaralhar, o motor usa um identificador por exemplar de apoio para separar trocas, compras, custos, reforços, retornos e crescimento. A carta impressa sempre usa o número de catálogo. Cada Hospital oferece uma vaga e cada Rádio cobre uma resposta. Os limites por rodada, a resposta única por crise e os descontos sem acúmulo continuam em vigor.

## Ambientes da espécie

Uma espécie pode usar vários ambientes. A foto traz até três símbolos em ordem de catálogo e indica quantos outros há. O exemplar aberto e a ampliação na mesa trazem a legenda completa. A coleção permite combinar o filtro de ambiente com o bioma regional do catálogo. A busca da mesa aceita nomes de ambientes sem acentos. O rodapé conserva a autoria e a identificação do exemplar.

Use as chaves de habitat de `equilibrio/ambientes.js` independentemente do país. Cadastre cada espécie pelo nome científico, incluindo os sinônimos necessários. As associações expressam usos conhecidos, sem determinar a origem da foto, a distribuição completa ou a chance de encontro. O teste de acervo confere as fichas de `data/habitat-catalog-pilot.json`. Punaré e tapiti ficam em revisão até a confirmação dos ambientes. Para as duas mamangavas, a associação a cultivos se baseia na [polinização do maracujá-amarelo no Vale do Submédio São Francisco](https://www.scielo.br/j/rbf/a/48YpGMmHp4BkpyNYKG6fpDk/?lang=pt).

## Como manter

1. Use o ID de catálogo estável. Em `equilibrio/cartas.js`, confira se a habilidade descreve cada condição, bônus, duração e exceção do motor. Há um único construtor em `equilibrio/frente.js` para o React do acervo e os elementos da mesa isolada.
2. Para uma espécie, confira a grafia do nome científico, sinônimos em `emae/acervo-equilibrio.js` e correspondência com a ficha. A coleção usa foto, ponto focal, autoria, família, bioma, estado de conservação e número do exemplar quando disponíveis.
3. Na mesa, use apenas miniaturas de fotografias autorizadas em `equilibrio/fauna/ID.webp`. Registre autoria, ponto focal e metadados em `equilibrio/fauna.js`. Na ausência de autorização, mantenha a ficha com a marca de fauna, sem associar outra espécie. Em caso de retirada de autorização, remova também a miniatura e a referência. A mesa recebe somente números de catálogo, quantidades de apoio e índices validados de moldura e acabamento, sem identificadores da conta ou links externos.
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
