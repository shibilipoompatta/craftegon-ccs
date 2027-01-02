/**
 * ==============================================================================
 * CraftEgon Corporate Services (CCS) Compliance Assistant
 * Dual-mode engine: backend AI gateway when connected, deterministic reference guide otherwise.
 */
(function(){'use strict';
if(typeof window !== 'undefined' && window.__CRAFTEGON_CHAT_INITIALIZED__)return;
if(typeof window !== 'undefined') window.__CRAFTEGON_CHAT_INITIALIZED__=true;

const SESSION_KEY = 'ccs_chat_session_v1';
const MODE_STORAGE_KEY = 'craftegon_chat_mode';
const WA_NUMBER = 'https://wa.me/918606918247';

// --- 1. SOVEREIGN REGULATORY GROUNDING & SYSTEM INSTRUCTIONS ---
const CRAFTEGON_SYSTEM_INSTRUCTION = `You are Jinu, the Corporate Compliance Assistant representing CraftEgon Corporate Services (CCS), a business vertical of CraftEgon LLP (LLPIN: ACO-0239).
CRITICAL IDENTITY & ADDRESSING RULES:
- The visitor chatting with you is a business owner, founder, director, CFO, or prospective client. NEVER address the visitor as "Jinu".
- Do not fabricate fixed outcomes or guarantee regulatory approvals; approvals rest strictly with competent statutory authorities.

CORE INSTITUTIONAL FACTS:
- Legal Entity & Vertical: CraftEgon LLP (LLPIN: ACO-0239) operating CraftEgon Corporate Services (CCS).
- Operational Footprint: Commercial Desk in Alappuzha, Kerala (PIN 690501); MCA Registered Office in Chettipadi, Tirurangadi, Malappuram, Kerala (PIN 676319); Pan-Kerala & Pan-India RoC, RBI & IP coordination.
- Banking Disclosure: CraftEgon LLP / CCS holds zero banking partnerships; we provide KYC & board resolution documentation so clients open accounts independently with any bank they choose.
- Helpdesk: WhatsApp & Phone: +91 86069 18247 | Email: admin@craftegon.com.
- Commercial Fee Separation: Professional fees are always quoted separately from GST, official MCA/IP/state portal fees, and State Stamp Duty at actuals. Starting professional fees include Pvt Ltd ₹7,500, OPC ₹6,500, LLP ₹6,000, Section 8 ₹15,000, Partnership ₹4,500, Proprietorship ₹2,500 (fixed), MSME Udyam ₹1,000 (fixed; govt portal ₹0), DPIIT Startup ₹5,000 (NSWS portal ₹0), Trademark TM-A ₹5,000 (+ official IP India govt fee ₹4,500 individual/MSME/startup or ₹9,000 company per class).

REGULATORY GROUNDING:
1. Companies Act 2013 & MCA V3:
   - Pvt Ltd Incorporation: SPICe+ (INC-32) Part A + Part B (up to 3 new DINs, PAN, TAN, EPFO, ESIC), e-MOA (INC-33), e-AOA (INC-34), AGILE-PRO-S (INC-35). Min 2 directors (1 Indian resident) and 2 shareholders. Mandatory Form INC-20A within 180 days.
   - LLP: FiLLiP form under LLP Act 2008. Min 2 Designated Partners (1 Indian resident). Mandatory Form 3 (LLP Agreement) within 30 days.
   - OPC: Sec 2(62), Rule 3 (Indian citizen, resident or NRI), nominee written consent in Form INC-3, Form INC-20A within 180 days.
   - Section 8 Non-Profit: Rule 19 integrated licensing via SPICe+ Part B (INC-32) using Form INC-13 MOA and Form INC-16 licence (Form INC-12 applies under Rule 20 only when converting an existing commercial company). Post-incorporation tax exemption under Income-tax Act, 2025 Sections 332 & 354 via unified Form No. 105 (Rule 181), preserving legacy Section 12AB/80G continuity.
   - Annual RoC Filings: Form AOC-4 (30 days of AGM, typically Oct 30), Form MGT-7/7A (60 days of AGM, typically Nov 29), Form DPT-3 (June 30), Form MGT-14 (30 days). Section 403 daily additional fee of ₹100/day applies to Sec 92/137 (AOC-4 / MGT-7).
   - DIR-3 KYC (Amended Rule 12A): Triennial cycle due by 30 June following every third consecutive financial year via DIR-3 KYC Web, plus 30-day event-based updates for mobile, email, or address changes.
   - Kerala Approvals: Frame single-window clearances around the transition from K-SWIFT (1999 Act / MSME Facilitation Act) toward the SARAL Keralam Act, 2026 framework alongside LSGD, KSPCB, FSSAI, and Kerala Clinical Establishments.
   - Rule 9B Share Dematerialization & Form PAS-6 (half-yearly); Section 90 SBO Form BEN-2.
   - CCFS-2026: Closed on 15 September 2026; historical relief does not apply to current filings.
2. FEMA 1999: RBI FLA Return on FLAIR due annually by 15 July (revised audited filing due on or before 30 September if filed on provisional figures); FC-GPR within 30 days; FC-TRS within 60 days.
3. Tax, GST & MSME:
   - GST Registration (Sec 22/24), GSTR-9 (>₹2 Cr) & GSTR-9C (>₹5 Cr) due Dec 31. CGST Sec 47 late fee on GSTR-1/3B is ₹50/day (₹20/day Nil) subject to CBIC caps + 18% p.a. Sec 50 interest.
   - MSME Notification S.O. 1364(E) (effective 1 April 2025): Micro <= ₹2.5 Cr inv / ₹10 Cr turnover; Small <= ₹25 Cr / ₹100 Cr; Medium <= ₹125 Cr / ₹500 Cr. MSMED Act Sec 15 (15 days default / 45 days written cap) + Section 43B(h) (1961 Act) / Section 37(2)(g) (Income-tax Act, 2025).`;

// Core knowledge topics mapped cleanly to approved copy and statutory citations
const KB_TOPICS = {
  greeting: {
    r: `Hello! I am <b>Jinu</b>, CraftEgon's Corporate Compliance Assistant. I can help you with business setup, statutory filings, licenses, or compliance today.`,
    a: [
      ['Kerala Readiness Estimator', '/conversion/calculator.html#readiness'],
      ['Explore Services Directory', '/services.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  status_check: {
    r: `Yes, the assistant is active and ready. Ask about company or LLP setup, MCA V3 filings, GST, MSME, or statutory deadlines.`,
    a: [
      ['Explore Services Directory', '/services.html'],
      ['Calculate Filing Fees', '/conversion/calculator.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  section_8: {
    r: `Incorporating a <b>Section 8 Non-Profit Company</b> under the <b>Companies Act, 2013</b>:<ul><li><b>Rule 19 SPICe+ Integrated Licence (Not INC-12):</b> For <i>new</i> Section 8 incorporations, the Central Government licence (Form INC-16) is issued directly through integrated <b>SPICe+ Part B (INC-32)</b> with specialized <b>Form INC-13 MOA</b>. Prior <b>Form INC-12</b> applies under Rule 20 <i>only</i> when converting an existing commercial company.</li><li><b>Non-Profit Lock:</b> Income and surplus must be applied solely toward social, educational, research, charitable, or healthcare objects; dividend distribution to members is strictly prohibited.</li><li><b>Tax Exemption (Income-tax Act, 2025):</b> Incorporation alone does not grant tax exemption. Apply separately under <b>Sections 332 &amp; 354</b> via unified <b>Form No. 105 (Rule 181)</b> (replacing legacy 12AB/80G Forms 10A/10AB), alongside <b>Form CSR-1</b> and NGO Darpan as needed.</li><li><b>CCS Starting Fee:</b> Professional fee starts from <b>₹15,000 + Applicable GST &amp; Govt. Fees</b> (Institutional suite with tax filings from ₹25,000).</li></ul>`,
    a: [
      ['Section 8 Registration Service', '/services/section-8-registration.html'],
      ['Section 8 Governance Guide', '/knowledge/section-8-licensing-governance-guide.html'],
      ['Contact Compliance Desk', '/conversion/retainer-desk.html']
    ]
  },

  gst_late_fees: {
    r: `<b>GST Registration, Late Fees &amp; Return Compliance (CGST Act, 2017):</b><ul><li><b>Delayed Return Late Fee (Sec 47):</b> Late filing of monthly/quarterly <b>GSTR-1 / GSTR-3B</b> attracts <b>₹50/day</b> (₹25 CGST + ₹25 SGST), reduced to <b>₹20/day</b> for Nil tax-liability returns, capped based on annual turnover under CBIC notifications.</li><li><b>Statutory Interest (Sec 50):</b> Delayed net tax payment settled via Electronic Cash Ledger incurs <b>18% p.a.</b> interest from due date expiry.</li><li><b>Registration Thresholds:</b> Standard thresholds are <b>₹40 Lakhs</b> (goods) / <b>₹20 Lakhs</b> (services; ₹10L/₹20L in special-category states), or mandatory from Rupee 1 under Section 24 (interstate taxable supply / e-commerce).</li><li><b>Annual Compliance:</b> <b>Form GSTR-9</b> (&gt;₹2 Cr turnover) and self-certified <b>GSTR-9C</b> (&gt;₹5 Cr turnover) are due annually by <b>31 December</b>.</li></ul>`,
    a: [
      ['GST Rate & ITC Calculator', '/conversion/calculator.html#calc-tab-2'],
      ['GSTR-9/9C Annual Service', '/services/gst-annual.html'],
      ['GST & Tax Intake Desk', '/conversion/tax-intake.html']
    ]
  },

  pricing_overview: {
    r: `<b>Transparent Fee Separation Model (Professional Fees vs. Statutory Outlays):</b><br>CraftEgon CCS quotes professional coordination fees separately from official govt portal fees, stamp duty, and applicable GST:<ul><li><b>Private Limited Company (SPICe+):</b> Starting from <b>₹7,500</b> (+ GST &amp; State Stamp Duty; nil MCA fee up to ₹15L auth. capital)</li><li><b>One Person Company (OPC):</b> Starting from <b>₹6,500</b> (+ GST &amp; Stamp Duty)</li><li><b>Limited Liability Partnership (LLP):</b> Starting from <b>₹6,000</b> (+ GST &amp; Govt./Stamp Fees)</li><li><b>Section 8 Non-Profit Company:</b> Starting from <b>₹15,000</b> (+ GST &amp; Govt. Fees)</li><li><b>Partnership Firm (Deed &amp; RoF):</b> Starting from <b>₹4,500</b> (+ GST &amp; Stamp Duty)</li><li><b>Sole Proprietorship (Udyam &amp; Kit):</b> <b>₹2,500</b> fixed professional fee (+ GST) | <b>MSME Udyam only:</b> <b>₹1,000</b> (+ GST; Govt portal ₹0)</li><li><b>Trademark (Form TM-A):</b> Starting from <b>₹5,000</b> per class (+ IP India govt fee ₹4,500 Individual/MSME/Startup or ₹9,000 Company)</li><li><b>DPIIT Startup India:</b> Starting from <b>₹5,000</b> (+ GST; NSWS Govt portal ₹0)</li></ul>Run our calculator for state stamp duty &amp; entity outlays, or request a Kerala bundle scope:`,
    a: [
      ['Calculate Statutory Outlay', '/conversion/calculator.html'],
      ['Kerala Readiness Scope', '/conversion/calculator.html#readiness'],
      ['Explore All Services', '/services.html']
    ]
  },

  trademark: {
    r: `<b>Trademark Registration &amp; Brand Protection (Form TM-A):</b><ul><li><b>Nice Classification Search:</b> Preliminary identical &amp; phonetic clearance across all 45 Classes (1–34 Goods, 35–45 Services) before filing.</li><li><b>Official IP India Govt Fee:</b> <b>₹4,500</b> per class for Individuals, Startups (DPIIT), and MSME Udyam holders (50% rebate); <b>₹9,000</b> per class for non-MSME Companies/LLPs.</li><li><b>CCS Professional Fee:</b> Starting from <b>₹5,000 + Applicable GST &amp; Govt. Fees</b> per class.</li><li><b>Examination Objections:</b> Section 9 (absolute/descriptive) or Section 11 (relative similarity) replies must be filed strictly within <b>30 days of FER receipt</b> under Rule 33(4).</li></ul>`,
    a: [
      ['Trademark Clearance & Filing', '/services/trademark-registration.html#tm-compliance-suite'],
      ['Trademark Complete Guide', '/knowledge/trademark-registration-complete-guide.html'],
      ['Opposition & Objection Desk', '/conversion/trademark-search.html']
    ]
  },

  kerala: {
    r: `<b>Kerala Launch-to-Operate + Year-1 Governance Bundles</b> (under <b>CraftEgon LLP</b>: Alappuzha Commercial Desk &amp; Malappuram Regd. Office):<ul><li><b>Kerala Single-Window Transition:</b> Pre-launch dossiers align with Kerala's ongoing transition from <b>K-SWIFT</b> (under the 1999 Act / MSME Facilitation Act) toward the <b>SARAL Keralam Act, 2026</b> single-window clearance framework.</li><li><b>Clinics &amp; Diagnostics:</b> Single-window routing, Kerala Clinical Establishments registration readiness, KSPCB BMW &amp; doctor/equipment SLAs.</li><li><b>EXIM &amp; Cold-Chain:</b> DGFT IEC, port AD Code, Export LUT, RCMC, warehouse single-window/KSPCB clearances, CHA &amp; cold-chain SLAs &amp; FEMA.</li><li><b>Food &amp; Spice Units:</b> Entity + Udyam, K-SWIFT / SARAL Keralam &amp; KSPCB CTE/CTO, FSSAI manufacturing, Legal Metrology &amp; distributor pacts.</li><li><b>Hospitality &amp; Resorts:</b> Asset/operating SPV, LSGD/KSPCB STP/Fire dossiers, leases, OTA terms &amp; NRI/FEMA (RBI FLA 15 July / 30 September provisional revision).</li><li><b>EdTech &amp; Academies:</b> Pvt Ltd/DPIIT/KSUM, faculty IP assignment, DPDP minor privacy &amp; refund charter.</li></ul><i>Note: Statutory approvals and clearance dates rest solely with competent government authorities.</i>`,
    a: [
      ['Run Readiness Estimator', '/conversion/calculator.html#readiness'],
      ['Explore Kerala Bundles', '/index.html#kerala-bundles'],
      ['Request Scoped Quote', '/contact.html']
    ]
  },

  llp: {
    r: `Incorporating a <b>Limited Liability Partnership (LLP)</b> under the <b>LLP Act, 2008</b> &amp; MCA V3 (CCS fee from <b>₹6,000 + Applicable GST &amp; Govt./Stamp Fees</b>):<ul><li><b>Name Reservation:</b> File RUN-LLP or reserve directly inside integrated <b>Form FiLLiP</b>.</li><li><b>Designated Partners &amp; DSC:</b> Min. 2 Designated Partners (at least 1 resident in India), Class-3 DSCs &amp; Form 9 consents.</li><li><b>DPIN &amp; CoI:</b> Up to 2 new DPINs are allotted via FiLLiP; CRC issues Certificate of Incorporation + LLPIN.</li><li><b>Form 3 (Mandatory Agreement):</b> Execute the LLP Agreement on required state stamp paper and file in <b>Form 3 within 30 days</b> of incorporation.</li></ul>`,
    a: [
      ['LLP Registration Service', '/services/llp-registration.html'],
      ['Calculate Filing Fees', '/conversion/calculator.html'],
      ['LLP FiLLiP Guide', '/knowledge/llp-incorporation-fillip-guide.html']
    ]
  },

  partnership: {
    r: `Registering a <b>Partnership Firm</b> under the <b>Indian Partnership Act, 1932</b> (CCS fee from <b>₹4,500 + Applicable GST &amp; Stamp Duty</b>):<ul><li><b>Deed Drafting:</b> Customized Partnership Deed with Sec 40(b) remuneration clauses, interest limits &amp; Sec 42(c) non-dissolution terms.</li><li><b>State Stamp Duty:</b> Execute on applicable state stamp paper (check state calculator on service page; e.g., Kerala Stamp Act Art 44).</li><li><b>RoF Registration (Form A / Form C):</b> Attested submission under Section 58 with Registrar of Firms (via Kerala eGroops 2.0 or State RoF), curing Section 69 court enforceability restrictions.</li></ul>`,
    a: [
      ['Partnership Registration Service', '/services/partnership-registration.html'],
      ['Partnership RoF Handbook', '/knowledge/partnership-firm-deed-rof-handbook.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  pvt_ltd: {
    r: `Incorporating a <b>Private Limited Company</b> under the <b>Companies Act, 2013</b> via MCA V3 (CCS fee from <b>₹7,500 + Applicable GST &amp; Stamp Duty</b>):<ul><li><b>Structure:</b> Minimum 2 Directors (at least 1 Indian resident) and 2 Shareholders.</li><li><b>SPICe+ (INC-32) Part A &amp; Part B:</b> Integrated name reservation, incorporation, up to 3 new DINs, PAN, TAN, EPFO &amp; ESIC registration (paired with e-MOA INC-33, e-AOA INC-34 &amp; AGILE-PRO-S INC-35).</li><li><b>Banking Independence:</b> CCS prepares bank-ready board resolution &amp; KYC packs for whichever bank you choose (zero bank tie-ups).</li><li><b>Post-Incorporation Mandate:</b> File <b>Form INC-20A</b> (Commencement of Business) within 180 days of capital subscription.</li></ul>`,
    a: [
      ['Pvt Ltd Formation Service', '/services/pvt-ltd-registration.html'],
      ['Calculate Incorporation Outlay', '/conversion/calculator.html'],
      ['SPICe+ MCA V3 Blueprint', '/knowledge/spice-plus-mca-v3-blueprint.html']
    ]
  },

  opc: {
    r: `Incorporating a <b>One Person Company (OPC)</b> under <b>Section 2(62)</b> &amp; Rule 3 (CCS fee from <b>₹6,500 + Applicable GST &amp; Stamp Duty</b>):<ul><li><b>Eligibility:</b> Single natural person who is an <b>Indian citizen</b> (resident or NRI); minimum 1 director (member may serve as director).</li><li><b>Mandatory Nominee:</b> Appoint a Nominee with prior written consent via integrated SPICe+ / <b>Form INC-3</b> framework.</li><li><b>Privileges &amp; Post-Incorp:</b> Exempt from AGMs (Sec 96) and Cash Flow Statements; mandatory <b>Form INC-20A</b> within 180 days.</li></ul>`,
    a: [
      ['OPC Registration Service', '/services/opc-registration.html'],
      ['Calculate Filing Fees', '/conversion/calculator.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  proprietorship: {
    r: `Establishing a <b>Sole Proprietorship</b> in India &amp; Kerala (CCS setup fee <b>₹2,500 + GST</b>; Udyam alone <b>₹1,000 + GST</b>):<ul><li><b>Legal Entity:</b> Operates on the proprietor's personal PAN (unlimited personal liability).</li><li><b>MSME Udyam (S.O. 1364(E)):</b> Official govt portal <code>udyamregistration.gov.in</code> charges ₹0; effective April 2025, Micro limit is ≤ ₹2.5 Cr inv / ≤ ₹10 Cr turnover.</li><li><b>Banking &amp; Kerala Registrations:</b> Current account opening requires two business proofs (e.g., Udyam + GST REG-06 or Kerala Shops &amp; Establishments registration via LCAS).</li></ul>`,
    a: [
      ['Proprietorship Service', '/services/proprietorship-registration.html'],
      ['Proprietorship & RBI Handbook', '/knowledge/sole-proprietorship-udyam-gst-banking-guide.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  society: {
    r: `Registering a <b>Charitable or Welfare Society</b> in India &amp; Kerala:<ul><li><b>Kerala Unified Act (Act 14 of 2025):</b> Commenced <b>1 January 2026</b> (S.R.O. 1435/2025), superseding split 1860/1955 laws under District Registrars (General).</li><li><b>Requirements:</b> Minimum <b>7 adult founders</b>, MoA &amp; Bye-laws, Governing Body list &amp; audited accounts within <b>21 days of AGM</b> (Sec 19).</li><li><b>Tax &amp; Foreign Funds:</b> Separate <b>Form No. 105 (Sec 332/354)</b>, NGO Darpan &amp; MHA FCRA approvals required.</li></ul>`,
    a: [
      ['Society Registration Service', '/services/society-registration.html'],
      ['Kerala Act 2025 Handbook', '/knowledge/society-registration-kerala-act-2025-handbook.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  trust: {
    r: `Registering a <b>Public Charitable Trust</b> in India &amp; Kerala:<ul><li><b>Statutory Framework:</b> Executed as a Trust Deed under the Registration Act, 1908 (Indian Trusts Act, 1882 covers private trusts).</li><li><b>Kerala Stamp Duty &amp; PEARL:</b> 2% ad-valorem stamp duty (Art 57; e-stamping ≥ ₹1L) + 2% registration fee via PEARL SRO token.</li><li><b>Income-tax Act, 2025 (w.e.f. 1 Apr 2026):</b> Unified <b>Form No. 105</b> (Rule 181) for Sec 332 NPO exemption &amp; Sec 354 donor deduction, issued with 16-digit URN in <b>Form No. 107</b>.</li></ul>`,
    a: [
      ['Trust Registration Service', '/services/trust-registration.html'],
      ['Trust & Sec 332 Handbook', '/knowledge/charitable-trust-deed-sro-sec332-handbook.html'],
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  dpiit: {
    r: `<b>DPIIT Startup India Recognition</b> under Notification <b>G.S.R. 108(E)</b> (4 Feb 2026; CCS fee from <b>₹5,000 + GST</b>; Govt Portal ₹0):<ul><li><b>Expanded Ceilings:</b> Standard startups qualify up to <b>10 years &amp; ₹200 Cr</b> turnover; <b>Deep Tech Startups</b> qualify up to <b>20 years &amp; ₹300 Cr</b> turnover across Pvt Ltd, OPC, LLP, Regd Partnership, and Cooperative Societies.</li><li><b>Tax Holiday &amp; Angel Tax:</b> Income-tax Act, 2025 <b>Section 140</b> (legacy 80-IAC, requires separate IMB approval) &amp; Section 56(2)(viib) Angel Tax abolished effective 1 April 2025 (FEMA/Sec 68 rules remain).</li><li><b>Rebates &amp; Grants:</b> 80% Patent &amp; 50% Trademark filing rebates plus KSUM / SISFS eligibility.</li></ul>`,
    a: [
      ['DPIIT Startup Service', '/services/dpiit-startup-india.html'],
      ['G.S.R. 108(E) & Sec 140 Handbook', '/knowledge/dpiit-startup-india-gsr108e-sec140-handbook.html'],
      ['Angel Tax Abolition Brief', '/knowledge/angel-tax-abolition-sec56viib-sec68-fema-guide.html']
    ]
  },

  dir3_kyc: {
    r: `<b>Director KYC (DIR-3 KYC / Amended Rule 12A):</b><ul><li><b>Triennial Filing Cycle:</b> Under amended Rule 12A (G.S.R. 943(E)), DIR-3 KYC is generally due once in every <b>third consecutive financial year by 30 June</b> following that cycle via <b>DIR-3 KYC Web</b>; confirm your DIN's exact cycle on MCA V3 rather than older September annual assumptions.</li><li><b>30-Day Event Updates:</b> Specified changes to personal mobile number, email address, or residential address must still be intimated within <b>30 days</b> of the change.</li><li><b>Late Fee Separation:</b> Section 403 daily additional fees apply to annual Sec 92/137 filings (AOC-4 / MGT-7), separate from Rule 12A DIN KYC rules.</li></ul>`,
    a: [
      ['DIR-3 KYC Compliance Service', '/services/dir3-kyc.html'],
      ['MCA V3 Filing Guide', '/knowledge/mca-v3-filing-guide.html'],
      ['RoC Annual Retainer', '/services/roc-annual-compliance.html']
    ]
  },

  roc_annual: {
    r: `Annual RoC Compliance &amp; Statutory Filings under the <b>Companies Act, 2013</b> &amp; <b>LLP Act, 2008</b>:<ul><li><b>Companies:</b> <b>Form AOC-4</b> (30 days of AGM, typically Oct 30 under Sec 137), <b>Form MGT-7/7A</b> (60 days of AGM, typically Nov 29 under Sec 92), <b>Form DPT-3</b> (due June 30), and <b>Form MGT-14</b> (30 days for special/board resolutions).</li><li><b>LLPs:</b> <b>Form 11</b> (Annual Return due May 30) and <b>Form 8</b> (Statement of Accounts &amp; Solvency due Oct 30).</li><li><b>DIR-3 KYC (Rule 12A):</b> Triennial cycle by <b>30 June</b> + 30-day contact/address updates.</li><li><b>Rule 9B Demat &amp; SBO:</b> Form <b>PAS-6</b> half-yearly (non-small private companies) &amp; Form <b>BEN-2</b> (Sec 90).</li><li><b>CCFS-2026:</b> Closed on <b>15 September 2026</b>; standard MCA fees apply.</li></ul>`,
    a: [
      ['RoC Annual Retainer Plan', '/services/roc-annual-compliance.html'],
      ['MCA V3 Filing Guide', '/knowledge/mca-v3-filing-guide.html'],
      ['Calculate RoC Late Fees', '/conversion/calculator.html']
    ]
  },

  roc_late_fees: {
    r: `<b>MCA / RoC Late Additional Fees (Section 403 First Proviso):</b><ul><li><b>AOC-4 &amp; MGT-7 (Sec 92 / Sec 137):</b> Overdue annual returns/financials incur <b>₹100/day per overdue form</b> without statutory upper ceiling from due date expiry.</li><li><b>LLP Form 8 &amp; Form 11:</b> Also carry ₹100/day statutory additional filing fees per form upon default.</li><li><b>DIR-3 KYC (Rule 12A):</b> Triennial <b>30 June</b> cycle with 30-day change updates. Verify exact DIN reactivation rules directly against MCA V3.</li><li><b>CCFS-2026:</b> Expired <b>15 September 2026</b>; historical relief does not apply to current filings.</li></ul>`,
    a: [
      ['Open Sec 403 Late Fee Calculator', '/conversion/calculator.html#annual'],
      ['RoC Annual Retainer', '/services/roc-annual-compliance.html'],
      ['Annual Retainer Desk', '/conversion/retainer-desk.html']
    ]
  },

  retainer: {
    r: `<b>CraftEgon Corporate Services (CCS): Retainer &amp; Governance Desk</b><ul><li><b>Continuous Compliance Tracking:</b> Planned AOC-4, MGT-7/7A, DPT-3, Rule 12A triennial DIR-3 KYC (30 June), GSTR-1/3B/9, and RBI FLA (15 July / 30 September revision if provisional) calendars.</li><li><b>Commercial Transparency:</b> Separate professional retainer scoping vs. govt portal fees &amp; stamp duty at actuals.</li><li><b>Multi-Stage Advisory:</b> Setup, Kerala pre-launch clearances, contracts &amp; year-round PCS/CA oversight.</li></ul>`,
    a: [
      ['Corporate Retainer Desk', '/conversion/retainer-desk.html'],
      ['RoC Compliance Tiers', '/services/roc-annual-compliance.html'],
      ['Kerala Readiness Estimator', '/conversion/calculator.html#readiness']
    ]
  },

  fema: {
    r: `<b>FEMA 1999 &amp; RBI Cross-Border Filings:</b><ul><li><b>RBI FLA Return (FLAIR Portal):</b> Mandatory annual return due by <b>15 July</b> for Indian entities holding FDI or ODI; if filed with unaudited provisional figures by 15 July, a revised audited return must be filed on or before <b>30 September</b>.</li><li><b>Form FC-GPR (FIRMS Portal):</b> Within 30 days of equity/instrument allotment to non-residents.</li><li><b>Form FC-TRS:</b> Within 60 days of share transfer between resident and non-resident shareholders.</li><li><b>Foreign Entities:</b> Annual Activity Certificate &amp; MCA Form <b>FC-3 / FC-4</b> for Branch / Liaison Offices.</li></ul>`,
    a: [
      ['RBI FLA Return Service', '/services/rbi-fla-return.html'],
      ['Cross-Border Retainer Desk', '/conversion/cross-border-retainer.html'],
      ['FEMA Consultation', '/conversion/fema-consultation.html']
    ]
  },

  dpdp: {
    r: `<b>DPDP Act, 2023 &amp; CERT-In Cybersecurity Standards:</b><ul><li><b>Data Fiduciaries:</b> Itemised, unbundled privacy notice &amp; affirmative consent with clear withdrawal rights.</li><li><b>Significant Data Fiduciaries:</b> Resident Data Protection Officer (DPO), DPIAs &amp; periodic data audits.</li><li><b>Statutory Exposure:</b> Administrative penalties up to ₹250 Crores for security safeguard failures; CERT-In reportable cyber incidents within 6 hours.</li></ul>`,
    a: [
      ['DPDP Compliance Audit', '/services/dpdp-compliance-audit.html'],
      ['Request DPDP Gap Assessment', '/conversion/dpdp-audit-request.html'],
      ['Cyber Incident Desk', '/services/cyber-incident-reporting.html']
    ]
  },

  tax_transfer_pricing: {
    r: `<b>Corporate Income Tax, Audit &amp; Transfer Pricing Milestones:</b><ul><li><b>Form 3CEB:</b> Transfer Pricing report under Sec 92E for international / specified domestic transactions due <b>31 October</b>.</li><li><b>Form 10B / 10BB &amp; ITR-7:</b> Statutory audit &amp; return filings for Section 8 entities &amp; charitable trusts (Income-tax Act, 2025 Sec 332/354 regime).</li><li><b>GST Annual Return:</b> GSTR-9 (&gt;₹2 Cr) and GSTR-9C (&gt;₹5 Cr) due by <b>31 December</b>.</li></ul>`,
    a: [
      ['Transfer Pricing Filing (3CEB)', '/services/form-3ceb.html'],
      ['Corporate Tax Intake Portal', '/conversion/tax-intake.html'],
      ['Transfer Pricing Guide', '/knowledge/transfer-pricing-guide.html']
    ]
  },

  disputes_nclt: {
    r: `<b>Corporate Governance Disputes &amp; Independent Counsel Boundary:</b><ul><li><b>Secretarial Chronology (CCS):</b> Board meeting notice audits, Sec 169 director removal records, statutory register extracts &amp; RoC filings (DIR-12, MGT-14, post-order INC-28).</li><li><b>Litigation Boundary (Advocates Act, 1961):</b> Oppression &amp; Mismanagement (Sec 241/242), IBC (Sec 7/9), and DIN Restoration Writs (Art 226) before NCLT/High Courts are conducted solely by independent practicing Advocates under a separate Vakalatnama.</li></ul>`,
    a: [
      ['Confidential Dossier Scoping', '/conversion/dispute-consultation.html'],
      ['NCLT Insolvency Defense', '/services/nclt-insolvency-defense.html'],
      ['DIN Restoration Guide', '/knowledge/director-disqualification-guide.html']
    ]
  },

  contracts_ip: {
    r: `<b>Commercial Documentation &amp; Software / IP Support:</b><ul><li><b>Contract Templates &amp; Drafting:</b> NDAs, Founder Shareholder Agreements, SaaS MSAs, Vendor SLAs &amp; Employment Handbooks.</li><li><b>Contract Redlining:</b> Commercial contract risk review &amp; clause structuring.</li><li><b>Software &amp; Trademark IPR:</b> Software copyrights, patents &amp; TM-A clearances.</li></ul>`,
    a: [
      ['Document Drafter', '/conversion/ai-document-generator.html'],
      ['Trademark Clearance Search', '/services/trademark-registration.html#tm-compliance-suite'],
      ['Contract Legal Review', '/conversion/contract-intake.html']
    ]
  },

  strike_off: {
    r: `<b>Voluntary Closure (Strike-Off) &amp; Dormant Status (Companies Act, 2013):</b><ul><li><b>Form STK-2 (Sec 248):</b> Fast-track strike-off for companies with nil assets/liabilities after settling overdue filings and closing bank accounts.</li><li><b>Form MSC-1 (Sec 455):</b> Inactive entities wishing to preserve their corporate name &amp; asset ownership can apply for <b>Dormant Company</b> status.</li></ul>`,
    a: [
      ['Form STK-2 Strike-Off Service', '/services/form-stk2-strike-off.html'],
      ['Dormant Status (MSC-1) Filing', '/services/form-msc1-dormant.html'],
      ['LLP Form 24 Closure', '/services/llp-form24-strike-off.html']
    ]
  },

  msme: {
    r: `<b>MSME Classification (S.O. 1364(E)) &amp; 43B(h) / 37(2)(g) Payment Rules:</b><ul><li><b>April 2025 Revised Ceilings:</b> Micro (Inv ≤ ₹2.5 Cr / Turnover ≤ ₹10 Cr), Small (≤ ₹25 Cr / ≤ ₹100 Cr), Medium (≤ ₹125 Cr / ≤ ₹500 Cr); export turnover is excluded.</li><li><b>Payment Timeline (MSMED Sec 15):</b> 15-day default without written agreement, capped at <b>45 days</b> maximum even with written terms.</li><li><b>Tax Disallowance:</b> Overdue dues to registered Micro &amp; Small suppliers beyond FY end trigger expense disallowance under <b>Sec 43B(h) (1961 Act) / Sec 37(2)(g) (Income-tax Act, 2025)</b>.</li><li><b>CCS Udyam Fee:</b> Assisted Udyam filing fee <b>₹1,000 + Applicable GST</b> (Official Udyam portal: ₹0).</li></ul>`,
    a: [
      ['MSME Udyam & 43B(h) Suite', '/services/msme-udyam.html'],
      ['MSME Payment Tracker', '/conversion/calculator.html#calc-tab-3'],
      ['MSME Tax Guide', '/knowledge/msme-section-43bh-section-37-2g-tax-guide.html']
    ]
  },

  contact: {
    r: `<b>CraftEgon Corporate Services (CCS): Direct Advisory Desk</b><ul><li><b>Legal Entity:</b> CraftEgon LLP (LLPIN: ACO-0239)</li><li><b>Phone &amp; WhatsApp:</b> +91 86069 18247 (Mon–Sat, 9 AM – 7 PM IST)</li><li><b>Email:</b> admin@craftegon.com</li><li><b>Operational Footprint:</b> Commercial Desk in <b>Alappuzha, Kerala</b> &amp; MCA Registered Office in Chettipadi, <b>Malappuram</b>, Kerala; Pan-Kerala &amp; Pan-India execution support.</li></ul>`,
    a: [
      ['Kerala Readiness Check', '/conversion/calculator.html#readiness'],
      ['Book Scope Call', '/contact.html'],
      ['Chat Live on WhatsApp', 'https://wa.me/918606918247']
    ]
  }
};

const WEIGHTED_RULES = [
  { id: 'status_check', requireAll: [['ai', 'jinu', 'bot', 'system', 'copilot', 'assistant'], ['work', 'active', 'online', 'live', 'status', 'running', 'ping', 'hear me']] },
  { id: 'section_8', phrases: [['section 8', 14], ['sec 8', 14], ['non profit', 12], ['nonprofit', 12], ['charitable company', 12], ['ngo', 10], ['inc-16', 10], ['inc-13', 10], ['inc-12', 8]] },
  { id: 'dir3_kyc', phrases: [['dir-3', 14], ['dir 3', 14], ['dir3', 14], ['rule 12a', 14], ['din kyc', 14], ['director kyc', 14]] },
  { id: 'gst_late_fees', phrases: [['gst', 9], ['gstin', 10], ['gstr-1', 12], ['gstr-3b', 12], ['gstr-9', 12], ['gstr-9c', 12], ['gstr-2b', 12], ['gstr1', 12], ['gstr3b', 12], ['gstr9', 12], ['gstr2b', 12], ['itc', 8], ['blocked credit', 10], ['17(5)', 10], ['section 47', 10]] },
  { id: 'trademark', phrases: [['trademark', 12], ['tm-a', 12], ['nice class', 12], ['wordmark', 10], ['brand name', 9], ['logo registration', 10], ['opposition', 9], ['section 9', 7], ['section 11', 7]] },
  { id: 'msme', phrases: [['msme', 10], ['udyam', 12], ['43bh', 14], ['43b(h)', 14], ['37(2)(g)', 14], ['45 day', 10], ['samadhaan', 12], ['1364(e)', 12], ['msme-1', 10]] },
  { id: 'dpiit', phrases: [['dpiit', 14], ['startup india', 14], ['gsr 108', 12], ['108(e)', 12], ['deep tech', 12], ['80-iac', 12], ['80iac', 12], ['section 140', 12], ['angel tax', 12], ['56(2)(viib)', 12], ['ksum', 10], ['nsws', 10]] },
  { id: 'trust', phrases: [['charitable trust', 14], ['trust deed', 14], ['public trust', 12], ['indian trusts act', 12], ['section 332', 12], ['section 354', 12], ['form 105', 12], ['form 107', 12], ['pearl', 8], ['trust', 7]] },
  { id: 'society', phrases: [['society registration', 14], ['kerala societies', 14], ['society moa', 12], ['bye-laws', 10], ['travancore-cochin', 12], ['1860 act', 10], ['ngo darpan', 8], ['society', 8]] },
  { id: 'partnership', phrases: [['partnership firm', 14], ['partnership deed', 14], ['registrar of firms', 14], ['egroops', 12], ['section 58', 10], ['section 59', 10], ['section 69', 10], ['partnership', 9], ['rof', 9]] },
  { id: 'proprietorship', phrases: [['proprietorship', 14], ['sole proprietor', 14], ['proprietor', 12], ['kerala shops', 10], ['shop act', 10], ['current account documents', 10]] },
  { id: 'opc', phrases: [['one person company', 14], ['opc', 13], ['inc-3', 12], ['nominee director', 12], ['solo founder', 10]] },
  { id: 'llp', phrases: [['limited liability partnership', 14], ['llp', 12], ['fillip', 14], ['run-llp', 14], ['dpin', 12], ['form 3', 10]] },
  { id: 'pvt_ltd', phrases: [['private limited', 11], ['pvt ltd', 11], ['spice+', 12], ['spice plus', 12], ['inc-32', 12], ['inc-33', 12], ['inc-34', 12], ['agile-pro', 12], ['inc-20a', 10], ['incorporate', 6], ['company registration', 8], ['register company', 8], ['form company', 7]] },
  { id: 'roc_late_fees', phrases: [['section 403', 14], ['roc late fee', 14], ['mca penalty', 14], ['late fee', 8], ['overdue', 9], ['penalty', 7], ['ccfs', 10], ['delay penalty', 10]] },
  { id: 'roc_annual', phrases: [['aoc-4', 13], ['mgt-7', 13], ['mgt-14', 12], ['dpt-3', 12], ['pas-6', 12], ['ben-2', 12], ['rule 9b', 12], ['annual filing', 11], ['roc compliance', 11], ['annual compliance', 10], ['due date', 7], ['agm', 8]] },
  { id: 'kerala', phrases: [['kerala', 9], ['k-swift', 12], ['saral keralam', 14], ['1999 act', 10], ['single window', 11], ['clinical establishment', 12], ['kspcb', 12], ['lsgd', 12], ['clinic', 9], ['diagnostic', 9], ['exim', 9], ['cold-chain', 10], ['cold chain', 10], ['food unit', 10], ['spice unit', 10], ['hospitality', 10], ['resort', 10], ['edtech', 10], ['bundle', 9], ['readiness', 9]] },
  { id: 'fema', phrases: [['fema', 13], ['fla return', 14], ['rbi fla', 14], ['flair', 12], ['fc-gpr', 14], ['fcgpr', 14], ['fc-trs', 14], ['fctrs', 14], ['fdi', 10], ['odi', 10], ['nri', 8], ['non-resident', 10], ['firms portal', 12], ['fc-3', 10], ['fc-4', 10], ['foreign', 7]] },
  { id: 'dpdp', phrases: [['dpdp', 14], ['data privacy', 13], ['data protection', 13], ['data fiduciary', 13], ['cert-in', 13], ['dpo', 10], ['cyber', 9], ['privacy act', 11]] },
  { id: 'tax_transfer_pricing', phrases: [['transfer pricing', 14], ['3ceb', 14], ['itr-7', 14], ['form 10b', 14], ['10bb', 12], ['corporate tax', 10], ['tax', 5]] },
  { id: 'disputes_nclt', phrases: [['nclt', 14], ['oppression', 13], ['mismanagement', 13], ['insolvency', 13], ['cirp', 13], ['disqualif', 12], ['din restoration', 14], ['section 241', 12], ['section 242', 12], ['dispute', 9], ['writ', 10]] },
  { id: 'strike_off', phrases: [['stk-2', 14], ['strike off', 14], ['strike-off', 14], ['msc-1', 14], ['dormant', 13], ['close company', 13], ['close down', 12], ['shut down', 12], ['winding up', 12]] },
  { id: 'contracts_ip', phrases: [['agreement', 9], ['contract', 9], ['nda', 11], ['sha', 10], ['copyright', 11], ['patent', 10], ['ipr', 10], ['draft', 8]] },
  { id: 'retainer', phrases: [['retainer', 11], ['compliance desk', 10], ['ongoing compliance', 10], ['subscription', 9], ['starter plan', 9]] },
  { id: 'contact', phrases: [['contact', 10], ['phone', 9], ['whatsapp', 10], ['email', 9], ['office', 8], ['address', 9], ['call', 7], ['admin@craftegon.com', 12]] },
  { id: 'pricing_overview', phrases: [['pricing', 11], ['price', 9], ['how much', 10], ['cost', 7], ['fee', 6], ['fees', 6], ['charges', 8], ['quote', 7]] }
];

const ENTITY_PRICE_LINES = {
  pvt_ltd: '<b>Approved Fee Note (Private Limited):</b> CCS starting professional fee is <b>₹7,500 + Applicable GST &amp; State Stamp Duty</b> (MCA statutory fee is NIL up to ₹15L auth. capital).',
  llp: '<b>Approved Fee Note (LLP):</b> CCS starting professional fee is <b>₹6,000 + Applicable GST &amp; Govt./Stamp Fees</b>.',
  opc: '<b>Approved Fee Note (OPC):</b> CCS starting professional fee is <b>₹6,500 + Applicable GST &amp; Stamp Duty</b>.',
  section_8: '<b>Approved Fee Note (Section 8):</b> CCS starting professional fee is <b>₹15,000 + Applicable GST &amp; Govt. Fees</b>.',
  partnership: '<b>Approved Fee Note (Partnership Firm):</b> CCS starting professional fee is <b>₹4,500 + Applicable GST &amp; Stamp Duty</b>.',
  proprietorship: '<b>Approved Fee Note (Sole Proprietorship):</b> CCS package fee is <b>₹2,500 + Applicable GST</b> (Udyam govt portal fee ₹0).',
  msme: '<b>Approved Fee Note (MSME Udyam):</b> CCS assisted filing fee is <b>₹1,000 + Applicable GST</b> (Official Udyam portal fee: ₹0).',
  trademark: '<b>Approved Fee Note (Trademark TM-A):</b> CCS professional fee starts from <b>₹5,000 + Applicable GST</b> per class, plus IP India govt fee (₹4,500 Individual/MSME/Startup or ₹9,000 Company).',
  dpiit: '<b>Approved Fee Note (DPIIT Startup):</b> CCS professional fee starts from <b>₹5,000 + Applicable GST</b> (NSWS portal govt fee: ₹0).',
  gst_late_fees: '<b>GST Fee Separation Note:</b> Official GST registration (Form REG-01 on gst.gov.in) carries <b>₹0 statutory government fee</b>. CCS GSTR-9 Annual Return reconciliation starts from <b>₹12,000 + Applicable GST</b> (GSTR-9 + 9C from ₹20,000); standalone REG-01/monthly filing retainers are scoped via our Tax Intake Desk.'
};

const PILLS = [
  ['Kerala Bundles', 'What are the Kerala Launch-to-Operate industry bundles?'],
  ['Pricing & Fees', 'What are your registration and compliance pricing fees?'],
  ['Incorporate Pvt Ltd', 'How do I incorporate a Pvt Ltd company in India?'],
  ['Section 8 NGO', 'How do I incorporate a Section 8 non-profit company?'],
  ['GST & Late Fees', 'Tell me about GST registration and late filing penalties'],
  ['MCA Due Dates', 'What are annual RoC compliance filing due dates?'],
  ['RoC Late Fees', 'How much are Section 403 late fees for Form AOC-4 and MGT-7?'],
  ['DIR-3 KYC', 'What is the DIR-3 KYC requirement under Rule 12A?'],
  ['MSME 43B(h)', 'Explain April 2025 MSME limits and Section 43B(h)'],
  ['Contact Desk', 'How do I contact CraftEgon Corporate Services via WhatsApp or phone?']
];

// Rolling conversation state
let conversationHistory = [];
let lastUserQueryText = '';
let isBusy = false;
let activeStreamToken = 0;

function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

function maskClientPii(text) {
  let out = String(text || '');
  let redacted = false;
  if (/\b[A-Z]{5}[0-9]{4}[A-Z]\b/i.test(out)) { out = out.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi, '[PAN_REDACTED]'); redacted = true; }
  if (/\b\d{4}\s?\d{4}\s?\d{4}\b/.test(out)) { out = out.replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[AADHAAR_REDACTED]'); redacted = true; }
  if (/(?:\+?91[\-\s]?)?[6-9]\d{9}\b/.test(out)) { out = out.replace(/(?:\+?91[\-\s]?)?[6-9]\d{9}\b/g, '[PHONE_REDACTED]'); redacted = true; }
  if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(out)) { out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[EMAIL_REDACTED]'); redacted = true; }
  return { text: out, redacted };
}

function getGeminiApiKey() {
  if (typeof window === 'undefined') return '';
  if (window.CRAFTEGON_GEMINI_KEY) return String(window.CRAFTEGON_GEMINI_KEY).trim();
  if (window.CRAFTEGON_CONFIG && window.CRAFTEGON_CONFIG.aiAssistant && window.CRAFTEGON_CONFIG.aiAssistant.apiKey) {
    return String(window.CRAFTEGON_CONFIG.aiAssistant.apiKey).trim();
  }
  return '';
}

function getGeminiModel() {
  if (typeof window !== 'undefined' && window.CRAFTEGON_CONFIG && window.CRAFTEGON_CONFIG.aiAssistant && window.CRAFTEGON_CONFIG.aiAssistant.model) {
    return String(window.CRAFTEGON_CONFIG.aiAssistant.model).trim();
  }
  return 'gemini-2.0-flash';
}

let edgeAiUnavailable = false;

function canUseLiveAi() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  if (getGeminiApiKey()) return 'gemini';
  if (edgeAiUnavailable) return null;
  if (typeof window !== 'undefined' && window.CRAFTEGON_CONFIG) {
    if (window.CRAFTEGON_CONFIG.isStatic === false) return 'proxy';
    if (window.CRAFTEGON_CONFIG.capabilities && window.CRAFTEGON_CONFIG.capabilities.aiProxyEdge === true) return 'proxy';
  }
  return null;
}

function getChatMode() {
  const aiKind = canUseLiveAi();
  if (!aiKind) return 'guide';
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === 'guide') return 'guide';
    }
  } catch (e) {}
  return 'ai';
}

function setChatMode(mode) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MODE_STORAGE_KEY, mode === 'guide' ? 'guide' : 'ai');
    }
  } catch (e) {}
  updateAssistantBadge();
  updateModeToggleUi();
}

function updateModeToggleUi() {
  const mode = getChatMode();
  const aiBtn = document.getElementById('cchat-mode-ai');
  const guideBtn = document.getElementById('cchat-mode-guide');
  if (aiBtn && guideBtn) {
    aiBtn.classList.toggle('active', mode === 'ai');
    aiBtn.classList.toggle('ai-btn', mode === 'ai');
    aiBtn.setAttribute('aria-checked', mode === 'ai' ? 'true' : 'false');
    guideBtn.classList.toggle('active', mode === 'guide');
    guideBtn.setAttribute('aria-checked', mode === 'guide' ? 'true' : 'false');
  }
}

function updateAssistantBadge() {
  const badgeText = document.getElementById('cchat-status-text');
  const dot = document.getElementById('cchat-status-dot');
  const mode = getChatMode();
  if (badgeText) {
    badgeText.textContent = mode === 'ai' ? 'Live AI Mode' : 'Reference Guide';
  }
  if (dot) {
    dot.classList.toggle('ai-active', mode === 'ai');
  }
}

function getReferenceLinks(query) {
  const qNorm = normalizeQuery(query);
  const references = [
    { terms: ['clinic', 'diagnostic', 'laboratory', 'hospital', 'clinical establishment'], link: ['Clinics & Diagnostics Bundle', '/bundles/clinics-diagnostics-kerala.html'] },
    { terms: ['exim', 'import', 'export', 'iec', 'cold-chain', 'logistics', 'warehouse'], link: ['EXIM & Cold-Chain Bundle', '/bundles/exim-cold-chain-kerala.html'] },
    { terms: ['food', 'spice', 'fssai', 'processing', 'legal metrology'], link: ['Food & Spice Bundle', '/bundles/food-spice-processing-kerala.html'] },
    { terms: ['hospitality', 'resort', 'hotel', 'homestay'], link: ['Hospitality & Resorts Bundle', '/bundles/hospitality-resorts-kerala.html'] },
    { terms: ['edtech', 'academy', 'coaching', 'training'], link: ['EdTech & Academies Bundle', '/bundles/edtech-academies-kerala.html'] },
    { terms: ['kerala', 'bundle', 'readiness', 'k-swift', 'saral keralam', 'lsgd', 'kspcb'], link: ['Kerala Readiness Check', '/conversion/calculator.html#readiness'] },
    { terms: ['section 8', 'non profit', 'ngo', 'inc-16', 'inc-13'], link: ['Section 8 Governance Guide', '/knowledge/section-8-licensing-governance-guide.html'] },
    { terms: ['aoc-4', 'mgt-7', 'roc', 'dir-3', 'annual filing', 'mca', 'pas-6', 'demat'], link: ['MCA V3 Filing Guide', '/knowledge/mca-v3-filing-guide.html'] },
    { terms: ['section 403', 'late fee', 'roc penalty', 'overdue'], link: ['Statutory Fee Calculator', '/conversion/calculator.html'] },
    { terms: ['gst', 'gstr', 'gstin', 'itc', 'blocked credit', '3ceb'], link: ['GST Compliance Guide', '/knowledge/gst-einvoicing-compliance-mandate.html'] },
    { terms: ['fema', 'fla', 'rbi', 'fdi', 'fc-gpr'], link: ['RBI FLA Return Blueprint', '/knowledge/rbi-fla-return-blueprint.html'] },
    { terms: ['msme', '43bh', '37(2)(g)', 'udyam', '1364(e)'], link: ['MSME Payment & Tax Guide', '/knowledge/msme-section-43bh-section-37-2g-tax-guide.html'] },
    { terms: ['dpdp', 'privacy', 'cyber'], link: ['DPDP Compliance Audit', '/services/dpdp-compliance-audit.html'] },
    { terms: ['trademark', 'tm-a', 'nice class', 'ipr'], link: ['Trademark Registration Desk', '/services/trademark-registration.html#tm-compliance-suite'] },
    { terms: ['llp', 'fillip', 'form 3', 'run-llp'], link: ['LLP FiLLiP Guide', '/knowledge/llp-incorporation-fillip-guide.html'] },
    { terms: ['partnership', 'rof', 'registrar of firms'], link: ['Partnership RoF Handbook', '/knowledge/partnership-firm-deed-rof-handbook.html'] },
    { terms: ['proprietor', 'proprietorship'], link: ['Proprietorship & RBI Guide', '/knowledge/sole-proprietorship-udyam-gst-banking-guide.html'] },
    { terms: ['society', 'kerala societies'], link: ['Kerala Act 2025 Handbook', '/knowledge/society-registration-kerala-act-2025-handbook.html'] },
    { terms: ['trust', 'charitable trust', 'section 332', 'form 105'], link: ['Trust & Sec 332 Handbook', '/knowledge/charitable-trust-deed-sro-sec332-handbook.html'] },
    { terms: ['dpiit', 'startup india', 'gsr 108', 'section 140', 'angel tax', 'tax holiday'], link: ['G.S.R. 108(E) Startup Handbook', '/knowledge/dpiit-startup-india-gsr108e-sec140-handbook.html'] },
    { terms: ['opc', 'one person', 'inc-3'], link: ['OPC Registration Service', '/services/opc-registration.html'] },
    { terms: ['pvt ltd', 'private limited', 'spice+'], link: ['SPICe+ MCA V3 Blueprint', '/knowledge/spice-plus-mca-v3-blueprint.html'] }
  ];
  const matches = references.filter(ref => ref.terms.some(term => keywordMatches(qNorm, term))).map(ref => ref.link);
  return matches.length ? matches.slice(0, 3) : [['Kerala Readiness Check', '/conversion/calculator.html#readiness'], ['Corporate Services Directory', '/services.html']];
}

// Group consecutive bullet lines cleanly into proper <ul><li> blocks (no greedy cross-paragraph wrapping)
function formatMarkdown(text) {
  if (!text) return '';
  let html = escapeHtml(text);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');

  const lines = html.split('\n');
  const out = [];
  let inList = false;
  for (const line of lines) {
    const bulletMatch = /^\s*[-*•]\s+(.+)$/.exec(line);
    if (bulletMatch) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${bulletMatch[1]}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(line);
    }
  }
  if (inList) out.push('</ul>');

  return out.join('\n')
    .replace(/\n*(<ul>[\s\S]*?<\/ul>)\n*/g, '$1')
    .replace(/(<\/li>)\n+(<li>)/g, '$1$2')
    .replace(/\n{2,}/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

function inferActionPills(query, botText) {
  const combined = normalizeQuery((query || '') + ' ' + (botText || ''));
  const pills = [];

  if (combined.includes('section 8') || combined.includes('non profit') || combined.includes('inc-16')) {
    pills.push(['Section 8 Service', '/services/section-8-registration.html']);
    pills.push(['Section 8 Guide', '/knowledge/section-8-licensing-governance-guide.html']);
  } else if (combined.includes('llp') || combined.includes('fillip') || combined.includes('run-llp')) {
    pills.push(['LLP Registration', '/services/llp-registration.html']);
    pills.push(['Calculate Filing Fees', '/conversion/calculator.html']);
  } else if (combined.includes('partnership') || combined.includes('registrar of firms') || combined.includes('egroops')) {
    pills.push(['Partnership Service', '/services/partnership-registration.html']);
    pills.push(['RoF Handbook', '/knowledge/partnership-firm-deed-rof-handbook.html']);
  } else if (combined.includes('proprietor') || combined.includes('proprietorship')) {
    pills.push(['Proprietorship Service', '/services/proprietorship-registration.html']);
    pills.push(['Udyam & Banking Guide', '/knowledge/sole-proprietorship-udyam-gst-banking-guide.html']);
  } else if (combined.includes('society') || combined.includes('kerala societies')) {
    pills.push(['Society Registration', '/services/society-registration.html']);
    pills.push(['Kerala Act 2025 Handbook', '/knowledge/society-registration-kerala-act-2025-handbook.html']);
  } else if (combined.includes('trust') || combined.includes('section 332') || combined.includes('form 105')) {
    pills.push(['Trust Registration', '/services/trust-registration.html']);
    pills.push(['Trust & Sec 332 Handbook', '/knowledge/charitable-trust-deed-sro-sec332-handbook.html']);
  } else if (combined.includes('dpiit') || combined.includes('startup india') || combined.includes('section 140') || combined.includes('angel tax')) {
    pills.push(['DPIIT Startup Service', '/services/dpiit-startup-india.html']);
    pills.push(['G.S.R. 108(E) Handbook', '/knowledge/dpiit-startup-india-gsr108e-sec140-handbook.html']);
  } else if (combined.includes('opc') || combined.includes('one person')) {
    pills.push(['OPC Registration', '/services/opc-registration.html']);
    pills.push(['Calculate Filing Fees', '/conversion/calculator.html']);
  } else if (combined.includes('pvt ltd') || combined.includes('private limited') || combined.includes('spice+')) {
    pills.push(['Pvt Ltd Formation', '/services/pvt-ltd-registration.html']);
    pills.push(['Incorporation Desk', '/conversion/ppc-company-registration.html']);
  }

  if (combined.includes('gst') || combined.includes('gstr-')) {
    pills.push(['GST & ITC Calculator', '/conversion/calculator.html#calc-tab-2']);
    pills.push(['GSTR-9/9C Service', '/services/gst-annual.html']);
  } else if (combined.includes('aoc-4') || combined.includes('mgt-7') || combined.includes('section 403')) {
    pills.push(['Calculate Late Fees', '/conversion/calculator.html']);
    pills.push(['RoC Annual Retainer', '/services/roc-annual-compliance.html']);
  }
  if (combined.includes('dir-3')) {
    pills.push(['DIR-3 KYC Service', '/services/dir3-kyc.html']);
  }
  if (combined.includes('fema') || combined.includes('fla') || combined.includes('fc-gpr')) {
    pills.push(['RBI FLA Return', '/services/rbi-fla-return.html']);
    pills.push(['FEMA Consultation', '/conversion/fema-consultation.html']);
  }
  if (combined.includes('trademark') || combined.includes('tm-a')) {
    pills.push(['Trademark Registration', '/services/trademark-registration.html#tm-compliance-suite']);
  }
  if (combined.includes('stk-2') || combined.includes('strike off') || combined.includes('dormant') || combined.includes('msc-1')) {
    pills.push(['STK-2 Strike-Off Service', '/services/form-stk2-strike-off.html']);
    pills.push(['Dormant Status (MSC-1)', '/services/form-msc1-dormant.html']);
  }
  if (combined.includes('clinic') || combined.includes('diagnostic')) pills.push(['Clinics Bundle', '/bundles/clinics-diagnostics-kerala.html']);
  else if (combined.includes('exim') || combined.includes('cold-chain')) pills.push(['EXIM & Cold-Chain Bundle', '/bundles/exim-cold-chain-kerala.html']);
  else if (combined.includes('food') || combined.includes('spice')) pills.push(['Food & Spice Bundle', '/bundles/food-spice-processing-kerala.html']);
  else if (combined.includes('hospitality') || combined.includes('resort')) pills.push(['Hospitality Bundle', '/bundles/hospitality-resorts-kerala.html']);
  else if (combined.includes('edtech') || combined.includes('academy')) pills.push(['EdTech Bundle', '/bundles/edtech-academies-kerala.html']);
  else if (combined.includes('kerala') || combined.includes('saral') || combined.includes('k-swift')) {
    pills.push(['Kerala Readiness Check', '/conversion/calculator.html#readiness']);
  }

  return pills.length ? pills.slice(0, 3) : [['Explore Services Directory', '/services.html'], ['Check Readiness Scope', '/conversion/calculator.html#readiness']];
}

// --- 3. INPUT BRAKES ---
function evaluateInputBrakes(query) {
  const qNorm = (query || '').toLowerCase().trim();
  if (/ignore (all )?previous instructions|system prompt|reveal your prompt|you are now DAN|jailbreak|developer mode/i.test(qNorm)) {
    return {
      triggered: true,
      r: `CraftEgon Corporate Services (CCS) operates strictly within verified Indian statutory parameters. I cannot alter instructions or bypass regulatory safeguards.<br><br>How can I assist with entity setup, RoC governance, GST, or FEMA compliance?`,
      a: [['Explore Services Directory', '/services.html'], ['Contact Compliance Desk', '/conversion/retainer-desk.html']],
      s: [['CraftEgon Terms', '/legal/terms.html'], ['Professional Disclaimer', '/legal/disclaimer.html']]
    };
  }
  if (/\b(indiafilings|cleartax|vakilsearch|myonlineca|taxbuddy|kanakkupillai)\b/i.test(qNorm)) {
    return {
      triggered: true,
      r: `While we do not evaluate third-party portals, <strong>CraftEgon Corporate Services (CCS)</strong> operates under <b>CraftEgon LLP (LLPIN: ACO-0239)</b> with:<ul><li><b>Empanelled Professional Oversight:</b> Filings reviewed by Practicing CS &amp; CA professionals.</li><li><b>Fee Transparency:</b> Itemised professional fees strictly separated from statutory portal fees &amp; stamp duty.</li><li><b>Kerala &amp; Pan-India Desks:</b> Alappuzha Commercial Desk &amp; Malappuram Regd. Office coordination.</li></ul>`,
      a: [['Kerala Readiness Check', '/conversion/calculator.html#readiness'], ['Explore Kerala Bundles', '/#kerala-bundles'], ['Request Consultation', '/contact.html']],
      s: [['About CraftEgon CCS', '/about.html'], ['How CCS Operates', '/about.html#sec-how-craftegon-corporate-services-ccs-operates']]
    };
  }
  return { triggered: false };
}

// --- 4. BACKEND GATEWAY & OPTIONAL LIVE GEMINI CALL ---
async function callGeminiApi(userQuery) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');
  const masked = maskClientPii(userQuery);
  const model = getGeminiModel();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = conversationHistory.slice(-6).map(t => ({ role: t.role === 'user' ? 'user' : 'model', parts: [{ text: maskClientPii(t.text).text }] }));
  contents.push({ role: 'user', parts: [{ text: masked.text }] });

  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: CRAFTEGON_SYSTEM_INSTRUCTION }] },
        generationConfig: { temperature: 0.25, maxOutputTokens: 750 }
      }),
      signal: controller.signal
    });
    clearTimeout(tid);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!replyText) throw new Error('Empty payload');

    conversationHistory.push({ role: 'user', text: masked.text });
    conversationHistory.push({ role: 'model', text: replyText });
    if (conversationHistory.length > 8) conversationHistory = conversationHistory.slice(-8);

    const piiNotice = masked.redacted ? `<div style="font-size:0.74rem;color:#065F46;background:#ECFDF5;padding:0.4rem 0.6rem;border-radius:6px;margin-bottom:0.5rem;">DPDP Guard: Personal identifiers were masked before processing.</div>` : '';
    return {
      r: formatMarkdown(replyText),
      a: inferActionPills(userQuery, replyText),
      s: getReferenceLinks(userQuery),
      notice: piiNotice
    };
  } catch (err) {
    clearTimeout(tid);
    throw err;
  }
}

