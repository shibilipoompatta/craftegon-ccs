/**
 * ============================================================================
 * CRAFTEGON CCS - SEO, AEO, GEO & SITEWIDE KEYWORD DISCOVERY REGRESSION SUITE
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-public');

let passed = 0;
let failed = 0;

function check(label, cond, detail = '') {
  if (cond) {
    passed++;
    console.log(`  PASS: ${label}`);
  } else {
    failed++;
    console.error(`  FAIL: ${label}${detail ? ' -> ' + detail : ''}`);
  }
}

function getGraph(relPath) {
  const html = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  const doc = new JSDOM(html).window.document;
  const script = doc.querySelector('script[type="application/ld+json"]');
  assert.ok(script, `Missing JSON-LD in ${relPath}`);
  const data = JSON.parse(script.textContent);
  return { doc, data, graph: data['@graph'] || [data] };
}

console.log('\n================================================================');
console.log('CRAFTEGON CCS: SEO, AEO, GEO & DISCOVERY REGRESSION SUITE');
console.log('================================================================\n');

// 1. Homepage Entity, SearchAction, Speakable & FAQPage
console.log('--- 1. Homepage (index.html) AEO / GEO / CCS Entity Assertions ---');
const { doc: idxDoc, graph: idxGraph } = getGraph('index.html');
const orgNode = idxGraph.find(n => n['@type'] === 'Organization');
const webNode = idxGraph.find(n => n['@type'] === 'WebSite');
const pageNode = idxGraph.find(n => n['@type'] === 'WebPage');
const idxFaqNode = idxGraph.find(n => n['@type'] === 'FAQPage');

check('Organization links alternateName CCS & CraftEgon LLP (LLPIN: ACO-0239)',
  Boolean(orgNode) &&
  orgNode.legalName === 'CraftEgon LLP' &&
  orgNode.identifier?.value === 'ACO-0239' &&
  Array.isArray(orgNode.alternateName) &&
  orgNode.alternateName.includes('CCS') &&
  Array.isArray(orgNode.knowsAbout) &&
  orgNode.knowsAbout.length >= 8
);

check('WebSite includes CCS alternateName & Sitelinks SearchAction',
  Boolean(webNode) &&
  Array.isArray(webNode.alternateName) &&
  webNode.alternateName.includes('CCS') &&
  webNode.potentialAction?.['@type'] === 'SearchAction' &&
  String(webNode.potentialAction?.target?.urlTemplate || '').includes('/services.html?q={search_term_string}')
);

check('WebPage defines SpeakableSpecification matching real DOM elements',
  Boolean(pageNode?.speakable) &&
  pageNode.speakable['@type'] === 'SpeakableSpecification' &&
  pageNode.speakable.cssSelector.every(sel => idxDoc.querySelector(sel) !== null)
);

check('Homepage FAQPage matches >= 7 visible #founder-faqs items',
  Boolean(idxFaqNode) &&
  Array.isArray(idxFaqNode.mainEntity) &&
  idxFaqNode.mainEntity.length >= 7 &&
  idxFaqNode.mainEntity.every(q => q.name && q.acceptedAnswer?.text)
);

// 2. All 57 Service Pages: Service + FAQPage + Speakable
console.log('\n--- 2. All 57 Canonical Service Pages Schema Audit ---');
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'service-registry.json'), 'utf8'));
const serviceRoutes = registry.filter(r => r.canonical_route && r.canonical_route.startsWith('/services/'));

let svcWithService = 0;
let svcWithFaq = 0;
let svcWithSpeakable = 0;
let svcWithCcsAlt = 0;
const schemaGaps = [];

for (const r of serviceRoutes) {
  const rel = r.canonical_route.slice(1);
  const { graph } = getGraph(rel);
  const s = graph.find(n => n['@type'] === 'Service');
  const f = graph.find(n => n['@type'] === 'FAQPage');
  const w = graph.find(n => n['@type'] === 'WebPage');
  if (s) svcWithService++; else schemaGaps.push(`${rel}: missing Service`);
  if (f && Array.isArray(f.mainEntity) && f.mainEntity.length >= 2) svcWithFaq++; else schemaGaps.push(`${rel}: missing/short FAQPage`);
  if (w?.speakable?.cssSelector?.length) svcWithSpeakable++; else schemaGaps.push(`${rel}: missing SpeakableSpecification`);
  const alt = s?.provider?.alternateName;
  if (Array.isArray(alt) && alt.includes('CCS')) svcWithCcsAlt++; else schemaGaps.push(`${rel}: missing CCS provider alternateName`);
}

check(`All ${serviceRoutes.length}/57 services have @type: "Service"`, svcWithService === 57, schemaGaps.join('; '));
check(`All ${serviceRoutes.length}/57 services have @type: "FAQPage" (>=2 Q&As)`, svcWithFaq === 57, schemaGaps.join('; '));
check(`All ${serviceRoutes.length}/57 services have SpeakableSpecification`, svcWithSpeakable === 57, schemaGaps.join('; '));
check(`All ${serviceRoutes.length}/57 services bind CCS alternateName in provider`, svcWithCcsAlt === 57, schemaGaps.join('; '));

// 3. GEO Manifests, Edge Headers & Robots
console.log('\n--- 3. GEO (/llms.txt, /llms-full.txt), Headers & Robots ---');
const llms = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8');
const llmsFull = fs.readFileSync(path.join(ROOT, 'llms-full.txt'), 'utf8');
const srcHeaders = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
const srcRobots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');

check('llms.txt identifies CCS, CraftEgon LLP (ACO-0239) and links llms-full.txt',
  llms.includes('CraftEgon Corporate Services (CCS)') &&
  llms.includes('ACO-0239') &&
  llms.includes('https://ccs.craftegon.com/llms-full.txt')
);

check('llms-full.txt contains comprehensive 57-route & 5-bundle reference corpus',
  llmsFull.length >= 45000 &&
  llmsFull.includes('nclt-insolvency-defense.html') &&
  llmsFull.includes('clinics-diagnostics-kerala.html') &&
  llmsFull.includes('CORP-CA2013-S137')
);

check('_headers sets Content-Type for both /llms.txt and /llms-full.txt',
  srcHeaders.includes('/llms.txt') && srcHeaders.includes('/llms-full.txt')
);

check('robots.txt advertises sitemap.xml and llms-full.txt',
  srcRobots.includes('Sitemap: https://ccs.craftegon.com/sitemap.xml') &&
  srcRobots.includes('https://ccs.craftegon.com/llms-full.txt')
);

check('sitemap.xml has zero 404.html or offline.html URLs and updated dates',
  !sitemap.includes('/404.html') &&
  !sitemap.includes('/offline.html') &&
  sitemap.includes('<lastmod>2027-01-02</lastmod>')
);

if (fs.existsSync(DIST)) {
  const distSitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const distPvtHtml = fs.readFileSync(path.join(DIST, 'services', 'pvt-ltd-registration.html'), 'utf8');
  const distLlmsFull = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
  check('dist-public/ ships llms.txt, llms-full.txt, updated _headers and robots.txt',
    fs.existsSync(path.join(DIST, 'llms.txt')) &&
    fs.existsSync(path.join(DIST, 'llms-full.txt')) &&
    fs.readFileSync(path.join(DIST, '_headers'), 'utf8').includes('/llms-full.txt') &&
    fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8').includes('/llms-full.txt')
  );
  check('dist-public/sitemap.xml & built canonicals use zero .html 308 URLs',
    !/\.html<\/loc>/i.test(distSitemap) &&
    distSitemap.includes('https://ccs.craftegon.com/services/pvt-ltd-registration</loc>') &&
    distSitemap.includes('https://ccs.craftegon.com/services/</loc>') &&
    distPvtHtml.includes('<link rel="canonical" href="https://ccs.craftegon.com/services/pvt-ltd-registration">') &&
    !distLlmsFull.includes('pvt-ltd-registration.html')
  );
}

// 4. Sitewide Keyword Search & Anti-False-Positive Matrix
console.log('\n--- 4. Universal Keyword & Sitewide Discovery Engine Matrix ---');
const sandbox = {
  document: {
    readyState: 'complete',
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; }
  },
  console
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets', 'js', 'search-index.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets', 'js', 'service-search.js'), 'utf8'), sandbox);

const engine = sandbox.CraftEgonSearch.engine;
engine.setCatalog(sandbox.CRAFTEGON_SERVICE_CATALOG);
engine.setExtendedCatalog(sandbox.CRAFTEGON_EXTENDED_DISCOVERY);

check('Canonical catalog stays exactly 58 records while extended discovery has >= 60 sitewide records',
  sandbox.window.CRAFTEGON_SERVICE_CATALOG.length === 58 &&
  Array.isArray(sandbox.window.CRAFTEGON_EXTENDED_DISCOVERY) &&
  sandbox.window.CRAFTEGON_EXTENDED_DISCOVERY.length >= 60,
  `canon=${sandbox.window.CRAFTEGON_SERVICE_CATALOG.length}, ext=${sandbox.window.CRAFTEGON_EXTENDED_DISCOVERY?.length}`
);

const expectationMatrix = [
  ['ccs', '/index.html'],
  ['craftegon', '/index.html'],
  ['craftegon ccs', '/index.html'],
  ['aco-0239', '/index.html'],
  ['llpin', '/services/llp-registration.html'],
  ['kerala', '/bundles/'],
  ['saral keralam', '/bundles/'],
  ['k-swift', '/bundles/'],
  ['clinic', '/bundles/clinics-diagnostics-kerala.html'],
  ['diagnostic', '/bundles/clinics-diagnostics-kerala.html'],
  ['exim', '/bundles/exim-cold-chain-kerala.html'],
  ['cold chain', '/bundles/exim-cold-chain-kerala.html'],
  ['spice', '/bundles/food-spice-processing-kerala.html'],
  ['food processing', '/bundles/food-spice-processing-kerala.html'],
  ['fssai', '/bundles/food-spice-processing-kerala.html'],
  ['resort', '/bundles/hospitality-resorts-kerala.html'],
  ['hotel', '/bundles/hospitality-resorts-kerala.html'],
  ['edtech', '/bundles/edtech-academies-kerala.html'],
  ['academy', '/bundles/edtech-academies-kerala.html'],
  ['pollution', '/bundles/'],
  ['fire noc', '/bundles/'],
  ['alappuzha', '/contact.html'],
  ['malappuram', '/locations/malappuram-nri-business-desk.html'],
  ['kozhikode', '/locations/kozhikode-corporate-services.html'],
  ['calculator', '/conversion/calculator.html'],
  ['section 403', '/conversion/calculator.html'],
  ['retainer', '/conversion/retainer-desk.html'],
  ['trademark search', '/services/trademark-registration.html'],
  ['patents', '/services/software-copyright-patents.html'],
  ['ksum', '/services/dpiit-startup-india.html'],
  ['shop act', '/services/labour-code-handbooks.html'],
  ['gratuity', '/services/labour-code-handbooks.html'],
  ['tds', '/services/proprietorship-tax.html'],
  ['name change', '/services/form-mgt14.html'],
  ['registered office', '/services/form-mgt14.html'],
  ['share transfer', '/services/founder-shareholder-agreements.html'],
  ['compliance audit', '/services/board-governance-risk-assessment.html'],
  ['nda', '/services/master-service-agreements.html'],
  ['dpdp', '/services/dpdp-compliance-audit.html'],
  ['cert-in', '/services/cyber-incident-reporting.html'],
  ['43b(h)', '/services/msme-udyam.html']
];

for (const [query, expectedPrefix] of expectationMatrix) {
  const hits = engine.searchSitewide(query);
  const top5Routes = hits.slice(0, 5).map(h => h.item.route);
  const matched = top5Routes.some(r => r.includes(expectedPrefix));
  check(`Sitewide query "${query}" surfaces ${expectedPrefix} in top 5`, matched, `top3=${top5Routes.slice(0, 3).join(', ')}`);
}

// Guard against specific false positives spotted prior to fix
const resortCanonHits = engine.search('resort');
const patentTopHit = engine.searchSitewide('patents')[0]?.item?.route;
const unlistedRera = engine.searchSitewide('rera');

check('Fuzzy bug fixed: "resort" does not return Form AOC-4 in canonical search', !resortCanonHits.some(h => h.item.route.includes('form-aoc4')));
check('Fuzzy bug fixed: "patents" ranks Software Copyright & Patent Advisory above Form MSME-1', patentTopHit === '/services/software-copyright-patents.html', `got=${patentTopHit}`);
check('Fuzzy bug fixed: unlisted 4-letter query "rera" returns 0 spurious fuzzy matches', unlistedRera.length === 0, `got=${unlistedRera.length}`);

// Check every single one of the 57 service names returns itself cleanly
let selfMisses = [];
for (const r of serviceRoutes) {
  const hits = engine.search(r.service_name);
  if (!hits.slice(0, 3).some(h => h.item.route === r.canonical_route)) {
    selfMisses.push(`${r.service_name} -> ${hits[0]?.item?.route || 'NONE'}`);
  }
}
check(`All 57/57 canonical service names rank in top 3 of engine.search()`, selfMisses.length === 0, selfMisses.join('; '));

console.log('\n================================================================');
console.log(`SEO / AEO / GEO / DISCOVERY SUITE: ${passed} passed, ${failed} failed`);
console.log('================================================================\n');
if (failed > 0) process.exit(1);
