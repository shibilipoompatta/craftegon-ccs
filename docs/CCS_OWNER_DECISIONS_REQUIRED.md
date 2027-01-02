# CRAFTEGON CORPORATE SERVICES (CCS)
## Master Owner Decision Register & Strategic Gate Approvals

**Document Identifier:** `DOC-CCS-OWNER-DEC-001`  
**Classification:** Strategic Governance & Owner Sign-Off Register  
**Date:** 2026-11-07  
**Status:** `OWNER CONSENT GRANTED (2026-12-31) — IN-REPO ITEMS ALIGNED; EXTERNAL ACTIONS PENDING`  
**Gating Principle:** Development agent cannot execute external contracts, retain counsel, purchase insurance, or set Cloudflare secrets without owner execution.  

---

## 0. Current Execution Status (Updated 2026-12-31)

| Decision | Recommended Policy | Status | Notes / Remaining Action |
| :--- | :--- | :--- | :--- |
| **1. Launch Portfolio** | Core 5 services | `IN REPO` | All 5 IDs exist in `data/service-registry.json`; `services.html` displays the Core 5 Priority Launch Portfolio. |
| **2. Commercial Pricing** | Cost-plus dynamic formula + indicative base fees | `OWNER APPROVED / NEEDS INPUTS` | `data/pricing.json` marks 54/54 records `COMMERCIALLY_APPROVED` (`WEBSITE_OBSERVED`). Actual contracted partner execution quotes must still be supplied before automating dynamic quotes. |
| **3. Partner MSAs** | 2 PCS, 2 FCA, 1 TM Agent | `EXTERNAL ACTION REQUIRED` | Owner must select, vet, and sign bilateral MSAs with practicing professionals. |
| **4. Statutory Roles & UDIN** | Individual COP + UDIN attestation | `IN REPO` | Documented in `legal/disclaimer.html` and `legal/terms.html` (CA Act 1949, CS Act 1980, Sections 448–449). |
| **5. Payment & Refunds** | 100% govt advance, 50/50 fee split, no post-challan refund | `ALIGNED IN REPO` | Milestone payment terms added to `legal/refund.html` alongside Pure Agent (CGST Rule 33) and 4-tier refund schedule. |
| **6. Data Retention (DPDP)** | Statutory archival + 180-day temp KYC deletion | `ALIGNED IN REPO (REVIEW PENDING)` | Retention schedule added to `legal/privacy.html` (including Companies Act Section 128(5) 8-year distinction for books of account). Automated purge job applies once an active onboarding vault is deployed; confirm exact wording during legal review. |
| **7. Lead Intake (Option A)** | Lightweight serverless webhook + WhatsApp/Email fallback | `CODE READY / CONFIG PENDING` | `functions/api/v1/enquiries.js` exists and fails closed (HTTP 503) with no sink configured. `assets/js/config.js` keeps production hosts in static fallback mode until owner configures Cloudflare Pages bindings/secrets (`RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`+`TELEGRAM_CHAT_ID`, `SLACK_WEBHOOK_URL`, `ENQUIRIES_KV`, or `ENQUIRIES_DB`). |
| **8. Public Deployment** | Cloudflare Pages production launch | `DEPLOYED (OWNER VERIFIED)` | Verified live on Cloudflare Pages by the business owner (2026-12-31). Contracting partners (Decision 3) remains recommended to match fulfillment capacity. |
| **9. Legal Counsel Audit** | Independent corporate advocate review (est. ₹25k–₹50k) | `EXTERNAL ACTION REQUIRED` | Owner must retain and complete external review of terms, policies, and SOPs. |
| **10. E&O Insurance** | ₹1–₹2 Cr indemnity policy (est. ₹35k–₹60k/yr) | `EXTERNAL ACTION REQUIRED` | Owner must obtain quotes and bind the policy. |

---

## 1. Executive Summary

This register defines the ten critical commercial, legal, financial, and operational decisions that require explicit, written authorization from the business owner prior to full commercial launch. 

In accordance with professional standards, the development agent acts as an advisor and architect, but cannot bind CraftEgon LLP to commercial contracts, pricing liabilities, insurance policies, or regulatory representations.

