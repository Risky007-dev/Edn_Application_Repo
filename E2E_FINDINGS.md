# Playwright E2E Findings — Tutor Time & Popcorn Math

**Branch:** `test/playwright-e2e` (branched from `main` at `ed35a37`)  
**Date:** 2026-12-02  
**Note:** Per task rules, **no application behavior was modified** to fix these findings. All items below are recorded for follow-up in `fix/a11y`.

---

## 1. Test Run Summary (Per Browser — After Part A Test Fixes)

Command: `npm run test:e2e` (108 tests total: 27 tests × 4 browser projects)

| Browser Project | Passed | Failed | Skipped | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Chromium** (Desktop Chrome) | 13 | 14 | 0 | All 13 functional/image tests + `/office/login` a11y pass; 14 public pages fail Axe `serious` checks |
| **Firefox** (Desktop Firefox) | 13 | 14 | 0 | All 13 functional/image tests (including lazy-loaded WebP photos) + `/office/login` a11y pass; 14 public pages fail Axe `serious` checks |
| **iPhone 12** (Mobile Safari / WebKit) | 13 | 14 | 0 | All 13 functional/image tests + `/office/login` a11y pass after stripping `upgrade-insecure-requests` in `tests/e2e/test-server.js`; 14 public pages fail Axe `serious` checks |
| **Pixel 5** (Mobile Chrome) | 13 | 14 | 0 | All 13 functional/image tests (including lazy-loaded WebP photos) + `/office/login` a11y pass; 14 public pages fail Axe `serious` checks |
| **Total** | **52** | **56** | **0** | **100% of functional tests pass across all 4 browsers; all 56 failures are Axe `serious` violations on the 14 public pages** |

### Part A Resolutions
- **WebKit (`iPhone 12`):** Stripping `upgrade-insecure-requests` from CSP in `tests/e2e/test-server.js` (local HTTP test server only) resolved all 27 `SSL connect error` failures; `iPhone 12` now passes all 13 functional/image tests.
- **Lazy-loaded images (`Firefox` & `Pixel 5`):** Scrolling each `<img>` into view and waiting for `load` resolved the `naturalWidth === 0` failures on `/assets/photos/photo-c877.webp` and `/assets/photos/photo-d183.webp` — the images are valid and load properly.
- **Docker & Trivy check:** `@playwright/test` and `@axe-core/playwright` are in `devDependencies` only; `Dockerfile` runs `npm ci --omit=dev` so neither package enters the production image. Local Docker build & Trivy re-run could not be executed because `docker` and `trivy` are not installed on this Windows machine.

---

## 2. Accessibility Violations (`@axe-core/playwright`)

### Serious: `color-contrast` (WCAG 2 AA 1.4.3) — Fails on all 14 public pages
- `#718096` (`--color-text-muted`) on `#f9f5ec` / `#fff8ee` / `#ffffff`: contrast `3.69`–`4.01` (needs `>= 4.5:1`).
- `#ff7c24` on `#fff8ee` (`.hero-tagline`): contrast `2.44` (needs `>= 3.0:1` large / `4.5:1` normal).
- `#e6f2f4` on `#028090` (`.brand-band-lead` on `.brand-band-section`): contrast `4.08` (needs `>= 4.5:1`).
- `#e65100` on `#fff3e0` (`.readiness-official-disclaimer-pill` on `/readiness-check`): contrast `3.45` (needs `>= 4.5:1`).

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
- **Page:** `/readiness-check` (1 node: `<div class="readiness-stars-container" aria-label="Progress star trail">`)
- **Screenshot:** `test-results/mascots-and-a11y-Mascots-A-7cb54-axe-core-on-readiness-check-chromium/test-failed-1.png`

### Moderate Violations
- **`heading-order`** on `/faq` (1 node) and `/resources` (1 node): heading levels skip a level.
- **`landmark-one-main`** (1 node) and **`region`** (4 nodes) on `/office/login`: portal login page lacks a `<main>` landmark.
