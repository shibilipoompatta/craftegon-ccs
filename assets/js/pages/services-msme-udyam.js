// Tab Switching Logic
function switchMsmeTab(tabId, btn) {
  document.querySelectorAll('.msme-tab-btn').forEach(b => {
    b.classList.remove('active');
    b.style.color = '#94A3B8';
    b.style.borderBottomColor = 'transparent';
    b.style.fontWeight = '600';
  });
  btn.classList.add('active');
  btn.style.color = '#FCD34D';
  btn.style.borderBottomColor = '#FCD34D';
  btn.style.fontWeight = '700';

  document.querySelectorAll('.msme-tab-pane').forEach(p => p.style.display = 'none');
  const activePane = document.getElementById('msme-tab-' + tabId);
  if (activePane) activePane.style.display = 'block';
}

// TAB 1: Composite Classification Calculations
function syncInvFromSlider(val) {
  let text = '₹' + val + ' Lakhs';
  if (val >= 100) {
    text = '₹' + (val / 100).toFixed(2) + ' Crore';
  }
  document.getElementById('label-inv-display').innerText = text;
  runClassificationCalc();
}

function syncToFromSlider(val) {
  let text = '₹' + val + ' Lakhs';
  if (val >= 100) {
    text = '₹' + (val / 100).toFixed(2) + ' Crore';
  }
  document.getElementById('label-to-display').innerText = text;
  runClassificationCalc();
}

function syncExpFromSlider(val) {
  let text = '₹' + val + ' Lakhs (Exempted)';
  if (val >= 100) {
    text = '₹' + (val / 100).toFixed(2) + ' Crore (Exempted)';
  }
  document.getElementById('label-exp-display').innerText = text;
  runClassificationCalc();
}

function runClassificationCalc() {
  const invLakhs = parseFloat(document.getElementById('calc-inv-range').value);
  const grossToLakhs = parseFloat(document.getElementById('calc-to-range').value);
  const expLakhs = parseFloat(document.getElementById('calc-exp-range').value);

  const netToLakhs = Math.max(0, grossToLakhs - expLakhs);

  const invCr = invLakhs / 100;
  const netToCr = netToLakhs / 100;
  const grossToCr = grossToLakhs / 100;
  const expCr = expLakhs / 100;

  document.getElementById('res-inv-val').innerText = '₹' + invCr.toFixed(2) + ' Cr (₹' + invLakhs + ' L)';
  document.getElementById('res-gross-to').innerText = '₹' + grossToCr.toFixed(2) + ' Cr';
  document.getElementById('res-exp-deduct').innerText = '- ₹' + expCr.toFixed(2) + ' Cr';
  document.getElementById('res-net-to').innerText = '₹' + netToCr.toFixed(2) + ' Cr (₹' + netToLakhs + ' L)';

  const badge = document.getElementById('class-tier-badge');
  const summary = document.getElementById('class-status-summary');

  // Classification Logic (Notification S.O. 1364(E), effective 1 April 2025):
  // Micro: Inv <= 2.5 Cr AND Net Turnover <= 10 Cr
  // Small: Inv <= 25 Cr AND Net Turnover <= 100 Cr
  // Medium: Inv <= 125 Cr AND Net Turnover <= 500 Cr
  if (invCr <= 2.5 && netToCr <= 10.0) {
    badge.innerText = 'MICRO ENTERPRISE';
    badge.style.background = '#DCFCE7';
    badge.style.color = '#166534';
    badge.style.borderColor = '#86EFAC';
    summary.innerHTML = '<strong>Micro Classification Verified (S.O. 1364(E)):</strong> Both criteria satisfied (Investment &le; ₹2.5 Cr &amp; Net Turnover &le; ₹10 Cr). Eligible for full Section 15-24 delayed payment protection, priority sector lending (PSL), and 50% trademark fee discount.';
  } else if (invCr <= 25.0 && netToCr <= 100.0) {
    badge.innerText = 'SMALL ENTERPRISE';
    badge.style.background = '#DBEAFE';
    badge.style.color = '#1E40AF';
    badge.style.borderColor = '#93C5FD';
    summary.innerHTML = '<strong>Small Classification Verified (S.O. 1364(E)):</strong> Investment is &le; ₹25 Cr and Net Turnover is &le; ₹100 Cr. Qualifies for Chapter V statutory payment protections, Section 43B(h) / Section 37(2)(g) buyer disallowances, and CGTMSE credit coverage.';
  } else if (invCr <= 125.0 && netToCr <= 500.0) {
    badge.innerText = 'MEDIUM ENTERPRISE';
    badge.style.background = '#FEF3C7';
    badge.style.color = '#92400E';
    badge.style.borderColor = '#FCD34D';
    summary.innerHTML = '<strong>Medium Classification (S.O. 1364(E)):</strong> Investment &le; ₹125 Cr and Net Turnover &le; ₹500 Cr. Eligible for priority sector lending and TReDS. <em>Note:</em> Medium enterprises are statutorily excluded from Section 43B(h) / Section 37(2)(g) buyer expense disallowance.';
  } else {
    badge.innerText = 'BEYOND MSME LIMITS (LARGE ENTERPRISE)';
    badge.style.background = '#F1F5F9';
    badge.style.color = '#475569';
    badge.style.borderColor = '#CBD5E1';
    summary.innerHTML = '<strong>Exceeds MSME Thresholds:</strong> Enterprise investment exceeds ₹125 Crore or Net Turnover exceeds ₹500 Crore. Does not qualify for MSME statutory status under S.O. 1364(E).';
  }
}

