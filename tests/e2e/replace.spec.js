import { test, expect } from '@playwright/test';
/* An import, a reset or a restore wins over another tab that is writing at
   the same moment. The earlier application takes part if EFL_OLD_SITE is given. */
const O = `http://127.0.0.1:${process.env.E2E_PORT || 4173}`;
for (const other of ['/latent-frontiers/english/index.html', '/english-fluency-lab/index.html']) {
  test(`a deliberate replacement never brings the old progress back (other tab: ${other})`, async ({ context }) => {
    test.skip(other.includes('latent') && !process.env.EFL_OLD_SITE, 'needs EFL_OLD_SITE');
    test.setTimeout(90000);
    const a = await context.newPage(); const b = await context.newPage();
    for (const [p, u] of [[a, other], [b, '/english-fluency-lab/index.html']]) { await p.goto(O + u); await expect(p.locator('#efl-app')).toHaveAttribute('data-ready', 'true'); }
    let bad = 0; const N = 20;
    for (let i = 0; i < N; i++) {
      const id = `x-${i}`;
      const put = (p, k) => p.evaluate((x) => { window.__efl.store.update((s) => { s.lessons[x] = { status: 'in_progress', startedAt: new Date().toISOString(), activities: {} }; }); return window.__efl.store.flushed(); }, k);
      await put(b, id);
      await a.waitForFunction((k) => !!window.__efl.store.state.lessons[k], id);
      const busy = put(a, `busy-${i}`);
      await b.evaluate((k) => { const s = structuredClone(window.__efl.store.state); delete s.lessons[k]; window.__efl.store.replace(s); return window.__efl.store.flushed(); }, id);
      await busy; await a.waitForTimeout(60);
      await put(a, `after-${i}`); await b.waitForTimeout(40);
      if (await b.evaluate((k) => !!JSON.parse(localStorage.getItem('efl-progress')).lessons[k] || !!window.__efl.store.state.lessons[k], id)) { bad++; }
    }
    expect(bad, 'old progress that came back').toBe(0);
  });
}
