# WildLens — Auditoria inicial da experiência de descoberta

Data: 2026-12-12  
Issue: #34  
Branch isolada: `feat/discovery-experience-audit`  
Base auditada (frontend `main`): `513a198c83c80af477006db5e15176d9635e0da2`  
Base consultada (backend privado `main`): `523863acd703e2a51dd81112707d50cf2bbce9f2`

## Escopo e limites

Esta etapa é exclusivamente documental: não altera componentes, dados, migrações, probabilidades, preços, nem produção. A estrutura de cartas e o álbum único devem continuar compatíveis com Super Trunfo e Caderno de Campo. Os dois repositórios oficiais são `vibaggio/wlwtcg` (frontend público) e `vibaggio/wlwtcgpvt` (backend privado). Não copiar dados do repositório privado para documentação pública.

## Evidências verificadas

| Área | Evidência no código ou GitHub | Encaminhamento |
| --- | --- | --- |
| Loja/pacotes | `shop-and-album.js`: `PackShop` renderiza pacote, chama `app_shop_checkout`, carrega `v_card_full` e `app_pack_discoveries`, e delega a `PackReveal`. | Evoluir apresentação sem alterar checkout nem recompensas; exigir regressão de idempotência. |
| Descobertas inéditas | `PackShop` prepara `summary.newIds` e `summary.names` a partir de `app_pack_discoveries`. | Confirmar contrato de descoberta por espécie e interação real no `PackReveal`. |
| Primeiro pacote | PR #36 integrou `FirstPackNext` após a revelação e compôs o feedback sem carregar o wrapper global anterior. | Preservar o contrato explícito de navegação, os cinco IDs exatos e a regressão de onboarding. |
| Diário | `expedition-diary.js` já possui consulta read-only de histórico com validação de resposta. | Reusar contrato, evitando histórico paralelo. |
| Descobertas em partidas | `match-discoveries.js` registra apenas espécies reveladas, sem expor mão do adversário. | Preservar privacidade. |
| Movimento | `index.html` contém referência a `prefers-reduced-motion`. | Auditar cobertura de animações; presença de regra não prova conformidade integral. |
| Roadmap | `docs/gameplay-consolidation-roadmap.md` define progressão naturalista, sem raridades artificiais e com testes/regressão. | Preservar regras e dependências estabelecidas. |
| Backend privado | `main` possui migrações de pacotes, álbum, descobertas fotográficas e Caderno de Campo. | Não criar migrações sem inspeção e análise de concorrência. |

## Trabalho concorrente localizado

- Frontend PRs #8 e #9 — substituídos pelo PR #36, integrado à `main` em `d42a3d8ae2de7dd388103ef954d4171bbaef4fc3`; branches históricas preservadas.
- Backend PRs #2–#6 — reconstrução/migração e auditoria de privilégios, alguns com mergeabilidade falsa.
- Backend PR #15 — protótipo de Caderno de Campo, em draft.
- Branches existentes relacionadas incluem `backup/abertura-pacotes-carrossel`, `feature/field-scenes-pack-discoveries`, `feat/expedition-diary-beta` e `feat/album-goals-beta`. Não assumir que branches isoladas estejam integradas.

## Lacunas ainda não homologadas

A inspeção estática de `PackStage` e `PackContents` confirma pacote com lacre, revelação individual, botão revelar todas, destaque por ID de descoberta, brilho de raridades e resumo de espécies novas. A redução de movimento é considerada em parte dos efeitos. O PR #36 passou nos testes gerais e no Chromium com backend e renderização de cartas simulados; não houve sessão autenticada completa. Restam validação visual com cartas oficiais, cobertura de movimento, áudio, distinção segura de cópias adicionais, contexto científico e sugestões de exploração.

## Sequência proposta

1. Localizar e revisar implementação original de `PackReveal`, `CardFace`, `CardModal` e os CSS correspondentes; mapear estados e ações.
2. Preservar o fluxo consolidado no PR #36 e reutilizar os testes de onboarding na nova frente.
3. Catalogar fontes oficiais de raridade, bioma, conservação, objetivos e progressão do álbum; não inferir campo inexistente.
4. Definir melhorias isoladas: confirmação acessível, transição opcional, distinção entre inédita e duplicata, resumo e próximos passos; reutilizar componentes atuais.
5. Escrever e executar testes de regressão, acessibilidade, responsividade e repetição segura do checkout.
6. Abrir PR de implementação separado após resolver conflitos; homologar em ensaio; não realizar merge/deploy automaticamente.

## Critérios mínimos de aceite

- Nenhum prêmio ou carta criado, perdido ou duplicado pela UI.
- Possibilidade de não assistir animações e suporte a redução de movimento.
- Texto legível e foco previsível em telas móveis e teclado.
- Diferenciação entre raridade no jogo e conservação biológica.
- Integração com álbum e objetivos usando dados oficiais.
- Sem mudanças em preços, probabilidades, regras econômicas e migrações.
- Revisão atualizada das branches e PRs imediatamente antes da integração.

## Retomada após PR #36

A dependência dos PRs #8 e #9 foi resolvida. Próxima entrega recomendada: melhorar o resumo de recompensas e a identificação de espécies inéditas versus cópias adicionais, sem inferir que toda carta não inédita seja uma duplicata exata de arte, condição ou identidade. Usar os IDs de descoberta existentes; manter variações de fotografia e exemplar. Separar a implementação em nova branch criada a partir da main atual. Nenhuma mudança na economia.
