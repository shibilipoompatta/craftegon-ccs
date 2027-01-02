// ==========================================================================
// SUBSCRIPTION PAGE - RETAINER SCOPE & DIRECT ENQUIRY CONTROLLER
// ==========================================================================

const TIER_PRICING = {
  'Starter Tier': {
    name: 'Starter Tier',
    annual: { base: 0, label: 'Scoped Quote', cycleText: 'Annual (12 Months)' },
    monthly: { base: 0, label: 'Scoped Quote (Monthly Scope)', cycleText: 'Monthly' }
  },
  'Growth Tier': {
    name: 'Growth Tier',
    annual: { base: 0, label: 'Scoped on Written Assessment', cycleText: 'Annual Retainer Scope' },
    monthly: { base: 0, label: 'Scoped Quote (Monthly Scope)', cycleText: 'Monthly' }
  },
  'Enterprise Tier': {
    name: 'Enterprise Tier',
    annual: { base: 0, label: 'Scoped Quote', cycleText: 'Annual (12 Months)' },
    monthly: { base: 0, label: 'Scoped Quote (Monthly Scope)', cycleText: 'Monthly' }
  }
};

let currentCycle = 'annual';
let selectedTierName = 'Growth Tier';

function setBillingCycle(cycle) {
  currentCycle = (cycle === 'monthly') ? 'monthly' : 'annual';

  const switchEl = document.getElementById('billing-switch');
  const lblMonthly = document.getElementById('lbl-monthly');
  const lblAnnual = document.getElementById('lbl-annual');

  if (switchEl) {
    switchEl.checked = (currentCycle === 'annual');
  }

  if (lblMonthly && lblAnnual) {
    if (currentCycle === 'annual') {
      lblAnnual.classList.add('active');
      lblMonthly.classList.remove('active');
    } else {
      lblMonthly.classList.add('active');
      lblAnnual.classList.remove('active');
    }
  }

  // Update card pricing elements
  const starterPrice = document.getElementById('price-starter');
  const starterCycle = document.getElementById('cycle-starter');
  const growthPrice = document.getElementById('price-growth');
  const growthCycle = document.getElementById('cycle-growth');
  const enterprisePrice = document.getElementById('price-enterprise');
  const enterpriseCycle = document.getElementById('cycle-enterprise');

  if (currentCycle === 'annual') {
    if (starterPrice) starterPrice.textContent = 'Scoped Quote';
    if (starterCycle) starterCycle.textContent = 'Written Mandate + GST';
    if (growthPrice) growthPrice.textContent = 'Scoped Quote';
    if (growthCycle) growthCycle.textContent = 'Written Mandate + GST';
    if (enterprisePrice) enterprisePrice.textContent = 'Scoped Quote';
    if (enterpriseCycle) enterpriseCycle.textContent = 'Written Mandate + GST';
  } else {
    if (starterPrice) starterPrice.textContent = 'Scoped Quote';
    if (starterCycle) starterCycle.textContent = 'Monthly Mandate + GST';
    if (growthPrice) growthPrice.textContent = 'Scoped Quote';
    if (growthCycle) growthCycle.textContent = 'Monthly Mandate + GST';
    if (enterprisePrice) enterprisePrice.textContent = 'Scoped Quote';
    if (enterpriseCycle) enterpriseCycle.textContent = 'Monthly Mandate + GST';
  }

  // Refresh modal details if modal is open
  const modal = document.getElementById('checkout-modal-backdrop');
  if (modal && modal.classList.contains('open')) {
    updateModalSummary();
  }
}

function toggleBillingSwitch(checkbox) {
  setBillingCycle(checkbox && checkbox.checked ? 'annual' : 'monthly');
}

function updateModalSummary() {
  const tierData = TIER_PRICING[selectedTierName] || TIER_PRICING['Growth Tier'];
  const cycleData = tierData[currentCycle] || tierData.annual;
  const basePrice = cycleData.base;
  const gst = Math.round(basePrice * 0.18);
  const total = basePrice + gst;

  const titleEl = document.getElementById('modal-tier-title');
  const planNameEl = document.getElementById('summary-plan-name');
  const cycleEl = document.getElementById('summary-billing-cycle');
  const baseEl = document.getElementById('summary-base-price');
  const totalEl = document.getElementById('summary-total-price');

  if (titleEl) titleEl.textContent = 'Enquire on ' + selectedTierName;
  if (planNameEl) planNameEl.textContent = selectedTierName;
  if (cycleEl) cycleEl.textContent = cycleData.cycleText;
  if (baseEl) baseEl.textContent = cycleData.label;
  if (totalEl) totalEl.textContent = '₹' + total.toLocaleString('en-IN') + ' (incl. 18% GST)';
}

