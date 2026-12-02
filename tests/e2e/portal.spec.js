const { test, expect } = require('@playwright/test');
const { attachErrorGuards } = require('./helpers');

const PORTAL_USERNAME = process.env.E2E_PORTAL_USERNAME || 'kashamar';
const PORTAL_PASSWORD = process.env.E2E_PORTAL_PASSWORD || 'E2ePortalTestPass2026!';

test.describe('Attendance & Invoicing Portal', () => {
  test('Rejects wrong password, logs in with valid test password, registers student, marks attendance, and verifies invoice total', async ({ page, browserName }) => {
    const guards = attachErrorGuards(page, { allowStatuses: [401] });

    // 1. Login with wrong password -> rejected
    await page.goto('/office/login', { waitUntil: 'networkidle' });
    await page.fill('#username', PORTAL_USERNAME);
    await page.fill('#password', 'WrongPassword123!');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/office\/login/);
    await expect(page.locator('body')).toContainText(/Invalid|incorrect|failed/i);

    // 2. Login with valid test password
    await page.fill('#username', PORTAL_USERNAME);
    await page.fill('#password', PORTAL_PASSWORD);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/office$/);

    // 3. Register a unique student for this browser run
    const uniqueSuffix = `${browserName}-${Date.now()}`;
    const studentName = `E2E Student ${uniqueSuffix}`;
    const sessionPrice = '45.00';

    await page.goto('/office/students', { waitUntil: 'networkidle' });
    await page.fill('#stu-name', studentName);
    await page.fill('#stu-grade', 'Grade 5');
    await page.fill('#stu-parent', 'E2E Parent');
    await page.fill('#stu-email', `parent-${uniqueSuffix}@example.com`);
    await page.fill('#stu-price', sessionPrice);
    await page.click('form[action$="/students"] button[type="submit"]');

    await expect(page.locator('body')).toContainText(studentName);

    // 4. Mark attendance (Present) on Roll Call
    await page.goto('/office/attendance', { waitUntil: 'networkidle' });
    const row = page.locator('#rollcall-batch-form tr', { hasText: studentName });
    await expect(row).toBeVisible();

    await row.locator('label:has(input[type="radio"][value="present"])').click();
    // Skip email dispatch checkbox if present (safe in mock mode either way)
    const skipEmailBox = page.locator('input[name="skipEmail"]');
    if (await skipEmailBox.count()) {
      await skipEmailBox.check({ force: true });
    }
    await page.click('#rollcall-batch-form button[type="submit"]');

    await expect(page).toHaveURL(/\/office\/attendance/);

    // 5. Verify invoice page shows the student and correct total ($45.00)
    await page.goto('/office/invoices', { waitUntil: 'networkidle' });
    const main = page.locator('main');
    await expect(main).toContainText(studentName);
    await expect(main).toContainText('$45.00');
    await expect(main).toContainText('1 billable of 1 sessions');

    guards.assertNoErrors();
  });
});
