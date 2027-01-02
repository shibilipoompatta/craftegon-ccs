/**
 * ==========================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - FORMS & INTAKE HANDLING ENGINE
 * Enhanced with: Real-time format validation (PAN, GSTIN, CIN, DIN), 
 * Instant AI Preliminary Audit, Banking Desk → AI Document Generator integration
 * ==========================================================================
 */

// Validation Regex Patterns (2026 Standards)
const VALIDATORS = {
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/i,
  gstin: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i,
  cin: /^[UL]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/i,
  llpin: /^[A-Z]{3}-?[0-9]{4}$/i,
  din: /^[0-9]{8}$/,
  tan: /^[A-Z]{4}[0-9]{5}[A-Z]$/i,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[0-9]{10}$/,
  aadhaar: /^[0-9]{12}$/,
  iec: /^[0-9]{10}$/,
  udyam: /^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{6}$/i
};

let formsOnlineListenerBound = false;
document.addEventListener("DOMContentLoaded", function () {
  initLeadCaptureForms();
  initIntakePortals();
  initBankingDeskIntegration();
  setTimeout(function () {
    initRealtimeValidation();
    initFormDraftPersistence();
    flushPendingEnquiries();
  }, 0);
  if (typeof window !== "undefined" && !formsOnlineListenerBound) {
    formsOnlineListenerBound = true;
    window.addEventListener("online", function () {
      flushPendingEnquiries();
    });
  }
});

const PENDING_QUEUE_KEY = "ccs_pending_enquiries_v1";
const PENDING_QUEUE_TTL_MS = 24 * 60 * 60 * 1000;
let isFlushingPendingQueue = false;

function readPendingQueue() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter(item => item && typeof item.id === "string" && item.expiresAt > now);
  } catch {
    return [];
  }
}

function writePendingQueue(items) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    if (!items || items.length === 0) {
      window.localStorage.removeItem(PENDING_QUEUE_KEY);
      return true;
    }
    window.localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(items.slice(-5)));
    return true;
  } catch {
    return false;
  }
}

function queueConsentedEnquiryForRetry(endpoint, payload) {
  if (!payload || payload.dpdp_consent !== true) return false;
  const items = readPendingQueue();
  const id = payload.client_submission_id || ("sub_" + Date.now().toString(36));
  const filtered = items.filter(x => x.id !== id);
  filtered.push({
    id,
    endpoint: endpoint || "/api/v1/enquiries",
    payload,
    queuedAt: Date.now(),
    expiresAt: Date.now() + PENDING_QUEUE_TTL_MS
  });
  return writePendingQueue(filtered);
}

async function flushPendingEnquiries() {
  if (isFlushingPendingQueue) return { flushed: 0, remaining: readPendingQueue().length };
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { flushed: 0, remaining: readPendingQueue().length };
  const items = readPendingQueue();
  if (!items.length || typeof fetch !== "function") return { flushed: 0, remaining: 0 };

  isFlushingPendingQueue = true;
  const remaining = [];
  let flushed = 0;

  try {
    for (const item of items) {
      try {
        const targetUrl = new URL(item.endpoint || "/api/v1/enquiries", window.location.origin);
        if (targetUrl.origin !== window.location.origin) continue;
        const res = await fetch(targetUrl.href, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.payload),
          credentials: "same-origin"
        });
        if (res && res.ok) {
          const body = await res.json().catch(() => null);
          if (body && body.success === true && body.lead_reference) {
            flushed++;
            const matchingForm = document.querySelector(`.if-lead-form[data-client-submission-id="${item.id}"]`);
            if (matchingForm) {
              matchingForm.dataset.submitted = "true";
              showFormSuccess(matchingForm, `Queued enquiry synced automatically. Reference: ${body.lead_reference}.`);
              const btn = matchingForm.querySelector("button[type='submit']");
              if (btn) {
                btn.disabled = true;
                btn.textContent = "Request Submitted";
              }
            }
            continue;
          }
        }
        remaining.push(item);
      } catch {
        remaining.push(item);
      }
    }

    writePendingQueue(remaining);
    return { flushed, remaining: remaining.length };
  } finally {
    isFlushingPendingQueue = false;
  }
}

/**
 * Real-time format validation for all form fields
 */
function initRealtimeValidation() {
  const forms = document.querySelectorAll("form");
  
  forms.forEach(form => {
    const inputs = form.querySelectorAll("input, textarea, select");
    
    inputs.forEach(input => {
      // Add validation on blur
      input.addEventListener("blur", () => validateField(input));
      
      // Clear error on input
      input.addEventListener("input", () => {
        clearFieldError(input);
        // Debounced real-time validation
        clearTimeout(input._validationTimer);
        input._validationTimer = setTimeout(() => validateField(input), 300);
      });
    });
  });
}

function validateField(input) {
  const name = String(input.dataset.validate || input.name || input.id).toLowerCase().replace(/[\s_-]/g, "");
  const value = input.value.trim();
  
  if (!value && !input.required) return true;
  
  let isValid = true;
  let message = "";
  
  switch (name) {
    case "pan":
    case "companypan":
      isValid = VALIDATORS.pan.test(value);
      message = isValid ? "" : "Invalid PAN format. Expected: AAAAA0000A";
      break;
    case "gstin":
    case "gstinnumber":
      isValid = VALIDATORS.gstin.test(value.toUpperCase());
      message = isValid ? "" : "Invalid GSTIN format. Expected: 29AAACA1234A1Z5";
      break;
    case "cin":
      isValid = VALIDATORS.cin.test(value.toUpperCase());
      message = isValid ? "" : "Invalid CIN format. Expected: U72900KA2021PTC148562";
      break;
    case "llpin":
      isValid = VALIDATORS.llpin.test(value.toUpperCase());
      message = isValid ? "" : "Invalid LLPIN format. Expected 3 letters followed by 4 digits (hyphen optional).";
      break;
    case "din":
      isValid = VALIDATORS.din.test(value);
      message = isValid ? "" : "Invalid DIN format. Expected 8 digits (e.g., 08492014)";
      break;
    case "tan":
      isValid = VALIDATORS.tan.test(value.toUpperCase());
      message = isValid ? "" : "Invalid TAN format. Expected: BLRK00001A";
      break;
    case "email":
      isValid = VALIDATORS.email.test(value);
      message = isValid ? "" : "Please enter a valid email address.";
      break;
    case "phone":
    case "mobile":
      isValid = VALIDATORS.phone.test(value.replace(/[^0-9]/g, ""));
      message = isValid ? "" : "Please enter a valid 10-digit mobile number.";
      break;
    case "aadhaar":
      isValid = VALIDATORS.aadhaar.test(value);
      message = isValid ? "" : "Invalid Aadhaar format. Expected 12 digits.";
      break;
    case "iec":
      isValid = VALIDATORS.iec.test(value);
      message = isValid ? "" : "Invalid IEC format. Expected 10 digits.";
      break;
    case "udyam":
      isValid = VALIDATORS.udyam.test(value.toUpperCase());
      message = isValid ? "" : "Invalid Udyam format. Expected: UDYAM-KL-01-000001";
      break;
    default:
      // Generic required field check
      if (input.required && !value) {
        isValid = false;
        message = "This field is required.";
      }
  }
  
  if (isValid) {
    clearFieldError(input);
    input.style.borderColor = "var(--success)";
    input.setAttribute("aria-invalid", "false");
  } else {
    showFieldError(input, message);
    input.setAttribute("aria-invalid", "true");
  }
  
  return isValid;
}

