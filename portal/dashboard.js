// ==========================================================================
// PORTAL DASHBOARD - COMPLIANCE CALENDAR ENGINE
// Dynamic deadline mapping, live countdowns, webhook alert toggles, SaaS tiers
// ==========================================================================

// Reference dates are planning aids, not confirmed extensions or registry data.
const STATUTORY_DEADLINES = [
  { form: 'AOC-4', section: 'Companies Act, 2013 · Section 137', category: 'mca', inputId: 'agm-date', offsetDays: 30, description: 'Generally due within 30 days after the AGM. Confirm the applicable form and current rules.' },
  { form: 'MGT-7 / MGT-7A', section: 'Companies Act, 2013 · Section 92', category: 'mca', inputId: 'agm-date', offsetDays: 60, description: 'Generally due within 60 days after the AGM. Confirm entity-specific applicability.' },
  { form: 'ADT-1', section: 'Companies Act, 2013 · Section 139', category: 'mca', inputId: 'agm-date', offsetDays: 15, description: 'Auditor appointment filing date depends on the relevant appointment and current rules.' },
  { form: 'MGT-14', section: 'Companies Act, 2013 · Section 117', category: 'mca', inputId: 'resolution-date', offsetDays: 30, description: 'Generally due within 30 days after the relevant resolution, where filing applies.' },
  { form: 'DIR-3 KYC', section: 'Companies Act Rules · Rule 12A', category: 'mca', fixedDate: '06-30', description: 'Triennial DIN KYC reference date (30 June following every 3rd consecutive FY) plus 30-day contact updates under amended Rule 12A.' },
  { form: 'MSME-1', section: 'Companies Act, 2013 · Section 405', category: 'mca', fixedDates: ['10-31', '04-30'], description: 'Reference half-yearly cycle only; confirm the current MCA form due date and reporting criteria.' },
  { form: 'DPT-3', section: 'Companies (Acceptance of Deposits) Rules', category: 'mca', fixedDate: '06-30', description: 'Annual reference date; confirm current rules and any MCA extension.' },
  { form: 'PAS-6', section: 'Companies Act Rules · Rule 9B', category: 'mca', fixedDates: ['05-30', '11-30'], description: 'Half-yearly reference cycle; confirm applicability and current filing window.' },
  { form: 'GSTR-1', section: 'GST · Section 37', category: 'tax', monthlyDay: 11, description: 'Illustrative monthly date only. Filing frequency and due dates vary by taxpayer and notification.' },
  { form: 'GSTR-3B', section: 'GST · Section 39', category: 'tax', monthlyDay: 20, description: 'Illustrative monthly date only. State, scheme, and filing frequency may change the due date.' },
  { form: 'GSTR-9', section: 'GST · Section 44', category: 'tax', fixedDate: '12-31', description: 'Annual reference date; verify exemptions, applicability, and extensions.' },
  { form: 'Form 3CEB', section: 'Income-tax Act · Section 92E', category: 'tax', fixedDate: '10-31', description: 'Reference date for applicable transfer-pricing cases; extensions and facts can change timing.' },
  { form: 'RBI FLA Return', section: 'FEMA · RBI FLAIR', category: 'fema', fixedDate: '07-15', description: 'Annual reference date; check RBI FLAIR for current-year deadlines or extensions.' },
  { form: 'FC-GPR', section: 'FEMA · FDI reporting', category: 'fema', inputId: 'allotment-date', offsetDays: 30, description: 'Reference period after equity allotment; verify current RBI reporting rules.' },
  { form: 'FC-TRS', section: 'FEMA · FDI reporting', category: 'fema', inputId: 'share-transfer-date', offsetDays: 60, description: 'Reference period after share transfer; verify current RBI reporting rules.' }
];

function nextAnnualDeadline(mmdd, now = new Date()) {
  const [month, day] = mmdd.split('-').map(Number);
  let deadline = new Date(now.getFullYear(), month - 1, day, 23, 59, 59);
  if (deadline < now) deadline = new Date(now.getFullYear() + 1, month - 1, day, 23, 59, 59);
  return deadline;
}

function computeNextDeadline(item, now = new Date()) {
  if (item.inputId) {
    const value = document.getElementById(item.inputId)?.value;
    if (!value) return null;
    const eventDate = new Date(`${value}T00:00:00`);
    if (Number.isNaN(eventDate.getTime())) return null;
    eventDate.setDate(eventDate.getDate() + item.offsetDays);
    eventDate.setHours(23, 59, 59, 999);
    return eventDate;
  }
  if (item.fixedDates) {
    return item.fixedDates.map(date => nextAnnualDeadline(date, now)).sort((a, b) => a - b)[0];
  }
  if (item.fixedDate) return nextAnnualDeadline(item.fixedDate, now);
  if (item.monthlyDay) {
    let deadline = new Date(now.getFullYear(), now.getMonth(), item.monthlyDay, 23, 59, 59);
    if (deadline < now) deadline = new Date(now.getFullYear(), now.getMonth() + 1, item.monthlyDay, 23, 59, 59);
    return deadline;
  }
  return null;
}

