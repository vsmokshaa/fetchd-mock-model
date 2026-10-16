// Builds the single-file prototype the same way src/build.py does:
// index_tpl.html + base.css + every NN-*.css (name order) + every NN-*.js (name order).
// Usage: node scripts/build.mjs [outFile]   (default: dist/index.html)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const out = path.resolve(process.argv[2] || path.join(root, 'dist', 'index.html'));
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
const files = fs.readdirSync(src).sort();
const css = read('base.css') + files.filter(f => /^\d\d-.*\.css$/.test(f)).map(f => '\n' + read(f)).join('');
const js = files.filter(f => /^\d\d-.*\.js$/.test(f)).map(f => read(f) + '\n').join('');
// function replacers so "$&"-style sequences in the source are copied literally
const html = read('index_tpl.html').replace('/*%%CSS%%*/', () => css).replace('/*%%JS%%*/', () => js);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
// static host files (headers, robots.txt) go next to index.html
const pub = path.join(root, 'public');
if (fs.existsSync(pub)) for (const f of fs.readdirSync(pub)) fs.copyFileSync(path.join(pub, f), path.join(path.dirname(out), f));
fs.writeFileSync(path.join(path.dirname(out), '.nojekyll'), '');
console.log(`built ${html.length} chars -> ${path.relative(root, out)}`);
