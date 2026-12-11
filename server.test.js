const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
let serverMod = null;
try {
  serverMod = require('./server');
} catch (err) {
  if (!err || err.code !== 'MODULE_NOT_FOUND' || !/express/.test(err.message)) throw err;
}
const { app, isBlockedPath } = serverMod || {};

function fetchUrl(port, reqPath) {
  return new Promise((resolve, reject) => {
    const req = http.get({ hostname: '127.0.0.1', port, path: reqPath }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
  });
}

test('isBlockedPath blocks internal project files and directories', { skip: !serverMod && 'express is not installed' }, () => {
  assert.equal(isBlockedPath('/server.js'), true);
  assert.equal(isBlockedPath('/package.json'), true);
  assert.equal(isBlockedPath('/bun.lock'), true);
  assert.equal(isBlockedPath('/metadata.json'), true);
  assert.equal(isBlockedPath('/node_modules/express/package.json'), true);
  assert.equal(isBlockedPath('/.github/workflows/deploy.yml'), true);
  assert.equal(isBlockedPath('/.env'), true);
  assert.equal(isBlockedPath('/assets/js/campaign-economy.test.js'), true);
  assert.equal(isBlockedPath('/../secret'), true);

  assert.equal(isBlockedPath('/'), false);
  assert.equal(isBlockedPath('/index.html'), false);
  assert.equal(isBlockedPath('/tier-list.html'), false);
  assert.equal(isBlockedPath('/assets/js/app.js'), false);
});

test('serves index.html, secondary pages, static assets, and 404 fallback', { skip: !serverMod && 'express is not installed' }, async () => {
  const server = await new Promise(resolve => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  try {
    const { port } = server.address();

    const home = await fetchUrl(port, '/');
    assert.equal(home.status, 200);
    assert.match(home.body, /Australia 2028 Election Simulator/);

    const tier = await fetchUrl(port, '/tier-list.html');
    assert.equal(tier.status, 200);

    const js = await fetchUrl(port, '/assets/js/tierlist-data.js');
    assert.equal(js.status, 200);
    assert.match(js.body, /window\.TIERLIST/);

    const blocked = await fetchUrl(port, '/package.json');
    assert.equal(blocked.status, 404);

    const missing = await fetchUrl(port, '/does-not-exist-xyz');
    assert.equal(missing.status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
