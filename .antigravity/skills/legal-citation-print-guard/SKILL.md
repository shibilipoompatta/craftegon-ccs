---
name: legal-citation-print-guard
description: Module E legal-tech verification and clean print/PDF export standards for CraftEgon Corporate Services (India corporate, tax, FEMA, and Kerala regulatory pages).
---

# CCS Statutory Citation & Print-Dossier Guard

Lightweight legal-tech guardrail enforcing accuracy without external PDF/Python binary bloat.

## 1. Statutory Accuracy & Citation Verification
- Verify statutory references against primary Indian legislation and current rules before editing copy:
  - **Companies Act, 2013 & MCA V3:** SPICe+ (`INC-32`), `AOC-4`, `MGT-7/7A`, Section `403` (`₹100/day` late fee for Sec `92/137`), Section `8` Rule `19` (`INC-16`/`INC-13`), amended Rule `12A` DIR-3 KYC (triennial due `30 June` + `30`-day change reporting).
  - **Tax / GST / MSME:** Income-tax Act, `2025` & `1961` transition (e.g., Form `No. 105`, Sec `43B(h)` / `37(2)(g)`), MSME Notification `S.O. 1364(E)`, CGST Sec `47` / `50` (`18% p.a.`).
  - **FEMA & Kerala:** RBI FLA Return (`15 July` deadline), transition from K-SWIFT toward `SARAL Keralam Act, 2026`.
- Never guarantee approval timelines, registration grants, or statutory immunity (`indicative turnaround timelines` only).

## 2. Practice Boundary & Pricing Separation
- Strictly uphold the **Advocates Act, 1961** boundary: CraftEgon LLP (`LLPIN: ACO-0239`) / CCS provides corporate secretarial and non-contentious coordination only; keep the `3` litigation/NCLT routes strictly Referral-Only.
- Separate professional service fees from GST (`+ Applicable GST`), government portal fees, and State Stamp Duty at actuals (`data/pricing.json` excluded from `dist-public/`).
- Preserve `validate-phase-2-registry.js` fail-closed governance until authorized external CA/CS/owner sign-off.

## 3. Lightweight Client Print-to-PDF Pattern
- Use clean `@media print` stylesheets (see `assets/css/search-directory.css`) hiding chrome (`#global-navbar`, `#global-footer`, filters, chat triggers) rather than adding heavy PDF generation libraries (`puppeteer`/`reportlab` binaries).
