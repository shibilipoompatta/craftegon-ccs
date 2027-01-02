/**
 * ============================================================================
 * CRAFTEGON CCS: PUBLIC RELEASE ARTIFACT VERIFICATION SUITE
 * ============================================================================
 * Independent verification of dist-public/ directory:
 * 1. Portal & Admin complete exclusion verification
 * 2. Internal code & secrets exclusion verification
 * 3. HTML page count & service catalog coverage
 * 4. Internal link mesh integrity on public build
 * 5. Edge configuration (_redirects, _headers, robots.txt, sitemap.xml)
 * 6. Build manifest consistency
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-public');

const pricingData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'pricing.json'), 'utf8'));
const APPROVED_PRICING_ROUTES = new Set(
  pricingData
    .filter(p => p && p.commercial_approval_state === 'COMMERCIALLY_APPROVED' && p.canonical_route)
    .map(p => p.canonical_route)
);
if (APPROVED_PRICING_ROUTES.size > 0) {
  APPROVED_PRICING_ROUTES.add('/index.html');
}

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ❌ FAIL: ${message} ${details ? '(' + details + ')' : ''}`);
  }
}

console.log('================================================================');
console.log('CRAFTEGON CCS: VERIFYING PUBLIC RELEASE ARTIFACT (dist-public/)');
console.log('================================================================\n');

// 1. Directory Existence & Manifest
console.log('--- Test Suite 1: Directory Existence & Build Manifest ---');
assert(fs.existsSync(DIST), 'dist-public/ directory exists');
const manifestPath = path.join(DIST, 'build-manifest.json');
assert(fs.existsSync(manifestPath), 'dist-public/build-manifest.json exists');

let manifest = {};
if (fs.existsSync(manifestPath)) {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert(manifest.buildStatus === 'SUCCESS', 'Build status is recorded as SUCCESS');
  assert(manifest.metrics.totalFilesIncluded > 100, `Total files included (${manifest.metrics.totalFilesIncluded}) exceeds minimum public threshold`);
}

// 2. Strict Internal Exclusions
console.log('\n--- Test Suite 2: Internal Tools & Secrets Exclusion ---');
const forbiddenPaths = [
  'portal',
  'admin',
  'src',
  'docs',
  'scripts',
  'scratch',
  'review-output',
  '.vault',
  '.git',
  '.github',
  '.agents',
  '.antigravity',
  '.vscode',
  'node_modules',
  'functions/api/v1/portal',
  'functions/api/v1/portal/session.js',
  'functions/api/v1/portal/compliance.js',
  'functions/api/v1/portal/vault.js',
  'package.json',
  'package-lock.json',
  'data/pricing.json',
  '.gitignore',
  'README.md',
  'DESIGN.md',
  'ARCHITECTURE_MANIFEST.md',
  'MERGE_BLUEPRINT.md',
  'assets/css/portal.css'
];

for (const p of forbiddenPaths) {
  const full = path.join(DIST, p.replace(/\//g, path.sep));
  assert(!fs.existsSync(full), `Forbidden path is strictly absent: ${p}`);
}

// 3. Public HTML Page Count & Catalog Coverage
console.log('\n--- Test Suite 3: Public HTML Pages & Service Inventory ---');
const htmlFiles = [];
function findHtml(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      findHtml(full);
    } else if (item.endsWith('.html')) {
      htmlFiles.push(full);
    }
  }
}
findHtml(DIST);

assert(htmlFiles.length >= 118, `HTML page count (${htmlFiles.length}) meets expected public volume (>=118)`);

// Check critical core pages
const corePages = [
  'index.html',
  'services.html',
  'services/index.html',
  'contact.html',
  'about.html',
  '404.html',
  'search/index.html',
  'conversion/calculator.html',
  'conversion/retainer-desk.html',
  'services/pvt-ltd-registration.html',
  'verticals/01-entity-formation.html',
  'knowledge/mca-v3-filing-guide.html'
];

for (const cp of corePages) {
  assert(fs.existsSync(path.join(DIST, cp.replace(/\//g, path.sep))), `Core page present in public build: ${cp}`);
}

// 4. Edge Routing & Header Configuration
console.log('\n--- Test Suite 4: Edge Routing & Configuration Verification ---');
const redirectsPath = path.join(DIST, '_redirects');
assert(fs.existsSync(redirectsPath), '_redirects exists in public build');
const redirectsContent = fs.readFileSync(redirectsPath, 'utf8');

assert(redirectsContent.includes('/portal*           /404.html               404'), '_redirects blocks /portal* with HTTP 404');
assert(redirectsContent.includes('/admin*            /404.html               404'), '_redirects blocks /admin* with HTTP 404');
assert(/\/api\/v1\/portal\*\s+\/404\.html\s+404/.test(redirectsContent), '_redirects blocks /api/v1/portal* with HTTP 404');
assert(/\/api\/v1\/portal\/\*\s+\/404\.html\s+404/.test(redirectsContent), '_redirects blocks /api/v1/portal/* with HTTP 404');
assert(fs.existsSync(path.join(DIST, 'functions/api/v1/enquiries.js')), 'public intake functions/api/v1/enquiries.js remains included in dist-public');
assert(fs.existsSync(path.join(DIST, 'functions/api/v1/health.js')), 'functions/api/v1/health.js exists in dist-public');
assert(fs.existsSync(path.join(DIST, 'functions/api/v1/ai/query.js')), 'functions/api/v1/ai/query.js exists in dist-public');
assert(fs.existsSync(path.join(DIST, 'functions/api/chat.js')), 'functions/api/chat.js alias exists in dist-public');
assert(fs.existsSync(path.join(DIST, 'functions/api/_cors.js')), 'functions/api/_cors.js helper exists in dist-public');
assert(fs.existsSync(path.join(DIST, 'sw.js')), 'Service Worker sw.js exists in dist-public');
assert(fs.existsSync(path.join(DIST, 'offline.html')), 'Offline workspace offline.html exists in dist-public');
assert(/\/services\s+\/services\/index\.html\s+200/.test(redirectsContent), '_redirects maintains clean /services rewrite');

const headersPath = path.join(DIST, '_headers');
assert(fs.existsSync(headersPath), '_headers exists in public build');
const headersContent = fs.readFileSync(headersPath, 'utf8');
assert(headersContent.includes('/assets/rev/*') && headersContent.includes('Cache-Control: public, max-age=31536000, immutable'), '_headers grants immutable long-lived cache to fingerprinted /assets/rev/* assets');
assert(headersContent.includes('/sw.js') && /\/sw\.js[\s\S]*?Cache-Control:\s*public,\s*max-age=0,\s*must-revalidate/.test(headersContent), '_headers forces immediate revalidation on /sw.js');
assert(headersContent.includes('X-Frame-Options: DENY'), '_headers specifies X-Frame-Options');
assert(headersContent.includes('Content-Security-Policy'), '_headers enforces Content-Security-Policy');
const cspLineMatch = headersContent.match(/Content-Security-Policy:\s*([^\r\n]+)/i);
const cspLine = cspLineMatch ? cspLineMatch[1] : '';
const scriptSrcMatch = cspLine.match(/script-src\s+([^;]+)/i);
const imgSrcMatch = cspLine.match(/img-src\s+([^;]+)/i);
assert(Boolean(scriptSrcMatch) && !/'unsafe-inline'|'unsafe-eval'|\*/.test(scriptSrcMatch[1]), '_headers CSP script-src strictly forbids unsafe-inline, unsafe-eval, and wildcards');
assert(Boolean(imgSrcMatch) && !/\bhttps:\b|\*/.test(imgSrcMatch[1]), '_headers CSP img-src forbids arbitrary external HTTPS image exfiltration');
assert(cspLine.includes("object-src 'none'") && cspLine.includes("base-uri 'self'") && cspLine.includes('form-action ') && cspLine.includes("frame-ancestors 'none'"), '_headers CSP enforces object-src none, base-uri self, form-action, and frame-ancestors none');
const apiHeaderSectionMatch = headersContent.match(/\/api\/\*\r?\n([\s\S]*?)(?:\r?\n\r?\n|\r?\n\/)/);
assert(Boolean(apiHeaderSectionMatch), '_headers defines /api/* block');
assert(!/Access-Control-Allow-Origin:\s*\*/i.test(apiHeaderSectionMatch ? apiHeaderSectionMatch[1] : ''), '_headers /api/* does not set wildcard Access-Control-Allow-Origin: *');
assert(headersContent.includes('/api/v1/portal/*'), '_headers defines /api/v1/portal/* security headers');
assert(headersContent.includes('Cache-Control: no-store, no-cache, must-revalidate'), '_headers sets no-store cache policy for /api/v1/portal/*');
assert(headersContent.includes('X-Robots-Tag: noindex, nofollow'), '_headers sets noindex for /api/v1/portal/*');

