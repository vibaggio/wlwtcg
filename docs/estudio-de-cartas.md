# Estúdio de cartas no alfa

## Como experimentar

Abra **Hoje → Estúdio de cartas**. O estúdio carrega as cartas ao abrir e fecha na própria página inicial. Escolha um exemplar e compare as sete molduras. É possível ver a mesma foto nos dois modos de jogo. Se a coleção estiver vazia, o estúdio usa exemplos da galeria pública. O modo Caderno de Campo indica as espécies sem ficha.

| Moldura | Proposta |
| --- | --- |
| Legado | Desenho original do WildLens, padrão da coleção |
| Atlas | Fundo claro e leitura rápida para coleções grandes |
| Caderneta | Papel de campo, fita e selo botânico |
| Reserva | Verde profundo e detalhes em dourado |
| Fotograma | Borda de filme em homenagem aos fotógrafos |
| Várzea | Linhas de água e selo de áreas úmidas |
| Jubileu | Acabamento comemorativo de aniversário |

O Estúdio permite visualizar os modelos e simular acabamentos. As opções de comparação são temporárias. Apenas a preferência de movimento é salva no dispositivo. A redução de movimento do sistema é respeitada.

## Molduras nos pacotes

Cada carta nova de pacote recebe uma moldura permanente na emissão. **Legado** tem 80% de chance. Os outros 20% são divididos igualmente entre as seis molduras bônus (1 em 30 para cada uma). Os sorteios são independentes. Um pacote de cinco pode vir sem bônus, com mais de um ou com modelos repetidos. A moldura não altera a quantidade de cartas, o preço, os atributos, a foto, o crédito, o acabamento, a raridade, o verso ou a tiragem.

Exemplares anteriores à mudança, registros antigos do álbum e recompensas direcionadas de expedição usam Legado. As preferências visuais antigas não substituem a moldura de uma cópia. A abertura, o resumo, a coleção e o álbum leem a mesma moldura. **Ampliar cartas** facilita a leitura no resumo.

O cliente lê `frame_key` diretamente do exemplar. Quando o campo está ausente ou é desconhecido, a carta aparece como Legado. Abrir o resumo de novo, mudar de aparelho ou alternar o modo de jogo mantém o modelo original.

## Como interpretar as avaliações

Em **Avaliar**, o jogador escolhe uma nota de 1 a 5 para o visual e informa se foi fácil, regular ou difícil ler a carta. O comentário é opcional. Só a confirmação envia os dados pelo canal de sugestões, na área Cartas. A mensagem inclui o nome do modelo e o contexto traz `source = estudio_cartas_alfa_v1`, `model`, `appearance` e `legibility`. O estúdio não envia os identificadores dos exemplares, fotos ou histórico de escolhas.

Para decidir quais desenhos manter, separe as avaliações por modelo e compare a distribuição das notas com a frequência de dificuldades de leitura. Verifique o tamanho de cada amostra e os comentários sobre nomes longos e telas pequenas. As avaliações são voluntárias e um jogador pode avaliar mais de uma vez. O total de avaliações não mede o número de usuários de cada moldura.

## Manutenção

O ponto comum é `CardFace`. A interface de preferências só aparece para jogadores autenticados. Se o navegador não suportar os recursos necessários ou o CSS do estúdio não carregar, o jogo usa `ClassicFace`. Em navegadores com armazenamento restrito, a preferência pode durar só a sessão. As fontes locais e suas licenças ficam em `brand/type`.

Execute `node --test tests/*.cjs` e `node scripts/test-card-studio-browser.cjs` a partir da raiz. O teste de navegador usa React 18 e ReactDOM 18 em formato UMD, Playwright e Chromium. Ele executa com dados fictícios e bloqueia conexões externas.
