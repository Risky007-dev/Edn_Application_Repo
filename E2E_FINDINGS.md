# Playwright E2E Findings — Tutor Time & Popcorn Math

**Branch:** `test/playwright-e2e` (branched from `main` at `ed35a37`)  
**Date:** 2026-12-02  
**Note:** Per task rules, **no application behavior was modified** to fix these findings. All items below are recorded for follow-up.

---

## 1. Test Run Summary (Per Browser)

Command: `npm run test:e2e` (108 tests total: 27 tests × 4 browser projects)

| Browser Project | Passed | Failed | Skipped | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Chromium** (Desktop Chrome) | 12 (13 after `portal.spec.js` fix) | 15 (14 Axe + 1 portal selector fixed) | 0 | All 13 functional/image tests pass; all 14 public pages fail Axe `serious` checks |
| **Firefox** (Desktop Firefox) | 11 (12 after `portal.spec.js` fix) | 16 (14 Axe + 1 lazy image + 1 portal selector fixed) | 0 | Lazy-loaded homepage WebP photos failed decode check on `/` |
| **Pixel 5** (Mobile Chrome) | 11 (12 after `portal.spec.js` fix) | 16 (14 Axe + 1 lazy image + 1 portal selector fixed) | 0 | Lazy-loaded homepage WebP photo failed decode check on `/` |
| **iPhone 12** (Mobile Safari / WebKit) | 0 | 27 | 0 | **Blocked by Helmet `upgrade-insecure-requests` on `http://127.0.0.1:5050`** (see Bug #3) |

**Docker & Trivy check:** `@playwright/test` and `@axe-core/playwright` are in `devDependencies` only; `Dockerfile` runs `npm ci --omit=dev` so neither package enters the production image. Local Docker build & Trivy re-run could not be executed because `docker` and `trivy` are not installed on this Windows machine.

---

## 2. Functional & Browser Bugs Found

### Bug #1: Lazy-loaded homepage WebP images report `naturalWidth === 0` after scroll on Firefox & Pixel 5
- **Pages:** `/`
- **Browsers:** Firefox, Pixel 5 (Mobile Chrome)
- **Steps to Reproduce:**
  1. Navigate to `/` (`waitUntil: 'networkidle'`).
  2. Scroll all `<img>` elements into view (`img.scrollIntoView()`).
  3. Wait for `networkidle` and inspect `img.complete && img.naturalWidth === 0`.
- **Observed:**
  - Firefox: `/assets/photos/photo-d183.webp` and `/assets/photos/photo-c877.webp` reported `naturalWidth === 0`.
  - Pixel 5: `/assets/photos/photo-c877.webp` reported `naturalWidth === 0`.
- **Expected:** All visible `<img>` elements load and decode (`naturalWidth > 0`) once scrolled into view.

### Bug #2: Off-screen radio inputs in `/office/attendance` and `/readiness-check` require clicking `<label>`
- **Pages:** `/office/attendance`, `/readiness-check`
- **Browsers:** Chromium, Firefox, Pixel 5
- **Steps to Reproduce:**
  1. On `/office/attendance`, attempt to interact directly with `input[type="radio"][value="present"]` (styled off-screen outside the viewport).
  2. On `/readiness-check` (Language Arts), attempt `.check({ force: true })` on `#opt-0`.
- **Observed:** Playwright reports `Element is outside of the viewport` / `Clicking the checkbox did not change its state`; users/assistive tools must target the wrapping `<label>`.

### Bug #3: WebKit (`iPhone 12`) fails all 27 tests on local HTTP (`http://127.0.0.1:5050`) due to CSP `upgrade-insecure-requests`
- **Pages:** All pages (`/`, `/services/*`, `/readiness-check`, `/book`, `/contact`, `/office/login`, etc.)
- **Browsers:** `iphone-12` (WebKit on Windows)
- **Steps to Reproduce:**
  1. Start local server on `http://127.0.0.1:5050` with default `helmet()` CSP (`upgrade-insecure-requests`).
  2. Open any page in Playwright WebKit (`iphone-12` project).
- **Observed:** WebKit upgrades subresource requests (`css`, `js`, `img`, `fetch`) to `https://127.0.0.1:5050/...`, which fails TLS handshake with `Console error: Failed to load resource: SSL connect error`.
- **Impact:** Local HTTP WebKit E2E testing cannot pass unless `upgrade-insecure-requests` is disabled in non-HTTPS local/test mode (or local E2E runs behind HTTPS).

---

## 3. Accessibility Violations (`@axe-core/playwright`)

### Serious: `color-contrast` (WCAG 2 AA 1.4.3) — Fails on all 14 public pages
Elements do not meet minimum 4.5:1 contrast ratio (including `.copyright` in footer: `#718096` on `#f9f5ec` = `3.69:1`, plus 4–7 additional nodes per page).

| Page | Violations (`[impact] id (nodes)`) | Screenshot Path (Chromium) |
| :--- | :--- | :--- |
| `/` | `[serious] color-contrast` (8 nodes) | `test-results/mascots-and-a11y-Mascots-A-ef05f-sibility-audit-axe-core-on--chromium/test-failed-1.png` |
| `/services/traditional-tutoring` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-b39cf-rvices-traditional-tutoring-chromium/test-failed-1.png` |
| `/services/concierge` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-bfef6--core-on-services-concierge-chromium/test-failed-1.png` |
| `/services/popcorn-math` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-1d0b5-re-on-services-popcorn-math-chromium/test-failed-1.png` |
| `/services/specialist-support` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-3d4bc-services-specialist-support-chromium/test-failed-1.png` |
| `/popcorn-math/play` | `[serious] color-contrast` (6 nodes) | `test-results/mascots-and-a11y-Mascots-A-f9181-e-core-on-popcorn-math-play-chromium/test-failed-1.png` |
| `/readiness-check` | `[serious] color-contrast` (8 nodes), `[serious] aria-prohibited-attr` (1 node) | `test-results/mascots-and-a11y-Mascots-A-7cb54-axe-core-on-readiness-check-chromium/test-failed-1.png` |
| `/book` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-2648b-lity-audit-axe-core-on-book-chromium/test-failed-1.png` |
| `/contact` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-e2ee5-y-audit-axe-core-on-contact-chromium/test-failed-1.png` |
| `/faq` | `[serious] color-contrast` (5 nodes), `[moderate] heading-order` (1 node) | `test-results/mascots-and-a11y-Mascots-A-4d100-ility-audit-axe-core-on-faq-chromium/test-failed-1.png` |
| `/about` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-7dd65-ity-audit-axe-core-on-about-chromium/test-failed-1.png` |
| `/resources` | `[serious] color-contrast` (5 nodes), `[moderate] heading-order` (1 node) | `test-results/mascots-and-a11y-Mascots-A-76c33-audit-axe-core-on-resources-chromium/test-failed-1.png` |
| `/privacy` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-201f7-y-audit-axe-core-on-privacy-chromium/test-failed-1.png` |
| `/terms` | `[serious] color-contrast` (5 nodes) | `test-results/mascots-and-a11y-Mascots-A-3a9b3-ity-audit-axe-core-on-terms-chromium/test-failed-1.png` |

### Serious: `aria-prohibited-attr` on `/readiness-check`
- **Page:** `/readiness-check` (1 node)
- **Impact:** `serious`
- **Screenshot:** `test-results/mascots-and-a11y-Mascots-A-7cb54-axe-core-on-readiness-check-chromium/test-failed-1.png`

### Moderate Violations (Logged, non-blocking in current gate)
- **`heading-order`** on `/faq` (1 node) and `/resources` (1 node): heading levels skip a level.
- **`landmark-one-main`** (1 node) and **`region`** (4 nodes) on `/office/login`: portal login page lacks a `<main>` landmark and has content outside landmarks.
