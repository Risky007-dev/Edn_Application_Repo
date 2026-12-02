/**
 * Base HTML Layout Template
 * Provides semantic HTML5 skeleton, accessible navigation, hamburger menu,
 * strict CSP compliance (no inline scripts/events), and Chatbot placeholder.
 */

const config = require('../config');
const { renderChatWidget } = require('../chatbot/widget');
const { isChatbotKeyAvailableSync } = require('../chatbot/chatController');

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderLayout({ title, description, bodyHtml, currentPath = '/', extraScripts = [], pageType = 'service', siteKind = 'other', photoCredit = '' }) {
  const whatsappNum = (process.env.WHATSAPP_PHONE_NUMBER || '').trim();
  const whatsappLink = whatsappNum ? `https://wa.me/${whatsappNum.replace(/[^0-9]/g, '')}` : '';

  const fullTitle = `${escapeHtml(title)} | Tutor Time with Teacher Cassie`;
  const metaDesc = escapeHtml(description || 'Tutor Time with Teacher Cassie - Personalised Tutoring, Concierge Academic Coaching, and Popcorn Math.');
  const siteOrigin = (process.env.SITE_URL || process.env.PUBLIC_SITE_URL || 'https://popcornmaths.com').replace(/\/+$/, '');
  const canonicalUrl = `${escapeHtml(siteOrigin)}${escapeHtml(currentPath)}`;
  const showPreviewBanner = config.features?.localPreviewBanner && process.env.NODE_ENV !== 'production';
  const showChatbot = config.features?.chatbot?.enabled ?? true;
  const chatbotAvailable = Boolean(isChatbotKeyAvailableSync() || process.env.ENABLE_MOCK_CHATBOT_FRONTEND === 'true');

  return `<!DOCTYPE html>
<html lang="en" data-type="${escapeHtml(pageType)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="page-type" content="${escapeHtml(pageType)}">
  <meta name="site-kind" content="${escapeHtml(siteKind)}">
  <title>${fullTitle}</title>
  <meta name="description" content="${metaDesc}">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${metaDesc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="${escapeHtml(siteOrigin)}/assets/logos/tutor-time-logo.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${fullTitle}">
  <meta name="twitter:description" content="${metaDesc}">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32x32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon-180x180.png">
  <link rel="stylesheet" href="/css/tokens.css">
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  ${showPreviewBanner ? `
  <aside class="local-preview-banner" role="status" aria-label="Local Preview Environment">
    <div class="local-preview-content">
      <span class="preview-badge">LOCAL PREVIEW</span>
      <span class="preview-text">Local preview environment &mdash; flat-file storage active; live cloud services and emails disabled.</span>
    </div>
  </aside>` : ''}
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <header class="site-header">
    <div class="header-container">
      <a href="/" class="brand-link" aria-label="Tutor Time with Teacher Cassie Home">
        <img src="/assets/logos/tutor-time-logo.png" alt="Tutor Time Logo" class="brand-logo" width="48" height="48">
        <span class="brand-title">Tutor Time</span>
      </a>

      <nav class="site-nav" id="site-nav" aria-label="Main Navigation">
        <ul class="nav-list">
          <li class="nav-item"><a href="/" class="nav-link ${currentPath === '/' ? 'active' : ''}">Home</a></li>
          <li class="nav-item"><a href="/about" class="nav-link ${currentPath === '/about' ? 'active' : ''}">About</a></li>
          
          <li class="nav-item dropdown">
            <button type="button" class="nav-link dropdown-toggle" aria-expanded="false" aria-haspopup="true">
              Our Services <span class="arrow" aria-hidden="true">▾</span>
            </button>
            <ul class="dropdown-menu">
              <li><a href="/services/traditional-tutoring" class="dropdown-link">Personalised Tutoring</a></li>
              <li><a href="/services/concierge" class="dropdown-link">Concierge Academic Coaching</a></li>
              <li><a href="/services/specialist-support" class="dropdown-link">Individualised Learning Support</a></li>
              <li><a href="/readiness-check" class="dropdown-link">CPEA Readiness Check</a></li>
            </ul>
          </li>

          <li class="nav-item dropdown">
            <button type="button" class="nav-link dropdown-toggle" aria-expanded="false" aria-haspopup="true">
              Popcorn Math <span class="arrow" aria-hidden="true">▾</span>
            </button>
            <ul class="dropdown-menu">
              <li><a href="/services/popcorn-math" class="dropdown-link">About Popcorn Math</a></li>
              <li><a href="/popcorn-math/parents" class="dropdown-link">For Parents</a></li>
              <li><a href="/popcorn-math/schools" class="dropdown-link">For Schools</a></li>
              <li><a href="/popcorn-math/presenters" class="dropdown-link">Become a Presenter</a></li>
              <li><a href="/popcorn-math/locations" class="dropdown-link">School Locations</a></li>
              <li><a href="/popcorn-math/play" class="dropdown-link">Play &amp; Learn</a></li>
              <li><a href="/popcorn-math/faq" class="dropdown-link">Popcorn Math FAQ</a></li>
            </ul>
          </li>

          <li class="nav-item"><a href="/resources" class="nav-link ${currentPath === '/resources' ? 'active' : ''}">Resources</a></li>
          <li class="nav-item"><a href="/faq" class="nav-link ${currentPath === '/faq' ? 'active' : ''}">FAQ</a></li>
          <li class="nav-item"><a href="/contact" class="nav-link ${currentPath === '/contact' ? 'active' : ''}">Contact</a></li>
          <li class="nav-item nav-cta"><a href="/book" class="btn btn-primary nav-book-btn">Book Now</a></li>
        </ul>
      </nav>

      <div class="header-actions">
        <button type="button" class="theme-toggle-btn" id="theme-toggle-btn" role="switch" aria-checked="false" aria-label="Toggle dark mode" title="Toggle between Light Mode and Dark Mode">
          <span class="theme-switch-track" aria-hidden="true">
            <span class="theme-switch-thumb">
              <span class="theme-icon light-icon">☀️</span>
              <span class="theme-icon dark-icon">🌙</span>
            </span>
          </span>
          <span class="theme-mode-text sr-only">Theme</span>
        </button>

        <button type="button" class="hamburger-btn" id="hamburger-btn" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="site-nav">
          <span class="bar"></span>
          <span class="bar"></span>
          <span class="bar"></span>
        </button>
      </div>
    </div>
  </header>

  <main id="main-content" class="main-content">
    ${bodyHtml}
  </main>

  ${showChatbot ? `${renderChatWidget({ available: chatbotAvailable })}\n  <script src="/js/chatbot.js"></script>` : '<!-- TODO: AI Chatbot disabled via FEATURES_CHATBOT_ENABLED=false -->'}

  <footer class="site-footer">
    <div class="footer-wave" aria-hidden="true">
      <svg viewBox="0 0 1440 64" preserveAspectRatio="none">
        <path d="M0,44 C280,8 520,62 840,30 C1120,4 1300,44 1440,24 L1440,64 L0,64 Z" fill="var(--color-brand-tt-primary)" opacity="0.14"/>
        <path d="M0,52 C320,22 640,64 980,34 C1220,14 1360,42 1440,34 L1440,64 L0,64 Z" fill="var(--color-footer-bg)"/>
      </svg>
    </div>
    <div class="footer-container">
      <div class="footer-column">
        <div class="footer-brand">
          <img src="/assets/logos/tutor-time-logo.png" alt="Tutor Time Logo" class="footer-logo" width="40" height="40">
          <h3>Tutor Time</h3>
        </div>
        <p class="footer-tagline">Where Learning Pops, Confidence Grows &amp; Students Succeed!</p>
        <p class="footer-legal-notice" data-todo="legal">Operating on Anguilla &bull; Personalised Tutoring &amp; Hands-On Primary Maths.</p>
      </div>

      <div class="footer-column">
        <h4>Programmes</h4>
        <ul class="footer-links">
          <li><a href="/services/traditional-tutoring">Personalised Tutoring</a></li>
          <li><a href="/services/concierge">Concierge Academic Coaching</a></li>
          <li><a href="/services/popcorn-math">Popcorn Math</a></li>
          <li><a href="/services/specialist-support">Individualised Learning Support</a></li>
          <li><a href="/find-your-programme">Find Your Programme</a></li>
          <li><a href="/readiness-check">CPEA Readiness Check</a></li>
          <li><a href="/resources">Resources</a></li>
        </ul>
      </div>

      <div class="footer-column">
        <h4>Join Our Team</h4>
        <ul class="footer-links">
          <li><a href="/popcorn-math/presenters">Become a Popcorn Math Presenter</a></li>
          <li><a href="/popcorn-math/schools">School Partnerships</a></li>
          <li><a href="/popcorn-math/play">Play &amp; Learn</a></li>
          <li><a href="/contact?subject=tutor-application">Become a Tutor</a></li>
        </ul>
      </div>

      <div class="footer-column">
        <h4>Connect</h4>
        <ul class="footer-links">
          <li><a href="/contact">Contact Us</a></li>
          <li><a href="/book">Book a Consultation</a></li>
          <li><a href="/faq">FAQ</a></li>
          ${whatsappLink ? `<li><a href="${escapeHtml(whatsappLink)}" class="whatsapp-link" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px;"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>WhatsApp Teacher Cassie</a></li>` : ''}
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-bottom-container">
        <p class="copyright">&copy; ${new Date().getFullYear()} Tutor Time with Teacher Cassie. All rights reserved.</p>
        ${photoCredit ? `<p class="footer-photo-credit">${escapeHtml(photoCredit)}</p>` : ''}
        <div class="footer-meta-links">
          <a href="/privacy">Privacy Policy</a>
          <span class="sep" aria-hidden="true">&bull;</span>
          <a href="/terms">Terms of Service</a>
        </div>
      </div>
    </div>
  </footer>

  <script src="/js/main.js"></script>
  <script src="/js/forms.js"></script>
  ${extraScripts.map(s => `<script src="${escapeHtml(s)}"></script>`).join('\n  ')}
</body>
</html>`;
}

module.exports = {
  escapeHtml,
  renderLayout
};