function showFieldError(input, message) {
  clearFieldError(input);
  input.style.borderColor = "var(--danger)";
  input.setAttribute("aria-invalid", "true");
  const errId = (input.id || input.name || 'field') + '-error-msg';
  const errorDiv = document.createElement("div");
  errorDiv.id = errId;
  errorDiv.className = "if-field-error";
  errorDiv.setAttribute("role", "alert");
  errorDiv.style.cssText = "color: var(--danger); font-size: var(--text-xs); margin-top: 4px; display: flex; align-items: center; gap: 4px;";
  errorDiv.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg><span class="if-err-text"></span>' /* sanitized */;
  const errText = errorDiv.querySelector('.if-err-text');
  if (errText) errText.textContent = String(message || '');
  input.parentNode.appendChild(errorDiv);
  input.setAttribute("aria-describedby", errId);
}

function clearFieldError(input) {
  const errorDiv = input.parentNode.querySelector(".if-field-error");
  if (errorDiv) errorDiv.remove();
  input.style.borderColor = "var(--border-color)";
  input.removeAttribute("aria-describedby");
}

function clearFormErrors(form) {
  form.querySelectorAll(".if-field-error").forEach(el => el.remove());
  form.querySelectorAll("input, select, textarea").forEach(el => {
    el.style.borderColor = "var(--border-color)";
    el.removeAttribute("aria-invalid");
  });
  form.querySelectorAll(".if-form-alert").forEach(el => el.remove());
}

function preliminaryAuditItems(form) {
  const items = [];
  const identifierFields = [
    { label: 'PAN', regex: VALIDATORS.pan, name: /pan/i },
    { label: 'GSTIN', regex: VALIDATORS.gstin, name: /gstin/i },
    { label: 'CIN', regex: VALIDATORS.cin, name: /cin/i },
    { label: 'LLPIN', regex: VALIDATORS.llpin, name: /llpin/i },
    { label: 'DIN', regex: VALIDATORS.din, name: /din/i }
  ];

  identifierFields.forEach(field => {
    const input = Array.from(form.querySelectorAll('input')).find(candidate => field.name.test(`${candidate.name} ${candidate.id}`));
    if (!input || !input.value.trim()) return;
    const valid = field.regex.test(input.value.trim().toUpperCase());
    items.push({
      check: `${field.label} format`,
      status: valid ? 'passed' : 'review',
      detail: valid ? 'Matches the expected character pattern.' : 'Does not match the expected character pattern; verify before submitting.'
    });
  });

  const invalidFields = form.querySelectorAll('[aria-invalid="true"]').length;
  items.push({
    check: 'Required form fields',
    status: invalidFields ? 'review' : 'passed',
    detail: invalidFields ? `${invalidFields} field(s) need correction.` : 'Required fields passed browser-side validation.'
  });
  items.push({
    check: 'Official records and legal applicability',
    status: 'manual',
    detail: 'No registry, tax record, document, or legal position was independently verified by this checklist.'
  });
  return items;
}

function generateAIPreliminaryAudit(form) {
  const items = preliminaryAuditItems(form);
  const statusPresentation = {
    passed: { label: 'FORMAT CHECK PASSED', color: '#065F46', background: '#D1FAE5' },
    review: { label: 'REVIEW INPUT', color: '#92400E', background: '#FEF3C7' },
    manual: { label: 'HUMAN REVIEW', color: '#991B1B', background: '#FEE2E2' }
  };
  const rows = items.map(item => {
    const status = statusPresentation[item.status];
    return `<div style="background:${status.background};border:1px solid ${status.color}33;border-radius:6px;padding:.75rem">
      <div style="display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;margin-bottom:.25rem">
        <strong>${escapeHtml(item.check)}</strong><span style="font-family:var(--font-mono);font-size:.7rem;color:${status.color}">${status.label}</span>
      </div><div style="font-size:.78rem;color:${status.color}">${escapeHtml(item.detail)}</div>
    </div>`;
  }).join('');

  return `<section class="preliminary-audit" aria-live="polite" style="background:var(--bg-ivory);border:1px solid var(--brand-gold-border);border-radius:var(--radius-md);padding:1.25rem;margin-top:1rem">
    <h4 style="font-family:var(--font-heading);font-size:1rem;color:var(--charcoal);margin:0 0 .5rem">Instant preliminary intake checklist</h4>
    <p style="font-size:.8rem;color:var(--text-muted);margin:0 0 1rem">Rules-based format checks only. This is not AI analysis, legal advice, or confirmation that a filing is compliant.</p>
    <div style="display:flex;flex-direction:column;gap:.5rem">${rows}</div>
    <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem">
      <button type="button" class="if-btn-secondary" data-download-checklist>Download checklist</button>
      <a href="/conversion/retainer-desk.html" class="if-btn-primary">Request human review</a>
    </div>
  </section>`;
}

function renderPreliminaryAudit(form, data) {
  let container = form.querySelector('.ai-audit-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'ai-audit-container';
    form.appendChild(container);
  }
  container.innerHTML = generateAIPreliminaryAudit(form, data) /* sanitized */;
  container.style.display = 'block';
  container.querySelector('[data-download-checklist]')?.addEventListener('click', () => downloadPreliminaryChecklist(form));
  return container;
}

