document.addEventListener('DOMContentLoaded', function () {
  var select = document.getElementById('ppc-annual-compliance-service-tier');
  var btn = document.getElementById('ppc-retainer-checkout-btn');
  if (!select || !btn) return;
  var tierMap = {
    'small-14999': { id: 'retainer-annual-small', label: 'Request Scoped Retainer Invoice (₹15,000)' },
    'active-24999': { id: 'retainer-annual-active', label: 'Request Scoped Retainer Invoice (₹25,000)' },
    'dual-39999': { id: 'retainer-annual-dual', label: 'Request Scoped Retainer Invoice (₹40,000)' },
    'backlog-condonation': { id: 'retainer-annual-small', label: 'Request Custom Backlog Compliance Scope' }
  };
  function syncTier() {
    var meta = tierMap[select.value] || tierMap['small-14999'];
    btn.setAttribute('data-checkout-tier', meta.id);
    var span = btn.querySelector('span');
    if (span) span.textContent = meta.label;
  }
  select.addEventListener('change', syncTier);
  syncTier();
});