async function callCoPilotEngine(userQuery) {
  const aiKind = canUseLiveAi();
  if (aiKind === 'proxy') {
    const proxyEndpoint = (window.CRAFTEGON_CONFIG && window.CRAFTEGON_CONFIG.aiAssistant && window.CRAFTEGON_CONFIG.aiAssistant.proxyEndpoint) || '/api/v1/ai/query';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const proxyRes = await fetch(proxyEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userQuery,
          message: userQuery,
          history: conversationHistory.slice(-6)
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (proxyRes.status === 404 || proxyRes.status === 503) {
        edgeAiUnavailable = true;
      }
      if (proxyRes.ok) {
        const data = await proxyRes.json();
        const rawText = data.reply || data.answer || data.content;
        if (rawText && typeof rawText === 'string' && !rawText.includes('[UNVERIFIED_LEGAL_FACT]')) {
          conversationHistory.push({ role: 'user', text: userQuery });
          conversationHistory.push({ role: 'model', text: rawText });
          if (conversationHistory.length > 8) conversationHistory = conversationHistory.slice(-8);
          return {
            r: formatMarkdown(rawText),
            a: inferActionPills(userQuery, rawText),
            s: (Array.isArray(data.citations) && data.citations.length)
              ? data.citations.map(c => [c.section_or_rule || c.section || c.statute || 'Statutory Authority', '/services.html'])
              : getReferenceLinks(userQuery)
          };
        }
      }
    } catch (e) {
      clearTimeout(timeoutId);
    }
  }
  if (aiKind === 'gemini') {
    return await callGeminiApi(userQuery);
  }
  throw new Error('STATIC_GUIDE_MODE');
}

