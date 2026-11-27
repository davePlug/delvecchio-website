#!/usr/bin/env node
// PREVIEW on this computer:  npm run dev   ->  http://localhost:4321
// Builds the site, serves dist/, and rebuilds when content/ or src/ change.
// No dependencies. Not used in production.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4321;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

let building = false;
let again = false;

// Each rebuild runs in a fresh process so edits to the templates are picked up.
function rebuild() {
  if (building) { again = true; return; }
  building = true;
  const child = spawn(process.execPath, [join(ROOT, 'scripts/build.mjs')], { cwd: ROOT, stdio: 'inherit' });
  child.on('exit', () => {
    building = false;
    if (again) { again = false; rebuild(); }
  });
}

let timer;
for (const dir of ['content', 'src', 'data']) {
  try {
    watch(join(ROOT, dir), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(rebuild, 150);
    });
  } catch { /* folder not there yet */ }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  let path = normalize(decodeURIComponent(url.pathname));
  if (path.endsWith(sep) || path === '/') path = join(path, 'index.html');
  const file = join(DIST, path);
  if (!file.startsWith(DIST + sep)) {
    response.writeHead(403).end();
    return;
  }
  try {
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(data);
  } catch {
    const notFound = await readFile(join(DIST, '404.html')).catch(() => 'Pagina non trovata');
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(notFound);
  }
});

rebuild();
server.listen(PORT, () => console.log(`Anteprima: http://localhost:${PORT}  (Ctrl+C per fermare)`));
