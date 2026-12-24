/* What must never be published: shared by check-site and check-outgoing. */
import { existsSync, readFileSync } from 'node:fs';

const SECRET = /sb_secret_[A-Za-z0-9]{8,}|SUPABASE_SERVICE_ROLE_KEY\s*[=:]\s*['"]?\w{8,}|-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|sk-ant-[A-Za-z0-9-]{20,}|AKIA[0-9A-Z]{16}/;
/* a JWT is a secret unless its payload names the public role */
const JWT = /eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g;
export function credential(s) {
  if (SECRET.test(s)) { return true; }
  return [...s.matchAll(JWT)].some((m) => { try { return JSON.parse(Buffer.from(m[1], 'base64url').toString()).role !== 'anon'; } catch { return true; } });
}

/* private terms live in a file outside the repository, one per line */
export function privateTerms() {
  const f = process.env.EFL_PRIVATE_TERMS;
  return f && existsSync(f) ? readFileSync(f, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean) : [];
}