const sitemapPath = path.join(DIST, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'sitemap.xml exists in public build');
const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
assert(!sitemapContent.includes('/portal/'), 'Public sitemap contains ZERO /portal/ URLs');
assert(!sitemapContent.includes('/admin/'), 'Public sitemap contains ZERO /admin/ URLs');
assert(sitemapContent.includes('https://ccs.craftegon.com/contact</loc>'), 'Public sitemap includes canonical /contact URL');
assert(sitemapContent.includes('https://ccs.craftegon.com/services/</loc>'), 'Public sitemap includes canonical /services/ URL');
assert(sitemapContent.includes('https://ccs.craftegon.com/services/pvt-ltd-registration</loc>'), 'Public sitemap includes canonical /services/pvt-ltd-registration URL');
assert(!/\.html<\/loc>/i.test(sitemapContent), 'Public sitemap contains ZERO .html redirect URLs');

const robotsPath = path.join(DIST, 'robots.txt');
assert(fs.existsSync(robotsPath), 'robots.txt exists in public build');
const robotsContent = fs.readFileSync(robotsPath, 'utf8');
assert(robotsContent.includes('Disallow: /portal/'), 'robots.txt disallows /portal/');
assert(robotsContent.includes('Disallow: /admin/'), 'robots.txt disallows /admin/');

