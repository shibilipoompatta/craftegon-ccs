function switchTab(tab) {
  document.querySelectorAll('.search-tab-btn').forEach(btn => { btn.classList.remove('active'); btn.setAttribute('aria-selected', 'false'); });
  document.querySelectorAll('.search-tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  document.getElementById('tab-' + tab).setAttribute('aria-selected', 'true');
  document.getElementById('panel-' + tab).classList.add('active');
}
function populateSearch(type, query) {
  const input = document.getElementById(type + '-query') || document.getElementById(type === 'company' ? 'company-query' : type + '-query');
  if (input) { input.value = query; input.form?.requestSubmit(); }
}

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.search-tab-btn[data-tab]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof switchTab === 'function') switchTab(this.getAttribute('data-tab'));
    });
  });
  var cForm = document.getElementById('company-search-form');
  if (cForm) cForm.addEventListener('submit', function(e) { if (typeof executeCompanySearch === 'function') executeCompanySearch(e); });
  var tForm = document.getElementById('tm-search-form');
  if (tForm) tForm.addEventListener('submit', function(e) { if (typeof executeTrademarkSearch === 'function') executeTrademarkSearch(e); });
  var gForm = document.getElementById('gstin-search-form');
  if (gForm) gForm.addEventListener('submit', function(e) { if (typeof executeGstinSearch === 'function') executeGstinSearch(e); });
  document.querySelectorAll('.preset-chip-btn[data-search-query]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var t = this.getAttribute('data-search-type');
      var q = this.getAttribute('data-search-query');
      if (typeof populateSearch === 'function') populateSearch(t, q);
    });
  });
});
