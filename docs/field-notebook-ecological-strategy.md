# Caderno de Campo — perfis ecológicos e estratégia (13/12/2026)

## Escopo desta entrega

Adiciona contexto naturalista opcional, fonteado e recolhido por padrão ao detalhe das cartas do Caderno de Campo e ao detalhe da coleção no modo Campo. Os perfis descrevem alimentação e comportamento geral; não atribuem novas habilidades, pontos, raridade, peso de encontro, elegibilidade ou bônus. Não alteram a face oficial da carta nem o payload das RPCs. As notas avisam que não confirmam ocorrência local nem mudam regras.

Os 11 perfis correspondem a espécies presentes no catálogo público de 55 espécies. *Anas platalea* permanece com o nome de origem do catálogo e o nome aceito *Spatula platalea* é registado como referência taxonômica. O cadastro experimental privado contém ainda *Jabiru mycteria*, mas a espécie não está no catálogo público nem no snapshot de encontros atual. A literatura do Pantanal documenta a espécie e sua pesca em lagoas em secagem; portanto, a lacuna é de catalogação do produto, não de ausência ecológica. Uma consulta somente de leitura ao projeto hospedado de ensaio encontrou zero cartas dessa espécie; ela fica explicitamente pendente, sem inventar registro, foto ou carta.

## Estado ecológico e limites de uso

O catálogo de habitats contém 55 espécies: 53 com revisão bibliográfica e 2 provisórias. `runtime_enabled=false`, nenhuma espécie com `encounter_eligible=true`, e a migração privada `ecology_pilot_config` mantém `alpha=0`. A orientação ecológica continua educativa; o piloto não altera pesos de encontro nem o fluxo de expedições.

A lista de habitats geral não é uma confirmação de ocorrência em cada trilha, estação ou ponto. Dois casos requerem cuidado especial:

- **Quati (*Nasua nasua*)**: a lista geral do catálogo contém floresta, mata de galeria, borda de floresta e arbustos, mas não `wet_grassland`. Um estudo no Pantanal documenta forrageio em campos próximos a lagoas durante a seca, além de frutos em ambientes arbóreos. O local `Campo inundável` no Caderno pode ser entendido como contexto sazonal de forrageio, não como preferência geral ou presença permanente.
- **Marreca-colhereira (*Anas platalea*, nome aceito *Spatula platalea*)**: a publicação estadual de aves migratórias registra ocorrência rara no Pantanal, em baías e salinas, principalmente de maio a julho. O perfil informa essa sazonalidade; não sugere ocorrência comum durante todo o ano.

A ausência de *Jabiru mycteria* no catálogo não é corrigida por inferência: exige registro canônico, validação taxonômica, foto aprovada e decisão de catálogo antes de ficar jogável.

## Estratégia oficial atual

A migração privada do piloto contém 12 linhas de espécie. No projeto de ensaio, 11 nomes têm cartas no catálogo e *Jabiru mycteria* tem zero. Entre as 11 espécies com carta:

- Ariranha: `search` — busca apoio na reserva e pode associar Grupo familiar nos habitats permitidos pela regra.
- Capivara: `lagoon` — sinergia de Grupo familiar em Lagoa.
- Marreca-cabocla: `flood` — sinergia em Campo inundável.
- Quati: `forest` — sinergia em Mata ciliar.
- Jacaré-do-pantanal, cervo-do-pantanal, onça-pintada, gavião-belo, ema, macaco-prego e marreca-colhereira: `none` — não recebem o bônus de Grupo familiar pela regra atual.

A habilidade de jogo é distinta da descrição biológica. Os perfis naturais ajudam a compreender as espécies, mas não afirmam que um comportamento observado na natureza se converte automaticamente em vantagem de jogo.

## Decisão de design

Não foram introduzidos bônus fixos nem habilidades novas nesta entrega. As simulações anteriores (#17–#20, repositório privado) mostraram que compensar cartas sem apoio com pontos fixos pode inverter o desequilíbrio conforme a política adversária. Os resultados são heurísticos, não taxas de vitória de jogadores reais.

Próxima etapa de estudo: formular habilidades que mudem decisões e custo de oportunidade, não apenas a pontuação. Os candidatos de pesquisa incluem caça oportunista do jacaré, concentração sazonal do cervo-do-pantanal, caça de emboscada da onça, pesca de espera do gavião-belo, forrageio flexível do macaco-prego e filtragem de superfície da marreca-colhereira. São perguntas para simulação, não regras aprovadas.

## Implementação e testes

- Fonte de dados: `data/field-notebook-ecology-profiles.json`; 11 perfis com fontes primárias/institucionais ou literatura científica e um registro pendente de catálogo.
- Renderização: `field-notebook-ecology.js`; detalhes recolhidos por padrão, idioma PT/EN, links externos com `noopener noreferrer`.
- Integração: detalhe de carta na partida e detalhes da coleção no modo Caderno.
- A resolução usa UUID do catálogo quando disponível e, para bancos de QA que recriam UUIDs, faz fallback exato por nome científico atual ou aceito; nunca usa correspondência aproximada por nome popular.
- Não há RPC, escrita local, alteração de carta, pontuação ou regra no componente.
- Testes: correspondência dos 11 IDs com o catálogo, ausência explícita do tuiuiú, fontes HTTPS, PT/EN, ausência de campos de mecânica e integração nos dois pontos da UI.
- Browser QA: valida perfil de Capivara nos dois idiomas, links, contraste, layout e preservação dos payloads de sala. A homologação real no laboratório de três sessões será executada antes de integrar.

Nenhuma migração, economia, peso de encontro, carta ou dado de jogador foi alterado.
