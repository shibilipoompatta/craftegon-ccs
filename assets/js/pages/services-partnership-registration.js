function runStructureEvaluation() {
  const partners = parseInt(document.getElementById('eval-partner-count').value, 10);
  const liability = document.getElementById('eval-liability-risk').value;
  const state = document.getElementById('eval-state').value;
  const box = document.getElementById('eval-result-box');
  
  box.style.display = 'block';

  if (partners > 50) {
    box.style.background = '#FEF2F2';
    box.style.border = '1px solid #FECACA';
    box.style.color = '#991B1B';
    box.innerHTML = '<strong>Statutory Prohibition:</strong> Under Section 464 of the Companies Act, 2013 read with Rule 10 of Companies (Miscellaneous) Rules 2014, a partnership cannot have more than 50 partners. A venture with > 50 members must incorporate as a <strong>Private Limited Company</strong> or <strong>Public Company</strong> to avoid being declared an Illegal Association.';
    return;
  }

  if (liability === 'high') {
    box.style.background = '#FFFBEB';
    box.style.border = '1px solid #FDE68A';
    box.style.color = '#92400E';
    box.innerHTML = '<strong>Recommendation: Limited Liability Partnership (LLP)</strong><br>Because your business involves high risk or borrowings, an ordinary partnership firm exposes all partners to <strong>unlimited personal liability (Section 25)</strong>. Creditors can seize personal assets. Incorporating as an <a href="/services/llp-registration.html" style="color:#92400E; font-weight:700; text-decoration:underline;">LLP via FiLLiP</a> ring-fences your liability to your agreed capital contribution.';
    return;
  }

  box.style.background = '#ECFDF5';
  box.style.border = '1px solid #A7F3D0';
  box.style.color = '#065F46';
  let stateNote = state === 'kerala' ? ' For Kerala, our team coordinates electronic filing directly on <strong>eGroops 2.0 under S.R.O. 255/2025</strong> with digital attestation by our empanelled Advocates/CAs.' : ' We handle RoF registration across all major state capitals.';
  box.innerHTML = '<strong>Recommended: Registered Partnership Firm</strong><br>An ordinary partnership firm is ideal for your team: low statutory maintenance, zero RoC annual compliance fees (no AOC-4/MGT-7), and complete flexibility under the Indian Partnership Act, 1932.' + stateNote;
}

function updateStampDutyCalculation() {
  const state = document.getElementById('calc-state-select').value;
  const cap = parseFloat(document.getElementById('calc-capital-input').value) || 0;
  const out = document.getElementById('calc-stamp-output');

  let dutyText = '';
  let statText = '';

  if (state === 'kerala') {
    dutyText = '₹1,000 (Fixed e-Stamp Duty)';
    statText = 'Kerala Stamp Act, 1959 (Article 44). Applies to partnership instruments where capital exceeds ₹10,000. Processed via Kerala e-Stamping gateway.';
  } else if (state === 'maharashtra') {
    let duty = 500;
    if (cap > 50000) {
      duty = Math.min(50000, 500 + Math.ceil((cap - 50000) / 50000) * 500);
    }
    dutyText = '₹' + duty.toLocaleString('en-IN');
    statText = 'Maharashtra Stamp Act, 1958 (Article 47). Scaled at 1% for capital above ₹50,000, capped at maximum ₹50,000.';
  } else if (state === 'karnataka') {
    let duty = 1000;
    if (cap > 25000) duty = Math.min(5000, 1000 + Math.ceil((cap - 25000) / 25000) * 500);
    dutyText = '₹' + duty.toLocaleString('en-IN');
    statText = 'Karnataka Stamp Act, 1957 (Article 40). Progressive scale capped at ₹5,000.';
  } else if (state === 'tamilnadu') {
    let duty = Math.min(25000, Math.max(100, Math.round(cap * 0.01)));
    dutyText = '₹' + duty.toLocaleString('en-IN');
    statText = 'Indian Stamp (TN Amendment) Act (Article 46). 1% of contributed capital, capped at ₹25,000.';
  } else {
    dutyText = '₹200 (Fixed Non-Judicial)';
    statText = 'Indian Stamp (Delhi Amendment) Act (Article 46). Standard non-judicial stamp paper.';
  }

  out.innerHTML = `
    <div style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted); font-weight:700;">Statutory Stamp Duty Liability</div>
    <div style="font-size: var(--type-h2); font-weight: 700; color:var(--navy-900); margin: 0.25rem 0;">${dutyText}</div>
    <p style="font-size:0.82rem; color:var(--text-secondary); margin:0 0 0.5rem 0;">${statText}</p>
    <div style="font-size:0.78rem; color:#065F46; background:#ECFDF5; padding:4px 8px; border-radius:4px; font-weight:600;">
      ✓ Section 40(b) Max Deductible Interest: 12% p.a. simple interest
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  updateStampDutyCalculation();
});

document.addEventListener('DOMContentLoaded', function() {
  var btn = document.getElementById('btn-run-eval');
  if (btn) btn.addEventListener('click', function() { if (typeof runStructureEvaluation === 'function') runStructureEvaluation(); });
  var state = document.getElementById('calc-state-select');
  if (state) state.addEventListener('change', function() { if (typeof updateStampDutyCalculation === 'function') updateStampDutyCalculation(); });
  var cap = document.getElementById('calc-capital-input');
  if (cap) {
    cap.addEventListener('input', function() { if (typeof updateStampDutyCalculation === 'function') updateStampDutyCalculation(); });
    cap.addEventListener('change', function() { if (typeof updateStampDutyCalculation === 'function') updateStampDutyCalculation(); });
  }
});
