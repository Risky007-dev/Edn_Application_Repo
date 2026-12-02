const { test, expect } = require('@playwright/test');
const { attachErrorGuards } = require('./helpers');

test.describe('Homepage & Navigation', () => {
  test('Homepage loads cleanly, renders all 4 service cards, loads mascots, and fits mobile viewport', async ({ page }) => {
    const guards = attachErrorGuards(page);

    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page).toHaveTitle(/Tutor Time/i);

    // All 4 service/pathway cards render and link to their canonical pages
    const expectedHrefs = [
      '/services/traditional-tutoring',
      '/services/concierge',
      '/services/popcorn-math',
      '/services/specialist-support'
    ];

    const cards = page.locator('.pathway-card a.pathway-link');
    await expect(cards).toHaveCount(4);

    for (const href of expectedHrefs) {
      const link = page.locator(`.pathway-card a.pathway-link[href="${href}"]`);
      await expect(link).toBeVisible();
    }

    // Verify each service card link navigates to a 200 page
    for (const href of expectedHrefs) {
      const res = await page.request.get(href);
      expect(res.status(), `Expected ${href} to return 200`).toBe(200);
    }

    // Scroll each image into view and wait for load before checking naturalWidth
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
    expect(brokenImages, `Broken images on homepage: ${brokenImages.join(', ')}`).toEqual([]);

    // No horizontal scroll on mobile (or desktop)
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));
    expect(
      overflow.scrollWidth,
      `Horizontal overflow detected: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
    ).toBeLessThanOrEqual(overflow.innerWidth);

    guards.assertNoErrors();
  });

  test('Every header and footer link returns HTTP 200 and core pages render', async ({ page }) => {
    const guards = attachErrorGuards(page);

    await page.goto('/', { waitUntil: 'networkidle' });

    const navHrefs = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('header a[href^="/"], footer a[href^="/"]'));
      return Array.from(new Set(links.map((a) => a.getAttribute('href').split('#')[0]).filter(Boolean)));
    });

    expect(navHrefs.length).toBeGreaterThan(0);

    for (const href of navHrefs) {
      const res = await page.request.get(href);
      expect(res.status(), `Header/footer link ${href} failed`).toBe(200);
    }

    // Explicitly check required pages
    for (const route of ['/privacy', '/terms', '/about', '/resources', '/contact', '/faq']) {
      const res = await page.goto(route, { waitUntil: 'networkidle' });
      expect(res.status(), `Page ${route} returned non-200`).toBe(200);
      await expect(page.locator('main')).toBeVisible();
    }

    guards.assertNoErrors();
  });
});
