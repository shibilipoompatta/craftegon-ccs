/**
 * ============================================================================
 * CRAFTEGON CCS: LAZY IMAGE, CSS BACKGROUND & INTERSECTION OBSERVER REGRESSION
 * ============================================================================
 * Verifies:
 * 1. All eager and loading="lazy" images load (complete && naturalWidth > 0)
 *    after scrolling down the page and returning to the top.
 * 2. Intentionally hidden/conditional nodes (display:none, visibility:hidden,
 *    closed modals/dropdowns) are excluded to avoid false positives.
 * 3. Dynamically mounted UI (chat launcher / footer insignia) & non-none CSS
 *    background-image assets resolve cleanly with HTTP 200 or valid data URIs.
 * 4. IntersectionObserver scroll-spy updates .ccs-page-index active links
 *    as the viewport moves through page sections and back to the top.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { launch } = require('chrome-launcher');

const DIST = path.resolve(__dirname, '..', 'dist-public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

function startStaticServer() {
  const srv = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    let fp = path.join(DIST, cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, ''));
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp) && !path.extname(fp)) {
      const htmlCandidate = fp + '.html';
      if (fs.existsSync(htmlCandidate)) fp = htmlCandidate;
    }
    if (!fs.existsSync(fp)) {
      res.writeHead(404);
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve(srv)));
}

async function createCdpClient(chromePort) {
  let wsUrl = null;
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${chromePort}/json/list`)).json();
      if (list?.[0]?.webSocketDebuggerUrl) {
        wsUrl = list[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  if (!wsUrl) throw new Error('Unable to acquire Chrome CDP WebSocket target');

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r));

  let id = 0;
  const pending = new Map();
  let onLoad = null;
  const failedAssets = [];
  const runtimeErrors = [];

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Page.loadEventFired' && onLoad) onLoad();
    if (msg.method === 'Network.responseReceived') {
      const { response, type } = msg.params || {};
      if (response && response.status >= 400 && (type === 'Image' || type === 'Stylesheet' || type === 'Script')) {
        failedAssets.push({ url: response.url, status: response.status, type });
      }
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      runtimeErrors.push(msg.params?.exceptionDetails?.text || 'Uncaught exception');
    }
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const callId = ++id;
    pending.set(callId, { resolve, reject });
    ws.send(JSON.stringify({ id: callId, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  const navigateAndWait = async (url) => {
    const loaded = new Promise((r) => {
      onLoad = r;
      setTimeout(r, 5000);
    });
    await send('Page.navigate', { url });
    await loaded;
    await new Promise((r) => setTimeout(r, 350));
  };

  const evaluate = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error('Runtime.evaluate error: ' + JSON.stringify(res.exceptionDetails));
    }
    return res.result ? res.result.value : undefined;
  };

  return { ws, send, navigateAndWait, evaluate, failedAssets, runtimeErrors };
}

(async function main() {
  if (!fs.existsSync(DIST)) {
    console.error('dist-public/ missing. Run `npm run build` first.');
    process.exit(1);
  }

  console.log('================================================================');
  console.log('CRAFTEGON CCS: LAZY-IMAGE, CSS BG & INTERSECTION OBSERVER AUDIT');
  console.log('================================================================\n');

  const srv = await startStaticServer();
  const port = srv.address().port;
  const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'] });
  const cdp = await createCdpClient(chrome.port);

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });

  const testRoutes = [
    '/index.html',
    '/about.html',
    '/contact.html',
    '/services.html',
    '/conversion/cross-border-retainer.html',
    '/conversion/pan-india-federal-desk.html',
    '/locations/kozhikode-corporate-services.html',
    '/locations/malappuram-nri-business-desk.html',
    '/bundles/clinics-diagnostics-kerala.html',
    '/services/roc-annual-compliance.html'
  ];

  let passed = 0;
  let total = 0;
  const assertCheck = (cond, label) => {
    total++;
    if (cond) {
      passed++;
      console.log(`  PASS: ${label}`);
    } else {
      console.error(`  FAIL: ${label}`);
    }
  };

  try {
    for (const route of testRoutes) {
      const url = `http://127.0.0.1:${port}${route}`;
      await cdp.navigateAndWait(url);

      // Scroll through page in viewport steps, trigger lazy images + observers, then return to top
      const audit = await cdp.evaluate(`(async () => {
        const wait = (ms) => new Promise(r => setTimeout(r, ms));
        const totalHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
        for (let y = 0; y <= totalHeight; y += 500) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await wait(120);
        }
        window.scrollTo({ top: totalHeight, behavior: 'instant' });
        await wait(250);
        window.scrollTo({ top: 0, behavior: 'instant' });
        await wait(250);

        const isVisibleNode = (el) => {
          let cur = el;
          while (cur && cur.nodeType === 1) {
            const st = getComputedStyle(cur);
            if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0' || cur.hidden) return false;
            cur = cur.parentElement;
          }
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };

        const imgs = Array.from(document.querySelectorAll('img')).map(img => ({
          src: img.getAttribute('src'),
          loading: img.getAttribute('loading') || 'auto',
          visible: isVisibleNode(img),
          complete: img.complete,
          naturalWidth: img.naturalWidth
        }));

        const visibleImgs = imgs.filter(i => i.visible);
        const brokenVisible = visibleImgs.filter(i => !i.complete || i.naturalWidth === 0);
        const lazyCount = imgs.filter(i => i.loading === 'lazy').length;

        const cssBgUrls = new Set();
        document.querySelectorAll('*').forEach(el => {
          const bg = getComputedStyle(el).backgroundImage;
          if (bg && bg !== 'none' && bg.includes('url(')) {
            const matches = [...bg.matchAll(/url\\(["']?([^"')]+)["']?\\)/g)];
            matches.forEach(m => cssBgUrls.add(m[1]));
          }
        });

        return {
          totalImgs: imgs.length,
          visibleImgs: visibleImgs.length,
          lazyCount,
          brokenVisible,
          cssBgUrls: [...cssBgUrls],
          scrollReturnedTop: (window.scrollY || window.pageYOffset || 0) === 0
        };
      })()`);

      assertCheck(audit.scrollReturnedTop, `${route}: scroll-to-bottom and return-to-top succeeded`);
      assertCheck(
        audit.brokenVisible.length === 0,
        `${route}: ${audit.visibleImgs} visible images loaded (${audit.lazyCount} lazy, 0 broken)`
      );

      for (const bgUrl of audit.cssBgUrls) {
        if (bgUrl.startsWith('data:')) {
          assertCheck(bgUrl.startsWith('data:image/'), `${route}: inline CSS background data URI valid`);
        } else {
          const resp = await fetch(bgUrl);
          assertCheck(resp.ok, `${route}: CSS background URL HTTP ${resp.status} -> ${bgUrl}`);
        }
      }
    }

    // Dedicated IntersectionObserver scroll-spy & dynamically mounted chat check on /services/roc-annual-compliance.html
    await cdp.navigateAndWait(`http://127.0.0.1:${port}/services/roc-annual-compliance.html`);
    const spyCheck = await cdp.evaluate(`(async () => {
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      const links = Array.from(document.querySelectorAll('a.ccs-page-index-link[href^="#"]'));
      if (links.length < 3) return { ok: false, reason: 'fewer than 3 section links' };
      const firstHref = links[0].getAttribute('href');
      const lastHref = links[links.length - 1].getAttribute('href');
      const firstEl = document.querySelector(firstHref);
      const lastEl = document.querySelector(lastHref);
      if (!firstEl || !lastEl) return { ok: false, reason: 'missing section targets' };

      const lastY = Math.max(0, lastEl.getBoundingClientRect().top + window.scrollY - 120);
      window.scrollTo({ top: lastY, behavior: 'instant' });
      await wait(450);
      const midActive = (document.querySelector('a.ccs-page-index-link.is-active') || {}).getAttribute?.('href') || '';

      const firstY = Math.max(0, firstEl.getBoundingClientRect().top + window.scrollY - 120);
      window.scrollTo({ top: firstY, behavior: 'instant' });
      await wait(450);
      const topActive = (document.querySelector('a.ccs-page-index-link.is-active') || {}).getAttribute?.('href') || '';

      window.scrollTo({ top: 0, behavior: 'instant' });
      let chatBtn = null;
      for (let t = 0; t < 40; t++) {
        chatBtn = document.getElementById('craftegon-chat-trigger');
        if (chatBtn && window.__CRAFTEGON_CHAT_INITIALIZED__) break;
        await wait(50);
      }
      const topScrollY = window.scrollY || window.pageYOffset || 0;
      const dockChat = document.querySelector('.if-mobile-bottom-bar .dock-btn-chat');
      const dockBox = dockChat ? dockChat.getBoundingClientRect() : null;

      return {
        ok: true,
        count: links.length,
        midActive,
        topActive,
        topScrollY,
        mobileChatAccessible: Boolean(
          chatBtn && window.__CRAFTEGON_CHAT_INITIALIZED__ && dockBox && dockBox.width >= 44 && dockBox.height >= 44
        )
      };
    })()`);

    assertCheck(
      spyCheck.ok && spyCheck.midActive !== '' && spyCheck.topActive !== '' && spyCheck.midActive !== spyCheck.topActive && spyCheck.topScrollY === 0,
      `IntersectionObserver scroll-spy transitions active section on scroll (${spyCheck.midActive} -> ${spyCheck.topActive})`
    );
    assertCheck(spyCheck.mobileChatAccessible, 'Chat module mounts after scroll and mobile dock chat button renders cleanly (>=44px)');

    // Also confirm desktop viewport renders visible floating #craftegon-chat-trigger without dock suppression
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const desktopTriggerOk = await cdp.evaluate(`(() => {
      const btn = document.getElementById('craftegon-chat-trigger');
      const r = btn ? btn.getBoundingClientRect() : null;
      return Boolean(btn && r && r.width >= 44 && r.height >= 44 && getComputedStyle(btn).display !== 'none');
    })()`);
    assertCheck(desktopTriggerOk, 'Desktop viewport displays floating #craftegon-chat-trigger (>=44px)');

    assertCheck(cdp.failedAssets.length === 0, `Zero HTTP >=400 asset failures during scroll audit (count=${cdp.failedAssets.length})`);
    assertCheck(cdp.runtimeErrors.length === 0, `Zero uncaught runtime exceptions during scroll & observer audit`);

    console.log('\n================================================================');
    console.log(`LAZY-IMAGE & OBSERVER REGRESSION AUDIT: ${passed} / ${total} PASSED`);
    console.log('================================================================');
    if (passed !== total) {
      process.exitCode = 1;
    }
  } finally {
    try { cdp.ws.close(); } catch {}
    await chrome.kill();
    srv.close();
  }
})();