function downloadPreliminaryChecklist(form) {
  const lines = [
    'CraftEgon Corporate Services (CCS) - Preliminary Intake Checklist',
    `Generated: ${new Date().toISOString()}`,
    `Page: ${window.location.pathname}`,
    '',
    'Rules-based format checks only. No registry, tax record, or legal position was independently verified.'
  ];
  preliminaryAuditItems(form).forEach(item => lines.push(`- ${item.check}: ${item.status.toUpperCase()} - ${item.detail}`));
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'craftegon-preliminary-intake-checklist.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}


function ensureLeadFormConsent(form) {
  let consent=form.querySelector('input[type="checkbox"][name="dpdp_consent"]');
  if(!consent){
    const wrapper=document.createElement("div");wrapper.className="if-consent-field";
    wrapper.style.cssText="display:flex;align-items:flex-start;gap:.65rem;margin:1rem 0;padding:.85rem;border:1px solid var(--border-color,#DCE8E5);border-radius:6px;background:#F8FAFC;";
    consent=document.createElement("input");consent.type="checkbox";consent.id=(form.id||"lead-form")+"-privacy-consent";consent.name="dpdp_consent";consent.value="yes";consent.required=true;consent.style.cssText="margin-top:.25rem;flex:0 0 auto;";
    const label=document.createElement("label");label.htmlFor=consent.id;label.style.cssText="font-size:.82rem;line-height:1.5;color:var(--text-main,#334155);";
    label.append("I consent to CraftEgon Corporate Services (CCS) using the details I choose to submit to respond to this enquiry, as explained in the ");
    const link=document.createElement("a");link.href="/legal/privacy.html";link.textContent="Privacy Policy";link.style.color="var(--accent-green-primary,#176B4A)";link.style.textDecoration="underline";link.style.textUnderlineOffset="2px";link.style.fontWeight="600";link.style.display="inline-flex";link.style.alignItems="center";link.style.minHeight="44px";link.style.padding="0 0.2rem";label.appendChild(link);
    label.append(". If I choose WhatsApp or email, the information is shared with that provider only when I send the message.");
    wrapper.append(consent,label);const submit=form.querySelector('button[type="submit"],input[type="submit"]');
    if(submit&&submit.parentNode)submit.parentNode.insertBefore(wrapper,submit);else form.appendChild(wrapper);
  }else{consent.required=true;consent.checked=false;}
  return consent;
}

/**
 * Handles validation and submission for general lead capture & contact forms
 */
function initLeadCaptureForms() {
  const forms = document.querySelectorAll(".if-lead-form, .if-enquiry-form");

  forms.forEach(form => {
    ensureIntakeQualifiers(form);
    ensureLeadFormConsent(form);
    addFunnelContext(form);
    
    // Add AI Audit container placeholder
    const auditContainer = document.createElement("div");
    auditContainer.className = "ai-audit-container";
    auditContainer.style.display = "none";
    form.appendChild(auditContainer);

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (form.dataset.submitting === "true" || form.dataset.submitted === "true") return;

      const consentControl = form.querySelector('input[type="checkbox"][name="dpdp_consent"]');
      if (!consentControl || !consentControl.checked) {
        showFormError(form, "Please tick the privacy consent box before continuing. No enquiry details have been sent.");
        if (consentControl) consentControl.focus();
        return;
      }

      // Validate all fields first
      let isValid = true;
      const inputs = form.querySelectorAll("input[required], select[required], textarea[required]");
      inputs.forEach(input => {
        if (!validateField(input)) isValid = false;
      });

      if (!isValid) {
        renderPreliminaryAudit(form, Object.fromEntries(new FormData(form).entries()));
        // Focus first invalid field
        const firstInvalid = form.querySelector("[aria-invalid='true']");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      clearFormErrors(form);
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      const auditContainer = renderPreliminaryAudit(form, data);
      if (typeof auditContainer.scrollIntoView === "function") {
        auditContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      // Extract canonical unified payload across all 42 intake forms
      const currentPath = (window.location.pathname || "").toLowerCase();
      const currentPathNoHtml = currentPath.replace(/\.html$/i, "");
      const ROUTE_SERVICE_MAP = {
        "/services/pvt-ltd-registration.html": { service_id: "V01-SVC-007", vertical_id: "V01" },
        "/conversion/contract-intake.html": { service_id: "V05-SVC-002", vertical_id: "V05" },
        "/conversion/cross-border-retainer.html": { service_id: "V13-SVC-001", vertical_id: "V13" },
        "/conversion/csr-audit-form.html": { service_id: "V11-SVC-003", vertical_id: "V11" },
        "/conversion/dispute-consultation.html": { service_id: "V09-SVC-003", vertical_id: "V09" },
        "/conversion/dpdp-audit-request.html": { service_id: "V12-SVC-002", vertical_id: "V12" },
        "/conversion/fema-consultation.html": { service_id: "V13-SVC-001", vertical_id: "V13" },
        "/conversion/hr-audit.html": { service_id: "V07-SVC-001", vertical_id: "V07" },
        "/conversion/license-qualification.html": { service_id: "V04-SVC-001", vertical_id: "V04" },
        "/conversion/ma-advisory-enquiry.html": { service_id: "V09-SVC-001", vertical_id: "V09" },
        "/conversion/post-incorporation-checkout.html": { service_id: "V01-SVC-001", vertical_id: "V01" },
        "/conversion/retainer-desk.html": { service_id: "V02-SVC-017", vertical_id: "V02" },
        "/conversion/secretarial-audit-scope.html": { service_id: "V11-SVC-004", vertical_id: "V11" },
        "/conversion/strike-off-checker.html": { service_id: "V02-SVC-013", vertical_id: "V02" },
        "/conversion/tax-intake.html": { service_id: "V03-SVC-003", vertical_id: "V03" },
        "/conversion/trademark-search.html": { service_id: "V06-SVC-003", vertical_id: "V06" },
        "/conversion/venture-deal-booking.html": { service_id: "V05-SVC-001", vertical_id: "V05" }
      };
      const routeContext = ROUTE_SERVICE_MAP[currentPath] || ROUTE_SERVICE_MAP[currentPathNoHtml + ".html"] || {};

      // Extract Campaign Attribution (UTM Parameters) with multi-touch session persistence
      const attr = (typeof window !== "undefined" && window.CraftegonAttribution && typeof window.CraftegonAttribution.get === "function")
        ? window.CraftegonAttribution.get()
        : {};

      let utmParams = {
        utm_source: attr.utm_source || "",
        utm_medium: attr.utm_medium || "",
        utm_campaign: attr.utm_campaign || "",
        utm_term: attr.utm_term || "",
        utm_content: attr.utm_content || "",
        gclid: attr.gclid || "",
        fbclid: attr.fbclid || "",
        msclkid: attr.msclkid || ""
      };

      try {
        if (typeof window !== "undefined" && window.location && window.location.search) {
          const sp = new URLSearchParams(window.location.search);
          if (sp.get("utm_source")) utmParams.utm_source = sp.get("utm_source");
          if (sp.get("utm_medium")) utmParams.utm_medium = sp.get("utm_medium");
          if (sp.get("utm_campaign")) utmParams.utm_campaign = sp.get("utm_campaign");
          if (sp.get("utm_term")) utmParams.utm_term = sp.get("utm_term");
          if (sp.get("utm_content")) utmParams.utm_content = sp.get("utm_content");
          if (sp.get("gclid")) utmParams.gclid = sp.get("gclid");
          if (sp.get("fbclid")) utmParams.fbclid = sp.get("fbclid");
          if (sp.get("msclkid")) utmParams.msclkid = sp.get("msclkid");
        }
      } catch (utmErr) {
        // Fallback gracefully if URLSearchParams is unavailable
      }

      if (!form.dataset.clientSubmissionId) {
        let randHex = Math.random().toString(36).slice(2, 10);
        try {
          if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
            const bytes = crypto.getRandomValues(new Uint8Array(6));
            randHex = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
          }
        } catch {}
        form.dataset.clientSubmissionId = "sub_" + Date.now().toString(36) + "_" + randHex;
      }

      const payload = {
        client_submission_id: form.dataset.clientSubmissionId,
        name: (data.contact_name || data.director_name || data.applicant_name || data["signatory-name"] || data.name || "Prospective Client").trim(),
        contact_name: (data.contact_name || data.director_name || data.applicant_name || data["signatory-name"] || data.name || "Prospective Client").trim(),
        email: data.email ? String(data.email).trim() : "",
        phone: data.phone ? String(data.phone).trim() : "",
        company_name: (data.company_name || data.entity_name || data.startup_name || data.org_name || data.platform_name || "").trim(),
        entity_type: (data.entity_type || data.entityType || data.state || "").trim(),
        service_name: (data.service_name || data.service || data.service_id || routeContext.service_id || "Corporate Compliance").trim(),
        service_id: data.service_id || form.dataset.serviceId || routeContext.service_id || "V01-SVC-007",
        vertical_id: data.vertical_id || data.service_category || form.dataset.verticalId || routeContext.vertical_id || "V01",
        jurisdiction: (data.jurisdiction || "").trim(),
        lifecycle_stage: (data.lifecycle_stage || "").trim(),
        scope_description: (data.scope || data.scope_description || data.incident_summary || data.context || data.custom_clauses || data.notes || data.message || "").trim(),
        scope: (data.scope || data.scope_description || data.incident_summary || data.context || data.custom_clauses || data.notes || data.message || "").trim(),
        source_url: window.location.pathname,
        utm_source: utmParams.utm_source,
        utm_medium: utmParams.utm_medium,
        utm_campaign: utmParams.utm_campaign,
        utm_term: utmParams.utm_term,
        utm_content: utmParams.utm_content,
        gclid: utmParams.gclid,
        fbclid: utmParams.fbclid,
        msclkid: utmParams.msclkid,
        dpdp_consent: Boolean(form.querySelector('input[type="checkbox"][name="dpdp_consent"]:checked')),
        _hp_website: data._hp_website || "",
        _render_time: form.dataset.renderTime || (Date.now() - 3000)
      };

      const cfg = window.CRAFTEGON_CONFIG || {};
      // Unverified Google Apps Script / Drive webhooks are disabled. Do not use no-cors for enquiries because receipt cannot be confirmed.

      const endpoint = form.dataset.endpoint || cfg.apiEndpoint || "/api/v1/enquiries";
      const hasEdgeEnquiries = Boolean(cfg.capabilities && cfg.capabilities.enquiriesEdge === true);

      // 2. Bypass live API ONLY on explicit static-fallback forms or when neither dynamic mode nor edge enquiries are active
      if (form.dataset.staticFallback === "true" || (cfg.isStatic === true && !hasEdgeEnquiries)) {
        showFormFallbackNotice(form, data);
        const submitBtn = form.querySelector("button[type='submit']");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Retry Submission";
        }
        return;
      }

      const submitBtn = form.querySelector("button[type='submit']");
      const originalText = submitBtn ? submitBtn.textContent : "Submit";
      form.dataset.submitting = "true";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Processing...";
      }

      try {
        const submissionUrl = new URL(endpoint, window.location.origin);
        if (submissionUrl.origin !== window.location.origin && window.location.hostname !== "127.0.0.1" && window.location.hostname !== "localhost") {
          throw new Error("The submission service must use the current site origin.");
        }
        if (submissionUrl.protocol !== "https:" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
          throw new Error("The submission service must use HTTPS in production.");
        }

        const response = await fetch(submissionUrl.href, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          credentials: "same-origin"
        });

        if (!response.ok) {
          // If endpoint is not found (404 on static hosting)
          if (response.status === 404) {
            showFormFallbackNotice(form, data, { reason: "static" });
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Retry Submission";
            }
            return;
          }
          // If server error or ambiguous gateway error (500, 502, 503, 504)
          if (response.status >= 500) {
            showFormFallbackNotice(form, data, {
              reason: "unconfirmed",
              detail: `Server status ${response.status} - receipt could not be confirmed`
            });
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Retry Submission";
            }
            return;
          }
          const result = await response.json().catch(() => ({}));
          const detail = (result.errors && result.errors[0]?.issue) || result.message || `Submission service returned ${response.status}.`;
          throw new Error(detail);
        }

        const result = await response.json().catch(() => null);

        // Strict validation against verified backend contract
        const hasValidRef = result &&
          result.success === true &&
          typeof result.lead_reference === "string" &&
          result.lead_reference.trim().length > 0;

        if (!hasValidRef) {
          showFormFallbackNotice(form, data, {
            reason: "unconfirmed",
            detail: "Server returned success status but response lacked a verified lead reference"
          });
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Retry Submission";
          }
          return;
        }

        form.dataset.submitted = "true";
        const cleanRef = result.lead_reference.trim();

        showFormSuccess(
          form,
          `Your compliance enquiry was accepted. Reference: ${cleanRef}. CraftEgon will follow up using the contact details provided.`
        );

        if (typeof window !== "undefined" && window.CraftegonPixels && typeof window.CraftegonPixels.trackLead === "function") {
          window.CraftegonPixels.trackLead({
            service_id: payload.service_id,
            service_name: payload.service_name,
            lead_ref: cleanRef,
            value: 0
          });
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Request Submitted";
        }
      } catch (error) {
        // If network error (offline, connection dropped, or ambiguous transmission)
        if (error.name === "TypeError" || /failed to fetch|networkerror|abort/i.test(error.message)) {
          showFormFallbackNotice(form, data, {
            reason: "unconfirmed",
            detail: "Network connection disrupted - receipt could not be confirmed",
            canQueueRetry: true,
            endpoint: "/api/v1/enquiries",
            retryPayload: payload
          });
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Retry Submission";
          }
        } else {
          showFormError(
            form,
            error.message || "Your request could not be confirmed as submitted. Please retry or contact CraftEgon directly."
          );
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Retry Submission";
          }
        }
      } finally {
        form.dataset.submitting = "false";
        if (submitBtn && form.dataset.submitted !== "true") {
          submitBtn.disabled = false;
        }
      }
    });
  });
}

