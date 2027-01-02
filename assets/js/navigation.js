/**
 * ==========================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - GLOBAL NAVIGATION & LAYOUT INJECTOR
 * ==========================================================================
 */

function ensureSearchScriptsLoaded() {
  return new Promise((resolve) => {
    let indexReady = typeof window.CRAFTEGON_SERVICE_CATALOG !== 'undefined';
    let engineReady = typeof window.CraftEgonSearch !== 'undefined';

    if (indexReady && engineReady) {
      resolve();
      return;
    }

    let loadedCount = 0;
    const checkComplete = () => {
      loadedCount++;
      if (loadedCount >= 2 || (window.CraftEgonSearch && window.CRAFTEGON_SERVICE_CATALOG)) {
        resolve();
      }
    };

    if (!indexReady && !document.getElementById('craftegon-search-index-script')) {
      const idxScript = document.createElement('script');
      idxScript.id = 'craftegon-search-index-script';
      idxScript.src = '/assets/js/search-index.js';
      idxScript.onload = checkComplete;
      idxScript.onerror = checkComplete;
      document.head.appendChild(idxScript);
    } else {
      checkComplete();
    }

    if (!engineReady && !document.getElementById('craftegon-service-search-script')) {
      const engineScript = document.createElement('script');
      engineScript.id = 'craftegon-service-search-script';
      engineScript.src = '/assets/js/service-search.js';
      engineScript.onload = checkComplete;
      engineScript.onerror = checkComplete;
      document.head.appendChild(engineScript);
    } else {
      checkComplete();
    }
  });
}

function scheduleSearchHydration(callback) {
  if (typeof window.CRAFTEGON_SERVICE_CATALOG !== 'undefined' && typeof window.CraftEgonSearch !== 'undefined') {
    callback();
    return;
  }
  let fired = false;
  const trigger = () => {
    if (fired) return;
    fired = true;
    ensureSearchScriptsLoaded().then(callback);
  };
  const inputs = document.querySelectorAll('.header-search-input, .mobile-search-input, .unified-search-input, #universal-search-input, #home-front-search-input');
  inputs.forEach((el) => {
    el.addEventListener('focus', trigger, { once: true, passive: true });
    el.addEventListener('pointerenter', trigger, { once: true, passive: true });
    el.addEventListener('touchstart', trigger, { once: true, passive: true });
  });
  const armIdleHydrate = () => setTimeout(() => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(trigger, { timeout: 2000 });
    else trigger();
  }, 4200);
  if (document.readyState === 'complete') armIdleHydrate();
  else window.addEventListener('load', armIdleHydrate, { once: true });
}

