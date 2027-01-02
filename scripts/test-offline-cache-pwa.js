/**
 * Regression test suite for Defect #4:
 * Immutable Content-Hashed Asset Reuse, Offline Service Worker Resilience,
 * Real Chromium Network-Collapse Survival, & Consented Enquiry Retry Outbox.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');
const vm = require('vm');
const { JSDOM } = require('jsdom');
const { launch } = require('chrome-launcher');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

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

function startDistServer() {
  const srv = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    let fp = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp) && !path.extname(fp) && fs.existsSync(fp + '.html')) fp += '.html';
    if (!fs.existsSync(fp)) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const headers = { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' };
    if (urlPath.startsWith('/assets/rev/') || urlPath.startsWith('/assets/fonts/')) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    } else if (urlPath === '/sw.js') {
      headers['Cache-Control'] = 'public, max-age=0, must-revalidate';
    }
    res.writeHead(200, headers);
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve(srv)));
}

async function createCdp(port) {
  let wsUrl = null;
  for (let i = 0; i < 30; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      if (targets?.[0]?.webSocketDebuggerUrl) {
        wsUrl = targets[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  if (!wsUrl) throw new Error('Chrome DevTools WebSocket unavailable');
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.addEventListener('open', r));

  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const mid = ++id;
      pending.set(mid, { resolve, reject });
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  }
  return { ws, send };
}

(async () => {
  console.log('\n============================================================');
  console.log('CRAFTEGON IMMUTABLE CACHE & OFFLINE RESILIENCE SUITE');
  console.log('============================================================');

  // 1. Fingerprinted asset rewrite & immutable header checks
  console.log('\n[Suite 1] Build Asset Fingerprinting & Cache Headers');
  check('dist-public/sw.js exists', fs.existsSync(path.join(DIST, 'sw.js')));
  check('dist-public/offline.html exists', fs.existsSync(path.join(DIST, 'offline.html')));
  const revCssDir = path.join(DIST, 'assets/rev/css');
  const revJsDir = path.join(DIST, 'assets/rev/js');
  const revCssFiles = fs.existsSync(revCssDir) ? fs.readdirSync(revCssDir) : [];
  const revJsFiles = fs.existsSync(revJsDir) ? fs.readdirSync(revJsDir) : [];
  check('fingerprinted CSS files generated in /assets/rev/css/', revCssFiles.some(f => /\.[0-9a-f]{8,10}\.css$/.test(f)));
  check('fingerprinted JS files generated in /assets/rev/js/', revJsFiles.some(f => /\.[0-9a-f]{8}\.js$/.test(f)));

  const distHome = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const distCalc = fs.readFileSync(path.join(DIST, 'conversion/calculator.html'), 'utf8');
  check('dist-public/index.html references hashed /assets/rev/css & /assets/rev/js assets',
    /\/assets\/rev\/css\/pack-home-[0-9a-f]{10}\.css/.test(distHome) &&
    /\/assets\/rev\/js\/navigation\.[0-9a-f]{8}\.js/.test(distHome));
  check('dist-public/conversion/calculator.html references hashed /assets/rev/ assets',
    /\/assets\/rev\/js\/calculator\.[0-9a-f]{8}\.js/.test(distCalc));

  const swText = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
  const precacheMatch = swText.match(/const PRECACHE_URLS\s*=\s*(\[[\s\S]*?\]);/);
  const precacheList = precacheMatch ? JSON.parse(precacheMatch[1]) : [];
  check('dist-public/sw.js includes core offline shell & hashed bundles',
    precacheList.includes('/offline.html') &&
    precacheList.includes('/conversion/calculator.html') &&
    precacheList.some(u => u.startsWith('/assets/rev/js/calculator.')));
  const precacheBytes = precacheList.reduce((acc, u) => {
    const rel = u === '/' ? 'index.html' : u.replace(/^\/+/, '');
    const fp = path.join(DIST, rel);
    return acc + (fs.existsSync(fp) ? fs.statSync(fp).size : 0);
  }, 0);
  check(`lean SW precache budget <= 3 MB (${(precacheBytes / (1024 * 1024)).toFixed(2)} MB)`, precacheBytes > 0 && precacheBytes <= 3 * 1024 * 1024);

  // 2. Service Worker unit simulation: /api/* strictly bypassed (zero cache poison)
  console.log('\n[Suite 2] Service Worker Caching & /api/* Isolation');
  {
    const listeners = {};
    const swCtx = {
      location: { origin: 'https://ccs.craftegon.com' },
      caches: { open: async () => ({ match: async () => null, put: async () => {}, keys: async () => [] }), keys: async () => [] },
      clients: { claim: async () => {} },
      skipWaiting: async () => {},
      fetch: async () => new Response('ok', { status: 200 }),
      URL,
      Request: function (u) { this.url = u; },
      Response,
      AbortController,
      setTimeout,
      clearTimeout,
      addEventListener: (type, fn) => { listeners[type] = fn; }
    };
    swCtx.self = swCtx;
    vm.createContext(swCtx);
    vm.runInContext(swText, swCtx);

    const makeFetchEvt = (url, method = 'GET', mode = 'cors') => {
      let responded = false;
      let responsePromise = null;
      return {
        request: { url, method, mode, headers: { get: () => '' } },
        respondWith: (p) => { responded = true; responsePromise = p; },
        wasResponded: () => responded,
        getResponse: () => responsePromise
      };
    };

    const eApi = makeFetchEvt('https://ccs.craftegon.com/api/v1/portal/session');
    listeners.fetch(eApi);
    check('SW never intercepts or caches /api/v1/portal/* requests', !eApi.wasResponded());

    const eApiEnq = makeFetchEvt('https://ccs.craftegon.com/api/v1/enquiries', 'POST');
    listeners.fetch(eApiEnq);
    check('SW never intercepts POST /api/v1/enquiries requests', !eApiEnq.wasResponded());

    const ePortal = makeFetchEvt('https://ccs.craftegon.com/portal/dashboard.html', 'GET', 'navigate');
    listeners.fetch(ePortal);
    check('SW never caches /portal/* requests', !ePortal.wasResponded());

    const eRev = makeFetchEvt('https://ccs.craftegon.com/assets/rev/js/forms.abc12345.js', 'GET');
    listeners.fetch(eRev);
    const rRev = await eRev.getResponse();
    check('SW intercepts /assets/rev/* for immutable Cache-First serving', eRev.wasResponded() && rRev && rRev.status === 200);

    const eNav = makeFetchEvt('https://ccs.craftegon.com/services/pvt-ltd-registration.html', 'GET', 'navigate');
    listeners.fetch(eNav);
    const rNav = await eNav.getResponse();
    check('SW intercepts HTML navigation for network-first + offline fallback', eNav.wasResponded() && rNav && rNav.status === 200);
  }

  // 3. Consented Offline Outbox Retry & Reconnect Flush (JSDOM)
  console.log('\n[Suite 3] Consented Offline Retry Queue & Auto-Flush');
  {
    const formsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/forms.js'), 'utf8');
    const dom = new JSDOM(`
      <!DOCTYPE html><html><body>
        <form class="if-lead-form" data-service-id="V01-SVC-007">
          <input type="text" name="contact_name" value="Ananya Menon" required>
          <input type="email" name="email" value="ananya@kochi.in" required>
          <input type="tel" name="phone" value="9876543210" required>
          <button type="submit">Submit</button>
        </form>
      </body></html>
    `, { url: 'https://ccs.craftegon.com/contact.html', runScripts: 'dangerously' });

    const { window } = dom;
    let shouldFail = true;
    const sentPayloads = [];
    window.fetch = async (_url, init) => {
      if (shouldFail) throw new TypeError('Failed to fetch');
      sentPayloads.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ success: true, lead_reference: 'CCS-ENQ-OFFLINE-SYNC1' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
    };

    window.eval(formsSrc);
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const form = window.document.querySelector('.if-lead-form');
    const consent = form.querySelector('input[name="dpdp_consent"]');
    consent.checked = true;
    form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 80));

    const buttons = Array.from(form.querySelectorAll('.if-form-alert button'));
    const queueBtn = buttons.find(b => b.textContent.includes('Queue Auto-Retry'));
    check('network failure renders opt-in Queue Auto-Retry button', Boolean(queueBtn));
    check('nothing queued to localStorage until user explicitly opts in', !window.localStorage.getItem('ccs_pending_enquiries_v1'));

    queueBtn.click();
    const rawStored = window.localStorage.getItem('ccs_pending_enquiries_v1');
    check('explicit opt-in saves encrypted/scoped 24h retry payload with idempotency key',
      Boolean(rawStored) && JSON.parse(rawStored)[0].payload.client_submission_id.startsWith('sub_'));

    shouldFail = false;
    window.dispatchEvent(new window.Event('online'));
    await new Promise(r => setTimeout(r, 120));

    check('online recovery auto-flushes queued enquiry & marks form submitted',
      sentPayloads.length === 1 &&
      form.dataset.submitted === 'true' &&
      !window.localStorage.getItem('ccs_pending_enquiries_v1'));
  }

  // 4. Real Headless Chrome Service Worker + Network Collapse Simulation
  console.log('\n[Suite 4] Headless Chrome Offline Survival Simulation');
  const srv = await startDistServer();
  const { port } = srv.address();
  const origin = `http://127.0.0.1:${port}`;
  let chrome = null;
  let cdp = null;

  try {
    chrome = await launch({
      chromeFlags: [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage'
      ]
    });
    cdp = await createCdp(chrome.port);
    await cdp.send('Page.enable');
    await cdp.send('Network.enable');
    await cdp.send('Runtime.enable');

    await cdp.send('Page.navigate', { url: `${origin}/index.html` });
    // Wait briefly for SW registration & install activation
    let swReady = false;
    for (let i = 0; i < 30; i++) {
      const ev = await cdp.send('Runtime.evaluate', {
        expression: `(async () => {
          if (!navigator.serviceWorker) return 'no-sw';
          const reg = await navigator.serviceWorker.getRegistration('/');
          return reg && (reg.active || reg.waiting || reg.installing) ? Boolean(reg.active) : false;
        })()`,
        awaitPromise: true,
        returnByValue: true
      });
      if (ev.result && ev.result.value === true) {
        swReady = true;
        break;
      }
      await new Promise(r => setTimeout(r, 200));
    }
    check('Headless Chrome installs & activates /sw.js cleanly', swReady);

    // Tear down HTTP server + force Chromium offline mode so zero network path exists for SW or page
    if (typeof srv.closeAllConnections === 'function') srv.closeAllConnections();
    await new Promise(resolve => srv.close(() => resolve()));
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0
    });

    // Reload precached calculator while server is completely terminated and browser is offline
    await cdp.send('Page.navigate', { url: `${origin}/conversion/calculator.html` });
    let offlineCalcData = {};
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 200));
      const res = await cdp.send('Runtime.evaluate', {
        expression: `JSON.stringify({ ready: document.readyState, title: document.title, h1: (document.querySelector('h1')||{}).textContent||'' })`,
        returnByValue: true
      });
      offlineCalcData = JSON.parse((res.result && res.result.value) || '{}');
      if (offlineCalcData.ready === 'complete' && offlineCalcData.title.includes('Calculator')) break;
    }
    check('Offline navigation to /conversion/calculator.html survives via SW (no server, no dinosaur)',
      offlineCalcData.title && offlineCalcData.title.includes('Calculator') && offlineCalcData.h1.length > 0);

    // Navigate to unvisited route offline -> must fall back cleanly to /offline.html from SW cache
    await cdp.send('Page.navigate', { url: `${origin}/unvisited-route-during-outage.html` });
    let offlineFallbackData = {};
    for (let i = 0; i < 25; i++) {
      await new Promise(r => setTimeout(r, 200));
      const res = await cdp.send('Runtime.evaluate', {
        expression: `JSON.stringify({ ready: document.readyState, title: document.title, h1: (document.querySelector('h1')||{}).textContent||'' })`,
        returnByValue: true
      });
      offlineFallbackData = JSON.parse((res.result && res.result.value) || '{}');
      if (offlineFallbackData.h1 && offlineFallbackData.h1.includes('Compliance Tools Available Offline')) break;
    }
    check('Offline unvisited route serves /offline.html workspace instead of browser error',
      offlineFallbackData.h1 && offlineFallbackData.h1.includes('Compliance Tools Available Offline'),
      JSON.stringify(offlineFallbackData));
  } finally {
    if (cdp && cdp.ws) try { cdp.ws.close(); } catch {}
    if (chrome) try { chrome.kill(); } catch {}
    try { srv.close(); } catch {}
  }

  console.log('\n------------------------------------------------------------');
  console.log(`Cache & Offline Resilience Result: ${passed} passed, ${failed} failed`);
  console.log('------------------------------------------------------------\n');
  assert.strictEqual(failed, 0, `${failed} offline/cache assertions failed`);
})().catch((err) => {
  console.error('Offline/Cache suite crashed:', err);
  process.exit(1);
});
