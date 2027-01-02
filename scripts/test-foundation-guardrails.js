/**
 * CCS Foundation Guardrails
 * Verifies that high-risk claims and build-time status mutation do not regress.
 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;
function check(ok, label) {
  if (ok) { passed++; console.log('PASS: ' + label); }
  else { failed++; console.error('FAIL: ' + label); }
}
function read(rel) { return fs.readFileSync(path.join(root, rel), 'utf8'); }

const build = read('scripts/build-public.js');
const verify = read('scripts/verify-public-build.js');
const pricingText = read('data/pricing.json');
const pricing = JSON.parse(pricingText);
const dir3Pricing = pricing.find(p => p.service_id === 'V02-SVC-002');
const forms = read('assets/js/forms.js');
const config = read('assets/js/config.js');
const dir3 = read('services/dir3-kyc.html');
const calculator = read('assets/js/calculator.js');
const calculatorHtml = read('conversion/calculator.html');
const home = read('index.html');
const contact = read('contact.html');
const knowledge = read('knowledge/roc-annual-compliance-india-guide.html');
const terms = read('legal/terms.html');
const privacy = read('legal/privacy.html');
const about = read('about.html');

check(build.includes("'data/pricing.json'"), 'Internal pricing register source is excluded from public build');
check(build.includes('sanitizePublicCommercialPricing') && build.includes('COMMERCIALLY_APPROVED'), 'Public build enforces commercial approval gating');
check(verify.includes('Zero unapproved commercial price amounts') && verify.includes('Zero unapproved Offer/price metadata'), 'Public build verifier enforces unapproved pricing leakage checks');
check(!/item\.verification_status\s*=\s*['"]VERIFIED['"]/.test(build), 'Build does not rewrite verification status');
check(!/item\.commercial_approval_state\s*=\s*['"]COMMERCIALLY_APPROVED['"]/.test(build), 'Build does not invent commercial approval');
check(verify.includes("'data/pricing.json'"), 'Public build verifier explicitly forbids internal pricing register file');
check(pricing.length === 54 && pricing.every(p => p.verification_status !== 'UNVERIFIED' && p.verification_status !== 'VERIFIED'), 'Pricing source reflects observed commercial baseline without claiming external audit verification');
check(pricing.every(p => p.commercial_approval_state === 'COMMERCIALLY_APPROVED' && p.tax_inclusion_status === 'EXPLICITLY_EXCLUDED'), 'All 54 pricing records carry owner commercial approval with explicit GST exclusion');
check(dir3Pricing && Array.isArray(dir3Pricing.statutory_penalties) && dir3Pricing.statutory_penalties.length === 0, 'DIR-3 KYC pricing record contains no obsolete fixed ₹5,000 penalty');
check(!/Verified for statutory compliance|Verified under Indian Corporate Law/i.test(pricingText), 'Pricing notes contain no unsupported verification statement');
check(/name=\"dpdp_consent\"/.test(forms) && /!consentControl\.checked/.test(forms), 'Lead forms require affirmative privacy consent');
check(!/mode\s*:\s*['"]no-cors['"]|googleWorkspace\.webhookUrl/.test(forms), 'Lead form code contains no opaque webhook transmission');
check(/result\.success\s*===\s*true/.test(forms) && /lead_reference/.test(forms), 'Lead success requires a confirmed reference');
check(/advertising:\s*\{\s*enabled:\s*false/.test(config), 'Advertising pixels remain disabled pending consent and ID verification');
check(!/4\.9\/5 Verified Rating|100% On-Time SLA|Zero Hidden MCA Surcharges/.test(home), 'Homepage contains no unsupported rating or performance guarantees');
check(!/30th September|September 30|Sept 30|1st October|mandatory annual verification|annual KYC must be filed|₹5,000|₹1,099/i.test(dir3), 'DIR-3 KYC page contains no obsolete deadline, fixed penalty or unapproved fee');
check(/30 June/i.test(dir3) && /third consecutive financial year/i.test(dir3) && /30[- ]days?/i.test(dir3), 'DIR-3 KYC page reflects triennial cycle and 30-day change reporting');
check(!/form-dir3kyc|form-pas6/.test(calculator), 'Section 403 calculator logic excludes DIR-3 KYC and PAS-6');
check(!home.includes('AOC-4, MGT-7, and DIR-3 KYC filings') && !home.includes('DIR-3 KYC</strong> for all board directors by September 30'), 'Homepage does not apply Section 403 or the old annual deadline to DIR-3 KYC');
check(!/content=[\"'][^\"']*[\"']>>/.test(contact) && !/content=[\"'][^\"']*[\"']>>/.test(calculatorHtml) && !/content=[\"'][^\"']*[\"']>>/.test(dir3) && !/content=[\"'][^\"']*[\"']>>/.test(knowledge), 'Key page meta descriptions contain no malformed trailing angle bracket');
check(/Annual ROC Compliance in India: Private Limited Companies &amp; LLPs/.test(knowledge), 'Annual ROC guide social metadata matches its page topic');
check(config.includes('legalEntity: "CraftEgon LLP"') && privacy.includes('CraftEgon LLP, operating through its CraftEgon Corporate Services'), 'Legal entity and CCS business vertical are distinguished in public disclosures');
check(terms.includes('does not currently offer an online SaaS subscription') && !/Starter at ₹1,499|Growth at ₹4,999|Subscriptions auto-renew/i.test(terms), 'Terms do not promise unverified SaaS subscriptions or auto-renewals');
check(!about.includes('Outcome:</strong>') && about.includes('not client testimonials or independently verified case outcomes'), 'About page does not present unsupported case outcomes as track record');
check(!/id=\"form-dir3kyc\"|id=\"form-pas6\"/.test(calculatorHtml), 'Section 403 calculator UI excludes DIR-3 KYC and PAS-6');

const footerComponent = read('components/footer.html');
const footerOpen = (footerComponent.match(/<div\b/g) || []).length;
const footerClose = (footerComponent.match(/<\/div>/g) || []).length;
check(footerOpen === footerClose && footerComponent.includes('if-footer-disclaimer') && !footerComponent.includes('Commercial Desk: Alappuzha (PIN 690501)'), 'Footer component has balanced DOM containers, preserves statutory disclaimer, and omits duplicate bottom PIN copy');
const v01 = read('verticals/01-entity-formation.html');
const v04 = read('verticals/04-statutory-licenses.html');
check(!v01.includes('">s business formation') && !v04.includes('">s seven operational licensing'), 'Vertical hub pages contain no malformed meta-description text leaks');
check(!/aria-label="Company or Entity Name"[^>]*placeholder="e\.g\. 09876543"/.test(dir3), 'DIR-3 KYC DIN input carries matching DIN aria-label');

// UI/UX & Interactive Integrity Regression Guardrails
const navbarCss = read('assets/css/navbar.css');
const homeJs = read('assets/js/home-interactive.js');
const propHtml = read('services/proprietorship-registration.html');
const propJs = read('assets/js/pages/services-proprietorship-registration.js');
const opcHtml = read('services/opc-registration.html');
const opcJs = read('assets/js/pages/services-opc-registration.js');
const partnerHtml = read('services/partnership-registration.html');
const partnerJs = read('assets/js/pages/services-partnership-registration.js');
const sec8Html = read('services/section-8-registration.html');
const sec8Js = read('assets/js/pages/services-section-8-registration.js');
const msmeHtml = read('services/msme-udyam.html');
const msmeJs = read('assets/js/pages/services-msme-udyam.js');
const tmHtml = read('services/trademark-registration.html');
const mgt14Html = read('services/form-mgt14.html');
const rocHtml = read('services/roc-annual-compliance.html');

check(/\.if-mobile-accordion\s*\{[^}]*flex:\s*0\s+0\s+auto/i.test(navbarCss), 'Mobile drawer accordions disable flex-shrink squishing');
check(calculator.includes('updateMobileDockForTab') && calculatorHtml.includes('id="calc-summary-gst"') && calculatorHtml.includes('id="calc-summary-tax"') && calculatorHtml.includes('id="calc-summary-cap"'), 'Calculator mobile dock updates dynamically per active tab with valid summary anchors');
check(propJs.includes("['msme-inv', 'msme-turn']") && !propHtml.includes('prop-inv') && !propJs.includes('prop-inv'), 'Proprietorship MSME calculator binds to valid msme-inv/msme-turn inputs');
check(opcJs.includes("['diag-citizenship', 'diag-existing-opc', 'diag-business-type']") && opcJs.includes("getElementById('sim-event-type')"), 'OPC eligibility & nominee simulator bind to valid controls');
check(partnerJs.includes("getElementById('calc-state-select')") && partnerJs.includes("getElementById('calc-capital-input')"), 'Partnership stamp calculator binds to valid calc-state-select/calc-capital-input');
check(sec8Js.includes("['diag-object', 'diag-promoters']") && sec8Js.includes("getElementById('route-entity-status')") && sec8Html.includes('₹15,000 <span>+ Applicable GST') && sec8Html.includes('₹25,000 <span>+ Applicable GST'), 'Section 8 scripts bind correctly and tier pricing order is non-inverted');
check((msmeHtml + msmeJs).includes('S.O. 1364(E)') && msmeJs.includes('invCr <= 2.5 && netToCr <= 10.0') && msmeJs.includes("'calc-buyer-tax'") && msmeJs.includes("'calc-terms-type'"), 'MSME page reflects S.O. 1364(E) thresholds and valid 43B(h) listeners');
check(!/checked\s+disabled/.test(tmHtml) && !mgt14Html.includes('function switchContext'), 'Trademark Tab 5 checkboxes are interactive and MGT-14 has no dead switchContext');
check(!rocHtml.includes('absolute immunity'), 'RoC annual compliance page contains no absolute immunity overclaim');
check(homeJs.includes("item.classList.toggle('open')"), 'Home FAQ accordion supports independent multi-item expansion');

const startingRoutes = pricing.filter(p => p.pricing_basis === 'STARTING_FROM').map(p => p.canonical_route);
const badStartingBadges = startingRoutes.filter(r => fs.existsSync(path.join(root, r.slice(1))) && read(r.slice(1)).includes('Standard Fixed Fee'));
check(badStartingBadges.length === 0, 'All STARTING_FROM service pages use non-misleading fee badge labels');
check(rocHtml.includes('class="ccs-page-index') && read('services/pvt-ltd-registration.html').includes('class="ccs-page-index'), 'Multi-section service pages include static on-page section index navigation');

if (process.argv.includes('--built')) {
  const distPricing = path.join(root, 'dist-public', 'data', 'pricing.json');
  check(!fs.existsSync(distPricing), 'Public release artifact does not expose internal pricing source');
}

console.log('Foundation guardrails: ' + passed + '/' + (passed + failed) + ' passed');
if (failed) process.exit(1);
