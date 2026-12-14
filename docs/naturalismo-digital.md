# WildLens · Naturalismo Digital

## Prompt de implementação

Atue como programador, diretor de arte e auditor do WildLens. Parta da versão aprovada do Caderno do Pantanal e das capas de Fauna do Brasil, Pampa e Felidae. Faça o primeiro incremento no shell autenticado, em Hoje e na entrada de Instruções. Antes de editar, confira a main, os PRs, as branches e a issue #34. Trabalhe em branch independente e registre evidências de cada entrega.

Use a paisagem ilustrada como abertura da jornada. Reserve o verde fibroso para a navegação, o dourado para a sinalização e o papel para a leitura. Preserve a fotografia e a autoria de cada exemplar. Use o destino de expedições existente. Exiba uma retomada específica apenas quando o estado real estiver disponível. No computador, permita recolher a lateral e expandir um grupo por vez. No celular, fixe cinco ícones embaixo, anuncie os nomes aos leitores de tela e abra as opções em um painel inferior. Mantenha Mais, avisos, permissões e rotas existentes.

Substitua a foto fixa do topo por uma sequência leve de fotografias creditadas e publicações do WildLens. Intercale novidades e projetos parceiros publicados. Permita avançar, voltar e pausar. Suspenda a reprodução quando a aba ficar oculta, ao receber foco ou com movimento reduzido. Garanta navegação manual, tratamento de mídia indisponível e continuidade se a consulta falhar. Mostre o conteúdo editorial na íntegra sob demanda.

Teste PT/EN, claro/escuro, telas pequenas e grandes, toque, teclado, foco, falhas e regressões. Confira o resultado visual. Preserve autenticação, dados, cartas, economia, regras, pagamentos, recibos e políticas de acesso. Não publique uma etapa com falhas relevantes ou conflito aberto.

## Escopo desta entrega

Base pública facbcf7, branch feat/naturalismo-navigation-highlights. O cabeçalho aproveita as fotos editoriais cadastradas e a leitura de news_posts já usada em Hoje. A categoria explícita de parceria ou projeto identifica o destaque de parceiro. A categoria Conservação mantém sua classificação própria. Os títulos e os textos editoriais usam o idioma em que foram publicados. Os controles seguem o idioma do jogador.

A validação por componentes usa publicações simuladas. A verificação autenticada exige o ambiente de QA autorizado. Reverter o incremento pelo commit de interface e seus recursos estáticos.

## Mídia e auditoria

As três miniaturas WebP são versões de exibição das fotos do cabeçalho. Jaguarundi e zorrilho têm autoria de Felipe Peters. Rabo-branco-de-garganta-rajada tem autoria de Alan da Costa. Os endereços originais estão em headerPhotos. A arara e a textura verde são ilustrações de ambientação do conceito aprovado, sem uso nas cartas.

A rotação ocorre a cada oito segundos. Avanço ou recuo manual pausa a sequência. Para destacar parceiros, usar uma publicação de categoria Projeto parceiro ou Parceria, com título e, se disponível, imagem e link HTTPS. As fotos continuam acessíveis sem notícias. A ação interna do destaque depende dos destinos disponíveis para a conta.

Verificar com os testes existentes e a regressão do shell em scripts/test-app-experience-browser.cjs. A lista da lateral usa um grupo aberto por vez. O roteiro de QA autenticado expande o grupo antes de escolher o destino e mantém as restrições de acesso e operações.
