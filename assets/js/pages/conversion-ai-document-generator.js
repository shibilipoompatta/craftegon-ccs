    let currentDraftText = "";
    let currentChecklistText = "";
    let currentActiveView = "draft";

    function handleTemplateChange() {
      const template = document.getElementById("doc-template").value;
      const customClauses = document.getElementById("custom-clauses");
      if (template === "board-resolution-bank") {
        customClauses.placeholder = "e.g. Bank name (Axis/HDFC), Branch (Koramangala), Operating limit ₹50 Lakhs...";
      } else if (template === "board-resolution-director") {
        customClauses.placeholder = "e.g. Appointee DIN, term of office until next AGM, remuneration details...";
      } else if (template === "sha-term-sheet") {
        customClauses.placeholder = "e.g. 4-year vesting with 1-year cliff, ROFR rights, 1x non-participating liquidation preference...";
      } else if (template === "dpdp-consent-notice") {
        customClauses.placeholder = "e.g. Categories of data collected (KYC, biometrics, financial), retention period...";
      } else {
        customClauses.placeholder = "Mention specific instructions, authorized signatories, or special conditions...";
      }
    }

    function executeDocumentGeneration() {
      const template = document.getElementById("doc-template").value;
      const entity = document.getElementById("entity-name").value.trim() || "[COMPANY LEGAL NAME]";
      const cin = document.getElementById("entity-cin").value.trim() || "[CIN / LLPIN]";
      const signatory = document.getElementById("signatory-name").value.trim() || "[AUTHORIZED DIRECTOR / SIGNATORY]";
      const jurisdiction = document.getElementById("jurisdiction-city").value.trim() || "[REGISTERED OFFICE CITY, STATE]";
      const custom = document.getElementById("custom-clauses").value.trim();

      const outputBox = document.getElementById("output-box");
      const statusBadge = document.getElementById("status-badge");
      const submitBtn = document.getElementById("generate-submit-btn");
      const actions = document.getElementById("output-actions");

      statusBadge.className = "badge-status badge-generating";
      statusBadge.textContent = "Synthesizing...";
      submitBtn.disabled = true;
      outputBox.textContent = `Preparing a local draft template for ${entity}. No legal or registry verification is performed.`;

      setTimeout(() => {
        generateDocumentOutputs(template, entity, cin, signatory, jurisdiction, custom);
        currentDraftText = `DRAFT TEMPLATE: REVIEW REQUIRED\n\n${currentDraftText}\n\nThis unverified template requires professional review. Confirm authority, current law, company facts, and provider requirements before use.`;
        renderCurrentView();
        
        statusBadge.className = "badge-status badge-ready";
        statusBadge.textContent = "Unverified Draft";
        submitBtn.disabled = false;
        actions.style.display = "flex";
      }, 900);
    }

    function generateDocumentOutputs(template, entity, cin, signatory, jurisdiction, custom) {
      const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

      if (template === "board-resolution-bank") {
        currentDraftText = `================================================================================
CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS
OF ${entity.toUpperCase()}
CIN: ${cin}
HELD ON ${today.toUpperCase()} AT THE REGISTERED OFFICE OF THE COMPANY
================================================================================

SUBJECT: OPENING AND OPERATION OF CORPORATE CURRENT BANK ACCOUNT

"RESOLVED THAT pursuant to the provisions of Section 179 and other applicable provisions of the Companies Act, 2013 read with the Articles of Association of the Company, a Current Account in the name and style of '${entity}' be opened with the Bank ('Bank') at its branch located at ${jurisdiction}.

RESOLVED FURTHER THAT ${signatory} be and is hereby authorized jointly/severally to sign the Account Opening Form, provide specimen signatures, submit identity documents, execute indemnities, and do all such acts as may be required by the Bank.

RESOLVED FURTHER THAT the Bank be and is hereby authorized to honor all cheques, bills of exchange, and promissory notes drawn, accepted, or made on behalf of the Company by the said authorized signatory.

${custom ? `SPECIAL CONDITIONS:\n"${custom}"\n` : ""}
RESOLVED FURTHER THAT a certified true copy of this resolution signed by any Director of the Company be furnished to the Bank for their official records and validation."

For ${entity.toUpperCase()}

______________________________
${signatory}
Director / Authorized Signatory
DIN / Emp ID: As On Record
Date: ${today}
Place: ${jurisdiction}`;

        currentChecklistText = `MCA & STATUTORY COMPLIANCE CHECKLIST:
1. Authority: Section 179(3) Companies Act, 2013 mandates board approval for bank account operations.
2. RoC Filing: Board resolution for normal bank account opening does NOT require Form MGT-14 unless power is delegated to borrow funds beyond Section 180 limits.
3. Documentation: Certified copy printed on Company Letterhead with official common seal (if applicable) and DIN validation.
4. Retention: Copy must be preserved in Company's Board Minutes Book under Section 118 for at least 8 financial years.`;

      } else if (template === "board-resolution-director") {
        currentDraftText = `================================================================================
CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS
OF ${entity.toUpperCase()}
CIN: ${cin}
HELD ON ${today.toUpperCase()} AT THE REGISTERED OFFICE
================================================================================

SUBJECT: APPOINTMENT OF ADDITIONAL DIRECTOR PURSUANT TO SECTION 161(1)

"RESOLVED THAT pursuant to the provisions of Section 161(1) and other applicable provisions of the Companies Act, 2013 and the relevant Rules framed thereunder, read with the Articles of Association of the Company, consent of the Board be and is hereby accorded to appoint ${signatory} as an Additional Director of the Company with effect from ${today}.

RESOLVED FURTHER THAT the appointee shall hold office up to the date of the next Annual General Meeting (AGM) or the last date on which the AGM should have been held, whichever is earlier.

RESOLVED FURTHER THAT the Board takes on record Form DIR-2 (Consent to act as Director), Form DIR-8 (Intimation of non-disqualification under Section 164), and disclosure of interest in Form MBP-1 furnished by the appointee.

${custom ? `ADDITIONAL CONDITIONS:\n"${custom}"\n` : ""}
RESOLVED FURTHER THAT any Director or the Company Secretary of the Company be and is hereby authorized to file statutory e-Form DIR-12 with the Registrar of Companies (RoC) within 30 days of this appointment."

For ${entity.toUpperCase()}

______________________________
Director
DIN: Authorized Board Member
Date: ${today}`;

        currentChecklistText = `MCA ROC FILING CHECKLIST (ADDITIONAL DIRECTOR):
1. Statutory Form: Form DIR-12 must be filed with MCA V3 within 30 days of appointment date.
2. Required Attachments:
   - Certified true copy of this Board Resolution.
   - Form DIR-2 (Consent of Director signed by Appointee).
   - Form DIR-8 (Non-disqualification declaration under Sec 164(2)).
   - Self-attested PAN card & Address Proof of Appointee.
3. Penalty for Delay: ₹100 per day additional fee under Section 403 of Companies Act, 2013.`;

      } else if (template === "dpdp-consent-notice") {
        currentDraftText = `================================================================================
STATUTORY NOTICE & CONSENT SPECIFICATION
PURSUANT TO SECTION 5 & SECTION 6 OF THE DIGITAL PERSONAL DATA PROTECTION ACT, 2023 (DPDP)
DATA FIDUCIARY: ${entity.toUpperCase()} (CIN: ${cin})
JURISDICTION: ${jurisdiction.toUpperCase()}
================================================================================

1. IDENTITY OF DATA FIDUCIARY:
${entity} acts as Data Fiduciary under the DPDP Act, 2023 for all processing operations conducted across our platforms and corporate operations.

2. SPECIFIED PURPOSES OF PROCESSING:
Your personal data (including identification, financial, and contact data) is collected strictly for:
- Corporate service fulfillment and regulatory KYC statutory reporting.
- Compliance with the Companies Act, 2013, Prevention of Money Laundering Act (PMLA), and Income Tax Act, 1961.
${custom ? `- Specific purpose: ${custom}\n` : ""}
3. DATA PRINCIPAL RIGHTS:
Under the DPDP Act, you have the statutory right to:
(a) Request access, summary, and identities of all Data Processors shared with.
(b) Seek correction, updating, or erasure of personal data.
(c) Withdraw consent at any juncture via our Grievance Redressal Officer.
(d) Nominate a representative in case of incapacity.

4. GRIEVANCE OFFICER & DATA REDRESSAL:
Contact our Data Protection Officer (DPO) at compliance@${entity.toLowerCase().replace(/[^a-z0-9]/g, '')}.com or at our registered office in ${jurisdiction}.

CONSENT ACKNOWLEDGEMENT:
"By executing this document or consenting digitally, the Data Principal confirms having read this Section 5 Notice and freely grants unconditional, specific, and informed consent to ${entity}."`;

        currentChecklistText = `DPDP ACT 2023 STATUTORY CHECKLIST:
1. Consent Language: Must be unconditional, specific, informed, and unambiguous (Section 6).
2. Multilingual: DPDP requires notice in English and all 22 Eighth Schedule Indian regional languages.
3. Prohibition: Pre-ticked boxes or bundled consent invalidates the data collection under DPDP enforcement.
4. Penalty Risk: Non-compliance attracts fines up to ₹250 Crores per violation by the Data Protection Board of India.`;

      } else {
        currentDraftText = `================================================================================
INSTITUTIONAL CORPORATE ADVISORY & DRAFT INSTRUMENT
ENTITY: ${entity.toUpperCase()} | CIN: ${cin}
INSTRUMENT: ${template.toUpperCase()}
DATE: ${today} | JURISDICTION: ${jurisdiction}
================================================================================

1. PREAMBLE & STATUTORY GOVERNANCE:
This document is structured in accordance with the Indian statutory framework, including the Companies Act, 2013, the Indian Contract Act, 1872, and applicable ministerial directives.

2. OPERATIVE CLAUSES & DIRECTIVES:
(a) The parties confirm that ${entity}, represented by its authorized signatory ${signatory}, possesses corporate capacity and board mandate to execute this instrument.
(b) Governing Law: The terms herein shall be construed, enforced, and interpreted exclusively under the laws of the Republic of India with jurisdiction vested in the courts of ${jurisdiction}.

3. CUSTOM PARAMETERS & COVENANTS:
${custom || "Standard institutional corporate covenants, confidentiality, and indemnification clauses apply."}

4. EXECUTION & VALIDATION:
In witness whereof, the authorized representatives have executed this instrument on the date first written above.

For ${entity.toUpperCase()}

______________________________
${signatory}
Director / Authorized Representative`;

        currentChecklistText = `REGULATORY COMPLIANCE OVERVIEW:
1. Stamp Duty: Must be stamped on e-stamp paper in accordance with the local State Stamp Act for ${jurisdiction}.
2. Corporate Authorization: Validate authorization in Articles of Association (AoA) and Board Resolution records.
3. Retention: Store executed duplicate copy at registered office under statutory compliance inspection norms.`;
      }
    }

    function switchView(view) {
      currentActiveView = view;
      document.getElementById("tab-draft").className = "tab-btn" + (view === "draft" ? " active" : "");
      document.getElementById("tab-checklist").className = "tab-btn" + (view === "checklist" ? " active" : "");
      renderCurrentView();
    }

    function renderCurrentView() {
      const outputBox = document.getElementById("output-box");
      if (currentActiveView === "draft") {
        outputBox.textContent = currentDraftText || "// Select parameters and click 'Generate Institutional Draft' to begin.";
      } else {
        outputBox.textContent = currentChecklistText || "// Statutory checklist will populate once draft is generated.";
      }
    }

    function copyDocumentToClipboard() {
      const textToCopy = currentActiveView === "draft" ? currentDraftText : currentChecklistText;
      if (!textToCopy) return;
      navigator.clipboard.writeText(textToCopy).then(() => {
        alert("Instrument draft copied to clipboard successfully.");
      });
    }

    function downloadDocument() {
      const content = currentDraftText + "\n\n" + currentChecklistText;
      if (!content.trim()) return;
      const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "CraftEgon_Draft_" + document.getElementById("doc-template").value + ".md";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function applyDocumentRequest() {
      const params = new URLSearchParams(window.location.search);
      const requestedTemplate = params.get("type") || params.get("doc_type");
      if (!requestedTemplate) return;

      const aliases = { board_resolution: "board-resolution-bank" };
      const template = aliases[requestedTemplate] || requestedTemplate;
      const select = document.getElementById("doc-template");
      if (!Array.from(select.options).some(option => option.value === template)) return;

      select.value = template;
      document.getElementById("entity-name").value = params.get("company") || "";
      document.getElementById("entity-cin").value = params.get("cin") || "";
      document.getElementById("signatory-name").value = params.get("signatory") || "";
      document.getElementById("jurisdiction-city").value = params.get("jurisdiction") || "";
      const details = [params.get("bank") && `Bank: ${params.get("bank")}`, params.get("purpose") && `Purpose: ${params.get("purpose")}`, params.get("custom")].filter(Boolean);
      document.getElementById("custom-clauses").value = details.join("\n");
      handleTemplateChange();

      if (params.get("auto_generate") === "true") executeDocumentGeneration();
    }

    document.addEventListener("DOMContentLoaded", applyDocumentRequest);

document.addEventListener('DOMContentLoaded', function() {
  var form = document.getElementById('ai-drafter-form');
  if (form) form.addEventListener('submit', function(e) { e.preventDefault(); if (typeof executeDocumentGeneration === 'function') executeDocumentGeneration(); });

  var tpl = document.getElementById('doc-template');
  if (tpl) tpl.addEventListener('change', function() { if (typeof handleTemplateChange === 'function') handleTemplateChange(); });

  var tabDraft = document.getElementById('tab-draft');
  if (tabDraft) tabDraft.addEventListener('click', function() { if (typeof switchView === 'function') switchView('draft'); });
  var tabCheck = document.getElementById('tab-checklist');
  if (tabCheck) tabCheck.addEventListener('click', function() { if (typeof switchView === 'function') switchView('checklist'); });

  var copyBtn = document.getElementById('btn-copy-doc');
  if (copyBtn) copyBtn.addEventListener('click', function() { if (typeof copyDocumentToClipboard === 'function') copyDocumentToClipboard(); });
  var dlBtn = document.getElementById('btn-download-doc');
  if (dlBtn) dlBtn.addEventListener('click', function() { if (typeof downloadDocument === 'function') downloadDocument(); });
  var printBtn = document.getElementById('btn-print-doc');
  if (printBtn) printBtn.addEventListener('click', function() { window.print(); });
});
