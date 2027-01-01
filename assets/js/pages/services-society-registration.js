function evaluateSocietyStructure() {
  const members = document.getElementById('soc-members').value;
  const state = document.getElementById('soc-state').value;
  const funding = document.getElementById('soc-funding').value;
  const box = document.getElementById('soc-eval-output');

  box.style.display = 'block';

  if (members === 'less7') {
    box.innerHTML = `
      <div style="color:#991B1B; background:#FEF2F2; padding:0.85rem; border-radius:6px; border:1px solid #FECACA;">
        <strong>Minimum Member Threshold Not Met (Min. 7 Required):</strong><br>
        Both the Central 1860 Act and Section 4 of the Kerala Societies Registration Act, 2025 strictly require at least <strong>7 adult members</strong>. If your team has only 2 to 6 founders, we recommend incorporating a <a href="/services/section-8-registration.html" style="color:#991B1B; font-weight:700; text-decoration:underline;">Section 8 Non-Profit Company</a> (requires only 2 Directors &amp; 2 Shareholders).
      </div>
    `;
    return;
  }

  let stateLaw = '';
  if (state === 'kerala') stateLaw = '<strong>Kerala Societies Registration Act, 2025 (Act 14 of 2025)</strong> before the District Registrar (General). Requires 7 Indian citizens (&ge;18 yrs).';
  else if (state === 'tn') stateLaw = '<strong>Tamil Nadu Societies Registration Act, 1975</strong> before the District Registrar of Societies.';
  else if (state === 'ka') stateLaw = '<strong>Karnataka Societies Registration Act, 1960</strong> before the District Registrar of Societies.';
  else if (state === 'mh') stateLaw = '<strong>Dual Compliance:</strong> Registered under the 1860 Act AND mandatorily as a Public Trust under the <strong>Bombay Public Trusts Act, 1950</strong> before the Charity Commissioner.';
  else if (state === 'wb') stateLaw = '<strong>West Bengal Societies Registration Act, 1961</strong> (min. 7 General Body, 3 Executive Committee).';
  else stateLaw = '<strong>Central Societies Registration Act, 1860</strong> (or applicable State modification; All-India society needs 8 members from different states).';

  let fundingPlan = '';
  if (funding === 'fcra') {
    fundingPlan = '<li><strong>FCRA Compliance:</strong> Registration does not grant foreign funding permission. Requires 3-year active charitable track record + ₹15 Lakh spend for full FCRA (or project-specific Prior Permission) + mandatory <strong>SBI Main Branch, New Delhi</strong> FCRA bank account.</li>';
  } else if (funding === 'csr') {
    fundingPlan = '<li><strong>Grant &amp; Tax Plan:</strong> Apply for Entity PAN (Form 49A), NITI Aayog <strong>NGO Darpan Unique ID</strong>, Income Tax <strong>Form 10A (12AB &amp; 80G)</strong>, and MCA <strong>Form CSR-1</strong>.</li>';
  } else {
    fundingPlan = '<li><strong>Small Society Audit Exemption (Kerala):</strong> Under Section 18(3) of Kerala Act 14 of 2025, annual income under ₹1,00,000 allows internal audit by a non-governing-body member rather than a Chartered Accountant.</li>';
  }

  box.innerHTML = `
    <div class="ccs-h3-sub">Eligible for State Society Registration</div>
    <ul style="margin:0 0 0.75rem 0; padding-left:1.25rem;">
      <li><strong>Governing Legislation:</strong> ${stateLaw}</li>
      ${fundingPlan}
    </ul>
    <div style="font-size:0.75rem; color:var(--text-muted); border-top:1px solid var(--border-subtle); padding-top:0.5rem;">
      <em>Legal Note: Automated guidance does not replace state registrar scrutiny. Subordinate fee rules under Kerala Act 14 of 2025 remain subject to ongoing Department of Registration circulars.</em>
    </div>
  `;
}

function updateSocietyCalendar() {
  const st = document.getElementById('soc-cal-state').value;
  const out = document.getElementById('soc-cal-output');

  const data = {
    kerala: {
      title: 'Kerala Societies Registration Act, 2025 (Act 14 of 2025)',
      window: 'Within 21 days of Annual General Meeting (Section 19)',
      audit: 'Mandatory Chartered Accountant audit (Section 18(3)). Societies with annual income < ₹1,00,000 may audit via a non-governing-body member.',
      defaultNote: 'Five consecutive years of non-filing triggers statutory cancellation of registration.'
    },
    tn: {
      title: 'Tamil Nadu Societies Registration Act, 1975',
      window: 'Within 6 months of holding the Annual General Meeting',
      audit: 'Annual balance sheet, income & expenditure account, and annual report submitted with receipts-scaled fees (₹100–₹600).',
      defaultNote: 'Defunct societies risk removal from the Register under Section 44.'
    },
    ka: {
      title: 'Karnataka Societies Registration Act, 1960',
      window: 'Within 14 days of holding the Annual General Meeting',
      audit: 'Annual list of Governing Body members & audited accounts; fee is ₹100 per ₹10 Lakhs (or part) of income/expenditure.',
      defaultNote: 'Timely AGM and District Registrar filing prevents penalty under Section 13.'
    },
    mh: {
      title: 'Maharashtra (1860 Act + Bombay Public Trusts Act, 1950)',
      window: 'Within 14 days (1860 Act) + Annual Audited Accounts within 6 months of FY close to Charity Commissioner',
      audit: 'Mandatory CA audit & Schedule VIII/IX submissions under the BPTA framework.',
      defaultNote: 'Governing Body changes require timely Change Reports under Section 22 of BPTA.'
    },
    wb: {
      title: 'West Bengal Societies Registration Act, 1961',
      window: 'Within 30 days of Annual General Meeting',
      audit: 'Audited balance sheet and annual Managing Committee list filed with WB Registrar of Firms & Societies.',
      defaultNote: 'Mandatory annual compliance to avoid striking off under Section 25.'
    },
    delhi: {
      title: 'Delhi / Central Societies Registration Act, 1860',
      window: 'Within 14 days of Annual General Meeting (Section 4)',
      audit: 'Annual list of Governing Body names, addresses, and occupations filed with the Registrar of Societies. Audit governed by Bye-laws & Income Tax Act.',
      defaultNote: 'Check specific state modifications where adopted by UTs or states.'
    }
  };

  const item = data[st] || data.kerala;
  out.innerHTML = `
    <div style="font-weight:800; font-size:1rem; margin-bottom:0.4rem;">${item.title}</div>
    <div><strong>Annual Return Window:</strong> ${item.window}</div>
    <div><strong>Audit Mandate:</strong> ${item.audit}</div>
    <div style="margin-top:0.4rem; font-size:0.8rem; opacity:0.9;"><em>Compliance Risk: ${item.defaultNote}</em></div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  updateSocietyCalendar();
});

document.addEventListener('DOMContentLoaded', function() {
  var btn = document.getElementById('btn-eval-society');
  if (btn) btn.addEventListener('click', function() { if (typeof evaluateSocietyStructure === 'function') evaluateSocietyStructure(); });
  var state = document.getElementById('soc-cal-state');
  if (state) state.addEventListener('change', function() { if (typeof updateSocietyCalendar === 'function') updateSocietyCalendar(); });
});
