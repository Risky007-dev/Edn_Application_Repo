const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '../..');
const TMP_DIR = path.join(__dirname, '.tmp');

// Clean and recreate isolated E2E temp directory
if (fs.existsSync(TMP_DIR)) {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}
fs.mkdirSync(path.join(TMP_DIR, 'data'), { recursive: true });

// Configure isolated local/mocked environment BEFORE server.js loads dotenv
process.env.PORT = process.env.E2E_PORT || '5050';
process.env.NODE_ENV = 'development';
process.env.STORAGE_DRIVER = 'local';
process.env.EMAIL_DRIVER = 'mock';
process.env.SEND_CONFIRMATIONS = 'false';
process.env.DATA_DIR = path.join(TMP_DIR, 'data');
process.env.SUBSCRIBERS_DB_FILE = path.join(TMP_DIR, 'subscribers.json');
process.env.PORTAL_DATA_FILE = path.join(TMP_DIR, 'portal.json');
process.env.PORTAL_SESSION_SECRET = 'e2e-test-session-secret-not-prod';
process.env.PORTAL_LOGIN_RATE_LIMIT_MAX = '100';
process.env.FORM_RATE_LIMIT_MAX = '200';
process.env.CHATBOT_DAILY_IP_CAP = '200';
process.env.ANTHROPIC_API_KEY = 'sk-ant-mock-e2e-key-never-real';
process.env.ANTHROPIC_API_KEY_SECRET_ARN = '';
process.env.ANTHROPIC_API_KEY_SECRET_ID = '';

const E2E_PORTAL_USERNAME = process.env.E2E_PORTAL_USERNAME || 'kashamar';
const E2E_PORTAL_PASSWORD = process.env.E2E_PORTAL_PASSWORD || 'E2ePortalTestPass2026!';

// Seed isolated portal user with test-only password (never reads .env)
async function seedPortalTestUser() {
  const { LocalPortalStore } = require(path.join(ROOT_DIR, 'src/portal/portalStore'));
  const { hashPassword } = require(path.join(ROOT_DIR, 'src/portal/auth'));
  const store = new LocalPortalStore(process.env.PORTAL_DATA_FILE);
  await store.putUser({
    username: E2E_PORTAL_USERNAME,
    displayName: 'Kashamar (E2E Test)',
    role: 'admin',
    passwordHash: hashPassword(E2E_PORTAL_PASSWORD),
    mustChangePassword: false,
    createdAt: new Date().toISOString()
  });
}

// Stub @anthropic-ai/sdk in require.cache so /api/chat runs locally with mocked Claude replies
function mockAnthropicSdk() {
  const sdkPath = require.resolve('@anthropic-ai/sdk', { paths: [ROOT_DIR] });
  class MockAnthropic {
    constructor() {
      this.messages = {
        create: async ({ messages }) => {
          const lastMsg = Array.isArray(messages) && messages.length > 0
            ? String(messages[messages.length - 1].content || '')
            : '';
          return {
            content: [
              {
                type: 'text',
                text: `Hello from mocked Tutor Time Helper! I received your question: "${lastMsg.slice(0, 80)}". You can book a consultation at /book or explore Popcorn Math at /services/popcorn-math.`
              },
              {
                type: 'web_search_tool_result',
                content: [
                  {
                    type: 'web_search_result',
                    url: 'https://tutortime.ai/services/popcorn-math',
                    title: 'Popcorn Math — Tutor Time'
                  }
                ]
              }
            ]
          };
        }
      };
    }
  }
  require.cache[sdkPath] = {
    id: sdkPath,
    filename: sdkPath,
    loaded: true,
    exports: { Anthropic: MockAnthropic, default: MockAnthropic }
  };
}

// Strip upgrade-insecure-requests from CSP in local E2E test server so WebKit (iPhone 12)
// does not upgrade http://127.0.0.1 subresources to https:// (no app code modified).
function stripUpgradeInsecureRequestsForLocalHttp() {
  const secPath = require.resolve(path.join(ROOT_DIR, 'src/shared/middleware/security'));
  const sec = require(secPath);
  const origHelmet = sec.helmetMiddleware;
  sec.helmetMiddleware = function e2eHelmetWrapper(req, res, next) {
    return origHelmet(req, res, (err) => {
      if (!err) {
        const csp = res.getHeader('Content-Security-Policy');
        if (typeof csp === 'string' && csp.includes('upgrade-insecure-requests')) {
          const updated = csp
            .split(';')
            .map((d) => d.trim())
            .filter((d) => d && d.toLowerCase() !== 'upgrade-insecure-requests')
            .join('; ');
          res.setHeader('Content-Security-Policy', updated);
        }
      }
      next(err);
    });
  };
}

async function start() {
  await seedPortalTestUser();
  mockAnthropicSdk();
  stripUpgradeInsecureRequestsForLocalHttp();
  require(path.join(ROOT_DIR, 'server.js'));
}

start().catch((err) => {
  console.error('[E2E Test Server] Fatal startup error:', err);
  process.exit(1);
});