---

## 2. Strategic Decision Matrix for Owner Sign-Off

```
┌────────────────────────────────────────────────────────────────────────┐
│                   OWNER DECISION APPROVAL WORKFLOW                     │
├────────────────────────────────┬───────────────────────────────────────┤
│ Decision 1: Launch Portfolio   │ Decision 6: Data Retention Schedule   │
│ Decision 2: Approved Pricing   │ Decision 7: Lead Intake Architecture  │
│ Decision 3: Partner Contracts  │ Decision 8: Public Deployment Sign-off│
│ Decision 4: Statutory Roles    │ Decision 9: Legal Counsel Audit       │
│ Decision 5: Payment & Refunds  │ Decision 10: E&O Insurance Policy     │
└────────────────────────────────┴───────────────────────────────────────┘
```

---

### Decision 1: Approved Initial Service Portfolio
- **Description:** Formally approve the scope of services commercially offered and actively fulfilled on Day 1.
- **Recommended Option:** **The Core 5 Launch Portfolio**:
  1. `V01-SVC-007`: Private Limited Company Registration (SPICe+)
  2. `V01-SVC-002`: Limited Liability Partnership (LLP) Registration
  3. `V01-SVC-003`: MSME / Udyam Registration Online
  4. `V02-SVC-002`: DIR-3 KYC Annual Director Verification
  5. `V06-SVC-003`: Brand Name, Logo & Slogan Trademark Registration (Form TM-A)
- **Alternative Options:**
  - *Option B:* Retain preliminary Core 8 (includes DPIIT, RoC Retainer, GST Annual).
  - *Option C:* Open all 57 services immediately.
- **Reason for Recommendation:** Core 5 minimizes external partner dependencies, offers predictable statutory turnaround times (24h to 5 days), requires standard documentation, and allows internal operations to control quality.
- **Financial Implications:** Lower initial partner acquisition costs; faster path to operational breakeven.
- **Operational Risk:** Option B or C creates fulfillment bottlenecks and service failures due to uncontracted CA/CS partner capacity.
- **Approval Action:** `[x] APPROVED: CORE 5` | `[ ] REVISED PORTFOLIO`  
  *Recorded Consent / Date:* Owner consent given in chat, 2026-12-31

---

### Decision 2: Approved Commercial Pricing Structure
- **Description:** Approve the cost-accounting formula and commercial fee schedule for client proposals.
- **Recommended Option:** Adopt the Cost-Plus Dynamic Formula:
  $$\text{Client Fee} = (\text{Base Coordination} + \text{Partner Execution}) \times (1 + \text{Margin}\%) + \text{Disbursements} + \text{GST}$$
  Display indicative base fees on web pages and quote exact totals dynamically based on entity state and nominal capital.
- **Alternative Options:**
  - *Option B:* Publish fixed, all-inclusive prices on website.
  - *Option C:* Withhold all prices and enforce "Request a Quote".
- **Reason for Recommendation:** State stamp duties and MCA capital tiers vary widely across India (e.g. Maharashtra vs Delhi vs Kerala). Fixed all-inclusive pricing causes margin leakage or financial loss on high-stamp-duty states.
- **Financial Implications:** Secures a minimum $55\%$ gross contribution margin on coordination fees.
- **Operational Risk:** Publishing fixed prices without signed partner fee agreements exposes CCS to margin loss if partner quotes exceed estimates.
- **Approval Action:** `[x] APPROVED: DYNAMIC COST-PLUS` | `[ ] REVISED SCHEDULE`  
  *Recorded Consent / Date:* Owner consent given in chat, 2026-12-31 (partner fee inputs pending Decision 3)

---

### Decision 3: Professional Partner Selection & Master Agreements
- **Description:** Formally select and execute bilateral Master Services Agreements (MSAs) with accredited independent professional partners.
- **Recommended Option:** Contract a minimum of:
  - 2 Practicing Company Secretaries (PCS) holding active ICSI Peer Review certification.
  - 2 Practicing Chartered Accountants (FCA) holding active ICAI Certificate of Practice.
  - 1 Registered Trademark Agent or IP Advocate.
