// Zero-dependency static server for local preview of dist/. Usage: node scripts/serve.mjs [port]
// Sends the same security headers as the static host (public/_headers), so CSP problems show up locally.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] || process.env.PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };

const headers = {};
try {
  fs.readFileSync(path.join(dist, '_headers'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s+([\w-]+):\s*(.+)$/); if (m) headers[m[1]] = m[2];
  });
} catch (e) { /* no _headers: serve without them */ }

http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(dist, rel);
  if (!file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return; }
    res.writeHead(200, { ...headers, 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(buf);
  });
}).listen(port, '127.0.0.1', () => console.log(`Fetchd prototype: http://localhost:${port}/#/welcome`));
