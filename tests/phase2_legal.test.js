/**
 * Phase 2 - Legal Routes Verification (/privacy and /terms)
 */

const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

const TEST_PORT = 5025;
let passed = 0;
let failed = 0;

function assert(name, condition, details = '') {
  if (condition) {
    console.log(`  ✓ ${name}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${name} ${details}`);
    failed++;
  }
}

function httpGet(urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://localhost:${TEST_PORT}${urlPath}`, (res) => {
      let body = '';
      res.on('data', chunk => (body += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
  });
}

async function run() {
  console.log('================================================================');
  console.log('       PHASE 2 - LEGAL ROUTES VERIFICATION (/privacy, /terms)   ');
  console.log('================================================================\n');

  const serverProc = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: 'test' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server startup timeout')), 8000);
    serverProc.stdout.on('data', (d) => {
      if (d.toString().includes(`localhost:${TEST_PORT}`)) {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  try {
    const privacy = await httpGet('/privacy');
    assert('GET /privacy returns HTTP 200', privacy.status === 200, `got ${privacy.status}`);
    assert('/privacy does NOT show draft banner', !privacy.body.includes('Draft, pending review') && !privacy.body.includes('coming soon'));
    assert('/privacy identifies Tutor Time & Anguilla', privacy.body.includes('Tutor Time') && privacy.body.includes('Anguilla'));
    assert('/privacy renders Chatbot Privacy wording', privacy.body.includes('Tutor Time Helper') && privacy.body.includes('Zero Personal Data Collection'));
    assert('/privacy discloses Readiness Check zero-storage, voluntary chatbot result sharing, and booking attachment (approved copy)',
      privacy.body.includes('Readiness Check Result Sharing') &&
      privacy.body.includes('Talk about my results') &&
      privacy.body.includes('subject, score out of 10, and readiness band') &&
      privacy.body.includes('Voluntary Consultation Booking Attachment'));
    assert('/privacy does NOT expose internal governance/audit docs', !privacy.body.includes('CONFIDENTIAL &amp; GOVERNANCE') && !privacy.body.includes('awsDriver.js') && !privacy.body.includes('TO CONFIRM WITH COUNSEL'));

    const terms = await httpGet('/terms');
    assert('GET /terms returns HTTP 200', terms.status === 200, `got ${terms.status}`);
    assert('/terms does NOT show draft banner', !terms.body.includes('Draft, pending review') && !terms.body.includes('coming soon'));
    assert('/terms includes Tutor Time, Effective Date, and Anguilla Governing Law', terms.body.includes('Tutor Time') && terms.body.includes('Effective Date') && terms.body.includes('Anguilla'));
    assert('/terms does NOT expose internal inventory or ClickUp IDs', !terms.body.includes('Policy Document Inventory') && !terms.body.includes('ClickUp') && !terms.body.includes('CONFIDENTIAL'));
  } finally {
    serverProc.kill();
  }

  console.log('\n================================================================');
  console.log(`LEGAL ROUTES TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
