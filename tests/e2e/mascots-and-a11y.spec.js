const { test, expect } = require('@playwright/test');
const { attachErrorGuards, runAxeAudit } = require('./helpers');

const PAGES_TO_AUDIT = [
  '/',
  '/services/traditional-tutoring',
  '/services/concierge',
  '/services/popcorn-math',
  '/services/specialist-support',
  '/popcorn-math/play',
  '/readiness-check',
  '/book',
  '/contact',
  '/faq',
  '/about',
  '/resources',
  '/privacy',
  '/terms',
  '/office/login'
];

test.describe('Mascots, Assets & Accessibility (Axe)', () => {
  test('All visible images & mascots load cleanly across key pages', async ({ page }) => {
    const guards = attachErrorGuards(page);

    for (const route of ['/', '/services/popcorn-math', '/popcorn-math/play', '/readiness-check']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        for (const img of imgs) {
          img.scrollIntoView({ behavior: 'instant', block: 'center' });
          if (!img.complete) {
            await new Promise((resolve) => {
              const timer = setTimeout(resolve, 4000);
              img.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
              img.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
            });
          }
        }
      });
      const brokenImages = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('img'))
          .filter((img) => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
          .map((img) => img.getAttribute('src'));
      });
      expect(brokenImages, `Broken images on ${route}: ${brokenImages.join(', ')}`).toEqual([]);
    }

    guards.assertNoErrors();
  });

  for (const route of PAGES_TO_AUDIT) {
    test(`Accessibility audit (axe-core) on ${route}`, async ({ page }) => {
      const guards = attachErrorGuards(page);
      await page.goto(route, { waitUntil: 'networkidle' });
      await runAxeAudit(page, route);
      guards.assertNoErrors();
    });
  }
});