function generateAllDeadlines(now = new Date()) {
  return STATUTORY_DEADLINES.map(item => {
    const deadline = computeNextDeadline(item, now);
    return { ...item, deadline, daysRemaining: deadline ? Math.ceil((deadline - now) / 86400000) : null };
  }).sort((a, b) => (a.daysRemaining ?? Infinity) - (b.daysRemaining ?? Infinity));
}

function renderDeadlineCards() {
  const container = document.getElementById('milestones-container');
  if (!container) return;
  container.replaceChildren();

  generateAllDeadlines().forEach(item => {
    const card = document.createElement('article');
    card.className = 'milestone-card';
    card.dataset.category = item.category;
    const heading = document.createElement('h4');
    heading.className = 'milestone-title';
    heading.textContent = item.form;
    const section = document.createElement('div');
    section.className = 'milestone-section';
    section.textContent = item.section;
    const description = document.createElement('p');
    description.className = 'milestone-desc';
    description.textContent = item.description;
    const countdown = document.createElement('div');
    countdown.className = 'countdown-box';
    countdown.dataset.deadline = item.deadline ? item.deadline.toISOString() : '';
    if (!item.deadline) {
      countdown.textContent = `Enter ${item.inputId === 'agm-date' ? 'AGM date' : item.inputId === 'allotment-date' ? 'allotment date' : 'share-transfer date'} above to estimate this relative deadline.`;
    } else {
      countdown.innerHTML = '<span class="countdown-result"></span>';
    }
    card.append(heading, section, description, countdown);
    container.appendChild(card);
  });
  container.hidden = false;
  container.style.display = 'grid';
  updateDeadlineCountdowns();
}

function updateDeadlineCountdowns() {
  const now = Date.now();
  document.querySelectorAll('.countdown-box[data-deadline]').forEach(countdown => {
    const target = Date.parse(countdown.dataset.deadline);
    const output = countdown.querySelector('.countdown-result');
    if (!output || !Number.isFinite(target)) return;
    const remaining = target - now;
    if (remaining <= 0) {
      output.textContent = 'Estimated date passed · check current filing status';
      return;
    }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    output.textContent = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  });
}

function startLiveCountdowns() {
  renderDeadlineCards();
  ['agm-date', 'resolution-date', 'allotment-date', 'share-transfer-date'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', renderDeadlineCards);
  });
  window.setInterval(updateDeadlineCountdowns, 1000);
}

// 5. Webhook Alert Preferences (Persisted in localStorage + API sync)
const ALERT_TYPES = [
  { key: 'whatsapp', label: 'WhatsApp Compliance Bot', desc: 'Direct notification with draft resolution PDFs', icon: '💬' },
  { key: 'email', label: 'Executive Email Summaries', desc: 'Bi-weekly digest and critical statutory warnings', icon: '📧' },
  { key: 'sms', label: 'Urgent SMS Penalty Triggers', desc: 'High-priority alert 24hrs before MCA late fee accrual', icon: '📱' },
  { key: 'slack', label: 'Slack/Teams Channel', desc: 'Team compliance channel notifications', icon: '💼' },
  { key: 'webhook', label: 'Custom Webhook', desc: 'POST to your endpoint with deadline payload', icon: '🔗' }
];

function loadAlertPreferences() {
  try {
    const stored = localStorage.getItem('craftegon_alert_prefs');
    return stored ? JSON.parse(stored) : {
      whatsapp: true, email: true, sms: true, slack: false, webhook: false
    };
  } catch { return { whatsapp: true, email: true, sms: true, slack: false, webhook: false }; }
}

function saveAlertPreferences(prefs) {
  localStorage.setItem('craftegon_alert_prefs', JSON.stringify(prefs));
  // In Phase 2, sync to backend: fetch('/api/v1/portal/alerts', {method: 'POST', body: JSON.stringify(prefs)})
}

function renderAlertToggles() {
  const prefs = loadAlertPreferences();
  const container = document.getElementById('alerts-grid-dynamic');
  if (!container) return;

  container.innerHTML = ALERT_TYPES.map(alert => `
    <div class="alert-item-dynamic">
      <div class="alert-info">
        <h5>${alert.icon} ${alert.label}</h5>
        <p>${alert.desc}</p>
      </div>
      <label class="switch" aria-label="Toggle ${alert.label}">
        <input type="checkbox" id="toggle-${alert.key}" ${prefs[alert.key] ? 'checked' : ''}
               data-action="update-alert-pref" data-alert-key="${alert.key}">
        <span class="slider"></span>
      </label>
    </div>
  `).join('');
}

function updateAlertPreference(key, value) {
  const prefs = loadAlertPreferences();
  prefs[key] = value;
  saveAlertPreferences(prefs);
  showToast(`${ALERT_TYPES.find(a => a.key === key).label} ${value ? 'enabled' : 'disabled'}. Webhook integration in Phase 2.`);
}

