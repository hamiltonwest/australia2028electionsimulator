const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = cleanUrl === '/' ? '/index.html' : cleanUrl;
      const abs = path.resolve(ROOT, '.' + rel);
      if (!abs.startsWith(ROOT + path.sep) && abs !== ROOT) {
        res.writeHead(404).end('Not found');
        return;
      }
      fs.stat(abs, (err, st) => {
        if (err || !st.isFile()) {
          res.writeHead(404).end('Not found');
          return;
        }
        const ext = path.extname(abs).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(abs).pipe(res);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    'google-chrome',
    'chromium',
    'chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  for (const bin of candidates) {
    if (bin.startsWith('/')) {
      if (fs.existsSync(bin)) return bin;
    } else {
      return bin;
    }
  }
  return 'google-chrome';
}

function launchChrome(userDataDir) {
  return new Promise((resolve, reject) => {
    const proc = spawn(findChrome(), [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank'
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for Chrome DevTools:\n${stderr}`)), 15000);
    proc.stderr.on('data', chunk => {
      stderr += chunk.toString('utf8');
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve({ proc, wsEndpoint: m[1] });
      }
    });
    proc.on('exit', code => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}):\n${stderr}`));
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method && this.events.has(msg.method)) {
        for (const fn of this.events.get(msg.method)) fn(msg.params, msg.sessionId);
      }
    });
  }
  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(fn);
  }
  off(method, fn) {
    const arr = this.events.get(method);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }
  send(method, params = {}, sessionId) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  close() {
    this.ws.close();
  }
}

const wait = ms => new Promise(r => setTimeout(r, ms));

async function inspectView(client, baseUrl, check) {
  const { targetId } = await client.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  const onConsole = (p, sid) => {
    if (sid !== sessionId) return;
    if (p.type === 'error') errors.push('console.error: ' + (p.args || []).map(a => a.value ?? a.description ?? '').join(' '));
  };
  const onExc = (p, sid) => {
    if (sid !== sessionId) return;
    errors.push('uncaught exception: ' + (p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'error'));
  };
  const onLog = (p, sid) => {
    if (sid !== sessionId) return;
    if (p.entry?.level === 'error' && !String(p.entry?.url || '').includes('raw.githubusercontent.com')) {
      errors.push(`log error (${p.entry.source}): ${p.entry.text}${p.entry.url ? ' [' + p.entry.url + ']' : ''}`);
    }
  };
  client.on('Runtime.consoleAPICalled', onConsole);
  client.on('Runtime.exceptionThrown', onExc);
  client.on('Log.entryAdded', onLog);

  try {
    await client.send('Page.enable', {}, sessionId);
    await client.send('Runtime.enable', {}, sessionId);
    await client.send('Log.enable', {}, sessionId);
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: check.width,
      height: check.height,
      deviceScaleFactor: 1,
      mobile: check.mobile
    }, sessionId);
    await client.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: check.theme || 'light' }]
    }, sessionId);
    if (check.preScript) {
      await client.send('Page.addScriptToEvaluateOnNewDocument', { source: check.preScript }, sessionId);
    }
    await client.send('Page.navigate', { url: baseUrl + check.path }, sessionId);
    await wait(check.waitMs || 1500);

    if (check.afterLoad) {
      await client.send('Runtime.evaluate', {
        expression: `(${check.afterLoad})()`,
        awaitPromise: true,
        returnByValue: true
      }, sessionId);
      await wait(check.afterMs || 900);
    }

    const res = await client.send('Runtime.evaluate', {
      expression: `(() => {
        const doc = document.documentElement;
        const overflow = doc.scrollWidth - window.innerWidth;
        const brokenImgs = [...document.querySelectorAll('img')]
          .filter(img => {
            if (!img.complete) return false;
            const cs = getComputedStyle(img);
            return cs.display !== 'none' && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy';
          })
          .map(img => img.getAttribute('src'));
        const extra = ${check.assertExpr || 'true'};
        return {
          title: document.title,
          scrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          overflow,
          brokenImgs,
          extra
        };
      })()`,
      awaitPromise: true,
      returnByValue: true
    }, sessionId);

    const val = res.result?.value;
    assert.ok(val, `${check.name}: missing evaluation result`);
    assert.deepEqual(errors, [], `${check.name}: runtime/console errors: ${errors.join('; ')}`);
    assert.ok(val.overflow <= 2, `${check.name}: horizontal overflow (${val.scrollWidth} > ${val.innerWidth})`);
    assert.deepEqual(val.brokenImgs, [], `${check.name}: broken images: ${val.brokenImgs.join(', ')}`);
    assert.ok(val.extra, `${check.name}: custom assertion failed`);
  } finally {
    client.off('Runtime.consoleAPICalled', onConsole);
    client.off('Runtime.exceptionThrown', onExc);
    client.off('Log.entryAdded', onLog);
    await client.send('Target.closeTarget', { targetId }).catch(() => {});
  }
}

