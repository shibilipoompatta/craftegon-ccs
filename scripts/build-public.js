/**
 * ============================================================================
 * CRAFTEGON CCS: DETERMINISTIC PUBLIC RELEASE ARTIFACT BUILD ENGINE
 * ============================================================================
 * Generates an isolated, verified, production-ready public website artifact in:
 * `dist-public/`
 *
 * Strict Compliance Rules:
 * 1. Excludes internal tools: /portal/, /admin/, /src/, /docs/, /scripts/, etc.
 * 2. Excludes credentials, environment files, and dev metadata.
 * 3. Sanitizes all public asset references (no residual dead links to /portal/).
 * 4. Preserves 100% of legitimate public services, verticals, knowledge, and tools.
 * 5. Generates hardened edge _redirects, _headers, robots.txt, and sitemap.xml.
 * 6. Emits a comprehensive machine-readable build manifest (build-manifest.json).
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-public');
const DOCS_DIR = path.join(ROOT, 'docs', 'ux-012-public-build-and-release-preparation');

const pricingData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'pricing.json'), 'utf8'));
const APPROVED_PRICING_ROUTES = new Set(
  pricingData
    .filter(p => p && p.commercial_approval_state === 'COMMERCIALLY_APPROVED' && p.canonical_route)
    .map(p => p.canonical_route)
);
if (APPROVED_PRICING_ROUTES.size > 0) {
  APPROVED_PRICING_ROUTES.add('/index.html');
}

console.log('================================================================');
console.log('CRAFTEGON CCS: ASSEMBLING PUBLIC PRODUCTION RELEASE ARTIFACT');
console.log('================================================================\n');

// 1. Wipe & Recreate Target Distribution Directory
if (fs.existsSync(DIST)) {
  fs.rmSync(DIST, { recursive: true, force: true });
}
fs.mkdirSync(DIST, { recursive: true });

// 2. Strict Exclusion Configurations
const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.github',
  '.agents',
  '.antigravity',
  '.vault',
  '.vscode',
  '.system_generated',
  'portal',
  'admin',
  'src',
  'docs',
  'scripts',
  'scratch',
  'review-output',
  'audit-reports',
  'anti-slop',
  'schema',
  'dist-public'
]);

const EXCLUDED_FILES = new Set([
  'package.json',
  'package-lock.json',
  'data/pricing.json', // Internal source data; publish only after explicit commercial approval.
  'assets/images/favicon.png',
  'assets/images/favicon.ico',
  'assets/images/favicon-16x16.png',
  'assets/images/favicon-32x32.png',
  'MERGE_BLUEPRINT.md',
  'ARCHITECTURE_MANIFEST.md',
  'DESIGN.md',
  'README.md',
  '.commit-msg.txt',
  '.gitignore',
  'screenshot.png',
  '_redirects',
  '_headers',
  'robots.txt',
  'sitemap.xml',
  'build-manifest.json',
  'regulatory-claims.json'
]);

const EXCLUDED_FILE_PATTERNS = [
  /^\.env/i,
  /\.log$/i,
  /\.sqlite$/i,
  /\.db$/i,
  /\.pem$/i,
  /\.key$/i,
  /\.bak$/i,
  /\.schema\.json$/i,
  /portal\.css$/i
];

function shouldExclude(relPath) {
  const normalized = relPath.replace(/\\/g, '/');
  const segments = normalized.split('/');
  if (normalized === 'data/pricing.json') return true;
  if (normalized === 'functions/api/v1/portal' || normalized.startsWith('functions/api/v1/portal/')) return true;
  
  // Check directory exclusion
  for (const seg of segments) {
    if (EXCLUDED_DIRS.has(seg)) return true;
  }
  
  // Check backup directory in data
  if (normalized.startsWith('data/backups/')) return true;

  const base = path.basename(relPath);
  if (EXCLUDED_FILES.has(base)) return true;

  for (const pattern of EXCLUDED_FILE_PATTERNS) {
    if (pattern.test(base)) return true;
  }

  return false;
}

// 3. Pre-load and prepare canonical components for Static Site Pre-rendering (SSG)
const rawNavbar = fs.readFileSync(path.join(ROOT, 'components', 'navbar.html'), 'utf8');
const rawFooter = fs.readFileSync(path.join(ROOT, 'components', 'footer.html'), 'utf8');

function cleanPortalLinks(raw) {
  return raw
    .replace(/<a\s+href="\/portal\/dashboard\.html"\s+class="if-btn-secondary\s+portal-nav-link".*?>[\s\S]*?<\/a>/gi, 
      '<a href="/services/" class="if-btn-secondary" title="Universal Services Directory">Services</a>')
    .replace(/href=["']\/portal\/entity-search\.html["']/g, 'href="/search/index.html"')
    .replace(/href=["']\/portal\/dashboard\.html["']/g, 'href="/services/roc-annual-compliance.html"')
    .replace(/href=["']\/portal\/subscription\.html["']/g, 'href="/conversion/retainer-desk.html"')
    .replace(/href=["']\/portal\/?["']/g, 'href="/services/"')
    .replace(/href=["']\/admin\/?.*?["']/g, 'href="/404.html"');
}

const ssgNavbar = cleanPortalLinks(rawNavbar);
const ssgFooter = cleanPortalLinks(rawFooter);


/**
 * Remove unapproved commercial prices from the public artifact.
 * Source HTML remains intact for internal review; public output uses enquiry CTAs
 * until the business owner records formal approval in the commercial register.
 */
