# WildLens — Auditoria atualizada da experiência de descoberta

Data: 2026-12-13  
Issue de produto: #34  
PR substituído: #35  
Branch: `docs/discovery-experience-audit-refresh`  
Base auditada: `main` em `b634a10436e83d2769be78eed444447600ecfee4`

## Objetivo e escopo

Atualizar a auditoria inicial do PR #35 após as entregas integradas entre os PRs #36 e #51. Este documento registra o que já existe, quais evidências foram produzidas e o que ainda precisa de homologação. É documentação: não altera componentes, dados, economia, probabilidades, checkout, banco, migrações ou produção.

A frente #34 deve melhorar a descoberta e a continuidade entre abertura de pacotes, álbum, objetivos, expedições e diários, reutilizando os sistemas existentes. Permanecem obrigatórios: uma carta oficial por exemplar, álbum único, compatibilidade entre Super Trunfo e Caderno de Campo, privacidade entre contas, checkout idempotente, acessibilidade e distinção entre raridade de jogo e estado de conservação.

## Entregas já integradas

| Entrega | Estado verificado | Resultado e limite |
| --- | --- | --- |
| #36 — primeiro pacote e feedback | Integrado | Substituiu os PRs históricos #8/#9. Usa composição explícita para navegação e feedback, com regressão de onboarding; não depende do wrapper global antigo. |
| #37 — descoberta e exemplares adicionais | Integrado | Distingue espécies inéditas de exemplares adicionais usando os IDs confirmados; preserva a identidade exata da carta e não presume duplicata por arte. |
| #38 — contexto científico | Integrado | Apresenta contexto opcional com dados oficiais da carta, omitindo campos ausentes e mantendo conservação separada da raridade. |
| #39 — raridades na revelação | Integrado | Usa os níveis oficiais, rótulos textuais e efeitos limitados; não altera probabilidades nem atributos da carta. |
| #41 — progresso contextual | Integrado | Reutiliza metas e progresso do álbum; separa aquisição de carta, depósito no álbum e espaços potenciais. |
| #42 — exemplares adicionais | Integrado | Orienta o uso de cópias/exemplares recebidos sem venda, devolução ou listagem automática; respeita permissões e navegação disponível. |
| #43 — exploração e diários | Integrado | Conecta espécies faltantes às trilhas disponíveis e aos diários existentes. Planejar não inicia uma expedição nem promete encontro. |
| #44 — recuperação da expedição no mobile | Integrado | Compacta a preparação e melhora mensagens/recuperação de início; preserva regras e chances. |
| #45 — painel Hoje | Integrado | Compacta ações, metas e acesso aos diários, com foco e apresentação responsivos. |
| #48 — revelação acessível | Integrado | Permite pular animações, respeita movimento reduzido e mantém fluxo/foco de teclado durante revelação individual e coletiva. |
| #49 — preparação do baralho de Campo | Integrado | Acrescenta guia e filtros por habitats/locais, preservando o exemplar exato e as regras oficiais de composição. |
| #50 — perfis ecológicos | Integrado | Adiciona perfis naturalistas bilíngues e fonteados no detalhe das cartas e na coleção em modo Campo; não modifica a habilidade oficial. |
| #51 — revisão científica | Integrado | Refina ressalvas e contexto de onça-pintada e macaco-prego, sem criar habilidades ou alterar regras. |

Os PRs #8 e #9 foram substituídos pelo #36 e suas branches históricas foram preservadas. O PR #35 não é dependência de código dessas entregas.

## Evidências de QA já existentes

- #40: diagnóstico de inicialização e carregamento do site, separado das mudanças de jogabilidade.
- #46: validação de login dos perfis de QA, sem executar ações de jogo ou resgatar recompensas.
- #47: navegação autenticada em seis resoluções, sem resgate de bônus e sem escritas de jogo.
- #48: ensaio Chromium para revelação e acessibilidade com backend/cartas simulados.
- #49: ensaio de composição de baralho no laboratório QA descartável, com sessões e partidas completas.
- #50/#51: regressões científicas, testes de navegador e laboratório de jogo reportados nos commits integrados.

Essas evidências são úteis, mas não devem ser confundidas com uma homologação ponta a ponta de compra/recompensa em conta autenticada usando o site publicado e o backend real de ensaio.

## Lacunas que permanecem

### P0 — homologação funcional antes de declarar a frente #34 concluída