// TAB 2: Delayed Payment Penal Interest & Section 43B(h) Calculations
function toggleCreditAgreementInput() {
  const type = document.getElementById('calc-terms-type').value;
  const wrap = document.getElementById('agreed-days-container');
  if (type === 'none') {
    wrap.style.display = 'none';
  } else {
    wrap.style.display = 'block';
  }
  runDelayedPaymentCalc();
}

function runDelayedPaymentCalc() {
  const amount = parseFloat(document.getElementById('calc-inv-amount').value) || 0;
  const invDateStr = document.getElementById('calc-inv-date').value;
  const payDateStr = document.getElementById('calc-pay-date').value;
  const termsType = document.getElementById('calc-terms-type').value;
  const agreedDays = (termsType === 'none') ? 15 : parseInt(document.getElementById('calc-agreed-days').value);
  const taxRate = parseFloat(document.getElementById('calc-buyer-tax').value);

  if (!invDateStr || !payDateStr) return;

  const invDate = new Date(invDateStr);
  const payDate = new Date(payDateStr);

  // Section 15 Due Date
  const dueDate = new Date(invDate);
  dueDate.setDate(dueDate.getDate() + agreedDays);

  const resDueDate = document.getElementById('res-due-date');
  resDueDate.innerText = dueDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Calculate days delayed
  const diffMs = payDate - dueDate;
  const daysOverdue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const badge = document.getElementById('delay-status-badge');
  const resInterest = document.getElementById('res-penal-interest');
  const resDisallow = document.getElementById('res-tax-disallowance');
  const resCashflow = document.getElementById('res-tax-cashflow');
  const explanation = document.getElementById('delay-explanation');

  if (daysOverdue <= 0) {
    badge.innerHTML = '<span style="font-size: 1rem; font-weight: 800; background: #DCFCE7; color: #166534; padding: 0.35rem 0.85rem; border-radius: 6px; display: inline-block;"> TIMELY PAYMENT &bull; FULL DEDUCTION ALLOWED</span>';
    resInterest.innerText = '₹0 (No Delay)';
    resInterest.style.color = '#166534';
    resDisallow.innerText = 'Deduction Validly Allowed in Same FY';
    resDisallow.parentElement.style.background = '#F0FDF4';
    resDisallow.parentElement.style.color = '#166534';
    resDisallow.parentElement.style.borderColor = '#86EFAC';
    resCashflow.innerText = '₹0 Extra Tax';
    explanation.innerHTML = '<strong>Compliant:</strong> Payment made on or before statutory due date (' + agreedDays + ' days under Section 15). Zero penal interest and no Section 43B(h) / Section 37(2)(g) disallowance.';
  } else {
    // Section 16 Interest: 3x RBI Bank Rate (6.75% * 3 = 20.25% p.a.) compounded monthly
    // Monthly rate r = 0.2025 / 12
    const annualRate = 0.2025;
    const monthlyRate = annualRate / 12;
    const months = daysOverdue / 30.416; // approx monthly periods
    const compoundFactor = Math.pow(1 + monthlyRate, months);
    const penalInterest = Math.round(amount * (compoundFactor - 1));

    badge.innerHTML = '<span style="font-size: 1rem; font-weight: 800; background: #FEE2E2; color: #991B1B; padding: 6px 12px; border-radius: 6px; border: 1.5px solid #FCA5A5; display: inline-block;">' + daysOverdue + ' DAYS STATUTORY DELAY DETECTED</span>';
    resInterest.innerText = '₹' + penalInterest.toLocaleString('en-IN');
    resInterest.style.color = '#991B1B';

    // Check if invoice crossed 31st March year-end
    const invFYYear = (invDate.getMonth() >= 3) ? invDate.getFullYear() : invDate.getFullYear() - 1;
    const payFYYear = (payDate.getMonth() >= 3) ? payDate.getFullYear() : payDate.getFullYear() - 1;

    if (payFYYear > invFYYear) {
      // Delayed into next FY! Disallowance triggered!
      const extraTax = Math.round(amount * taxRate);
      resDisallow.innerText = '₹' + amount.toLocaleString('en-IN') + ' DISALLOWED in FY' + invFYYear + '-' + (invFYYear + 1).toString().slice(-2);
      resDisallow.parentElement.style.background = '#FFF1F2';
      resDisallow.parentElement.style.color = '#B91C1C';
      resDisallow.parentElement.style.borderColor = '#FECDD3';
      resCashflow.innerText = '₹' + extraTax.toLocaleString('en-IN') + ' Extra Tax Cash Outflow';
      explanation.innerHTML = '<strong>Disallowance Triggered:</strong> Payment delayed beyond 31st March into the next FY. Section 43B(h) / Section 37(2)(g) disallows the expense in FY' + invFYYear + '-' + (invFYYear + 1).toString().slice(-2) + ', requiring an extra cash tax payment of ₹' + extraTax.toLocaleString('en-IN') + '. In addition, Section 16 penal interest of ₹' + penalInterest.toLocaleString('en-IN') + ' is non-deductible under Section 23.';
    } else {
      // Delayed within same financial year
      resDisallow.innerText = 'Deduction Allowed in Same FY (Paid before 31 Mar)';
      resDisallow.parentElement.style.background = '#FEF3C7';
      resDisallow.parentElement.style.color = '#92400E';
      resDisallow.parentElement.style.borderColor = '#FCD34D';
      resCashflow.innerText = '₹0 (Paid within FY)';
      explanation.innerHTML = '<strong>Delayed within Financial Year:</strong> While the invoice breached the ' + agreedDays + '-day limit under Section 15, it was paid before 31st March of the same financial year. Deduction is retained in the same FY, but Section 16 penal interest of ₹' + penalInterest.toLocaleString('en-IN') + ' remains legally payable to the MSE supplier and non-deductible under Section 23.';
    }
  }
}

