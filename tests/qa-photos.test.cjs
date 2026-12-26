const test = require('node:test');
const assert = require('node:assert/strict');
const {photoPolicy} = require('../scripts/qa-photos.cjs');
const base = 'https://jpwaszlegloctkrfvpca.supabase.co';
const url = base + '/storage/v1/object/public/fotos/album/test%20photo.JPG';

function route(src = url, method = 'GET', type = 'image') {
  return {
    request: () => ({url: () => src, method: () => method, resourceType: () => type}),
    fulfill: async response => response,
    abort: async () => 'abort',
    continue: async () => 'network'
  };
}
const manual = QA_PHOTOS => photoPolicy({GITHUB_EVENT_NAME: 'workflow_dispatch', QA_PHOTOS});

test('automatic runs always load a local WebP, even with a stale manual input', async () => {
  for (const event of ['push', 'pull_request', undefined]) {
    const policy = photoPolicy({GITHUB_EVENT_NAME: event, QA_PHOTOS: 'originals'});
    const result = await policy.handle(route());
    assert.equal(result.status, 200);
    assert.equal(result.contentType, 'image/webp');
    assert.equal(result.body.toString('ascii', 8, 12), 'WEBP');
    await policy.report(() => assert.fail('Unexpected HEAD'));
  }
  assert.equal((await manual('unknown').handle(route())).status, 200);
  assert.equal(await manual('originals').handle(route()), 'network');
});

test('leaves other buckets, projects, login, API and writes to existing route rules', async () => {
  const policy = photoPolicy({});
  for (const r of [route(url.replace('/fotos/', '/other/')), route(url.replace(base, 'https://example.org')),
    route(base + '/auth/v1/token','POST'), route(base + '/rest/v1/v_card_full'), route(url, 'POST')]) {
    assert.equal(policy.handle(r), undefined);
  }
  assert.equal(await policy.handle(route(url, 'GET', 'script')), 'abort');
});

test('manual availability check sends a single HEAD per path, without query or redirects', async () => {
  const policy = manual('headers');
  for (const suffix of ['', '?v=1', '?v=2']) {
    assert.equal((await policy.handle(route(url + suffix))).status, 200);
  }
  let calls = 0;
  await policy.report(async (target, opts) => {
    calls++;
    assert.equal(target, url);
    assert.equal(opts.method, 'HEAD');
    assert.equal(opts.redirect, 'error');
    assert.equal(opts.headers, undefined);
    return new Response(null, {headers: {'content-length': '999'}});
  });
  assert.equal(calls, 1);
  await assert.rejects(policy.report(async () => new Response(null, {status: 404})), /Unavailable/);
  await assert.rejects(policy.report(async () => new Response(null, {headers: {'content-length':'0'}})), /Unavailable/);
  await assert.rejects(manual('headers').report(), /No public photos/);
});

test('Cloudflare photos stay local unless explicitly checked, without query parameters', async () => {
  const cdn = 'https://media.wildlens.com.br/v261226-005-carta.webp';
  const policy = manual('headers');
  for (const size of ['carta','miniatura','ampliacao']) {
    const source = cdn.replace('carta',size);
    assert.equal((await photoPolicy({}).handle(route(source))).status, 200);
  }
  for (const suffix of ['', '?test=1']) await policy.handle(route(cdn + suffix));
  const checked = [];
  await policy.report(async target => {
    checked.push(target);
    return new Response(null, {headers:{'content-length':'999'}});
  });
  assert.deepEqual(checked,[cdn]);
  assert.equal(policy.handle(route(cdn.replace('media.', 'other.'))), undefined);
  assert.equal(policy.handle(route(cdn.replace('.webp', '.html'))), undefined);
  assert.equal(await policy.handle(route(cdn,'GET','script')), 'abort');
});
