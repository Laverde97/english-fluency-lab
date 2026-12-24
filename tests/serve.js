#!/usr/bin/env node
/* Small static server for development and tests. It serves the website under
   /english-fluency-lab/, the same path as GitHub Pages.
     node tests/serve.js                 the working tree (no build needed)
     EFL_SITE=_site node tests/serve.js  the built website
     EFL_OLD_SITE=<folder>               also serves a build of Latent Frontiers
                                         under /latent-frontiers/, to test both
                                         versions of the course on one origin
     EFL_LOCAL_CONFIG=1                  uses _local/config.js (git-ignored) */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = process.env.EFL_SITE ? resolve(project, process.env.EFL_SITE) : null;
const old = process.env.EFL_OLD_SITE ? resolve(process.env.EFL_OLD_SITE) : null;
const PREFIX = process.env.EFL_BASE || '/english-fluency-lab/';
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const LOCAL_CONFIG = process.env.EFL_LOCAL_CONFIG === '1' ? join(project, '_local', 'config.js') : null;
/* the working tree also holds tests, sources and tools: only these are the website */
const PUBLIC = /^(index|about|privacy|licences|404)\.html$|^(app|assets|data)\/|^LICENSE(-CONTENT\.txt)?$|^tools\/yt-timing\.html$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.mp4': 'video/mp4' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const send = (code, body = '', headers = {}) => { res.writeHead(code, headers); res.end(body); };
  const mounts = [[PREFIX, site || project, !site], ...(old ? [['/latent-frontiers/', old, false]] : [])];
  const mount = mounts.find(([p]) => url.pathname.startsWith(p) || `${url.pathname}/` === p);
  if (!mount) { send(404, 'not found'); return; }
  const [prefix, root, tree] = mount;
  if (!url.pathname.startsWith(prefix)) { send(301, '', { Location: prefix }); return; }
  let p = normalize(decodeURIComponent(url.pathname.slice(prefix.length))).replace(/^\.$/, '');
  if (p.startsWith('..')) { send(403); return; }
  try {
    /* the author's timing tool is served locally, never published */
    let file = p === 'tools/yt-timing.html' ? join(project, p) : join(root, p);
    if (LOCAL_CONFIG && prefix === PREFIX && p === 'app/config.js') { file = LOCAL_CONFIG; }
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) { send(301, '', { Location: `${url.pathname}/${url.search}` }); return; }
      p = join(p, 'index.html'); file = join(file, 'index.html');
    }
    if (tree && !PUBLIC.test(p)) { throw new Error('not part of the website'); }
    send(200, await readFile(file), { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  } catch {
    const page = await readFile(join(root, '404.html')).catch(() => 'not found');
    send(404, page, { 'Content-Type': TYPES['.html'] });
  }
}).listen(PORT, HOST, () => console.log(`serving ${site || project} at http://${HOST}:${PORT}${PREFIX}${old ? ` and ${old} at /latent-frontiers/` : ''}`));