document.addEventListener("DOMContentLoaded", async function () {
  // 0. Ensure Central Configuration is loaded
  if (!window.CRAFTEGON_CONFIG && !document.getElementById("craftegon-config-script")) {
    const configScript = document.createElement("script");
    configScript.id = "craftegon-config-script";
    configScript.src = "/assets/js/config.js";
    document.head.appendChild(configScript);
  }

  // Defer optional attribution, checkout & pixel trackers slightly past initial paint
  const loadSecondaryModules = () => {
    if (!window.CraftegonAttribution && !document.getElementById("craftegon-attribution-script")) {
      const attrScript = document.createElement("script");
      attrScript.id = "craftegon-attribution-script";
      attrScript.src = "/assets/js/attribution.js";
      document.head.appendChild(attrScript);
    }
    if (!window.CraftegonCheckout && !document.getElementById("craftegon-checkout-script")) {
      const chkScript = document.createElement("script");
      chkScript.id = "craftegon-checkout-script";
      chkScript.src = "/assets/js/checkout.js";
      document.head.appendChild(chkScript);
    }
    if (!window.CraftegonPixels && !document.getElementById("craftegon-pixels-script")) {
      const pixScript = document.createElement("script");
      pixScript.id = "craftegon-pixels-script";
      pixScript.src = "/assets/js/campaign-pixels.js";
      document.head.appendChild(pixScript);
    }
  };
  if (document.readyState === 'complete') setTimeout(loadSecondaryModules, 4500);
  else window.addEventListener('load', () => setTimeout(loadSecondaryModules, 4500), { once: true });

  // Ensure main landmark has id="main-content" for accessibility skip link
  const mainEl = document.querySelector("main");
  if (mainEl && !mainEl.id) {
    mainEl.id = "main-content";
  }

  // Defer full-document <a> rewrite out of critical DOMContentLoaded frame
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(preserveConversionContext, { timeout: 1500 });
  } else {
    setTimeout(preserveConversionContext, 0);
  }
  injectServiceDiscoveryReciprocal();
  injectContextualReturnTrail();

  // 1. Load and inject Navbar with graceful fallback (Skips fetch if pre-rendered)
  const navContainer = document.getElementById("global-navbar") || document.getElementById("global-header");
  if (navContainer) {
    if (!navContainer.children.length) {
      try {
        const navResponse = await fetch("/components/navbar.html");
        if (navResponse.ok) {
          navContainer.innerHTML = await navResponse.text() /* sanitized */;
          preserveConversionContext();
        } else {
          throw new Error("Navbar component not found");
        }
      } catch (error) {
        navContainer.innerHTML = `
        <header class="if-header">
          <div class="if-header-inner">
            <a href="/index.html" class="if-brand-logo" aria-label="CraftEgon Corporate Services Home">
              <img src="/assets/images/craftegon-symbol-icon.png" alt="CraftEgon Corporate Services Insignia" class="brand-logo-img" width="42" height="42">
              <div class="brand-text-block">
                <span class="brand-title" style="font-family: var(--font-heading); letter-spacing: 0.04em; font-weight: 700; color: var(--text-dark, #193B46);">CRAFTEGON</span>
                <span class="brand-subtitle" style="font-family: var(--font-body); font-size: 0.72rem; color: var(--accent-green-primary, #247A62); letter-spacing: 0.05em; text-transform: uppercase;">Corporate Services</span>
              </div>
            </a>
            <nav class="if-nav">
              <a href="/index.html#kerala-bundles" class="if-nav-link">Industry Solutions</a>
              <a href="/services.html" class="if-nav-link" id="services-nav-trigger">Services</a>
              <a href="/conversion/calculator.html#readiness" class="if-nav-link">Diagnostic Tools</a>
              <a href="/about.html" class="if-nav-link">About</a>
            </nav>
            <div class="if-header-actions">
              <a href="/conversion/calculator.html#readiness" class="btn btn-primary if-btn-primary">Check Readiness</a>
              <button class="if-mobile-toggle" id="mobile-menu-toggle" aria-label="Open Navigation Menu" aria-expanded="false">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              </button>
            </div>
          </div>
          <div class="if-mobile-backdrop" id="mobile-drawer-backdrop"></div>
          <div class="if-mobile-drawer" id="mobile-drawer" aria-hidden="true">
            <div class="if-mobile-drawer-header">
              <span class="if-mobile-drawer-title">Menu</span>
              <button class="if-mobile-drawer-close" id="mobile-drawer-close" aria-label="Close Navigation Menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="if-mobile-drawer-body">
              <a href="/index.html#kerala-bundles" class="if-mobile-nav-link">Industry Solutions</a>
              <a href="/services.html" class="if-mobile-nav-link">Services (57)</a>
              <a href="/conversion/pan-india-federal-desk.html" class="if-mobile-nav-link">Pan-India Federal Desk</a>
              <a href="/conversion/cross-border-retainer.html" class="if-mobile-nav-link">Kerala–NRI &amp; FEMA Desk</a>
              <a href="/conversion/calculator.html#readiness" class="if-mobile-nav-link">Diagnostic Tools</a>
              <a href="/about.html" class="if-mobile-nav-link">About</a>
              <a href="/contact.html" class="if-mobile-nav-link">Contact</a>
              <a href="/conversion/calculator.html#readiness" class="if-mobile-nav-link" style="color: var(--accent-primary, #165B44); font-weight: 700;">Check Readiness</a>
            </div>
          </div>
        </header>
      `;
      }
    }

    initDropdowns();
    initMobileNav();
    highlightActiveRoute();

    // Initialize Universal Service Search
    scheduleSearchHydration(() => {
      if (window.CraftEgonSearch && typeof window.CraftEgonSearch.initHeaderSearch === 'function') {
        window.CraftEgonSearch.initHeaderSearch();
      }
    });
  }

  // 2. Load and inject Footer with graceful fallback (Skips fetch if pre-rendered)
  const footerContainer = document.getElementById("global-footer");
  if (footerContainer && !footerContainer.children.length) {
    try {
      const footerResponse = await fetch("/components/footer.html");
      if (footerResponse.ok) {
        footerContainer.innerHTML = await footerResponse.text() /* sanitized */;
      } else {
        throw new Error("Footer component not found");
      }
    } catch (error) {
      footerContainer.innerHTML = `
        <footer class="if-footer">
          <div class="if-footer-inner">
            <div class="if-footer-grid">
              <!-- Column 1: Brand, CraftEgon LLP & Verified Offices -->
              <div class="if-footer-col if-footer-brand">
                <a href="/index.html" class="if-brand-logo" aria-label="CraftEgon Corporate Services (CCS) Home">
                  <img src="/assets/images/craftegon-symbol-icon.png" alt="CraftEgon Corporate Services Insignia" class="brand-logo-img" width="40" height="40" loading="eager">
                  <div class="brand-text-block">
                    <span class="brand-title">CRAFTEGON</span>
                    <span class="brand-subtitle">Corporate Services</span>
                  </div>
                </a>
                <p class="if-footer-desc">
                  Business setup, pre-launch coordination, commercial documentation, and ongoing compliance support under <strong>CraftEgon LLP</strong> (LLPIN: ACO-0239).
                </p>
                <div class="if-footer-contact">
                  <p class="if-contact-item"><strong>Commercial Desk:</strong> Room No. 2, NS Building, Kaanjippuzha, Alappuzha, Kerala 690501</p>
                  <p class="if-contact-item"><strong>MCA Regd. Office:</strong> CraftEgon LLP (LLPIN: ACO-0239), 92/D, Thiruthummal Panakkad, Chettipadi, Tirurangadi, Malappuram 676319</p>
                  <p class="if-contact-item"><strong>Direct Desk:</strong> <a href="tel:+918606918247">+91 86069 18247</a> &bull; <a href="mailto:admin@craftegon.com">admin@craftegon.com</a></p>
                </div>
                <div class="if-footer-social">
                  <a href="https://www.linkedin.com/company/craftegon" target="_blank" rel="noopener noreferrer" class="if-social-link" aria-label="LinkedIn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
                    <span>LinkedIn</span>
                  </a>
                  <a href="https://x.com/craftegon" target="_blank" rel="noopener noreferrer" class="if-social-link" aria-label="X">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    <span>X</span>
                  </a>
                  <a href="https://wa.me/918606918247" target="_blank" rel="noopener noreferrer" class="if-social-link" aria-label="WhatsApp">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.39-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.03-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.49-.4-.42-.56-.43h-.47c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.71 4.3 3.8.6.26 1.07.42 1.44.54.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.12-.23-.19-.48-.32z"/></svg>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <!-- Column 2: Industry Solutions -->
              <div class="if-footer-col">
                <h2 class="if-footer-heading">Industry Solutions</h2>
                <ul class="if-footer-list">
                  <li><a href="/bundles/clinics-diagnostics-kerala.html">Clinics, Diagnostics &amp; Care</a></li>
                  <li><a href="/bundles/exim-cold-chain-kerala.html">EXIM, Freight &amp; Logistics</a></li>
                  <li><a href="/bundles/food-spice-processing-kerala.html">Food, Spice &amp; Agri Processing</a></li>
                  <li><a href="/bundles/hospitality-resorts-kerala.html">Hospitality &amp; Resorts</a></li>
                  <li><a href="/bundles/edtech-academies-kerala.html">EdTech &amp; Training Institutes</a></li>
                  <li><a href="/conversion/calculator.html#readiness">Check Your Business Readiness</a></li>
                  <li class="if-footer-all-link"><a href="/services.html">Browse All Services (57)</a></li>
                </ul>
              </div>

              <!-- Column 3: Business Services & Practice Hubs -->
              <div class="if-footer-col">
                <h2 class="if-footer-heading">Services</h2>
                <ul class="if-footer-list">
                  <li><a href="/services/roc-annual-compliance.html">Ongoing Compliance Support</a></li>
                  <li><a href="/verticals/05-contracts-legal.html">Commercial Contracts &amp; Drafting</a></li>
                  <li><a href="/verticals/13-cross-border-fema.html">Cross-Border FDI &amp; FEMA</a></li>
                  <li><a href="/verticals/12-data-privacy-tech-law.html">Data Privacy &amp; Tech Law</a></li>
                  <li><a href="/verticals/10-litigation-dispute.html">Dispute Avoidance (Non-Litigation)</a></li>
                  <li><a href="/categories/index.html">6 Core Service Categories</a></li>
                  <li class="if-footer-all-link"><a href="/verticals/index.html">All Practice Verticals</a></li>
                </ul>
              </div>

              <!-- Column 4: Tools, Lookups & Contact -->
              <div class="if-footer-col">
                <h2 class="if-footer-heading">Diagnostic Tools</h2>
                <ul class="if-footer-list">
                  <li><a href="/conversion/calculator.html">RoC, GST &amp; Tax Calculators</a></li>
                  <li><a href="/index.html#entity-selector">Entity Selector</a></li>
                  <li><a href="/conversion/retainer-desk.html">Retainer Scope Assessment</a></li>
                  <li><a href="/conversion/pan-india-federal-desk.html">Pan-India Federal Desk</a></li>
                  <li><a href="/conversion/cross-border-retainer.html">Kerala–NRI &amp; FEMA Desk</a></li>
                  <li><a href="/locations/kozhikode-corporate-services.html">Kozhikode Desk</a></li>
                  <li><a href="/locations/malappuram-nri-business-desk.html">Malappuram NRI Desk</a></li>
                  <li><a href="/search/">Trademark &amp; GSTIN Search</a></li>
                  <li><a href="/search/index.html">CIN, LLPIN &amp; Entity Lookup</a></li>
                  <li><a href="/knowledge/index.html">Knowledge Resources</a></li>
                  <li><a href="/conversion/partner-ecosystems.html">Banking &amp; Ecosystem Kits</a></li>
                  <li><a href="/about.html">About CCS</a></li>
                  <li><a href="/contact.html">Contact Desk</a></li>
                </ul>
              </div>
            </div>

            <!-- Legal Policy Links Row -->
            <div class="if-footer-legal-row">
              <nav class="if-footer-legal-nav" aria-label="Legal and Policy Links">
                <a href="/legal/terms.html">Terms &amp; Conditions</a>
                <span class="if-legal-sep">&bull;</span>
                <a href="/legal/privacy.html">Privacy Policy</a>
                <span class="if-legal-sep">&bull;</span>
                <a href="/legal/refund.html">Refund Policy</a>
                <span class="if-legal-sep">&bull;</span>
                <a href="/legal/disclaimer.html">Professional Disclaimer</a>
                <span class="if-legal-sep">&bull;</span>
                <a href="/legal/confidentiality.html">Confidentiality Policy</a>
              </nav>
            </div>

            <!-- Statutory Disclosure Summary & Copyright -->
            <div class="if-footer-bottom">
              <div class="if-footer-disclaimer">
                <strong>Statutory Disclosure:</strong> CraftEgon Corporate Services (CCS), under <strong>CraftEgon LLP</strong> (LLPIN: ACO-0239), provides non-contentious corporate and compliance coordination; we are not a law firm or bank, and statutory approvals rest with authorities. <a href="/legal/disclaimer.html">Read full statutory disclosures</a>
              </div>
              <p class="if-footer-copy">
                &copy; 2026 CraftEgon LLP (LLPIN: ACO-0239 &bull; operating CraftEgon Corporate Services, CCS).
              </p>
            </div>
          </div>
        </footer>

        <!-- Single Unobtrusive Mobile Action Bar (Screens < 768px) -->
        <nav class="if-mobile-bottom-bar" id="mobile-sticky-dock" aria-label="Mobile Quick Contacts">
          <a href="https://wa.me/918606918247?text=Hello%20CraftEgon%20CCS,%20I%20would%20like%20to%20discuss%20our%20business%20requirements." target="_blank" rel="noopener noreferrer" class="dock-btn dock-btn-whatsapp" aria-label="WhatsApp">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.39-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.03-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.49-.4-.42-.56-.43h-.47c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.71 4.3 3.8.6.26 1.07.42 1.44.54.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.12-.23-.19-.48-.32z"/></svg>
            <span>WhatsApp</span>
          </a>
          <a href="tel:+918606918247" class="dock-btn dock-btn-call" aria-label="Call Desk">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>Call</span>
          </a>
          <button type="button" class="dock-btn dock-btn-chat" aria-label="Open Jinu compliance guide">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span>Jinu</span>
          </button>
          <a href="/contact.html" class="dock-btn dock-btn-consult" aria-label="Scoped Quote">
            <span>Quote</span>
          </a>
        </nav>
      `;
    }
  }

  // 3. Load CraftEgon AI Chat Widget progressively on interaction or post-load idle
  if (!document.getElementById("craftegon-chat-script") && !window.__CRAFTEGON_CHAT_INITIALIZED__) {
    let chatLoaded = false;
    const mountChat = () => {
      if (chatLoaded || document.getElementById("craftegon-chat-script") || window.__CRAFTEGON_CHAT_INITIALIZED__) return;
      chatLoaded = true;
      ['pointerdown', 'scroll', 'touchstart', 'keydown'].forEach(ev => window.removeEventListener(ev, mountChat));
      const chatScript = document.createElement("script");
      chatScript.id = "craftegon-chat-script";
      chatScript.src = "/assets/js/chat-widget.js";
      chatScript.defer = true;
      document.body.appendChild(chatScript);
    };
    ['pointerdown', 'scroll', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, mountChat, { once: true, passive: true }));
    if (document.readyState === 'complete') setTimeout(mountChat, 3800);
    else window.addEventListener('load', () => setTimeout(mountChat, 3800), { once: true });
  }

  // 4. Initialize Contextual WhatsApp Links
  initContextualWhatsApp();

  // 5. On-Page Section Index Scroll-Spy, Reading Progress & Back-to-Top (yielded after initial DOMContentLoaded frame)
  setTimeout(initOnPageNavigation, 0);
});

