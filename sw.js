// Só a abertura do jogo recebe uma página de reconexão. Sem cache de sessão, API ou versão do jogo.
const home = new URL(self.registration.scope);
const index = new URL('index.html', home);
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate' || request.destination !== 'document') return;
  if (request.url !== home.href && request.url !== index.href) return;

  event.respondWith(fetch(request).catch(() => {
    const en = /^en\b/i.test(request.headers.get("accept-language") || self.navigator.language);
    const title = en ? 'No connection' : 'Sem conexão';
    return new Response(`<!doctype html>
      <html lang="${en?'en':'pt-BR'}"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Ema'ẽ · ${title}</title>
      <style>
        body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;
          background:#153f34;color:#fffbef;text-align:center;font:1.05rem/1.5 system-ui,sans-serif}
        main{box-sizing:border-box;width:min(100%,23rem);min-width:0;padding:min(1.5rem,6vw);overflow-wrap:anywhere}strong{font:700 2.5rem Georgia,serif;color:#ffce77}
        h1{font-size:1.35rem;margin:1.5rem 0 0}p{margin:.5rem 0 1.5rem}
        a{box-sizing:border-box;max-width:100%;display:inline-block;padding:.8rem 1.4rem;border-radius:3rem;background:#ffce77;
          color:#153f34;text-decoration:none;font-weight:700}
      </style>
      <main><strong>Ema'ẽ</strong><h1>${title}</h1>
        <p>${en?'Check your internet connection to open the game.':'Confira sua conexão com a internet para abrir o jogo.'}</p>
        <a href="./">${en?'Try again':'Tentar novamente'}</a>
      </main><script>
      // Alguns navegadores usam o idioma do sistema no worker.
      const en=/^en\\b/i.test(navigator.language);
      if(document.documentElement.lang.startsWith('en')!==en){
        document.documentElement.lang=en?'en':'pt-BR';
        document.title=document.querySelector('h1').textContent=en?'No connection':'Sem conexão';
        document.querySelector('p').textContent=en?'Check your internet connection to open the game.':'Confira sua conexão com a internet para abrir o jogo.';
        document.querySelector('a').textContent=en?'Try again':'Tentar novamente';
      }
      </script></html>`, {
      headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}
    });
  }));
});