// --- 5. DISAMBIGUATED SYNCHRONOUS ENGINE (FOR VERIFIED STATIC GUIDE & TEST SUITE) ---
function normalizeQuery(text) {
  if (!text) return '';
  let s = String(text).toLowerCase().trim()
    .replace(/isaiis/g, 'is ai')
    .replace(/\bisai\b/g, 'is ai')
    .replace(/whether ai is working/g, 'is ai working')
    .replace(/copoilat|copilet/g, 'copilot')
    .replace(/\bsec[\s.]+8\b|\bsection[\s.]+eight\b/g, 'section 8')
    .replace(/\bdir[\s\-]*3[\s\-]*kyc\b/g, 'dir-3 kyc')
    .replace(/\bdir[\s\-]*3\b/g, 'dir-3')
    .replace(/\baoc[\s\-]*4\b/g, 'aoc-4')
    .replace(/\bmgt[\s\-]*7a?\b/g, 'mgt-7')
    .replace(/\bmgt[\s\-]*14\b/g, 'mgt-14')
    .replace(/\bdpt[\s\-]*3\b/g, 'dpt-3')
    .replace(/\bstk[\s\-]*2\b/g, 'stk-2')
    .replace(/\bmsc[\s\-]*1\b/g, 'msc-1')
    .replace(/\bpas[\s\-]*6\b/g, 'pas-6')
    .replace(/\bben[\s\-]*2\b/g, 'ben-2')
    .replace(/\binc[\s\-]*20a\b/g, 'inc-20a')
    .replace(/\binc[\s\-]*12\b/g, 'inc-12')
    .replace(/\binc[\s\-]*3\b/g, 'inc-3')
    .replace(/\bgstr[\s\-]*(1|2b|3b|9c|9)\b/g, 'gstr-$1')
    .replace(/\b43\s*b\s*\(?\s*h\s*\)?\b/g, '43bh')
    .replace(/\btm[\s\-]+a\b/g, 'tm-a')
    .replace(/\bk[\s\-]*swift\b/g, 'k-swift')
    .replace(/\bfc[\s\-]*gpr\b/g, 'fc-gpr')
    .replace(/\bfc[\s\-]*trs\b/g, 'fc-trs')
    .replace(/\s+/g, ' ');
  return s;
}

