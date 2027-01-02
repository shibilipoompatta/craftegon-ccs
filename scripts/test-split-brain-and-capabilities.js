/**
 * Regression test suite for Defect #3:
 * Production Capability Decoupling (No Self-Bricking) & Split-Brain Edge Parity.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { pathToFileURL } = require('url');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function check(label, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  PASS: ${label}`);
  } else {
    failed += 1;
    console.error(`  FAIL: ${label}${detail ? ` -> ${detail}` : ''}`);
  }
}

(async () => {
  console.log('\n============================================================');
  console.log('CRAFTEGON SPLIT-BRAIN & SELF-BRICKING REGRESSION SUITE');
  console.log('============================================================');

  // 1. Production config retains isStatic lock for portal/app plane while enabling Edge capabilities
  const configSrc = fs.readFileSync(path.join(ROOT, 'assets/js/config.js'), 'utf8');
  const formsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/forms.js'), 'utf8');
  const searchSrc = fs.readFileSync(path.join(ROOT, 'assets/js/search-engine.js'), 'utf8');

  const prodDom = new JSDOM(`
    <!DOCTYPE html><html><body>
      <form class="if-lead-form" data-service-id="V01-SVC-007">
        <input type="text" name="contact_name" value="Rohan Menon" required>
        <input type="email" name="email" value="rohan@kerala-tech.in" required>
        <input type="tel" name="phone" value="9876543210" required>
        <input type="checkbox" name="dpdp_consent" checked required>
        <button type="submit">Submit Request</button>
      </form>
    </body></html>
  `, { url: 'https://ccs.craftegon.com/contact.html', runScripts: 'dangerously' });

  let postedTo = '';
  prodDom.window.fetch = async (url) => {
    postedTo = String(url);
    return new Response(JSON.stringify({
      success: true,
      lead_reference: 'CCS-ENQ-20270101-AB12CD'
    }), { status: 201, headers: { 'Content-Type': 'application/json' } });
  };

  prodDom.window.eval(configSrc);
  const cfg = prodDom.window.CRAFTEGON_CONFIG;
  check('production ccs.craftegon.com preserves isStatic: true for portal/app plane', cfg.isStatic === true && cfg.capabilities.portalAppPlane === false);
  check('production ccs.craftegon.com enables edge enquiries, aiProxy, and health capabilities',
    cfg.capabilities.enquiriesEdge === true &&
    cfg.capabilities.aiProxyEdge === true &&
    cfg.capabilities.healthEdge === true &&
    cfg.capabilities.liveSearchEdge === false);
  check('config aiAssistant.proxyEndpoint targets unified /api/v1/ai/query', cfg.aiAssistant.proxyEndpoint === '/api/v1/ai/query');

  prodDom.window.eval(formsSrc);
  prodDom.window.document.dispatchEvent(new prodDom.window.Event('DOMContentLoaded'));
  const form = prodDom.window.document.querySelector('.if-lead-form');
  const consentBox = form.querySelector('input[name="dpdp_consent"]');
  if (consentBox) consentBox.checked = true;
  form.dispatchEvent(new prodDom.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 80));
  check('forms.js submits live POST /api/v1/enquiries on production host (no self-brick)',
    postedTo.endsWith('/api/v1/enquiries') && form.dataset.submitted === 'true');

  // 2. Search-engine.js avoids guaranteed-404 /api/v1/search fetches when liveSearchEdge is false
  const searchDom = new JSDOM(`<div id="company-results"></div>`, {
    url: 'https://ccs.craftegon.com/search/',
    runScripts: 'dangerously'
  });
  let searchFetches = 0;
  searchDom.window.fetch = async () => { searchFetches++; throw new Error('Should not fetch'); };
  searchDom.window.eval(configSrc);
  searchDom.window.eval(searchSrc);
  const miss = await searchDom.window.searchCompany('Nonexistent Corp Pvt Ltd');
  check('search-engine avoids 404 network fetches when liveSearchEdge is false', searchFetches === 0 && miss.notFound === true);

  // 3. Edge health endpoint contract parity
  const healthMod = await import(pathToFileURL(path.join(ROOT, 'functions/api/v1/health.js')).href);
  const rHealthUnbound = await healthMod.onRequestGet({
    request: new Request('https://ccs.craftegon.com/api/v1/health', { headers: { Origin: 'https://ccs.craftegon.com' } }),
    env: {}
  });
  const jHealthUnbound = await rHealthUnbound.json();
  check('edge GET /api/v1/health returns HTTP 200 status ok + capabilities',
    rHealthUnbound.status === 200 &&
    jHealthUnbound.status === 'ok' &&
    jHealthUnbound.capabilities.enquiries === false &&
    jHealthUnbound.capabilities.ai_proxy === false);

  // 4. Edge AI Query & /api/chat alias parity
  const aiMod = await import(pathToFileURL(path.join(ROOT, 'functions/api/v1/ai/query.js')).href);
  const chatAliasMod = await import(pathToFileURL(path.join(ROOT, 'functions/api/chat.js')).href);
  check('/api/chat aliases /api/v1/ai/query cleanly', chatAliasMod.onRequestPost === aiMod.onRequestPost);

  const rAiUnbound = await aiMod.onRequestPost({
    request: new Request('https://ccs.craftegon.com/api/v1/ai/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://ccs.craftegon.com' },
      body: JSON.stringify({ prompt: 'What is Form AOC-4 due date?' })
    }),
    env: {}
  });
  check('edge /api/v1/ai/query fails closed HTTP 503 when GEMINI_API_KEY is unset', rAiUnbound.status === 503);

  const rAiEvilCors = await aiMod.onRequestPost({
    request: new Request('https://ccs.craftegon.com/api/v1/ai/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.pages.dev' },
      body: JSON.stringify({ prompt: 'Hello' })
    }),
    env: { GEMINI_API_KEY: 'test-gemini-key-at-least-10-chars' }
  });
  check('edge /api/v1/ai/query rejects foreign Origin with HTTP 403', rAiEvilCors.status === 403);

  const origFetch = globalThis.fetch;
  let capturedPromptText = '';
  globalThis.fetch = async (_url, init) => {
    capturedPromptText = init.body;
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Form AOC-4 is normally filed within 30 days of the AGM under Section 137.' }] } }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const rAiOk = await aiMod.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/ai/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://ccs.craftegon.com' },
        body: JSON.stringify({ prompt: 'My PAN is ABCDE1234F, email ceo@test.in, phone 9876543210. Due date for AOC-4?' })
      }),
      env: { GEMINI_API_KEY: 'fake-key-for-mocked-fetch-12345' }
    });
    const jAiOk = await rAiOk.json();
    check('edge /api/v1/ai/query masks PAN/email/phone server-side & returns reply',
      rAiOk.status === 200 &&
      jAiOk.success === true &&
      jAiOk.pii_masked === true &&
      capturedPromptText.includes('[PAN_REDACTED]') &&
      !capturedPromptText.includes('ABCDE1234F') &&
      !capturedPromptText.includes('ceo@test.in'));
  } finally {
    globalThis.fetch = origFetch;
  }

  // 5. Enquiries client_submission_id idempotency check + _cors 404 check
  const corsMod = await import(pathToFileURL(path.join(ROOT, 'functions/api/_cors.js')).href);
  const rCorsDirect = await corsMod.onRequest();
  check('functions/api/_cors.js direct onRequest returns 404', rCorsDirect.status === 404);

  const enqMod = await import(pathToFileURL(path.join(ROOT, 'functions/api/v1/enquiries.js')).href);
  const kvMap = new Map();
  const mockKv = {
    get: async (k) => kvMap.get(k) || null,
    put: async (k, v) => { kvMap.set(k, v); }
  };
  const idemPayload = {
    name: 'Meera Nair',
    email: 'meera@kochi-foods.in',
    phone: '9876543210',
    dpdp_consent: true,
    client_submission_id: 'sub_abc12345678'
  };
  const r1 = await enqMod.onRequestPost({
    request: new Request('https://ccs.craftegon.com/api/v1/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://ccs.craftegon.com' },
      body: JSON.stringify(idemPayload)
    }),
    env: { ENQUIRIES_KV: mockKv }
  });
  const j1 = await r1.json();
  const r2 = await enqMod.onRequestPost({
    request: new Request('https://ccs.craftegon.com/api/v1/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://ccs.craftegon.com' },
      body: JSON.stringify(idemPayload)
    }),
    env: { ENQUIRIES_KV: mockKv }
  });
  const j2 = await r2.json();
  check('enquiries enforces client_submission_id idempotency on retry',
    r1.status === 201 &&
    r2.status === 200 &&
    j2.idempotent_replay === true &&
    j1.lead_reference === j2.lead_reference);

  console.log('\n------------------------------------------------------------');
  console.log(`Split-Brain & Capability Result: ${passed} passed, ${failed} failed`);
  console.log('------------------------------------------------------------\n');
  assert.strictEqual(failed, 0, `${failed} split-brain/capability assertions failed`);
})().catch((err) => {
  console.error('Split-brain regression suite crashed:', err);
  process.exit(1);
});
