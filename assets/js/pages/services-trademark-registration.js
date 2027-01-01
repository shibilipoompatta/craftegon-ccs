function switchTmTab(tabKey) {
  document.querySelectorAll('.tm-tab-btn').forEach(btn => {
    btn.style.background = 'rgba(255,255,255,0.12)';
    btn.style.color = '#FFFFFF';
    btn.classList.remove('active');
  });
  document.querySelectorAll('.tm-pane').forEach(p => p.style.display = 'none');
  
  const activeBtn = document.getElementById('tab-btn-' + (tabKey === 'nice-finder' ? 'nice' : tabKey === 'fee-calc' ? 'fee' : tabKey === 'risk-screener' ? 'risk' : tabKey === 'timeline-nav' ? 'timeline' : 'check'));
  if (activeBtn) {
    activeBtn.style.background = '#FCD34D';
    activeBtn.style.color = '#17251F';
    activeBtn.classList.add('active');
  }
  const activePane = document.getElementById('pane-' + tabKey);
  if (activePane) activePane.style.display = 'block';
}

function filterNiceClasses() {
  const q = (document.getElementById('tm-nice-search')?.value || '').toLowerCase().trim();
  const cards = document.querySelectorAll('.nice-class-card');
  cards.forEach(c => {
    const text = (c.getAttribute('data-keywords') + ' ' + c.innerText).toLowerCase();
    c.style.display = !q || text.includes(q) ? 'block' : 'none';
  });
}

function calculateTmGovFee() {
  const applicant = document.getElementById('tm-applicant-type')?.value || 'individual';
  const mode = document.getElementById('tm-filing-mode')?.value || 'e-filing';
  const count = Math.max(1, parseInt(document.getElementById('tm-class-count')?.value || '1', 10));

  let basePerClass = 9000;
  let isSubsidized = false;

  if (applicant === 'individual' || applicant === 'startup' || applicant === 'msme') {
    basePerClass = 4500;
    isSubsidized = true;
  }

  if (mode === 'physical') {
    basePerClass = isSubsidized ? 5000 : 10000;
  }

  const total = basePerClass * count;
  const display = document.getElementById('tm-fee-display');
  const savings = document.getElementById('tm-fee-savings');

  if (display) display.innerHTML = '&#8377;' + total.toLocaleString('en-IN');
  if (savings) {
    if (isSubsidized) {
      const saved = (mode === 'physical' ? 5000 : 4500) * count;
      savings.style.display = 'block';
      savings.innerHTML = '&#10003; 50% Statutory Subsidy Applied (Saved &#8377;' + saved.toLocaleString('en-IN') + ')';
    } else {
      savings.style.display = 'block';
      savings.innerHTML = '<span style="color: var(--accent-brass-text, #6E501A);">&#9432; Standard Corporate Rate (Attach MSME Udyam to save 50%)</span>';
    }
  }
}

function auditTmDistinctiveness() {
  const invented = document.getElementById('chk-invented')?.checked;
  const descriptive = document.getElementById('chk-descriptive')?.checked;
  const phonetic = document.getElementById('chk-phonetic')?.checked;
  const verdictBox = document.getElementById('tm-risk-verdict');
  const verdictText = document.getElementById('tm-risk-text');

  if (descriptive && phonetic) {
    verdictBox.style.background = '#FEF2F2';
    verdictBox.style.borderLeftColor = '#EF4444';
    verdictText.innerHTML = '<strong style="color: #991B1B;">CRITICAL OBJECTION EXPOSURE:</strong> High vulnerability to refusal under both Section 9(1)(b) (descriptiveness) and Section 11(1) (relative conflict). Strongly recommend coining a distinct composite or fanciful mark.';
  } else if (descriptive) {
    verdictBox.style.background = '#FFFBEB';
    verdictBox.style.borderLeftColor = '#F59E0B';
    verdictText.innerHTML = '<strong style="color: #92400E;">SECTION 9(1)(b) DESCRIPTIVENESS RISK:</strong> Descriptive marks face provisional refusal. To secure registration, you must file a User Affidavit under Rule 25 evidencing extensive prior commercial use and acquired secondary meaning.';
  } else if (phonetic) {
    verdictBox.style.background = '#FFFBEB';
    verdictBox.style.borderLeftColor = '#F59E0B';
    verdictText.innerHTML = '<strong style="color: #92400E;">SECTION 11(1) SIMILARITY RISK:</strong> Potential conflict with prior registered or pending marks in allied classes. A certified phonetic clearance search across IP India records is required before Form TM-A submission.';
  } else if (invented) {
    verdictBox.style.background = '#ECFDF5';
    verdictBox.style.borderLeftColor = '#10B981';
    verdictText.innerHTML = '<strong style="color: #065F46;">HIGH DISTINCTIVENESS (PRIMA FACIE REGISTRABLE):</strong> Fanciful/coined terms enjoy the highest legal protection. Low probability of statutory objections under Section 9; smooth pathway to Trade Marks Journal publication.';
  } else {
    verdictBox.style.background = '#EFF6FF';
    verdictBox.style.borderLeftColor = '#3B82F6';
    verdictText.innerHTML = 'Select the statutory attributes above to evaluate pre-filing distinctiveness and objection probabilities.';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.tm-tab-btn[data-tm-tab]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof switchTmTab === 'function') switchTmTab(this.getAttribute('data-tm-tab'));
    });
  });
  var search = document.getElementById('tm-nice-search');
  if (search) search.addEventListener('input', function() { if (typeof filterNiceClasses === 'function') filterNiceClasses(); });
  ['tm-applicant-type', 'tm-filing-mode', 'tm-class-count'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', function() { if (typeof calculateTmGovFee === 'function') calculateTmGovFee(); });
      el.addEventListener('input', function() { if (typeof calculateTmGovFee === 'function') calculateTmGovFee(); });
    }
  });
  ['chk-invented', 'chk-descriptive', 'chk-phonetic'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', function() { if (typeof auditTmDistinctiveness === 'function') auditTmDistinctiveness(); });
  });
});