// 6. SaaS Tier Status & Upgrade Flow
function getCurrentTier() {
  return localStorage.getItem('craftegon_client_tier') || 'Starter Tier';
}

function renderTierStatus() {
  const tier = getCurrentTier();
  const tierData = {
    'Starter Tier': { price: 1499, color: '#3B82F6', features: ['Calendar OS', 'Alerts', '10 AI Credits', 'DIR-3 KYC Tracker'] },
    'Growth Tier': { price: 4999, color: '#10B981', features: ['All Starter', 'AOC-4/MGT-7 Staging', 'Unlimited AI', '2 DIR-3 KYC Included'] },
    'Enterprise Tier': { price: 14999, color: '#6B21A8', features: ['All Growth', 'Dedicated CS', 'FLA/FEMA', 'MR-3 Audit'] }
  };
  const data = tierData[tier] || tierData['Starter Tier'];

  const container = document.getElementById('tier-status-container');
  if (!container) return;

  container.innerHTML = `
    <div style="background: linear-gradient(135deg, ${data.color}15, ${data.color}05); border: 1px solid ${data.color}33; border-radius: 12px; padding: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <span style="font-family: var(--font-mono); font-size: 0.7rem; color: ${data.color}; background: ${data.color}15; padding: 2px 8px; border-radius: 4px;">ACTIVE TIER</span>
          <h4 style="font-family: var(--font-heading); font-size: 1.25rem; color: var(--charcoal); margin: 0.5rem 0;">${tier}</h4>
        </div>
        <span style="font-family: var(--font-mono); font-size: 1.5rem; font-weight: 700; color: ${data.color};">₹${data.price.toLocaleString('en-IN')}/mo</span>
      </div>
      <ul style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.5rem; margin: 0; padding: 0; list-style: none;">
        ${data.features.map(f => `<li style="font-size: 0.8rem; color: var(--text-main); display: flex; align-items: center; gap: 0.35rem;"><span style="color: ${data.color};">✓</span>${f}</li>`).join('')}
      </ul>
      <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <a href="/portal/subscription.html" class="if-btn-secondary" style="font-size: 0.8rem;">View All Tiers</a>
        <a href="/conversion/retainer-desk.html" class="if-btn-primary" style="font-size: 0.8rem;">Upgrade / Modify</a>
      </div>
    </div>
  `;
}

// 7. Initialize Dashboard Enhancements
function initDashboardEnhancements() {
  renderAlertToggles();
  renderTierStatus();
  startLiveCountdowns();

  // Attach alert toggle handlers
  ALERT_TYPES.forEach(alert => {
    const toggle = document.getElementById(`toggle-${alert.key}`);
    if (toggle) {
      toggle.addEventListener('change', (e) => updateAlertPreference(alert.key, e.target.checked));
    }
  });
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initDashboardEnhancements();
  checkAuthStatus();
});

let currentUser = null;

// 0. Check Authenticated Session on Page Load
async function checkAuthStatus() {
  // In static showcase mode (Option A), suppress unnecessary network calls to offline backend
  if (window.CRAFTEGON_CONFIG && window.CRAFTEGON_CONFIG.isStatic) {
    currentUser = null;
    renderAuthStatus(false);
    renderCasesUnauthorized();
    return;
  }
  try {
    const res = await fetch('/api/v1/auth/me', { credentials: 'same-origin' });
    if (res.ok) {
      const data = await res.json();
      currentUser = data.user;
      renderAuthStatus(true);
      loadServerCases();
    } else {
      currentUser = null;
      renderAuthStatus(false);
      renderCasesUnauthorized();
    }
  } catch (err) {
    currentUser = null;
    renderAuthStatus(false);
    renderCasesUnauthorized();
  }
}

