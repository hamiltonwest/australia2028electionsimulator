const express = require('express');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;

const BLOCKED_SEGMENTS = new Set([
  '.git',
  '.github',
  '.aistudio',
  'node_modules'
]);

const BLOCKED_FILES = new Set([
  'package.json',
  'package-lock.json',
  'bun.lock',
  'bun.lockb',
  'yarn.lock',
  'pnpm-lock.yaml',
  'metadata.json',
  'server.js',
  'server.test.js',
  'cname',
  'readme.md'
]);

function isBlockedPath(reqPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(String(reqPath || ''));
  } catch {
    return true;
  }
  const clean = decoded.replace(/\\/g, '/').split('?')[0];
  if (clean.includes('\0') || clean.includes('..')) return true;

  const segments = clean.split('/').filter(Boolean);
  for (const seg of segments) {
    const lower = seg.toLowerCase();
    if (BLOCKED_SEGMENTS.has(lower)) return true;
    if (lower.startsWith('.') && lower !== '.well-known') return true;
  }

  const last = segments.length ? segments[segments.length - 1].toLowerCase() : '';
  if (BLOCKED_FILES.has(last)) return true;
  if (last.endsWith('.test.js')) return true;
  return false;
}

const app = express();
app.disable('x-powered-by');

app.use((req, res, next) => {
  if (isBlockedPath(req.path)) {
    return res.status(404).sendFile(path.join(ROOT, '404.html'));
  }
  next();
});

app.use(express.static(ROOT, {
  dotfiles: 'ignore',
  extensions: ['html'],
  index: ['index.html']
}));

app.use((req, res) => {
  res.status(404).sendFile(path.join(ROOT, '404.html'));
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Australia 2028 Election Simulator listening on http://0.0.0.0:${PORT}`);
  });
}

module.exports = { app, isBlockedPath };
