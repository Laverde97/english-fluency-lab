/* Relative links of every Markdown document point to a file that exists. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d).filter((f) => !/^(node_modules|_|\.git$)/.test(f)).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []; });
const bad = []; let n = 0;
for (const f of walk(root)) {
  for (const [, u] of readFileSync(f, 'utf8').matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g).map((m) => [0, m[1] || m[2]])) {
    if (/^(https?:|#|mailto:|\{\{)/.test(u)) { continue; }
    n += 1;
    if (!existsSync(join(dirname(f), decodeURI(u.split('#')[0])))) { bad.push(`${relative(root, f)} → ${u}`); }
  }
}
if (bad.length) { console.error(`✗ broken links:\n  ${bad.join('\n  ')}`); process.exit(1); }
console.log(`✓ ${n} relative links in the documents work`);
