function evaluateTrustJurisdiction() {
  const scope = document.getElementById('tr-scope').value;
  const state = document.getElementById('tr-state').value;
  const corpus = document.getElementById('tr-corpus').value;
  const box = document.getElementById('tr-eval-output');

  box.style.display = 'block';

  if (scope === 'private') {
    box.innerHTML = `
      <div style="color:#92400E; background:#FFFBEB; padding:0.9rem; border-radius:6px; border:1px solid #FDE68A;">
        <strong>Private Family Trust (Governed by Indian Trusts Act, 1882):</strong><br>
        Because beneficiaries are specific, ascertained individuals, this falls directly under the <strong>Indian Trusts Act, 1882</strong>. It does <strong>NOT</strong> qualify as a public charitable NPO under Section 332 / 354 of the Income-tax Act, 2025. Register at the SRO if immovable property is settled (Section 17 Registration Act, 1908).
      </div>
    `;
    return;
  }

  let stateInfo = '';
  if (state === 'kerala') stateInfo = '<strong>Kerala Sub-Registrar Office (PEARL):</strong> No statewide Public Trusts Act applies to secular charities. Governed by equity principles, Section 92 CPC, and SRO deed registration under Article 57 of the Kerala Stamp Act.';
  else if (state === 'bpta') stateInfo = '<strong>Mandatory Dual Authority (BPTA 1950):</strong> Registered mandatorily with the Office of the <strong>Charity Commissioner</strong> under the Bombay/Maharashtra Public Trusts Act, 1950 (plus SRO registration if settling immovable property).';
  else if (state === 'rjmp') stateInfo = '<strong>State Public Trusts Act Required:</strong> Requires registration with the statutory Registrar of Public Trusts / Devasthan Department in addition to Sub-Registrar execution.';
  else stateInfo = '<strong>State SRO Registration (1908 Act):</strong> Registered before the jurisdictional Sub-Registrar under local State Stamp Act duties and Section 92 CPC civil court supervision.';

  let corpusInfo = corpus === 'immovable'
    ? '<span style="color:#DC2626; font-weight:700;">COMPULSORY REGISTRATION (Sec 17, Registration Act 1908):</span> Dedicated immovable property (&ge; ₹100) makes SRO registration strictly mandatory to transfer valid title (Sec 49).'
    : '<strong>Evidentiary SRO Registration (Sec 18):</strong> Cash corpus does not legally force Sec 17 registration, but SRO registration is practically essential for PAN, banking, and Income-tax Form 105 verification.';

  box.innerHTML = `
    <div class="ccs-h3-sub">Public Charitable Trust Statutory Roadmap</div>
    <ul style="margin:0 0 0.75rem 0; padding-left:1.25rem;">
      <li><strong>Indian Trusts Act, 1882 Exclusion:</strong> Section 1 excludes public charitable endowments; governed by equity principles and Section 92 CPC.</li>
      <li><strong>Jurisdictional Authority:</strong> ${stateInfo}</li>
      <li><strong>Deed Registration Status:</strong> ${corpusInfo}</li>
      <li><strong>Post-Registration Tax Path:</strong> Apply for Trust PAN (Form 49A) &rarr; NITI Aayog NGO Darpan &rarr; Unified <strong>Form No. 105</strong> (Sec 332/354) to receive 16-digit URN in Form 107.</li>
    </ul>
    <div style="font-size:0.75rem; color:var(--text-muted); border-top:1px solid var(--border-subtle); padding-top:0.5rem;">
      <em>Disclaimer: Automated guidance does not replace formal verification by a property/charity advocate or local Sub-Registrar fair-value schedules.</em>
    </div>
  `;
}

function calculateKeralaTrustDuty() {
  const val = parseFloat(document.getElementById('kerala-corpus-val').value) || 0;
  const out = document.getElementById('kerala-duty-output');

  const stampDuty = Math.round(val * 0.02);
  const regFee = Math.round(val * 0.02);
  const total = stampDuty + regFee;
  const eStampNote = stampDuty >= 100000
    ? '<div style="color:#991B1B; font-weight:700; margin-top:0.4rem;">Mandatory e-Stamping: Because stamp duty &ge; ₹1,00,000, physical stamp papers are not permitted in Kerala.</div>'
    : '<div style="color:#065F46; margin-top:0.4rem;">✓ Eligible for non-judicial stamp papers or e-Stamping (duty &lt; ₹1,00,000).</div>';

  out.innerHTML = `
    <div style="font-size:0.74rem; font-weight:700; text-transform:uppercase;">Estimated Statutory Levy (2% + 2%):</div>
    <div style="font-size:1.35rem; font-weight:800; color:var(--navy-900); margin:0.25rem 0;">Total Estimated Govt Cost: ₹${total.toLocaleString('en-IN')}</div>
    <div>&bull; Stamp Duty (2% Conveyance Rate under Art 57, No Cap): <strong>₹${stampDuty.toLocaleString('en-IN')}</strong></div>
    <div>&bull; PEARL Registration Fee (2% under Table Art I(a)(1)): <strong>₹${regFee.toLocaleString('en-IN')}</strong></div>
    ${eStampNote}
    <div style="font-size:0.73rem; color:var(--text-muted); margin-top:0.45rem;"><em>Note: Excludes nominal sheet/scanning charges &amp; any separate immovable property fair-value assessments at the SRO.</em></div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  calculateKeralaTrustDuty();
});

document.addEventListener('DOMContentLoaded', function() {
  var evalBtn = document.getElementById('btn-eval-trust');
  if (evalBtn) evalBtn.addEventListener('click', function() { if (typeof evaluateTrustJurisdiction === 'function') evaluateTrustJurisdiction(); });
  var corpus = document.getElementById('kerala-corpus-val');
  if (corpus) corpus.addEventListener('input', function() { if (typeof calculateKeralaTrustDuty === 'function') calculateKeralaTrustDuty(); });
  var printBtn = document.getElementById('btn-print-trust');
  if (printBtn) printBtn.addEventListener('click', function() { window.print(); });
});
