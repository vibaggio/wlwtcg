// Banco e pagamentos simulados. Sem rede externa, dinheiro ou contas de jogadores.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const { origin, routeApp, switchLanguage } = require('./test-emae-home-browser.cjs');
const fs = require('node:fs'),
  doc = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
function stub() {
  const client = window.supabase.createClient(),
    orig = client.rpc;
  window.reports = 0;
  if (location.search.includes('guest')) client.auth.getSession = async () => ({ data: { session: null } });
  client.rpc = async (key, params) => {
    if (key === 'app_public_accounts') {
      window.reports++;
      if (location.search.includes('error') && window.reports === 1) return { error: { code: 'offline' } };
      return {
        data: {
          version: 1,
          currency: 'BRL',
          months: location.search.includes('full')
            ? [
                {
                  month: '2026-11',
                  closed: true,
                  updated: '2026-12-04T12:00:00Z',
                  billed: 265010,
                  net: 53049,
                  totals: {
                    petals: 153010,
                    sponsors: 68000,
                    support: 44000,
                    hosting: 34000,
                    fees: 3500,
                    storage: 22400,
                    team: 62000,
                    photos: 40000,
                    licenses: 8400,
                    development: 22000,
                    conservation: 33000,
                  },
                },
                {
                  month: '2026-10',
                  closed: true,
                  updated: '2026-11-15T16:00:00Z',
                  billed: null,
                  net: null,
                  totals: { petals: 4200, conservation: 100 },
                },
              ]
            : [],
        },
      };
    }
    return orig(key, params);
  };
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }),
    p = await b.newPage({
      viewport: { width: 1366, height: 870 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
  const errors = [],
    writes = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('pageerror', e.message);
  });
  p.setDefaultTimeout(5500);
  const q = (s) => p.locator(s);
  try {
    await routeApp(p, writes, stub, doc);
    await p.addInitScript(() => localStorage.setItem('wl_app_welcome_v1_fixture', 'seen'));
    await p.goto(origin + '/?guest');
    await q('#emae-entrada #nav').waitFor();
    await p.evaluate(() => document.fonts.ready);
    await q('emae-contas .invitation').scrollIntoViewIfNeeded();
    assert.equal(await p.evaluate(() => reports), 0);
    await q('emae-contas .invitation button').click();
    await q('.unreleased').waitFor();
    assert.equal(await p.evaluate(() => reports), 1);
    await p.reload();
    await q('#emae-entrada #nav').waitFor();
    await q('a[href="#transparencia"]').click();
    await q('.unreleased').waitFor();

    for (const w of [1440, 1171, 1150, 1001, 1000, 820, 390, 320]) {
      await p.setViewportSize({ width: w, height: 844 });
      const size = await p.evaluate(() => {
        const root = document.getElementById('emae-entrada').shadowRoot,
          bar = root.querySelector('header .bar');
        return [innerWidth, document.documentElement.scrollWidth, bar.clientWidth, bar.scrollWidth];
      });
      console.log('guest', size);
      assert.ok(size[1] <= w + 1 && size[3] <= size[2] + 1);
    }
    await q('#menu').click();
    await q('[href="#transparencia"]').click();
    await q('.unreleased').waitFor();
    await q('.method summary').click();
    await q('.method p').first().waitFor();
    await p.goto(origin + '/?guest&error#transparencia');
    await q('emae-contas [role=alert] button').click();
    await q('.unreleased').waitFor();
    await p.goto(origin + '/?guest&full#transparencia');
    await q('.cash').waitFor();
    await p.setViewportSize({ width: 1280, height: 930 });
    await q('.controls select').selectOption('all');
    assert.ok((await q('.cash').textContent()).includes('2.692,10'));
    assert.ok((await q('emae-contas .result').textContent()).includes('—'));
    const down = p.waitForEvent('download');
    await q('emae-contas .export').click();
    const file = await down;
    const content = fs.readFileSync(await file.path(), 'utf8');
    assert.match(content, /2026-11;Fechado/);
    assert.equal(content.split('\n').length, 3);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(origin + '/?full');
    await q('.ea-tabs [data-group=mais]').click();
    await q('.ea-hub [data-to=accounts]').click();
    await q('emae-contas dialog .cash').waitFor();

    for (const width of [320, 390, 768, 1280]) {
      await p.setViewportSize({ width, height: 800 });
      assert.equal(await q('emae-contas dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1), true);
      const item = q('emae-contas details.group').nth(4);
      await item.locator('summary').click();
      await item.locator('dl').waitFor();
      assert.ok((await item.textContent()).includes('484,00'));
      await item.locator('summary').click();
    }
    await p.keyboard.press('Escape');
    await q('emae-contas[modal]').waitFor({ state: 'detached' });
    await q('.ea-hub [data-to=accounts]').waitFor();
    await q('.ea-hub [data-to=accounts]').click();
    await q('emae-contas dialog .close').click();
    await switchLanguage(p, 'EN');
    await q('.ea-hub [data-to=accounts]').click();
    await q('emae-contas dialog').getByText('Photographers', { exact: true }).waitFor();
    await q('emae-contas dialog .back').click();
    assert.deepEqual(writes, []);
    assert.deepEqual(errors, []);
    console.log('OK landing, menu, período, CSV, modal');
  } catch (e) {
    console.log((await p.locator('body').innerText()).slice(0, 350));
    throw e;
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
