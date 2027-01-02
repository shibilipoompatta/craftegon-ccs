function evaluateSection8Eligibility() {
  const obj = document.getElementById('diag-object').value;
  const count = parseInt(document.getElementById('diag-promoters').value, 10) || 2;
  const res = document.getElementById('diag-sec8-result');

  if (obj === 'DIVIDEND_SHARING') {
    res.innerHTML = `<strong>Ineligible:</strong> Section 8(1)(c) strictly prohibits dividend distribution to members. Entities proposing to distribute dividends must incorporate as a standard Private Limited Company.`;
    res.style.borderColor = '#EF4444';
    res.style.background = '#FEF2F2';
  } else if (obj === 'COMMERCIAL_PROFIT') {
    res.innerHTML = `<strong>Restricted:</strong> Purely commercial trading or manufacturing ventures cannot have Section 8 status as their primary object. Commercial activities must be ancillary to a core charitable or social purpose.`;
    res.style.borderColor = '#F59E0B';
    res.style.background = '#FFFBEB';
  } else if (count < 2) {
    res.innerHTML = `<strong>Promoter Requirement:</strong> Minimum 2 promoters/directors required for a private non-profit company (minimum 7 for a public non-profit company).`;
    res.style.borderColor = '#F59E0B';
    res.style.background = '#FFFBEB';
  } else {
    res.innerHTML = `<strong>Eligible for Section 8:</strong> Satisfies statutory non-profit criteria under Section 8(1)(a) with ${count} promoters. Qualifies for integrated SPICe+ Part B licensing under Rule 19.`;
    res.style.borderColor = '#10B981';
    res.style.background = '#ECFDF5';
  }
}

function determineLicensingRoute() {
  const status = document.getElementById('route-entity-status').value;
  const res = document.getElementById('route-licensing-result');

  if (status === 'NEW_INCORP') {
    res.innerHTML = `<strong>Applicable Statutory Route:</strong> Rule 19 (SPICe+ Part B).<br><span style="font-size: 0.8rem; color: var(--text-muted);">Licence is integrated into SPICe+. Form INC-12 is NOT required. No newspaper notice needed.</span>`;
  } else {
    res.innerHTML = `<strong>Applicable Statutory Route:</strong> Rule 20 (Form INC-12).<br><span style="font-size: 0.8rem; color: var(--text-muted);">Application submitted to Regional Director. Requires public notice in Form INC-26 in 2 newspapers (English & vernacular) and service to IT Department.</span>`;
  }
}

document.addEventListener('DOMContentLoaded', function() {
  ['diag-object', 'diag-promoters'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', function() { if (typeof evaluateSection8Eligibility === 'function') evaluateSection8Eligibility(); });
      el.addEventListener('input', function() { if (typeof evaluateSection8Eligibility === 'function') evaluateSection8Eligibility(); });
    }
  });
  var routeEl = document.getElementById('route-entity-status');
  if (routeEl) routeEl.addEventListener('change', function() { if (typeof determineLicensingRoute === 'function') determineLicensingRoute(); });
  if (typeof evaluateSection8Eligibility === 'function') evaluateSection8Eligibility();
  if (typeof determineLicensingRoute === 'function') determineLicensingRoute();
});
