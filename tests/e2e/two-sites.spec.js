/* The earlier address (/latent-frontiers/english/, the real old application)
   and this website on ONE origin, as on GitHub Pages: same storage.
   Needs a build of Latent Frontiers: EFL_OLD_SITE=<folder>. Skipped without it. */
import { test, expect } from '@playwright/test';
import { FAKE_TTS, openLab, readData, solveExercises } from './helpers.js';

test.skip(!process.env.EFL_OLD_SITE, 'needs EFL_OLD_SITE, a build of the earlier website');
const ORIGIN = `http://127.0.0.1:${process.env.E2E_PORT || 4173}`;
const OLD = `${ORIGIN}/latent-frontiers/english/index.html`;
const openOld = async (page, q = '') => { await page.goto(OLD + q); await expect(page.locator('#efl-app')).toHaveAttribute('data-ready', 'true'); };
const stored = (page, key = 'efl-progress') => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), key);
const attempt = (page, lesson, id, n = 1) => page.evaluate(([L, a, k]) => {
  const base = location.pathname.includes('latent') ? '/latent-frontiers/english/' : '/english-fluency-lab/';
  return import(`${base}app/core/store.js`).then(async (m) => { for (let i = 0; i < k; i++) { window.__efl.store.update((s) => { m.recordActivity(s, L, a, { score: 1, max: 1, source: 'auto', skill: null }); }); } await window.__efl.store.flushed(); });
}, [lesson, id, n]);

test.beforeEach(async ({ context }) => { await context.addInitScript(FAKE_TTS); });

test('work done at the earlier address is here, and the way back works too', async ({ page }) => {
  await openOld(page, '?view=lesson&id=w01-l1');
  const L = readData('lessons/w01-l1.json');
  await solveExercises(page, page.locator('.efl-stage'), L.steps[0].exercises);
  const before = await stored(page);
  expect(before.lessons['w01-l1'].activities.s1.attempts).toBe(1);
  await openLab(page, '?view=lesson&id=w01-l1');
  await expect(page.locator('[data-step="s1"]')).toHaveClass(/is-done/);
  const copy = await stored(page, 'efl-premigration');
  expect(JSON.parse(copy.entries['efl-progress'])).toEqual(before);
  const now = await stored(page);
  expect(now.lessons['w01-l1'].activities.s1).toEqual(before.lessons['w01-l1'].activities.s1);
  await attempt(page, 'w02-l1', 's1');
  await openOld(page, '?view=lesson&id=w02-l1');
  await expect(page.locator('[data-step="s1"]')).toHaveClass(/is-done/);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('corrupt')))).toEqual([]);
});

test('both open at once: nothing lost, nothing counted twice', async ({ context }) => {
  const a = await context.newPage(); const b = await context.newPage();
  await openOld(a); await openLab(b);
  await Promise.all([attempt(a, 'w01-l1', 's1', 6), attempt(b, 'w01-l1', 's1', 5), attempt(b, 'w03-l1', 's2', 3), attempt(a, 'w04-l1', 's1', 2)]);
  await expect.poll(async () => { const s = await stored(a); return [s.lessons['w01-l1']?.activities.s1.attempts, s.lessons['w03-l1']?.activities.s2.attempts, s.lessons['w04-l1']?.activities.s1.attempts]; }).toEqual([11, 3, 2]);
  await a.reload(); await b.reload(); await a.waitForTimeout(500);
  const s = await stored(b); const h = s.lessons['w01-l1'].activities.s1.history.map((x) => x.id);
  expect(s.lessons['w01-l1'].activities.s1.attempts).toBe(11);
  expect(new Set(h).size).toBe(h.length);
});

test('profiles made on both sides survive, with their own progress', async ({ context }) => {
  const a = await context.newPage(); const b = await context.newPage();
  await openOld(a); await openLab(b);
  await b.evaluate(async () => { const p = window.__efl.ctx.profiles.create('Nueva'); localStorage.setItem(`efl-progress:${p.id}`, localStorage.getItem('efl-progress') || JSON.stringify(window.__efl.store.state)); });
  /* the old tab still has its old list and overwrites it */
  await a.evaluate(() => { window.__efl.ctx.profiles.create('Antigua'); });
  await openLab(b, '?view=account');
  const names = await b.evaluate(() => window.__efl.ctx.profiles.list().map((p) => p.name));
  expect(names).toHaveLength(3);
  expect(names).toContain('Antigua');
  expect(names.some((n) => /^Recuperado|^Nueva/.test(n))).toBe(true);
});

test('recordings kept at the earlier address are here', async ({ page }) => {
  await openOld(page);
  await page.evaluate(async () => { const m = await import('/latent-frontiers/english/app/audio/recording-db.js'); await m.saveRecording('w01-l1/s5/0', new Blob(['voice'], { type: 'audio/webm' })); });
  await openLab(page);
  const r = await page.evaluate(async () => { const m = await import('/english-fluency-lab/app/audio/recording-db.js'); const x = await m.getRecording('w01-l1/s5/0'); return [await m.countRecordings(), await x.blob.text()]; });
  expect(r).toEqual([1, 'voice']);
});

test('download the copy, restore it, and the old tab adopts it', async ({ context }) => {
  const a = await context.newPage(); await openOld(a); await attempt(a, 'w01-l1', 's1', 2);
  const b = await context.newPage(); await openLab(b); await attempt(b, 'w05-l1', 's1');
  await openLab(b, '?view=settings');
  const [file] = await Promise.all([b.waitForEvent('download'), b.locator('[data-testid="copy-download"]').click()]);
  const { readFileSync } = await import('node:fs');
  const out = JSON.parse(readFileSync(await file.path(), 'utf8'));
  expect(out.state.lessons['w01-l1'].activities.s1.attempts).toBe(2);
  b.on('dialog', (d) => d.accept());
  await b.locator('[data-testid="copy-restore"]').click();
  await expect(b.locator('[data-testid="copy-msg"]')).toContainText('Copia restaurada');
  await a.waitForTimeout(600); await attempt(a, 'w01-l1', 's1');
  const s = await stored(b);
  expect(s.lessons['w05-l1']).toBeUndefined();
  expect(s.lessons['w01-l1'].activities.s1.attempts).toBe(3);
  expect(await b.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('efl-progress-backup:default:')).length)).toBe(1);
});