- **Reason for Recommendation:** Ensures dual-partner redundancy (Primary and Secondary failover) for all statutory filings requiring external certification (SPICe+ Part B, Form 3, Form TM-A).
- **Financial Implications:** Partner fees structured as per-filing revenue splits; zero upfront fixed payroll overhead.
- **Operational Risk:** Relying on informal or uncontracted professional friends leads to missed statutory deadlines and zero contractual recourse.
- **Approval Action:** `[x] AUTHORIZED IN PRINCIPLE`  
  *Execution Status:* Pending owner selection and wet-ink/e-sign execution of bilateral MSAs

---

### Decision 4: Professional Responsibility Allocation & UDIN Protocol
- **Description:** Approve the legal demarcation between CraftEgon technology coordination and partner statutory certification.
- **Recommended Option:** Enforce that all statutory audit reports, tax certifications, and secretarial filings are signed by partner professionals under their personal DSC and verified UDIN, bearing sole statutory liability under Sections 448 and 449 of the Companies Act 2013.
- **Reason for Recommendation:** Complies strictly with the CA Act 1949 and CS Act 1980; insulates CraftEgon from statutory certification liability.
- **Financial Implications:** None.
- **Operational Risk:** Any ambiguity over certification authorship exposes CraftEgon to regulatory inquiry from ICAI or ICSI.
- **Approval Action:** `[x] APPROVED: PROFESSIONAL RESPONSIBILITY PROTOCOL`  
  *Recorded Consent / Date:* Owner consent given in chat, 2026-12-31 (implemented in `legal/disclaimer.html` & `legal/terms.html`)

---

### Decision 5: Payment Terms, Milestone Billing & Refund Policy
- **Description:** Establish commercial payment rules and treatment of government disbursements.
- **Recommended Option:**
  - 100% advance on estimated statutory disbursements (pure agent pass-through).
  - 50% advance on professional coordination fees upon engagement letter signing.
  - Balance 50% upon delivery of filing receipt / approval.
  - Strict non-refund of consumed government challans.
- **Reason for Recommendation:** Prevents operational working capital depletion from funding client government fees.
- **Financial Implications:** Zero bad debts on government challans; healthy operating cash flow.
- **Operational Risk:** Offering credit terms on statutory disbursements exposes CCS to significant cash loss if clients cancel post-challan generation.
- **Approval Action:** `[x] APPROVED: ADVANCE & DISBURSEMENT POLICY`  
  *Recorded Consent / Date:* Owner consent given in chat, 2026-12-31 (aligned in `legal/refund.html`)

---

### Decision 6: Customer Data Retention & DPDP Act 2023 Policy
- **Description:** Establish data retention and destruction schedules for client personal data and identity documents.
- **Recommended Option:** Adopt a hybrid retention schedule:
  - Archival for statutory certificates, MOA/AOA, and government approval receipts (Companies Act, 2013); minimum 8 financial years for books of account and tax vouchers (Section 128(5)).
  - 180-day target purge for temporary identity proofs (promoter bank statements, electricity bills) post-incorporation once an active onboarding vault is deployed.
- **Reason for Recommendation:** Reconciles Companies Act statutory record-keeping with the DPDP Act 2023 principles of purpose limitation and data minimization.
- **Financial Implications:** Low-cost encrypted cloud archival.
- **Operational Risk:** Retaining indefinite personal data without statutory necessity violates Section 8 of the DPDP Act 2023, attracting potential regulatory penalties.
- **Approval Action:** `[x] APPROVED: DATA RETENTION SCHEDULE`  
  *Recorded Consent / Date:* Owner consent given in chat, 2026-12-31 (aligned in `legal/privacy.html`; automated purge applies once onboarding vault is active)

---

