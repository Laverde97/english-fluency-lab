import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STATE_VERSION, STORAGE_KEY, Store, createInitialState, recordActivity, importState } from '../../app/core/store.js';
import { ProfileRegistry, PROFILES_KEY } from '../../app/core/profiles.js';
import { COPY_KEY, keepFirstCopy, firstCopyOf, exportFirstCopy, restoreFirstCopy } from '../../app/core/safeguard.js';

/* like localStorage: ordered keys and an optional limit of characters */
function browserStorage(limit = Infinity) {
  const m = new Map();
  return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), removeItem: (k) => { m.delete(k); },
    setItem: (k, v) => { let n = k.length + String(v).length; for (const [a, b] of m) { if (a !== k) { n += a.length + b.length; } } if (n > limit) { throw new DOMException('full', 'QuotaExceededError'); } m.set(k, String(v)); } };
}
const done = (id) => { const s = createInitialState(); recordActivity(s, 'w01-l1', id, { score: 1, max: 1, source: 'auto', skill: null }); return s; };

test('the format of the progress stays at version 3 while the earlier address runs the old application', () => {
  assert.equal(STATE_VERSION, 3);
  assert.equal(STORAGE_KEY, 'efl-progress');
  assert.equal(PROFILES_KEY, 'efl-profiles');
});

test('first copy: every profile, raw, once; it never changes', () => {
  const s = browserStorage();
  const raw = JSON.stringify(done('s1'));
  s.setItem('efl-progress', raw); s.setItem('efl-progress:p-0123456789ab', raw); s.setItem('efl-profiles', '{"x":1}');
  s.setItem('efl-progress-corrupt-1', 'no'); s.setItem('efl-progress-backup:default:1', 'no'); s.setItem('other-project', 'no');
  assert.equal(keepFirstCopy(s), 'made');
  const kept = s.getItem(COPY_KEY);
  assert.deepEqual(Object.keys(JSON.parse(kept).entries).sort(), ['efl-profiles', 'efl-progress', 'efl-progress:p-0123456789ab']);
  assert.equal(JSON.parse(kept).entries['efl-progress'], raw);
  s.setItem('efl-progress', JSON.stringify(done('s2')));
  assert.equal(keepFirstCopy(s), 'exists');
  assert.equal(s.getItem(COPY_KEY), kept);
  assert.equal(s.getItem('efl-progress') === raw, false, 'the copy does not touch the progress');
});

test('a new learner has nothing to copy, and later progress is never mistaken for a copy', () => {
  const s = browserStorage();
  assert.equal(keepFirstCopy(s), 'nothing');
  s.setItem('efl-progress', JSON.stringify(done('s1')));
  assert.equal(keepFirstCopy(s), 'exists');
  assert.equal(firstCopyOf(s, 'default'), null);
});

test('no space: the copy fails, the progress stays', () => {
  const raw = JSON.stringify(done('s1'));
  const s = browserStorage(raw.length + 60);
  s.setItem('efl-progress', raw);
  assert.equal(keepFirstCopy(s), 'failed');
  assert.equal(s.getItem('efl-progress'), raw);
});

test('restore: saves what there is now, brings the copy back, and the export is importable', () => {
  const s = browserStorage();
  s.setItem('efl-progress', JSON.stringify(done('s1')));
  keepFirstCopy(s);
  const store = new Store(s);
  store.update((x) => { recordActivity(x, 'w01-l2', 's9', { score: 1, max: 1, source: 'auto', skill: null }); });
  const r = restoreFirstCopy(s, store, 'default');
  assert.equal(r.ok, true);
  assert.ok(importState(s.getItem(r.backupKey)).state.lessons['w01-l2'], 'later work is in the backup');
  assert.equal(new Store(s).state.lessons['w01-l2'], undefined);
  assert.ok(new Store(s).state.lessons['w01-l1']);
  assert.ok(importState(exportFirstCopy(s, 'default')).ok);
  assert.deepEqual(restoreFirstCopy(s, store, 'p-0123456789ab'), { ok: false, reason: 'none' });
});

test('restore without space changes nothing', () => {
  const s = browserStorage();
  s.setItem('efl-progress', JSON.stringify(done('s1')));
  keepFirstCopy(s);
  const store = new Store(s);
  store.update((x) => { recordActivity(x, 'w01-l2', 's9', { score: 1, max: 1, source: 'auto', skill: null }); });
  const set = s.setItem; s.setItem = (k, v) => { if (k.startsWith('efl-progress-backup')) { throw new Error('full'); } set(k, v); };
  assert.equal(restoreFirstCopy(s, store, 'default').reason, 'no-space');
  assert.ok(new Store(s).state.lessons['w01-l2']);
});

test('two tabs that create profiles keep both; each tab keeps its own active profile', () => {
  const s = browserStorage();
  const a = new ProfileRegistry(s); const b = new ProfileRegistry(s);
  const ana = a.create('Ana'); a.setActive(ana.id);
  const leo = b.create('Leo');
  assert.deepEqual(new ProfileRegistry(s).list().map((p) => p.name).sort(), ['Ana', 'Leo', 'Principal']);
  assert.equal(b.activeId(), 'default', 'a tab never changes profile while it is open');
  assert.equal(new ProfileRegistry(s).activeId(), ana.id);
  b.rename(leo.id, 'Leonor');
  assert.equal(new ProfileRegistry(s).get(ana.id).name, 'Ana');
});

test('a profile that an old tab dropped from the list is recovered with its progress', () => {
  const s = browserStorage();
  const a = new ProfileRegistry(s); const ana = a.create('Ana');
  s.setItem(`efl-progress:${ana.id}`, JSON.stringify(done('s1')));
  s.setItem('efl-profiles', JSON.stringify({ active: 'default', list: [{ id: 'default', name: 'Principal' }] }));
  const r = new ProfileRegistry(s);
  assert.match(r.get(ana.id).name, /^Recuperado/);
  assert.equal(new ProfileRegistry(s).list().length, 2);
  r.remove(ana.id);
  assert.equal(new ProfileRegistry(s).list().length, 1, 'a deleted profile does not come back');
});