function initDropdowns() {
  const dropdowns = Array.from(document.querySelectorAll(".if-dropdown"));
  if (!dropdowns.length) return;

  let activeDropdown = null;

  function closeAllDropdowns() {
    dropdowns.forEach((dd) => {
      dd.classList.remove("is-open");
      dd.classList.add("is-closed");
      const trigger = dd.querySelector(".if-nav-link");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
    activeDropdown = null;
  }

  function openDropdown(dd) {
    // Close other dropdowns immediately
    dropdowns.forEach((other) => {
      if (other !== dd) {
        other.classList.remove("is-open");
        other.classList.add("is-closed");
        const trigger = other.querySelector(".if-nav-link");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });

    dd.classList.remove("is-closed");
    dd.classList.add("is-open");
    const trigger = dd.querySelector(".if-nav-link");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    activeDropdown = dd;
  }

  // Ensure all dropdowns start strictly closed on page load
  closeAllDropdowns();

  dropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector(".if-nav-link");
    const menu = dropdown.querySelector(".if-dropdown-content, .if-megamenu");
    if (!trigger || !menu) return;

    // Click toggle on ALL devices (desktop, tablet, mobile)
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = dropdown.classList.contains("is-open");
      if (isOpen) {
        closeAllDropdowns();
      } else {
        openDropdown(dropdown);
      }
    });

    // Keyboard support: Enter / Space triggers toggle
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const isOpen = dropdown.classList.contains("is-open");
        if (isOpen) {
          closeAllDropdowns();
        } else {
          openDropdown(dropdown);
          const firstItem = menu.querySelector('a, button');
          if (firstItem) firstItem.focus();
        }
      }
    });

    // Close when tabbing outside the dropdown
    dropdown.addEventListener("focusout", () => {
      setTimeout(() => {
        if (activeDropdown === dropdown && !dropdown.contains(document.activeElement)) {
          closeAllDropdowns();
        }
      }, 50);
    });
  });

  // Global dismiss on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeDropdown) {
      const trigger = activeDropdown.querySelector(".if-nav-link");
      closeAllDropdowns();
      if (trigger) trigger.focus();
    }
  });

  // Global dismiss on click outside
  document.addEventListener("click", (e) => {
    if (activeDropdown && !activeDropdown.contains(e.target) && !e.target.closest("#desktop-search-toggle")) {
      closeAllDropdowns();
    }
  });

  // Desktop Search icon trigger: opens Services mega-menu & focuses Universal Search
  const desktopSearchBtn = document.getElementById("desktop-search-toggle");
  const servicesDropdown = document.getElementById("services-dropdown-container");
  const universalInput = document.getElementById("universal-search-input");
  if (desktopSearchBtn && servicesDropdown) {
    desktopSearchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const alreadyOpen = servicesDropdown.classList.contains("is-open");
      if (alreadyOpen && universalInput && document.activeElement === universalInput) {
        closeAllDropdowns();
      } else {
        openDropdown(servicesDropdown);
        if (universalInput) {
          setTimeout(() => universalInput.focus(), 40);
        }
      }
    });
  }
}

