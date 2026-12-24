import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { FAKE_TTS, trackErrors, openLab, setSiteLang, progress } from './helpers.js';

const PAGES = ['index.html', 'about.html', 'privacy.html', 'licences.html'];
const BASE = `http://127.0.0.1:${process.env.E2E_PORT || 4173}/english-fluency-lab/`;

test('the website stands alone: header, footer, pages and both languages', async ({ page }) => {
  const errors = trackErrors(page);
  const outside = [];
  page.on('request', (r) => { if (/\/latent-frontiers\//.test(r.url()) || !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) { outside.push(r.url()); } });
  for (const [url, es, en] of [['index.html', 'Curso', 'Course'], ['about.html', 'Sobre el proyecto', 'About the project'], ['privacy.html', 'Privacidad', 'Privacy'], ['licences.html', 'Licencias y atribuciones', 'Licences and attributions']]) {
    await page.goto(url);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByText(es, { exact: true }).locator('visible=true').first()).toBeVisible();
    await page.locator('[data-testid="lang"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByText(en, { exact: true }).locator('visible=true').first()).toBeVisible();
    await expect(page.locator('[data-lang="es"]').locator('visible=true')).toHaveCount(0);
    await page.locator('[data-testid="lang"]').click();
  }
  await expect(page.locator('.site-footer')).toContainText('Juan Sebastián Laverde Chunza');
  await expect(page.locator('.site-footer a[href="https://laverde97.github.io/latent-frontiers/"]')).toBeVisible();
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test('internal links of every page work; an unknown address offers the way back', async ({ page, request }) => {
  const seen = new Set();
  for (const p of PAGES) {
    await page.goto(p);
    for (const href of await page.locator('a[href]').evaluateAll((l) => l.map((a) => a.href))) { if (href.startsWith(BASE)) { seen.add(href.split('#')[0]); } }
  }
  for (const u of seen) { expect((await request.get(u)).status(), u).toBe(200); }
  const res = await page.goto('no/such/page.html');
  expect(res.status()).toBe(404);
  await page.getByRole('link', { name: 'Ir al curso' }).click();
  await expect(page.locator('#efl-app')).toHaveAttribute('data-ready', 'true');
});

test('the language of the author\'s site is taken once and then each site keeps its own', async ({ page }) => {
  await page.goto('about.html');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('lf-site-lang', 'en'); });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('[data-testid="lang"]').click();
  expect(await page.evaluate(() => [localStorage.getItem('efl-lang'), localStorage.getItem('lf-site-lang')])).toEqual(['es', 'en']);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('lab UI follows the site ES/EN toggle; Spanish support is separate', async ({ page }) => {
  await page.addInitScript(FAKE_TTS);
  const errors = trackErrors(page);
  await openLab(page);
  await expect(page.locator('.efl-nav a[data-view="dashboard"]')).toHaveText('Panel');
  await page.locator('[data-testid="lang"]').click();
  await expect(page.locator('.efl-nav a[data-view="dashboard"]')).toHaveText('Dashboard');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.locator('.efl-nav a[data-view="dashboard"]')).toHaveText('Dashboard');
  /* Spanish support toggle */
  await openLab(page, '?view=lesson&id=w01-l1');
  await expect(page.locator('.efl-es').first()).toBeVisible();
  await page.locator('[data-testid="es-toggle"]').click();
  await expect(page.locator('.efl-es')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('progress export, validated import, corrupt data and reset', async ({ page }) => {
  await page.addInitScript(FAKE_TTS);
  const errors = trackErrors(page);
  await openLab(page, '?view=lesson&id=w01-l1');
  await page.locator('fieldset[data-ex="v3"] input').fill('meet');
  await page.locator('fieldset[data-ex="v3"] button.efl-check').click();
  await openLab(page, '?view=settings');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-testid="export"]').click()]);
  const path = await download.path();
  const exported = JSON.parse((await import('node:fs')).readFileSync(path, 'utf8'));
  expect(exported.app).toBe('english-fluency-lab');
  expect(exported.state.version).toBe(3);                                  /* v3: attempt history and counters */

  /* invalid file is rejected without touching progress */
  const bad = join(dirname(path), 'bad.json');
  writeFileSync(bad, JSON.stringify({ app: 'english-fluency-lab', state: { version: 2, evidence: [{ skill: 'x', source: 'auto', score: 9 }] } }));
  await page.locator('[data-testid="import-file"]').setInputFiles(bad);
  await expect(page.locator('.efl-settings .efl-bad')).toContainText(/no válido|Invalid file/);

  /* reset, then import the export back */
  page.on('dialog', (d) => d.accept());
  await page.locator('[data-testid="reset"]').click();
  let st = await (await progress(page));
  expect(Object.keys(st.lessons)).toEqual([]);
  await page.locator('[data-testid="import-file"]').setInputFiles(path);
  await expect(page.locator('.efl-settings .efl-ok')).toHaveText(/Progreso importado|Progress imported/);
  st = await (await progress(page));
  expect(st.lessons['w01-l1']).toBeTruthy();

  /* corrupt storage → notice, fresh state, backup kept */
  await page.evaluate(() => localStorage.setItem('efl-progress', '{"version":2,'));
  await openLab(page);
  await expect(page.getByRole('alert').first()).toContainText(/dañados|damaged/);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  expect(keys.some((k) => k.startsWith('efl-progress-corrupt-'))).toBe(true);
  expect(errors).toEqual([]);
});

test('diagnostic shows a range with uncertainty and never claims B2/C1', async ({ page }) => {
  await page.addInitScript(FAKE_TTS);
  const errors = trackErrors(page);
  await openLab(page, '?view=assess');
  await page.locator('[data-testid="diag-start"]').click();
  /* answer everything with the first visible option / a wrong word */
  const boxes = page.locator('.efl-diag fieldset.efl-ex');
  await expect(boxes.first()).toBeVisible();
  const n = await boxes.count();
  expect(n).toBe(20);
  for (let i = 0; i < n; i++) {
    const b = boxes.nth(i);
    for (let k = 0; k < 2; k++) {
      if (await b.evaluate((el) => el.classList.contains('is-correct') || el.classList.contains('is-wrong'))) { break; }
      if (await b.locator('input.efl-input').count()) { await b.locator('input.efl-input').fill('zzz'); await b.locator('button.efl-check').click(); } else { await b.locator('button.efl-opt:not([disabled])').first().click(); }
    }
  }
  await page.locator('[data-testid="diag-finish"]').click();
  const res = page.locator('[data-testid="diag-result"]');
  await expect(res).toContainText(/Rango probable|Probable range/);
  await expect(res).toContainText(/Confianza baja|Low confidence/);
  await expect(res).not.toContainText(/B2|C1/);
  expect(errors).toEqual([]);
});

test('every view renders without console errors', async ({ page }) => {
  await page.addInitScript(FAKE_TTS);
  const errors = trackErrors(page);
  for (const v of ['', '?view=path', '?view=speaking', '?view=listening', '?view=vocab', '?view=readwrite', '?view=assess', '?view=progress', '?view=settings', '?view=cinema', '?view=mistakes']) {
    await openLab(page, v);
    await expect(page.locator('.efl-main h2').first()).toBeVisible();
  }
  /* keyboard: the app nav is reachable and activates with Enter */
  await openLab(page);
  await page.locator('.efl-nav a[data-view="path"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/view=path/);
  await expect(page.locator('.efl-main h2')).toBeFocused();
  expect(errors).toEqual([]);
});

for (const [name, url] of [['dashboard', 'index.html'], ['lesson', 'index.html?view=lesson&id=w01-l1'], ['speaking', 'index.html?view=speaking'], ['settings', 'index.html?view=settings'], ['about', 'about.html'], ['privacy', 'privacy.html'], ['licences', 'licences.html']]) {
  test(`accessibility (axe, WCAG 2.2 AA): ${name}`, async ({ page }) => {
    await page.addInitScript(FAKE_TTS);
    await page.goto(url);
    if (url.startsWith('index')) { await expect(page.locator('#efl-app')).toHaveAttribute('data-ready', 'true'); }
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    expect(serious.map((v) => `${v.id}: ${v.nodes.length} — ${v.nodes[0].target}`)).toEqual([]);
  });
}

test('@mobile no horizontal scrolling on phone width', async ({ page }) => {
  await page.addInitScript(FAKE_TTS);
  for (const url of ['about.html', 'privacy.html', 'licences.html', 'index.html', 'index.html?view=lesson&id=w01-l1', 'index.html?view=speaking', 'index.html?view=path', 'index.html?view=progress']) {
    await page.goto(url);
    if (url.startsWith('index')) { await expect(page.locator('#efl-app')).toHaveAttribute('data-ready', 'true'); }
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, url).toBeLessThanOrEqual(0);
  }
  await page.goto('index.html?view=lesson&id=w01-l1');
  await expect(page.locator('#efl-app')).toHaveAttribute('data-ready', 'true');
  await page.screenshot({ path: 'tests/results/mobile-lesson.png', fullPage: false });
  await page.goto('index.html');
  await expect(page.locator('#efl-app')).toHaveAttribute('data-ready', 'true');
  await page.screenshot({ path: 'tests/results/mobile-dashboard.png', fullPage: false });
});

test('desktop screenshots for the PR', async ({ page }) => {
  await page.addInitScript(FAKE_TTS);
  await setSiteLang(page, 'es');
  await openLab(page);
  await page.screenshot({ path: 'tests/results/dashboard.png', fullPage: true });
  await openLab(page, '?view=lesson&id=w01-l1');
  await page.screenshot({ path: 'tests/results/lesson.png' });
  await openLab(page, '?view=path');
  await page.screenshot({ path: 'tests/results/path.png' });
});

test('the beta notice is on every screen, in both languages, with a way to report a mistake', async ({ page }) => {
  for (const q of ['', '?view=lesson&id=w01-l1', '?view=assess', '?view=progress', '?view=vocab']) {
    await openLab(page, q);
    await expect(page.locator('[data-testid="beta-notice"]')).toContainText('Beta 1.0');
    await expect(page.locator('[data-testid="beta-notice"] a')).toHaveAttribute('href', /github\.com\/Laverde97\/english-fluency-lab\/issues\/new/);
  }
});