function renderAuthStatus(isLoggedIn) {
  const nameEl = document.getElementById('auth-display-name');
  const subEl = document.getElementById('auth-display-sub');
  const iconEl = document.getElementById('auth-avatar-icon');
  const btnLogin = document.getElementById('btn-open-login');
  const btnLogout = document.getElementById('btn-logout');

  if (isLoggedIn && currentUser) {
    iconEl.innerText = '🏢';
    nameEl.innerText = currentUser.legal_entity_name || currentUser.email;
    subEl.innerText = `Authenticated (${currentUser.email}) • Role: ${currentUser.role}`;
    btnLogin.style.display = 'none';
    btnLogout.style.display = 'inline-flex';
  } else {
    iconEl.innerText = '🔒';
    nameEl.innerText = 'Anonymous Demo Mode';
    subEl.innerText = 'Sign in with your corporate account to load server-backed cases and compliance records.';
    btnLogin.style.display = 'inline-flex';
    btnLogout.style.display = 'none';
  }
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

// Load Cases with Loading, Empty, Unauthorized, and Error States
async function loadServerCases() {
  const container = document.getElementById('portal-cases-container');
  if (!currentUser) {
    renderCasesUnauthorized();
    return;
  }

  container.innerHTML = `
    <div class="portal-state-container">
      <div class="portal-spinner"></div>
      <h4 class="portal-state-title">Querying PostgreSQL Cases Engine</h4>
      <p class="portal-state-desc">Retrieving active filings with engine-level Row-Level Security tenant isolation...</p>
    </div>
  `;

  try {
    const res = await fetch('/api/v1/portal/cases', { credentials: 'same-origin' });
    if (res.status === 401) {
      renderCasesUnauthorized();
      return;
    }
    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const cases = data.cases || [];

    if (cases.length === 0) {
      container.innerHTML = `
        <div class="portal-state-container">
          <div style="font-size: clamp(1.4rem, 2vw, 1.75rem); color: var(--brand-gold);">📁</div>
          <h4 class="portal-state-title">No Active Filings Staged</h4>
          <p class="portal-state-desc">Your company account currently has zero active corporate filings. Stage an upcoming filing or request a secretarial retainer.</p>
          <a href="/portal/subscription.html" class="if-btn-primary" style="display: inline-flex;">Stage Retainer Filing &rarr;</a>
        </div>
      `;
      return;
    }

    let html = '<div class="portal-cases-grid">';
    cases.forEach(c => {
      let badgeClass = 'case-badge-active';
      if (c.status === 'AWAITING_CUSTOMER_ACTION') badgeClass = 'case-badge-action';
      if (c.status === 'COMPLETED' || c.status === 'CLOSED') badgeClass = 'case-badge-completed';

      const safeTitle = escapeHtml(c.title);
      const safeRef = escapeHtml(c.case_reference);
      const safeService = escapeHtml(c.service_id);
      const safeVertical = escapeHtml(c.vertical_id);
      const safePriority = escapeHtml(c.priority || 'STANDARD');
      const safeDeadline = escapeHtml(c.statutory_deadline || 'Scheduled Cycle');
      const safeStatus = escapeHtml((c.status || '').replace(/_/g, ' '));
      const safeId = encodeURIComponent(c.id || '');

      html += `
        <div class="portal-case-card">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
            <span class="${badgeClass}">${safeStatus}</span>
            <span style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted);">${safeRef}</span>
          </div>
          <h4 style="font-family: var(--font-serif); font-size: 1.15rem; color: var(--text-dark); margin: 0 0 0.5rem 0;">${safeTitle}</h4>
          <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
            Service: <strong>${safeService}</strong> &bull; Vertical: <strong>${safeVertical}</strong> &bull; Priority: <strong>${safePriority}</strong>
          </div>
          <div style="margin-top: auto; padding-top: 0.85rem; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span style="font-size: 0.78rem; color: var(--text-muted);">
              Deadline: ${safeDeadline}
            </span>
            <button type="button" class="if-btn-secondary" data-action="open-docs" data-doc-id="${safeId}" data-doc-ref="${safeRef}" data-doc-title="${safeTitle}" style="padding: 0.3rem 0.65rem; font-size: 0.78rem;">
              📎 Documents
            </button>
          </div>
        </div>
      `;
    });
    html += '</div>';
    container.innerHTML = html;

  } catch (err) {
    container.innerHTML = `
      <div class="portal-state-container">
        <div style="font-size: clamp(1.4rem, 2vw, 1.75rem); color: #EF4444;">⚠️</div>
        <h4 class="portal-state-title">Unable to Connect to Cases Engine</h4>
        <p class="portal-state-desc">${escapeHtml(err.message || 'The server could not be reached. Check your network or local server status.')}</p>
        <button type="button" class="if-btn-primary" data-action="retry-server-cases" style="display: inline-flex;">Retry Connection</button>
      </div>
    `;
  }
}

function renderCasesUnauthorized() {
  const container = document.getElementById('portal-cases-container');
  if (!container) return;
  container.innerHTML = `
    <div class="portal-state-container">
      <div style="font-size: clamp(1.4rem, 2vw, 1.75rem); color: var(--brand-gold);">🔒</div>
      <h4 class="portal-state-title">Client Onboarding Required</h4>
      <p class="portal-state-desc">You are viewing the public regulatory countdown demonstration. Client portal access is available only to formally onboarded clients through an activated account.</p>
      <button type="button" class="if-btn-primary" data-action="open-auth-onboarding" style="display: inline-flex;">Client Onboarding Enquiry</button>
    </div>
  `;
}

// Modal & Access Notice Handlers (Accessible)
let authModalTrigger = null;

function getAuthModalFocusableElements(modal) {
  if (!modal) return [];
  return Array.from(modal.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.getAttribute('aria-hidden') !== 'true' && el.type !== 'hidden');
}


// ========================================================================
// NEW CASE SERVICE REQUEST MODAL HANDLERS
// ========================================================================
let newCaseModalTrigger = null;

function openNewCaseModal() {
  const activeUser = window.currentUser || currentUser;
  if (!activeUser) {
    openAuthModal();
    return;
  }
  newCaseModalTrigger = document.activeElement;
  const modal = document.getElementById('portal-new-case-modal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  const fb = document.getElementById('new-case-feedback');
  if (fb) fb.style.display = 'none';

  const warn = document.getElementById('referral-warning-box');
  if (warn) warn.style.display = 'none';

  const btn = document.getElementById('btn-submit-case');
  if (btn) btn.disabled = false;

  const firstInput = document.getElementById('new-case-service');
  if (firstInput) firstInput.focus();
}

function closeNewCaseModal() {
  const modal = document.getElementById('portal-new-case-modal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
  if (newCaseModalTrigger && typeof newCaseModalTrigger.focus === 'function') {
    newCaseModalTrigger.focus();
  }
  newCaseModalTrigger = null;
}

function handleServiceSelectionChange(serviceId) {
  const warn = document.getElementById('referral-warning-box');
  const btn = document.getElementById('btn-submit-case');
  const titleInput = document.getElementById('new-case-title');
  const isReferral = serviceId && (serviceId.includes('nclt') || serviceId.includes('director') || serviceId.includes('oppression'));

  if (isReferral) {
    if (warn) warn.style.display = 'block';
    if (btn) btn.disabled = true;
  } else {
    if (warn) warn.style.display = 'none';
    if (btn) btn.disabled = false;
    if (titleInput && !titleInput.value.trim() && serviceId) {
      const sel = document.getElementById('new-case-service');
      const text = sel.options[sel.selectedIndex]?.text || '';
      const cleanedText = text.replace(/^[A-Z0-9\-]+:\s*/, '');
      if (cleanedText) titleInput.value = cleanedText;
    }
  }
}

async function handleNewCaseSubmit(e) {
  e.preventDefault();
  const serviceId = document.getElementById('new-case-service').value.trim();
  const title = document.getElementById('new-case-title').value.trim();
  const priority = document.getElementById('new-case-priority').value;
  const deadline = document.getElementById('new-case-deadline').value;
  const notes = document.getElementById('new-case-notes').value.trim();
  const btn = document.getElementById('btn-submit-case');
  const fb = document.getElementById('new-case-feedback');

  if (!serviceId) {
    if (fb) {
      fb.style.display = 'block';
      fb.style.background = 'rgba(239, 68, 68, 0.12)';
      fb.style.color = '#991B1B';
      fb.style.border = '1px solid rgba(239, 68, 68, 0.3)';
      fb.textContent = 'Please select a canonical compliance service.';
    }
    return;
  }

  if (!title) {
    if (fb) {
      fb.style.display = 'block';
      fb.style.background = 'rgba(239, 68, 68, 0.12)';
      fb.style.color = '#991B1B';
      fb.style.border = '1px solid rgba(239, 68, 68, 0.3)';
      fb.textContent = 'Please enter a case title or description.';
    }
    return;
  }

  btn.disabled = true;
  btn.innerText = 'Submitting Request...';

  try {
    const payload = {
      service_id: serviceId,
      title: title,
      priority: priority || 'STANDARD'
    };
    if (deadline) payload.statutory_deadline = deadline;
    if (notes) payload.notes = notes;

    const res = await fetch('/api/v1/portal/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'same-origin'
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.error || 'Failed to submit service request');
    }

    closeNewCaseModal();
    document.getElementById('new-case-form').reset();
    showToast(`Case ${data.case.case_reference} created successfully! Staged for compliance review.`);
    await loadServerCases();
  } catch (err) {
    if (fb) {
      fb.style.display = 'block';
      fb.style.background = 'rgba(239, 68, 68, 0.12)';
      fb.style.color = '#991B1B';
      fb.style.border = '1px solid rgba(239, 68, 68, 0.3)';
      fb.textContent = err.message;
    }
  } finally {
    btn.disabled = false;
    btn.innerText = 'Submit Service Request';
  }
}

// Modal Escape Key Listener for New Case Modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const newCaseModal = document.getElementById('portal-new-case-modal');
    if (newCaseModal && newCaseModal.classList.contains('open')) {
      e.preventDefault();
      closeNewCaseModal();
    }
  }
});

