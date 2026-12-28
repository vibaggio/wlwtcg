# Ema'ẽ · RA01 · Início e navegação

Base de comparação em 9f21d699 (PR #209). A branch traz os módulos visuais de A3. A coluna “Integração” é uma composição local de revisão que inclui os pontos compartilhados ainda sujeitos à aprovação de A1. Não há mudança de banco, permissões, acesso, recompensas, preços ou algoritmos de jogo.

## O que a pessoa encontra

- O botão de retomada continua ligado à expedição ativa. O destaque de pacotes usa a soma da reserva e dos bônus informados pela Loja. Consulta pendente, falha e saldo zero têm mensagens próprias. O botão abre a tela de pacotes, sem abrir o envelope automaticamente.
- O check-in leva ao calendário existente. Na integração, o atalho da missão vai ao botão de resgate já existente e o de conquistas mostra a contagem do menu. Seguir o atalho não confirma o resgate.
- O Ciclo ativo recupera a paisagem da fase corrente, o placar e o convite. Agendamento, encerramento e conexão indisponível usam uma faixa menor. Dias de campo conserva sua arte, a prévia e as regras de revelação.
- As três últimas cartas mantêm a impressão original. Em telas até 700 px há nomes legíveis abaixo das fotos. O nome acessível inclui o número do exemplar quando disponível. Escape devolve o foco à carta.
- Mais reúne as opções em listas contínuas. Na composição integrada, o primeiro grupo leva diretamente a perfil, conquistas, calendário e instruções. Mantêm-se os cinco destinos principais, preferências e opções condicionais.
- Ajuda e Raízes usam Início e Home ao se referir à tela. Sobre explica dois pacotes diários à meia-noite de Brasília, reserva de quatro e dois bônus separados por cinco dias ativos distintos na semana de segunda a domingo. A consulta da oferta continua determinando o saldo.
- Na proposta de integração, o fim da capa pública e a quinta carta oferecem “Já tenho convite” ou “I have an invite” no Alfa Fechado. A edição aberta mantém a chamada para jogar. O destino continua sendo a mesma tela de acesso.

## Medidas de leitura

Posições em pixels CSS a partir do topo do documento, salvo a altura indicada. Sessão fictícia, 390 × 844, português, tema claro, dois pacotes, duas conquistas, check-in e uma missão disponíveis, consulta de Ciclos com falha.

| Elemento | Base | A3 | Integração |
| --- | ---: | ---: | ---: |
| Botão Abrir pacote | 593 | 315 | 315 |
| Altura do aviso de Ciclos | 264 | 57 | 57 |
| Primeira carta | 728 | 561 | 649 |
| Mais · calendário | 586 | 496 | 257 |
| Mais · instruções | 879 | 741 | 319 |

A integração usa mais espaço antes das cartas para mostrar as duas ações de recompensa adicionais. O nome de cada espécie embaixo das cartas evita depender da leitura dos atributos em miniatura. Para examinar a impressão e os créditos, abra a carta.

## Verificação reproduzível

Execute na raiz com Node 24, Playwright e Chromium. O teste aceita CHROMIUM_PATH e grava capturas opcionais em WL_ARTIFACTS. A simulação substitui o cliente de dados, intercepta as rotas e rejeita escritas HTTP. Para reproduzir a base, copie apenas o novo teste para uma árvore limpa de 9f21d699 e use RA01_BASE=1. Na composição de A1, confira a saída “integração” e a troca do texto de acesso.

```sh
node --test tests/*.test.cjs
node scripts/check-frontend-integrity.cjs
WL_ARTIFACTS=../ra01-capturas node scripts/test-ra01-a3.cjs
for suite in home mobile agenda ciclos calendario datas ajuda jornada alfa jogar acesso loja perfil vitrine pacotes guardioes novidades raizes
do
  node "scripts/test-emae-${suite}-browser.cjs" || exit 1
done
for suite in emae full-startup rios luz equilibrio
do
  node "scripts/test-${suite}-browser.cjs" || exit 1
done
```

O roteiro cobre 320, 360, 390, 432, 768, 1024 e 1366 px. Por versão são 252 combinações de tela e estado, com 28 do primeiro passo do ingresso, 140 do Início, 28 de Mais e 56 da demonstração. O teste usa português e inglês, tema claro com movimento reduzido e escuro com movimento normal. A suíte de Início também cobre o escuro com redução de movimento. As dimensões são alteradas na mesma página por cenário. São verificações de layout, sem simular 252 usuários independentes.

Na base e nas candidatas, o roteiro verifica largura, navegação e estados. Na A3 e na integração verifica também os alvos de pelo menos 44 px de altura no destaque e nas cartas, o retorno de foco, a recuperação da coleção, o desenho do ciclo e a distinção entre consulta lenta e reserva vazia. A integração acrescenta contagem, foco e acionamento deliberado da missão, ordem dos atalhos e comunicação do convite. As falhas são induzidas no cliente local. O primeiro passo do ingresso e a coleção vazia após o ingresso usam estados distintos. Os demais passos e a retomada estão nas suítes de jornada e alfa.

As capturas usam fotos locais e dados de teste. A conferência de contraste visual abrangeu especialmente o link de nova tentativa nos dois temas. O teste em Chromium com teclado e toque emulado não substitui aparelho físico, leitor de tela, Safari ou auditoria formal de conformidade.

## Integrações pendentes para A1

1. Em app.min.js, encaminhar o contador de conquistas e a lista de missões já consultados para EmaeInicio.Home. Identificar os controles de missão com data-mission e ajustar tab_hoje nos dois idiomas. Preservar a chave interna hoje.
2. Em emae/mobile.js, aplicar a ordem dos grupos de Mais e os subtítulos de Jogar combinados com A4, incluindo o aviso de idioma de Equilíbrio. Conservar opções, permissões e histórico.
3. Em emae/entrada.js, usar a edição do documento para a chamada final e o aviso da demonstração. Manter o mesmo evento de login. Em index.html, conciliar os identificadores de cache dos sete recursos tocados com as demais frentes.
4. Atualizar as expectativas em test-emae-browser, test-emae-acesso-browser, test-full-startup-browser, test-emae-mobile-browser e test-emae-jogar-browser. A volta a Instruções deve restaurar a posição anterior, que agora pode ser zero. Repetir os testes depois de compor as demais frentes.

## Preparação da RA02

O provador produz doze filtros antes dos produtos em field-studio.js. Na sessão simulada da Loja, medimos o bloco de categorias e a posição do primeiro elemento com data-cosmetic. O restante da altura inclui a prévia e outros controles.

| Largura | Altura dos filtros | Topo do primeiro item |
| ---: | ---: | ---: |
| 320 | 207 | 1852 |
| 360 | 207 | 1873 |
| 390 | 207 | 1537 |
| 432 | 207 | 1585 |
| 768 | 157 | 1366 |
| 1024 | 157 | 1432 |
| 1366 | 107 | 1281 |

Para RA02, medir também a prévia e o espaço ocupado pelos controles. Testar uma linha com Tudo, a categoria escolhida e um seletor com as demais categorias. Preservar posição ao voltar, prova de roupa, estados de propriedade, saldos, preços e confirmação existente. Comparar altura até o primeiro produto e número de ações para alcançá-lo com toque e teclado. Esta rodada não modifica a Loja.
