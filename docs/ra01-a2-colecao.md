# RA01 · Coleção de campo

Base de comparação em `9f21d699e0d9bb632a66e9bbabf3cfc938081c2a` (#209). O ensaio usa o frontend do Alfa Fechado com dados fictícios. A integração é responsabilidade de A1.

## Resultado

Na tela de 320 × 568 px, o início da grade ficava sob a navegação inferior. A proposta deixa as duas primeiras cartas inteiras à vista. Na tela pequena, o título continua na árvore de acessibilidade e a aba ativa identifica a página. No computador, o título continua visível.

A posição foi medida no primeiro filho de `.wl-collection-cards`, em pixels CSS a partir do topo, após o carregamento das fontes. Busca vazia, sem pacote ou meta, painéis fechados e fonte padrão. Cada linha teve o mesmo resultado em PT e EN, nos temas claro e escuro.

| Janela | Antes | Proposta | Espaço recuperado |
| --- | ---: | ---: | ---: |
| 320 × 568 | 504 | 295 | 209 |
| 360 × 800 | 504 | 295 | 209 |
| 390 × 844 | 504 | 295 | 209 |
| 432 × 960 | 504 | 295 | 209 |
| 768 × 1024 | 452 | 299 | 153 |
| 1024 × 768 | 425 | 284 | 141 |
| 1366 × 768 | 425 | 284 | 141 |

Busca, Repetidas, ações do pacote, modalidades e Decks e desejos ficam disponíveis na tela principal. **Organizar** expande no próprio fluxo o perfil, a meta, a legenda, os versos, a seleção e os filtros. Em Equilíbrio, também reúne Meus apoios. O número em Organizar conta os filtros recolhidos e a ordenação fora do padrão. A busca e Repetidas têm indicadores próprios. Durante a seleção, os comandos de lote e saída continuam disponíveis ao recolher o painel. Escape recolhe as ferramentas e devolve o foco ao botão, respeitando formulários e diálogos.

## Cinco arquivos novos

| Caminho | Responsabilidade |
| --- | --- |
| `emae/colecao-ra01.js` | Estado de Organizar, indicador, foco, semântica de seleção e mensagem de falha |
| `emae/colecao-ra01.css` | Estilos exclusivos da coleção com o módulo ativo |
| `scripts/ra01-a2-integracao.cjs` | Trechos exatos de integração de A1, transformações em memória |
| `scripts/ra01-a2-test.cjs` | Navegador isolado, dados fictícios, asserções e capturas |
| `docs/ra01-a2-colecao.md` | Auditoria, integração e limites |

## Integração de A1

O rascunho por si só não ativa o recurso. Os três arquivos compartilhados permanecem iguais à base. A função exportada por `scripts/ra01-a2-integracao.cjs` recebe caminho e conteúdo, devolve a proposta e para se uma âncora faltar ou aparecer duas vezes. Para inspecionar os trechos na raiz do frontend, sem escrever nos originais, execute

```bash
node <<'NODE'
const fs = require('node:fs')
const integrate = require('./scripts/ra01-a2-integracao.cjs')
for (const file of ['index.html', 'field-notebook.js', 'app.min.js']) {
  const proposal = integrate(file, fs.readFileSync(file, 'utf8'))
  console.log(file, Buffer.byteLength(proposal), 'bytes')
}
NODE
```

1. No HTML raiz, incluir o CSS por último e o JS após React e antes de field-notebook.js. Renovar as versões de field-notebook.js e app.min.js junto com as alterações de navegação dos demais agentes. O adaptador contém as tags e as versões de ensaio.
2. Em NotebookCollection, trocar a seção externa por Layout e acrescentar Trigger depois do planejador. O fallback conserva a seção original se o JS opcional estiver indisponível. A folha de estilos só recolhe ações sob `data-organize`.
3. Em HomeTab, ligar o indicador aos critérios de busca, usar o estado de falha e a nova tentativa, e acrescentar as propriedades de teclado das caixas de seleção por exemplar. Uma falha em cartas ou destaques não deve ser apresentada como coleção vazia. A função de carga mantém as consultas já existentes. Um resumo ausente permite a contagem local.
4. Testar este PR na base antes de aplicar a integração. Para a revisão da candidata conjunta, aplicar os equivalentes uma única vez, retirar a segunda aplicação pelo adaptador no teste e usar a base congelada para as imagens antigas. Conferir as referências de cache na candidata. Para desativar, retirar as ligações e as tags em conjunto. Nenhuma migração é necessária.

## Como reproduzir

Na raiz do checkout desta branch antes da integração, com Node, Playwright e Chromium disponíveis, execute

```bash
node scripts/ra01-a2-test.cjs
```

O ensaio foi executado com Node 24, Playwright 1.62.1 e Chromium 149. A variável `CHROMIUM` aceita um executável local. `RA01_OUT` escolhe o destino das imagens e do JSON, por padrão `/tmp/ra01-a2`. Cada par usa o padrão `320-pt-light-antes.png` e `320-pt-light-depois.png`. O processo encerra com erro se uma asserção falhar.

O teste intercepta todas as requisições do navegador, bloqueia origens externas e service workers e monta Main com um cliente fictício. O bootstrap de sessão fica fora do teste. A transformação dos textos ocorre na resposta virtual do navegador. As cinco fotos usam os enquadramentos definidos em emae/entrada.js sobre os arquivos locais da galeria. O teste requer as fontes de emae/ e brand/type/ e a folha de entrada. Na primeira leitura sem todos esses recursos, o valor de y na grade antiga foi 2 px menor. Os valores da proposta permaneceram iguais.

- 28 pares em sete janelas, dois idiomas e dois temas. Conferência de dimensões da primeira carta, textos, atributos de moldura e acabamento das nove cartas antes e depois, altura dos controles, transbordamento horizontal, quatro acabamentos, sete molduras, emissão Legado antiga, arte alternativa, nome longo, números de série, apoios e créditos.
- Retorno de Álbuns e Enciclopédia com 25 cartas nos dois idiomas. Busca, ordenação, Repetidas e estado de Organizar mantidos.
- Fluxos com 100 exemplares em 320 px PT e 1366 px EN. Teclado, toque simulado, foto, verso, foco, rolagem com tolerância de 1 px, filtros, seleção, marcar todas, limpar e sair, planejador e desejos.
- Coleções vazia e unitária, erros de consulta e de transporte, falha de foto, falha de apoios com nova tentativa, pacote e meta de álbum com fonte raiz de 20 px nos dois idiomas. Coleção com 300 cartas em 390 px, busca por nome científico e retorno pelo histórico.
- Os testes comparam as cartas, o perfil, o histórico de aberturas, os desejos e os versos fictícios e verificam chamadas de escrita indevidas. Nenhuma ação destrutiva foi confirmada.

## Continuidade e riscos

A entrada do roteador guarda somente mais um booleano em memória, `organizeOpen`. Busca e escopo continuam em `trail.filters` e `trail.scope`. O visor usa o diálogo original. A seleção usa `card_id`. Esse identificador pode distinguir cópias numa comparação futura, enquanto `species_id` continua agrupando repetidas. Favoritos protegidos exigem validação na operação definitiva. A meta do álbum continua sob o controle de Main. Nenhuma regra de comparação, proteção, depósito ou recompensa foi introduzida.

O número de linhas antes da grade pode aumentar com fonte ampliada, ferramentas abertas, seleção ou ações do pacote. O carregamento e a renderização de coleções muito extensas ainda dependem da paginação e do custo da grade original. O ensaio não mede latência de rede, persistência no servidor nem desempenho em aparelho físico. Revalidar em Safari no iOS e Chrome no Android, com leitor de tela e a navegação integrada. Não houve merge, deploy nem acesso a dados reais.
