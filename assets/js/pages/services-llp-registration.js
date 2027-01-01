function calculateDPINPath() {
  const total = parseInt(document.getElementById('diag-total-dp').value, 10) || 2;
  const existing = parseInt(document.getElementById('diag-existing-din').value, 10) || 0;
  const needed = Math.max(0, total - existing);
  const res = document.getElementById('diag-dpin-result');

  if (needed <= 2) {
    res.innerHTML = `<strong>Result:</strong> ${needed} new DPIN(s) required. All ${needed} can be allotted <strong>directly within Form FiLLiP</strong> without separate filings.`;
    res.style.borderColor = '#10B981';
    res.style.background = '#ECFDF5';
  } else {
    const excess = needed - 2;
    res.innerHTML = `<strong>Action Required:</strong> ${needed} new DPINs needed. FiLLiP allows only 2.<br>The remaining <strong>${excess} Designated Partner(s)</strong> must obtain a DIN in advance using <strong>Form DIR-3</strong> before submitting Form FiLLiP.`;
    res.style.borderColor = '#F59E0B';
    res.style.background = '#FFFBEB';
  }
}

function estimateStampDuty() {
  const state = document.getElementById('calc-state').value;
  const cap = parseFloat(document.getElementById('calc-capital').value) || 100000;
  const res = document.getElementById('calc-stamp-result');
  let duty = 500;
  let note = '';

  if (state === 'MH') {
    duty = Math.min(15000, Math.max(500, Math.round(cap * 0.01)));
    note = `Maharashtra: 1% of capital contribution (min ₹500, capped at ₹15,000).`;
  } else if (state === 'DL') {
    duty = 500;
    note = `Delhi: Flat ₹500 non-judicial e-stamp paper.`;
  } else if (state === 'KA') {
    if (cap <= 100000) duty = 500;
    else if (cap <= 500000) duty = 1000;
    else if (cap <= 1000000) duty = 2000;
    else duty = Math.min(10000, 2000 + Math.round((cap - 1000000) * 0.005));
    note = `Karnataka: Tiered under Art. 40 (capped at ₹10,000).`;
  } else if (state === 'GJ') {
    duty = Math.min(10000, Math.max(1000, Math.round(cap * 0.01)));
    note = `Gujarat: 1% of contribution (capped at ₹10,000).`;
  } else if (state === 'TN') {
    duty = 500;
    note = `Tamil Nadu: Slabs ₹300 to ₹500 typical.`;
  } else if (state === 'UP') {
    duty = 750;
    note = `Uttar Pradesh: Flat ₹750 non-judicial stamp.`;
  } else {
    duty = 1000;
    note = `State stamp laws vary; estimated standard range ₹500–₹1,000.`;
  }

  res.innerHTML = `<strong>Estimated Stamp Duty:</strong> ₹${duty.toLocaleString('en-IN')}<br><span style="font-size: 0.8rem; color: var(--text-muted);">${note}<br>Form 3 Deadline: strictly within 30 days of Certificate of Incorporation.</span>`;
}