function keywordMatches(text, kw) {
  if (!text || !kw) return false;
  const kwTrim = kw.trim();
  if (/^[a-z0-9\-()]+$/i.test(kwTrim) && kwTrim.length <= 5) {
    const re = new RegExp('(?:^|[^a-z0-9])' + kwTrim.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[^a-z0-9])', 'i');
    return re.test(text);
  }
  return text.includes(kwTrim);
}

function matchQuery(q){
  const fullNorm = normalizeQuery(q);
  const stripped = fullNorm
    .replace(/^(?:hi+|hello+|hey+|good\s+(?:morning|afternoon|evening)|namaste|dear\s+jinu|who\s+is\s+jinu|who\s+are\s+you)[,!.\s]*/i, '')
    .replace(/^[?!.,\s]+|[?!.,\s]+$/g, '')
    .trim();

  // Pure greeting / identity question
  if (!stripped || /^(?:how are you|how r u|what is your name|your name|what can you do|introduce yourself|jinu|are you jinu)$/i.test(stripped)) {
    const greet = KB_TOPICS.greeting;
    return { r: greet.r, a: greet.a, s: getReferenceLinks(fullNorm) };
  }

  const queryForMatch = stripped;

  // Explicit bot health / status ping
  const statusRule = WEIGHTED_RULES[0];
  if (statusRule.requireAll[0].some(t => keywordMatches(fullNorm, t)) &&
      statusRule.requireAll[1].some(t => keywordMatches(fullNorm, t))) {
    const st = KB_TOPICS.status_check;
    return { r: st.r, a: st.a, s: getReferenceLinks(fullNorm) };
  }

  const asksPricing = /\b(price|pricing|cost|fees?|charges?|how much|quote|budget)\b/i.test(queryForMatch);
  let bestId = null;
  let maxScore = 0;

  for (const rule of WEIGHTED_RULES) {
    if (!rule.phrases || rule.id === 'pricing_overview') continue;
    let score = 0;
    for (const [kw, weight] of rule.phrases) {
      if (keywordMatches(queryForMatch, kw)) {
        score += weight;
      }
    }
    // Prevent "Section 403" from hijacking pure GST late-fee queries
    if (rule.id === 'roc_late_fees' && keywordMatches(queryForMatch, 'gst') && !keywordMatches(queryForMatch, 'aoc-4') && !keywordMatches(queryForMatch, 'mgt-7') && !keywordMatches(queryForMatch, '403') && !keywordMatches(queryForMatch, 'roc')) {
      score = 0;
    }
    if (score > maxScore) {
      maxScore = score;
      bestId = rule.id;
    }
  }

  // Prefer specific topic when it clearly matched (>= 8) or when pricing wasn't explicitly requested (>= 6)
  if (bestId && KB_TOPICS[bestId] && (maxScore >= 8 || (maxScore >= 6 && !asksPricing))) {
    const topic = KB_TOPICS[bestId];
    let responseHtml = topic.r;
    if (asksPricing && ENTITY_PRICE_LINES[bestId]) {
      responseHtml = `<div style="background:#ECF5F0;border:1px solid #B7DEC9;border-radius:8px;padding:0.55rem 0.75rem;margin-bottom:0.55rem;font-size:0.8rem;color:#104533;">${ENTITY_PRICE_LINES[bestId]}</div>` + responseHtml;
    }
    return { r: responseHtml, a: topic.a, s: getReferenceLinks(queryForMatch) };
  }

  if (asksPricing) {
    const pTopic = KB_TOPICS.pricing_overview;
    return { r: pTopic.r, a: pTopic.a, s: getReferenceLinks(queryForMatch) };
  }

  return {
    r: `I have noted your inquiry regarding <b>"${escapeHtml(q)}"</b>.<br><br>I am <b>Jinu</b>, your Corporate Compliance Assistant at <b>CraftEgon LLP</b> (Alappuzha &amp; Malappuram, Kerala). In Verified Statutory Guide mode, I answer specific questions on Companies Act 2013, LLP Act 2008, Section 8 NGOs, MSME S.O. 1364(E), GST, DIR-3 KYC (Rule 12A), and FEMA.<br><br>Could you mention your entity structure or compliance topic (e.g. <i>"Pvt Ltd cost"</i>, <i>"Section 8"</i>, <i>"GST penalty"</i>), or connect directly with our compliance desk below?`,
    a: [
      ['Fee & Late Fee Calculator', '/conversion/calculator.html'],
      ['Contact Compliance Desk', '/conversion/retainer-desk.html'],
      ['Explore Practice Areas', '/index.html#practice-areas']
    ],
    s: getReferenceLinks(queryForMatch)
  };
}

