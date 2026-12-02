const { test, expect } = require('@playwright/test');
const { attachErrorGuards } = require('./helpers');

async function completeQuizTrack(page, subjectName) {
  await page.goto('/readiness-check', { waitUntil: 'networkidle' });

  const startBtn = page.locator(`[data-start-subject="${subjectName}"]`);
  await expect(startBtn).toBeVisible();
  await startBtn.click();

  // Complete all 10 questions in the track
  for (let i = 0; i < 10; i++) {
    const firstOptionLabel = page.locator('#readiness-options-form #label-0');
    await expect(firstOptionLabel).toBeVisible();
    await firstOptionLabel.click();

    const checkBtn = page.locator('#btn-submit-answer');
    await expect(checkBtn).toBeEnabled();
    await checkBtn.click();

    const nextBtn = page.locator('#btn-next-question');
    await expect(nextBtn).toBeVisible();
    await nextBtn.click();
  }

  // Verify result summary and recommendations render
  const card = page.locator('#readiness-card');
  await expect(card).toContainText(subjectName);
  await expect(card).toContainText('/10');
  await expect(card).toContainText(/Suggested Next Steps|Recommended/i);
}

test.describe('Readiness Check (Math & Language Arts)', () => {
  test('Completes Mathematics 10-question quiz and shows result summary + recommendations', async ({ page }) => {
    const guards = attachErrorGuards(page);
    await completeQuizTrack(page, 'Mathematics');
    guards.assertNoErrors();
  });

  test('Completes Language Arts 10-question quiz and shows result summary + recommendations', async ({ page }) => {
    const guards = attachErrorGuards(page);
    await completeQuizTrack(page, 'Language Arts');
    guards.assertNoErrors();
  });
});
