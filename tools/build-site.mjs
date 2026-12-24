/* Builds the static website into _site/: copies the pages, the application
   and the content, and writes the sitemap. There is nothing to compile.
   Usage: node tools/build-site.mjs [output folder]
   EFL_BASE changes the public path (default /english-fluency-lab/). */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || join(root, '_site'));
const BASE = process.env.EFL_BASE || '/english-fluency-lab/';
const SITE = 'https://laverde97.github.io/english-fluency-lab/';
export const PAGES = ['index.html', 'about.html', 'privacy.html', 'licences.html', '404.html'];
const COPY = ['app', 'assets', 'data', 'LICENSE', 'LICENSE-CONTENT.txt'];

if (out === root || root.startsWith(`${out}/`)) { throw new Error('the output folder would overwrite the project'); }
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await Promise.all(COPY.map((p) => cp(join(root, p), join(out, p), { recursive: true })));
for (const p of PAGES) {
  /* only 404.html is served from any depth, so it alone needs an absolute base */
  await writeFile(join(out, p), (await readFile(join(root, p), 'utf8')).replace('<base href="/english-fluency-lab/">', `<base href="${BASE}">`));
}
const urls = PAGES.filter((p) => p !== '404.html').map((p) => `  <url><loc>${SITE}${p === 'index.html' ? '' : p}</loc></url>`);
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
await writeFile(join(out, '.nojekyll'), '');
console.log(`✓ site built in ${out} (base ${BASE})`);
