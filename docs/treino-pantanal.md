# Cinco dias no Pantanal · Treino do Caderno de Campo

## Como testar no alfa

Entre no [treino do Pantanal](https://wildlens.com.br/?modo=caderno&treino=pantanal) ou escolha **Jogar → Caderno de Campo → Jogar treino**. Uma sala por código em andamento tem prioridade. Volte à seleção da sala para acessar o treino.

1. A mesa começa contra o Planejador. Escolha uma espécie e uma foto. Compare a disputa pelo local com o custo em bateria. Complete as dez fotos em cinco dias.
2. Em **Minha coleção**, confira as cópias e escolha a foto ou moldura que preferir. Entre as 11 espécies desta mesa, as que faltam podem ser emprestadas. A arte, o número, a raridade e o float não alteram os pontos. Os empréstimos ficam só na mesa.
3. Em **Nova partida**, experimente outro adversário (Direto ou Marcador) ou escolha **Duas pessoas** para revezar o aparelho. Monte um baralho com cinco espécies, escolha o trio e selecione dois equipamentos e um ambiente. Experimente manter o trio e mudar um único apoio ou a ordem dos dias para comparar.
4. Confira o histórico. Se alguma jogada parecer injusta, conte qual era o dia, o local e o apoio usado em **Avaliar → Equilíbrio**.

O treino roda em português e é local. Sair ou recarregar a página descarta o progresso. Não há cobrança, recompensas, efeitos sobre o ranking ou gravação do baralho na conta. As partidas por código continuam usando suas regras próprias.

## Avaliações

A avaliação é voluntária e vinculada à conta. A equipe recebe nota de 1 a 5, tema e comentário opcional pelo canal de feedback existente. Só no fim da partida o jogador pode marcar a opção de incluir perfil do adversário, trios, apoios e placares. Essa opção começa desmarcada. O resumo exclui IDs, números de série, fotos e floats. O treino não registra automaticamente resultados de partidas.

Para analisar o retorno, filtre a área **Caderno de Campo** pelo campo `source` igual a `caderno_pantanal_02` no contexto. Separe os relatos de clareza e erros das queixas de equilíbrio. Para os resumos enviados, compare trios e apoios contra o mesmo perfil de adversário. As partidas enviadas são uma amostra voluntária e não representam a taxa de vitória de todos os jogadores.

## Integração e verificação

O lobby usa a coleção já carregada por `app_field_notebook_cards`. Se ela falhar, a mesa avisa e disponibiliza empréstimos. O treino carrega sob demanda e usa os componentes de frente e verso do WildLens. Apenas o rodapé da frente recebe os campos de habitat e habilidade. A única escrita possível pelo treino é o envio solicitado pelo jogador via `app_send_feedback`.

- Execute `node --test pantanal/campo.test.cjs` para conferir as regras, incluindo 165 trios × 5 rotações × 3 perfis. O teste verifica jogadas legais, simetria e limites. A percepção de equilíbrio precisa de avaliação humana.
- Com Playwright, Chromium e os pacotes React e React DOM 18.3.1 instalados localmente, execute `node scripts/test-pantanal-browser.cjs`. A variável opcional `CHROME_BIN` aponta para o executável de Chromium. O teste simula a conta, as fotos e o servidor, inclusive falhas de envio e a retomada de sala.
- Ao publicar, confira o link direto e a entrada pelo lobby. Para retirar o treino, reverta a integração no frontend. Não há migração de banco de dados.