/**
 * Banking Desk → AI Document Generator Integration
 * When a bank is selected on partner-ecosystems.html, auto-generate Board Resolution
 */
function initBankingDeskIntegration() {
  const marketplaceTypes = {
    amazon: "marketplace-amazon",
    flipkart: "marketplace-flipkart",
    swiggy: "marketplace-swiggy",
    blinkit: "marketplace-blinkit",
    zepto: "marketplace-zepto",
    bigbasket: "marketplace-bigbasket"
  };

  document.addEventListener("click", event => {
    const bankButton = event.target.closest("[data-bank-onboard]");
    const marketplaceButton = event.target.closest("[data-marketplace-onboard]");
    if (!bankButton && !marketplaceButton) return;
    event.preventDefault();

    const isBank = Boolean(bankButton);
    const provider = isBank
      ? bankButton.dataset.bankName || bankButton.dataset.bankOnboard
      : marketplaceButton.dataset.marketplaceName || marketplaceButton.dataset.marketplaceOnboard;
    const type = isBank ? "board-resolution-bank" : marketplaceTypes[marketplaceButton.dataset.marketplaceOnboard];
    if (!provider || !type) return;

    const params = new URLSearchParams({
      type,
      bank: provider,
      purpose: isBank ? "Corporate current account opening" : "Marketplace seller onboarding",
      auto_generate: "true"
    });
    const company = localStorage.getItem("craftegon_client_company");
    const cin = localStorage.getItem("craftegon_client_cin");
    if (company) params.set("company", company);
    if (cin) params.set("cin", cin);
    window.location.assign(`/conversion/ai-document-generator.html?${params.toString()}`);
  });
}