function openAuthModal() {
  authModalTrigger = document.activeElement;
  const modal = document.getElementById('portal-auth-modal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Accessibility: isolate background content
  const mainEl = document.querySelector('main');
  const navEl = document.querySelector('.portal-nav') || document.querySelector('header');
  if (mainEl) mainEl.setAttribute('aria-hidden', 'true');
  if (navEl) navEl.setAttribute('aria-hidden', 'true');

  // Move focus into modal: focus the close button or first interactive element
  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.focus();
  } else {
    const primaryBtn = modal.querySelector('.if-btn-primary');
    if (primaryBtn) primaryBtn.focus();
  }
}

function closeAuthModal() {
  const modal = document.getElementById('portal-auth-modal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';

  // Restore background content
  const mainEl = document.querySelector('main');
  const navEl = document.querySelector('.portal-nav') || document.querySelector('header');
  if (mainEl) mainEl.removeAttribute('aria-hidden');
  if (navEl) navEl.removeAttribute('aria-hidden');

  // Return focus to exact triggering element
  if (authModalTrigger && typeof authModalTrigger.focus === 'function') {
    authModalTrigger.focus();
  } else {
    const fallback = document.getElementById('btn-open-login');
    if (fallback) fallback.focus();
  }
  authModalTrigger = null;
}

// Accessible keyboard handling (Escape closes modal & Focus Trap)
document.addEventListener('keydown', (e) => {
  const authModal = document.getElementById('portal-auth-modal');
  if (!authModal || !authModal.classList.contains('open')) return;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeAuthModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusables = getAuthModalFocusableElements(authModal);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first || !authModal.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last || !authModal.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  }
});

