# WildLens — Roadmap de consolidação da jogabilidade

Decisão de produto (12/12/2026): consolidar um jogo interessante e sustentável com as 55 espécies disponíveis, sem depender da aquisição de novas fotografias. A expansão para 100, 500 e 1.000 espécies continua sendo uma meta de longo prazo e uma exigência de escalabilidade, mas não bloqueia o desenvolvimento das mecânicas.

## Princípios

- Explorar → descobrir → colecionar → jogar → evoluir. Cada atividade deve dar significado às demais.
- Reutilizar fotografias aprovadas e recursos existentes; não inventar espécies, autorias ou registros.
- Manter influência ecológica 12,5% por grupo de peso, piso relativo 87,5% e monitoramento. Alterações de equilíbrio exigem evidência e testes.
- Evitar novas moedas, raridades artificiais, vantagem automática por raridade, obrigações diárias e horários reais restritivos.
- Progressão, metas e cobertura devem se adaptar à quantidade de espécies; não depender de um catálogo fixo de 55.
- Revisar implementações existentes antes de criar mecânicas concorrentes. Testar no ensaio, documentar migrações, verificar segurança, privacidade, acessibilidade, regressão e possibilidade de reversão antes de publicar.

## Etapas aprovadas como direção de produto (escopo detalhado a validar)

| Etapa | Prioridade | Objetivo |
|---|---|---|
| 4 — Profundidade estratégica | Alta | Auditar Caderno de Campo e partidas; ampliar estratégias viáveis, escolhas de cartas e relevância ecológica dos atributos/habitats. |
| 5 — Progressão naturalista | Alta | Objetivos de médio/longo prazo, conquistas permanentes, especializações por bioma, marcos de conhecimento. Aproveitar conquistas, objetivos e diários existentes. |
| 6 — Diversificação das expedições | Alta | Situações ambientais, decisões, características de trilhas e equipamentos; preservar acessibilidade e equilíbrio. |
| 7 — Consolidação da economia | Média | Auditar recompensas, moedas, pacotes, equipamentos, inflação e ritmo de progresso, antes de mudar valores. |
| 8 — Experiência social | Média | Aprimorar partidas, álbuns visitáveis, compartilhamento de conquistas e possíveis desafios cooperativos com privacidade. |

Nenhuma etapa exige novas fotografias como condição de início. Novas espécies serão incluídas quando houver material adequado e revisão científica/fotográfica.

## Etapa preliminar — revisão da dívida técnica

Antes de iniciar a etapa 4, revisar os oito PRs históricos. Inspeção estática na main de referência de3ad0c777b28c9cf274e85d5f02da7d12dfb280, em 12/12/2026. As oito propostas ainda têm valor; não foram integradas nesta revisão.

| PR | Situação atual | Encaminhamento |
|---|---|---|
| #2 | QuizDuel ainda apaga código ao fechar o painel. | Aproveitar retomada; tratar armazenamento por conta, falha de storage e confirmação ao esquecer. |
| #3 | Apenas ROOM, EXPIRED e LIMIT possuem mensagens específicas; erro genérico sugere conexão. | Aproveitar após #2; verificar contrato RPC e mensagens PT/EN. |
| #4 | Botões desabilitados nativamente e resultado sem região de anúncio persistente. | Aproveitar após #3; testar foco, teclado, anúncio de resposta/resultado e mudança de rodada. |
| #5 | index.html ainda não tem fallback de inicialização; conflito com novos scripts e layout. | Adaptar à main; preservar ordem dos scripts e contato centralizado. Testar JS desativado, CDN indisponível, falha de montagem e recuperação. |
| #6 | React/React DOM fixados em 18.3.1, sem SRI; Supabase carregado por @2. | Revalidar versão, disponibilidade, bytes, CORS e SHA-384 das URLs antes de pinagem. Depende do fallback #5. Validar autenticação, pacotes, quiz e expedições em ensaio. |
| #7 | Consulta a cada 2,5 s também após o resultado; intervalos permanecem na aba oculta, embora o sync ignore a consulta. | Aproveitar após #4; verificar revanche, reconexão, respostas atrasadas e troca de conta. |
| #8 | alpha-onboarding.js sobrescreve HomeTab e PackReveal globalmente. Loja PackShop foi criada depois e também usa PackReveal, sem o provider do HomeTab. | Reestruturar fluxo de primeiro pacote para a loja atual e eventual caminho da coleção. Preservar revelação, checkout idempotente, navegação e novos recursos. Não reaplicar diff antigo sobre app.min.js. |
| #9 | FeedbackTab ainda é sobrescrito globalmente; pergunta opcional continua em alpha-onboarding.js. | Integrar composição explícita após #8; preservar payload, independência dos formulários, tradução e tratamento de erros. Remover script somente se não restar funcionalidade dependente. |

### Ordem proposta

1. Quiz: #2 → #3 → #4 → #7, em um PR consolidado atualizado ou sequência revisada contra main; testes de estado, privacidade, acessibilidade e polling.
2. Inicialização e dependências: #5 → #6, em um PR atualizado; segurança de dependências não deve causar bloqueio do jogo.
3. Onboarding e feedback: #8 → #9, reestruturados para o fluxo real de pacotes e navegação. Testes de regressão e ensaio autenticado antes da publicação.
4. Após substituição validada e integrada, encerrar PRs históricos correspondentes com referência ao substituto; não fechar prematuramente.

Limites da revisão: não houve execução dos testes antigos, validação visual autenticada, verificação dos hashes CDN atuais nem alterações no Supabase. A classificação de prioridade e agrupamento são propostas técnicas, não merges já realizados.

## Referências

- PR #27: migrações ecológicas; #28: diário por espécie; #29: revisão educativa; #30: validador de catálogo.
- `docs/catalog-expansion-validation.md`: procedimento para futuras inclusões.
