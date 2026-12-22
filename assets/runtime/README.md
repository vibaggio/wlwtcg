# Bibliotecas de inicialização

Arquivos UMD originais das distribuições npm, com licença em cada diretório.
O navegador valida SHA-384 e carrega as bibliotecas do próprio site.
A conexão com o serviço Supabase continua necessária para entrar e jogar.

| Pacote npm | Caminho no pacote |
| --- | --- |
| react@18.3.1 | umd/react.production.min.js |
| react-dom@18.3.1 | umd/react-dom.production.min.js |
| @supabase/supabase-js@2.120.0 | dist/umd/supabase.js |

Para atualizar, extraia os arquivos publicados e as licenças em um novo
diretório de versão. Revise os hashes em scripts/check-frontend-integrity.cjs
e index.html. Preserve os caminhos anteriores enquanto houver páginas em cache.
Execute node scripts/check-frontend-integrity.cjs e os testes de abertura antes de publicar.
