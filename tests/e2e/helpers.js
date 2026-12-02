const { expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

/**
 * Attaches listeners to fail on uncaught JS errors, console.error, and HTTP >= 500 responses.
 * Returns an object with `assertNoErrors()` to call at the end of a test.
 */
function attachErrorGuards(page, { allowStatuses = [] } = {}) {
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  const serverErrors = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.message || String(err));
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      // Ignore intentional 4xx form/login validation responses logged by browser
      if (!allowStatuses.some((code) => text.includes(String(code)))) {
        consoleErrors.push(text);
      }
    }
  });

  page.on('requestfailed', (req) => {
    const failure = req.failure();
    // Ignore aborted requests caused by immediate navigation
    if (failure && failure.errorText === 'net::ERR_ABORTED') return;
    failedRequests.push(`${req.method()} ${req.url()} -> ${failure ? failure.errorText : 'failed'}`);
  });

  page.on('response', (res) => {
    if (res.status() >= 500 && !allowStatuses.includes(res.status())) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    assertNoErrors() {
      expect(pageErrors, `Uncaught page errors: ${pageErrors.join('; ')}`).toEqual([]);
      expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
      expect(failedRequests, `Failed requests: ${failedRequests.join('; ')}`).toEqual([]);
      expect(serverErrors, `Server 5xx responses: ${serverErrors.join('; ')}`).toEqual([]);
    }
  };
}

/**
 * Runs @axe-core/playwright on the current page.
 * Logs all violations and fails if any serious or critical violations exist.
 */
async function runAxeAudit(page, routeLabel) {
  const results = await new AxeBuilder({ page }).analyze();
  const violations = results.violations || [];
  if (violations.length > 0) {
    const summary = violations.map((v) => `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`).join(' | ');
    console.log(`[AXE ${routeLabel}] ${violations.length} violation(s): ${summary}`);
  }
  const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    blocking,
    `Serious/critical accessibility violations on ${routeLabel}: ${blocking.map((v) => `${v.impact}:${v.id}`).join(', ')}`
  ).toEqual([]);
  return violations;
}

module.exports = {
  attachErrorGuards,
  runAxeAudit
};
