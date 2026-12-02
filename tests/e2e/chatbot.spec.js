const { test, expect } = require('@playwright/test');
const { attachErrorGuards } = require('./helpers');

test.describe('Chatbot Widget', () => {
  test('Opens widget, sends a message, receives mocked reply, and fits mobile viewport', async ({ page }) => {
    const guards = attachErrorGuards(page);

    await page.goto('/', { waitUntil: 'networkidle' });

    const toggleBtn = page.locator('#chatbot-toggle-btn');
    const panel = page.locator('#chatbot-panel');

    await expect(toggleBtn).toBeVisible();
    await expect(panel).toBeHidden();

    await toggleBtn.click();
    await expect(panel).toBeVisible();

    const input = page.locator('#chatbot-input');
    const sendBtn = page.locator('#chatbot-send-btn');

    await input.fill('What is Popcorn Math?');
    await sendBtn.click();

    // Mocked reply from test-server.js should appear in #chatbot-messages
    const messages = page.locator('#chatbot-messages');
    await expect(messages).toContainText('Hello from mocked Tutor Time Helper!', { timeout: 10000 });
    await expect(messages).toContainText('Popcorn Math');

    // Verify widget panel does not overflow viewport horizontally (especially on mobile)
    const box = await panel.boundingBox();
    const viewport = page.viewportSize();
    expect(box, 'Chatbot panel bounding box should exist').not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    guards.assertNoErrors();
  });
});
