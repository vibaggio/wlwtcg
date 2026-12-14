# Acabamento de ações e diálogos

Revisão a partir de fd50dc7, na branch fix/acoes-e-dialogos. Reutilizar o botão de Iniciar quiz nos fluxos de escolha de exemplares, Estúdio, seleção múltipla, perfil e amistoso. Destacar confirmações permanentes, preservar a navegação por teclado, apresentar progresso e falhas e respeitar movimento reduzido. As cartas, o inventário, a economia, os contratos com o servidor e as decisões de acesso permanecem intactos.

A janela do álbum e a do Estúdio são montadas no corpo da página. Testá-las abertas, inclusive em 320 px, nos dois temas e idiomas. Verificar a restauração do foco e garantir que abrir e cancelar uma confirmação não execute a operação. Manter a compatibilidade com a integração de contas protegidas do PR #83.
