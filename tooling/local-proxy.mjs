// Local development helper: serves the built SPA and proxies API calls to the
// backend on 127.0.0.1:8000. Production uses Caddy instead of this script.
//
// Usage: node tooling/local-proxy.mjs [webPort] [apiPort] [webHost]
// webHost 0.0.0.0 makes the app reachable from other devices on the local network.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dentalpro-ui-redesign', 'dist');
const webPort = Number(process.argv[2] || 8080);
const apiPort = Number(process.argv[3] || 8000);
const webHost = process.argv[4] || process.env.DENTALPRO_WEB_HOST || '127.0.0.1';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function proxy(req, res) {
  const upstream = http.request(
    { host: '127.0.0.1', port: apiPort, path: req.url, method: req.method, headers: { ...req.headers, host: `127.0.0.1:${apiPort}` } },
    (up) => {
      res.writeHead(up.statusCode || 502, up.headers);
      up.pipe(res);
    },
  );
  upstream.on('error', () => {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'Clinic API is not running on 127.0.0.1:' + apiPort }));
  });
  req.pipe(upstream);
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/__e2e/identity' && process.env.DENTALPRO_E2E_RUN_ID) {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify({ environment: 'synthetic-e2e', runId: process.env.DENTALPRO_E2E_RUN_ID, ledger: 'local-records' }));
      return;
    }
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/broadcasting/') || url.pathname === '/up') {
      proxy(req, res);
      return;
    }
    let file = path.join(dist, decodeURIComponent(url.pathname));
    if (!file.startsWith(dist)) file = path.join(dist, 'index.html');
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html');
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(webPort, webHost, () => {
    console.log(`DentalPro UI: http://${webHost === '0.0.0.0' ? '127.0.0.1' : webHost}:${webPort} (listening on ${webHost}, API proxy -> 127.0.0.1:${apiPort})`);
  });
