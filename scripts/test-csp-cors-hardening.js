/**
 * Regression test suite for Defect #2:
 * Strict CSP (zero inline executable scripts, tightened directives) &
 * Edge CORS origin allowlist (rejecting spoofed *.pages.dev & wildcard origins).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-public');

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
  console.log('CRAFTEGON CSP & EDGE CORS HARDENING REGRESSION SUITE');
  console.log('============================================================');

  // 1. Source & Built _headers CSP + CORS posture
  const requireBuilt = process.argv.includes('--built');
  const headerTargets = [['source _headers', path.join(ROOT, '_headers')]];
  if (requireBuilt || fs.existsSync(DIST)) {
    headerTargets.push(['dist-public/_headers', path.join(DIST, '_headers')]);
  }
  for (const [label, filePath] of headerTargets) {
    if (!fs.existsSync(filePath)) {
      check(`${label} exists`, false);
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    const cspMatch = content.match(/Content-Security-Policy:\s*([^\r\n]+)/i);
    const csp = cspMatch ? cspMatch[1] : '';
    const scriptSrc = (csp.match(/script-src\s+([^;]+)/i) || [])[1] || '';
    const imgSrc = (csp.match(/img-src\s+([^;]+)/i) || [])[1] || '';
    const connectSrc = (csp.match(/connect-src\s+([^;]+)/i) || [])[1] || '';

    check(`${label} omits 'unsafe-inline' and 'unsafe-eval' in script-src`, !/'unsafe-inline'|'unsafe-eval'|\*/.test(scriptSrc));
    check(`${label} restricts img-src (no wildcard https:)`, Boolean(imgSrc) && !/\bhttps:\b|\*/.test(imgSrc));
    check(`${label} removes dormant tracker/unused domains from script-src & connect-src`,
      !/googletagmanager|facebook|licdn|doubleclick|api\.craftegon\.com|generativelanguage\.googleapis\.com/i.test(scriptSrc + ' ' + connectSrc));
    check(`${label} enforces object-src 'none', base-uri 'self', form-action, frame-ancestors 'none'`,
      csp.includes("object-src 'none'") &&
      csp.includes("base-uri 'self'") &&
      csp.includes('form-action ') &&
      csp.includes("frame-ancestors 'none'") &&
      csp.includes("worker-src 'self'"));
    const apiBlock = (content.match(/\/api\/\*\r?\n([\s\S]*?)(?:\r?\n\r?\n|\r?\n\/)/) || [])[1] || '';
    check(`${label} omits Access-Control-Allow-Origin: * on /api/*`, !/Access-Control-Allow-Origin:\s*\*/i.test(apiBlock));
  }

  // 2. Zero inline executable scripts / handlers across all source HTML
  let srcInlineScripts = 0;
  let srcInlineHandlers = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir)) {
      if (['dist-public', 'node_modules', '.git', '.gemini', '.antigravity'].includes(e)) continue;
      const p = path.join(dir, e);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (e.endsWith('.html')) {
        const s = fs.readFileSync(p, 'utf8');
        const m = s.match(/<script(?![^>]*application\/ld\+json)(?![^>]*\bsrc=)[^>]*>/gi);
        const h = s.match(/\son(?:click|change|submit|input|keydown|keyup|load|error)=/gi);
        if (m) srcInlineScripts += m.length;
        if (h) srcInlineHandlers += h.length;
      }
    }
  })(ROOT);
  check('source HTML has zero executable inline <script> blocks', srcInlineScripts === 0, `found ${srcInlineScripts}`);
  check('source HTML has zero inline event handlers', srcInlineHandlers === 0, `found ${srcInlineHandlers}`);

  // 3. Edge /api/v1/enquiries CORS Origin validation
  const enqMod = await import(pathToFileURL(path.join(ROOT, 'functions/api/v1/enquiries.js')).href);
  const validPayload = {
    name: 'Test Coordinator',
    email: 'coord@example.in',
    phone: '9876543210',
    dpdp_consent: true
  };

  const rEvilPagesOpt = await enqMod.onRequestOptions({
    request: new Request('https://ccs.craftegon.com/api/v1/enquiries', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil-phish.pages.dev' }
    })
  });
  check('enquiries OPTIONS rejects third-party *.pages.dev with 403 and no ACAO',
    rEvilPagesOpt.status === 403 && !rEvilPagesOpt.headers.get('Access-Control-Allow-Origin'));

  const rEvilOriginPost = await enqMod.onRequestPost({
    request: new Request('https://ccs.craftegon.com/api/v1/enquiries', {
      method: 'POST',
      headers: { Origin: 'https://attacker.com', 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload)
    }),
    env: { ENQUIRIES_KV: { put: async () => {} } }
  });
  check('enquiries POST rejects foreign origin with 403 + Vary: Origin',
    rEvilOriginPost.status === 403 &&
    rEvilOriginPost.headers.get('Vary') === 'Origin' &&
    !rEvilOriginPost.headers.get('Access-Control-Allow-Origin'));

  const rAllowedProd = await enqMod.onRequestOptions({
    request: new Request('https://ccs.craftegon.com/api/v1/enquiries', {
      method: 'OPTIONS',
      headers: { Origin: 'https://ccs.craftegon.com' }
    })
  });
  check('enquiries OPTIONS allows https://ccs.craftegon.com with explicit ACAO',
    rAllowedProd.status === 204 &&
    rAllowedProd.headers.get('Access-Control-Allow-Origin') === 'https://ccs.craftegon.com');

  const rAllowedPreview = await enqMod.onRequestOptions({
    request: new Request('https://ccs.craftegon.com/api/v1/enquiries', {
      method: 'OPTIONS',
      headers: { Origin: 'https://feat-test.craftegon-ccs.pages.dev' }
    })
  });
  check('enquiries OPTIONS allows scoped craftegon-ccs preview subdomain',
    rAllowedPreview.status === 204 &&
    rAllowedPreview.headers.get('Access-Control-Allow-Origin') === 'https://feat-test.craftegon-ccs.pages.dev');

  console.log('\n------------------------------------------------------------');
  console.log(`CSP & CORS Hardening Result: ${passed} passed, ${failed} failed`);
  console.log('------------------------------------------------------------\n');
  assert.strictEqual(failed, 0, `${failed} CSP/CORS hardening assertions failed`);
})().catch((err) => {
  console.error('CSP/CORS Hardening test crashed:', err);
  process.exit(1);
});
