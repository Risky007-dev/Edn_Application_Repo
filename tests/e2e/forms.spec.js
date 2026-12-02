const { test, expect } = require('@playwright/test');
const { attachErrorGuards } = require('./helpers');

async function submitAndExpectSuccess(page, formId) {
  const statusEl = page.locator(`#${formId}-status`);
  await page.locator(`#${formId} button[type="submit"]`).click();
  await expect(statusEl).toHaveClass(/success/, { timeout: 10000 });
}

async function submitAndExpectError(page, formId) {
  const statusEl = page.locator(`#${formId}-status`);
  await page.locator(`#${formId} button[type="submit"]`).click();
  await expect(statusEl).toHaveClass(/error/, { timeout: 10000 });
  await expect(statusEl).not.toBeEmpty();
}

test.describe('Public Forms (Valid & Invalid Submissions)', () => {
  test('Contact form (/contact): valid submission and invalid edge cases (empty, bad email, very long text)', async ({ page }) => {
    const guards = attachErrorGuards(page, { allowStatuses: [400] });

    await page.goto('/contact', { waitUntil: 'networkidle' });

    // 1. Empty fields -> clear error
    await submitAndExpectError(page, 'contact-form');

    // 2. Bad email -> clear error
    await page.fill('#contact-form input[name="fullName"]', 'Test Parent');
    await page.fill('#contact-form input[name="email"]', 'not-an-email');
    await page.fill('#contact-form input[name="subject"]', 'E2E Test Subject');
    await page.fill('#contact-form textarea[name="message"]', 'Hello Tutor Time');
    await page.check('#contact-form input[name="consent"]');
    await submitAndExpectError(page, 'contact-form');

    // 3. Very long text -> clear error
    await page.fill('#contact-form input[name="email"]', 'parent@example.com');
    await page.evaluate(() => {
      const ta = document.querySelector('#contact-form textarea[name="message"]');
      ta.removeAttribute('maxlength');
      ta.value = 'A'.repeat(2500);
    });
    await submitAndExpectError(page, 'contact-form');

    // 4. Valid submission -> success
    await page.fill('#contact-form textarea[name="message"]', 'Looking for Grade 5 math tutoring.');
    await submitAndExpectSuccess(page, 'contact-form');

    guards.assertNoErrors();
  });

  test('Book consultation form (/book): valid and invalid submissions', async ({ page }) => {
    const guards = attachErrorGuards(page, { allowStatuses: [400] });

    await page.goto('/book', { waitUntil: 'networkidle' });
    await submitAndExpectError(page, 'book-consultation-form');

    await page.fill('#book-consultation-form input[name="parentName"]', 'Jane Doe');
    await page.fill('#book-consultation-form input[name="email"]', 'jane@example.com');
    await page.fill('#book-consultation-form input[name="phone"]', '+1 264 555 0101');
    await page.selectOption('#book-consultation-form select[name="serviceInterest"]', { index: 1 });
    await page.selectOption('#book-consultation-form select[name="studentYearGroup"]', { index: 1 });
    await page.check('#book-consultation-form input[name="consent"]');

    await submitAndExpectSuccess(page, 'book-consultation-form');
    guards.assertNoErrors();
  });

  test('Concierge application form (/services/concierge): valid and invalid submissions', async ({ page }) => {
    const guards = attachErrorGuards(page, { allowStatuses: [400] });

    await page.goto('/services/concierge', { waitUntil: 'networkidle' });
    await submitAndExpectError(page, 'concierge-application-form');

    await page.fill('#concierge-application-form input[name="parentName"]', 'Alex Morgan');
    await page.fill('#concierge-application-form input[name="email"]', 'alex@example.com');
    await page.fill('#concierge-application-form input[name="phone"]', '+1 264 555 0102');
    await page.selectOption('#concierge-application-form select[name="studentYearGroup"]', { index: 1 });
    await page.fill('#concierge-application-form textarea[name="academicGoals"]', 'Improve organization and CPEA math readiness.');
    await page.check('#concierge-application-form input[name="consent"]');

    await submitAndExpectSuccess(page, 'concierge-application-form');
    guards.assertNoErrors();
  });

  test('Learning needs form (/services/specialist-support): valid and invalid submissions', async ({ page }) => {
    const guards = attachErrorGuards(page, { allowStatuses: [400] });

    await page.goto('/services/specialist-support', { waitUntil: 'networkidle' });
    await submitAndExpectError(page, 'learning-needs-form');

    await page.fill('#learning-needs-form input[name="parentName"]', 'Sam Taylor');
    await page.fill('#learning-needs-form input[name="email"]', 'sam@example.com');
    await page.fill('#learning-needs-form input[name="phone"]', '+1 264 555 0103');
    await page.selectOption('#learning-needs-form select[name="studentYearGroup"]', { index: 1 });
    await page.fill('#learning-needs-form textarea[name="learningStrengths"]', 'Visual learner, strong curiosity.');
    await page.fill('#learning-needs-form textarea[name="areasForSupport"]', 'Reading fluency and focus.');
    await page.check('#learning-needs-form input[name="consent"]');

    await submitAndExpectSuccess(page, 'learning-needs-form');
    guards.assertNoErrors();
  });

  test('Popcorn Math parent, school, and presenter forms: valid and invalid submissions', async ({ page }) => {
    const guards = attachErrorGuards(page, { allowStatuses: [400] });

    // Parent interest
    await page.goto('/popcorn-math/parents', { waitUntil: 'networkidle' });
    await submitAndExpectError(page, 'popcorn-parent-form');
    await page.fill('#popcorn-parent-form input[name="parentName"]', 'Chris Lee');
    await page.fill('#popcorn-parent-form input[name="email"]', 'chris@example.com');
    await page.fill('#popcorn-parent-form input[name="phone"]', '+1 264 555 0104');
    await page.selectOption('#popcorn-parent-form select[name="childGrade"]', { index: 1 });
    await page.check('#popcorn-parent-form input[name="consent"]');
    await submitAndExpectSuccess(page, 'popcorn-parent-form');

    // School enquiry
    await page.goto('/popcorn-math/schools', { waitUntil: 'networkidle' });
    await submitAndExpectError(page, 'school-enquiry-form');
    await page.fill('#school-enquiry-form input[name="schoolName"]', 'Valley Primary School');
    await page.fill('#school-enquiry-form input[name="contactPerson"]', 'Principal Smith');
    await page.fill('#school-enquiry-form input[name="roleTitle"]', 'Principal');
    await page.fill('#school-enquiry-form input[name="locationDistrict"]', 'The Valley');
    await page.fill('#school-enquiry-form input[name="email"]', 'principal@school.edu.ai');
    await page.fill('#school-enquiry-form input[name="phone"]', '+1 264 555 0105');
    await page.selectOption('#school-enquiry-form select[name="studentAgeGroup"]', { index: 1 });
    await page.selectOption('#school-enquiry-form select[name="programmeType"]', { index: 1 });
    await page.check('#school-enquiry-form input[name="consent"]');
    await submitAndExpectSuccess(page, 'school-enquiry-form');

    // Presenter application
    await page.goto('/popcorn-math/presenters', { waitUntil: 'networkidle' });
    await submitAndExpectError(page, 'presenter-application-form');
    await page.fill('#presenter-application-form input[name="fullName"]', 'Dana Brooks');
    await page.fill('#presenter-application-form input[name="email"]', 'dana@example.com');
    await page.fill('#presenter-application-form input[name="phone"]', '+1 264 555 0106');
    await page.fill('#presenter-application-form input[name="location"]', 'Anguilla');
    await page.fill('#presenter-application-form textarea[name="educationalBackground"]', 'BSc Mathematics Education');
    await page.fill('#presenter-application-form textarea[name="experienceWithChildren"]', '3 years primary tutoring');
    await page.fill('#presenter-application-form input[name="availability"]', 'After school 3-5pm');
    await page.fill('#presenter-application-form textarea[name="whyPopcornMath"]', 'Passionate about making math fun');
    await page.check('#presenter-application-form input[name="ageConfirmation"]');
    await page.check('#presenter-application-form input[name="consent"]');
    await submitAndExpectSuccess(page, 'presenter-application-form');

    guards.assertNoErrors();
  });
});
