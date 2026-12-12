# Homologação final — experiência de descoberta (#34)

Base da entrega: main após #42, commit 13cc3fae80cf993e4f4320742c9b4c02dcf6cd85. Escopo: resumo de pacotes, orientação para metas/trilhas e acesso aos diários existentes. Não altera economia, checkout, probabilidades, fotografias, cartas ou esquema.

## Estado e limites

- #37–#42: identificação de descobertas, detalhes científicos, raridades, progresso contextual e exemplares adicionais integrados. #42: 143 testes unitários/regressão e Chromium aprovado com dados simulados.
- Nova entrega: sugestões de trilhas disponíveis para espécies faltantes da meta, reutilizando calculateAlbumGoal e habitatGuideCandidates. Consulta de status apenas quando o jogador abre o guia; planejar não inicia a expedição.
- Diário em Hoje e acesso após pacote: reutiliza ExpeditionDiary e SpeciesFieldDiary. Os registros persistentes existentes são saídas e fotografias, não aquisições de cartas; depósitos são progresso distinto.
- Cronologia permanente de primeira carta, aquisição em trocas e marcos de partidas: ainda não coberta. A tabela autoritativa de primeira descoberta não oferece leitura ao cliente e não registra data/origem. Não deduzir data de mint, não criar histórico local concorrente, não conceder SELECT amplo. Uma evolução de backend exige proposta separada, revisão de privilégios/RLS e aprovação antes de migração. Registros legados sem data/origem devem permanecer explicitamente desconhecidos.
- #40 é o PR de diagnóstico de inicialização integral, separado. O teste anterior verificou o site e o checkout sem login. Não equivale a homologação autenticada.

## Matriz de testes para o encerramento da frente

| Prioridade | Cenário | Critério de aceite | Evidência necessária |
|---|---|---|---|
| P0 | Inicialização integral em mobile e desktop, site publicado e candidato | Página de entrada renderiza; scripts HTTP/SRI válidos; sem erro JS, fallback indevido ou tela em branco; retry funciona com falha simulada | Chromium integral #40 e teste no site após publicação |
| P0 | Primeiro pacote gratuito, pacote comprado, loja e coleção | Recompensas coincidem com IDs confirmados pelo backend, sem perda, duplicação, cobrança adicional ou reabertura indevida; primeiro pacote mantém as cinco cartas exatas | Conta de ensaio autenticada, comparar recibo/inventário/saldo antes e depois |
| P0 | Rede instável, duplo clique, atualização e troca de conta | Checkout permanece idempotente; consulta opcional não altera recibo; nenhuma informação de outra conta; histórico e metas não vazam | Ensaio autenticado com duas contas e falha controlada |
| P0 | Revelação individual e coletiva | Mesmas cartas e contagens, novos registros somente quando confirmados; sem rotular falha de consulta como duplicata; arte alternativa independente | CI e ensaio com cartas reais |
| P1 | Raridades e modo de redução de movimento | Cinco níveis oficiais; sem raridade inventada; efeito opcional/curto; conservação distinta; texto legível, teclado, foco e mobile | CI, avaliação visual e acessibilidade |
| P1 | Contexto científico e modal | Foto/autoria/molde oficial; dados ausentes omitidos; Enciclopédia correta; modal usa card_id exato; Super Trunfo e Caderno de Campo preservados | Ensaio autenticado com cartas e modal reais |
| P1 | Álbum e metas | Contagem apenas de registros colados; espaços potenciais únicos por espécie/bioma; metas espécie/família/bioma, completa/inexistente; depósito só por ação existente | CI e ensaio com antes/depois do depósito |
| P1 | Exemplares adicionais e permissões | Coleção e partida acessíveis; mercado/trocas só quando habilitados; nenhuma listagem/devolução automática | CI e contas com permissões diferentes |
| P1 | Exploração | Somente rotas disponíveis e exemplos ecológicos revisados; excluir restrições; meta concluída, rota indisponível, expedição ativa e falha de consulta; planejamento não inicia nem promete encontro | CI e ensaio com status real/rotas |
| P1 | Diário | Registros fotográficos persistem, paginação e datas corretas, isolamento por conta, falha e retry; acesso de Hoje e pacote; não mistura aquisição/depósito/fotografia | CI dos diários e sessão autenticada |
| P2 | Idiomas, escalabilidade, dispositivos | PT/EN; catálogos acima de 55 sem número fixo; viewport 320/390/768/desktop; navegação teclado e zoom 200%; sem rolagem horizontal inesperada | Ensaio visual, testes de paginação e acessibilidade |

## Métricas de beta (sem telemetria nova nesta entrega)

Usar observações e feedback existentes: taxa de abertura concluída, falhas de inicialização, clareza de novas espécies e exemplares, uso voluntário de álbum/metas, continuidade para exploração, compreensão da diferença entre fotografia e carta e satisfação percebida. Não usar métricas de gasto como meta de sucesso; não alterar preços/probabilidades durante observação econômica.

## Portão de integração

CI verde, comparação do HEAD com main, ausência de conflitos, teste de inicialização integral, revisão de permissões, e registro explícito das limitações. Para publicação/homologação funcional completa, validar com contas de ensaio e cartas reais; não consumir recursos reais de jogadores para testes. A frente não pode ser declarada historicamente completa enquanto o registro permanente de aquisições/origens/datas não tiver contrato autorizado.
