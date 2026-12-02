/**
 * Front-End AI Chatbot Widget Generator
 * Generates semantic, accessible, keyboard-friendly widget markup.
 */

const { renderGuideMascot } = require('../components/mascotGuide');
const config = require('../config');

function renderChatWidget({ available = true } = {}) {
  const guideIcon = renderGuideMascot({
    expression: 'chat',
    width: 64,
    height: 64,
    className: 'chatbot-breakout-img chatbot-launcher-cassie',
    decorative: true
  });
  const guideHeaderAvatar = renderGuideMascot({
    expression: 'chat',
    width: 78,
    height: 78,
    className: 'chatbot-breakout-img chatbot-header-cassie',
    decorative: true
  });
  const msgAvatarSrc = (config.mascots && config.mascots.guide && (config.mascots.guide.expressions?.chat || config.mascots.guide.expressions?.neutral || config.mascots.guide.imagePath)) || '';
  const msgAvatarHtml = msgAvatarSrc
    ? `<img src="${msgAvatarSrc}" alt="" aria-hidden="true" class="chatbot-msg-avatar" width="28" height="28" loading="lazy" decoding="async">`
    : '';
  const avatarAttr = msgAvatarSrc ? ` data-avatar-src="${msgAvatarSrc}"` : '';
  const unavailableAttr = available ? '' : ' data-chatbot-unavailable="true"';
  const greetingHtml = available
    ? `Hi there! I&#39;m the <strong>Tutor Time Helper</strong>, your AI study assistant. Ask me anything about our tutoring programmes, Popcorn Math, or general study tips!`
    : `Chat is currently unavailable because the AI service is not configured. Please reach out to Teacher Cassie via <a href="/contact">Contact</a> or <a href="/book">Book a Consultation</a>!`;
  const chipsHtml = available
    ? `
        <!-- Quick Suggestions Chips -->
        <div class="chatbot-chips" id="chatbot-chips" aria-label="Suggested questions">
          <button type="button" class="chatbot-chip" data-question="What is Popcorn Math?">What is Popcorn Math?</button>
          <button type="button" class="chatbot-chip" data-question="How do I book a consultation?">How do I book?</button>
          <button type="button" class="chatbot-chip" data-question="What is the Readiness Check?">Readiness Check?</button>
        </div>`
    : '';
  const disabledAttr = available ? '' : ' disabled';
  const inputPlaceholder = available ? 'Ask a question...' : 'Chat is currently unavailable';

  return `
    <div id="chatbot-root" class="chatbot-root"${unavailableAttr}${avatarAttr}>
      <!-- Floating Launch Bubble -->
      <button type="button" id="chatbot-toggle-btn" class="chatbot-toggle-btn" aria-expanded="false" aria-controls="chatbot-panel" aria-label="Open Tutor Time Helper AI Chat">
        <span class="chatbot-toggle-avatar" aria-hidden="true">${guideIcon}</span>
        <span class="chatbot-toggle-badge" aria-hidden="true"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:5px;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>${available ? 'Chat' : 'Chat (Offline)'}</span>
      </button>

      <!-- Chat Drawer Panel -->
      <section id="chatbot-panel" class="chatbot-panel" role="dialog" aria-modal="false" aria-label="Tutor Time Helper AI Chat" hidden>
        <header class="chatbot-header">
          <div class="chatbot-header-info">
            <span class="chatbot-header-avatar" aria-hidden="true">${guideHeaderAvatar}</span>
            <div class="chatbot-header-titles">
              <h2 class="chatbot-title">Tutor Time Helper</h2>
              <span class="chatbot-subtitle">${available ? 'AI Learning Assistant' : 'Currently Unavailable'}</span>
            </div>
          </div>
          <button type="button" id="chatbot-close-btn" class="chatbot-close-btn" aria-label="Close chat">&times;</button>
        </header>

        <!-- Visible Privacy Notice & Guardrail Link -->
        <div class="chatbot-notice" role="note">
          <span class="notice-icon" aria-hidden="true">🔒</span>
          <span>AI assistant &bull; Please don't share personal details. <a href="/privacy" class="chatbot-privacy-link" target="_blank" rel="noopener">Privacy Policy</a></span>
        </div>

        <!-- Chat Conversation Messages Log -->
        <div id="chatbot-messages" class="chatbot-messages" role="log" aria-live="polite" aria-atomic="false">
          <div class="chatbot-msg chatbot-msg-assistant">
            ${msgAvatarHtml}
            <div class="chatbot-bubble">
              ${greetingHtml}
            </div>
          </div>
        </div>
${chipsHtml}

        <!-- Chat Input Form -->
        <form id="chatbot-form" class="chatbot-form">
          <div class="chatbot-input-row">
            <input type="text" id="chatbot-input" class="chatbot-input" placeholder="${inputPlaceholder}" maxlength="500" required autocomplete="off" aria-label="Ask a question"${disabledAttr}>
            <button type="submit" id="chatbot-send-btn" class="chatbot-send-btn" aria-label="Send message"${disabledAttr}>Send</button>
          </div>
          <div class="chatbot-footer-meta">
            <span id="chatbot-char-count" class="chatbot-char-count">0/500</span>
          </div>
        </form>
      </section>
    </div>
  `;
}

module.exports = {
  renderChatWidget
};
