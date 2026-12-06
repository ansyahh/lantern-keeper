// serve.ts: a tiny static server for playing the game on your own machine.
// Node 22, standard library only. Serves game/ at http://localhost:8080
// so the page opens exactly as a static host would serve it: no network,
// no build step. Usage: node serve.ts

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'game');

const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
]);

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  const clean = path === '/' ? '/index.html' : path;
  if (clean.includes('..')) {
    res.writeHead(400);
    res.end('bad path');
    return;
  }
  try {
    const body = await readFile(join(root, clean));
    res.writeHead(200, { 'content-type': types.get(extname(clean)) ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});

server.listen(8080, () => {
  console.log('Lantern Keeper at http://localhost:8080');
});
