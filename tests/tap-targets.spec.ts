import { expect, test, type Page } from '@playwright/test';

import { skipIntro } from './helpers';

/** Controls that must offer at least a 44x44 CSS px hit area (visible box plus any invisible bleed). */
const CONTROLS = [
  '.theme-toggle',
  '#contact .copy-email button',
  '.site-nav .nav-link',
  '.sidebar-links a',
  '.nav-strip .nav-link',
  '.hero-actions .btn',
  '.contact-links a',
];

/** Measures how far the element itself answers hit tests around its centre (so ::before bleed counts). */
async function hitArea(page: Page, selector: string) {
  const all = page.locator(selector);
  const count = await all.count();
  const out: { text: string; w: number; h: number }[] = [];
  for (let i = 0; i < count; i++) {
    const handle = all.nth(i);
    const box = await handle.boundingBox();
    if (!box || box.width === 0 || box.height === 0) continue;
    // Centre it so the sticky strip and the floating email button never cover it.
    // Sections use content-visibility, so layout settles after the first jump: scroll twice.
    for (let pass = 0; pass < 2; pass++) {
      await handle.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(120);
    }
    const size = await handle.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hits = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
        const t = document.elementFromPoint(x, y);
        return !!t && (t === el || el.contains(t));
      };
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const reach = (dx: number, dy: number, max: number) => {
        let n = 0;
        while (n < max && hits(cx + dx * (n + 1), cy + dy * (n + 1))) n++;
        return n;
      };
      return {
        text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24),
        w: reach(-1, 0, 60) + reach(1, 0, 60) + 1,
        h: reach(0, -1, 30) + reach(0, 1, 30) + 1,
      };
    });
    out.push(size);
  }
  return out;
}

for (const theme of ['light', 'dark'] as const) {
  test(`interactive controls have a 44px hit area (${theme})`, async ({ page }) => {
    await skipIntro(page);
    await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const failures: string[] = [];
    let checked = 0;
    for (const selector of CONTROLS) {
      for (const size of await hitArea(page, selector)) {
        checked++;
        if (size.w < 44 || size.h < 44) {
          failures.push(`${selector} "${size.text}" is ${size.w}x${size.h}`);
        }
      }
    }
    expect(checked).toBeGreaterThan(5);
    expect(failures).toEqual([]);
  });
}