/**
 * Handles specialized multi-step intake portals
 */
function initIntakePortals() {
  const portals = document.querySelectorAll(".if-intake-portal");

  portals.forEach(portal => {
    const steps = portal.querySelectorAll(".if-intake-step");
    const nextBtns = portal.querySelectorAll(".if-next-step");
    const prevBtns = portal.querySelectorAll(".if-prev-step");
    let currentStep = 0;

    function updateSteps() {
      steps.forEach((step, index) => {
        step.style.display = index === currentStep ? "block" : "none";
      });
    }

    nextBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        // Validate current step before proceeding
        const currentStepEl = steps[currentStep];
        const inputs = currentStepEl.querySelectorAll("input[required], select[required], textarea[required]");
        let stepValid = true;
        inputs.forEach(input => {
          if (!validateField(input)) stepValid = false;
        });
        
        if (!stepValid) return;
        
        if (currentStep < steps.length - 1) {
          currentStep++;
          updateSteps();
        }
      });
    });

    prevBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (currentStep > 0) {
          currentStep--;
          updateSteps();
        }
      });
    });

    updateSteps();
  });
}

// --- Helper Utilities ---

function validateEmail(email) {
  return VALIDATORS.email.test(String(email).toLowerCase());
}

function validatePhone(phone) {
  return VALIDATORS.phone.test(String(phone).replace(/[^0-9]/g, ""));
}

function showFormSuccess(form, message) {
  form.querySelectorAll(".if-form-alert").forEach(el => el.remove());

  const alertBox = document.createElement("div");
  alertBox.className = "if-form-alert";
  alertBox.setAttribute("role", "status");
  alertBox.setAttribute("aria-live", "polite");
  alertBox.style.cssText = "background: rgba(16, 185, 129, 0.1); border: 1px solid var(--success); color: var(--success); padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 1rem; font-size: var(--text-sm);";
  alertBox.textContent = message;
  form.prepend(alertBox);
}