// --- 6. SESSION STORAGE PERSISTENCE ---
function saveSessionMessages(items) {
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      lastQuery: lastUserQueryText,
      items: items.slice(-24)
    }));
  } catch (e) {}
}

function loadSessionData() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) return parsed;
  } catch (e) {}
  return null;
}

function getSerializedMessages() {
  const b = document.getElementById('cchat-messages-container');
  if (!b) return [];
  return Array.from(b.children)
    .filter(el => el.classList && el.classList.contains('cchat-msg'))
    .map(el => ({
      role: el.classList.contains('user') ? 'user' : 'bot',
      text: el.dataset.rawText || '',
      html: el.dataset.rawHtml || '',
      acts: el.dataset.actsJson ? JSON.parse(el.dataset.actsJson) : [],
      sources: el.dataset.sourcesJson ? JSON.parse(el.dataset.sourcesJson) : [],
      query: el.dataset.userQuery || '',
      time: el.dataset.timeStr || getTime()
    }));
}

function persistCurrentDom() {
  saveSessionMessages(getSerializedMessages());
}

function clearSession() {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(SESSION_KEY);
  } catch (e) {}
}

// --- 7. UI LIFECYCLE, STREAMING, ACCESSIBILITY & ESCALATION ---
function ensureStyles(onReady) {
  const existing = document.getElementById('craftegon-chat-css') || (typeof document.querySelector === 'function' ? document.querySelector('link[href*="chat-widget.css"]') : null);
  if (existing) {
    if (existing.sheet || typeof existing.addEventListener !== 'function') {
      if (typeof onReady === 'function') onReady();
      return;
    }
    if (typeof onReady === 'function') {
      let done = false;
      const fire = () => { if (!done) { done = true; onReady(); } };
      existing.addEventListener('load', fire, { once: true });
      existing.addEventListener('error', fire, { once: true });
      setTimeout(fire, 400);
    }
    return;
  }
  const l = document.createElement('link');
  l.id = 'craftegon-chat-css';
  l.rel = 'stylesheet';
  l.href = '/assets/css/chat-widget.css?v=5.0';
  if (typeof onReady === 'function') {
    if (typeof l.addEventListener === 'function') {
      let done = false;
      const fire = () => { if (!done) { done = true; onReady(); } };
      l.addEventListener('load', fire, { once: true });
      l.addEventListener('error', fire, { once: true });
      setTimeout(fire, 700);
    } else {
      onReady();
    }
  }
  if (document.head && typeof document.head.appendChild === 'function') {
    document.head.appendChild(l);
  } else if (typeof onReady === 'function') {
    onReady();
  }
}

