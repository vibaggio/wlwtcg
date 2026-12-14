# Estúdio de cartas no alfa

## Como experimentar

Abra **Hoje → Estúdio de cartas**. O estúdio carrega as cartas ao abrir e fecha na própria página inicial. Escolha um exemplar e compare as seis molduras. É possível ver a mesma foto nos dois modos de jogo. Se a coleção estiver vazia, o estúdio usa exemplos da galeria pública. O modo Caderno de Campo indica as espécies sem ficha.

| Moldura | Proposta |
| --- | --- |
| Atlas | Fundo claro e leitura rápida para coleções grandes |
| Caderneta | Papel de campo, fita e selo botânico |
| Reserva | Verde profundo e detalhes em dourado |
| Fotograma | Borda de filme em homenagem aos fotógrafos |
| Várzea | Linhas de água e selo de áreas úmidas |
| Jubileu | Acabamento comemorativo de aniversário |

As seis opções são gratuitas durante o teste. **Usar** muda a visualização de toda a coleção para aquele jogador naquele navegador. **Automático** usa Atlas para exemplares sem holografia e Reserva para os holográficos. **Coleção variada** determina a moldura pelo identificador da cópia e a mantém ao reordenar. **Clássico** restaura o desenho anterior.

A simulação de acabamento termina ao fechar o estúdio. O jogador não ganha uma nova edição nem modifica fotos, créditos, atributos, tiragens, raridades, verso ou regras. A preferência de movimento respeita a redução de animações do sistema.

## Molduras nos pacotes

Durante o alfa, tanto o pacote grátis quanto os pagos exibem as seis molduras ao acaso. Há uma escolha por exemplar e pode haver repetições. O nome da moldura aparece separado da raridade. O acabamento holográfico e a arte completa continuam dependendo da carta original.

O sorteio visual usa o mesmo cálculo de **Coleção variada**, a partir do identificador único da cópia. A moldura se mantém ao avançar uma carta por vez, revelar todas, reabrir o mesmo pedido ou consultar o exemplar adicional. A ordem das cartas, o aparelho e a preferência local de moldura não entram no cálculo. Preserve a ordem dos seis estilos e o cálculo em `resolve` enquanto durar o teste.

No resumo, **Ampliar cartas** aumenta a grade para facilitar a leitura. **Usar em toda a coleção** ativa a preferência local **Coleção variada** para todo o acervo, inclusive cartas antigas. O jogador pode desfazer a escolha no mesmo resumo ou mudar o visual no Estúdio. Abrir um pacote por si só mantém as preferências já escolhidas.

A integração em `PackReveal` atua somente na apresentação dos exemplares recebidos. Não acrescenta sorteio de prêmios, cobrança, salvamento de cartas ou alteração na emissão. O jogo continua usando a apresentação anterior se o Estúdio estiver indisponível.

## Como interpretar as avaliações

Em **Avaliar**, o jogador escolhe uma nota de 1 a 5 para o visual e informa se foi fácil, regular ou difícil ler a carta. O comentário é opcional. Só a confirmação envia os dados pelo canal de sugestões, na área Cartas. A mensagem inclui o nome do modelo e o contexto traz `source = estudio_cartas_alfa_v1`, `model`, `appearance` e `legibility`. O estúdio não envia os identificadores dos exemplares, fotos ou histórico de escolhas.

Para decidir quais desenhos manter, separe as avaliações por modelo e compare a distribuição das notas com a frequência de dificuldades de leitura. Verifique o tamanho de cada amostra e os comentários sobre nomes longos e telas pequenas. As avaliações são voluntárias e um jogador pode avaliar mais de uma vez. O total de avaliações não mede o número de usuários de cada moldura.

## Manutenção

O ponto comum é `CardFace`. A interface de preferências só aparece para jogadores autenticados. Se o navegador não suportar os recursos necessários ou o CSS do estúdio não carregar, o jogo usa `ClassicFace`. Em navegadores com armazenamento restrito, a preferência pode durar só a sessão. As fontes locais e suas licenças ficam em `brand/type`.

Execute `node --test tests/*.cjs` e `node scripts/test-card-studio-browser.cjs` a partir da raiz. O teste de navegador usa React 18 e ReactDOM 18 em formato UMD, Playwright e Chromium. Ele executa com dados fictícios e bloqueia conexões externas.
