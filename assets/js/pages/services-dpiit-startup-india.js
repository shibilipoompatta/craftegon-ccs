function evaluateDpiit2026() {
  const entity = document.getElementById('dp-entity').value;
  const track = document.getElementById('dp-track').value;
  const age = parseFloat(document.getElementById('dp-age').value) || 0;
  const turn = parseFloat(document.getElementById('dp-turn').value) || 0;
  const box = document.getElementById('dp-eval-output');

  box.style.display = 'block';

  if (entity === 'prop') {
    box.innerHTML = `
      <div style="color:#991B1B; background:#FEF2F2; padding:0.9rem; border-radius:6px; border:1px solid #FECACA;">
        <strong>Ineligible Entity Structure:</strong><br>
        Sole Proprietorships and Unregistered Partnerships cannot obtain DPIIT Startup Recognition under Notification G.S.R. 108(E). To qualify, incorporate as a <a href="/services/pvt-ltd-registration.html" style="color:#991B1B; font-weight:700; text-decoration:underline;">Private Limited Company</a>, <a href="/services/opc-registration.html" style="color:#991B1B; font-weight:700; text-decoration:underline;">OPC</a>, or <a href="/services/llp-registration.html" style="color:#991B1B; font-weight:700; text-decoration:underline;">LLP</a>.
      </div>
    `;
    return;
  }

  const maxAge = track === 'deep' ? 20 : 10;
  const maxTurn = track === 'deep' ? 300 : 200;

  if (age > maxAge || turn > maxTurn) {
    box.innerHTML = `
      <div style="color:#991B1B; background:#FEF2F2; padding:0.9rem; border-radius:6px; border:1px solid #FECACA;">
        <strong>Threshold Exceeded (${track === 'deep' ? 'Deep Tech' : 'Standard'} Track):</strong><br>
        Under G.S.R. 108(E), ${track === 'deep' ? 'Deep Tech' : 'Standard'} startups must be &le; <strong>${maxAge} years old</strong> with turnover &le; <strong>₹${maxTurn} Crore</strong> in every financial year since incorporation.
      </div>
    `;
    return;
  }

  let sec140Note = (entity === 'pvt' || entity === 'llp')
    ? '<span style="color:#065F46; font-weight:700;">ELIGIBLE FOR IMB FILING:</span> As a Pvt Ltd / LLP, you may separately apply to the Inter-Ministerial Board (IMB) for the 3-year 100% tax holiday under <strong>Section 140 of the Income-tax Act, 2025</strong>.'
    : '<span style="color:#92400E; font-weight:700;">DPIIT ONLY (NO SEC 140 TAX HOLIDAY):</span> While Registered Partnerships and Cooperative Societies qualify for DPIIT recognition under G.S.R. 108(E), <strong>Section 140 (formerly 80-IAC) is strictly limited to Pvt Ltd Companies &amp; LLPs</strong>.';

  box.innerHTML = `
    <div class="ccs-h3-sub">Eligible for DPIIT Startup Recognition (G.S.R. 108(E))</div>
    <ul style="margin:0 0 0.75rem 0; padding-left:1.25rem;">
      <li><strong>Track Qualified:</strong> ${track === 'deep' ? 'Deep Tech Startup (20-year / ₹300 Cr ceiling)' : 'Standard Startup (10-year / ₹200 Cr ceiling)'}.</li>
      <li><strong>Application Portal:</strong> File via <strong>NSWS (nsws.gov.in)</strong> with ₹0 Government Fee.</li>
      <li><strong>Section 140 Tax Holiday Status:</strong> ${sec140Note}</li>
      <li><strong>Unlocks Immediately:</strong> 80% Patent rebate, 50% Trademark rebate, GeM tender waivers &amp; SISFS/KSUM scheme access (subject to innovation verification).</li>
    </ul>
    <div style="font-size:0.75rem; color:var(--text-muted); border-top:1px solid var(--border-subtle); padding-top:0.5rem;">
      <em>Disclaimer: Automated eligibility check assumes genuine innovation/scalability and that the entity was NOT formed by splitting up or reconstruction of an existing business.</em>
    </div>
  `;
}

function updateSec140Planner() {
  const incYr = parseInt(document.getElementById('sec140-inc-yr').value, 10) || 2025;
  const offset = Math.min(8, Math.max(1, parseInt(document.getElementById('sec140-start-offset').value, 10) || 4));
  const out = document.getElementById('sec140-output');

  const y1 = incYr + offset - 1;
  const y2 = y1 + 1;
  const y3 = y1 + 2;
  const windowEnd = incYr + 9;

  out.innerHTML = `
    <div><strong>10-Year Eligibility Window:</strong> FY ${incYr}–${(incYr+1).toString().slice(-2)} to FY ${windowEnd}–${(windowEnd+1).toString().slice(-2)}</div>
    <div style="margin:0.4rem 0; font-size:1rem; font-weight:800; color:var(--navy-900);">Selected 3-Year Holiday: FY ${y1}–${(y1+1).toString().slice(-2)}, FY ${y2}–${(y2+1).toString().slice(-2)}, FY ${y3}–${(y3+1).toString().slice(-2)}</div>
    <div style="font-size:0.8rem; color:#047857;">✓ 100% deduction under <strong>Section 140 (Income-tax Act, 2025)</strong> requires valid IMB Certification. Note: MAT (14%) applies to corporate book profits during holiday years.</div>
  `;
}

function updateSchemeFinder() {
  const st = document.getElementById('scheme-stage').value;
  const out = document.getElementById('scheme-output');

  if (st === 'idea') {
    out.innerHTML = '<strong>Kerala Startup Mission (KSUM) Idea Grant:</strong> Up to <strong>₹3 Lakhs</strong> equity-free grant for PoC &amp; MVP prototyping (requires KSUM Unique ID &amp; entity incorporation before disbursal).<br><br><strong>Central SISFS (Grants Track):</strong> Up to ₹20 Lakhs via DPIIT-approved incubators for PoC validation.';
  } else if (st === 'prod') {
    out.innerHTML = '<strong>KSUM Productisation Grant:</strong> Financial assistance up to <strong>₹7 Lakhs – ₹10 Lakhs</strong> to convert validated prototypes into market-ready commercial products.<br><br><strong>Central SISFS (Debt/Convertible Track):</strong> Up to <strong>₹50 Lakhs</strong> for startups &le; 2 years old at application via approved incubators.';
  } else {
    out.innerHTML = '<strong>Credit Guarantee Scheme for Startups (CGSS):</strong> Collateral-free institutional debt backed by NCGTC guarantees.<br><br><strong>SIDBI Fund of Funds (FFS):</strong> Equity VC capital deployed via SEBI-registered AIFs.<br><br><strong>KSUM Scale-Up &amp; GeM Procurement:</strong> Direct state/central government tender participation without prior turnover bars.';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateSec140Planner();
  updateSchemeFinder();
});

document.addEventListener('DOMContentLoaded', function() {
  var evalBtn = document.getElementById('btn-eval-dpiit');
  if (evalBtn) evalBtn.addEventListener('click', function() { if (typeof evaluateDpiit2026 === 'function') evaluateDpiit2026(); });
  ['sec140-inc-yr', 'sec140-start-offset'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', function() { if (typeof updateSec140Planner === 'function') updateSec140Planner(); });
  });
  var schemeStage = document.getElementById('scheme-stage');
  if (schemeStage) schemeStage.addEventListener('change', function() { if (typeof updateSchemeFinder === 'function') updateSchemeFinder(); });
});