// 5. Internal Link Mesh & Zero Residual Portal Links Check
console.log('\n--- Test Suite 5: Link Integrity & Zero Portal Links in Public Build ---');
let residualPortalLinks = 0;
let residualAdminLinks = 0;
let brokenLinksCount = 0;
let commercialPriceLeaks = 0;
let structuredPricingLeaks = 0;
let invalidJsonLdBlocks = 0;
let inlineExecutableScripts = 0;
let inlineEventHandlers = 0;

let canonicalHtmlSuffixCount = 0;
let internalHtmlHrefCount = 0;

const linkRegex = /<a\b[^>]*?\bhref=["'](\/[^"'#?]*)/gi;

for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const isApprovedPricingRoute = APPROVED_PRICING_ROUTES.has('/' + rel);

  const canonMatch = content.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i);
  if (canonMatch && /\.html(?:[?#]|$)/i.test(canonMatch[1])) {
    console.error(`  ❌ .html canonical URL in dist-public/${rel}: ${canonMatch[1]}`);
    canonicalHtmlSuffixCount++;
  }

  // Verify unapproved commercial prices are absent from the public HTML.
  if (!isApprovedPricingRoute) {
    const controlledPriceMarkup = /<(span|div)\b[^>]*\bclass=["'][^"']*\b(?:fasttrack-price|sublink-tag|if-pricing-price)\b[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi;
    let priceMatch;
    while ((priceMatch = controlledPriceMarkup.exec(content)) !== null) {
      if (/₹|\bINR\s*[\d,]+|[\d,]+(?:\.\d{1,2})?\s*INR/i.test(priceMatch[2])) {
        console.error('  Unapproved price remains in public markup: ' + rel);
        commercialPriceLeaks++;
      }
    }
  }

  // Structured data must not publish Offer prices on routes without approved commercial pricing.
  const jsonLdBlocks = content.match(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi) || [];
  for (const block of jsonLdBlocks) {
    const jsonText = block.replace(/^<script\b[^>]*>/i, '').replace(/<\/script>$/i, '');
    try {
      const data = JSON.parse(jsonText);
      function hasCommercialOfferData(value) {
        if (Array.isArray(value)) return value.some(hasCommercialOfferData);
        if (!value || typeof value !== 'object') return false;
        return Object.entries(value).some(([key, child]) =>
          key === 'offers' || key === 'hasOfferCatalog' || key === 'price' || key === 'priceCurrency' ||
          hasCommercialOfferData(child)
        );
      }
      if (!isApprovedPricingRoute && hasCommercialOfferData(data)) {
        console.error('  Unapproved price/offer metadata remains in public structured data: ' + rel);
        structuredPricingLeaks++;
      }
    } catch (error) {
      console.error('  Invalid JSON-LD in public page: ' + rel);
      invalidJsonLdBlocks++;
    }
  }

  // Check for executable inline <script> blocks or inline event attributes
  const badInlineScripts = content.match(/<script(?![^>]*\btype=["']application\/ld\+json["'])(?![^>]*\bsrc=)[^>]*>/gi);
  if (badInlineScripts) {
    console.error(`  ❌ Inline executable <script> in ${rel} (${badInlineScripts.length})`);
    inlineExecutableScripts += badInlineScripts.length;
  }
  const badInlineHandlers = content.match(/\son(?:click|change|submit|input|keydown|keyup|load|error)=/gi);
  if (badInlineHandlers) {
    console.error(`  ❌ Inline event handler in ${rel} (${badInlineHandlers.length})`);
    inlineEventHandlers += badInlineHandlers.length;
  }

  // Check for residual portal / admin links
  if (/href=["']\/(?:portal|admin)[\/"']/i.test(content)) {
    console.error(`  ❌ Residual portal/admin link in: ${rel}`);
    residualPortalLinks++;
  }

  // Link and local script src existence check
  const srcRegex = /\bsrc=["'](\/[^"'#?]*)/g;
  let srcMatch;
  while ((srcMatch = srcRegex.exec(content)) !== null) {
    const srcTarget = srcMatch[1];
    if (!srcTarget || srcTarget === '/') continue;
    const resolvedSrc = path.join(DIST, srcTarget.replace(/\//g, path.sep));
    if (!fs.existsSync(resolvedSrc)) {
      brokenLinksCount++;
      console.error(`  ❌ Broken script/media src in ${rel}: ${srcMatch[1]} -> ${resolvedSrc}`);
    }
  }

  let match;
  while ((match = linkRegex.exec(content)) !== null) {
    let target = match[1];
    // Ignore external or root
    if (target === '/') continue;

    if (/\.html$/i.test(target) && target !== '/404.html' && target !== '/offline.html') {
      console.error(`  ❌ Internal .html <a> link in ${rel}: ${target}`);
      internalHtmlHrefCount++;
    }

    // Resolve extensionless clean URLs identically to Cloudflare Pages Pretty URLs
    let resolved = path.join(DIST, target.replace(/\//g, path.sep));
    if (target === '/bundles' || target === '/bundles/') {
      resolved = path.join(DIST, 'bundles', 'clinics-diagnostics-kerala.html');
    } else if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      resolved = path.join(resolved, 'index.html');
    } else if (target.endsWith('/')) {
      resolved = path.join(DIST, target.replace(/\//g, path.sep), 'index.html');
    } else if (!fs.existsSync(resolved) && !path.extname(resolved) && fs.existsSync(resolved + '.html')) {
      resolved += '.html';
    }

    if (!fs.existsSync(resolved)) {
      brokenLinksCount++;
      console.error(`  ❌ Broken link in ${rel}: ${match[1]} -> ${resolved}`);
    }
  }
}

assert(canonicalHtmlSuffixCount === 0, 'Zero .html <link rel="canonical"> URLs remain in dist-public HTML');
assert(internalHtmlHrefCount === 0, 'Zero .html internal <a> href links remain across dist-public HTML');

assert(residualPortalLinks === 0, 'Zero residual portal links across all public HTML pages');
assert(brokenLinksCount === 0, 'Zero broken internal links across public distribution build');
assert(commercialPriceLeaks === 0, 'Zero unapproved commercial price amounts in public service/navigation markup');
assert(structuredPricingLeaks === 0, 'Zero unapproved Offer/price metadata in public structured data');
assert(invalidJsonLdBlocks === 0, 'All public JSON-LD blocks remain valid after pricing sanitization');
assert(inlineExecutableScripts === 0, 'Zero inline executable <script> blocks remain across all built HTML pages (strict script-src compliance)');
assert(inlineEventHandlers === 0, 'Zero inline DOM event handler attributes remain across all built HTML pages');

// Verify zero un-hashed /assets/css/ or /assets/js/ dynamic path literals remain in dist-public JS bundles
let staleJsLiterals = 0;
function checkHashedJsRefs(dir) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e);
    if (fs.statSync(p).isDirectory()) checkHashedJsRefs(p);
    else if (p.endsWith('.js')) {
      const txt = fs.readFileSync(p, 'utf8');
      const unrewritten = txt.match(/\/assets\/(?:css|js)\/[A-Za-z0-9_.\-\/]+\.(?:css|js)/g);
      if (unrewritten) {
        console.error('  ❌ Unrewritten asset literal in', path.relative(DIST, p), '->', unrewritten);
        staleJsLiterals += unrewritten.length;
      }
    }
  }
}
if (fs.existsSync(path.join(DIST, 'assets', 'rev', 'js'))) {
  checkHashedJsRefs(path.join(DIST, 'assets', 'rev', 'js'));
}
assert(staleJsLiterals === 0, 'Zero un-fingerprinted /assets/css or /assets/js string literals remain inside fingerprinted JS bundles');

console.log('\n================================================================');
console.log(`TOTAL PUBLIC BUILD TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
console.log('================================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('STATUS: PASS (100% Public Release Artifact Integrity Verified)\n');
  process.exit(0);
}