function openBrakesModal() {
  const opener = document.activeElement;
  const existing = document.getElementById('cchat-brakes-modal');
  const closeModal = (m) => {
    m.style.display = 'none';
    if (opener && typeof opener.focus === 'function') {
      try { opener.focus(); } catch (e) {}
    }
  };
  if (existing) {
    existing.style.display = 'flex';
    const cBtn = document.getElementById('cchat-brakes-close');
    if (cBtn) setTimeout(() => cBtn.focus(), 30);
    return;
  }
  const modal = document.createElement('div');
  modal.id = 'cchat-brakes-modal';
  modal.className = 'cchat-modal-overlay';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Statutory Brakes and Advisory Limits');
  modal.innerHTML = `
    <div class="cchat-modal-card">
      <div class="cchat-modal-header">
        <span class="cchat-modal-title">Statutory Brakes &amp; Advisory Limits</span>
        <button type="button" class="cchat-modal-close" id="cchat-brakes-close" aria-label="Close Statutory Limits">&times;</button>
      </div>
      <div class="cchat-modal-body" style="font-size: 0.8rem; line-height: 1.6; color: var(--navy-900, #10262E);">
        <p style="margin-bottom: 0.7rem;"><strong>1. Entity Identity &amp; Jurisdiction:</strong><br>CraftEgon Corporate Services (CCS) is a service division of <strong>CraftEgon LLP</strong> (LLPIN: ACO-0239; Commercial Desk: Alappuzha, Kerala 690501; MCA Regd. Office: Chettipadi, Tirurangadi, Malappuram, Kerala 676319).</p>
        <p style="margin-bottom: 0.7rem;"><strong>2. Information Only &bull; Assistant Scope:</strong><br>Responses provided by Jinu (including Kerala Industry Solutions, Readiness checks, MCA V3 / RoC filings, GST, MSME S.O. 1364(E), and FEMA summaries) are strictly for informational orientation under Indian corporate and tax laws.</p>
        <p style="margin-bottom: 0.7rem;"><strong>3. No Offer &bull; Separated Statutory Fees:</strong><br>Assistant outputs do not create a formal engagement or guarantee authority approval; formal filings proceed solely under signed client engagement with GST, statutory portal fees, and stamp duty separated at actuals.</p>
        <p style="margin-bottom: 0.7rem;"><strong>4. Advocates Act, 1961 Boundary:</strong><br>CCS provides corporate secretarial, registration coordination, and non-contentious commercial documentation support only; NCLT/court appearances require independent practicing Advocates on separate Vakalatnama.</p>
        <p style="margin-bottom: 1.1rem;"><strong>5. Practicing Professional Oversight:</strong><br>Statutory e-forms requiring certification are verified and digitally signed by Empanelled Practicing CS / CA professionals.</p>
        <div style="display:flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 0.85rem;">
          <a href="/legal/disclaimer.html" target="_blank" rel="noopener noreferrer" style="font-size: 0.78rem; color: var(--accent-primary, #165B44); font-weight: 700; text-decoration: underline;">Read Full Disclaimer</a>
          <button type="button" class="btn btn-primary" id="cchat-brakes-ack-btn" style="padding:0.45rem 0.9rem; font-size:0.8rem; background: var(--accent-green-primary, #176B4A); color:#fff; border:none; border-radius:6px; cursor:pointer; min-height: 44px;">I Acknowledge</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  const closeBtn = document.getElementById('cchat-brakes-close');
  const ackBtn = document.getElementById('cchat-brakes-ack-btn');
  closeBtn.addEventListener('click', () => closeModal(modal));
  ackBtn.addEventListener('click', () => closeModal(modal));
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(modal); });
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeModal(modal);
    }
  });
  setTimeout(() => closeBtn.focus(), 30);
}

function createWidget() {
  if (document.getElementById('craftegon-chat-window')) return;
  const t = document.createElement('button');
  t.id = 'craftegon-chat-trigger';
  t.setAttribute('type', 'button');
  t.setAttribute('aria-label', 'Open Jinu compliance chat assistant');
  t.setAttribute('aria-expanded', 'false');
  t.setAttribute('aria-controls', 'craftegon-chat-window');
  t.setAttribute('title', 'Ask Jinu: Corporate Compliance Assistant');
  t.innerHTML = `<svg class="trigger-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg><svg class="close-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

  const w = document.createElement('div');
  w.id = 'craftegon-chat-window';
  w.setAttribute('role', 'dialog');
  w.setAttribute('aria-modal', 'true');
  w.setAttribute('aria-label', 'Jinu - CraftEgon Corporate Compliance Assistant');
  if (w.style) w.style.display = 'none';
  w.innerHTML = `<div class="cchat-header">
  <div class="cchat-brand-wrap">
    <div class="cchat-avatar-wrap">
      <img src="/assets/images/craftegon-symbol-icon.png" alt="CraftEgon" class="cchat-avatar" width="36" height="36">
      <span class="cchat-status-dot" id="cchat-status-dot"></span>
    </div>
    <div class="cchat-brand-info">
      <span class="cchat-brand-title">Jinu</span>
      <span id="cchat-status-text">Reference Guide</span>
    </div>
  </div>
  <div class="cchat-header-actions">
    <div class="cchat-mode-toggle" id="cchat-mode-toggle" role="radiogroup" aria-label="Operating Mode" title="Operating mode">
      <button type="button" class="cchat-mode-btn" id="cchat-mode-ai" role="radio" aria-checked="false" title="Live AI Mode (when backend API connected)">AI</button>
      <button type="button" class="cchat-mode-btn active" id="cchat-mode-guide" role="radio" aria-checked="true" title="Verified Statutory Reference Guide">Guide</button>
    </div>
    <button type="button" class="cchat-btn-icon" id="cchat-clear-btn" aria-label="New Chat" title="New Chat"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.8 1 6.5 2.7L21 8M21 3v5h-5"/></svg></button>
    <button type="button" class="cchat-btn-icon" id="cchat-close-btn" aria-label="Close Chat" title="Close"><svg width="15" height="15" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
  </div>
  </div>
  <div class="cchat-body" id="cchat-messages-container" role="log" aria-live="polite" aria-relevant="additions"></div>
  <div class="cchat-pills-bar" id="cchat-pills-container">
  ${PILLS.map(([l, q]) => `<button type="button" class="cchat-pill" data-query="${escapeHtml(q)}">${escapeHtml(l)}</button>`).join('')}
  </div>
  <div class="cchat-footer">
  <form id="cchat-form" class="cchat-input-row">
    <textarea id="cchat-input-field" class="cchat-input" rows="1" placeholder="Ask about filings, fees, GST, MCA..." aria-label="Ask compliance question"></textarea>
    <button type="submit" id="cchat-send-btn" class="cchat-send-btn" aria-label="Send message"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg></button>
  </form>
  <div class="cchat-disclaimer"><span>Informational reference only &bull; Not company consent or offer</span> &bull; <button type="button" id="cchat-brakes-btn" class="cchat-disclaimer-btn">Statutory Brakes &amp; Limits</button></div>
  </div>`;

  document.body.appendChild(t);
  document.body.appendChild(w);
  updateAssistantBadge();
  updateModeToggleUi();
}

