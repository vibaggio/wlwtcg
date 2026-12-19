# Caderno de Campo · Duelo por código

[Abra as salas do Pantanal](https://wildlens.com.br/?modo=caderno&duelo=pantanal) com sua conta do alfa. As duas pessoas precisam usar contas diferentes. O treino local continua disponível na mesma página.

## Como jogar

1. Em **Jogar → Caderno de Campo → Criar sala**, monte o baralho de 12 cartas. Há quatro listas prontas. Escolha oito espécies diferentes, dois equipamentos e dois ambientes. Selecione os exemplares da coleção ou use empréstimos.
2. Decida se o disparo especial estará disponível para os dois. Confirme **Criar sala** e use **Copiar código**. O código tem 12 caracteres e começa com P. Compartilhe-o apenas com o convidado.
3. A outra pessoa escolhe **Entrar com código → Consultar sala**, confere a regra do disparo, monta o baralho e confirma **Entrar na sala**. Os baralhos ficam fixos. O servidor sorteia a ordem do calendário e embaralha as pilhas separadamente.
4. Escolham ao mesmo tempo. Ao confirmar uma foto, a escolha fica bloqueada. O rival só sabe se você confirmou. Quando ambos confirmam, aparecem as duas cartas, as condições, os pontos e, se houve acerto especial, a face do dado. Use **Continuar** para preparar a próxima foto. A outra pessoa pode ler o resultado no próprio ritmo.
5. Ao fim dos cinco dias, confira o placar e o histórico. Vale a maior pontuação. A igualdade é empate. As partidas são amistosas, sem moedas, recompensas ou ranking. A avaliação é opcional e não envia o resumo da sala.

As [regras de pontuação do treino](treino-pantanal.md) também se aplicam ao duelo. O especial é optativo em cada escolha. Só pode ser usado uma vez por pessoa nas tardes dos dias 1 a 4. A foto de capa tem bônus fixo. A aparência das cartas não altera os pontos.

## Interrupção e retorno

- **Sala → Guardar e sair** deixa a partida aberta. **Retomar sala** recupera a última sala guardada na mesma conta e navegador. Em outro aparelho, ou para recuperar outra sala, informe o código com a mesma conta. A partida expira depois de sete dias sem atividade de jogo. Consultas não estendem o prazo.
- Uma foto só está confirmada quando o servidor a registra. Se cair a conexão, aguarde a atualização. Reenviar não gasta outra carga. Quando houver mais de uma aba, prevalece a primeira escolha recebida para aquele período.
- **Cancelar convite** desativa a sala vazia. **Encerrar para ambos** exige confirmação e descarta escolhas ainda em segredo. O duelo não atribui vitória por abandono.
- Os códigos antigos, sem o prefixo P, continuam em **Salas clássicas**. Uma sala clássica já em andamento tem prioridade. Volte à seleção para abrir os novos duelos.

## Sincronização e regressão

A mesa consulta a versão da sala enquanto ela estiver aberta. A leitura é mais frequente ao aguardar o outro jogador e desacelera em abas ocultas ou durante falhas de conexão. Ao voltar à aba ou recuperar a conexão, a mesa antecipa a consulta. Respostas repetidas preservam a seleção em curso. Respostas antigas são descartadas. Em caso de falha após o envio, o servidor mantém a primeira escolha aceita.

As duas perspectivas usam a mesma sequência de registros. A coluna da esquerda é sempre a da pessoa conectada. A mão, as compras futuras e as escolhas ainda não reveladas do rival não são enviadas. A mesa reconstitui o detalhamento com as faces registradas e confere a pontuação com o resultado do servidor.

- Execute `node --test tests/duelo-pantanal.test.cjs tests/treino-pantanal.test.cjs` para conferir a retomada, leituras atrasadas, expiração, inversão de lados, histórico, baralhos e regras.
- Com as dependências descritas no guia do treino, execute `node scripts/test-pantanal-browser.cjs` para testar a convivência com o treino e as salas clássicas. A validação do protocolo no banco está no repositório privado.
- No ensaio com duas contas, confirme uma foto, recarregue antes da escolha do adversário e retome. Compare o placar e as faces em ambos os lados. Repita com o especial desativado, depois encerre a sala e confirme que a outra tela também encerrou.
