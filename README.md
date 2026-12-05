# WildLens · Dependências do frontend

O `index.html` carrega React e React DOM 18.3.1 e o cliente Supabase 2.120.0 como scripts UMD. Cada URL aponta para um arquivo de versão exata e inclui `integrity` e `crossorigin="anonymous"`.

## Atualização

1. Escolha a versão a validar e use a URL do arquivo estático distribuído no pacote. Para Supabase, o caminho atual é `dist/umd/supabase.js`. Confira o caminho na versão escolhida.
2. Baixe o arquivo, confirme a versão e verifique se o CDN permite CORS. Calcule o hash a partir dos bytes descomprimidos da resposta. O exemplo reproduz o valor da versão atual.

```sh
url='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js'
curl --fail --silent --show-error --location --compressed --dump-header headers.txt --output dependency.js "$url"
openssl dgst -sha384 -binary dependency.js | openssl base64 -A
```

3. No mesmo commit, atualize a URL e o atributo `integrity="sha384-…"` do script correspondente. Mantenha a ordem de carregamento. Para React, valide também a compatibilidade com React DOM.
4. Em uma prévia ligada ao Supabase de ensaio, verifique o carregamento sem erros de SRI, entre com uma conta de teste, abra um pacote e conclua um quiz. Antes de publicar, confira se o navegador bloqueia uma cópia alterada em um teste isolado.
5. Para desfazer a atualização, reverta o commit que alterou a URL e o hash.