// Backdrop click dismiss for portal auth modal
const authBackdropEl = document.getElementById('portal-auth-modal');
if (authBackdropEl) {
  authBackdropEl.addEventListener('click', (e) => {
    if (e.target === authBackdropEl) {
      closeAuthModal();
    }
  });
}

function switchAuthTab(tab) {
  document.getElementById('auth-error-box').style.display = 'none';
  ['login', 'register', 'recovery'].forEach(t => {
    document.getElementById(`tab-btn-${t}`).classList.remove('active');
    document.getElementById(`form-${t}`).style.display = 'none';
  });

  document.getElementById(`tab-btn-${tab}`).classList.add('active');
  document.getElementById(`form-${tab}`).style.display = 'block';

  const titleEl = document.getElementById('auth-modal-title');
  const subEl = document.getElementById('auth-modal-sub');

  if (tab === 'login') {
    titleEl.innerText = 'Client Portal Sign In';
    subEl.innerText = 'Access your company\'s live compliance cases and filings.';
  } else if (tab === 'register') {
    titleEl.innerText = 'Create Corporate Account';
    subEl.innerText = 'Register your legal entity for compliance tracking.';
  } else {
    titleEl.innerText = 'Account Recovery';
    subEl.innerText = 'Reset your password securely via email verification token.';
  }
}

function showAuthError(msg) {
  const box = document.getElementById('auth-error-box');
  box.innerText = msg;
  box.style.display = 'block';
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-submit-btn');

  btn.disabled = true;
  btn.innerText = 'Authenticating...';

  try {
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'same-origin'
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Login failed');
    }

    currentUser = data.user;
    closeAuthModal();
    renderAuthStatus(true);
    loadServerCases();
    showToast('Signed in successfully as ' + (currentUser.legal_entity_name || currentUser.email));
  } catch (err) {
    showAuthError(err.message);
  } finally {
    btn.disabled = false;
    btn.innerText = 'Sign In';
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  const entity = document.getElementById('reg-entity').value.trim();
  const cin = document.getElementById('reg-cin').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const btn = document.getElementById('reg-submit-btn');

  btn.disabled = true;
  btn.innerText = 'Creating Account...';

  try {
    const res = await fetch('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        legal_entity_name: entity,
        cin_llpin: cin || null,
        primary_email: email,
        password
      }),
      credentials: 'same-origin'
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    showToast('Account created successfully! Please sign in with your credentials.');
    switchAuthTab('login');
    document.getElementById('login-email').value = email;
  } catch (err) {
    showAuthError(err.message);
  } finally {
    btn.disabled = false;
    btn.innerText = 'Create Corporate Account';
  }
}

async function handleRecoverySubmit(e) {
  e.preventDefault();
  const email = document.getElementById('recovery-email').value.trim();
  const tokenGroup = document.getElementById('recovery-token-group');
  const tokenInput = document.getElementById('recovery-token');
  const newPassInput = document.getElementById('recovery-new-password');
  const btn = document.getElementById('recovery-submit-btn');

  if (tokenGroup.style.display === 'none') {
    // Step 1: Request Reset
    btn.disabled = true;
    btn.innerText = 'Dispatching Token...';

    try {
      const res = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        credentials: 'same-origin'
      });

      const data = await res.json();
      tokenGroup.style.display = 'block';
      btn.innerText = 'Set New Password';
      if (data._test_reset_token) {
        tokenInput.value = data._test_reset_token;
      }
      showToast(data.message);
    } catch (err) {
      showAuthError(err.message);
    } finally {
      btn.disabled = false;
    }
  } else {
    // Step 2: Submit Reset
    const token = tokenInput.value.trim();
    const newPassword = newPassInput.value;

    btn.disabled = true;
    btn.innerText = 'Updating Password...';

    try {
      const res = await fetch('/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword }),
        credentials: 'same-origin'
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Password reset failed');
      }

      showToast('Password updated! Please log in.');
      tokenGroup.style.display = 'none';
      switchAuthTab('login');
      document.getElementById('login-email').value = email;
    } catch (err) {
      showAuthError(err.message);
    } finally {
      btn.disabled = false;
      btn.innerText = 'Send Reset Instructions';
    }
  }
}

async function handlePortalLogout() {
  try {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'same-origin' });
  } catch (e) {}
  currentUser = null;
  renderAuthStatus(false);
  renderCasesUnauthorized();
  showToast('Signed out successfully.');
}

