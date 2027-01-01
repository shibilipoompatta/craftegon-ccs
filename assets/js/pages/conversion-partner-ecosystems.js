    function switchPartnerTab(tab) {
      document.querySelectorAll('.partner-tab-btn').forEach(btn => { btn.classList.remove('active'); btn.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.partner-tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById('tab-' + tab).classList.add('active');
      document.getElementById('tab-' + tab).setAttribute('aria-selected', 'true');
      document.getElementById('panel-' + tab).classList.add('active');
    }

    const BANK_NAMES = { hdfc: 'HDFC Bank', icici: 'ICICI Bank', axis: 'Axis Bank', kotak: 'Kotak Mahindra Bank', yes: 'Yes Bank', indusind: 'IndusInd Bank', au: 'AU Small Finance Bank', sib: 'South Indian Bank', dbs: 'DBS Bank' };
    const MARKETPLACE_TYPES = { amazon: 'marketplace-amazon', flipkart: 'marketplace-flipkart', swiggy: 'marketplace-swiggy', blinkit: 'marketplace-blinkit', zepto: 'marketplace-zepto', bigbasket: 'marketplace-bigbasket' };

    function openBankOnboarding(bank) {
      switchPartnerTab('resolutions');
      const bankNameInput = document.getElementById('bank-name');
      if (bankNameInput && BANK_NAMES[bank]) {
        bankNameInput.value = BANK_NAMES[bank];
      }
      const resType = document.getElementById('resolution-type');
      if (resType) resType.value = 'bank-account';
    }

    function openMarketplaceOnboarding(platform) {
      switchPartnerTab('resolutions');
      const resType = document.getElementById('resolution-type');
      if (resType && MARKETPLACE_TYPES[platform]) {
        resType.value = MARKETPLACE_TYPES[platform];
      }
    }

    function generateResolution(e) {
      e.preventDefault();
      const type = document.getElementById('resolution-type').value;
      const company = document.getElementById('company-name').value.trim();
      const cin = document.getElementById('cin').value.trim();
      const meetingDate = document.getElementById('meeting-date').value;
      const authorized = document.getElementById('authorized-persons').value.trim();
      const bank = document.getElementById('bank-name').value.trim();
      const purpose = document.getElementById('account-purpose').value.trim();

      const formattedDate = new Date(meetingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
      const authorizedList = authorized.split(',').map((n, i) => `${i+1}. ${n.trim()}`).join('\n');

      const templates = {
        'bank-account': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT pursuant to the provisions of Section 179(3) of the Companies Act, 2013 and the Articles of Association of the Company, consent of the Board be and is hereby accorded to open a Current Account in the name of the Company with ${bank} for the purpose of ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized jointly/severally to operate the said account, sign cheques, issue instructions, and execute all documents, deeds, and writings as may be required by the Bank from time to time:

${authorizedList}

RESOLVED FURTHER THAT the Common Seal of the Company, if required, be affixed in accordance with the Articles of Association.

RESOLVED FURTHER THAT a certified true copy of this resolution be furnished to ${bank} for their records.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'bank-signatory': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to add/remove the following authorized signatories for the Company's Current Account(s) maintained with ${bank}:

ADDITIONS:
${authorizedList}

REMOVALS:
[Names of signatories to be removed]

RESOLVED FURTHER THAT the updated list of authorized signatories with their specimen signatures be submitted to the Bank for updating their records.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'payment-gateway': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT pursuant to Section 179(3) of the Companies Act, 2013, consent of the Board be and is hereby accorded to integrate ${bank} Payment Gateway for receiving online payments through the Company's website/mobile application for the purpose of ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Merchant Agreement, API integration documents, and all other agreements/documents with ${bank}:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with all applicable laws including the Payment and Settlement Systems Act, 2007, RBI Master Directions on Payment Aggregators/Gateways, and data localization requirements.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'marketplace-amazon': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to authorize the Company to register as a Seller on Amazon India (Amazon Seller Central) for the purpose of selling products under the category ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Amazon Services Business Solutions Agreement, provide GSTIN, PAN, Bank Account details, and complete all onboarding formalities:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with Amazon's policies, applicable GST laws, and Consumer Protection (E-Commerce) Rules, 2020.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'marketplace-flipkart': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to authorize the Company to register as a Seller on Flipkart (Flipkart Seller Hub) for the purpose of selling products under the category ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Flipkart Seller Agreement, provide GSTIN, PAN, Brand Authorization, and complete all onboarding formalities:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with Flipkart's policies, applicable GST laws, and Consumer Protection (E-Commerce) Rules, 2020.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'marketplace-swiggy': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to authorize the Company to register as a Restaurant/Store Partner on Swiggy Platform for the purpose of ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Swiggy Partner Agreement, provide FSSAI License, GSTIN, PAN, Bank Account details, and complete all onboarding formalities:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with Swiggy's policies, FSSAI regulations, and applicable food safety laws.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'marketplace-blinkit': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to authorize the Company to register as a Seller/Dark Store Partner on Blinkit (Quick Commerce Platform) for the purpose of ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Blinkit Partner Agreement, provide GSTIN, PAN, FSSAI License (if applicable), and complete all onboarding formalities:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with Blinkit's operational guidelines, cold chain requirements, and SLA frameworks.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'marketplace-zepto': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to authorize the Company to register as a Seller on Zepto Platform for the purpose of ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Zepto Seller Agreement, provide Brand Authorization Letter, GSTIN, PAN, and complete all onboarding formalities:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with Zepto's quality standards, pricing policies, and delivery SLAs.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'marketplace-bigbasket': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to authorize the Company to register as a Marketplace Seller on BigBasket (Tata Digital) for the purpose of ${purpose}.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the BigBasket Seller Agreement, provide Tata Vendor Registration, GSTIN, PAN, FSSAI License, and complete all onboarding formalities:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with Tata Digital's vendor code of conduct, quality assurance protocols, and packaging norms.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'gst-registration': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to apply for Goods and Services Tax (GST) Registration for the Company in the State(s) of operation.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to sign and submit the GST REG-01 application, provide all supporting documents, and respond to any queries from the GST Department:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with all provisions of the CGST Act, 2017, SGST Act, and IGST Act including timely filing of returns.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'import-export': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT consent of the Board be and is hereby accorded to apply for Import Export Code (IEC) from the Directorate General of Foreign Trade (DGFT).

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to sign and submit the ANF-2A application, provide digital signature, and complete all formalities for IEC allotment:

${authorizedList}

RESOLVED FURTHER THAT the Company shall comply with the Foreign Trade Policy, FEMA 1999, and all customs regulations for import/export operations.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'borrowing': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT pursuant to Section 179(3)(c) and 180(1)(c) of the Companies Act, 2013, consent of the Board be and is hereby accorded to borrow monies from ${bank} up to an aggregate amount of ₹${purpose} (Rupees ${purpose} Only) by way of Working Capital / Term Loan / Credit Facility.

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Loan Agreement, Hypothecation Deed, Mortgage Documents, Personal Guarantees, and all security documents:

${authorizedList}

RESOLVED FURTHER THAT the Common Seal of the Company, if required, be affixed in accordance with the Articles of Association.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`,

        'investment': `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${company.toUpperCase()} (CIN: ${cin}) HELD ON ${formattedDate}

"RESOLVED THAT pursuant to Section 179(3)(e) and 186 of the Companies Act, 2013, consent of the Board be and is hereby accorded to make inter-corporate loan / investment in / provide guarantee or security to ${bank} up to an aggregate amount of ₹${purpose} (Rupees ${purpose} Only).

RESOLVED FURTHER THAT the following Directors/Officials be and are hereby authorized to execute the Loan Agreement / Investment Agreement / Guarantee Documents:

${authorizedList}

RESOLVED FURTHER THAT the investment/loan is within the limits prescribed under Section 186(2) / prior shareholder approval has been obtained under Section 186(3) where applicable.

Certified True Copy
For ${company}

________________________
Director / Authorized Signatory
DIN: ________________
Date: ${formattedDate}`
      };

      const template = templates[type] || templates['bank-account'];
      const output = document.getElementById('generated-resolution');
      output.textContent = `DRAFT TEMPLATE: REVIEW REQUIRED\n\n${template}`;
      output.style.display = 'block';
      output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Set default meeting date to today
    document.addEventListener('DOMContentLoaded', () => {
      const today = new Date().toISOString().split('T')[0];
      const meetingDateInput = document.getElementById('meeting-date');
      if (meetingDateInput) meetingDateInput.value = today;
    });

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.partner-tab-btn[data-partner-tab]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof switchPartnerTab === 'function') switchPartnerTab(this.getAttribute('data-partner-tab'));
    });
  });
  document.querySelectorAll('[data-bank-onboard]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof openBankOnboarding === 'function') {
        openBankOnboarding(this.getAttribute('data-bank-onboard'));
        var panel = document.getElementById('panel-resolutions');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var companyInput = document.getElementById('company-name');
        if (companyInput) companyInput.focus({ preventScroll: true });
      }
    });
  });
  document.querySelectorAll('[data-marketplace-onboard]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof openMarketplaceOnboarding === 'function') {
        openMarketplaceOnboarding(this.getAttribute('data-marketplace-onboard'));
        var panel = document.getElementById('panel-resolutions');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var companyInput = document.getElementById('company-name');
        if (companyInput) companyInput.focus({ preventScroll: true });
      }
    });
  });
  try {
    var params = new URLSearchParams(window.location.search);
    var requestedTab = params.get('tab') || (window.location.hash ? window.location.hash.replace('#', '') : '');
    if (requestedTab && document.getElementById('tab-' + requestedTab) && typeof switchPartnerTab === 'function') {
      switchPartnerTab(requestedTab);
    }
  } catch (err) {}
  var form = document.getElementById('resolution-form') || document.querySelector('.resolution-form');
  if (form) {
    form.addEventListener('submit', function(e) {
      if (typeof generateResolution === 'function') generateResolution(e);
    });
  }
});