1. **Fluxo real de pacotes:** em ambiente isolado, testar primeiro pacote gratuito, pacote comprado, abertura pela loja e retorno pela coleção. Comparar recibo, IDs de cartas, inventário e saldo antes/depois. Não usar recursos de jogadores reais.
2. **Idempotência e recuperação:** testar duplo clique, timeout, atualização durante checkout/revelação, resposta atrasada e retry. Confirmar que nenhuma recompensa é perdida ou duplicada e que não ocorre cobrança adicional.
3. **Isolamento entre contas:** executar os cenários com duas contas de QA e confirmar que inventário, metas, histórico e respostas não atravessam contas.
4. **Versão publicada atual:** após os merges mais recentes, verificar carregamento integral em desktop e mobile, erros de console/recursos, cache versionado e recuperação de falha. O diagnóstico #40 anterior não substitui esta conferência pós-merge.
5. **Cartas oficiais:** conferir visualmente revelação individual/coletiva, CardModal e retorno à coleção com cartas reais do ambiente de ensaio; comparar identidade, fotografia, autoria, raridade e número de exemplar com os dados retornados pelo backend.

### P1 — acessibilidade e consistência visual

1. Verificar teclado, foco, leitores de tela, zoom de 200%, PT/EN e larguras pequenas, inclusive 320/390 px, tablet e desktop.
2. Confirmar que pular animações funciona sem perda de informação e que `prefers-reduced-motion` cobre todos os efeitos relevantes.
3. Verificar sons opcionais e controle de áudio, se presentes; não introduzir áudio obrigatório.
4. Confirmar que raridade de jogo nunca é apresentada como estado de conservação.
5. Conferir os dois modos da carta na coleção e durante a partida: a mesma identidade e fotografia devem ser preservadas, mudando apenas os dados/apresentação próprios da modalidade.
6. Testar metas concluídas, rotas indisponíveis, expedição ativa, falha de consulta e diário vazio/longínquo, sem prometer ações que o sistema não executou.

### Limite de dados — histórico permanente de aquisições

O histórico existente de diários registra saídas/observações fotográficas; ele não equivale a uma cronologia permanente de primeira aquisição de cartas, trocas e origem. A tabela autoritativa de primeira descoberta não oferece atualmente leitura ampla ao cliente nem fornece todos os campos de data/origem necessários.

Não inferir data a partir de mint, não criar histórico local concorrente e não conceder permissões amplas para resolver isso. Uma eventual evolução exige proposta separada de backend, revisão de RLS/privilégios, análise de migração e aprovação antes de qualquer alteração. Dados legados sem data/origem devem continuar explicitamente desconhecidos.

## Critério para encerrar o PR #35

O PR #35 original é documental, está em draft e parte de uma base antiga. Sua recomendação de melhorar resumo de recompensas, identificação de novidades/exemplares e integração com álbum/expedição foi atendida em boa parte pelos PRs #37–#43. A auditoria original deve, portanto, ser substituída por esta versão atualizada, baseada na main de 13/12/2026.

O encerramento do PR documental não significa que toda a issue #34 esteja homologada. A issue #34 deve permanecer aberta até a conclusão dos cenários P0 e o registro explícito das limitações P1 e do histórico de aquisições.

## Próxima sequência recomendada

1. Concluir a homologação P0 com contas de QA e backend de ensaio, sem consumir recursos reais.
2. Corrigir somente falhas reproduzíveis encontradas, em branches independentes e com escopo restrito.
3. Fazer a revisão visual/acessível P1, priorizando carta/modal nos dois modos e experiência mobile.
4. Encerrar a issue #34 quando os critérios de aceite forem demonstrados; manter histórico permanente de aquisição como frente separada caso continue sem contrato autorizado.
5. Só então avançar para a próxima etapa do roadmap de jogabilidade: profundidade estratégica do Caderno de Campo e diversificação das expedições.

## Invariantes de integração

- Não alterar preços, probabilidades, moedas, raridades oficiais ou regras econômicas nesta frente.
- Não criar migrações nem mudar permissões do backend sem revisão e aprovação.
- Não duplicar sistemas de carta, álbum, meta ou diário.
- Antes de cada integração, revisar HEAD, branches, PRs, conflitos, dependências, segurança e testes.
- Não publicar uma versão que não corresponda ao HEAD homologado.