// TAB 4: Checklist Generation
const entityChecklists = {
  proprietorship: [
    { title: 'Aadhaar Card of Proprietor', desc: 'Must be linked with active mobile number to receive UIDAI OTP verification.' },
    { title: 'PAN Card of Proprietor', desc: 'Personal PAN card is used for sole proprietorship classification & CBDT integration.' },
    { title: 'Active Current / Savings Bank Account', desc: 'Bank account number and IFSC code under the enterprise or proprietor name.' },
    { title: 'GSTIN (If Registered / Applicable)', desc: 'Mandatory if business turnover exceeds statutory GST registration thresholds.' },
    { title: 'Description of Operations & NIC Codes', desc: 'Summary of trading, manufacturing, or service activities for 5-digit NIC-2008 mapping.' }
  ],
  partnership: [
    { title: 'Aadhaar Card of Managing Partner', desc: 'UIDAI OTP verification for authorized managing partner.' },
    { title: 'Partnership Firm PAN Card', desc: 'Distinct 10-digit entity PAN issued by Income Tax Department.' },
    { title: 'Registered Partnership Deed', desc: 'Executed partnership deed demonstrating partner profit-sharing ratios and authorized signatory.' },
    { title: 'Bank Account Statement & IFSC', desc: 'Current account maintained in the partnership firm legal name.' },
    { title: 'GSTIN Registration Details', desc: 'Active GST identification number linked with firm PAN.' }
  ],
  llp: [
    { title: 'Aadhaar Card of Designated Partner', desc: 'Authorized Designated Partner holding valid DPIN for OTP authentication.' },
    { title: 'LLP PAN Card & Incorporation Certificate', desc: 'Form 16 Certificate of Incorporation issued by Registrar of Companies (ROC).' },
    { title: 'Executed LLP Agreement', desc: 'Registered Form 3 initial or amended LLP agreement.' },
    { title: 'Written Down Value (WDV) from latest ITR-5', desc: 'Plant & machinery WDV figures for statutory classification verification.' },
    { title: 'Active Current Bank Account & IFSC', desc: 'Scheduled commercial bank current account in the registered LLP name.' }
  ],
  company: [
    { title: 'Aadhaar of Authorized Director', desc: 'Director holding valid DIN and authorized by Board Resolution for OTP verification.' },
    { title: 'Company PAN Card & Certificate of Incorporation', desc: 'Issued by Ministry of Corporate Affairs (MCA SPICe+ / INC-11).' },
    { title: 'Board Resolution for Udyam Signatory', desc: 'Formal board resolution authorizing director to execute MSME Udyam registration.' },
    { title: 'Latest Corporate Tax Return (ITR-6) WDV', desc: 'Official Written Down Value of plant, machinery and equipment excluding land/buildings.' },
    { title: 'GSTIN & Active Company Bank Account', desc: 'CBIC portal GSTIN and scheduled commercial bank current account details.' }
  ]
};

