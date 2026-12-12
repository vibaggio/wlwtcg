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
| Primeiro pacote | `alpha-onboarding.js` faz wrapping global de `HomeTab`, `PackReveal` e `FeedbackTab`; PRs #8 e #9 propõem composição explícita. | **Bloqueio de integração:** não editar esse fluxo antes de comparar e coordenar #8 → #9. |
| Diário | `expedition-diary.js` já possui consulta read-only de histórico com validação de resposta. | Reusar contrato, evitando histórico paralelo. |
| Descobertas em partidas | `match-discoveries.js` registra apenas espécies reveladas, sem expor mão do adversário. | Preservar privacidade. |
| Movimento | `index.html` contém referência a `prefers-reduced-motion`. | Auditar cobertura de animações; presença de regra não prova conformidade integral. |
| Roadmap | `docs/gameplay-consolidation-roadmap.md` define progressão naturalista, sem raridades artificiais e com testes/regressão. | Preservar regras e dependências estabelecidas. |
| Backend privado | `main` possui migrações de pacotes, álbum, descobertas fotográficas e Caderno de Campo. | Não criar migrações sem inspeção e análise de concorrência. |

## Trabalho concorrente localizado

- Frontend PR #8 — primeira abertura, dependência de `main`, ainda aberto; sinal de mergeabilidade falsa na consulta de 12/12/2026.
- Frontend PR #9 — feedback, baseado no branch do #8, ainda aberto.
- Backend PRs #2–#6 — reconstrução/migração e auditoria de privilégios, alguns com mergeabilidade falsa.
- Backend PR #15 — protótipo de Caderno de Campo, em draft.
- Branches existentes relacionadas incluem `backup/abertura-pacotes-carrossel`, `feature/field-scenes-pack-discoveries`, `feat/expedition-diary-beta` e `feat/album-goals-beta`. Não assumir que branches isoladas estejam integradas.

## Lacunas ainda não homologadas

A inspeção inicial foi de metadados e arquivos selecionados, **não** uma auditoria visual em navegador autenticado. Não se pode afirmar ainda que `PackReveal` ofereça pular animação, revelação por carta, diferenciação por raridade, resumo de duplicatas, áudio opcional ou acessibilidade integral sem examinar o componente original em `app.min.js` e executar cenários reais.

## Sequência proposta

1. Localizar e revisar implementação original de `PackReveal`, `CardFace`, `CardModal` e os CSS correspondentes; mapear estados e ações.
2. Comparar comportamento do fluxo de primeiro pacote contra PRs #8/#9, registrando interfaces e incompatibilidades.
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