function sanitizePublicCommercialPricing(html, relPath) {
  let maskedElements = 0;
  let strippedStructuredData = 0;
  const routeKey = '/' + String(relPath || '').replace(/^\/+/, '');
  if (APPROVED_PRICING_ROUTES.has(routeKey)) {
    return { html, maskedElements, strippedStructuredData };
  }

  html = html.replace(/<(span|div)\b(?=[^>]*\bclass=(["'])[^"']*\b(?:fasttrack-price|sublink-tag|if-pricing-price)\b[^"']*\2)[^>]*>([\s\S]*?)<\/\1>/gi,
    (match, tag, quote, inner) => {
      const isExplicitPriceCard = /\bclass=(["'])[^"']*\bif-pricing-price\b[^"']*\1/i.test(match.slice(0, match.indexOf('>') + 1));
      const containsCurrencyAmount = /₹|\bINR\s*[\d,]+|[\d,]+(?:\.\d{1,2})?\s*INR/i.test(inner);
      if (!isExplicitPriceCard && !containsCurrencyAmount) return match;

      maskedElements++;
      const openingTag = match.slice(0, match.indexOf('>') + 1);
      return openingTag + 'Request quote</' + tag + '>';
    }
  );

  html = html.replace(
    /(<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>)([\s\S]*?)(<\/script>)/gi,
    (match, opening, jsonText, closing) => {
      let data;
      try {
        data = JSON.parse(jsonText);
      } catch (error) {
        throw new Error('Cannot safely sanitize malformed JSON-LD in ' + relPath + ': ' + error.message);
      }

      let removed = 0;
      function stripCommercialOfferData(value) {
        if (Array.isArray(value)) {
          value.forEach(stripCommercialOfferData);
          return;
        }
        if (!value || typeof value !== 'object') return;

        for (const key of Object.keys(value)) {
          if (key === 'offers' || key === 'hasOfferCatalog' || key === 'price' || key === 'priceCurrency') {
            delete value[key];
            removed++;
          } else {
            stripCommercialOfferData(value[key]);
          }
        }
      }

      stripCommercialOfferData(data);
      if (!removed) return match;
      strippedStructuredData += removed;
      return opening + JSON.stringify(data, null, 2) + closing;
    }
  );

  return { html, maskedElements, strippedStructuredData };
}

function minifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([\{\};:,])\s*/g, '$1')
    .replace(/;\}/g, '}')
    .replace(/@media\s+not\(/gi, '@media not (')
    .replace(/@supports\s+not\(/gi, '@supports not (')
    .replace(/\band\(/g, 'and (')
    .replace(/\bor\(/g, 'or (')
    .trim();
}

function minifyJS(js) {
  // Strip block comments
  let text = js.replace(/\/\*[\s\S]*?\*\//g, '');
  // Line-by-line whitespace & full-line comment stripping (preserves ASI and line breaks)
  const lines = text.split('\n');
  const out = [];
  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) continue;
    out.push(trimmed);
  }
  const minified = out.join('\n');
  // ES modules (e.g. Cloudflare Pages Functions) intentionally use top-level import/export
  // and cannot be validated via new Function(); keep original source cleanly.
  if (/^\s*(?:export|import)\b/m.test(minified)) {
    return js;
  }
  // Syntax safety check
  try {
    new Function(minified);
    return minified;
  } catch (err) {
    console.warn('  ⚠️ Minification syntax warning, keeping original:', err.message);
    return js;
  }
}

// 4. Recursive Copy with Exclusion, Sanitization & Pre-rendering
const includedFiles = [];
let sanitizedLinksCount = 0;
let preRenderedPagesCount = 0;
let sanitizedCommercialPriceElementsCount = 0;
let sanitizedCommercialStructuredDataCount = 0;

function copyAndSanitize(srcDir, destDir, currentRel = '') {
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  const entries = fs.readdirSync(srcDir);
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry);
    const destPath = path.join(destDir, entry);
    const relPath = currentRel ? path.join(currentRel, entry) : entry;
    const relPosix = relPath.replace(/\\/g, '/');

    if (shouldExclude(relPosix)) {
      continue;
    }

    const stat = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      copyAndSanitize(srcPath, destPath, relPath);
    } else {
      let content = fs.readFileSync(srcPath);
      const ext = path.extname(srcPath).toLowerCase();

      // Text-based file sanitization & optimization
      if (ext === '.html' || ext === '.js' || ext === '.css' || ext === '.json') {
        let text = content.toString('utf8');
        const originalText = text;

        // Theme CSS: strip portal.css import
        if (relPosix === 'assets/css/theme.css') {
          text = text.replace(/@import\s+url\(['"]?\/assets\/css\/portal\.css['"]?\);?/g, '/* portal.css excluded from public build */');
        }

        // HTML Processing: SSG Pre-rendering & Portal link sanitization
        if (ext === '.html') {
          // Pre-render Navbar and Footer into empty containers (skips component fragments themselves)
          if (relPosix !== 'components/navbar.html' && relPosix !== 'components/footer.html') {
            if (/<div\s+id=["'](?:global-navbar|global-header)["']\s*>\s*<\/div>/i.test(text)) {
              text = text.replace(/<div\s+id=["'](?:global-navbar|global-header)["']\s*>\s*<\/div>/gi, () => {
                preRenderedPagesCount++;
                return `<div id="global-navbar">\n${ssgNavbar}\n</div>`;
              });
            }
            text = text.replace(/<div\s+id=["']global-footer["']\s*>\s*<\/div>/gi, () => {
              return `<div id="global-footer">\n${ssgFooter}\n</div>`;
            });
          }

          // Ensure <main> has id="main-content" for accessibility skip link
          if (!text.includes('id="main-content"') && !text.includes("id='main-content'")) {
            text = text.replace(/<main(\b[^>]*)>/i, (m, attrs) => `<main id="main-content"${attrs}>`);
          }

          // Clean portal header button across any HTML page
          text = text.replace(/<a\s+href="\/portal\/dashboard\.html"\s+class="if-btn-secondary\s+portal-nav-link".*?>[\s\S]*?<\/a>/gi, () => {
            sanitizedLinksCount++;
            return '<a href="/services/" class="if-btn-secondary" title="Universal Services Directory">Services</a>';
          });

          // Replace entity search portal link with public search
          text = text.replace(/href=["']\/portal\/entity-search\.html["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/search/index.html"';
          });
          // Replace portal dashboard link with public RoC compliance service
          text = text.replace(/href=["']\/portal\/dashboard\.html["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/services/roc-annual-compliance.html"';
          });
          // Replace portal subscription link with public retainer desk
          text = text.replace(/href=["']\/portal\/subscription\.html["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/conversion/retainer-desk.html"';
          });
          // Replace generic portal root with public services directory
          text = text.replace(/href=["']\/portal\/?["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/services/"';
          });
          // Replace any admin links with 404
          text = text.replace(/href=["']\/admin\/?.*?["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/404.html"';
          });
          // Replace render-blocking external Google Fonts tags with non-blocking same-origin WOFF2 preloads (served via tokens.css)
          text = text
            .replace(/^\s*<!-- Google Fonts Preconnect[^>]*-->\r?\n/gim, '')
            .replace(/^\s*<link[^>]*href=["']https:\/\/fonts\.g(?:oogleapis|static)\.com[^"']*["'][^>]*>\r?\n?/gim, (match) => {
              if (/fonts\.googleapis\.com\/css2/i.test(match)) {
                return '  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin.woff2" crossorigin>\n  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/plus-jakarta-sans-latin.woff2" crossorigin>\n  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/jetbrains-mono-latin.woff2" crossorigin>\n';
              }
              return '';
            });

          // Upgrade editorial JPG illustrations to <picture> with sibling WebP source when available
          // Skip segments already wrapped inside an existing <picture>...</picture> block safely per image
          {
            const parts = text.split(/(<picture\b[\s\S]*?<\/picture>)/gi);
            text = parts.map((segment) => {
              if (/^<picture\b/i.test(segment)) return segment;
              return segment.replace(
                /<img\b([^>]*)\bsrc=(["'])(\/assets\/images\/(?:kerala-advisory-workspace|bundles\/[^"']+|desks\/[^"']+)\.jpg)\2([^>]*)>/gi,
                (fullImg, pre, quote, jpgSrc, post) => {
                  const webpSrc = jpgSrc.replace(/\.jpg$/i, '.webp');
                  const webpDiskPath = path.join(ROOT, webpSrc.replace(/^\/+/, ''));
                  if (!fs.existsSync(webpDiskPath)) return fullImg;
                  const normalizedImg = `<img${pre}src=${quote}${jpgSrc}${quote}${post}>`
                    .replace(/\bwidth=["']1600["']\s+height=["']900["']/i, 'width="1024" height="576"');
                  return `<picture><source srcset="${webpSrc}" type="image/webp">${normalizedImg}</picture>`;
                }
              );
            }).join('');
          }

          // Defer local /assets/js/* scripts safely on pages where no synchronous inline script depends on them before DOMContentLoaded
          const firstJsIdx = text.search(/<script\b[^>]*\bsrc=["']\/assets\/js\//i);
          if (firstJsIdx !== -1) {
            const afterJs = text.slice(firstJsIdx);
            const trailingInlines = [...afterJs.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)]
              .map(m => m[1].trim())
              .filter(Boolean);
            const safeToDefer = trailingInlines.length === 0 || trailingInlines.every(body => /DOMContentLoaded/.test(body));
            if (safeToDefer) {
              text = text.replace(/<script\b([^>]*\bsrc=["']\/assets\/js\/[^"']+["'][^>]*)><\/script>/gi, (m, attrs) => {
                if (/\b(?:defer|async)\b/i.test(attrs) || /\btype=["']module["']/i.test(attrs)) return m;
                return `<script${attrs} defer></script>`;
              });
            }
          }

          // Mask hard-coded, unapproved service prices in the public artifact.
          // Statutory amounts in explanatory content are intentionally preserved.
          const commercialPricing = sanitizePublicCommercialPricing(text, relPosix);
          text = commercialPricing.html;
          sanitizedCommercialPriceElementsCount += commercialPricing.maskedElements;
          sanitizedCommercialStructuredDataCount += commercialPricing.strippedStructuredData;
        }

        // JS Processing: Sanitize residual portal links & Minify
        if (ext === '.js') {
          text = text.replace(/href=["']\/portal\/entity-search\.html["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/search/index.html"';
          });
          text = text.replace(/href=["']\/portal\/dashboard\.html["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/services/roc-annual-compliance.html"';
          });
          text = text.replace(/href=["']\/portal\/subscription\.html["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/conversion/retainer-desk.html"';
          });
          text = text.replace(/href=["']\/portal\/?["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/services/"';
          });
          text = text.replace(/href=["']\/admin\/?.*?["']/g, () => {
            sanitizedLinksCount++;
            return 'href="/404.html"';
          });

          text = minifyJS(text);
        }

        // CSS Processing: Minify
        if (ext === '.css') {
          text = minifyCSS(text);
        }

        if (text !== originalText) {
          content = Buffer.from(text, 'utf8');
        }
      }

      fs.writeFileSync(destPath, content);
      includedFiles.push({
        path: relPosix,
        size: content.length,
        ext: ext || 'none'
      });
    }
  }
}

// Execute File Assembly
copyAndSanitize(ROOT, DIST);
console.log('Masked ' + sanitizedCommercialPriceElementsCount + ' unapproved commercial price elements and removed ' + sanitizedCommercialStructuredDataCount + ' structured-data price/offer fields from the public artifact.');

// 3a. Align all public HTML canonicals, OG URLs, JSON-LD URLs, internal links, JS route maps & llms manifests
//     to Cloudflare Pages' clean extensionless 200 OK canonical URLs (eliminating .html -> 308 redirect hops).
function toCanonicalPublicUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('?') || trimmed.startsWith('//')) return rawUrl;

  let origin = '';
  let rest = '';
  if (trimmed.startsWith('https://ccs.craftegon.com')) {
    origin = 'https://ccs.craftegon.com';
    rest = trimmed.slice(origin.length) || '/';
  } else if (trimmed.startsWith('/')) {
    rest = trimmed;
  } else {
    return rawUrl;
  }

  const sepIdx = rest.search(/[?#]/);
  let p = sepIdx === -1 ? rest : rest.slice(0, sepIdx);
  const suffix = sepIdx === -1 ? '' : rest.slice(sepIdx);

  if (
    p.startsWith('/assets/') ||
    p.startsWith('/api/') ||
    p.startsWith('/functions/') ||
    p.startsWith('/data/') ||
    p === '/sw.js' ||
    p === '/robots.txt' ||
    p === '/sitemap.xml' ||
    p === '/llms.txt' ||
    p === '/llms-full.txt' ||
    p === '/site.webmanifest' ||
    p.startsWith('/favicon') ||
    p.startsWith('/apple-touch-icon') ||
    /\.(?:css|js|json|png|jpg|jpeg|webp|svg|woff2?|ico|txt|xml|webmanifest)$/i.test(p)
  ) {
    return rawUrl;
  }

  if (p === '/index.html') {
    p = '/';
  } else if (/^\/services(?:\.html|\/index\.html|\/)?$/i.test(p)) {
    p = '/services/';
  } else if (/^\/(search|conversion|verticals|categories|knowledge)(?:\/index\.html)?$/i.test(p)) {
    p = '/' + p.split('/').filter(Boolean)[0] + '/';
  } else if (/\/index\.html$/i.test(p)) {
    p = p.slice(0, -'index.html'.length);
  } else if (/\.html$/i.test(p)) {
    p = p.slice(0, -5);
  }

  return origin + p + suffix;
}

(function canonicalizePublicDistribution() {
  let canonicalHtmlUpdates = 0;

  // Rewrite canonical tags, social URLs, JSON-LD URLs, and internal <a href> / <form action> across dist HTML
  for (const item of includedFiles) {
    if (item.ext !== '.html') continue;
    const htmlPath = path.join(DIST, item.path);
    const orig = fs.readFileSync(htmlPath, 'utf8');
    let next = orig;

    next = next.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, (tag) =>
      tag.replace(/(\bhref=["'])([^"']+)(["'])/i, (m, pre, val, q) => pre + toCanonicalPublicUrl(val) + q)
    );
    next = next.replace(/<meta\b[^>]*\b(?:property=["']og:url["']|name=["']twitter:url["'])[^>]*>/gi, (tag) =>
      tag.replace(/(\bcontent=["'])([^"']+)(["'])/i, (m, pre, val, q) => pre + toCanonicalPublicUrl(val) + q)
    );
    next = next.replace(/(<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (full, open, body, close) => {
      try {
        const parsed = JSON.parse(body);
        const transformNode = (val) => {
          if (typeof val === 'string') {
            return val.startsWith('https://ccs.craftegon.com') ? toCanonicalPublicUrl(val) : val;
          }
          if (Array.isArray(val)) return val.map(transformNode);
          if (val && typeof val === 'object') {
            const out = {};
            for (const [k, v] of Object.entries(val)) {
              out[k] = transformNode(v);
            }
            return out;
          }
          return val;
        };
        return open + JSON.stringify(transformNode(parsed), null, 2) + close;
      } catch (_) {
        return full;
      }
    });
    next = next.replace(/(<(?:a|form)\b[^>]*?\b(?:href|action)=["'])([^"']+)(["'])/gi, (m, pre, val, q) =>
      pre + toCanonicalPublicUrl(val) + q
    );

    if (next !== orig) {
      fs.writeFileSync(htmlPath, next, 'utf8');
      item.size = Buffer.byteLength(next, 'utf8');
      canonicalHtmlUpdates++;
    }
  }

  // Rewrite extensionless route strings inside dist JS modules (skip root sw.js)
  for (const item of includedFiles) {
    if (item.ext !== '.js' || !item.path.startsWith('assets/js/')) continue;
    const jsPath = path.join(DIST, item.path);
    const orig = fs.readFileSync(jsPath, 'utf8');
    const next = orig.replace(
      /((?:https:\/\/ccs\.craftegon\.com)?\/(?:index|about|contact|services|search|conversion|bundles|categories|verticals|knowledge|locations|legal)(?:\/[A-Za-z0-9_${}.\-]*)*\.html)(?=[?#"'\`\s])/g,
      (match) => toCanonicalPublicUrl(match)
    );
    if (next !== orig) {
      fs.writeFileSync(jsPath, next, 'utf8');
      item.size = Buffer.byteLength(next, 'utf8');
    }
  }

  // Rewrite URLs inside dist llms.txt & llms-full.txt to clean extensionless 200 canonicals
  for (const txtName of ['llms.txt', 'llms-full.txt']) {
    const txtPath = path.join(DIST, txtName);
    if (!fs.existsSync(txtPath)) continue;
    const orig = fs.readFileSync(txtPath, 'utf8');
    const next = orig.replace(
      /https:\/\/ccs\.craftegon\.com(?:\/[A-Za-z0-9_.\-\/]*)?\.html(?=[?#)\]\s"'`]|$)/gi,
      (match) => toCanonicalPublicUrl(match)
    );
    if (next !== orig) {
      fs.writeFileSync(txtPath, next, 'utf8');
      const entry = includedFiles.find(f => f.path === txtName);
      if (entry) entry.size = Buffer.byteLength(next, 'utf8');
    }
  }

  console.log(`✅ Public Canonical URL Alignment: normalized ${canonicalHtmlUpdates} HTML pages, JS routes & GEO manifests`);
})();

// 3b. Bundle synchronous /assets/css/* stylesheet chains per HTML template & minify inline <style>
function optimizeHomepageStylesheets(html, bundledCss) {
  const ALLOWED_EXACT = new Set([
    ':root', '*', '*,*::before,*::after', '*, *::before, *::after', 'html', 'body', 'main',
    'h1', 'p', 'a', 'img', 'svg', 'button', 'input'
  ]);
  const ALLOWED_PREFIXES = [
    '.skip-link', '.if-header', '.if-brand', '.brand-', '.if-nav',
    '.if-header-actions', '.portal-nav-link', '.if-mobile-toggle',
    '.universal-search', '.if-btn-', '.btn',
    '.hero-editorial', '.hero-eyebrow', '.hero-headline', '.hero-lead',
    '.hero-unified-search', '.unified-search', '.hero-search-', '.search-pill',
    '.hero-actions-group', '.hero-trust-strip', '.trust-item',
    '.hero-advisory-panel', '.hero-advisory-', '.hero-panel-',
    '.hero-channels', '.channels-', '.if-mobile-bottom-bar', '.dock-btn'
  ];
  const DENY_CRIT = ['dropdown', 'mobile-drawer', 'hero-3d', 'if-footer', ':hover', ':focus-within', 'wizard'];

  // Gather live homepage HTML + interactive homepage JS tokens so dead subpage CSS is excluded from homepage bundle
  const liveTokens = new Set((html.match(/[A-Za-z_-][A-Za-z0-9_-]*/g) || []));
  for (const jsRel of [
    'assets/js/navigation.js',
    'assets/js/entity-wizard.js',
    'assets/js/home-controls.js',
    'assets/js/forms.js',
    'assets/js/service-search.js'
  ]) {
    const jsPath = path.join(ROOT, jsRel);
    if (fs.existsSync(jsPath)) {
      const jsSrc = fs.readFileSync(jsPath, 'utf8');
      for (const tok of (jsSrc.match(/[A-Za-z_-][A-Za-z0-9_-]*/g) || [])) liveTokens.add(tok);
    }
  }
  for (const dyn of [
    'active', 'is-active', 'is-open', 'is-closed', 'open', 'visible', 'mobile-nav-open',
    'mobile-nav-closing', 'nav-search-hidden', 'nav-search-visible', 'scrolled',
    'is-revealed', 'reveal-on-scroll', 'has-error', 'is-invalid', 'is-valid',
    'if-field-error', 'if-err-text', 'if-form-alert', 'if-qualifier-row',
    'preliminary-audit', 'ai-audit-container', 'ccs-draft-notice',
    'front-search-result-item', 'front-result-title', 'front-result-meta', 'is-excluded'
  ]) liveTokens.add(dyn);

  function splitTopBlocks(css) {
    const blocks = [];
    let i = 0;
    const n = css.length;
    while (i < n) {
      while (i < n && /\s/.test(css[i])) i++;
      if (i >= n) break;
      const start = i;
      let inStr = '';
      while (i < n) {
        const ch = css[i];
        if (inStr) {
          if (ch === '\\') { i += 2; continue; }
          if (ch === inStr) inStr = '';
          i++; continue;
        }
        if (ch === '"' || ch === "'") { inStr = ch; i++; continue; }
        if (ch === '{') {
          const hdr = css.slice(start, i).trim();
          let depth = 1;
          i++;
          const bodyStart = i;
          while (i < n && depth > 0) {
            const c2 = css[i];
            if (inStr) {
              if (c2 === '\\') { i += 2; continue; }
              if (c2 === inStr) inStr = '';
              i++; continue;
            }
            if (c2 === '"' || c2 === "'") { inStr = c2; i++; continue; }
            if (c2 === '{') depth++;
            else if (c2 === '}') depth--;
            i++;
          }
          blocks.push({ header: hdr, body: css.slice(bodyStart, i - 1), raw: css.slice(start, i) });
          break;
        }
        if (ch === ';') {
          i++;
          break;
        }
        i++;
      }
    }
    return blocks;
  }

  function splitCommaSels(h) {
    const sels = [];
    let cur = '', dp = 0, db = 0;
    for (const ch of h) {
      if (ch === '(') dp++;
      else if (ch === ')') dp = Math.max(0, dp - 1);
      else if (ch === '[') db++;
      else if (ch === ']') db = Math.max(0, db - 1);
      if (ch === ',' && dp === 0 && db === 0) {
        if (cur.trim()) sels.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) sels.push(cur.trim());
    return sels;
  }

  function isLiveHomeSel(sel) {
    const clean = sel.replace(/::?[A-Za-z0-9_-]+(?:\([^)]*\))?/g, '').replace(/\[[^\]]*\]/g, '').trim();
    const classes = [...clean.matchAll(/\.([A-Za-z_-][A-Za-z0-9_-]*)/g)].map(m => m[1]);
    const ids = [...clean.matchAll(/#([A-Za-z_-][A-Za-z0-9_-]*)/g)].map(m => m[1]);
    for (const c of classes) {
      if (!liveTokens.has(c) && !c.startsWith('search-') && !c.startsWith('front-search-') && !c.startsWith('front-result-')) return false;
    }
    for (const idn of ids) {
      if (!liveTokens.has(idn)) return false;
    }
    return true;
  }

  function isCritSel(sel) {
    const s = sel.trim();
    if (!s || DENY_CRIT.some(d => s.includes(d))) return false;
    if (ALLOWED_EXACT.has(s)) return true;
    const clean = s.replace(/::?[A-Za-z0-9_-]+(?:\([^)]*\))?/g, '').replace(/\[[^\]]*\]/g, '').trim();
    const classes = [...clean.matchAll(/\.([A-Za-z_-][A-Za-z0-9_-]*)/g)].map(m => '.' + m[1]);
    const ids = [...clean.matchAll(/#([A-Za-z_-][A-Za-z0-9_-]*)/g)].map(m => m[1]);
    if (ids.length && !classes.length) {
      return ids.some(id => id === 'hero' || id === 'hero-title' || id === 'hero-unified-search-form' || id === 'mobile-sticky-dock');
    }
    if (!classes.length) return ALLOWED_EXACT.has(s);
    return classes.every(c => ALLOWED_PREFIXES.some(p => c.startsWith(p)));
  }

  function splitCritAndRest(css) {
    const critOut = [], restOut = [];
    for (const blk of splitTopBlocks(css)) {
      const h = blk.header;
      if (h.startsWith('@media')) {
        if (h.includes('print')) { restOut.push(blk.raw); continue; }
        const sub = splitCritAndRest(blk.body);
        if (sub.crit) critOut.push(`${h}{${sub.crit}}`);
        if (sub.rest) restOut.push(`${h}{${sub.rest}}`);
      } else if (h.startsWith('@supports') || h.startsWith('@layer')) {
        const sub = splitCritAndRest(blk.body);
        if (sub.crit) critOut.push(`${h}{${sub.crit}}`);
        if (sub.rest) restOut.push(`${h}{${sub.rest}}`);
      } else if (h.startsWith('@font-face')) {
        critOut.push(blk.raw);
      } else if (h.startsWith('@')) {
        restOut.push(blk.raw);
      } else {
        const liveSels = splitCommaSels(h).filter(isLiveHomeSel);
        if (!liveSels.length) continue;
        const cSels = [], rSels = [];
        for (const s of liveSels) {
          if (isCritSel(s)) cSels.push(s);
          else rSels.push(s);
        }
        if (cSels.length) critOut.push(`${cSels.join(',')}{${blk.body}}`);
        if (rSels.length) restOut.push(`${rSels.join(',')}{${blk.body}}`);
      }
    }
    return { crit: critOut.join(''), rest: restOut.join('') };
  }

  const res = splitCritAndRest(bundledCss);
  const preHideCrit = '.if-dropdown-content,.if-mobile-drawer,.if-mobile-backdrop{display:none}#kerala-bundles,#four-stage-lifecycle,#fee-estimator,#entity-selector,#practice-areas,#consultation-cta{contain:layout style}#kerala-bundles,#four-stage-lifecycle,#fee-estimator,#entity-selector,#practice-areas,#founder-faqs,.if-footer{content-visibility:auto;contain-intrinsic-size:auto 560px}';
  return { critCss: minifyCSS(res.crit) + preHideCrit, restCss: minifyCSS(res.rest) };
}

(function bundlePublicPageStylesheets() {
  const createdPacks = new Set();
  fs.mkdirSync(path.join(DIST, 'assets', 'rev', 'css'), { recursive: true });
  const cssLinkRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']\/assets\/css\/([^"'?]+\.css)(?:\?[^"']*)?["'][^>]*>/gi;
  for (const item of includedFiles) {
    if (item.ext !== '.html') continue;
    const htmlPath = path.join(DIST, item.path);
    let html = fs.readFileSync(htmlPath, 'utf8');
    let changed = false;

    // Minify inline <style> blocks cleanly
    html = html.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, open, body, close) => {
      const minified = minifyCSS(body);
      if (minified !== body) changed = true;
      return open + minified + close;
    });

    const headEnd = html.search(/<\/head>/i);
    if (headEnd !== -1) {
      const head = html.slice(0, headEnd);
      const matches = [...head.matchAll(cssLinkRe)].filter(m => !/\bmedia\s*=/i.test(m[0]) && m[1] !== 'chat-widget.css');
      if (matches.length >= 2) {
        const cssNames = matches.map(m => m[1]);
        const parts = [];
        let allExist = true;
        for (const name of cssNames) {
          const fp = path.join(DIST, 'assets', 'css', name);
          if (!fs.existsSync(fp)) { allExist = false; break; }
          parts.push(fs.readFileSync(fp, 'utf8'));
        }
        if (allExist) {
          const bundledCss = parts.join('\n');
          if (item.path === 'index.html') {
            const { critCss, restCss } = optimizeHomepageStylesheets(html, bundledCss);
            const restHash = crypto.createHash('sha256').update(restCss).digest('hex').slice(0, 10);
            const restName = `pack-home-${restHash}.css`;
            const restRel = `assets/rev/css/${restName}`;
            const restDest = path.join(DIST, restRel);
            fs.writeFileSync(restDest, restCss, 'utf8');
            createdPacks.add(restName);
            includedFiles.push({ path: restRel, size: Buffer.byteLength(restCss, 'utf8'), ext: '.css' });

            let newHead = head;
            let inserted = false;
            const fontPreloads = '<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/plus-jakarta-sans-latin.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin.woff2" crossorigin>';
            for (const m of matches) {
              if (!inserted) {
                const nonBlockingTag = `${fontPreloads}<style id="ccs-critical-css">${critCss}</style><link rel="stylesheet" media="print" data-async-css="900" id="ccs-main-pack" href="/${restRel}"><script src="/assets/js/ccs-style-loader.js" defer></script><noscript><link rel="stylesheet" href="/${restRel}"></noscript>`;
                newHead = newHead.replace(m[0], nonBlockingTag);
                inserted = true;
              } else {
                newHead = newHead.replace(new RegExp('[ \\t]*' + m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\r?\\n?'), '');
              }
            }
            html = newHead + html.slice(headEnd);
            changed = true;
          } else {
            const hash = crypto.createHash('sha256').update(bundledCss).digest('hex').slice(0, 10);
            const packName = `pack-${hash}.css`;
            const packRel = `assets/rev/css/${packName}`;
            const packDest = path.join(DIST, packRel);
            if (!createdPacks.has(packName)) {
              fs.writeFileSync(packDest, bundledCss, 'utf8');
              createdPacks.add(packName);
              includedFiles.push({ path: packRel, size: Buffer.byteLength(bundledCss, 'utf8'), ext: '.css' });
            }
            let newHead = head;
            let inserted = false;
            for (const m of matches) {
              if (!inserted) {
                newHead = newHead.replace(m[0], `<link rel="stylesheet" href="/${packRel}">`);
                inserted = true;
              } else {
                newHead = newHead.replace(new RegExp('[ \\t]*' + m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\r?\\n?'), '');
              }
            }
            html = newHead + html.slice(headEnd);
            changed = true;
          }
        }
      }
      // Non-blocking chat-widget.css load on pages declaring it statically (e.g. bundles)
      const curHeadEnd = html.search(/<\/head>/i);
      if (curHeadEnd !== -1) {
        const curHead = html.slice(0, curHeadEnd);
        const nextHead = curHead.replace(
          /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](\/assets\/css\/chat-widget\.css(?:\?[^"']*)?)["'][^>]*>/i,
          (full, href) => /\bmedia\s*=/i.test(full)
            ? full
            : `<link rel="stylesheet" media="print" data-async-css="1200" id="ccs-chat-css" href="${href}"><script src="/assets/js/ccs-style-loader.js" defer></script><noscript><link rel="stylesheet" href="${href}"></noscript>`
        );
        if (nextHead !== curHead) {
          html = nextHead + html.slice(curHeadEnd);
          changed = true;
        }
      }
    }

    if (changed) {
      fs.writeFileSync(htmlPath, html, 'utf8');
      item.size = Buffer.byteLength(html, 'utf8');
    }
  }
  console.log(`✅ Bundled Stylesheet Packs: ${createdPacks.size} shared CSS bundles generated`);
})();

// 3c. Fingerprint CSS/JS assets into /assets/rev/ (immutable caching) & compile precache /sw.js
(function fingerprintAssetsAndBuildServiceWorker() {
  const revRoot = path.join(DIST, 'assets', 'rev');
  const revCssDir = path.join(revRoot, 'css');
  const revJsDir = path.join(revRoot, 'js');
  fs.mkdirSync(revCssDir, { recursive: true });
  fs.mkdirSync(revJsDir, { recursive: true });

  const assetMap = new Map();
  const removedRelPaths = new Set();

  function hashBuffer(buf) {
    return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
  }

  function walkRelFiles(baseDir, subRel = '') {
    const abs = subRel ? path.join(baseDir, subRel) : baseDir;
    if (!fs.existsSync(abs)) return [];
    const out = [];
    for (const entry of fs.readdirSync(abs)) {
      const rel = subRel ? `${subRel}/${entry}` : entry;
      const full = path.join(baseDir, rel);
      if (fs.statSync(full).isDirectory()) {
        out.push(...walkRelFiles(baseDir, rel));
      } else {
        out.push(rel.replace(/\\/g, '/'));
      }
    }
    return out;
  }

  function rewriteAssetLiterals(srcText, map) {
    return srcText.replace(/\/assets\/(?:css|js)\/[A-Za-z0-9_.\-\/]+\.(?:css|js)(?:\?[^"'`\s)]*)?/g, (match) => {
      const baseOnly = match.split('?')[0];
      return map.get(baseOnly) || match;
    });
  }

  // Step A: Fingerprint all standalone CSS under assets/css/ into assets/rev/css/
  const cssBaseDir = path.join(DIST, 'assets', 'css');
  for (const rel of walkRelFiles(cssBaseDir)) {
    const full = path.join(cssBaseDir, rel);
    const buf = fs.readFileSync(full);
    const hash = hashBuffer(buf);
    const ext = path.extname(rel);
    const revRel = rel.slice(0, -ext.length) + `.${hash}${ext}`;
    const revFull = path.join(revCssDir, revRel);
    fs.mkdirSync(path.dirname(revFull), { recursive: true });
    fs.writeFileSync(revFull, buf);
    const origUrl = `/assets/css/${rel}`;
    const revUrl = `/assets/rev/css/${revRel}`;
    assetMap.set(origUrl, revUrl);
    includedFiles.push({ path: `assets/rev/css/${revRel}`, size: buf.length, ext: '.css' });
    fs.unlinkSync(full);
    removedRelPaths.add(`assets/css/${rel}`);
  }

  // Step B: Rewrite CSS literals inside all JS files, then topologically hash JS:
  // Layer 1 (leaves) -> Layer 2 (service-search.js) -> Layer 3 (navigation.js)
  const jsBaseDir = path.join(DIST, 'assets', 'js');
  const allJsRels = walkRelFiles(jsBaseDir);
  const orderedLoaders = ['service-search.js', 'navigation.js'].filter(r => allJsRels.includes(r));
  const loaderJsRels = new Set(orderedLoaders);
  const leafJsRels = allJsRels.filter(r => !loaderJsRels.has(r));
  const rootJsRels = orderedLoaders;

  for (const rel of leafJsRels) {
    const full = path.join(jsBaseDir, rel);
    const updated = rewriteAssetLiterals(fs.readFileSync(full, 'utf8'), assetMap);
    const buf = Buffer.from(updated, 'utf8');
    const hash = hashBuffer(buf);
    const ext = path.extname(rel);
    const revRel = rel.slice(0, -ext.length) + `.${hash}${ext}`;
    const revFull = path.join(revJsDir, revRel);
    fs.mkdirSync(path.dirname(revFull), { recursive: true });
    fs.writeFileSync(revFull, buf);
    assetMap.set(`/assets/js/${rel}`, `/assets/rev/js/${revRel}`);
    includedFiles.push({ path: `assets/rev/js/${revRel}`, size: buf.length, ext: '.js' });
    fs.unlinkSync(full);
    removedRelPaths.add(`assets/js/${rel}`);
  }

  for (const rel of rootJsRels) {
    const full = path.join(jsBaseDir, rel);
    const updated = rewriteAssetLiterals(fs.readFileSync(full, 'utf8'), assetMap);
    const buf = Buffer.from(updated, 'utf8');
    const hash = hashBuffer(buf);
    const ext = path.extname(rel);
    const revRel = rel.slice(0, -ext.length) + `.${hash}${ext}`;
    const revFull = path.join(revJsDir, revRel);
    fs.mkdirSync(path.dirname(revFull), { recursive: true });
    fs.writeFileSync(revFull, buf);
    assetMap.set(`/assets/js/${rel}`, `/assets/rev/js/${revRel}`);
    includedFiles.push({ path: `assets/rev/js/${revRel}`, size: buf.length, ext: '.js' });
    fs.unlinkSync(full);
    removedRelPaths.add(`assets/js/${rel}`);
  }

  // Step C: Rewrite HTML asset URLs across all dist-public/**/*.html
  for (const item of includedFiles) {
    if (item.ext !== '.html') continue;
    const htmlPath = path.join(DIST, item.path);
    const orig = fs.readFileSync(htmlPath, 'utf8');
    const next = orig.replace(
      /((?:href|src)=["'])(\/assets\/(?:css|js)\/[^"'?]+\.(?:css|js)(?:\?[^"']*)?)(["'])/gi,
      (full, prefix, urlPath, suffix) => {
        const cleanBase = urlPath.split('?')[0];
        const mapped = assetMap.get(cleanBase);
        return mapped ? `${prefix}${mapped}${suffix}` : full;
      }
    );
    if (next !== orig) {
      fs.writeFileSync(htmlPath, next, 'utf8');
      item.size = Buffer.byteLength(next, 'utf8');
    }
  }

  // Prune removed unhashed entries from includedFiles list
  for (let idx = includedFiles.length - 1; idx >= 0; idx--) {
    if (removedRelPaths.has(includedFiles[idx].path)) {
      includedFiles.splice(idx, 1);
    }
  }

  // Step D: Build lean precache list (offline workspace + core tools <= 2MB) for dist-public/sw.js
  const offlineRoutes = [
    'index.html',
    'offline.html',
    'services.html',
    'conversion/calculator.html',
    'search/index.html',
    'contact.html'
  ];
  const precacheSet = new Set([
    '/',
    '/index.html',
    '/offline.html',
    '/services.html',
    '/conversion/calculator.html',
    '/search/index.html',
    '/contact.html',
    '/site.webmanifest',
    '/assets/images/craftegon-symbol-icon.png',
    '/assets/fonts/inter-latin.woff2',
    '/assets/fonts/plus-jakarta-sans-latin.woff2',
    '/assets/fonts/jetbrains-mono-latin.woff2'
  ]);
  for (const route of offlineRoutes) {
    const fp = path.join(DIST, route);
    if (!fs.existsSync(fp)) continue;
    const html = fs.readFileSync(fp, 'utf8');
    for (const m of html.matchAll(/\/assets\/rev\/[A-Za-z0-9_.\-\/]+\.(?:css|js)/g)) {
      precacheSet.add(m[0]);
    }
  }
  // Include lazy-loaded runtime helpers used by offline calculator/guide/search
  for (const lazySrc of [
    '/assets/js/config.js',
    '/assets/js/search-index.js',
    '/assets/js/service-search.js',
    '/assets/js/chat-widget.js',
    '/assets/css/chat-widget.css'
  ]) {
    if (assetMap.get(lazySrc)) precacheSet.add(assetMap.get(lazySrc));
  }

  const swDest = path.join(DIST, 'sw.js');
  if (fs.existsSync(swDest)) {
    const precacheList = Array.from(precacheSet).filter(url => {
      const checkRel = url === '/' ? 'index.html' : url.replace(/^\/+/, '');
      return fs.existsSync(path.join(DIST, checkRel));
    });
    let swCode = fs.readFileSync(swDest, 'utf8');
    const swManifestHash = crypto.createHash('sha256').update(precacheList.join('|')).digest('hex').slice(0, 10);
    swCode = swCode.replace(/const CACHE_VERSION\s*=\s*['"][^'"]+['"];/, `const CACHE_VERSION = 'ccs-v-${swManifestHash}';`);
    const replacedSwCode = swCode.replace(
      /const PRECACHE_URLS\s*=\s*\[[\s\S]*?\];/,
      `const PRECACHE_URLS = ${JSON.stringify(precacheList)};`
    );
    if (replacedSwCode === swCode) {
      throw new Error('Failed to inject PRECACHE_URLS manifest into dist-public/sw.js');
    }
    swCode = replacedSwCode;
    fs.writeFileSync(swDest, swCode, 'utf8');
    const swItem = includedFiles.find(f => f.path === 'sw.js');
    if (swItem) swItem.size = Buffer.byteLength(swCode, 'utf8');
  }
  console.log(`✅ Hashed Assets & Offline SW: ${assetMap.size} assets fingerprinted into /assets/rev/ (${precacheSet.size} precached URLs)`);
})();

// 4. Generate Hardened Edge Routing Configuration (_redirects)
const publicRedirects = `# ==============================================================================
# CRAFTEGON CCS: HARDENED CLOUDFLARE PAGES EDGE ROUTING (_redirects)
# Production Distribution Edge Rules: Zero Internal Exposure Policy
# ==============================================================================

# 1. HARD SECURITY GATES: Internal Applications & Secrets (Return HTTP 404)
/admin*            /404.html               404
/portal*           /404.html               404
/api/v1/portal*    /404.html               404
/api/v1/portal/*   /404.html               404
/.env*             /404.html               404
/.git*             /404.html               404
/.vault*           /404.html               404
/package*.json     /404.html               404
/data/*.schema.json /404.html              404
/data/regulatory-claims.json /404.html     404
/data/backups/*    /404.html               404

# 1.1 RETIRED CATEGORY & TOOL REDIRECTS (HTTP 301)
/verticals/14-exit-insolvency*  /verticals/             301
/verticals/12-esg-csr           /verticals/12-data-privacy-tech-law 301
/verticals/12-esg-csr.html      /verticals/12-data-privacy-tech-law 301
/conversion/strike-off-checker* /services/form-stk2-strike-off 301
/conversion/trademark-search*   /services/trademark-registration 301

# 1.2 TRADEMARK SUB-SERVICE ALIASES (HTTP 301)
/services/trademark-examination* /knowledge/trademark-objection-reply-section-9-11-handbook 301
/services/trademark-opposition*  /knowledge/trademark-opposition-procedure-tm-o-handbook 301

# 2. CLEAN URL REWRITES (Status 200)
/bundles                 /bundles/clinics-diagnostics-kerala.html 200
/bundles/                /bundles/clinics-diagnostics-kerala.html 200
/bundles/*               /bundles/:splat       200
/categories              /categories/index.html  200
/categories/             /categories/index.html  200
/categories/*            /categories/:splat      200
/services                /services/index.html    200
/services/               /services/index.html    200
/services.html           /services/index.html    200
/services/*              /services/:splat        200
/verticals               /verticals/index.html   200
/verticals/              /verticals/index.html   200
/verticals/*             /verticals/:splat       200
/knowledge               /knowledge/index.html   200
/knowledge/*             /knowledge/:splat       200
/conversion              /conversion/index.html  200
/conversion/             /conversion/index.html  200
/conversion/*            /conversion/:splat      200
/legal/*                 /legal/:splat           200
/locations/*             /locations/:splat       200
/search                  /search/index.html      200
/search/                 /search/index.html      200

# 3. GLOBAL CATCH-ALL (HTTP 404 Fallback)
/*                 /404.html               404
`;

fs.writeFileSync(path.join(DIST, '_redirects'), publicRedirects, 'utf8');
includedFiles.push({ path: '_redirects', size: Buffer.byteLength(publicRedirects), ext: 'config' });

// 5. Generate Hardened Security Headers (_headers)
const publicHeaders = `/favicon.ico
  Cross-Origin-Resource-Policy: same-origin
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/favicon.png
  Cross-Origin-Resource-Policy: same-origin
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/apple-touch-icon.png
  Cross-Origin-Resource-Policy: same-origin
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/site.webmanifest
  Cross-Origin-Resource-Policy: same-origin
  Content-Type: application/manifest+json; charset=utf-8
  Cache-Control: public, max-age=86400

/llms.txt
  Cross-Origin-Resource-Policy: same-origin
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=86400

/llms-full.txt
  Cross-Origin-Resource-Policy: same-origin
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=86400

/c7a4e8d21b9f4056a2e8c1d3f5b709a2.txt
  Cross-Origin-Resource-Policy: same-origin
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=86400

/assets/images/*
  Cross-Origin-Resource-Policy: same-origin
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/assets/fonts/*
  Access-Control-Allow-Origin: *
  Cross-Origin-Resource-Policy: cross-origin
  Cache-Control: public, max-age=31536000, immutable

/assets/rev/*
  Cross-Origin-Resource-Policy: same-origin
  Cache-Control: public, max-age=31536000, immutable

/sw.js
  Cache-Control: public, max-age=0, must-revalidate

/api/*
  Vary: Origin
  Access-Control-Allow-Methods: POST, OPTIONS
  Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With

/api/v1/portal/*
  Cache-Control: no-store, no-cache, must-revalidate
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex, nofollow

/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-XSS-Protection: 1; mode=block
  X-Permitted-Cross-Domain-Policies: none
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self' https://docs.google.com https://forms.google.com https://cloudflareinsights.com; frame-src 'self' https://docs.google.com https://forms.google.com; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://docs.google.com https://forms.google.com; frame-ancestors 'none'; upgrade-insecure-requests;

/assets/css/*
  Cache-Control: public, max-age=0, must-revalidate

/assets/js/*
  Cache-Control: public, max-age=0, must-revalidate

/assets/images/*
  Cache-Control: public, max-age=86400

/assets/*
  Cache-Control: public, max-age=86400, must-revalidate

/data/*.json
  Cache-Control: public, max-age=3600, must-revalidate

/conversion/*
  Cache-Control: public, max-age=0, must-revalidate

/conversion/calculator
  Cache-Control: public, max-age=0, must-revalidate

/conversion/calculator.html
  Cache-Control: public, max-age=0, must-revalidate

/build-manifest.json
  Cache-Control: public, max-age=300
`;

fs.writeFileSync(path.join(DIST, '_headers'), publicHeaders, 'utf8');
includedFiles.push({ path: '_headers', size: Buffer.byteLength(publicHeaders), ext: 'config' });

// 6. Generate Clean Public Robots Configuration (robots.txt)
const publicRobots = `# ==============================================================================
# CRAFTEGON CORPORATE SERVICES (CCS) - ROBOTS.TXT
# Canonical Host: https://ccs.craftegon.com
# ==============================================================================
User-agent: *
Allow: /

# Exclude internal / prototype namespaces
Disallow: /admin/
Disallow: /portal/
Disallow: /api/
Disallow: /data/
Disallow: /components/
Disallow: /scripts/
Disallow: /scratch/

# Search Engine Crawlers (Microsoft Bing, Google, Yahoo, DuckDuckGo)
User-agent: Bingbot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: DuckDuckBot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: YandexBot
Allow: /
Disallow: /admin/
Disallow: /portal/

# AI Search & LLM Knowledge Crawlers (OpenAI, Perplexity, Anthropic, Apple, Cohere)
User-agent: GPTBot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: OAI-SearchBot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: PerplexityBot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: ClaudeBot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: Applebot
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: Applebot-Extended
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: Google-Extended
Allow: /
Disallow: /admin/
Disallow: /portal/

User-agent: cohere-ai
Allow: /
Disallow: /admin/
Disallow: /portal/

# Canonical Sitemap & Machine-Readable AI Knowledge Manifest (GEO)
# Index: https://ccs.craftegon.com/llms.txt
# Full Corpus: https://ccs.craftegon.com/llms-full.txt
Sitemap: https://ccs.craftegon.com/sitemap.xml
`;

fs.writeFileSync(path.join(DIST, 'robots.txt'), publicRobots, 'utf8');
includedFiles.push({ path: 'robots.txt', size: Buffer.byteLength(publicRobots), ext: '.txt' });

// 7. Generate Hardened Canonical Sitemap (sitemap.xml)
const sourceSitemapPath = path.join(ROOT, 'sitemap.xml');
let rawSitemap = fs.readFileSync(sourceSitemapPath, 'utf8');

// Strip all /portal/ and /admin/ URLs from sitemap
rawSitemap = rawSitemap.replace(/<url>\s*<loc>https:\/\/ccs\.craftegon\.com\/(?:portal|admin)\/.*?<\/loc>[\s\S]*?<\/url>/g, '');

// Ensure /contact is included
if (!rawSitemap.includes('/contact')) {
  rawSitemap = rawSitemap.replace('</urlset>', `  <url>\n    <loc>https://ccs.craftegon.com/contact</loc>\n    <lastmod>2027-01-02</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n</urlset>`);
}

// Convert every <loc> to Cloudflare's clean 200 OK canonical form and deduplicate
const seenSitemapLocs = new Set();
const canonicalUrlBlocks = [];
for (const m of rawSitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const inner = m[1];
  const locMatch = inner.match(/<loc>\s*([^<\s]+)\s*<\/loc>/);
  if (!locMatch) continue;
  const canonicalLoc = toCanonicalPublicUrl(locMatch[1]);
  if (canonicalLoc.endsWith('/404') || canonicalLoc.endsWith('/offline')) continue;
  if (seenSitemapLocs.has(canonicalLoc)) continue;
  seenSitemapLocs.add(canonicalLoc);
  canonicalUrlBlocks.push(`  <url>${inner.replace(/<loc>[\s\S]*?<\/loc>/, `<loc>${canonicalLoc}</loc>`)}  </url>`);
}

const publicSitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${canonicalUrlBlocks.join('\n')}\n</urlset>\n`;

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), publicSitemap, 'utf8');
includedFiles.push({ path: 'sitemap.xml', size: Buffer.byteLength(publicSitemap), ext: '.xml' });

// 8. Compile Comprehensive Machine-Readable Build Manifest
includedFiles.push({ path: 'build-manifest.json', size: 0, ext: '.json' });

const extCounts = {};
let totalBytes = 0;

for (const file of includedFiles) {
  extCounts[file.ext] = (extCounts[file.ext] || 0) + 1;
  totalBytes += file.size;
}

const buildManifest = {
  projectName: "CraftEgon Corporate Services (CCS)",
  buildTarget: "Cloudflare Pages Static Production Distribution",
  buildTimestamp: new Date().toISOString(),
  buildStatus: "SUCCESS",
  environment: {
    nodeVersion: process.version,
    platform: process.platform,
    sourceDirectory: ROOT,
    outputDirectory: DIST
  },
  metrics: {
    totalFilesIncluded: includedFiles.length,
    totalOutputSizeBytes: totalBytes,
    totalOutputSizeFormatted: (totalBytes / (1024 * 1024)).toFixed(2) + ' MB',
    sanitizedResidualLinksCount: sanitizedLinksCount,
    preRenderedSSGPagesCount: preRenderedPagesCount,
    filesByExtension: extCounts
  },
  excludedPaths: Array.from(EXCLUDED_DIRS).concat(Array.from(EXCLUDED_FILES)),
  includedFiles: includedFiles.map(f => ({ path: f.path, bytes: f.size }))
};

const manifestJson = JSON.stringify(buildManifest, null, 2);
fs.writeFileSync(path.join(DIST, 'build-manifest.json'), manifestJson, 'utf8');

if (!fs.existsSync(DOCS_DIR)) {
  fs.mkdirSync(DOCS_DIR, { recursive: true });
}
fs.writeFileSync(path.join(DOCS_DIR, 'build-manifest.json'), manifestJson, 'utf8');

console.log('----------------------------------------------------------------');
console.log(`✅ Build Success: ${includedFiles.length} files compiled into dist-public/`);
console.log(`✅ Total Output Size: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
console.log(`✅ Residual Links Sanitized: ${sanitizedLinksCount}`);
console.log(`✅ SSG Pre-rendered Pages: ${preRenderedPagesCount} HTML pages with inlined navbar/footer`);
console.log(`✅ Internal Tools Excluded: /portal/, /admin/, /src/, /docs/, /scripts/`);
console.log(`✅ Build Manifest Saved: dist-public/build-manifest.json`);
console.log('================================================================\n');