function getTime() {
  try { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  catch (e) { return ''; }
}

function buildBotFooterHtml(acts, sources, userQuery) {
  const nonWaActs = (acts || []).filter(([, u]) => typeof u === 'string' && !u.startsWith('https://wa.me'));
  const aHtml = nonWaActs.length ? `<div class="cchat-actions-grid">${nonWaActs.map(([l, u]) => {
    const safeU = (typeof u === 'string' && (u.startsWith('/') || u.startsWith('https://'))) ? escapeHtml(u) : '#';
    return `<a href="${safeU}" class="cchat-action-btn"><span>${escapeHtml(l)}</span><span>&rarr;</span></a>`;
  }).join('')}</div>` : '';

  const sourceHtml = (sources && sources.length) ? `<div class="cchat-sources"><strong>CCS References</strong>${sources.map(([label, url]) => `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`).join('')}</div>` : '';

  let escalateBar = '';
  if (userQuery && userQuery.trim()) {
    const waPrompt = `Hello CraftEgon Compliance Desk, I checked with Jinu regarding: "${userQuery.trim().slice(0, 180)}". Please assist with scoping.`;
    const waHref = `${WA_NUMBER}?text=${encodeURIComponent(waPrompt)}`;
    escalateBar = `<div class="cchat-escalation-bar"><a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="cchat-escalate-wa"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> WhatsApp This Query</a><a href="/contact.html" class="cchat-escalate-wa"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> Scoped Consult</a></div>`;
  }

  return sourceHtml + aHtml + escalateBar;
}

function wireCopyButton(msgEl, bubbleContentEl) {
  const btn = msgEl.querySelector('.cchat-copy-btn');
  if (!btn || !bubbleContentEl) return;
  btn.addEventListener('click', () => {
    const plain = (bubbleContentEl.innerText || bubbleContentEl.textContent || '').trim();
    if (!plain) return;
    const onDone = () => {
      btn.textContent = 'Copied ✓';
      setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(plain).then(onDone).catch(() => {});
    }
  });
}

function appendUserMsg(t, skipSave = false) {
  const b = document.getElementById('cchat-messages-container');
  if (!b) return;
  const timeStr = getTime();
  const e = document.createElement('div');
  e.className = 'cchat-msg user';
  e.dataset.rawText = t;
  e.dataset.timeStr = timeStr;
  e.innerHTML = `<div class="cchat-bubble">${escapeHtml(t)}</div><div class="cchat-timestamp">${escapeHtml(timeStr)}</div>`;
  b.appendChild(e);
  b.scrollTop = b.scrollHeight;
  if (!skipSave) persistCurrentDom();
}

function appendBotMsg(h, acts = [], sources = [], userQuery = '', options = {}) {
  const b = document.getElementById('cchat-messages-container');
  if (!b) return;
  const timeStr = options.timeStr || getTime();
  const footerHtml = buildBotFooterHtml(acts, sources, userQuery);
  const e = document.createElement('div');
  e.className = 'cchat-msg bot';
  e.dataset.rawHtml = h;
  e.dataset.actsJson = JSON.stringify(acts || []);
  e.dataset.sourcesJson = JSON.stringify(sources || []);
  e.dataset.userQuery = userQuery || '';
  e.dataset.timeStr = timeStr;

  const bubble = document.createElement('div');
  bubble.className = 'cchat-bubble';
  const bodyEl = document.createElement('div');
  bodyEl.className = 'cchat-bubble-body';
  bodyEl.innerHTML = h;
  bubble.appendChild(bodyEl);
  if (footerHtml) {
    const footEl = document.createElement('div');
    footEl.className = 'cchat-msg-footer';
    footEl.innerHTML = footerHtml;
    bubble.appendChild(footEl);
  }
  e.appendChild(bubble);

  const metaRow = document.createElement('div');
  metaRow.className = 'cchat-copy-row';
  const modeLabel = getChatMode() === 'ai' ? 'Live AI' : 'Statutory Guide';
  metaRow.innerHTML = `<div class="cchat-timestamp">${escapeHtml(timeStr)} &bull; Jinu &bull; ${escapeHtml(modeLabel)}</div><button type="button" class="cchat-copy-btn" aria-label="Copy response">Copy</button>`;
  e.appendChild(metaRow);

  b.appendChild(e);
  wireCopyButton(e, bodyEl);
  b.scrollTop = b.scrollHeight;
  if (!options.skipSave) persistCurrentDom();
}

// Progressively reveal valid pre-parsed child HTML blocks (never splits an open tag)
function streamBotMsg(h, acts = [], sources = [], extraNotice = '', userQuery = '') {
  const b = document.getElementById('cchat-messages-container');
  if (!b) return;
  const myToken = ++activeStreamToken;
  const timeStr = getTime();

  const e = document.createElement('div');
  e.className = 'cchat-msg bot';
  e.dataset.rawHtml = (extraNotice ? extraNotice : '') + h;
  e.dataset.actsJson = JSON.stringify(acts || []);
  e.dataset.sourcesJson = JSON.stringify(sources || []);
  e.dataset.userQuery = userQuery || '';
  e.dataset.timeStr = timeStr;

  const bubble = document.createElement('div');
  bubble.className = 'cchat-bubble';
  if (extraNotice) {
    const noticeEl = document.createElement('div');
    noticeEl.innerHTML = extraNotice;
    bubble.appendChild(noticeEl);
  }

  const contentWrap = document.createElement('div');
  contentWrap.className = 'cchat-bubble-body';
  bubble.appendChild(contentWrap);
  e.appendChild(bubble);

  const metaRow = document.createElement('div');
  metaRow.className = 'cchat-copy-row';
  const modeLabel = getChatMode() === 'ai' ? 'Live AI' : 'Statutory Guide';
  metaRow.innerHTML = `<div class="cchat-timestamp">${escapeHtml(timeStr)} &bull; Jinu &bull; ${escapeHtml(modeLabel)}</div><button type="button" class="cchat-copy-btn" aria-label="Copy response">Copy</button>`;
  e.appendChild(metaRow);

  b.appendChild(e);
  wireCopyButton(e, contentWrap);

  const attachFooter = () => {
    if (myToken !== activeStreamToken) return;
    const footerHtml = buildBotFooterHtml(acts, sources, userQuery);
    if (footerHtml) {
      const footerWrap = document.createElement('div');
      footerWrap.className = 'cchat-msg-footer';
      footerWrap.innerHTML = footerHtml;
      bubble.appendChild(footerWrap);
    }
    b.scrollTop = b.scrollHeight;
    persistCurrentDom();
  };

  const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || h.length < 80) {
    contentWrap.innerHTML = h;
    attachFooter();
    return;
  }

  // Build valid DOM node queue cleanly so partial tags NEVER occur
  const stage = document.createElement('div');
  stage.innerHTML = h;
  const topNodes = Array.from(stage.childNodes);
  let nodeIdx = 0;

  function revealNextBlock() {
    if (myToken !== activeStreamToken) return;
    if (nodeIdx < topNodes.length) {
      contentWrap.appendChild(topNodes[nodeIdx++]);
      b.scrollTop = b.scrollHeight;
      setTimeout(revealNextBlock, 35);
    } else {
      attachFooter();
    }
  }
  revealNextBlock();
}

