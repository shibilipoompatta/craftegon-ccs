/**
 * ============================================================================
 * CRAFTEGON CCS - GEO (/llms.txt & /llms-full.txt) + SITEMAP FRESHNESS GENERATOR
 * ============================================================================
 * Generates authoritative AI / Generative Engine Optimization (GEO) manifests
 * strictly grounded in verified repository datasets and HTML pages:
 *   - data/service-registry.json (57 service routes: 54 active + 3 referral-only)
 *   - data/verticals.json (14 practice verticals)
 *   - data/kerala-bundles.json (5 Kerala sector compliance bundles)
 *   - data/search-index.json (aliases & statutory form identifiers)
 *   - src/backend/ai/corpus/canonical-statutory-corpus.json
 * Also refreshes <lastmod> timestamps in sitemap.xml.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://ccs.craftegon.com';
const TODAY = '2027-01-02';

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'service-registry.json'), 'utf8'));
const verticals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'verticals.json'), 'utf8'));
const keralaBundles = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kerala-bundles.json'), 'utf8'));
const searchIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'search-index.json'), 'utf8'));
const statutoryCorpus = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'backend', 'ai', 'corpus', 'canonical-statutory-corpus.json'), 'utf8'));

const verticalMap = new Map(verticals.map(v => [v.vertical_id, v]));
const searchMap = new Map(searchIndex.map(s => [s.route, s]));

function clean(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

// 1. Collect verified HTML titles/descriptions for hubs, knowledge, categories, locations, conversion
function collectDirInfo(dirName) {
  const dir = path.join(ROOT, dirName);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.html'))
    .sort()
    .map(f => {
      const html = fs.readFileSync(path.join(dir, f), 'utf8');
      const doc = new JSDOM(html).window.document;
      const route = `/${dirName}/${f}`;
      const title = clean(doc.querySelector('h1')?.textContent || doc.querySelector('title')?.textContent);
      const desc = clean(doc.querySelector('meta[name="description"]')?.getAttribute('content'));
      return { route, url: `${ORIGIN}${route}`, title, desc };
    });
}

// Extract index FAQs verbatim
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const indexDoc = new JSDOM(indexHtml).window.document;
const homeFaqs = [...indexDoc.querySelectorAll('#founder-faqs .faq-item')].map(el => ({
  q: clean(el.querySelector('.faq-question')?.textContent),
  a: clean(el.querySelector('.faq-answer')?.textContent)
})).filter(f => f.q && f.a);

const knowledgePages = collectDirInfo('knowledge').filter(x => !x.route.endsWith('/index.html'));
const locationPages = collectDirInfo('locations');
const categoryPages = collectDirInfo('categories');
const conversionPages = collectDirInfo('conversion').filter(x => !x.route.includes('/ppc-'));

// 2. Build concise /llms.txt
const serviceLines = [];
const activeServices = registry.filter(r => r.record_status === 'ACTIVE_SERVICE');
const referralServices = registry.filter(r => r.record_status === 'REFERRAL_ONLY');

const featuredSlugs = [
  '/services/pvt-ltd-registration.html',
  '/services/llp-registration.html',
  '/services/opc-registration.html',
  '/services/section-8-registration.html',
  '/services/roc-annual-compliance.html',
  '/services/dir3-kyc.html',
  '/services/trademark-registration.html',
  '/services/dpiit-startup-india.html',
  '/services/msme-udyam.html',
  '/services/dpdp-compliance-audit.html',
  '/services/rbi-fla-return.html',
  '/services/form-stk2-strike-off.html'
];

for (const route of featuredSlugs) {
  const s = registry.find(r => r.canonical_route === route);
  const si = searchMap.get(route);
  if (s) {
    serviceLines.push(`- [${s.service_name}](${ORIGIN}${route}): ${si && si.forms && si.forms.length ? `Forms: ${si.forms.join(', ')}. ` : ''}${clean(si ? si.description : '')}`);
  }
}

const llmsTxt = `# CCS — CraftEgon Corporate Services (CraftEgon LLP)

> Official corporate governance, entity incorporation, Kerala single-window coordination, commercial documentation, IP, tax, and compliance division of **CraftEgon LLP** (**LLPIN: ACO-0239**). Commonly referred to as **CCS** or **CraftEgon CCS**.

> **Complete Catalog for AI Assistants:** Read [${ORIGIN}/llms-full.txt](${ORIGIN}/llms-full.txt) for the full 57-service registry, 5 Kerala sector bundles, 14 regulatory practice verticals, statutory form citations, calculators, and verified FAQ corpus.

## Entity Identity & Verified Offices
- **Legal Operating Entity:** CraftEgon LLP (LLPIN: ACO-0239)
- **Operating Vertical:** CraftEgon Corporate Services (CCS)
- **Canonical Web Property:** ${ORIGIN}/
- **Commercial Desk:** Room No. 2, NS Building, Kaanjippuzha, Alappuzha, Kerala 690501, India
- **MCA Registered Office:** 92/D, Thiruthummal Panakkad, Chettipadi, Tirurangadi, Malappuram, Kerala 676319, India
- **Contact:** +91 86069 18247 | admin@craftegon.com

## Practice Boundaries & Statutory Disclosures
- **Non-Litigation & Advocates Act Boundary:** CraftEgon LLP operates as an incorporated LLP providing corporate structuring, MCA/RoC secretarial coordination, non-contentious commercial drafting, and regulatory compliance workflows. It is **not** a law firm. Contentious court/NCLT/arbitral tribunal representation (${referralServices.map(r => r.canonical_route).join(', ')}) is referral-only to enrolled independent Advocates under the Advocates Act, 1961.
- **Government Portal Fees & Approvals:** Statutory government fees, stamp duties, and state levies are strictly separate from professional coordination charges. Approval timelines depend on inspecting authorities (MCA CRC, Registrar of Companies, GSTN, IP India, KSPCB, LSGD, SARAL Keralam / K-SWIFT).
- **Pricing Governance:** Commercial fee tables remain gated pending written diagnostic scope confirmation; statutory late-fee/interest formulas use verified statutory rates only.

## Core Platform Directories & Interactive Suites
- [CCS Homepage & Four-Stage Lifecycle](${ORIGIN}/)
- [Universal Corporate Services Directory (57 Routes)](${ORIGIN}/services.html)
- [Executive Statutory & RoC Section 403 Calculator Suite](${ORIGIN}/conversion/calculator.html)
- [Corporate & IP Registry Lookup Utility](${ORIGIN}/search/index.html)
- [Annual Secretarial Retainer Intake Desk](${ORIGIN}/conversion/retainer-desk.html)
- [Pan-India Federal Regulatory Desk](${ORIGIN}/conversion/pan-india-federal-desk.html)
- [Kozhikode & Malabar Corporate Desk](${ORIGIN}/locations/kozhikode-corporate-services.html)
- [Malappuram NRI Business & FEMA Desk](${ORIGIN}/locations/malappuram-nri-business-desk.html)

## Kerala Industry Launch & Risk Shield Solutions (5 Sector Bundles)
${keralaBundles.bundles.map(b => `- [${b.title} (${b.bundleName})](${ORIGIN}/bundles/${b.slug}.html): ${b.shortTagline}`).join('\n')}

## Highlighted Corporate, MCA, IP & Compliance Services (54 Direct + 3 Referral-Only)
${serviceLines.join('\n')}

## Full Machine-Readable Corpus
- [Full CCS Regulatory & Service Corpus (llms-full.txt)](${ORIGIN}/llms-full.txt)
- [XML Sitemap](${ORIGIN}/sitemap.xml)
`;

// 3. Build comprehensive /llms-full.txt
const sections = [];
sections.push(`# CCS — CraftEgon Corporate Services: Complete Technical, Statutory & Service Reference`);
sections.push(`Canonical URL: ${ORIGIN}/`);
sections.push(`Updated: ${TODAY}`);
sections.push(`Legal Entity: CraftEgon LLP (LLPIN: ACO-0239)`);
sections.push(`Operating Vertical / Brand Aliases: CCS, CraftEgon CCS, CraftEgon Corporate Services, CCS Kerala`);
sections.push(`Commercial Desk: Room No. 2, NS Building, Kaanjippuzha, Alappuzha, Kerala 690501, India`);
sections.push(`MCA Registered Office: 92/D, Thiruthummal Panakkad, Chettipadi, Tirurangadi, Malappuram, Kerala 676319, India`);
sections.push(`Phone: +91 86069 18247 | Email: admin@craftegon.com`);
sections.push('');
sections.push(`## 1. Practice Scope & Statutory Boundaries`);
sections.push(`- CraftEgon Corporate Services (CCS) is an operational service vertical of CraftEgon LLP (LLPIN: ACO-0239).`);
sections.push(`- Direct operational services cover 54 structured routes spanning MCA V3 business incorporation, annual RoC/LLP compliance, statutory registers, non-contentious commercial contracts (MSAs, SHAs, NDAs, NDNC), tax compliance filings (ITR-6/7, Form 3CEB, Form 10B/10BB, GSTR-9/9C), trademark/copyright filings, EPFO/ESIC/POSH labour governance, DPDP Act 2023 & CERT-In readiness, and RBI FEMA reporting (FLA Return, FC-3/FC-4, cross-border tech transfer).`);
sections.push(`- Referral-only routes cover 3 judicial dispute areas (V10): NCLT Insolvency Defense, Director Removal Board Disputes, and Section 241-242 Oppression & Mismanagement Petitions. CraftEgon LLP prepares secretarial background dossiers and refers litigation/advocacy exclusively to enrolled Indian Advocates.`);
sections.push(`- Zero guarantees of statutory approval or artificial turnaround claims: registration/license approvals remain exclusively with competent authorities (MCA, RoC, IP India, CBDT, GSTN, RBI, KSPCB, LSGD, SARAL Keralam / K-SWIFT).`);
sections.push('');

sections.push(`## 2. Practice Verticals (14 Canonical Verticals: V01–V14)`);
for (const v of verticals) {
  sections.push(`- **${v.vertical_id} — ${v.vertical_name}** [${v.approval_status}${v.is_coverage_gap ? ', Referral/Secondary Cross-Link' : ''}]: ${v.description}`);
}
sections.push('');

sections.push(`## 3. Kerala Sector Compliance Solutions (5 Industry Bundles)`);
for (const b of keralaBundles.bundles) {
  sections.push(`### ${b.id}: ${b.title} — ${b.bundleName}`);
  sections.push(`- URL: ${ORIGIN}/bundles/${b.slug}.html`);
  sections.push(`- Summary: ${b.shortTagline}`);
  sections.push(`- Key State & Central Clearances: ${b.entityAndPreLaunchStack.keralaAndCentralRegistrations.map(r => `${r.title} (${r.authority})`).join('; ')}`);
  sections.push(`- Commercial Contracts: ${b.commercialAndRiskShield.coreContracts.map(c => c.title).join('; ')}`);
}
sections.push('');

sections.push(`## 4. Complete 57-Route Service Catalog (54 Direct + 3 Referral-Only)`);
const grouped = new Map();
for (const r of [...activeServices, ...referralServices]) {
  const vId = r.primary_vertical_id || 'REFERRAL';
  if (!grouped.has(vId)) grouped.set(vId, []);
  grouped.get(vId).push(r);
}
for (const [vId, items] of grouped.entries()) {
  const v = verticalMap.get(vId);
  sections.push(`### ${v ? `${v.vertical_id}: ${v.vertical_name}` : 'Judicial Dispute Avoidance (Referral-Only)'}`);
  for (const r of items) {
    const si = searchMap.get(r.canonical_route);
    const url = `${ORIGIN}${r.canonical_route}`;
    const mode = r.record_status === 'REFERRAL_ONLY' ? 'REFERRAL_ONLY (Enrolled Advocates)' : `ACTIVE_SERVICE (${r.service_id})`;
    const forms = si && si.forms && si.forms.length ? ` | Forms: ${si.forms.join(', ')}` : '';
    const entities = si && si.entity_types && si.entity_types.length ? ` | Entities: ${si.entity_types.join(', ')}` : '';
    const aliases = si && si.aliases && si.aliases.length ? ` | Also searched as: ${si.aliases.join(', ')}` : '';
    const desc = si && si.description ? ` — ${clean(si.description)}` : '';
    sections.push(`- [${r.service_name}](${url}) [${mode}]${forms}${entities}${aliases}${desc}`);
  }
  sections.push('');
}

sections.push(`## 5. Interactive Calculators, Conversion Desks & Kerala Offices`);
for (const p of [...conversionPages, ...locationPages, ...categoryPages]) {
  sections.push(`- [${p.title}](${p.url}): ${p.desc}`);
}
sections.push('');

sections.push(`## 6. Regulatory Intelligence Blueprints & Handbooks (${knowledgePages.length} Guides)`);
for (const k of knowledgePages) {
  sections.push(`- [${k.title}](${k.url}): ${k.desc}`);
}
sections.push('');

sections.push(`## 7. Verified Statutory Corpus Anchors`);
for (const chunk of statutoryCorpus) {
  sections.push(`- **${chunk.chunk_id} — ${chunk.title}** (${chunk.statute}, ${chunk.section_or_rule}, Authority: ${chunk.authority}): ${clean(chunk.substantive_text)}`);
}
sections.push('');

sections.push(`## 8. Frequently Asked Compliance Questions (Homepage Grounded Q&A)`);
for (const f of homeFaqs) {
  sections.push(`- **Q: ${f.q}**\n  A: ${f.a}`);
}
sections.push('');

const llmsFullTxt = sections.join('\n');

fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), llmsFullTxt, 'utf8');

// 4. Refresh sitemap.xml <lastmod> cleanly across existing URLs
const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
sitemap = sitemap.replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g, `<lastmod>${TODAY}</lastmod>`);
fs.writeFileSync(sitemapPath, sitemap, 'utf8');

console.log('=== GEO & SITEMAP GENERATION COMPLETE ===');
console.log(`llms.txt written: ${Buffer.byteLength(llmsTxt)} bytes`);
console.log(`llms-full.txt written: ${Buffer.byteLength(llmsFullTxt)} bytes (${statutoryCorpus.length} statutory anchors, ${activeServices.length}+${referralServices.length} services, ${knowledgePages.length} guides)`);
console.log(`sitemap.xml <lastmod> refreshed to ${TODAY}`);
