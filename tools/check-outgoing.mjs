/* Checks every commit that a push would publish. Read-only.
   Usage: node tools/check-outgoing.mjs [base]   (default: origin/main if it
   exists, otherwise the whole history). It fails on private or media files,
   credentials, personal paths or emails, private terms (EFL_PRIVATE_TERMS),
   material of other projects, or course content without its licences. */
import { execFileSync } from 'node:child_process';
import { credential, privateTerms } from './secrets.mjs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'ignore'] });
const tryGit = (...a) => { try { return git(...a); } catch { return ''; } };
const base = process.argv[2] || (tryGit('rev-parse', '--verify', 'origin/main') ? 'origin/main' : '');
const commits = git('rev-list', base ? `${base}..HEAD` : 'HEAD').split('\n').filter(Boolean);
const TOP = /^(app|assets|content|data|docs|supabase|tests|tools|\.github)\/|^(index|about|privacy|licences|404)\.html$|^(README|CONTRIBUTING|CODE_OF_CONDUCT|SECURITY|CHANGELOG|ROADMAP)\.md$|^(LICENSE|LICENSE-CONTENT\.txt|CITATION\.cff|package(-lock)?\.json|\.gitignore|\.gitattributes)$/;
const PRIVATE = /(^|\/)(pilots?|_local|_research|_drafts)(\/|$)|youtube-pilot|\.(mp3|mp4|m4a|wav|ogg|webm|vtt|srt|bundle|zip|pdf|docx)$|(^|\/)\.env/i;
const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
const PERSONAL = /\/home\/[a-z][\w-]+\/|\/mnt\/c\/Users\/|[A-Z]:\\Users\\|[\w.+-]+@(gmail|hotmail|outlook|yahoo|icloud)\.\w+/;
const terms = privateTerms();
const errors = new Set(); const seen = new Set(); let blobs = 0;
for (const c of commits) {
  const id = c.slice(0, 7);
  const meta = git('show', '-s', '--format=%ae %ce%n%B', c);
  if (!/^\S+@users\.noreply\.github\.com (\S+@users\.noreply\.github\.com|noreply@github\.com)$/m.test(meta.split('\n')[0])) { errors.add(`${id}: the author's address is not the noreply one`); }
  if (PERSONAL.test(meta.split('\n').slice(1).join('\n'))) { errors.add(`${id}: personal data in the message`); }
  const tree = git('ls-tree', '-r', c).split('\n').filter(Boolean).map((l) => /^\d+ \w+ (\w+)\t(.*)$/.exec(l).slice(1));
  const names = new Set(tree.map(([, p]) => p));
  if (!names.has('LICENSE') || !names.has('LICENSE-CONTENT.txt')) { errors.add(`${id}: without its licences`); }
  for (const [h, p] of tree) {
    if (seen.has(h + p)) { continue; }
    seen.add(h + p);
    if (!TOP.test(p)) { errors.add(`${id}: unexpected file ${p}`); }
    if (PRIVATE.test(p)) { errors.add(`${id}: private or media file ${p}`); }
    if (IMAGE.test(p)) { if (!/^(assets|docs\/images)\//.test(p)) { errors.add(`${id}: unexpected image ${p}`); } continue; }
    const s = git('cat-file', 'blob', h); blobs += 1;
    if (credential(s)) { errors.add(`${id}: possible credential in ${p}`); }
    if (PERSONAL.test(s)) { errors.add(`${id}: personal path or address in ${p}: ${PERSONAL.exec(s)[0]}`); }
    terms.forEach((t, i) => { if (s.includes(t)) { errors.add(`${id}: private term no. ${i + 1} in ${p}`); } });
  }
}
if (!commits.length) { console.log('nothing to publish'); process.exit(0); }
if (!terms.length) { console.log('note: no list of private terms (EFL_PRIVATE_TERMS)'); }
if (errors.size) { console.error(`✗ ${errors.size} problem(s):\n${[...errors].map((e) => `  - ${e}`).join('\n')}`); process.exit(1); }
console.log(`✓ ${commits.length} commit(s), ${blobs} files read: nothing private, ${terms.length} private terms absent`);
