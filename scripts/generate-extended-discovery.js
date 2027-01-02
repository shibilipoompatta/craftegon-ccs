/**
 * ============================================================================
 * CRAFTEGON CCS - SITEWIDE EXTENDED DISCOVERY INDEX GENERATOR
 * ============================================================================
 * Populates window.CRAFTEGON_EXTENDED_DISCOVERY inside assets/js/search-index.js
 * without altering the strict 58-record schema in data/search-index.json
 * (57 canonical service routes + /search/ directory) required by tests.
 *
 * Indexes:
 *   - Core CCS Brand & Corporate Identity Pages (/, /about.html, /contact.html, /services.html)
 *   - 5 Kerala Industry Sector Bundles (/bundles/*.html)
 *   - 2 Kerala Regional Delivery Desks (/locations/*.html)
 *   - Interactive Statutory Calculator Suite & Conversion Desks (/conversion/*.html)
 *   - 14 Practice Area Hubs (/verticals/*.html) & 6 Categories (/categories/*.html)
 *   - 33 Knowledge Blueprints & Statutory Guides (/knowledge/*.html)
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const MARKER = '// === BEGIN EXTENDED SITEWIDE DISCOVERY INDEX ===';

const keralaBundles = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kerala-bundles.json'), 'utf8'));
const verticals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'verticals.json'), 'utf8'));

function clean(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function tokenizeKeywords(text) {
  return Array.from(new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 3)
  ));
}

function parsePageMeta(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return null;
  const html = fs.readFileSync(fullPath, 'utf8');
  const doc = new JSDOM(html).window.document;
  const title = clean(doc.querySelector('h1')?.textContent || doc.querySelector('title')?.textContent);
  const metaDesc = clean(doc.querySelector('meta[name="description"]')?.getAttribute('content'));
  const route = '/' + relPath.replace(/\\/g, '/');
  return { route, title, metaDesc, doc };
}

const BUNDLE_SYNONYMS = {
  'clinics-diagnostics-kerala': [
    'clinic', 'clinics', 'diagnostic', 'diagnostics', 'healthcare', 'hospital', 'medical', 'dental', 'dermatology',
    'care center', 'clinical establishments', 'kce', 'bmw', 'bio medical waste', 'kspcb', 'pollution', 'lsgd', 'aerb',
    'pharmacy', 'doctor contract', 'saral', 'saral keralam', 'k-swift', 'kswift', 'kerala', 'fire noc', 'ccs', 'tds'
  ],
  'exim-cold-chain-kerala': [
    'exim', 'export', 'import', 'cold chain', 'cold storage', 'logistics', 'freight', 'forwarding', 'warehouse',
    '3pl', 'customs', 'iec', 'ad code', 'lut', 'export lut', 'cochin port', 'vallarpadam', 'beypore', 'vizhinjam',
    'saral', 'saral keralam', 'k-swift', 'kswift', 'kerala', 'kspcb', 'pollution', 'lsgd', 'cha', 'shipping'
  ],
  'food-spice-processing-kerala': [
    'food processing', 'spice', 'spices', 'fssai', 'spices board', 'packaging', 'manufacturing', 'bakery', 'dairy',
    'seafood', 'haccp', 'iso 22000', 'kerala', 'kspcb', 'pollution', 'pcb', 'lsgd', 'legal metrology', 'saral',
    'saral keralam', 'k-swift', 'kswift', 'food business', 'exporter'
  ],
  'hospitality-resorts-kerala': [
    'hospitality', 'resort', 'resorts', 'hotel', 'hotels', 'homestay', 'homestays', 'tourism', 'eco-tourism',
    'serviced villa', 'wayanad', 'munnar', 'alleppey', 'alappuzha', 'kovalam', 'fort kochi', 'kerala', 'fire noc',
    'lsgd', 'kspcb', 'pollution', 'fssai', 'saral', 'saral keralam', 'k-swift', 'kswift', 'guest privacy'
  ],
  'edtech-academies-kerala': [
    'edtech', 'academy', 'academies', 'coaching', 'coaching institute', 'training institute', 'course', 'courses',
    'lms', 'upskilling', 'dpdp', 'faculty', 'student fee', 'kerala', 'lsgd', 'fire noc', 'saral', 'saral keralam',
    'k-swift', 'kswift', 'malabar', 'kozhikode', 'tds', 'piracy'
  ]
};

const extendedRecords = [];

// 1. Core CCS Brand & Official Platform Hubs
extendedRecords.push(
  {
    id: 'CCS-HOME',
    name: 'CraftEgon Corporate Services (CCS) — Kerala & India Setup & Compliance Hub',
    vertical_id: 'CCS-HUB',
    vertical_name: 'CraftEgon Corporate Services (CCS)',
    category_badge: 'CCS Homepage',
    aliases: ['CCS', 'CraftEgon CCS', 'CraftEgon Corporate Services', 'CraftEgon LLP', 'CCS India', 'CCS Kerala'],
    forms: ['LLPIN: ACO-0239', 'SARAL Keralam Act 2026', 'MCA V3'],
    entity_types: ['All Entities', 'Startups', 'NRIs', 'Kerala Businesses'],
    business_stage: 'All Stages',
    description: 'Official CraftEgon Corporate Services (CCS) hub under CraftEgon LLP (LLPIN: ACO-0239): company incorporation, Kerala single-window approvals, contracts, and compliance.',
    keywords: ['ccs', 'craftegon', 'craftegon ccs', 'craftegon corporate services', 'craftegon llp', 'aco-0239', 'llpin', 'kerala', 'alappuzha', 'malappuram', 'kozhikode', 'corporate services', 'compliance', 'company registration'],
    route: '/index.html',
    is_referral: false,
    is_extended: true
  },
  {
    id: 'CCS-ABOUT',
    name: 'About CraftEgon Corporate Services (CCS) & CraftEgon LLP (LLPIN: ACO-0239)',
    vertical_id: 'CCS-HUB',
    vertical_name: 'CraftEgon Corporate Services (CCS)',
    category_badge: 'CCS Corporate Profile',
    aliases: ['About CCS', 'About CraftEgon', 'CraftEgon LLP Identity', 'ACO-0239'],
    forms: ['LLPIN: ACO-0239', 'Advocates Act Disclosure'],
    entity_types: ['All Entities'],
    business_stage: 'Corporate Profile',
    description: 'How CraftEgon Corporate Services (CCS) operates under CraftEgon LLP (LLPIN: ACO-0239) with offices in Alappuzha and Chettipadi, Malappuram.',
    keywords: ['ccs', 'about ccs', 'craftegon', 'craftegon llp', 'aco-0239', 'llpin', 'alappuzha', 'malappuram', 'chettipadi', 'tirurangadi', 'governance', 'ethics', 'non-litigation'],
    route: '/about.html',
    is_referral: false,
    is_extended: true
  },
  {
    id: 'CCS-CONTACT',
    name: 'Contact CraftEgon CCS — Alappuzha Commercial Desk & Malappuram MCA Regd. Office',
    vertical_id: 'CCS-HUB',
    vertical_name: 'CraftEgon Corporate Services (CCS)',
    category_badge: 'Office & Contact',
    aliases: ['Contact CCS', 'CCS Office', 'Alappuzha Desk', 'Malappuram Registered Office'],
    forms: ['+91 86069 18247', 'admin@craftegon.com'],
    entity_types: ['All Entities'],
    business_stage: 'Desk Intake',
    description: 'Reach CraftEgon Corporate Services (CCS): Commercial Desk at Kaanjippuzha, Alappuzha 690501 and MCA Regd. Office at Chettipadi, Tirurangadi, Malappuram 676319.',
    keywords: ['contact ccs', 'ccs', 'craftegon', 'alappuzha', '690501', 'kaanji', 'malappuram', '676319', 'chettipadi', 'tirurangadi', 'phone', 'whatsapp', 'email', 'office', 'quotation'],
    route: '/contact.html',
    is_referral: false,
    is_extended: true
  }
);

// 2. 5 Kerala Industry Sector Bundles
for (const b of keralaBundles.bundles) {
  const slug = b.slug;
  const synonyms = BUNDLE_SYNONYMS[slug] || [];
  const regKeywords = b.entityAndPreLaunchStack.keralaAndCentralRegistrations.flatMap(r =>
    tokenizeKeywords(`${r.code} ${r.title} ${r.authority}`)
  );
  extendedRecords.push({
    id: b.id,
    name: `${b.title} — ${b.bundleName} (Kerala Sector Solution)`,
    vertical_id: 'KL-BUNDLE',
    vertical_name: 'Kerala Industry Solutions',
    category_badge: 'Kerala Solution',
    aliases: [b.title, b.bundleName, `${b.title} Kerala`, `SARAL Keralam ${b.title}`],
    forms: b.entityAndPreLaunchStack.keralaAndCentralRegistrations.slice(0, 4).map(r => r.code),
    entity_types: ['Private Limited', 'LLP', 'Section 8', 'Kerala Enterprises'],
    business_stage: 'Kerala Sector Stack',
    description: b.shortTagline,
    keywords: Array.from(new Set([...synonyms, ...regKeywords, ...tokenizeKeywords(b.shortTagline)])),
    route: `/bundles/${slug}.html`,
    is_referral: false,
    is_extended: true
  });
}

// 3. 2 Kerala Delivery Corridor Location Pages
const locationExtras = {
  'locations/kozhikode-corporate-services.html': {
    id: 'LOC-KOZHIKODE',
    aliases: ['Kozhikode Corporate Services', 'Calicut Company Registration', 'Malabar Business Desk'],
    keywords: ['kozhikode', 'calicut', 'cyberpark', 'hilite', 'malabar', 'kerala', 'ccs', 'incorporation', 'trademark', 'roc compliance']
  },
  'locations/malappuram-nri-business-desk.html': {
    id: 'LOC-MALAPPURAM',
    aliases: ['Malappuram NRI Business Desk', 'Kottakkal & Tirurangadi Desk', 'NRI Kerala Setup'],
    keywords: ['malappuram', 'kottakkal', 'tirurangadi', 'chettipadi', 'nri', 'gulf', 'uae', 'gcc', 'fema', 'ayush', 'saral keralam', 'kerala', 'ccs']
  }
};
Object.entries(locationExtras).forEach(([rel, cfg]) => {
  const m = parsePageMeta(rel);
  if (!m) return;
  extendedRecords.push({
    id: cfg.id,
    name: m.title,
    vertical_id: 'LOC-KL',
    vertical_name: 'Kerala Desk Locations',
    category_badge: 'Kerala Desk',
    aliases: cfg.aliases,
    forms: ['LLPIN: ACO-0239', 'SARAL Keralam / K-SWIFT'],
    entity_types: ['NRI Founders', 'Kerala Enterprises'],
    business_stage: 'Regional Desk',
    description: m.metaDesc,
    keywords: Array.from(new Set([...cfg.keywords, ...tokenizeKeywords(`${m.title} ${m.metaDesc}`)])),
    route: m.route,
    is_referral: false,
    is_extended: true
  });
});

// 4. Interactive Calculators & Conversion Tools
const conversionConfigs = [
  {
    rel: 'conversion/calculator.html',
    id: 'TOOL-CALCULATOR',
    category_badge: 'Calculator Suite',
    aliases: ['Statutory Fee Calculator', 'RoC Section 403 Late Fee Calculator', 'Incorporation Cost Calculator', 'MSME 43B(h) Calculator', 'GST Reconciliation Tool', 'Cap Table Simulator'],
    forms: ['Section 403 (₹100/day)', 'Section 43B(h)', 'Tax Regime', 'GST'],
    keywords: ['calculator', 'calculators', 'late fee', 'section 403', 'roc penalty', 'incorporation cost', 'stamp duty', 'gst calculator', 'tax calculator', 'tds', '43b(h)', 'msme timer', 'cap table', 'dilution', 'ccs']
  },
  {
    rel: 'conversion/retainer-desk.html',
    id: 'TOOL-RETAINER',
    category_badge: 'Retainer Intake',
    aliases: ['Annual Compliance Retainer Desk', 'Monthly CS Retainer', 'CCS Retainer Packages'],
    forms: ['Tier 1 Small Co', 'Tier 2 Enterprise', 'Tier 3 Dual RoC+ITR'],
    keywords: ['retainer', 'annual retainer', 'compliance retainer', 'secretarial retainer', 'ccs retainer', 'aoc-4', 'mgt-7', 'itr-6', 'dpt-3']
  },
  {
    rel: 'conversion/pan-india-federal-desk.html',
    id: 'TOOL-FEDERAL-DESK',
    category_badge: 'Pan-India Desk',
    aliases: ['Pan-India Federal Regulatory Desk', 'Remote MCA V3 Desk'],
    forms: ['MCA V3', 'GSTN', 'IP India', 'RBI FLAIR'],
    keywords: ['pan india', 'federal desk', 'remote', 'bangalore', 'mumbai', 'delhi', 'chennai', 'hyderabad', 'nri', 'foreign founder', 'ccs']
  },
  {
    rel: 'conversion/trademark-search.html',
    id: 'TOOL-TM-SEARCH',
    category_badge: 'IP Clearance Tool',
    aliases: ['IP India Nice Classification & Trademark Search Tool'],
    forms: ['Form TM-A', '45 Nice Classes'],
    keywords: ['trademark search', 'nice class', 'class 1-45', 'brand clearance', 'logo search', 'wordmark check']
  },
  {
    rel: 'conversion/ai-document-generator.html',
    id: 'TOOL-DOC-GEN',
    category_badge: 'Contract Utility',
    aliases: ['Corporate Agreement & Notice Outline Tool', 'NDA & Offer Letter Templates'],
    forms: ['NDA', 'Board Resolution', 'Commercial Drafts'],
    keywords: ['document generator', 'nda', 'contract template', 'board resolution', 'offer letter', 'founder vesting', 'drafting']
  },
  {
    rel: 'conversion/legal-compliance-audit.html',
    id: 'TOOL-HEALTH-AUDIT',
    category_badge: 'Compliance Audit',
    aliases: ['Compliance Audit', 'Company Compliance Health Audit', 'Statutory Due Diligence Desk'],
    forms: ['MCA Audit', 'RoC Check'],
    keywords: ['compliance audit', 'health check', 'due diligence', 'overdue roc', 'strike off check', 'gst audit', 'director check']
  },
  {
    rel: 'conversion/partner-ecosystems.html',
    id: 'TOOL-BANK-PARTNER',
    category_badge: 'Banking Desk',
    aliases: ['Current Account & Startup Banking Ecosystem'],
    forms: ['Current Account', 'Authorized Dealer'],
    keywords: ['bank account', 'current account', 'ad bank', 'startup banking', 'razorpay', 'payment gateway']
  },
  {
    rel: 'conversion/startup-launch.html',
    id: 'TOOL-STAGE-LAUNCH',
    category_badge: 'Lifecycle Stage',
    aliases: ['Startup Incorporation & Launch Track'],
    forms: ['SPICe+', 'LLP', 'DPIIT'],
    keywords: ['startup launch', 'stage 1', 'incorporation', 'new business setup']
  },
  {
    rel: 'conversion/growth-scale.html',
    id: 'TOOL-STAGE-SCALE',
    category_badge: 'Lifecycle Stage',
    aliases: ['Growth, Cap-Table & Governance Scale Track'],
    forms: ['SHA', 'MR-3', 'CSR-2'],
    keywords: ['growth scale', 'fundraising readiness', 'cap table', 'governance audit']
  },
  {
    rel: 'conversion/exit-restructuring.html',
    id: 'TOOL-STAGE-EXIT',
    category_badge: 'Lifecycle Stage',
    aliases: ['Company Closure, Dormancy & M&A Exit Track'],
    forms: ['STK-2', 'MSC-1', 'Form 24'],
    keywords: ['exit', 'closure', 'strike off', 'dormant', 'merger', 'restructuring']
  },
  {
    rel: 'conversion/index.html',
    id: 'TOOL-CONVERSION-HUB',
    category_badge: 'Tools Hub',
    aliases: ['Statutory Calculators & Intake Desks Hub'],
    forms: ['Calculators', 'Retainer', 'Audits'],
    keywords: ['calculators', 'intake desk', 'tools', 'diagnostic', 'quotation', 'ccs tools']
  }
];

conversionConfigs.forEach(cfg => {
  const m = parsePageMeta(cfg.rel);
  if (!m) return;
  extendedRecords.push({
    id: cfg.id,
    name: m.title,
    vertical_id: 'TOOLS',
    vertical_name: 'Interactive Calculators & Tools',
    category_badge: cfg.category_badge,
    aliases: cfg.aliases,
    forms: cfg.forms,
    entity_types: ['Founders', 'Directors', 'Finance Teams'],
    business_stage: 'Tools & Diagnostics',
    description: m.metaDesc,
    keywords: Array.from(new Set([...cfg.keywords, ...tokenizeKeywords(`${m.title} ${m.metaDesc}`)])),
    route: m.route,
    is_referral: false,
    is_extended: true
  });
});

// 5. All Practice Verticals (/verticals/*.html) & Categories (/categories/*.html)
const verticalsDir = path.join(ROOT, 'verticals');
fs.readdirSync(verticalsDir).filter(f => f.endsWith('.html')).sort().forEach((f, idx) => {
  const rel = `verticals/${f}`;
  const m = parsePageMeta(rel);
  if (!m) return;
  const matchedV = verticals.find(v => f.startsWith(v.vertical_id.slice(1)));
  extendedRecords.push({
    id: matchedV ? `${matchedV.vertical_id}-HUB` : `VERT-${idx}`,
    name: m.title,
    vertical_id: matchedV ? matchedV.vertical_id : 'VERTICALS',
    vertical_name: 'Practice Vertical Hub',
    category_badge: 'Practice Area',
    aliases: matchedV ? [matchedV.vertical_name] : [m.title],
    forms: matchedV ? [matchedV.vertical_id] : [],
    entity_types: ['All Entities'],
    business_stage: 'Practice Area Hub',
    description: m.metaDesc,
    keywords: Array.from(new Set(['practice vertical', 'ccs', ...tokenizeKeywords(`${m.title} ${m.metaDesc}`)])),
    route: m.route,
    is_referral: matchedV ? matchedV.vertical_id === 'V10' : false,
    is_extended: true
  });
});

const catDir = path.join(ROOT, 'categories');
fs.readdirSync(catDir).filter(f => f.endsWith('.html')).sort().forEach((f, idx) => {
  const rel = `categories/${f}`;
  const m = parsePageMeta(rel);
  if (!m) return;
  extendedRecords.push({
    id: `CAT-${String(idx + 1).padStart(2, '0')}`,
    name: m.title,
    vertical_id: 'CATEGORIES',
    vertical_name: 'Service Categories',
    category_badge: 'Category Pillar',
    aliases: [m.title],
    forms: [],
    entity_types: ['All Entities'],
    business_stage: 'Category Hub',
    description: m.metaDesc,
    keywords: Array.from(new Set(['category', 'pillar', 'ccs', ...tokenizeKeywords(`${m.title} ${m.metaDesc}`)])),
    route: m.route,
    is_referral: false,
    is_extended: true
  });
});

// 6. Knowledge Blueprints & Regulatory Guides (/knowledge/*.html)
const knowledgeDir = path.join(ROOT, 'knowledge');
fs.readdirSync(knowledgeDir).filter(f => f.endsWith('.html')).sort().forEach((f, idx) => {
  const rel = `knowledge/${f}`;
  const m = parsePageMeta(rel);
  if (!m) return;
  const headingsText = [...m.doc.querySelectorAll('h2, h3')].slice(0, 12).map(h => h.textContent).join(' ');
  const slugWords = f.replace('.html', '').split('-');
  extendedRecords.push({
    id: `GDE-${String(idx + 1).padStart(2, '0')}`,
    name: m.title,
    vertical_id: 'KNOWLEDGE',
    vertical_name: 'Regulatory Intelligence Guides',
    category_badge: 'Knowledge Guide',
    aliases: [m.title],
    forms: [],
    entity_types: ['Founders', 'Practitioners'],
    business_stage: 'Statutory Blueprint',
    description: m.metaDesc,
    keywords: Array.from(new Set([
      ...slugWords,
      ...tokenizeKeywords(`${m.title} ${m.metaDesc} ${headingsText}`),
      'guide', 'blueprint', 'handbook'
    ])),
    route: m.route,
    is_referral: false,
    is_extended: true
  });
});

// 7. Write cleanly into assets/js/search-index.js without mutating data/search-index.json
const searchIndexJsPath = path.join(ROOT, 'assets', 'js', 'search-index.js');
let jsContent = fs.readFileSync(searchIndexJsPath, 'utf8');
const markerIdx = jsContent.indexOf(MARKER);
if (markerIdx !== -1) {
  jsContent = jsContent.slice(0, markerIdx).trimEnd() + '\n';
}

const appendix = `
${MARKER}
window.CRAFTEGON_EXTENDED_DISCOVERY = ${JSON.stringify(extendedRecords, null, 2)};
if (typeof module !== 'undefined' && module.exports && Array.isArray(module.exports)) {
  module.exports.EXTENDED_DISCOVERY = window.CRAFTEGON_EXTENDED_DISCOVERY;
}
`;

fs.writeFileSync(searchIndexJsPath, jsContent.trimEnd() + '\n' + appendix, 'utf8');

console.log('=== EXTENDED SITEWIDE DISCOVERY GENERATION COMPLETE ===');
console.log(`Total extended sitewide records indexed in assets/js/search-index.js: ${extendedRecords.length}`);
console.log(`  Brand hubs: 3 | Kerala bundles: ${keralaBundles.bundles.length} | Locations: 2 | Tools: ${conversionConfigs.length}`);
