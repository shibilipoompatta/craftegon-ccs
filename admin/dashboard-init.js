document.addEventListener('DOMContentLoaded', function() {
  var tabCases = document.getElementById('tab-nav-cases');
  if (tabCases) tabCases.addEventListener('click', function() { if (typeof switchAdminSection === 'function') switchAdminSection('cases'); });
  var tabServices = document.getElementById('tab-nav-services');
  if (tabServices) tabServices.addEventListener('click', function() { if (typeof switchAdminSection === 'function') switchAdminSection('services'); });
  var tabLeads = document.getElementById('tab-nav-leads');
  if (tabLeads) tabLeads.addEventListener('click', function() { if (typeof switchAdminSection === 'function') switchAdminSection('leads'); });

  var refreshCases = document.getElementById('btn-refresh-cases');
  if (refreshCases) refreshCases.addEventListener('click', function() { if (typeof loadAdminCases === 'function') loadAdminCases(); });
  var refreshLeads = document.getElementById('btn-refresh-leads');
  if (refreshLeads) refreshLeads.addEventListener('click', function() { if (typeof loadAdminLeads === 'function') loadAdminLeads(); });

  var searchCases = document.getElementById('search-cases');
  if (searchCases) searchCases.addEventListener('input', function() { if (typeof filterAdminCases === 'function') filterAdminCases(); });
  var filterStatus = document.getElementById('filter-case-status');
  if (filterStatus) filterStatus.addEventListener('change', function() { if (typeof filterAdminCases === 'function') filterAdminCases(); });

  ['btn-close-case-modal', 'btn-cancel-case-modal'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', function() { if (typeof closeCaseModal === 'function') closeCaseModal(); });
  });

  var caseForm = document.getElementById('case-manage-form');
  if (caseForm) caseForm.addEventListener('submit', function(e) { if (typeof handleCaseUpdateSubmit === 'function') handleCaseUpdateSubmit(e); });
});
