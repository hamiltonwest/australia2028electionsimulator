// Keep shared rules in their original cascade order for standalone content pages.
const fs = require('node:fs');
const path = require('node:path');
const css = path.join(__dirname, '../assets/css');
const source = fs.readFileSync(path.join(css, 'site.css'), 'utf8');
const shared = source.replace(/\/\* simulator:start \*\/[\s\S]*?\/\* simulator:end \*\/\n/g, '');
fs.writeFileSync(path.join(css, 'reference.css'), '/* Generated from site.css by scripts/build-reference-css.js */\n' + shared);
