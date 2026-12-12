# Dependências e recuperação de inicialização

React e React DOM 18.3.1 e Supabase JS 2.120.0 são carregados por URLs de versão exata, com SHA-384 e CORS anônimo. O navegador rejeita bytes divergentes. O fallback apresenta orientação bilíngue, contato público e botão de recarregar quando um script essencial falha antes da montagem ou quando a aplicação não monta em até 10 segundos após o evento load. Não é um monitor de falhas após montagem.

## Atualização segura

1. Escolher a versão compatível e URL estática, revisar changelog e vulnerabilidades.
2. Baixar os bytes descomprimidos via HTTPS, confirmar CORS e calcular SHA-384. Exemplo: `curl --fail --location --compressed --output dependency.js URL` e `openssl dgst -sha384 -binary dependency.js | openssl base64 -A`.
3. Atualizar URL, hash e lista de URLs esperadas em `scripts/check-frontend-integrity.cjs` e testes. Executar `node scripts/check-frontend-integrity.cjs` com acesso à internet e `node --test tests/*.test.cjs`.
4. Testar em navegador com JavaScript desativado, um CDN bloqueado, bytes alterados e recarga após restaurar o recurso. Validar login, pacote, quiz e expedição no ensaio autenticado antes de considerar a atualização homologada.
5. Reverter o commit de versão/hash em caso de regressão; não remover SRI para contornar divergência.

O teste online é exigido na CI deste PR; em futuras atualizações, executar o comando explicitamente ou configurar a CI correspondente. Os testes unitários são offline. O fallback usa o contato público atual: contato@wildlens.com.br.