// --- Case Documents Modal & Upload Handlers ---
let activeCaseId = null;
let activeCaseRef = null;

async function openDocsModal(caseId, caseRef, caseTitle) {
  activeCaseId = caseId;
  activeCaseRef = caseRef;
  document.getElementById('docs-modal-title').textContent = `Documents: ${caseRef}`;
  document.getElementById('docs-modal-sub').textContent = caseTitle;
  document.getElementById('upload-target-case-id').value = caseId;
  document.getElementById('upload-target-case-ref').value = caseRef;
  document.getElementById('docs-feedback-box').style.display = 'none';
  document.getElementById('doc-file-input').value = '';
  document.getElementById('portal-docs-modal').classList.add('open');
  await loadCaseDocuments(caseRef);
}

function closeDocsModal() {
  document.getElementById('portal-docs-modal').classList.remove('open');
}

async function loadCaseDocuments(caseRef) {
  const listEl = document.getElementById('docs-list-container');
  listEl.innerHTML = '<div style="text-align: center; padding: 1.5rem; color: var(--text-muted); font-size: 0.85rem;">Retrieving vault documents...</div>';

  try {
    const res = await fetch(`/api/v1/portal/cases/${caseRef}/documents`, { credentials: 'same-origin' });
    if (!res.ok) throw new Error('Unable to fetch documents');
    const data = await res.json();
    const docs = data.documents || [];

    if (docs.length === 0) {
      listEl.innerHTML = '<div style="text-align: center; padding: 1.5rem; color: var(--text-muted); font-size: 0.85rem; background: #F8FAFC; border: 1px dashed var(--border-color); border-radius: var(--radius-sm);">Zero documents attached to this case. Upload agreements or KYC proofs below.</div>';
      return;
    }

    let html = '';
    docs.forEach(d => {
      const isClean = d.quarantine_status === 'CLEAN';
      const badgeClass = isClean ? 'doc-badge-clean' : (d.quarantine_status === 'INFECTED' ? 'doc-badge-infected' : 'doc-badge-quarantine');
      const sizeKb = Math.round((d.file_size_bytes || 0) / 1024);
      const safeFilename = escapeHtml(d.original_filename);
      const safeStatus = escapeHtml(d.quarantine_status);
      const safeDocId = encodeURIComponent(d.id || '');

      html += `
        <div class="doc-item-row">
          <div class="doc-info-col">
            <span style="font-size: 1.25rem;">📄</span>
            <div style="min-width: 0;">
              <div class="doc-filename-text" title="${safeFilename}">${safeFilename}</div>
              <div class="doc-meta-sub">${sizeKb} KB &bull; <span class="${badgeClass}">${safeStatus}</span></div>
            </div>
          </div>
          <div>
            ${isClean ? `<button type="button" class="if-btn-secondary" data-action="download-doc" data-download-id="${safeDocId}" style="padding: 0.3rem 0.65rem; font-size: 0.75rem;">⬇ Download</button>` : `<span style="font-size: 0.72rem; color: var(--text-muted);">In Quarantine</span>`}
          </div>
        </div>
      `;
    });
    listEl.innerHTML = html;
  } catch (err) {
    listEl.textContent = '';
    const errDiv = document.createElement('div');
    errDiv.style.cssText = 'text-align: center; padding: 1rem; color: #DC2626; font-size: 0.85rem;';
    errDiv.textContent = err.message || 'Error loading documents';
    listEl.appendChild(errDiv);
  }
}