let checkoutModalTrigger = null;

function getModalFocusableElements(modal) {
  if (!modal) return [];
  return Array.from(modal.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.getAttribute('aria-hidden') !== 'true' && el.type !== 'hidden');
}

function openCheckoutModal(tierName, annualPrice, monthlyPrice) {
  checkoutModalTrigger = document.activeElement;
  if (tierName && TIER_PRICING[tierName]) {
    selectedTierName = tierName;
  }
  updateModalSummary();

  const modal = document.getElementById('checkout-modal-backdrop');
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Accessibility: isolate background content
    const mainEl = document.querySelector('main');
    const headerEl = document.querySelector('header') || document.getElementById('global-nav');
    if (mainEl) mainEl.setAttribute('aria-hidden', 'true');
    if (headerEl) headerEl.setAttribute('aria-hidden', 'true');

    // Move focus into modal: focus the close button or first interactive element
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.focus();
    } else {
      const focusables = getModalFocusableElements(modal);
      if (focusables.length > 0) focusables[0].focus();
    }
  }
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal-backdrop');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';

    // Restore background content
    const mainEl = document.querySelector('main');
    const headerEl = document.querySelector('header') || document.getElementById('global-nav');
    if (mainEl) mainEl.removeAttribute('aria-hidden');
    if (headerEl) headerEl.removeAttribute('aria-hidden');

    // Return focus to exact triggering element
    if (checkoutModalTrigger && typeof checkoutModalTrigger.focus === 'function') {
      checkoutModalTrigger.focus();
    }
    checkoutModalTrigger = null;
  }
}

function handleEnquiryDispatch(e) {
  if (e) e.preventDefault();
  const tierData = TIER_PRICING[selectedTierName] || TIER_PRICING['Growth Tier'];
  const cycleData = tierData[currentCycle] || tierData.annual;

  // Privacy minimization: WhatsApp URL contains ONLY tier, cycle & scope confirmation request
  // Zero visitor-entered personal information is passed through the URL.
  const lines = [
    'Hello CraftEgon Corporate Services (CCS),',
    '',
    'I would like to enquire about the corporate retainer subscription:',
    `- Retainer Tier: ${selectedTierName}`,
    `- Billing Frequency: ${cycleData.cycleText} (${cycleData.label} + GST)`,
    '',
    'Please share the detailed scope confirmation, entity eligibility criteria, and client onboarding requirements.'
  ];

  const text = lines.join('\n');
  const waUrl = 'https://wa.me/918606918247?text=' + encodeURIComponent(text);
  window.open(waUrl, '_blank', 'noopener,noreferrer');
}

function handleEmailDispatch() {
  const company = document.getElementById('co-company')?.value.trim() || '';
  const name = document.getElementById('co-name')?.value.trim() || '';
  const phone = document.getElementById('co-phone')?.value.trim() || '';
  const email = document.getElementById('co-email')?.value.trim() || '';

  const tierData = TIER_PRICING[selectedTierName] || TIER_PRICING['Growth Tier'];
  const cycleData = tierData[currentCycle] || tierData.annual;

  const subject = `Enquiry: ${selectedTierName} Retainer Subscription - CraftEgon Corporate Services (CCS)`;
  const lines = [
    'Dear CraftEgon Corporate Services (CCS) Team,',
    '',
    'I am interested in learning more about your corporate compliance retainer subscription:',
    `- Retainer Tier: ${selectedTierName}`,
    `- Billing Cycle: ${cycleData.cycleText}`,
    `- Benchmark Fee: ${cycleData.label} + GST`,
    '',
    `- Entity Name: ${company || '[Please specify]'}`,
    `- Contact Person: ${name || '[Please specify]'}`,
    `- Phone / WhatsApp: ${phone || '[Please specify]'}`,
    `- Email: ${email || '[Please specify]'}`,
    '',
    'Please provide formal scope confirmation, statutory exclusions, and client onboarding documentation.',
    '',
    'Regards,',
    name || 'Prospective Client'
  ];

  const body = lines.join('\n');
  const mailtoUrl = 'mailto:admin@craftegon.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  try { window.location.href = mailtoUrl; } catch (e) {}
  return mailtoUrl;
}

// Modal focus trap & keyboard navigation
document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('checkout-modal-backdrop');
  if (!modal || !modal.classList.contains('open')) return;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeCheckoutModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusables = getModalFocusableElements(modal);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first || !modal.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last || !modal.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  }
});

const modalBackdrop = document.getElementById('checkout-modal-backdrop');
if (modalBackdrop) {
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeCheckoutModal();
    }
  });
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  setBillingCycle('annual');
});
