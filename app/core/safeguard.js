/* =========================================================================
   safeguard.js — protects progress made before the course had its own site.

   Until Beta 1.0 the course lived at /latent-frontiers/english/. This site
   has the same origin (laverde97.github.io), so the browser gives both the
   same storage: progress, profiles and recordings are already here and
   nothing is imported. Before the application touches them, one raw copy is
   kept, once, and is never overwritten.

   While the old address still runs the old application, the format of the
   progress must stay at version 3: the old code sets aside any later
   version and starts from zero.
   ========================================================================= */

import { STORAGE_KEY, importState, exportState } from './store.js';
import { PROFILES_KEY, profileStorageKey } from './profiles.js';

export const COPY_KEY = 'efl-premigration';
const PROGRESS = new RegExp(`^${STORAGE_KEY}(:p-[0-9a-f]+)?$`);

export function storageKeys(storage) {
  if (typeof storage.key !== 'function') { return []; }
  return Array.from({ length: storage.length }, (_, i) => storage.key(i));
}

/* → 'made' | 'exists' | 'nothing' | 'failed' (no space, or storage closed) */
export function keepFirstCopy(storage, now = new Date()) {
  try {
    if (storage.getItem(COPY_KEY)) { return 'exists'; }
    const entries = {};
    for (const k of storageKeys(storage)) { if (k === PROFILES_KEY || PROGRESS.test(k)) { entries[k] = storage.getItem(k); } }
    const found = Object.keys(entries).some((k) => PROGRESS.test(k));
    storage.setItem(COPY_KEY, JSON.stringify({ app: 'english-fluency-lab', kind: 'first-copy', savedAt: now.toISOString(), entries }));
    return found ? 'made' : 'nothing';
  } catch (e) { return 'failed'; }
}

/* the copy of one profile, checked: { savedAt, state } or null */
export function firstCopyOf(storage, profileId) {
  try {
    const c = JSON.parse(storage.getItem(COPY_KEY) || 'null');
    const raw = c && c.entries && c.entries[profileStorageKey(profileId)];
    const res = raw ? importState(raw) : null;
    return res && res.ok ? { savedAt: c.savedAt, state: res.state } : null;
  } catch (e) { return null; }
}

/* a normal export file: «Import» accepts it */
export function exportFirstCopy(storage, profileId) {
  const c = firstCopyOf(storage, profileId);
  return c ? exportState(c.state, new Date(c.savedAt)) : null;
}

/* Puts the first copy back. What the learner has now is saved before, under
   its own key; if it can't be saved, nothing changes. */
export function restoreFirstCopy(storage, store, profileId, now = new Date()) {
  const c = firstCopyOf(storage, profileId);
  if (!c) { return { ok: false, reason: 'none' }; }
  const backupKey = `efl-progress-backup:${profileId}:${now.toISOString().replace(/[:.]/g, '-')}`;
  try { storage.setItem(backupKey, exportState(store.state, now)); } catch (e) { return { ok: false, reason: 'no-space' }; }
  store.replace(c.state);
  return { ok: true, backupKey };
}
