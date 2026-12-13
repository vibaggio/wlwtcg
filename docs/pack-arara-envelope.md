# WildLens - envelope ilustrado da arara

Escopo: issue #34, branch independente. Arte de capa aprovada pelo responsável do produto; ilustração gerada para o jogo, não fotografia de um exemplar e não fonte de dados científicos. Os WebP locais derivam das artes aprovadas, com a grafia Arara-azul-grande corrigida na etiqueta decorativa. A cena usa a capa fechada (158454 bytes), o corpo registrado (166394 bytes), a frente (29742 bytes) e o verso (19540 bytes) da aba, total 374130 bytes. A referência aberta original permanece no repositório, mas não é carregada na abertura. A ilustração inferior da arara é fixa. A capa não determina bioma, espécie, raridade, probabilidades ou conteúdo do pacote.

## Contrato
- `PackShopAccount` mantém o mesmo painel/cabeçalho quando recebe um recibo. Fluxo de checkout e reconhecimento do recibo inalterados; nenhuma RPC ou gravação foi adicionada.
- `PackStage` continua usando apenas as cartas reais recebidas, em ordem, com a mesma classificação de descobertas, CardFace e ações. Selo, aba e verso de carta são puramente decorativos. A aba gira 180 graus em torno da costura superior, com duas faces e backface-visibility, sem deslocamento nem remoção. Apenas a superfície do papel faz transição e o conjunto desaparece inteiro depois da saída da carta. Não há vídeo, áudio automático, brilho intermitente ou engine adicional.
- A abertura dura 1480 ms. Teclado (botão nativo), toque e mouse; revelar todas permanece disponível. Preferência de movimento reduzido, opção de pular animações, recursos lentos/indisponíveis e desmontagem não condicionam o acesso ao recibo. Timer e listener são removidos no cleanup.
- Sem alteração de economia, permissões, dados, cartões ou backend. A arte mantém a marca e composição aprovadas; texto pequeno desenhado na ilustração é decorativo, não substitui o catálogo oficial.

## Homologação
Executar testes estáticos e scripts de browser existentes, incluindo novos cenários com WebP real em 320/390/1280 px, teclado, movimento reduzido durante a abertura, imagem com erro (inclusive verso da aba), eixo fixo e duas faces, permanência da loja e checkout simulado. Conferir capturas, contraste, navegação autenticada em ensaio (sem compras reais em produção), regressão de recibos e compatibilidade com HEAD antes de integrar. O PR fica draft até evidências suficientes.
