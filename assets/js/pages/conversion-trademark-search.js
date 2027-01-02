async function executeTrademarkSearch() {
  const queryInput = document.getElementById('brand-query');
  const classSelect = document.getElementById('trademark-class');
  const resultsDiv = document.getElementById('search-results');
  const resultText = document.getElementById('result-text');
  if (!queryInput || !resultsDiv || !resultText) return;
  const query = queryInput.value.trim();
  if (!query || query.length < 2) { alert("Please enter a brand name or wordmark of at least 2 characters."); return; }
  let classNum = null;
  if (classSelect && classSelect.value !== 'all') { const match = classSelect.value.match(/\d+/); if (match) classNum = parseInt(match[0], 10); }
  resultsDiv.style.display = 'block';
  resultText.textContent = 'Querying trademark clearance benchmarks and regulatory status...';
  try {
    const url = `/api/v1/regulatory/trademark/search?query=${encodeURIComponent(query)}${classNum ? '&class=' + classNum : ''}`;
    const res = await fetch(url);
    const data = await res.json();
    resultText.textContent = '';
    if (!data.success || !data.result) {
      const errDiv = document.createElement('div'); errDiv.style.color = '#dc2626'; errDiv.textContent = data.message || 'Error executing trademark clearance search.'; resultText.appendChild(errDiv); return;
    }
    const r = data.result;
    const container = document.createElement('div'); container.style.cssText = 'padding: 0.5rem 0; line-height: 1.6;';
    const badge = document.createElement('div');
    if (r.execution_status === 'VERIFIED_BENCHMARK_MATCH') { badge.style.cssText = 'display: inline-block; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; color: #991b1b; background: #fee2e2; padding: 4px 10px; border-radius: 4px; margin-bottom: 0.75rem;'; badge.textContent = 'Prior Registered Mark Found in Verified Benchmarks'; } else { badge.style.cssText = 'display: inline-block; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; color: #b45309; background: #fef3c7; padding: 4px 10px; border-radius: 4px; margin-bottom: 0.75rem;'; badge.textContent = 'Official Registry Clearance: Manual Lookup Required'; }
    container.appendChild(badge);
    const markHeading = document.createElement('div'); markHeading.style.cssText = 'font-weight: 600; color: var(--text-dark); margin-bottom: 0.5rem;'; markHeading.textContent = `Analyzed Wordmark: ${r.query.wordmark} (${r.query.nice_class_description})`; container.appendChild(markHeading);
    if (r.benchmark_records && r.benchmark_records.length > 0) {
      const table = document.createElement('table'); table.style.cssText = 'width: 100%; border-collapse: collapse; margin-bottom: 1rem; font-size: 0.85rem;';
      const thead = document.createElement('thead'); thead.innerHTML = '<tr style="background: #f1f5f9; text-align: left;"><th style="padding: 6px 10px; border: 1px solid #cbd5e1;">Mark</th><th style="padding: 6px 10px; border: 1px solid #cbd5e1;">Class</th><th style="padding: 6px 10px; border: 1px solid #cbd5e1;">Proprietor</th><th style="padding: 6px 10px; border: 1px solid #cbd5e1;">Status</th><th style="padding: 6px 10px; border: 1px solid #cbd5e1;">App No.</th></tr>'; table.appendChild(thead);
      const tbody = document.createElement('tbody'); r.benchmark_records.forEach(bm => { const tr = document.createElement('tr'); const tdMark = document.createElement('td'); tdMark.style.cssText = 'padding: 6px 10px; border: 1px solid #cbd5e1; font-weight: 600;'; tdMark.textContent = bm.wordmark; const tdClass = document.createElement('td'); tdClass.style.cssText = 'padding: 6px 10px; border: 1px solid #cbd5e1;'; tdClass.textContent = `Class ${bm.class}`; const tdProp = document.createElement('td'); tdProp.style.cssText = 'padding: 6px 10px; border: 1px solid #cbd5e1;'; tdProp.textContent = bm.proprietor; const tdStatus = document.createElement('td'); tdStatus.style.cssText = 'padding: 6px 10px; border: 1px solid #cbd5e1; color: #166534; font-weight: 600;'; tdStatus.textContent = bm.status; const tdApp = document.createElement('td'); tdApp.style.cssText = 'padding: 6px 10px; border: 1px solid #cbd5e1;'; tdApp.textContent = bm.application_number; tr.appendChild(tdMark); tr.appendChild(tdClass); tr.appendChild(tdProp); tr.appendChild(tdStatus); tr.appendChild(tdApp); tbody.appendChild(tr); }); table.appendChild(tbody); container.appendChild(table);
    }
    const regStatus = document.createElement('div'); regStatus.style.cssText = 'background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 1rem; margin-bottom: 1rem;';
    const regTitle = document.createElement('h5'); regTitle.style.cssText = 'margin: 0 0 0.5rem 0; font-size: 0.9rem; color: var(--text-dark);'; regTitle.textContent = 'Official Trade Marks Registry Verification Workflow:'; regStatus.appendChild(regTitle);
    const regNote = document.createElement('p'); regNote.style.cssText = 'margin: 0 0 0.5rem 0; font-size: 0.825rem; color: #475569;'; regNote.textContent = r.official_registry_status.access_restriction; regStatus.appendChild(regNote);
    const recAction = document.createElement('p'); recAction.style.cssText = 'margin: 0 0 0.75rem 0; font-size: 0.825rem; color: #334155; font-weight: 500;'; recAction.textContent = r.official_registry_status.recommended_action; regStatus.appendChild(recAction);
    const officialLink = document.createElement('a'); officialLink.href = r.official_registry_status.portal_url; officialLink.target = '_blank'; officialLink.rel = 'noopener noreferrer'; officialLink.style.cssText = 'display: inline-block; background: var(--brand-gold); color: #ffffff; padding: 6px 14px; border-radius: 4px; text-decoration: none; font-size: 0.825rem; font-weight: 600;'; officialLink.textContent = 'Open Official IP India Public Search Portal →'; regStatus.appendChild(officialLink);
    container.appendChild(regStatus);
    const disclaimer = document.createElement('p'); disclaimer.style.cssText = 'font-size: 0.785rem; color: var(--text-secondary); font-style: italic; margin: 0; line-height: 1.5;'; disclaimer.textContent = r.legal_disclaimer; container.appendChild(disclaimer);
    resultText.appendChild(container);
  } catch (netErr) {
    resultText.textContent = '';
    const fallback = document.createElement('div'); fallback.style.cssText = 'color: #334155; font-size: 0.85rem;';
    const markInfo = document.createElement('p'); markInfo.style.cssText = 'font-weight: 600; margin: 0 0 0.5rem 0;'; markInfo.textContent = `Analyzed Wordmark: ${query}`; fallback.appendChild(markInfo);
    const disclaim = document.createElement('p'); disclaim.style.cssText = 'color: var(--text-secondary); font-size: 0.8rem; margin: 0 0 0.75rem 0;'; disclaim.textContent = 'Notice: No official trademark registry search was performed. Public online portals cannot execute certified clearance without manual registry inspection.'; fallback.appendChild(disclaim);
    const portalNote = document.createElement('p'); portalNote.style.cssText = 'margin: 0 0 0.5rem 0; font-size: 0.825rem;'; portalNote.textContent = 'Please verify official mark availability directly at the official IP India Trade Marks Registry portal: ';
    const link = document.createElement('a'); link.href = 'https://ipindiaservices.gov.in/tmrpublicsearch/'; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.style.cssText = 'color: var(--brand-gold); font-weight: 600; text-decoration: underline;'; link.textContent = 'https://ipindiaservices.gov.in/tmrpublicsearch/'; portalNote.appendChild(link); fallback.appendChild(portalNote);
    resultText.appendChild(fallback);
  }
}
function simulateSearch() { executeTrademarkSearch(); }

document.addEventListener('DOMContentLoaded', function() {
  var btn = document.getElementById('search-btn');
  if (btn) {
    btn.addEventListener('click', function() {
      if (typeof executeTrademarkSearch === 'function') executeTrademarkSearch();
    });
  }
});