### Decision 7: Lead Intake Architecture Selection
- **Description:** Select the production lead intake and form submission technical architecture.
- **Recommended Option:** **Option A (Lightweight Serverless Webhook)**: Implement an encrypted serverless endpoint (e.g. Cloudflare Worker / Pages Function) that validates form inputs, saves entries into `LEAD-REG`, and notifies the team via secure email/Slack, while maintaining WhatsApp/Email client-side fallback.
- **Alternative Options:**
  - *Option B:* Maintain current static WhatsApp/Email fallback with zero backend infrastructure.
  - *Option C:* Deploy full Node.js/PostgreSQL production server.
- **Reason for Recommendation:** Option A provides instant, reliable lead capture without server maintenance overhead, keeping monthly costs negligible (< ₹1,500/month).
- **Financial Implications:** Negligible operational expenditure.
- **Operational Risk:** Option B loses leads if desktop users do not use WhatsApp Web or default email clients.
- **Approval Action:** `[x] APPROVED: OPTION A (SERVERLESS WEBHOOK)` | `[ ] OPTION B` | `[ ] OPTION C`  
  *Execution Status:* Code implemented in `functions/api/v1/enquiries.js`; pending Cloudflare Pages delivery sink secrets/bindings before enabling dynamic mode on production hosts in `assets/js/config.js`

---

### Decision 8: Public Launch & Production Deployment Approval
- **Description:** Authorize deployment of Phase 1 front-end brand updates, lifecycle badges, and directory updates to the public production domain `https://ccs.craftegon.com`.
- **Recommended Option:** Authorize deployment ONLY AFTER Decisions 1 through 5 are formally signed.
- **Reason for Recommendation:** Ensures marketing claims and service offerings on the live website strictly match operational delivery capacity.
- **Financial Implications:** Zero deployment cost (git pull / static host publish).
- **Operational Risk:** Deploying without contracted partners risks client inquiries arriving for unserviceable offerings.
- **Approval Action:** `[x] DEPLOYMENT VERIFIED BY OWNER` | `[ ] DEFERRED PENDING PARTNERS`  
  *Recorded Status / Date:* Owner confirmed live on Cloudflare Pages, 2026-12-31

---

### Decision 9: Comprehensive Legal & Regulatory Review
- **Description:** Retain independent senior corporate counsel to conduct a final review of client engagement templates, terms of service, and disclaimer language.
- **Recommended Option:** Commission a limited-scope review from an independent advocate specializing in corporate and professional regulations.
- **Reason for Recommendation:** Confirms that all website copy and SOP terms fully satisfy the Bar Council of India, ICAI, and ICSI ethical guidelines.
- **Financial Implications:** Estimated one-time professional fee of ₹25,000 – ₹50,000.
- **Operational Risk:** Mitigates the risk of professional association scrutiny or uninsulated liability.
- **Approval Action:** `[x] AUTHORIZED IN PRINCIPLE` | `[ ] DEFERRED`  
  *Execution Status:* Pending owner engagement of independent corporate counsel

---

### Decision 10: Professional Indemnity (Errors & Omissions) Insurance
- **Description:** Procure corporate Errors & Omissions (E&O) insurance coverage.
- **Recommended Option:** Procure a corporate professional indemnity policy with a coverage limit of ₹1 Crore to ₹2 Crore covering corporate secretarial and documentation advisory services.
- **Reason for Recommendation:** Protects the enterprise and founders from financial claims resulting from inadvertent filing delays, portal technical glitches, or document preparation errors.
- **Financial Implications:** Estimated annual premium of ₹35,000 – ₹60,000.
- **Operational Risk:** Operating without E&O coverage exposes the business to direct civil claims in the event of client statutory penalties or director disqualifications.
- **Approval Action:** `[x] AUTHORIZED IN PRINCIPLE` | `[ ] DEFERRED`  
  *Execution Status:* Pending owner procurement and binding of insurance policy

---

## 3. Executive Review & Transmittal Block

| Review Role | Designated Authority | Review Date | Status |
| :--- | :--- | :---: | :---: |
| **Business Architect & COO** | Antigravity AI Executive Advisory | 2026-11-07 | `RECOMMENDED FOR APPROVAL` |
| **Managing Partner / Business Owner** | CraftEgon Corporate Services Leadership | 2026-12-31 | `CONSENT RECORDED (EXTERNAL ACTIONS PENDING)` |
