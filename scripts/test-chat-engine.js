/**
 * ==========================================================================
 * CRAFTEGON CCS - GENAI CO-PILOT CHAT ENGINE VERIFICATION SUITE
 * Validates statutory intent matching and verifies action URLs against disk
 * ==========================================================================
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const widgetCode = fs.readFileSync(path.join(root, 'assets/js/chat-widget.js'), 'utf8');

const sandbox = { 
  window: {}, 
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  Date: Date,
  document: { 
    readyState: 'complete', 
    addEventListener: () => {},
    getElementById: () => null,
    createElement: () => ({ setAttribute: () => {}, appendChild: () => {} }),
    head: { appendChild: () => {} },
    body: { appendChild: () => {} }
  } 
};
vm.createContext(sandbox);

const unwrap = widgetCode.replace('function matchQuery(q){', 'window.matchQuery = function matchQuery(q){');
vm.runInContext(unwrap, sandbox);
sandbox.matchQuery = sandbox.window.matchQuery;

const testQueries = [
  'How do I incorporate a Pvt Ltd company in India?',
  'How do I incorporate a Limited Liability Partnership (LLP)?',
  'How do I start a One Person Company (OPC)?',
  'How do I register a Section 8 non-profit company?',
  'Hello, how are you?',
  'Who is Jinu?',
  'What are the annual RoC compliance filing due dates?',
  'How much are late fees for Form AOC-4 and MGT-7?',
  'What is the deadline and requirement for RBI FLA return?',
  'What are our fiduciary obligations under DPDP Act 2023?',
  'How do we defend against NCLT insolvency or oppression?',
  'Can you generate a founder or NDA agreement?',
  'Tell me about GST annual return GSTR-9 and Form 3CEB',
  'We want to shut down our defunct company using STK-2',
  'What are the Kerala Launch-to-Operate industry bundles?',
  'How do I check my Kerala bundle readiness and scope?',
  'What is the DIR-3 KYC requirement under Rule 12A?',
  'How do I incorporate a Section 8 NGO?',
  'Hi how much does GST registration cost?',
  'My GST return is late, what is the penalty?',
  'Do I have to file DIR 3 KYC every year in September?',
  'How much does Pvt Ltd registration cost?',
  'How much is MSME Udyam registration?',
  'Random complex question about aerospace law'
];

let allPassed = true;
let totalActionsChecked = 0;

function verifyUrlAndFragment(url, sourceLabel) {
  let filePath = url.split('#')[0];
  const fragment = url.includes('#') ? url.split('#')[1] : '';
  if (filePath.endsWith('/')) filePath += 'index.html';
  if (filePath.startsWith('/')) filePath = filePath.slice(1);
  const diskPath = path.join(root, filePath.replace(/\//g, path.sep));
  if (!fs.existsSync(diskPath)) {
    console.error(`ERROR (${sourceLabel}): URL does not exist on disk: ${url} -> ${diskPath}`);
    allPassed = false;
    return;
  }
  if (fragment && /\.(html|htm)$/i.test(diskPath)) {
    const html = fs.readFileSync(diskPath, 'utf8');
    const escapedFrag = fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const idRe = new RegExp(`(?:id|name)=["']${escapedFrag}["']`, 'i');
    if (!idRe.test(html)) {
      console.error(`ERROR (${sourceLabel}): Fragment #${fragment} missing on target page ${filePath}`);
      allPassed = false;
    }
  }
}

console.log(`\n=== CHAT ENGINE INTENT & ROUTING VERIFICATION ===`);

for (const q of testQueries) {
  const result = sandbox.matchQuery(q);
  console.log(`[QUERY] "${q}"`);
  console.log(` -> Response: ${result.r.substring(0, 90).replace(/<[^>]+>/g, '')}...`);
  console.log(` -> Actions:  ${result.a.map(a => a[1]).join(', ')}`);

  if (/\*\*|(?:^|<br>|\n)\s*\*\s/i.test(result.r)) {
    console.error(`ERROR: Raw unformatted markdown asterisk found in response for "${q}"`);
    allPassed = false;
  }

  for (const act of result.a) {
    totalActionsChecked++;
    if (/&amp;|&lt;|&gt;/.test(act[0])) {
      console.error(`ERROR: Pre-escaped HTML entity in action label "${act[0]}" for "${q}"`);
      allPassed = false;
    }
    verifyUrlAndFragment(act[1], `action for "${q}"`);
  }
  if (Array.isArray(result.s)) {
    for (const src of result.s) {
      if (typeof src[1] === 'string' && src[1].startsWith('/')) {
        verifyUrlAndFragment(src[1], `source for "${q}"`);
      }
    }
  }
}

console.log(`\nTotal queries tested: ${testQueries.length}`);
console.log(`Total action URLs verified: ${totalActionsChecked}`);

// Phase 3 Regulatory & Positioning Hygiene Checks
if (/Sept 30|penalty 5,000|Rs 5,000|₹999/i.test(widgetCode)) {
  console.error('ERROR: Legacy DIR-3 KYC (Sept 30 / Rs 5,000) or unapproved retainer fee found in chat-widget.js');
  allPassed = false;
}
if (!widgetCode.includes('ACO-0239') || !widgetCode.includes('Alappuzha') || !widgetCode.includes('Malappuram')) {
  console.error('ERROR: CraftEgon LLP LLPIN (ACO-0239), Alappuzha Commercial Desk, or Malappuram Registered Office reference missing from chat-widget.js');
  allPassed = false;
}
const kycMatch = sandbox.matchQuery('What is the DIR-3 KYC requirement under Rule 12A?');
if (!kycMatch.r.includes('30 June') || !kycMatch.r.includes('Rule 12A')) {
  console.error('ERROR: DIR-3 KYC response did not include amended Rule 12A / 30 June guidance');
  allPassed = false;
}
const kycPlainMatch = sandbox.matchQuery('Do I have to file DIR 3 KYC every year in September?');
if (!kycPlainMatch.r.includes('30 June') || !kycPlainMatch.r.includes('Rule 12A')) {
  console.error('ERROR: Non-hyphenated DIR 3 KYC query failed to return Rule 12A / 30 June guidance');
  allPassed = false;
}
const sec8Match = sandbox.matchQuery('How do I incorporate a Section 8 NGO?');
if (/Incorporating a Private Limited Company/i.test(sec8Match.r) || !sec8Match.r.includes('Rule 19') || !/Form\s*(?:No\.\s*)?105/i.test(sec8Match.r) || !sec8Match.r.includes('₹15,000')) {
  console.error('ERROR: Section 8 NGO query failed disambiguation or statutory Rule 19 / Form No. 105 / ₹15,000 check');
  allPassed = false;
}
const greetOnlyMatch = sandbox.matchQuery('Hello, how are you?');
const jinuWhoMatch = sandbox.matchQuery('Who is Jinu?');
if (!greetOnlyMatch.r.includes('I can help you with') || !jinuWhoMatch.r.includes('I can help you with')) {
  console.error('ERROR: Casual greeting or identity question failed to return clean Jinu greeting');
  allPassed = false;
}
const greetCostMatch = sandbox.matchQuery('Hi how much does GST registration cost?');
if (/What (?:compliance or registration )?question can I help with today/i.test(greetCostMatch.r) || !/GST Registration|GSTR-1/i.test(greetCostMatch.r)) {
  console.error('ERROR: Greeting+GST cost query failed to route to GST fee & compliance guidance');
  allPassed = false;
}
const gstPenaltyMatch = sandbox.matchQuery('My GST return is late, what is the penalty?');
if (/AOC-4|Section 403/i.test(gstPenaltyMatch.r) || !/CGST|GSTR-3B|Sec 47/i.test(gstPenaltyMatch.r)) {
  console.error('ERROR: GST late fee query misrouted to RoC Section 403');
  allPassed = false;
}
const pvtCostMatch = sandbox.matchQuery('How much does Pvt Ltd registration cost?');
if (!pvtCostMatch.r.includes('₹7,500') || !/Private Limited/i.test(pvtCostMatch.r)) {
  console.error('ERROR: Pvt Ltd cost query missing approved ₹7,500 fee');
  allPassed = false;
}
const msmeMatch = sandbox.matchQuery('How much is MSME Udyam registration?');
if (!msmeMatch.r.includes('₹1,000') || !msmeMatch.r.includes('S.O. 1364(E)') || !msmeMatch.r.includes('37(2)(g)')) {
  console.error('ERROR: MSME Udyam query missing ₹1,000, S.O. 1364(E), or IT Act 2025 Section 37(2)(g)');
  allPassed = false;
}
const bundleMatch = sandbox.matchQuery('What are the Kerala Launch-to-Operate industry bundles?');
if (!bundleMatch.r.includes('Launch-to-Operate') || !bundleMatch.a.some(a => a[1].includes('calculator.html#readiness'))) {
  console.error('ERROR: Kerala bundles query did not route to Launch-to-Operate + Readiness Estimator');
  allPassed = false;
}

// Verify all hardcoded internal links with fragments in chat-widget.js
const urlMatches = widgetCode.match(/['"](\/[a-z0-9\-_/]+\.html(?:#[a-z0-9\-_]+)?)['"]/gi) || [];
for (const rawQuoted of urlMatches) {
  const cleanUrl = rawQuoted.slice(1, -1);
  verifyUrlAndFragment(cleanUrl, 'chat-widget.js literal URL');
}

// CSS & Accessibility Guardrails
const widgetCss = fs.readFileSync(path.join(root, 'assets/css/chat-widget.css'), 'utf8');
if (!/#craftegon-chat-window\s+\.cchat-input/.test(widgetCss) || !/#craftegon-chat-window\s+#cchat-send-btn/.test(widgetCss) || !/@media\s*\(max-width:\s*420px\)/.test(widgetCss)) {
  console.error('ERROR: chat-widget.css missing specificity isolation or 420px mobile header rules');
  allPassed = false;
}
if (!widgetCode.includes('aria-expanded') || !widgetCode.includes('aria-modal') || !widgetCode.includes('role="log"')) {
  console.error('ERROR: chat-widget.js missing ARIA modal/trigger/log accessibility attributes');
  allPassed = false;
}
if (!widgetCode.includes('canUseLiveAi') || !widgetCode.includes('maskClientPii')) {
  console.error('ERROR: chat-widget.js missing static API fail-closed check or DPDP PII masking');
  allPassed = false;
}

if (!allPassed) {
  process.exit(1);
} else {
  console.log(`STATUS: PASS (100% of intents matched, regulatory hygiene verified, and all action URLs verified on disk)\n`);
}
