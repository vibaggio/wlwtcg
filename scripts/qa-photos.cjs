'use strict';
// Only imported by Playwright. Do not change the URLs or assets served to players.
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const fixture = readFileSync(join(__dirname, '../assets/landing/beija-flor.webp'));
const storage = 'https://jpwaszlegloctkrfvpca.supabase.co';
const media = 'https://media.wildlens.com.br';
const prefix = '/storage/v1/object/public/fotos/';

function photoPolicy(env = process.env) {
  const mode = env.GITHUB_EVENT_NAME === 'workflow_dispatch' &&
    ['headers', 'originals'].includes(env.QA_PHOTOS) ? env.QA_PHOTOS : 'local';
  const paths = new Set();
  let requests = 0;
  function handle(route) {
    const req = route.request();
    const url = new URL(req.url());
    const original = url.origin === storage && url.pathname.startsWith(prefix);
    const webp = url.origin === media && /^\/v\d+-\d+-(miniatura|carta|ampliacao)\.webp$/.test(url.pathname);
    if ((!original && !webp) || req.method() !== 'GET') return;
    if (req.resourceType() !== 'image' || url.pathname.endsWith('/')) return route.abort();
    requests++;
    paths.add(url.origin + url.pathname);
    if (mode === 'originals') return route.continue();
    return route.fulfill({status: 200, contentType: 'image/webp', body: fixture,
      headers: {'access-control-allow-origin': '*', 'cache-control': 'no-store'}});
  }
  async function report(head = fetch, allowEmpty = false) {
    console.log('QA photos', mode, 'requests', requests, 'unique', paths.size);
    if (mode !== 'headers') return;
    if (!paths.size && !allowEmpty) throw Error('No public photos detected');
    // No credentials, query parameters, cookies, redirects or raw URLs in logs.
    let failed = 0;
    for (const target of paths) {
      try {
        const res = await head(target, {method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(8000)});
        if (!res.ok || !(Number(res.headers.get('content-length')) > 0)) failed++;
      } catch { failed++; }
    }
    if (failed) throw Error('Unavailable photo headers: ' + failed);
  }
  return {handle, report};
}
module.exports = {photoPolicy};
