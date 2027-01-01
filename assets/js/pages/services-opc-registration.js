function checkOPCEligibility() {
  const citizenship = document.getElementById('diag-citizenship').value;
  const existingOPC = document.getElementById('diag-existing-opc').value;
  const businessType = document.getElementById('diag-business-type').value;
  const res = document.getElementById('diag-eligibility-result');

  if (citizenship === 'FOREIGN') {
    res.innerHTML = `<strong>Ineligible:</strong> Foreign nationals/citizens cannot incorporate an OPC in India under Rule 3. You may incorporate a standard Private Limited Company instead.`;
    res.style.borderColor = '#EF4444';
    res.style.background = '#FEF2F2';
  } else if (existingOPC === 'YES') {
    res.innerHTML = `<strong>Rule 3(2) Restriction:</strong> A natural person cannot be a member of more than 1 OPC simultaneously. You must convert or exit your existing OPC before forming a new one.`;
    res.style.borderColor = '#F59E0B';
    res.style.background = '#FFFBEB';
  } else if (businessType === 'SECTION_8') {
    res.innerHTML = `<strong>Rule 3(5) Prohibition:</strong> An OPC cannot be incorporated for charitable / non-profit Section 8 objects.`;
    res.style.borderColor = '#EF4444';
    res.style.background = '#FEF2F2';
  } else if (businessType === 'NBFC') {
    res.innerHTML = `<strong>Rule 3(6) Prohibition:</strong> An OPC is statutorily prohibited from non-banking financial investment activities, including investing in corporate securities.`;
    res.style.borderColor = '#EF4444';
    res.style.background = '#FEF2F2';
  } else {
    const nriNote = citizenship === 'INDIAN_NRI' ? ' (Eligible under amended 2021 NRI provisions)' : '';
    res.innerHTML = `<strong>Eligibility Confirmed:</strong> You meet all statutory requirements under Rule 3 to incorporate an OPC${nriNote}.`;
    res.style.borderColor = '#10B981';
    res.style.background = '#ECFDF5';
  }
}

function simulateNomineeTimeline() {
  const eventType = document.getElementById('sim-event-type').value;
  const res = document.getElementById('sim-timeline-result');

  if (eventType === 'VOLUNTARY_CHANGE') {
    res.innerHTML = `<strong>Action:</strong> Member gives written notice of new nominee to company.<br><strong>ROC Compliance:</strong> Company files <strong>Form INC-4</strong> with ROC within <strong>30 days</strong> of notice. Does not require MOA alteration.`;
  } else if (eventType === 'NOMINEE_WITHDRAWAL') {
    res.innerHTML = `<strong>Action:</strong> Nominee delivers written notice of withdrawal.<br><strong>Member Window:</strong> Member must nominate replacement within <strong>15 days</strong>.<br><strong>ROC Compliance:</strong> Company files <strong>Form INC-4</strong> within <strong>30 days</strong> of withdrawal notice.`;
  } else {
    res.innerHTML = `<strong>Action:</strong> Nominee automatically becomes sole member upon death/incapacity.<br><strong>Immediate Filing:</strong> Company files <strong>Form INC-4</strong> within <strong>30 days</strong> reporting transmission.<br><strong>Subsequent Requirement:</strong> New member must appoint a new nominee within <strong>15 days</strong> and file a second Form INC-4.`;
  }
}

document.addEventListener('DOMContentLoaded', function() {
  ['diag-citizenship', 'diag-existing-opc', 'diag-business-type'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', function() { if (typeof checkOPCEligibility === 'function') checkOPCEligibility(); });
  });
  var simEvent = document.getElementById('sim-event-type');
  if (simEvent) simEvent.addEventListener('change', function() { if (typeof simulateNomineeTimeline === 'function') simulateNomineeTimeline(); });
  if (typeof checkOPCEligibility === 'function') checkOPCEligibility();
  if (typeof simulateNomineeTimeline === 'function') simulateNomineeTimeline();
});