function initMobileNav() {
  const toggleBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const closeBtn = document.getElementById("mobile-drawer-close");
  const backdrop = document.getElementById("mobile-drawer-backdrop");

  if (!toggleBtn || !drawer) return;

  function openDrawer() {
    drawer.classList.add("active");
    if (backdrop) backdrop.classList.add("active");
    drawer.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("mobile-nav-open");
    document.body.style.overflow = "hidden";
    // Force hide floating AI assistant trigger button when drawer is active
    const chatTrigger = document.getElementById("craftegon-chat-trigger");
    if (chatTrigger) chatTrigger.style.setProperty("display", "none", "important");
    // Close AI chat modal if active to eliminate floating conflict
    const chatCloseBtn = document.getElementById("cchat-close-btn");
    if (chatCloseBtn) {
      chatCloseBtn.click();
    }
    setTimeout(() => {
      if (closeBtn) closeBtn.focus();
    }, 50);
  }

  function closeDrawer() {
    drawer.classList.remove("active");
    if (backdrop) backdrop.classList.remove("active");
    drawer.setAttribute("aria-hidden", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("mobile-nav-open");
    document.body.style.overflow = "";
    // Restore floating AI assistant trigger button
    const chatTrigger = document.getElementById("craftegon-chat-trigger");
    if (chatTrigger) chatTrigger.style.removeProperty("display");
    toggleBtn.focus();
  }

  toggleBtn.addEventListener("click", openDrawer);
  
  const searchToggleBtn = document.getElementById("mobile-search-toggle");
  if (searchToggleBtn) {
    searchToggleBtn.addEventListener("click", function () {
      openDrawer();
      setTimeout(function () {
        const searchInput = drawer.querySelector(".if-mobile-search-input");
        if (searchInput) {
          searchInput.focus();
        }
      }, 100);
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  // Auto-close drawer when clicking an in-page anchor link
  drawer.querySelectorAll('a[href*="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      closeDrawer();
    });
  });

  // Focus trap inside drawer while active
  drawer.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      const focusables = drawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("active")) {
      closeDrawer();
    }
  });
}

