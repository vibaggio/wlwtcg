# WildLens · Provador de campo

## O que o jogador encontra

O retrato do topo abre Avatares. A opção Personagem fica na mesma janela e também pode ser aberta pelo crachá da coleção. Em Loja → Cosméticos, o jogador pode experimentar e misturar peças, comparar os equipamentos de expedição, confirmar compras individuais e salvar um visual que possui.

A galeria usa os oito avatares iniciais, os cinco marcos de nível e as sete conquistas existentes. Os retratos bloqueados podem ser vistos. O botão de uso só fica disponível para um retrato liberado. A ajuda usa o título informado pelo catálogo de conquistas quando disponível. A meta numérica não é reproduzida no perfil. Na revisão, o texto de Mestre de Bioma mencionava sete espécies e o campo de meta indicava oito. Conferir a regra de concessão antes de harmonizar o catálogo.

As seis sugestões de roupas são combinações de peças individuais. Cada visual indica quantas peças o jogador possui. Os fundos de Pantanal, mata e anoitecer contextualizam a prévia. Eles não são itens, destinos de viagem ou recompensas. O sorteio usa o inventário, sem custo. Os efeitos de equipamentos são exibidos conforme as notas existentes da expedição.

## Organização e contratos

- `field-sprites.js` desenha o corpo em 48 × 54, as peças em camadas individuais, os retratos em 40 × 40 e as três paisagens. O tamanho externo do personagem preserva a proporção anterior. Somente os fundos fixos entram no cache.
- `field-studio.js` controla seleção, compra e salvamento. `field-studio.css` contém os estilos do provador. As entradas do jogo reutilizam esses componentes.
- O catálogo, o saldo, os preços e as permissões vêm dos serviços existentes. A seleção de uma sugestão não gera compra. Cada transação exige confirmação. Uma falha na confirmação da loja bloqueia novas compras até atualizar os dados.
- O visual salvo contém apenas body, outfit, cabeca, olhos e mao. Um acessório de mão não concede equipamento funcional. O equipamento adquirido na loja continua disponível para seleção ao planejar uma saída.
- As alterações não exigem migração, alteração de preços, ajustes em contas ou mudança na classificação dos avatares.

## Validação

O ensaio de interface usa o HTML, os estilos e os componentes do jogo com sessões e respostas locais. Nenhum teste precisa de credenciais de jogador. Em uma cópia de trabalho com Node.js, React 18.3.1, ReactDOM 18.3.1, Playwright e Chromium, execute os seguintes comandos.

```sh
node --test tests/field-studio.test.cjs tests/app-experience.test.cjs tests/explore-play-experience.test.cjs tests/qa-navigation-contract.test.cjs
node scripts/test-field-studio-browser.cjs
node scripts/test-app-experience-browser.cjs
```

São verificados os 2.352 desenhos de personagem, 20 retratos, 25 miniaturas, os seis conjuntos e os pontos de entrada. O roteiro de navegador cobre PT e EN, temas claro e escuro, 320 a 1.366 px, seleção bloqueada, uso de avatar, cancelamento, foco, toque duplo, saldo, autorização, falha de serviço e separação entre adquirir e equipar. As verificações não medem engajamento real. Para comparar a recepção pelos jogadores, acompanhar uso de cosméticos e compras de equipamentos separadamente durante o teste econômico vigente.

## Integração e reversão

A integração foi preparada sobre a versão pública 74f67d3. A simulação de junção dos dois arquivos compartilhados com o trabalho de expedições em 19cbdd0 não apresentou conflitos de texto. Em uma reversão, reverter o commit do provador inteiro, preservando mudanças posteriores na navegação e nas trilhas. As peças e avatares mantêm os mesmos identificadores.