async function main() {
  const server = await startStaticServer();
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aus2028-visual-'));
  let proc = null;
  let client = null;
  try {
    const launched = await launchChrome(userDataDir);
    proc = launched.proc;
    client = new CDPClient(launched.wsEndpoint);
    await client.ready;

    const checks = [
      {
        name: 'front-desktop-light',
        path: '/index.html',
        width: 1440, height: 900, mobile: false, theme: 'light',
        waitMs: 1800,
        assertExpr: `!!document.getElementById('front') && !document.getElementById('front').hidden`
      },
      {
        name: 'front-mobile-dark',
        path: '/index.html',
        width: 375, height: 812, mobile: true, theme: 'dark',
        waitMs: 1800,
        assertExpr: `!!document.getElementById('front') && !document.getElementById('front').hidden`
      },
      {
        name: 'sim-desktop-pmlist-light',
        path: '/index.html#sim',
        width: 1440, height: 900, mobile: false, theme: 'light',
        waitMs: 2400,
        preScript: `window.NOLIVE = true;`,
        afterLoad: `async () => {
          for (let i = 0; i < 40; i++) {
            if (window.APP && window.APP.getR && window.APP.getR() && document.querySelector('#pmlist table.pmt')) break;
            await new Promise(r => setTimeout(r, 100));
          }
          const pm = document.getElementById('pmlist');
          if (pm) pm.scrollIntoView({ behavior: 'instant' });
        }`,
        afterMs: 500,
        assertExpr: `!!document.querySelector('.wpib') && !!document.querySelector('#pmlist table.pmt') && document.querySelectorAll('#ct_NAT option').length === 4`
      },
      {
        name: 'sim-mobile-dark',
        path: '/index.html#sim',
        width: 375, height: 812, mobile: true, theme: 'dark',
        waitMs: 2400,
        preScript: `window.NOLIVE = true;`,
        afterLoad: `async () => {
          for (let i = 0; i < 40; i++) {
            if (window.APP && window.APP.getR && window.APP.getR() && document.querySelector('#pmlist table.pmt')) break;
            await new Promise(r => setTimeout(r, 100));
          }
          const pm = document.getElementById('pmlist');
          if (pm) pm.scrollIntoView({ behavior: 'instant' });
        }`,
        afterMs: 500,
        assertExpr: `!!document.querySelector('.wpib') && !!document.querySelector('#pmlist table.pmt')`
      },
      {
        name: 'sim-sandbox-desktop-light',
        path: '/index.html#sim',
        width: 1560, height: 900, mobile: false, theme: 'light',
        waitMs: 2400,
        preScript: `window.NOLIVE = true;`,
        afterLoad: `async () => {
          for (let i = 0; i < 40; i++) {
            if (window.APP && window.APP.getR && window.APP.getR() && document.getElementById('sbxt-parties')) break;
            await new Promise(r => setTimeout(r, 100));
          }
          const sb = document.getElementById('sandbox');
          if (sb && sb.dataset.open !== '1') document.getElementById('sbxtab')?.click();
          const vis = id => { const el = document.getElementById(id); return !!(el && !el.hidden && el.offsetParent !== null); };
          document.getElementById('sbxt-parties').click();
          const tParties = !document.getElementById('sbxp-parties').hidden && document.getElementById('sbxp-votes').hidden && !!document.querySelector('#sbxp-parties #ct_NAT') && !!document.querySelector('#sbxp-parties #split') && !!document.querySelector('#sbxp-parties #cname');
          document.getElementById('sbxt-flows').click();
          const tFlows = !document.getElementById('sbxp-flows').hidden && document.querySelectorAll('#dfacs details.sub').length === 3;
          document.getElementById('sbxt-model').click();
          const tModel = !document.getElementById('sbxp-model').hidden && !!document.querySelector('#sbxp-model #senK');
          document.getElementById('sbxt-votes').click();
          const tVotes = !document.getElementById('sbxp-votes').hidden && !!document.querySelector('#sbxp-votes #afpK');
          const srch = document.getElementById('sbx-search');
          srch.value = 'mining'; srch.dispatchEvent(new Event('input', { bubbles: true }));
          const clr = document.getElementById('sbx-search-clear');
          const tSrch = vis('df_15') && !clr.hidden && document.getElementById('s0').closest('.ctl').getAttribute('data-filt-hide') === '1';
          clr.click();
          const tRestore = !document.getElementById('sbxp-votes').hidden && clr.hidden && document.getElementById('s0').closest('.ctl').getAttribute('data-filt-hide') !== '1';
          const ct = document.getElementById('ct_NAT');
          ct.value = '1'; ct.dispatchEvent(new Event('change', { bubbles: true }));
          const chgBtn = document.getElementById('sbx-changed-only');
          chgBtn.click();
          const tChg = document.getElementById('sbx-changed-n').textContent.trim() === '1' && vis('ct_NAT') && document.getElementById('s0').closest('.ctl').getAttribute('data-filt-hide') === '1';
          chgBtn.click();
          const tSwatch = document.querySelector('label[for="s0"] .sbx-psw')?.textContent === '' && document.querySelector('label[for="s0"] .sbx-lbl')?.textContent.trim() === 'Labor';
          document.getElementById('reset').click();
          window.__sbxTestOk = tParties && tFlows && tModel && tVotes && tSrch && tRestore && tChg && tSwatch;
        }`,
        afterMs: 400,
        assertExpr: `window.__sbxTestOk === true`
      },
      {
        name: 'campaign-desktop-light',
        path: '/index.html#campaign',
        width: 1440, height: 900, mobile: false, theme: 'light',
        waitMs: 2600,
        assertExpr: `!!document.getElementById('cmpin') && !!document.getElementById('cmp-title')`
      },
      {
        name: 'campaign-mobile-dark',
        path: '/index.html#campaign',
        width: 375, height: 812, mobile: true, theme: 'dark',
        waitMs: 2600,
        assertExpr: `!!document.getElementById('cmpin') && !!document.getElementById('cmp-title')`
      },
      { name: 'tierlist-desktop', path: '/tier-list.html', width: 1440, height: 900, mobile: false, theme: 'light', waitMs: 1200, assertExpr: `document.body.innerText.length > 100` },
      { name: 'tierlist-mobile', path: '/tier-list.html', width: 375, height: 812, mobile: true, theme: 'dark', waitMs: 1200, assertExpr: `document.body.innerText.length > 100` },
      { name: 'balance-desktop', path: '/balance.html', width: 1440, height: 900, mobile: false, theme: 'light', waitMs: 1200, assertExpr: `document.body.innerText.length > 100` },
      { name: 'balance-mobile', path: '/balance.html', width: 375, height: 812, mobile: true, theme: 'dark', waitMs: 1200, assertExpr: `document.body.innerText.length > 100` },
      {
        name: 'data-desktop',
        path: '/data.html#polls',
        width: 1440, height: 900, mobile: false, theme: 'light',
        waitMs: 1200,
        afterLoad: `async () => {
          const d = document.getElementById('polls');
          if (d) d.open = true;
          const btn = document.querySelector('#polls button');
          if (btn) {
            btn.click();
            for (let i = 0; i < 60; i++) {
              if (document.body.innerText.includes('1,000 counts per baseline') || document.body.innerText.includes('Comparison unavailable')) break;
              await new Promise(r => setTimeout(r, 100));
            }
          }
        }`,
        afterMs: 200,
        assertExpr: `!document.querySelector('#polls button') || document.body.innerText.includes('1,000 counts per baseline')`
      },
      { name: 'how-it-works-desktop', path: '/how-it-works.html', width: 1440, height: 900, mobile: false, theme: 'light', waitMs: 900 },
      { name: 'how-it-works-mobile', path: '/how-it-works.html', width: 375, height: 812, mobile: true, theme: 'dark', waitMs: 900 },
      { name: 'about-mobile', path: '/about.html', width: 375, height: 812, mobile: true, theme: 'light', waitMs: 900 },
      { name: 'notfound-mobile', path: '/404.html', width: 375, height: 812, mobile: true, theme: 'dark', waitMs: 900 }
    ];

    for (const c of checks) {
      await inspectView(client, baseUrl, c);
      console.log(`PASS ${c.name}`);
    }
    console.log(`Visual checks passed (${checks.length}/${checks.length}).`);
  } finally {
    if (client) try { client.close(); } catch (_) {}
    if (proc && proc.exitCode == null) {
      proc.kill('SIGKILL');
      await new Promise(r => { proc.once('exit', r); setTimeout(r, 1500); });
    }
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); } catch (_) {}
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
