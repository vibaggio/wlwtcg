# Cinco dias no Pantanal · Caderno de Campo 0.3

[Abra o treino no WildLens](https://wildlens.com.br/?modo=caderno&treino=pantanal) após entrar na conta ou use **Jogar → Caderno de Campo → Jogar treino**. Para enfrentar outra conta, acesse as [salas por código](duelo-pantanal.md). Uma sala clássica ativa tem prioridade e mantém suas próprias regras.

## Sua primeira partida

1. A mesa começa contra o Planejador. Para personalizar, abra **Baralhos**. Escolha uma das quatro listas ou monte a sua. Para trocar uma carta, retire a que vai sair e inclua a nova.
2. Escolha oito espécies diferentes entre as onze do piloto, dois equipamentos e dois ambientes. Em **Coleção**, escolha o exemplar pela foto ou pela moldura. Os empréstimos completam o baralho. Raridade, acabamento, número e float não dão pontos.
3. Faça uma foto de manhã e outra à tarde por cinco dias. Observe os locais com sol e compare as previsões de pontos. A disputa acontece quando ambos escolhem o mesmo local. As escolhas são reveladas juntas.
4. Veja **Histórico** para entender cada ponto. Em **Avaliar**, conte qual foi o dia, o local e a jogada que motivou sua avaliação.

O treino roda localmente e em português. Oferece três adversários automáticos e duas pessoas no mesmo aparelho. Ao revezar, passe o aparelho na tela que oculta a mão. Essa proteção é visual. Os dois jogadores compartilham o mesmo navegador e o segundo usa empréstimos. Sair ou recarregar descarta a partida e a montagem. O treino não altera a coleção, o baralho das salas, as moedas ou o ranking.

## Mão, arquivo e pontuação

- A mão inicial traz três espécies e dois apoios, de duas pilhas independentes. Cada estreia compra a próxima espécie se houver. Os dias 2 e 3 trazem um apoio adicional pela manhã.
- Pelo **Arquivo**, cada espécie pode voltar uma vez em outro dia. O limite é de quatro revisitas por pessoa. A revisita não compra outra carta, não ativa a habilidade e não abre uma série se for a foto da tarde. Em dez fotos, cada jogador usa de seis a oito espécies.
- Cada registro vale 1 ponto. A luz e a habilidade podem dar até 1 ponto cada por dia. Luz natural exige um local iluminado livre. Habilidade exige estreia e a condição indicada ao ampliar a carta.
- As séries comparam os locais da manhã e da tarde. Permanência repete o local. Trajeto percorre Rio e Lagoa ou Campo e Mata. Transição muda de água para terra ou vice-versa. Cada série rende 1 ponto uma vez por partida, com estreia à tarde.
- Comece com duas cargas. A partir do segundo dia, recupere uma por manhã, até três. Um apoio pode ser jogado por manhã e dura até o fim do dia. A Bateria reserva funciona com uma carga e sacrifica a luz da manhã. O Tripé favorece repetir o local sem disputa. A Teleobjetiva garante a luz que faltou à tarde. Cada ambiente dá +1 à tarde a qualquer lado que use aquele local. Duas cópias do mesmo ambiente não acumulam.

## O disparo é uma escolha

À tarde, o Registro é grátis. Detalhe custa duas cargas e ganha +2 em local livre. Contexto custa uma carga e ganha +2 em disputa. A carga é paga mesmo se a previsão falhar. Na tarde do dia 5, a técnica correta ganha +3 fixos pela capa.

Nas tardes dos dias 1 a 4, cada pessoa pode arriscar uma única vez por partida. Depois de escolher uma técnica, ative **Disparo especial** antes de confirmar. O erro consome a tentativa sem rolar. No acerto, o dado substitui somente o bônus da técnica. A foto, a luz e os outros pontos permanecem.

| Face | Bônus da técnica | Chance no acerto |
| --- | ---: | ---: |
| 1 | +0 | 1/6 |
| 2, 3 ou 4 | +2 | 3/6 |
| 5 ou 6 | +3 | 2/6 |

A média no acerto é +2. O disparo aumenta a variação. Os adversários automáticos só o usam quando estão atrás. Para jogar toda a partida sem dado, desative a opção em **Baralhos** antes de iniciar. A igualdade final é empate.

## O que observar no alfa

Em duplas, joguem com as mesmas listas e o mesmo calendário, troquem de lado e comparem partidas com o especial permitido e desativado. Observem se guardar bateria muda a última escolha, se a previsão explica os pontos e se perder o bônus parece justo. Comparem em especial Travessias e Mata.

As simulações usam três perfis de decisão e cinco ordens de calendário. Em 30.000 duelos com listas sorteadas, a média foi de 7,63 espécies por pessoa. Houve 40.257 tentativas, 25.790 rolagens e 4.326 empates. Recalculando as mesmas decisões com o bônus fixo, obtivemos 4.580 empates. Entre 25.420 resultados antes decisivos, 600 inverteram o vencedor (2,36%) e 1.392 viraram empates. O dado também desfez 1.646 empates. Essa comparação isola a pontuação e não prevê como uma pessoa mudaria de estratégia.

Em outra bateria, cada par de listas prontas enfrentou os mesmos 1.500 cenários, totalizando 9.000 partidas. O aproveitamento inclui meia vitória por empate.

| Baralho | Vitórias | Empates | Derrotas | Aproveitamento |
| --- | ---: | ---: | ---: | ---: |
| Aves e bordas | 1.959 | 628 | 1.913 | 50,51% |
| Margens | 1.868 | 617 | 2.015 | 48,37% |
| Mata | 1.853 | 583 | 2.064 | 47,66% |
| Travessias | 2.112 | 588 | 1.800 | 53,47% |

Esses números descrevem os perfis simulados. Para orientar ajustes, separe os resultados humanos por adversário, calendário e uso do especial. Compare derrotas, empates e vitórias. A avaliação é voluntária e pode favorecer relatos de partidas incomuns.

## Dados e verificação

O treino carrega sob demanda e reaproveita a leitura de `app_field_notebook_cards`. Se ela falhar, a mesa avisa e oferece empréstimos. A frente e o verso usam os componentes do WildLens. Só o rodapé da frente recebe habitat e habilidade.

A única escrita é a avaliação solicitada via `app_send_feedback`, vinculada à conta. O campo `p_context.source` vale `caderno_pantanal_03`. Nota, tema e comentário opcional seguem com a avaliação. Só ao final, mediante seleção de uma caixa inicialmente desmarcada, segue o resumo com modo, calendário, regra do especial, listas, contagem de espécies, pontos após o dia 3 e ao final, dia e face de cada tentativa (nula no erro). O resumo exclui fotos, IDs de cartas, números de série e floats. Nenhuma partida é enviada automaticamente.

- `node --test tests/treino-pantanal.test.cjs` verifica as regras, a integração e as 165 seleções de oito espécies em cinco calendários e três perfis (2.475 partidas).
- `node scripts/balance-pantanal.cjs` reproduz as duas baterias acima em Node 20 ou superior. As sementes e os resultados esperados ficam no próprio script.
- `node scripts/test-pantanal-browser.cjs` requer Playwright, Chromium, React e React DOM 18.3.1. A variável opcional `CHROME_BIN` aponta para o executável. A conta, as fotos e as respostas do servidor são simuladas. O teste inclui a mesa em telas pequenas, falhas, revezamento, link direto e retomada de sala.
- A atualização afeta só o frontend do treino. Para voltar à versão anterior, reverta a alteração do treino no repositório. Não há migração de banco.
