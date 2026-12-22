const {test} = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {existsSync} = require('node:fs');
const {resolve} = require('node:path');
const root = resolve(__dirname, '..');

// Only check names. Do not include file contents or private names in CI output.
function restricted(path) {
  const name = path.split('/').pop().toLowerCase();
  if (name === '.env.example' || name === '.env.sample') return false;
  return /(^|\/)(supabase|backups)\//i.test(path)
    || /^(?:\.env(?:\..*)?|\.envrc|\.netrc|\.npmrc|\.pypirc|id_rsa|id_ed25519|credentials\.json|service[-_]account.*\.json)$/.test(name)
    || /(?:firebase-adminsdk.*\.json|_privado\..*|\.sql(?:\..*)?|\.db(?:[.-].*)?|\.sqlite3?(?:[.-].*)?|\.tfstate.*|\.(?:dump|pem|key|p12|pfx|jks|keystore|bak|tmp|har|log|local|csv|xlsx|zip|7z|tar\.gz|tgz|patch|diff))$/.test(name);
}

test('public repository rejects private files even after a forced add', () => {
  for (const path of ['supabase/tests/x.sql', 'assets/data.SQL.gz', '.env.production', 'foo/id_ed25519', 'export/credentials.json', 'fauna-fonte_privado.html', 'trace.har']) {
    assert.equal(restricted(path), true);
  }
  for (const path of ['.env.example', 'assets/runtime/supabase-js-2.120.0/supabase.js', 'data/catalog.json', 'app.min.js']) {
    assert.equal(restricted(path), false);
  }
  if (!existsSync(resolve(root, '.git')) && !process.env.GITHUB_ACTIONS) return;
  const tracked = execFileSync('git', ['ls-files', '--cached', '-z'], {cwd:root, encoding:'utf8'}).split('\0');
  assert.equal(tracked.filter(restricted).length, 0, 'Remove restricted files from the public Git index');
});