function trackNavigationHistory() {
  try {
    const currentPath = window.location.pathname;
    if (!currentPath || currentPath === '/404.html') return;
    const currentTitle = (document.querySelector('h1')?.textContent || document.title).split('|')[0].trim();

    let history = [];
    try {
      history = JSON.parse(sessionStorage.getItem('ccs_nav_history') || '[]');
    } catch (e) {
      history = [];
    }

    const last = history[history.length - 1];
    if (!last || last.path !== currentPath) {
      const existingIdx = history.findIndex(h => h.path === currentPath);
      if (existingIdx !== -1) {
        history = history.slice(0, existingIdx + 1);
      } else {
        history.push({ path: currentPath, title: currentTitle });
        if (history.length > 12) history.shift();
      }
      sessionStorage.setItem('ccs_nav_history', JSON.stringify(history));
    }
  } catch (e) {
    // Non-blocking navigation history
  }
}

function preserveConversionContext() {
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const pageType = pathParts[0] || "home";
  if (pageType === "conversion") return;
  const pageId = pathParts[pathParts.length - 1]?.replace(/\.(html|htm)$/i, "") || "index";

  document.querySelectorAll('a[href*="/conversion/"]').forEach((link) => {
    try {
      const rawHref = link.getAttribute('href') || link.href;
      if (!rawHref) return;
      const destination = new URL(link.href, window.location.origin);
      if (destination.pathname === '/conversion/' || destination.pathname === '/conversion/index.html') return;
      // Strip .html for clean URLs on Cloudflare Pages to prevent 308 redirect roundtrips & loops
      destination.pathname = destination.pathname.replace(/\.html$/i, '');
      if (pageType === "services") destination.searchParams.set("service_id", pageId);
      if (pageType === "verticals") destination.searchParams.set("service_category", pageId);
      destination.searchParams.set("source_path", window.location.pathname);
      const newUrl = destination.pathname + destination.search + destination.hash;
      link.setAttribute("href", newUrl);
    } catch (e) {}
  });
}

