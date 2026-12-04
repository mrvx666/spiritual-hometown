#!/usr/bin/env node
/**
 * Zero-dependency local static preview server for built editions (dist/hd or dist/code16bit).
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function parseArgs(argv) {
  const opts = { target: 'hd', port: 8765, host: '127.0.0.1' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--target=')) opts.target = a.slice(9);
    else if (a === '--target' && argv[i + 1]) opts.target = argv[++i];
    else if (a.startsWith('--port=')) opts.port = Number(a.slice(7)) || opts.port;
    else if (a === '--port' && argv[i + 1]) opts.port = Number(argv[++i]) || opts.port;
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const serveRoot = path.join(ROOT_DIR, 'dist', opts.target);

if (!fs.existsSync(path.join(serveRoot, 'index.html'))) {
  console.error(`[dev] Missing build output at ${serveRoot}.`);
  console.error(`[dev] Run "npm run build:${opts.target === 'code16bit' ? 'pixel' : 'hd'}" first.`);
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(serveRoot, rel);

  if (!fullPath.startsWith(serveRoot)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.listen(opts.port, opts.host, () => {
  console.log(`[dev] Serving dist/${opts.target} at http://${opts.host}:${opts.port}/`);
});