async function downloadDocument(docId) {
  try {
    const res = await fetch(`/api/v1/documents/${docId}/download-url`, { credentials: 'same-origin' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Download authorization denied');
    window.location.href = data.download_url;
  } catch (err) {
    alert(err.message || 'Download failed');
  }
}

async function handleDocUploadSubmit(e) {
  e.preventDefault();
  const fileInput = document.getElementById('doc-file-input');
  const btn = document.getElementById('doc-upload-btn');
  const feedback = document.getElementById('docs-feedback-box');
  const caseId = document.getElementById('upload-target-case-id').value;
  const caseRef = document.getElementById('upload-target-case-ref').value;

  if (!fileInput.files || fileInput.files.length === 0) return;
  const file = fileInput.files[0];

  btn.disabled = true;
  btn.innerText = 'Scanning & Staging...';
  feedback.style.display = 'none';

  try {
    const formData = new FormData();
    formData.append('case_id', caseId);
    formData.append('file', file);

    const res = await fetch('/api/v1/documents/upload', {
      method: 'POST',
      body: formData,
      credentials: 'same-origin'
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || (data.errors ? data.errors.join(', ') : 'Upload rejected'));
    }

    feedback.style.display = 'block';
    feedback.style.background = 'rgba(16, 185, 129, 0.12)';
    feedback.style.color = '#065F46';
    feedback.style.border = '1px solid rgba(16, 185, 129, 0.3)';
    feedback.innerText = `✅ Document '${data.filename}' verified clean and staged in private vault.`;

    fileInput.value = '';
    await loadCaseDocuments(caseRef);
  } catch (err) {
    feedback.style.display = 'block';
    feedback.style.background = 'rgba(239, 68, 68, 0.12)';
    feedback.style.color = '#991B1B';
    feedback.style.border = '1px solid rgba(239, 68, 68, 0.3)';
    feedback.innerText = `❌ ${err.message}`;
  } finally {
    btn.disabled = false;
    btn.innerText = 'Upload & Scan Document';
  }
}

// 1. Live Countdown Engine (Every Second)
let countdownInterval;
function startCountdowns() {
  const now = new Date().getTime();
  const aocTarget = now + (14 * 86400000) + (8 * 3600000) + (42 * 60000);
  const mgtTarget = now + (44 * 86400000) + (14 * 3600000) + (15 * 60000);
  const msmeTarget = now + (15 * 86400000) + (11 * 3600000) + (2 * 60000);

  function update() {
    const current = new Date().getTime();

    function setUnits(target, dId, hId, mId, sId) {
      const diff = Math.max(0, target - current);
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      const elD = document.getElementById(dId);
      if (elD) elD.innerText = String(d).padStart(2, '0');
      const elH = document.getElementById(hId);
      if (elH) elH.innerText = String(h).padStart(2, '0');
      const elM = document.getElementById(mId);
      if (elM) elM.innerText = String(m).padStart(2, '0');
      const elS = document.getElementById(sId);
      if (elS) elS.innerText = String(s).padStart(2, '0');
    }

    setUnits(aocTarget, 'aoc4-d', 'aoc4-h', 'aoc4-m', 'aoc4-s');
    setUnits(mgtTarget, 'mgt7-d', 'mgt7-h', 'mgt7-m', 'mgt7-s');
    setUnits(msmeTarget, 'msme-d', 'msme-h', 'msme-m', 'msme-s');
    setUnits(msmeTarget, 'tceb-d', 'tceb-h', 'tceb-m', 'tceb-s');
  }

  update();
  countdownInterval = setInterval(update, 1000);
}
startCountdowns();
checkAuthStatus();

// 2. CIN / LLPIN Dynamic Lookup Simulation
function handleCinLookup(e) {
  e.preventDefault();
  const cin = document.getElementById('cin-input').value.trim().toUpperCase();
  const btn = document.getElementById('sync-btn');
  const btnText = document.getElementById('sync-btn-text');

  btnText.innerText = 'Calibrating statutory rules...';
  btn.style.opacity = '0.7';

  setTimeout(() => {
    btnText.innerText = 'Calibrate Deadlines';
    btn.style.opacity = '1';

    const card = document.getElementById('entity-meta-card');
    card.classList.add('visible');

    if (cin.includes('LLP') || cin.startsWith('AAB')) {
      loadSampleEntity(cin, 'Malabar Ventures LLP', 'Limited Liability Partnership (LLP)', 'Ernakulam, Kerala', '₹5,00,000');
    } else if (cin.includes('PLC') || cin.startsWith('L01')) {
      loadSampleEntity(cin, 'Bharat Agri-Tech Public Limited', 'Public Limited Company', 'Thiruvananthapuram, Kerala', '₹1,00,00,000');
    } else {
      loadSampleEntity(cin, 'CraftEgon Technologies Private Limited', 'Private Limited Company', 'Alappuzha, Kerala', '₹10,00,000');
    }

    showToast('Statutory calendar calibrated using sample reference profile. (No official registry lookup performed)');
  }, 650);
}

function loadSampleEntity(cin, name, type, location, capital) {
  document.getElementById('cin-input').value = cin;
  document.getElementById('disp-entity-name').innerText = name;
  document.getElementById('disp-entity-cin').innerText = 'CIN/LLPIN: ' + cin + ' • RoC Kerala / Ernakulam (Sample Profile)';
  document.getElementById('disp-entity-type').innerText = type;
  document.getElementById('disp-entity-capital').innerText = capital + ' INR';
  document.getElementById('disp-entity-location').innerText = location + ', India';

  const shortcutLink = document.getElementById('ai-draft-shortcut');
  if (shortcutLink) {
    shortcutLink.href = `/conversion/ai-document-generator.html?doc_type=board_resolution&company=${encodeURIComponent(name)}&cin=${encodeURIComponent(cin)}`;
  }

  const card = document.getElementById('entity-meta-card');
  card.classList.add('visible');
}

// 3. Category Filter Tabs
function filterMilestones(cat, btn) {
  document.querySelectorAll('.calendar-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const cards = document.querySelectorAll('.milestone-card');
  cards.forEach(card => {
    if (cat === 'all' || card.getAttribute('data-category') === cat) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

// 4. Alert Toggles Toast
function handleAlertToggle(name) {
  showToast(`${name} preference updated locally. Automated notification gateway scheduled for Phase 2.`);
}

function showToast(msg) {
  const toast = document.getElementById('portal-toast');
  const text = document.getElementById('toast-message');
  text.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
