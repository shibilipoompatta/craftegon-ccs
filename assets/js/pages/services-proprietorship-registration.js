function evaluateProprietorshipMatrix() {
  const activity = document.getElementById('sp-activity').value;
  const turnover = document.getElementById('sp-turnover').value;
  const interstate = document.getElementById('sp-interstate').value;
  const location = document.getElementById('sp-location').value;
  const box = document.getElementById('sp-eval-result');

  box.style.display = 'block';

  let gstStatus = '';
  if (activity === 'ecommerce') {
    gstStatus = '<span style="color:#DC2626; font-weight:700;">COMPULSORY (Sec 24 CGST):</span> Selling goods on TCS e-commerce marketplaces normally requires GST registration from Day 1 (subject to notified intra-state enrollment exemptions).';
  } else if (interstate === 'yes' && (activity === 'goods' || activity === 'food' || activity === 'export')) {
    gstStatus = '<span style="color:#DC2626; font-weight:700;">COMPULSORY (Sec 24 CGST):</span> Interstate supply of taxable goods triggers mandatory GST registration irrespective of turnover.';
  } else if (turnover === 'over40' || (turnover === '20to40' && activity === 'services')) {
    gstStatus = '<span style="color:#DC2626; font-weight:700;">MANDATORY (Sec 22 CGST):</span> Aggregate turnover crosses the statutory threshold (₹40L Goods / ₹20L Services).';
  } else {
    gstStatus = '<span style="color:#065F46; font-weight:700;">NOT MANDATORY (EXEMPT):</span> Your projected turnover is below statutory thresholds. Optional voluntary registration available only if corporate B2B clients demand Input Tax Credit.';
  }

  let keralaNote = '';
  if (location === 'kerala-commercial') {
    keralaNote = '<li><strong>Kerala Shops &amp; Establishments Act, 1960:</strong> Mandatory even with zero employees via <code>lcas.kerala.gov.in</code>.</li><li><strong>LSGD Trade Licence (K-SMART):</strong> Mandatory D&amp;O Licence required from your Grama Panchayat, Municipality, or Corporation before physical retail operations.</li>';
  } else if (location === 'kerala-home') {
    keralaNote = '<li><strong>Kerala Shops &amp; Establishments Act, 1960:</strong> Applicable to commercial offices/agencies in Kerala even with 0 employees (nominal ₹50–₹70 tier via LCAS).</li><li><strong>Home-Based Exemption:</strong> Typically exempt from D&amp;O trade licence unless storing stock or employing external staff (verify local zoning).</li>';
  } else {
    keralaNote = '<li><strong>State Shops &amp; Establishments Act:</strong> Governed by the respective State Labour Department portal; municipal trade licences depend on urban zoning.</li>';
  }

  let sectorLicence = '';
  if (activity === 'food') {
    sectorLicence = '<li><strong>FSSAI Basic Registration / Licence:</strong> Strictly mandatory prior to handling or selling food products.</li>';
  } else if (activity === 'export') {
    sectorLicence = '<li><strong>Importer-Exporter Code (IEC):</strong> Mandatory DGFT registration before customs clearance.</li>';
  }

  box.innerHTML = `
    <div class="ccs-h3-sub">Custom Statutory Compliance Determination:</div>
    <ul style="margin:0 0 0.75rem 0; padding-left:1.25rem;">
      <li><strong>Legal Form:</strong> Sole Proprietorship (Personal PAN + Unlimited Liability; zero RoC filings).</li>
      <li><strong>GST Applicability:</strong> ${gstStatus}</li>
      <li><strong>MSME Udyam Certificate:</strong> <em>Voluntary &amp; Free (₹0 Govt Fee)</em> on <code>udyamregistration.gov.in</code>. Strongly recommended as Document 1 for bank current account.</li>
      ${keralaNote}
      ${sectorLicence}
    </ul>
    <div style="font-size:0.75rem; color:var(--text-muted); border-top:1px solid var(--border-subtle); padding-top:0.5rem;">
      <em>Assumptions &amp; Disclaimer: This diagnostic provides general statutory orientation based on your inputs and current Indian/Kerala law; final licensing applicability depends on physical premises inspection and bank KYC discretion.</em>
    </div>
  `;
}

function calculateMsmeTier() {
  const inv = parseFloat(document.getElementById('msme-inv').value) || 0;
  const turn = parseFloat(document.getElementById('msme-turn').value) || 0;
  const out = document.getElementById('msme-tier-output');

  let tier = '';
  let desc = '';
  if (inv <= 250 && turn <= 1000) {
    tier = 'MICRO ENTERPRISE';
    desc = 'Qualifies under the April 2025 limits (Investment ≤ ₹2.5 Cr &amp; Turnover ≤ ₹10 Cr). Eligible for MUDRA loans &amp; 45-day Sec 43B(h) payment shield.';
  } else if (inv <= 2500 && turn <= 10000) {
    tier = 'SMALL ENTERPRISE';
    desc = 'Qualifies under the April 2025 limits (Investment ≤ ₹25 Cr &amp; Turnover ≤ ₹100 Cr). Protected under MSMED Act 45-day buyer payment mandate.';
  } else if (inv <= 12500 && turn <= 50000) {
    tier = 'MEDIUM ENTERPRISE';
    desc = 'Qualifies under the April 2025 limits (Investment ≤ ₹125 Cr &amp; Turnover ≤ ₹500 Cr). Eligible for government MSME credit guarantees.';
  } else {
    tier = 'ABOVE MSME CEILING';
    desc = 'Exceeds revised April 2025 MSME ceilings (₹125 Cr investment or ₹500 Cr turnover). Consider incorporating as a Private Limited Company.';
  }

  out.innerHTML = `
    <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase;">2025 Statutory Classification:</div>
    <div style="font-size:1.25rem; font-weight:800; margin:0.2rem 0;">${tier}</div>
    <div style="font-size:0.82rem; line-height:1.45;">${desc}</div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  calculateMsmeTier();
});

document.addEventListener('DOMContentLoaded', function() {
  var evalBtn = document.getElementById('btn-eval-matrix');
  if (evalBtn) evalBtn.addEventListener('click', function() { if (typeof evaluateProprietorshipMatrix === 'function') evaluateProprietorshipMatrix(); });
  ['msme-inv', 'msme-turn'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', function() { if (typeof calculateMsmeTier === 'function') calculateMsmeTier(); });
      el.addEventListener('change', function() { if (typeof calculateMsmeTier === 'function') calculateMsmeTier(); });
    }
  });
  var printBtn = document.getElementById('btn-print-summary');
  if (printBtn) printBtn.addEventListener('click', function() { window.print(); });
});