function showFormError(form, message) {
  form.querySelectorAll(".if-form-alert").forEach(el => el.remove());

  const alertBox = document.createElement("div");
  alertBox.className = "if-form-alert";
  alertBox.setAttribute("role", "alert");
  alertBox.setAttribute("aria-live", "assertive");
  alertBox.style.cssText = "background: rgba(239, 68, 68, 0.1); border: 1px solid var(--danger); color: var(--danger); padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 1rem; font-size: var(--text-sm);";
  alertBox.textContent = message;
  form.prepend(alertBox);
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

function showFormFallbackNotice(form, data, options = {}) {
  // Remove existing alert if present to prevent stacking
  form.querySelectorAll(".if-form-alert").forEach(el => el.remove());

  const alertBox = document.createElement("div");
  alertBox.className = "if-form-alert";
  alertBox.setAttribute("role", "alert");
  alertBox.setAttribute("aria-live", "assertive");
  alertBox.style.cssText = "background: #FFFFFF; border: 1.5px solid var(--gold-border-strong); padding: 1.25rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; box-shadow: var(--shadow-sm);";

  const cfg = window.CRAFTEGON_CONFIG || {};
  const serviceName = (data && (data.service_name || data.service || data.service_id || data.service_category)) || "Corporate Compliance";
  const contactName = (data && (data.contact_name || data.director_name || data.applicant_name || data["signatory-name"] || data.name || data.company_name)) || "";
  const phone = (data && (data.phone || data.mobile)) || "";
  const email = (data && data.email) || "";
  const company = (data && (data.company_name || data.entity_name || data.startup_name || data.org_name || data.platform_name)) || "";
  const entityType = (data && (data.entity_type || data.entityType || data.state)) || "";
  const jurisdiction = (data && data.jurisdiction) || (form && form.elements && form.elements.jurisdiction && form.elements.jurisdiction.value) || "";
  const lifecycleStage = (data && (data.lifecycle_stage || data.lifecycleStage)) || (form && form.elements && form.elements.lifecycle_stage && form.elements.lifecycle_stage.value) || "";

  const scope = (data && (data.scope || data.scope_description || data.incident_summary || data.context || data.custom_clauses || data.notes || data.message)) || "";

  let waText = `Hello CraftEgon Compliance Desk, I would like to consult on: ${serviceName}.`;
  if (contactName) waText += `\nName: ${contactName}`;
  if (company) waText += `\nEntity: ${company}`;
  if (jurisdiction) waText += `\nJurisdiction: ${jurisdiction}`;
  if (lifecycleStage) waText += `\nStage: ${lifecycleStage}`;

  if (phone) waText += `\nPhone: ${phone}`;
  if (email) waText += `\nEmail: ${email}`;
  if (scope) waText += `\nRequirement: ${scope}`;

  const prefill = encodeURIComponent(waText);
  const waUrl = `https://wa.me/918606918247?text=${prefill}`;

  let mailBody = `Hello CraftEgon Compliance Desk,\n\nI would like to consult on: ${serviceName}.\n\n`;
  if (contactName) mailBody += `Name: ${contactName}\n`;
  if (company) mailBody += `Entity: ${company}\n`;
  if (jurisdiction) mailBody += `Jurisdiction: ${jurisdiction}\n`;
  if (lifecycleStage) mailBody += `Stage: ${lifecycleStage}\n`;

  if (phone) mailBody += `Phone: ${phone}\n`;
  if (email) mailBody += `Email: ${email}\n`;
  if (scope) mailBody += `Requirement: ${scope}\n`;

  const mailUrl = `mailto:admin@craftegon.com?subject=${encodeURIComponent("Compliance Inquiry: " + serviceName)}&body=${encodeURIComponent(mailBody)}`;

  const phoneDisplay = cfg.phoneDisplay || "+91 86069 18247";
  const emailDisplay = cfg.email || "admin@craftegon.com";

  const isUnconfirmed = options.reason === "unconfirmed";
  const noticeTitle = isUnconfirmed ? "Submission Unconfirmed: Direct Engagement" : "Notice: Direct Engagement Channel";
  const noticeBody = isUnconfirmed
    ? `<strong>Submission Status:</strong> Online transmission could not be confirmed by the server (${escapeHtml(options.detail || "Connection disrupted")}). To prevent delayed compliance or duplicate submissions, please connect directly with our compliance desk:`
    : `<strong>Submission Notice:</strong> Online form transmission to a backend server is not active in this static environment. Details entered in this form are not stored or transmitted to CraftEgon Corporate Services (CCS).`;

  alertBox.innerHTML = `
    <div style="font-weight: 700; color: var(--text-dark); margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem; font-family: var(--font-cinzel, var(--font-heading, 'Manrope', sans-serif));">
      <span style="color: var(--text-dark-gold, #785B0D);">${noticeTitle}</span>
    </div>
    <div style="background: rgba(245, 158, 11, 0.1); border-left: 3px solid #F59E0B; padding: 0.6rem 0.8rem; border-radius: 4px; margin-bottom: 0.85rem; font-size: 0.8rem; color: var(--text-dark); line-height: 1.45;">
      ${noticeBody}
    </div>
    <p style="font-size: 0.85rem; color: var(--text-main, #334155); margin: 0 0 0.5rem 0; line-height: 1.5; font-family: var(--font-body, 'Manrope', sans-serif);">
      To consult with our corporate compliance desk regarding <strong>${escapeHtml(serviceName)}</strong>, please connect directly using WhatsApp or email:
    </p>
    <p style="font-size: 0.8rem; color: #475569; margin: 0 0 0.5rem 0; line-height: 1.45; font-family: var(--font-body, 'Manrope', sans-serif);">
      <strong>Review &amp; Response Expectation:</strong> Our corporate compliance desk reviews enquiries during regular business hours (Mon–Sat, 9:30 AM – 6:30 PM IST) to understand statutory scope, jurisdiction, and filing timeline.
    </p>
    <p style="font-size: 0.78rem; color: var(--text-secondary); margin: 0 0 1rem 0; line-height: 1.45; font-family: var(--font-body, 'Manrope', sans-serif);">
      <em>Privacy note:</em> Selecting an alternative channel opens your external WhatsApp application or default email composer with a pre-filled enquiry. Your details are sent only if you choose to press Send in that application.
    </p>
    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
      <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="if-btn-secondary" style="border: 1px solid rgba(37, 211, 102, 0.6); color: #15803d; background: #f0fdf4; padding: 0.55rem 1rem; min-height: 44px; font-size: 0.85rem; text-decoration: none; display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 600; border-radius: 6px;">
        WhatsApp (${phoneDisplay})
      </a>
      <a href="${escapeHtml(mailUrl)}" class="if-btn-secondary" style="border: 1px solid var(--gold-border, rgba(197, 155, 39, 0.28)); color: var(--text-dark-gold, #785B0D); background: #fefce8; padding: 0.55rem 1rem; min-height: 44px; font-size: 0.85rem; text-decoration: none; display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 600; border-radius: 6px;">
        Email Desk (${emailDisplay})
      </a>
    </div>
  `;
  if (options.canQueueRetry === true && options.retryPayload && options.retryPayload.dpdp_consent === true) {
    const actionRow = alertBox.querySelector("div:last-child");
    if (actionRow) {
      const queueBtn = document.createElement("button");
      queueBtn.type = "button";
      queueBtn.className = "if-btn-primary";
      queueBtn.style.cssText = "padding: 0.55rem 1rem; min-height: 44px; font-size: 0.85rem; border-radius: 6px;";
      queueBtn.textContent = "Queue Auto-Retry When Online";
      queueBtn.addEventListener("click", () => {
        const ok = queueConsentedEnquiryForRetry(options.endpoint, options.retryPayload);
        if (ok) {
          queueBtn.disabled = true;
          queueBtn.textContent = "Queued (24h Auto-Retry)";
        }
      });
      actionRow.appendChild(queueBtn);
    }
  }
  form.prepend(alertBox);
}

const JURISDICTION_OPTIONS = [
  "Kerala Ground Ops",
  "Pan-India Federal",
  "Kerala-NRI & FEMA Corridor"
];

const LIFECYCLE_STAGE_OPTIONS = [
  "Stage 1: Launch & Risk Shield",
  "Stage 2: Steady-State Compliance",
  "Stage 3: Scale & Capital Readiness",
  "Stage 4: Protection & Succession"
];

function getContextualIntakeDefaults() {
  const path = (typeof window !== "undefined" && window.location && window.location.pathname || "").toLowerCase();
  const params = new URLSearchParams(typeof window !== "undefined" && window.location ? window.location.search : "");
  const qJur = (params.get("jurisdiction") || "").trim().toLowerCase();
  const qStage = (params.get("lifecycle_stage") || params.get("stage") || "").trim().toLowerCase();

  let defaultJurisdiction = "Kerala Ground Ops";
  if (qJur.includes("pan") || qJur.includes("federal")) {
    defaultJurisdiction = "Pan-India Federal";
  } else if (qJur.includes("nri") || qJur.includes("fema") || qJur.includes("cross")) {
    defaultJurisdiction = "Kerala-NRI & FEMA Corridor";
  } else if (qJur.includes("kerala")) {
    defaultJurisdiction = "Kerala Ground Ops";
  } else if (path.includes("pan-india-federal")) {
    defaultJurisdiction = "Pan-India Federal";
  } else if (path.includes("cross-border") || path.includes("fema") || path.includes("malappuram-nri") || path.includes("rbi-fla")) {
    defaultJurisdiction = "Kerala-NRI & FEMA Corridor";
  } else if (path.includes("bundles") || path.includes("kozhikode")) {
    defaultJurisdiction = "Kerala Ground Ops";
  }

  let defaultStage = "Stage 1: Launch & Risk Shield";
  if (qStage.includes("stage 2") || qStage === "compliance" || qStage === "governance") {
    defaultStage = "Stage 2: Steady-State Compliance";
  } else if (qStage.includes("stage 3") || qStage === "scale" || qStage === "restructuring") {
    defaultStage = "Stage 3: Scale & Capital Readiness";
  } else if (qStage.includes("stage 4") || qStage === "protection" || qStage === "dispute") {
    defaultStage = "Stage 4: Protection & Succession";
  } else if (qStage.includes("stage 1") || qStage === "launch" || qStage === "formation") {
    defaultStage = "Stage 1: Launch & Risk Shield";
  } else if (path.includes("retainer") || path.includes("roc") || path.includes("tax") || path.includes("hr-audit") || path.includes("dpdp") || path.includes("secretarial")) {
    defaultStage = "Stage 2: Steady-State Compliance";
  } else if (path.includes("ma-advisory") || path.includes("venture")) {
    defaultStage = "Stage 3: Scale & Capital Readiness";
  } else if (path.includes("dispute") || path.includes("strike-off")) {
    defaultStage = "Stage 4: Protection & Succession";
  }

  return { defaultJurisdiction, defaultStage, params };
}

function ensureIntakeQualifiers(form) {
  if (!form || typeof document === "undefined") return;
  const { defaultJurisdiction, defaultStage } = getContextualIntakeDefaults();
  const hasJur = form.querySelector('select[name="jurisdiction"], input[name="jurisdiction"]');
  const hasStage = form.querySelector('select[name="lifecycle_stage"], input[name="lifecycle_stage"]');
  if (hasJur && hasStage) {
    if (hasJur.tagName === "SELECT" && !hasJur.dataset.userEdited) {
      hasJur.value = defaultJurisdiction;
    }
    if (hasStage.tagName === "SELECT" && !hasStage.dataset.userEdited) {
      hasStage.value = defaultStage;
    }
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "if-qualifier-row";
  wrapper.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.85rem;margin:0.5rem 0 0.75rem;";

  const createSelectBlock = (name, labelText, options, selectedValue) => {
    const col = document.createElement("div");
    const label = document.createElement("label");
    const uid = (form.id || "lead-form") + "-" + name;
    label.htmlFor = uid;
    label.textContent = labelText;
    label.style.cssText = "display:block;font-size:0.82rem;font-weight:600;margin-bottom:0.35rem;color:var(--text-dark,#17251F);";
    const select = document.createElement("select");
    select.id = uid;
    select.name = name;
    select.required = true;
    select.style.cssText = "width:100%;min-height:44px;padding:0.65rem 0.75rem;border:1px solid var(--border-color,#DCE8E5);border-radius:6px;background:#FFFFFF;font-size:max(16px,0.94rem);color:var(--text-main,#22342C);box-sizing:border-box;";
    options.forEach(optText => {
      const opt = document.createElement("option");
      opt.value = optText;
      opt.textContent = optText;
      if (optText === selectedValue) opt.selected = true;
      select.appendChild(opt);
    });
    col.append(label, select);
    return col;
  };

  if (!hasJur) {
    wrapper.appendChild(createSelectBlock("jurisdiction", "Jurisdiction Corridor *", JURISDICTION_OPTIONS, defaultJurisdiction));
  }
  if (!hasStage) {
    wrapper.appendChild(createSelectBlock("lifecycle_stage", "Lifecycle Stage *", LIFECYCLE_STAGE_OPTIONS, defaultStage));
  }

  const anchorNode = form.querySelector('.if-consent-field') || form.querySelector('button[type="submit"],input[type="submit"]');
  if (anchorNode && anchorNode.parentNode) {
    anchorNode.parentNode.insertBefore(wrapper, anchorNode);
  } else {
    form.appendChild(wrapper);
  }
}

function addFunnelContext(form) {
  if (!form.dataset.renderTime) {
    form.dataset.renderTime = String(Date.now() - 3000);
  }

  if (!form.elements.namedItem("_hp_website")) {
    const hp = document.createElement("input");
    hp.type = "text";
    hp.name = "_hp_website";
    hp.tabIndex = -1;
    hp.autocomplete = "off";
    if (typeof hp.setAttribute === "function") {
      hp.setAttribute("aria-hidden", "true");
    } else {
      hp.ariaHidden = "true";
    }
    hp.style.cssText = "display: none !important; position: absolute; left: -9999px;";
    form.appendChild(hp);
  }

  const { defaultJurisdiction, defaultStage, params } = getContextualIntakeDefaults();
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const pageType = pathParts[0];
  const pageId = pathParts[pathParts.length - 1]?.replace(/\.(html|htm)$/i, "");

  const serviceId = params.get("service_id") || (pageType === "services" ? pageId : "");
  const serviceCategory = params.get("service_category") || (pageType === "verticals" ? pageId : "");
  const sourcePath = params.get("source_path") || (
    pageType === "services" || pageType === "verticals"
      ? window.location.pathname
      : ""
  );

  addHiddenValue(form, "service_id", serviceId);
  addHiddenValue(form, "service_category", serviceCategory);
  addHiddenValue(form, "source_path", sourcePath);
  addHiddenValue(form, "estimate_service", params.get("estimate_service"));
  addHiddenValue(form, "estimate_capital_tier", params.get("estimate_capital_tier"));
  addHiddenValue(form, "estimate_addons", params.get("estimate_addons"));
  addHiddenValue(form, "bundle_id", params.get("bundle"));
  addHiddenValue(form, "bundle_tier", params.get("tier"));

  const jurField = form.querySelector('select[name="jurisdiction"]');
  if (jurField && params.get("jurisdiction")) {
    jurField.value = defaultJurisdiction;
  } else if (!form.elements.namedItem("jurisdiction")) {
    addHiddenValue(form, "jurisdiction", defaultJurisdiction);
  }

  const stageField = form.querySelector('select[name="lifecycle_stage"]');
  if (stageField && (params.get("lifecycle_stage") || params.get("stage"))) {
    stageField.value = defaultStage;
  } else if (!form.elements.namedItem("lifecycle_stage")) {
    addHiddenValue(form, "lifecycle_stage", defaultStage);
  }

  // Phase 3: Auto-prefill consultation forms from Kerala Bundle Readiness Estimator
  const reqBundle = (params.get("bundle") || "").trim();
  const reqScope = (params.get("scope") || "").trim();
  const reqEntity = (params.get("entity") || "").trim();
  const reqTier = (params.get("tier") || "").trim();

  if (reqBundle) {
    const bundleOptionValue = reqBundle.toLowerCase().replace(/-/g, "_");
    const homeSelect = form.querySelector("#home-lead-requirement");
    if (homeSelect && homeSelect.querySelector(`option[value="${bundleOptionValue}"]`)) {
      homeSelect.value = bundleOptionValue;
    }
    const contactVertical = form.querySelector("#contact-vertical");
    if (contactVertical) {
      if (contactVertical.querySelector('option[value="kerala_bundle"]')) {
        contactVertical.value = "kerala_bundle";
      } else if (reqTier && reqTier.endsWith("T3") && contactVertical.querySelector('option[value="retainer"]')) {
        contactVertical.value = "retainer";
      } else if (contactVertical.querySelector('option[value="formation"]')) {
        contactVertical.value = "formation";
      }
    }
  }

  if (reqEntity) {
    const contactEntity = form.querySelector("#contact-entity");
    if (contactEntity && contactEntity.querySelector(`option[value="${reqEntity}"]`)) {
      contactEntity.value = reqEntity;
    }
  }

  if (reqScope) {
    const msgField = form.querySelector('textarea[name="message"]');
    if (msgField && !msgField.value.trim()) {
      msgField.value = reqScope;
    }
  }
}

function addHiddenValue(form, name, value) {
  if (!value || form.elements.namedItem(name)) return;
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = name;
  input.value = value;
  form.appendChild(input);
}

// Export for global access
window.CraftegonForms = {
  validateField,
  VALIDATORS,
  generateAIPreliminaryAudit,
  initRealtimeValidation,
  showFormFallbackNotice,
  flushPendingEnquiries
};

/**
 * Resilient Form Draft Persistence (Clerky/Stripe UX Pattern)
 * Saves unsubmitted field inputs to sessionStorage to eliminate accidental data loss on reload.
 */
function initFormDraftPersistence() {
  if (typeof window === 'undefined' || !window.sessionStorage) return;

  document.querySelectorAll("form.if-lead-form").forEach(form => {
    const formId=form.id||form.getAttribute("name")||window.location.pathname;
    const key="ccs_draft_"+String(formId).replace(/[^a-zA-Z0-9_]/g,"_");
    try{sessionStorage.removeItem(key);}catch(e){}
  });
  const forms = document.querySelectorAll('form[id]:not(.if-lead-form)');
  forms.forEach(form => {
    const formId = form.id || form.getAttribute('name') || window.location.pathname;
    const storageKey = 'ccs_draft_' + String(formId).replace(/[^a-zA-Z0-9_]/g, '_');

    // 1. Restore draft if available
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const data = JSON.parse(saved);
        let restoredCount = 0;
        Object.keys(data).forEach(name => {
          const input = form.querySelector(`[name="${name}"]`);
          if (input && !input.value && input.type !== 'password' && input.type !== 'file') {
            if (input.type === 'checkbox') input.checked = Boolean(data[name]);
            else if (input.type === 'radio') {
              const radio = form.querySelector(`[name="${name}"][value="${data[name]}"]`);
              if (radio) radio.checked = true;
            } else {
              input.value = data[name];
            }
            restoredCount++;
          }
        });
        if (restoredCount > 0) {
          const notice = document.createElement('div');
          notice.className = 'ccs-draft-notice';
          notice.style.cssText = 'background: #DDF5EA; border: 1px solid #75CDA9; color: #10262E; font-size: 0.8rem; padding: 0.5rem 0.75rem; border-radius: 6px; margin-bottom: 1rem; display: flex; align-items: center; justify-content: space-between;';
          const noticeText = document.createElement('span');
          noticeText.textContent = 'Previous draft inputs restored.';
          const dismissBtn = document.createElement('button');
          dismissBtn.type = 'button';
          dismissBtn.textContent = 'Dismiss';
          dismissBtn.style.cssText = 'background: none; border: none; cursor: pointer; color: #247A62; font-weight: 700; font-size: 0.75rem;';
          dismissBtn.addEventListener('click', () => notice.remove());
          notice.append(noticeText, dismissBtn);
          form.insertBefore(notice, form.firstChild);
        }
      }
    } catch (e) {
      // Non-blocking
    }

    // 2. Auto-save on input
    form.addEventListener('input', () => {
      try {
        const formData = new FormData(form);
        const data = {};
        for (let [k, v] of formData.entries()) {
          if (!k.toLowerCase().includes('password')) {
            data[k] = v;
          }
        }
        sessionStorage.setItem(storageKey, JSON.stringify(data));
      } catch (e) {
        // Non-blocking
      }
    });

    // 3. Clear draft on successful submission
    form.addEventListener('submit', () => {
      try {
        sessionStorage.removeItem(storageKey);
      } catch (e) {
        // Non-blocking
      }
    });
  });
}