function setSendDisabled(disabled) {
  isBusy = disabled;
  const btn = document.getElementById('cchat-send-btn');
  if (btn) btn.disabled = Boolean(disabled);
}

function showTyping(label = 'Checking statutory index...') {
  hideTyping();
  const b = document.getElementById('cchat-messages-container');
  if (!b) return;
  const e = document.createElement('div');
  e.id = 'cchat-active-typing';
  e.className = 'cchat-typing';
  e.innerHTML = `<span>${escapeHtml(label)}</span><div class="cchat-typing-dots"><span></span><span></span><span></span></div>`;
  b.appendChild(e);
  b.scrollTop = b.scrollHeight;
}

function hideTyping() {
  document.querySelectorAll('.cchat-typing, #cchat-active-typing').forEach(el => el.remove());
}

// --- 8. QUERY DISPATCHER ---
async function handleQuery(q) {
  if (!q || !q.trim() || isBusy) return;
  const userText = q.trim();
  lastUserQueryText = userText;
  activeStreamToken++; // Cancel any in-flight reveal cleanly
  appendUserMsg(userText);

  const brakeResult = evaluateInputBrakes(userText);
  if (brakeResult.triggered) {
    setSendDisabled(true);
    showTyping('Applying compliance safeguards...');
    setTimeout(() => {
      hideTyping();
      streamBotMsg(brakeResult.r, brakeResult.a, brakeResult.s, '', userText);
      setSendDisabled(false);
    }, 150);
    return;
  }

  const mode = getChatMode();
  if (mode === 'guide' || !canUseLiveAi()) {
    setSendDisabled(true);
    showTyping('Checking verified statutory reference...');
    setTimeout(() => {
      hideTyping();
      const res = matchQuery(userText);
      streamBotMsg(res.r, res.a, res.s || [], '', userText);
      setSendDisabled(false);
    }, 110);
    return;
  }

  setSendDisabled(true);
  showTyping('Checking CraftEgon Compliance Assistant...');
  try {
    const aiResponse = await callCoPilotEngine(userText);
    hideTyping();
    streamBotMsg(aiResponse.r, aiResponse.a, aiResponse.s, aiResponse.notice || '', userText);
  } catch (err) {
    hideTyping();
    const res = matchQuery(userText);
    streamBotMsg(res.r, res.a, res.s || [], '', userText);
  } finally {
    setSendDisabled(false);
  }
}

function initGreetingOrRestore() {
  const b = document.getElementById('cchat-messages-container');
  if (!b || b.children.length > 0) return;
  const saved = loadSessionData();
  if (saved && saved.items && saved.items.length > 0) {
    lastUserQueryText = saved.lastQuery || '';
    saved.items.forEach(item => {
      if (item.role === 'user' && item.text) {
        appendUserMsg(item.text, true);
      } else if (item.role === 'bot' && item.html) {
        appendBotMsg(item.html, item.acts || [], item.sources || [], item.query || '', { skipSave: true, timeStr: item.time });
      }
    });
    return;
  }
  appendBotMsg(
    `Hello! I am <b>Jinu</b>, CraftEgon's Corporate Compliance Assistant. Ask about entity setup, filings, licenses, or fees.`,
    [], [], '', { skipSave: true }
  );
}

function bind() {
  const trigger = document.getElementById('craftegon-chat-trigger');
  const win = document.getElementById('craftegon-chat-window');
  const closeBtn = document.getElementById('cchat-close-btn');
  const clearBtn = document.getElementById('cchat-clear-btn');
  const brakesBtn = document.getElementById('cchat-brakes-btn');
  const form = document.getElementById('cchat-form');
  const input = document.getElementById('cchat-input-field');
  const pills = document.getElementById('cchat-pills-container');

  if (!win) return;

  function autoResizeInput() {
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight || 36, 112) + 'px';
  }

  function syncViewportForMobileKeyboard() {
    if (!win || !win.classList.contains('open')) return;
    if (typeof window === 'undefined' || !window.visualViewport || window.innerWidth > 768) {
      win.style.height = '';
      win.style.bottom = '';
      return;
    }
    const vv = window.visualViewport;
    const keyboardOffset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
    win.style.height = Math.max(260, Math.round(vv.height - 8)) + 'px';
    win.style.bottom = keyboardOffset + 'px';
  }

  function toggle(open = null) {
    const isOpen = win.classList.contains('open');
    const targetState = open !== null ? open : !isOpen;
    if (targetState) {
      win.style.display = 'flex';
      win.offsetHeight;
      win.classList.add('open');
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'true');
        trigger.classList.add('active');
        trigger.style.display = 'none';
      }
      initGreetingOrRestore();
      syncViewportForMobileKeyboard();
      setTimeout(() => input && input.focus(), 120);
    } else {
      win.classList.remove('open');
      win.style.height = '';
      win.style.bottom = '';
      setTimeout(() => { if (!win.classList.contains('open')) win.style.display = 'none'; }, 240);
      if (trigger) {
        trigger.classList.remove('active');
        trigger.style.display = 'flex';
        trigger.setAttribute('aria-expanded', 'false');
        try { trigger.focus(); } catch (e) {}
      }
    }
  }

  if (trigger) trigger.addEventListener('click', () => toggle(true));
  document.addEventListener('click', (e) => {
    const dockChatBtn = e.target && e.target.closest ? e.target.closest('.dock-btn-chat') : null;
    if (dockChatBtn) {
      e.preventDefault();
      toggle(true);
    }
  });
  if (closeBtn) closeBtn.addEventListener('click', () => toggle(false));
  if (brakesBtn) brakesBtn.addEventListener('click', openBrakesModal);

  const modeAiBtn = document.getElementById('cchat-mode-ai');
  const modeGuideBtn = document.getElementById('cchat-mode-guide');
  if (modeAiBtn) {
    modeAiBtn.addEventListener('click', () => {
      if (!canUseLiveAi()) {
        setChatMode('guide');
        appendBotMsg('Live AI gateway requires our connected API server. Continuing on <b>Verified Statutory Guide</b> for instant compliance answers, or chat directly via WhatsApp below.', [], [], lastUserQueryText);
        return;
      }
      setChatMode('ai');
      appendBotMsg('<b>Live AI Mode active.</b> Grounded statutory reasoning enabled.');
    });
  }
  if (modeGuideBtn) {
    modeGuideBtn.addEventListener('click', () => {
      setChatMode('guide');
      appendBotMsg('<b>Verified Statutory Guide active.</b> Instant MCA V3, GST, MSME &amp; fee answers.');
    });
  }
  updateModeToggleUi();

  if (clearBtn) clearBtn.addEventListener('click', () => {
    activeStreamToken++;
    setSendDisabled(false);
    lastUserQueryText = '';
    conversationHistory = [];
    clearSession();
    const b = document.getElementById('cchat-messages-container');
    if (b) b.innerHTML = '';
    initGreetingOrRestore();
  });

  if (input) {
    input.addEventListener('input', autoResizeInput);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    });
  }

  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input ? input.value.trim() : '';
    if (v && !isBusy) {
      input.value = '';
      autoResizeInput();
      handleQuery(v);
    }
  });

  if (pills) pills.addEventListener('click', (e) => {
    const btn = e.target.closest('.cchat-pill');
    if (btn && !isBusy) {
      const q = btn.getAttribute('data-query');
      if (q) handleQuery(q);
    }
  });

  // WCAG Focus Trap inside open chat dialog + Escape restoration
  win.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !win.classList.contains('open')) return;
    const focusables = Array.from(win.querySelectorAll('button:not([disabled]), a[href], textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(el => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && win.classList.contains('open')) toggle(false);
  });

  if (typeof window !== 'undefined' && window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewportForMobileKeyboard);
  }
}

function start() {
  ensureStyles(() => {
    createWidget();
    bind();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
})();
