/* Checks the built website: only public files, every internal link and asset
   exists, nothing marked as a draft, no private term, no credential, and no
   dependency on the author's other website except plain links.
   Usage: node tests/check-site.mjs [path of _site]
   EFL_PRIVATE_TERMS=<file outside the repository> adds terms, one per line. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { credential, privateTerms } from '../tools/secrets.mjs';

const site = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..', '_site');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
if (!existsSync(join(site, 'index.html'))) { console.error(`✗ no website in ${site}: run npm run build`); process.exit(1); }
const errors = [];
const files = walk(site); const rel = (p) => relative(site, p).replaceAll('\\', '/');
const PUBLIC = /^((index|about|privacy|licences|404)\.html|sitemap\.xml|\.nojekyll|LICENSE(-CONTENT\.txt)?|(app|assets|data)\/.+)$/;
const TEXT = new Set(['.html', '.js', '.json', '.css', '.xml', '.txt', '.svg', '']);
const terms = privateTerms();
let read = 0; let links = 0;
for (const f of files) {
  const r = rel(f);
  if (!PUBLIC.test(r)) { errors.push(`not part of the website: ${r}`); }
  if (!TEXT.has(extname(f))) { continue; }
  const s = readFileSync(f, 'utf8'); read += 1;
  if (credential(s)) { errors.push(`possible credential in ${r}`); }
  terms.forEach((t, i) => { if (s.includes(t)) { errors.push(`private term no. ${i + 1} in ${r}`); } });
  if (r.startsWith('data/') && r.endsWith('.json')) {
    const j = JSON.parse(s);
    if (j.status === 'draft' || j.review?.status === 'draft') { errors.push(`marked as draft: ${r}`); }
  }
  const refs = r.endsWith('.html') ? [...s.matchAll(/(?:href|src)="([^"]+)"/g)] : r.endsWith('.js') && !r.includes('/vendor/') ? [...s.matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)] : [];
  for (const [, u] of refs) {
    if (/^(https:|#|\?|data:)/.test(u) || u === '/english-fluency-lab/') { continue; }
    links += 1;
    const target = join(r === '404.html' || r.endsWith('.html') ? site : dirname(f), u.split(/[?#]/)[0] || (r === 'index.html' ? 'index.html' : r));
    if (!existsSync(target)) { errors.push(`${r} points to ${u}, which doesn't exist`); }
  }
  if (/\.(html|js|css)$/.test(r) && /(?:src|import|url)\s*[=(]\s*["'(]?https:\/\/laverde97\.github\.io\/latent-frontiers/.test(s)) { errors.push(`${r} loads something from the author's other website`); }
}
if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n${[...new Set(errors)].map((e) => `  - ${e}`).join('\n')}`); process.exit(1); }
console.log(`✓ website clean: ${files.length} files (${read} read), ${links} internal references, ${terms.length} private terms absent, no credentials`);