function switchChecklistType(type, btn) {
  document.querySelectorAll('.checklist-type-btn').forEach(b => {
    b.style.background = '#FFFFFF';
    b.style.color = 'var(--text-dark)';
    b.style.borderColor = 'var(--border-color)';
  });
  btn.style.background = 'var(--brand-primary)';
  btn.style.color = '#FFFFFF';
  btn.style.borderColor = 'var(--brand-primary)';

  renderChecklist(type);
}

function renderChecklist(type) {
  const container = document.getElementById('checklist-items-container');
  const items = entityChecklists[type] || entityChecklists.company;
  container.innerHTML = items.map((item, idx) => `
    <label style="display: flex; gap: 0.75rem; align-items: flex-start; background: #F8FAFC; border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem 1rem; cursor: pointer;">
      <input aria-label="checkbox" type="checkbox" style="margin-top: 0.25rem; accent-color: var(--brand-primary);">
      <div>
        <strong style="color: var(--navy-800); font-size: 0.9rem; display: block;">${idx + 1}. ${item.title}</strong>
        <span style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.5; display: block;">${item.desc}</span>
      </div>
    </label>
  `).join('');
}

// Initialize on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  runClassificationCalc();
  runDelayedPaymentCalc();
  renderChecklist('company');
});

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.msme-tab-btn[data-msme-tab]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof switchMsmeTab === 'function') switchMsmeTab(this.getAttribute('data-msme-tab'), this);
    });
  });
  var cStruct = document.getElementById('calc-structure');
  if (cStruct) cStruct.addEventListener('change', function() { if (typeof runClassificationCalc === 'function') runClassificationCalc(); });
  var invR = document.getElementById('calc-inv-range');
  if (invR) invR.addEventListener('input', function() { if (typeof syncInvFromSlider === 'function') syncInvFromSlider(this.value); });
  var toR = document.getElementById('calc-to-range');
  if (toR) toR.addEventListener('input', function() { if (typeof syncToFromSlider === 'function') syncToFromSlider(this.value); });
  var expR = document.getElementById('calc-exp-range');
  if (expR) expR.addEventListener('input', function() { if (typeof syncExpFromSlider === 'function') syncExpFromSlider(this.value); });

  ['calc-inv-amount', 'calc-inv-date', 'calc-pay-date', 'calc-buyer-tax', 'calc-terms-type'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', function() { if (typeof runDelayedPaymentCalc === 'function') runDelayedPaymentCalc(); });
      el.addEventListener('change', function() { if (typeof runDelayedPaymentCalc === 'function') runDelayedPaymentCalc(); });
    }
  });

  var termsTypeEl = document.getElementById('calc-terms-type');
  if (termsTypeEl) {
    termsTypeEl.addEventListener('change', function() { if (typeof toggleCreditAgreementInput === 'function') toggleCreditAgreementInput(); });
    if (typeof toggleCreditAgreementInput === 'function') toggleCreditAgreementInput();
  }

  var daysSlider = document.querySelector('[data-agreed-days-slider]');
  if (daysSlider) {
    daysSlider.addEventListener('input', function() {
      var label = document.getElementById('agreed-days-label');
      if (label) label.innerText = this.value + ' Days';
      if (typeof runDelayedPaymentCalc === 'function') runDelayedPaymentCalc();
    });
  }

  document.querySelectorAll('[data-checklist-type]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof switchChecklistType === 'function') switchChecklistType(this.getAttribute('data-checklist-type'), this);
    });
  });
});