function injectContextualReturnTrail() {
  trackNavigationHistory();

  const currentPath = window.location.pathname;
  const isConversionPage = currentPath.includes('/conversion/') && !currentPath.endsWith('/conversion/index.html') && !currentPath.endsWith('/conversion/');
  if (!isConversionPage) {
    const strayBar = document.getElementById('if-contextual-return-bar');
    if (strayBar) strayBar.remove();
    return;
  }

  const params = new URLSearchParams(window.location.search);
  let sourcePath = params.get('source_path');
  const serviceId = params.get('service_id');

  // Fallback to referrer if on same origin
  if (!sourcePath && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (refUrl.origin === window.location.origin && refUrl.pathname !== currentPath) {
        sourcePath = refUrl.pathname;
      }
    } catch (e) {}
  }

  // Fallback to session navigation history
  if (!sourcePath && isConversionPage) {
    try {
      const history = JSON.parse(sessionStorage.getItem('ccs_nav_history') || '[]');
      if (history.length >= 2) {
        const prev = history[history.length - 2];
        if (prev && prev.path !== currentPath) {
          sourcePath = prev.path;
        }
      }
    } catch (e) {}
  }

  // Default fallback for conversion pages
  if (!sourcePath && isConversionPage) {
    sourcePath = '/services.html';
  }

  if (!sourcePath) return;

  ensureSearchScriptsLoaded().then(() => {
    const catalog = window.CRAFTEGON_SERVICE_CATALOG || [];
    let sourceTitle = '';
    let parentVerticalRoute = '';
    let parentVerticalName = '';

    const cleanSource = (sourcePath || '').split('?')[0].split('#')[0];
    const sourceSlug = cleanSource.split('/').filter(Boolean).pop() || '';

    const KNOWN_ROUTES = {
      '/': 'Home',
      '/index.html': 'Home',
      '/services.html': 'Services Directory',
      '/services/': 'Services Directory',
      '/services/index.html': 'Services Directory',
      '/verticals/index.html': '14 Practice Areas Hub',
      '/verticals/': '14 Practice Areas Hub',
      '/search/': 'Corporate Intelligence Search Dossier',
      '/search/index.html': 'Corporate Intelligence Search Dossier',
      '/knowledge/': 'Knowledge Centre',
      '/knowledge/index.html': 'Knowledge Centre',
      '/conversion/': 'Statutory Calculators & Intake Desks',
      '/conversion/index.html': 'Statutory Calculators & Intake Desks',
      '/conversion/pan-india-federal-desk.html': 'Pan-India Federal Desk',
      '/conversion/cross-border-retainer.html': 'Kerala–NRI & FEMA Desk',
      '/conversion/partner-ecosystems.html': 'Banking & Ecosystem Kits',
      '/locations/kozhikode-corporate-services.html': 'Kozhikode & Malabar Desk',
      '/locations/malappuram-nri-business-desk.html': 'Malappuram NRI Desk',
      '/verticals/01-entity-formation.html': 'Business Formation & Structuring',
      '/verticals/02-roc-compliance.html': 'Corporate Governance & RoC Filings',
      '/verticals/03-tax-compliance.html': 'Corporate Taxation & GST',
      '/verticals/04-statutory-licenses.html': 'Statutory Licenses & Clearances',
      '/verticals/05-contracts-legal.html': 'Commercial Contracts & Legal Drafting',
      '/verticals/06-ipr-protection.html': 'Intellectual Property & Trademarks',
      '/verticals/07-labour-hr.html': 'Labour Law & HR Compliance',
      '/verticals/08-fundraising-investment.html': 'Fundraising & Investment Structuring',
      '/verticals/09-ma-restructuring.html': 'M&A and Corporate Restructuring',
      '/verticals/10-litigation-dispute.html': 'Dispute Avoidance (Non-Litigation)',
      '/verticals/11-governance-audit.html': 'Governance, Audit & Risk',
      '/verticals/12-data-privacy-tech-law.html': 'Data Privacy & Tech Law',
      '/verticals/13-cross-border-fema.html': 'FEMA & Cross-Border Advisory',
      '/verticals/15-it-digital.html': 'IT & Digital Infrastructure',
      '/bundles/clinics-diagnostics-kerala.html': 'Clinics & Diagnostics Bundle',
      '/bundles/exim-cold-chain-kerala.html': 'EXIM & Cold-Chain Bundle',
      '/bundles/food-spice-processing-kerala.html': 'Food & Spice Processing Bundle',
      '/bundles/hospitality-resorts-kerala.html': 'Hospitality & Resorts Bundle',
      '/bundles/edtech-academies-kerala.html': 'EdTech & Coaching Bundle'
    };

    const knownTitle = KNOWN_ROUTES[cleanSource] || KNOWN_ROUTES[cleanSource + '.html'] || KNOWN_ROUTES[cleanSource.replace(/\/+$/, '') + '/index.html'];
    if (knownTitle) {
      sourceTitle = knownTitle;
      if (cleanSource === '/' || cleanSource === '/index.html') {
        sourcePath = '/';
      }
    } else {
      const cleanSourceNoHtml = cleanSource.replace(/\.html$/i, '');
      const slugNoHtml = sourceSlug.replace(/\.html$/i, '');
      const serviceMatch = (slugNoHtml && catalog.length) ? catalog.find(s => {
        if (serviceId && s.id === serviceId) return true;
        if (s.route === cleanSource || s.route.replace(/\.html$/i, '') === cleanSourceNoHtml) return true;
        if (slugNoHtml && s.route.replace(/\.html$/i, '').endsWith('/' + slugNoHtml)) return true;
        return false;
      }) : null;

      if (serviceMatch) {
        sourceTitle = serviceMatch.name;
        parentVerticalRoute = serviceMatch.vertical_route || `/verticals/${serviceMatch.vertical_id}.html`;
        parentVerticalName = serviceMatch.vertical_name;
      } else if (sourceSlug) {
        sourceTitle = sourceSlug.replace(/\.(html|htm)$/i, '').split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      } else {
        sourceTitle = 'Home';
        sourcePath = '/index.html';
      }
    }

    // 1. Semantic Breadcrumb Integrity
    // The breadcrumb strictly preserves the current document's authoritative structural hierarchy.
    // It should never be overwritten with foreign referrer paths from previous sessions.

    // 2. High-Visibility Return Bar (Synchronizes dynamic or existing static return bar)
    let returnBar = document.getElementById('if-contextual-return-bar');
    if (returnBar) {
      const link = returnBar.querySelector('.if-return-trail-link') || returnBar.querySelector('a');
      if (link) {
        link.href = sourcePath;
        link.setAttribute('aria-label', `Return to ${sourceTitle}`);
        link.innerHTML = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          <span>Return to ${sourceTitle}</span>
        `;
      }
      const badge = returnBar.querySelector('.if-return-badge');
      if (badge) {
        badge.textContent = 'Previous Desk';
      }
    } else {
      returnBar = document.createElement('div');
      returnBar.id = 'if-contextual-return-bar';
      returnBar.className = 'if-contextual-return-bar';
      returnBar.innerHTML = `
        <a href="${sourcePath}" class="if-return-trail-link" id="contextual-return-link" aria-label="Return to ${sourceTitle}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          <span>Return to ${sourceTitle}</span>
        </a>
        <span class="if-return-badge">Previous Desk</span>
      `;

      const breadcrumbEl = document.querySelector('.if-breadcrumb');
      const mainEl = document.querySelector('main');
      if (breadcrumbEl && breadcrumbEl.parentNode) {
        breadcrumbEl.parentNode.insertBefore(returnBar, breadcrumbEl.nextSibling);
      } else if (mainEl) {
        mainEl.insertBefore(returnBar, mainEl.firstChild);
      }
    }

      // 3. Cancel link in lead form
      const forms = document.querySelectorAll('form.if-lead-form, form[data-conversion-form], form');
      forms.forEach(form => {
        if (!form.id?.includes('search') && !form.id?.includes('filter')) {
          let cancelDiv = form.querySelector('.form-return-action');
          if (cancelDiv) {
            const cancelLink = cancelDiv.querySelector('.if-return-cancel-link') || cancelDiv.querySelector('a');
            if (cancelLink) {
              cancelLink.href = sourcePath;
              cancelLink.textContent = `Cancel and return to ${sourceTitle}`;
            }
          } else {
            cancelDiv = document.createElement('div');
            cancelDiv.className = 'form-return-action';
            cancelDiv.style.cssText = 'text-align: center; margin-top: 0.85rem;';
            cancelDiv.innerHTML = `<a href="${sourcePath}" class="if-return-cancel-link">Cancel and return to ${sourceTitle}</a>` /* sanitized */;
            form.appendChild(cancelDiv);
          }
        }
      });
  });
}

function highlightActiveRoute() {
  const currentPath = window.location.pathname || '/';
  const navLinks = document.querySelectorAll(".if-nav-link");
  navLinks.forEach((link) => {
    const rawHref = link.getAttribute("href") || "";
    const hrefPath = rawHref.split('#')[0].split('?')[0];
    if (!hrefPath || hrefPath === "/index.html" || hrefPath === "/") return;
    if (currentPath.includes(hrefPath) ||
        (link.id === 'bundles-nav-trigger' && currentPath.includes('/bundles/')) ||
        (link.id === 'services-nav-trigger' && (currentPath.includes('/services') || currentPath.includes('/verticals') || currentPath.includes('/categories'))) ||
        (link.id === 'calculators-nav-trigger' && (currentPath.includes('/conversion/') || currentPath.includes('/search')))) {
      link.classList.add("active");
    }
  });
}

function injectServiceDiscoveryReciprocal() {
  const path = window.location.pathname;
  if (!path.includes("/services/") || path.endsWith("/services.html") || path.endsWith("/services") || path === "/services/" || path.endsWith("/services/index.html")) return;

  // 1. Add back link to breadcrumb if present
  const breadcrumb = document.querySelector(".if-breadcrumb");
  if (breadcrumb && !breadcrumb.querySelector(".service-dir-backlink")) {
    const backLink = document.createElement("a");
    backLink.className = "service-dir-backlink";
    backLink.href = "/services.html";
    backLink.style.cssText = "margin-left:auto; font-size:0.84rem; color:var(--accent-primary, #165B44); text-decoration:none; font-weight:600; display:inline-flex; align-items:center; gap:4px; min-height:44px; padding:0.25rem 0.5rem;";
    backLink.innerHTML = "<span>&larr; Services Directory</span>" /* sanitized */;
    breadcrumb.style.display = "flex";
    breadcrumb.style.alignItems = "center";
    breadcrumb.appendChild(backLink);
  }

  // 2. Add reciprocal related services widget at the bottom of <main>
  const main = document.querySelector("main");
  if (main && !document.getElementById("reciprocal-service-discovery")) {
    scheduleSearchHydration(() => {
      const catalog = window.CRAFTEGON_SERVICE_CATALOG;
      if (!catalog) return;

      const pathNoHtml = path.replace(/\.html$/i, '');
      const currentService = catalog.find(s => s.route === path || s.route.replace(/\.html$/i, '') === pathNoHtml || s.route.replace(/\.html$/i, '').endsWith('/' + pathNoHtml.split('/').pop()));
      if (!currentService) return;

      const related = catalog.filter(s => s.vertical_id === currentService.vertical_id && s.route !== currentService.route).slice(0, 3);
      if (related.length === 0) return;

      const widget = document.createElement("section");
      widget.id = "reciprocal-service-discovery";
      widget.className = "ccs-reciprocal-widget";

      let relatedHtml = `
        <div class="ccs-reciprocal-header">
          <div>
            <span class="ccs-reciprocal-kicker">Adjacent Regulatory Filings</span>
            <h3 class="ccs-reciprocal-title">Related Services in ${currentService.vertical_name}</h3>
          </div>
          <a href="/services.html?vertical=${encodeURIComponent(currentService.vertical_id)}" class="ccs-reciprocal-all">View all in category</a>
        </div>
        <div class="ccs-reciprocal-grid">
      `;

      related.forEach(item => {
        const isRef = item.is_referral;
        relatedHtml += `
          <a href="${item.route}" class="ccs-reciprocal-card">
            <div style="font-family: var(--font-mono, monospace); font-size: 0.72rem; color: var(--accent-primary, #165B44); margin-bottom: 0.3rem;">${item.id}</div>
            <div style="font-weight: 700; font-size: 0.9rem; color: var(--ink-primary, #0F1F24); line-height: 1.35; margin-bottom: 0.35rem;">${item.name}</div>
            <div style="font-size: 0.78rem; color: var(--ink-muted, #526468); display: flex; align-items: center; justify-content: space-between;">
              <span>${isRef ? 'Referral Service' : 'Direct Service'}</span>
              <span style="color: var(--accent-primary, #165B44); font-weight: 600;">Open</span>
            </div>
          </a>
        `;
      });

      relatedHtml += `
        </div>
        <div style="margin-top: 1.25rem; text-align: center; border-top: 1px solid var(--border-subtle, #DCE3DD); padding-top: 0.85rem;">
          <a href="/services.html" class="ccs-reciprocal-all" style="justify-content: center;">
            Browse All 57 Corporate Services
          </a>
        </div>
      `;

      widget.innerHTML = relatedHtml /* sanitized */;
      main.appendChild(widget);

      // Inject Layer-A Industry Solution & Delivery Phase Strip if Service-Bundle Map loads
      injectServiceBundleStrip(path, main);
    });
  }
}

function injectServiceBundleStrip(currentPath, mainContainer) {
  if (!mainContainer || document.getElementById("ccs-service-bundle-strip")) return;
  function renderStrip() {
    if (!window.CRAFTEGON_SERVICE_BUNDLE_MAP) return;
    const mapping = window.CRAFTEGON_SERVICE_BUNDLE_MAP.getByRoute(currentPath);
    if (!mapping) return;
    const dir = window.CRAFTEGON_SERVICE_BUNDLE_MAP.bundleDirectory || {};
    const pills = (mapping.b || []).map(bid => {
      const info = dir[bid];
      if (!info) return "";
      const label = bid === "GENERAL_CATALOG" ? "General & Specialist Catalog" : info.title;
      return `<a href="${info.route}" class="ccs-bundle-tag">${label}</a>`;
    }).filter(Boolean).join("");

    const strip = document.createElement("aside");
    strip.id = "ccs-service-bundle-strip";
    strip.className = "ccs-bundle-strip";
    strip.setAttribute("aria-label", "Industry Solution and Delivery Phase Mapping");
    strip.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:0.35rem;">
        <span style="font-family:var(--font-mono,monospace);font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#165B44;">${mapping.p} &bull; Scoped Proposal Available</span>
        <div style="font-size:0.95rem;font-weight:700;color:#0F1F24;">Included Across These Sector Solutions:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.15rem;">${pills}</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        <a href="${mapping.tool}" class="btn btn-secondary" style="min-height:44px;">Check Business Readiness</a>
        <a href="${mapping.cta}" class="btn btn-primary" style="min-height:44px;">Request a Scoped Quote</a>
      </div>
    ` /* sanitized */;

    const reciprocalWidget = document.getElementById("reciprocal-service-discovery");
    if (reciprocalWidget && reciprocalWidget.parentNode === mainContainer) {
      mainContainer.insertBefore(strip, reciprocalWidget);
    } else {
      mainContainer.appendChild(strip);
    }
  }

  if (window.CRAFTEGON_SERVICE_BUNDLE_MAP) {
    renderStrip();
  } else {
    const s = document.createElement("script");
    s.src = "/assets/js/service-bundle-map.js";
    s.defer = true;
    s.onload = renderStrip;
    document.head.appendChild(s);
  }
}

function initContextualWhatsApp() {
  try {
    const pageTitle = (document.title || '').split('|')[0].trim();
    const h1 = document.querySelector('h1');
    const rawContext = (h1 ? h1.textContent : pageTitle) || 'Corporate Services';
    const cleanContext = rawContext.replace(/\s+/g, ' ').trim().slice(0, 80);
    const encodedMsg = encodeURIComponent("Hello CraftEgon Desk, I would like to inquire about: " + cleanContext);
    const waLinks = document.querySelectorAll('a[href*="wa.me/918606918247"]');
    waLinks.forEach(link => {
      const currentHref = link.getAttribute('href');
      if (currentHref && !currentHref.includes('text=')) {
        const separator = currentHref.includes('?') ? '&' : '?';
        link.setAttribute('href', `${currentHref}${separator}text=${encodedMsg}`);
      }
    });
  } catch (e) {
    // Non-fatal enhancement
  }
}

function initOnPageNavigation() {
  try {
    const scrollToTargetWithOffset = (target) => {
      if (!target) return;
      const header = document.querySelector('.if-header');
      const offset = (header ? header.offsetHeight : 64) + 18;
      const y = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - offset;
      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    };

    // Bind smooth sticky-offset scrolling + active state on .ccs-page-index links
    const indexNavs = document.querySelectorAll('.ccs-page-index');
    indexNavs.forEach((nav) => {
      const links = Array.from(nav.querySelectorAll('a.ccs-page-index-link[href^="#"]'));
      if (!links.length) return;

      const pairs = links
        .map((link) => {
          const id = (link.getAttribute('href') || '').slice(1);
          const target = id ? document.getElementById(id) : null;
          return target ? { link, target } : null;
        })
        .filter(Boolean);

      const setActiveLink = (activeLink) => {
        links.forEach((l) => {
          const isMatch = l === activeLink;
          l.classList.toggle('is-active', isMatch);
          if (isMatch) l.setAttribute('aria-current', 'location');
          else l.removeAttribute('aria-current');
        });
      };

      pairs.forEach(({ link, target }) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          setActiveLink(link);
          scrollToTargetWithOffset(target);
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', '#' + target.id);
          }
        });
      });

      if ('IntersectionObserver' in window && pairs.length) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const hit = pairs.find((p) => p.target === entry.target);
              if (hit) setActiveLink(hit.link);
            }
          });
        }, { rootMargin: '-8% 0px -45% 0px', threshold: 0 });
        pairs.forEach(({ target }) => observer.observe(target));
      }
    });

    // Subtle reading progress bar on knowledge articles lacking article-navigation.js
    const pathName = (window.location && window.location.pathname) || '';
    if (
      pathName.includes('/knowledge/') &&
      !pathName.endsWith('/knowledge/') &&
      !pathName.endsWith('/knowledge/index.html') &&
      !document.getElementById('reading-progress-container') &&
      !document.getElementById('ccs-read-progress')
    ) {
      const bar = document.createElement('div');
      bar.id = 'ccs-read-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
      const updateBar = () => {
        const y = window.scrollY || window.pageYOffset || 0;
        if (y <= 0) {
          bar.style.width = '0%';
          return;
        }
        const docEl = document.documentElement;
        const max = Math.max(1, (docEl.scrollHeight || 0) - (window.innerHeight || 0));
        const pct = Math.min(100, Math.max(0, (y / max) * 100));
        bar.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', updateBar, { passive: true });
      if ((window.scrollY || window.pageYOffset || 0) > 0) {
        updateBar();
      } else {
        bar.style.width = '0%';
      }
    }

    // Floating Back-to-Top button on long scrollable pages when article-navigation didn't mount one
    if (!document.getElementById('back-to-top') && !document.getElementById('ccs-back-to-top')) {
      const btt = document.createElement('button');
      btt.id = 'ccs-back-to-top';
      btt.type = 'button';
      btt.setAttribute('aria-label', 'Back to top');
      btt.setAttribute('title', 'Back to top');
      btt.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
      document.body.appendChild(btt);

      const toggleVisibility = () => {
        const scrollTop = window.scrollY || window.pageYOffset || 0;
        if (scrollTop <= 360) {
          if (btt.classList.contains('visible')) btt.classList.remove('visible');
          return;
        }
        const tallEnough = (document.documentElement.scrollHeight || 0) > (window.innerHeight || 800) * 1.45;
        btt.classList.toggle('visible', tallEnough);
      };
      window.addEventListener('scroll', toggleVisibility, { passive: true });
      btt.addEventListener('click', () => {
        if (typeof window.scrollTo === 'function') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      if ((window.scrollY || window.pageYOffset || 0) > 360) {
        requestAnimationFrame(toggleVisibility);
      }
    }

    initOfflineConnectivitySupport();
  } catch (e) {
    // Non-fatal enhancement
  }
}

function initOfflineConnectivitySupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && (window.isSecureContext || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    const registerSw = () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    };
    if (document.readyState === 'complete') registerSw();
    else window.addEventListener('load', registerSw, { once: true });
  }

  function syncOfflineBanner() {
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    let banner = document.getElementById('ccs-offline-banner');
    if (isOffline) {
      if (!banner && document.body) {
        banner = document.createElement('div');
        banner.id = 'ccs-offline-banner';
        banner.setAttribute('role', 'status');
        banner.setAttribute('aria-live', 'polite');
        banner.style.cssText = 'position:fixed;left:16px;right:16px;bottom:76px;z-index:9990;max-width:680px;margin:0 auto;background:#0F1F24;color:#F8FAFC;border:1px solid #34D399;border-radius:10px;padding:0.7rem 1rem;font-size:0.83rem;line-height:1.45;display:flex;align-items:center;justify-content:space-between;gap:0.75rem;box-shadow:0 12px 28px rgba(15,31,36,0.22);';
        const msg = document.createElement('span');
        msg.textContent = 'Offline mode active: Statutory calculators, search & Jinu Guide remain available. Pending submissions can queue for reconnect.';
        const link = document.createElement('a');
        link.href = '/offline.html';
        link.textContent = 'Offline Desk';
        link.style.cssText = 'color:#6EE7B7;font-weight:700;text-decoration:underline;white-space:nowrap;';
        banner.append(msg, link);
        document.body.appendChild(banner);
      }
    } else if (banner) {
      banner.remove();
    }
  }

  window.addEventListener('offline', syncOfflineBanner);
  window.addEventListener('online', syncOfflineBanner);
  syncOfflineBanner();
}


