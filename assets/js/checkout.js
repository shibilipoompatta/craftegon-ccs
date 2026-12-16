/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - SCOPED PROPOSAL & RETAINER DESK MODAL
 * Note: CraftEgon LLP has zero third-party banking collaborations and does not
 * process unverified direct UPI checkouts in static mode. Triggers direct scope
 * intake via /contact.html or WhatsApp Desk.
 * ==============================================================================
 */

(function () {
  "use strict";

  var PRESET_TIERS = {
    "director-kyc": {
      id: "director-kyc",
      title: "Director KYC & Demat Review",
      sla: "Scoped Filing",
      description: "DIR-3 KYC (Rule 12A) verification and Rule 9B Demat security compliance check."
    },
    "name-run": {
      id: "name-run",
      title: "MCA Name Reservation (RUN)",
      sla: "24–48 Hours Draft",
      description: "Name availability check, trademark conflict review, and SPICe+ Part A filing."
    },
    "incorporation-starter": {
      id: "incorporation-starter",
      title: "Pvt Ltd / LLP Incorporation Scope",
      sla: "Scoped Mandate",
      description: "SPICe+ / FiLLiP drafting, DIN allocation, digital MOA/AOA, and PAN/TAN coordination."
    },
    "retainer-annual-small": {
      id: "retainer-annual-small",
      title: "Tier 1: Small Co Annual Retainer (From ₹15,000)",
      sla: "Scoped Retainer",
      description: "Annual RoC secretarial calendar, AOC-4/MGT-7A prep, tax/GST coordination, and register maintenance."
    },
    "retainer-annual-active": {
      id: "retainer-annual-active",
      title: "Tier 2: Active Enterprise Retainer (From ₹25,000)",
      sla: "Scoped Retainer",
      description: "Full MGT-7, DPT-3, MSME-1, board minutes, and statutory compliance tracking."
    },
    "retainer-annual-dual": {
      id: "retainer-annual-dual",
      title: "Tier 3: Dual Corporate & Tax Governance (From ₹40,000)",
      sla: "Scoped Retainer",
      description: "Full annual RoC secretarial compliance combined with ITR-6 coordination and advance tax scheduling."
    },
    "tm-standard": {
      id: "tm-standard",
      title: "Trademark Clearance & Form TM-A Filing",
      sla: "24–48 Hours Draft",
      description: "NICE class search, phonetic conflict review, and Form TM-A filing coordination under the Trade Marks Act, 1999."
    },
    "post-incorporation": {
      id: "post-incorporation",
      title: "Post-Incorporation Compliance Bundle (Day 0–180)",
      sla: "Scoped Mandate",
      description: "First auditor Form ADT-1, share certificate SH-1 assembly, and Form INC-20A commencement filing support."
    }
  };

  function ensureCheckoutStyles() {
    if (!document.getElementById("ccs-checkout-styles")) {
      var link = document.createElement("link");
      link.id = "ccs-checkout-styles";
      link.rel = "stylesheet";
      link.href = "/assets/css/checkout.css";
      document.head.appendChild(link);
    }
  }

  function generateOrderReference() {
    var randomSuffix = Math.floor(10000 + Math.random() * 90000);
    return "CCS-REQ-" + new Date().getFullYear() + "-" + randomSuffix;
  }

  var activeModal = null;
  var currentOrderState = {
    tierId: "incorporation-starter",
    orderRef: "",
    clientName: ""
  };

  function createCheckoutModal() {
    var backdrop = document.createElement("div");
    backdrop.className = "ccs-checkout-backdrop";
    backdrop.id = "ccs-checkout-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "ccs-checkout-title");

    backdrop.innerHTML = [ /* sanitized */
      '<div class="ccs-checkout-modal">',
      '  <div class="ccs-checkout-header">',
      '    <div>',
      '      <div class="ccs-checkout-badge">CraftEgon LLP (LLPIN: ACO-0239)</div>',
      '      <h2 id="ccs-checkout-title" class="ccs-checkout-title">Request Itemised Scope &amp; Official Challan Split</h2>',
      '      <p class="ccs-checkout-subtitle">Advisory fees are scoped after entity review and billed strictly against formal CraftEgon LLP engagement terms. No automatic online payments or third-party bank ties apply.</p>',
      '    </div>',
      '    <button type="button" class="ccs-checkout-close" id="ccs-modal-close" aria-label="Close Scope Modal">&times;</button>',
      '  </div>',
      '  <div class="ccs-checkout-body">',
      '    <div class="ccs-tiers-grid" id="ccs-tiers-container"></div>',
      '    <div class="ccs-utr-block" style="margin-top:1rem;">',
      '      <h4 class="ccs-utr-title">Next Step: Confirm Scope with Commercial Desk (Alappuzha)</h4>',
      '      <p style="font-size:0.84rem;color:#334155;margin:0 0 0.85rem;line-height:1.5;">Reference: <strong id="ccs-scope-ref"></strong>. Choose your preferred intake path below to receive a written fee split (CCS professional fee vs. actual statutory challans/stamp duty).</p>',
      '      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">',
      '        <a href="/contact.html" id="ccs-modal-contact-link" class="if-btn-primary" style="text-decoration:none;min-height:44px;display:inline-flex;align-items:center;padding:0.65rem 1.15rem;border-radius:6px;font-weight:700;">Open Formal Scope Form</a>',
      '        <a href="https://wa.me/918606918247" id="ccs-modal-wa-link" target="_blank" rel="noopener noreferrer" class="if-btn-secondary" style="text-decoration:none;min-height:44px;display:inline-flex;align-items:center;padding:0.65rem 1.15rem;border-radius:6px;font-weight:700;">WhatsApp Desk (+91 86069 18247)</a>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.body.appendChild(backdrop);
    backdrop.querySelector("#ccs-modal-close").addEventListener("click", closeCheckout);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeCheckout();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && activeModal && activeModal.classList.contains("active")) {
        e.preventDefault();
        closeCheckout();
      }
    });
    backdrop.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCheckout();
        return;
      }
      if (e.key === "Tab") {
        var focusables = Array.from(backdrop.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (el) {
          return el.offsetParent !== null;
        });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    return backdrop;
  }

  var previousModalTrigger = null;

  function renderTierCards(container, selectedTierId) {
    container.replaceChildren(); /* sanitized */
    Object.keys(PRESET_TIERS).forEach(function (key) {
      var tier = PRESET_TIERS[key];
      var card = document.createElement("div");
      var isSelected = key === selectedTierId;
      card.className = "ccs-tier-card" + (isSelected ? " selected" : "");
      card.dataset.tierKey = key;
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-pressed", isSelected ? "true" : "false");

      var nameEl = document.createElement("div");
      nameEl.className = "ccs-tier-name";
      nameEl.textContent = tier.title;

      var priceEl = document.createElement("div");
      priceEl.className = "ccs-tier-price";
      priceEl.style.fontSize = "0.92rem";
      priceEl.textContent = "Scoped Proposal";

      var slaEl = document.createElement("div");
      slaEl.className = "ccs-tier-sla";
      slaEl.textContent = tier.sla;

      card.append(nameEl, priceEl, slaEl);
      function activateCard() {
        container.querySelectorAll(".ccs-tier-card").forEach(function (c) {
          c.classList.remove("selected");
          c.setAttribute("aria-pressed", "false");
        });
        card.classList.add("selected");
        card.setAttribute("aria-pressed", "true");
        selectTier(key);
      }
      card.addEventListener("click", activateCard);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateCard();
        }
      });
      container.appendChild(card);
    });
  }

  function selectTier(tierKey) {
    var tier = PRESET_TIERS[tierKey] || PRESET_TIERS["incorporation-starter"];
    currentOrderState.tierId = tier.id;
    if (!activeModal) return;

    var refEl = activeModal.querySelector("#ccs-scope-ref");
    var contactLink = activeModal.querySelector("#ccs-modal-contact-link");
    var waLink = activeModal.querySelector("#ccs-modal-wa-link");
    var scopeMsg = "Scope Request (" + currentOrderState.orderRef + "): " + tier.title + (currentOrderState.clientName ? " for " + currentOrderState.clientName : "") + ". Please share itemised professional fee and statutory challan breakdown.";

    if (refEl) refEl.textContent = currentOrderState.orderRef;
    if (contactLink) contactLink.href = "/contact.html?scope=" + encodeURIComponent(scopeMsg);
    if (waLink) waLink.href = "https://wa.me/918606918247?text=" + encodeURIComponent("Hello CraftEgon CCS, " + scopeMsg);
  }

  function openCheckout(options) {
    ensureCheckoutStyles();
    previousModalTrigger = document.activeElement;
    options = options || {};
    if (!activeModal) activeModal = createCheckoutModal();

    currentOrderState.orderRef = generateOrderReference();
    currentOrderState.tierId = options.tierId || "incorporation-starter";
    currentOrderState.clientName = options.clientName || "";

    var tiersContainer = activeModal.querySelector("#ccs-tiers-container");
    renderTierCards(tiersContainer, currentOrderState.tierId);
    selectTier(currentOrderState.tierId);

    activeModal.classList.add("active");
    document.body.style.overflow = "hidden";
    var closeBtn = activeModal.querySelector("#ccs-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeCheckout() {
    if (activeModal) {
      activeModal.classList.remove("active");
      document.body.style.overflow = "";
    }
    if (previousModalTrigger && typeof previousModalTrigger.focus === "function") {
      previousModalTrigger.focus();
      previousModalTrigger = null;
    }
  }

  window.CraftegonCheckout = {
    open: openCheckout,
    close: closeCheckout,
    tiers: PRESET_TIERS
  };

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-checkout]");
    if (trigger) {
      e.preventDefault();
      var tier = trigger.dataset.checkoutTier || "incorporation-starter";
      var name = trigger.dataset.clientName || "";
      openCheckout({ tierId: tier, clientName: name });
    }
  });
})();
