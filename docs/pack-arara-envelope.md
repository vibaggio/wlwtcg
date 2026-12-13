# WildLens - envelope ilustrado da arara

Escopo: issue #34, branch independente. Arte de capa aprovada pelo responsável do produto; ilustração gerada para o jogo, não fotografia de um exemplar e não fonte de dados científicos. Os dois WebP locais são recortes com transparência das artes aprovadas, com a grafia Arara-azul-grande corrigida na etiqueta decorativa. 560 px de largura, total 292460 bytes. A capa não determina bioma, espécie, raridade, probabilidades ou conteúdo do pacote.

## Contrato
- `PackShopAccount` mantém o mesmo painel/cabeçalho quando recebe um recibo. Fluxo de checkout e reconhecimento do recibo inalterados; nenhuma RPC ou gravação foi adicionada.
- `PackStage` continua usando apenas as cartas reais recebidas, em ordem, com a mesma classificação de descobertas, CardFace e ações. Selo/aba/capa aberta e o verso de carta que emerge da abertura são puramente decorativos. Não há vídeo, áudio automático, brilho intermitente ou engine adicional.
- A abertura dura 1120 ms. Teclado (botão nativo), toque e mouse; revelar todas permanece disponível. Preferência de movimento reduzido, opção de pular animações, recursos lentos/indisponíveis e desmontagem não condicionam o acesso ao recibo. Timer e listener são removidos no cleanup.
- Sem alteração de economia, permissões, dados, cartões ou backend. A arte mantém a marca e composição aprovadas; texto pequeno desenhado na ilustração é decorativo, não substitui o catálogo oficial.

## Homologação
Executar testes estáticos e scripts de browser existentes, incluindo novos cenários com WebP real em 320/390/1280 px, teclado, movimento reduzido durante a abertura, imagem com erro, permanência da loja e checkout simulado. Conferir capturas, contraste, navegação autenticada em ensaio (sem compras reais em produção), regressão de recibos e compatibilidade com HEAD antes de integrar. O PR fica draft até evidências suficientes.
