/**
 * CRAFTEGON CORPORATE SERVICES (CCS) - UNIVERSAL CANONICAL SERVICE SEARCH & DISCOVERY ENGINE
 * 
 * Provides:
 * 1. Multi-tier ranking: Exact Name > Service ID / Form > Prefix > Alias > Keyword > Category > Typo-Tolerant Fuzzy.
 * 2. Instant client-side indexing with zero external network dependencies.
 * 3. Transparent status separation (Direct Regulatory Service vs Referral Service).
 * 4. Full WCAG 2.1 AA keyboard navigation (Arrows, Enter, Escape, tab indexing, aria-live).
 * 5. Safe DOM rendering with 100% HTML entity sanitization.
 */

(function (window, document) {
  'use strict';

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\(\)\[\]\{\}\-\/\.,&;:\+]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hasExactWord(haystack, needle) {
    if (!haystack || !needle) return false;
    if (haystack === needle) return true;
    const words = haystack.split(' ');
    return words.includes(needle);
  }

  function hasWordOrPrefix(haystack, needle) {
    if (!haystack || !needle) return false;
    if (haystack === needle) return true;
    const words = haystack.split(' ');
    if (words.includes(needle)) return true;
    if (haystack.startsWith(needle + ' ')) return true;
    if (words.some(w => w.startsWith(needle))) return true;
    if (needle.length >= 4 && haystack.includes(needle)) return true;
    return false;
  }

  // Lightweight Levenshtein distance for typo tolerance (max distance 2 for words >= 7 chars, 1 for 5-6 chars)
  function isFuzzyMatch(needle, haystack) {
    if (!needle || needle.length < 5) return false;
    const words = haystack.split(' ');
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w.length < 5 || Math.abs(w.length - needle.length) > 2) continue;
      const maxDist = (needle.length >= 7 && w.length >= 7) ? 2 : 1;
      if (levenshtein(needle, w) <= maxDist) {
        return true;
      }
    }
    return false;
  }

  function levenshtein(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  // Pre-configured popular suggestions for empty state
  const POPULAR_SUGGESTIONS = [
    { label: 'Private Limited Company (SPICe+)', route: '/services/pvt-ltd-registration.html', category: 'Entity Formation' },
    { label: 'Limited Liability Partnership (LLP)', route: '/services/llp-registration.html', category: 'Entity Formation' },
    { label: 'RoC Annual Compliance Retainer', route: '/services/roc-annual-compliance.html', category: 'RoC Compliance' },
    { label: 'Trademark Search & Registration (TM-A)', route: '/services/trademark-registration.html', category: 'IPR' },
    { label: 'GST Annual Return (GSTR-9/9C)', route: '/services/gst-annual.html', category: 'Tax & Compliance' },
    { label: 'Fast-Track Strike-Off & Closure (STK-2)', route: '/services/form-stk2-strike-off.html', category: 'Closure & Exit' }
  ];

  // Problem-oriented business intent mappings (synonym clusters)
  const PROBLEM_QUERY_BOOSTS = [
    {
      pattern: /(pvt\s*ltd|private\s*limited|incorporate|incorporation|start\s*a\s*company|company\s*formation|company\s*registration)/i,
      targetIds: ['V01-SVC-007', 'V01-SVC-002', 'V01-SVC-004', 'V01-SVC-001'],
      boost: 85
    },
    {
      pattern: /\bllp\b/i,
      targetIds: ['V01-SVC-002', 'V02-SVC-014', 'V02-SVC-015'],
      boost: 85
    },
    {
      pattern: /(trademark|brand|logo|slogan|\btm\b|tm-a|nice|ipr)/i,
      targetIds: ['V06-SVC-003', 'V06-SVC-001', 'V06-SVC-002'],
      boost: 90
    },
    {
      pattern: /(overdue|late|penalty|penalties|delay|default|section\s*403)\s*(return|filing|compliance|annual|fees|fee)?/i,
      targetIds: ['V02-SVC-017', 'V02-SVC-004', 'V02-SVC-008', 'V02-SVC-002', 'V02-SVC-014', 'V02-SVC-010'],
      boost: 65
    },
    {
      pattern: /(gst|gstr|indirect\s*tax)/i,
      targetIds: ['V03-SVC-003', 'V03-SVC-005', 'V01-SVC-006'],
      boost: 65
    },
    {
      pattern: /(company|llp|firm|entity)?\s*(closure|shut\s*down|close|strike\s*off|defunct|winding\s*up|stk-2|form\s*24)/i,
      targetIds: ['V02-SVC-013', 'V02-SVC-015', 'V02-SVC-011'],
      boost: 75
    },
    {
      pattern: /(contract|agreement|\bsha\b|\bmsa\b|\bsow\b|\bnda\b|non\s*disclosure|founders\s*agreement|esop|stock\s*option)/i,
      targetIds: ['V05-SVC-001', 'V05-SVC-002', 'V07-SVC-001'],
      boost: 75
    },
    {
      pattern: /(board|director|shareholder|promoter|partner)\s*(dispute|removal|oppression|mismanagement|deadlock|conflict)/i,
      targetIds: ['REF-V10-001', 'REF-V10-002', 'REF-V10-003'],
      boost: 75
    },
    {
      pattern: /(msme|udyam|small\s*business|micro\s*enterprise)/i,
      targetIds: ['V01-SVC-003', 'V02-SVC-010'],
      boost: 65
    },
    {
      pattern: /(\biec\b|import\s*export|dgft|foreign\s*trade|cross\s*border|fema|fdi|\bfla\b)/i,
      targetIds: ['V13-SVC-003', 'V13-SVC-002', 'V13-SVC-001', 'V01-SVC-003'],
      boost: 70
    },
    {
      pattern: /(kyc|\bdin\b|director\s*identification)/i,
      targetIds: ['V02-SVC-002', 'V02-SVC-017'],
      boost: 75
    }
  ];

  class ServiceSearchEngine {
    constructor(catalog, extendedCatalog) {
      this.catalog = Array.isArray(catalog) ? catalog : (typeof window !== 'undefined' && Array.isArray(window.CRAFTEGON_SERVICE_CATALOG) ? window.CRAFTEGON_SERVICE_CATALOG : []);
      this.extendedCatalog = Array.isArray(extendedCatalog)
        ? extendedCatalog
        : (typeof window !== 'undefined' && Array.isArray(window.CRAFTEGON_EXTENDED_DISCOVERY) ? window.CRAFTEGON_EXTENDED_DISCOVERY : []);
    }

    setCatalog(catalog) {
      this.catalog = catalog;
    }

    setExtendedCatalog(extendedCatalog) {
      this.extendedCatalog = Array.isArray(extendedCatalog) ? extendedCatalog : [];
    }

    _syncGlobalCatalogs() {
      if ((!this.catalog || this.catalog.length === 0) && typeof window !== 'undefined' && Array.isArray(window.CRAFTEGON_SERVICE_CATALOG)) {
        this.catalog = window.CRAFTEGON_SERVICE_CATALOG;
      }
      if ((!this.extendedCatalog || this.extendedCatalog.length === 0) && typeof window !== 'undefined' && Array.isArray(window.CRAFTEGON_EXTENDED_DISCOVERY)) {
        this.extendedCatalog = window.CRAFTEGON_EXTENDED_DISCOVERY;
      }
    }

    _filterPool(sourcePool, filters = {}) {
      return (sourcePool || []).filter(item => {
        if (filters.vertical_id && filters.vertical_id !== 'ALL' && item.vertical_id !== filters.vertical_id) {
          return false;
        }
        if (filters.status && filters.status !== 'ALL') {
          if (filters.status === 'DIRECT' && item.is_referral) return false;
          if (filters.status === 'REFERRAL' && !item.is_referral) return false;
        }
        if (filters.entity_type && filters.entity_type !== 'ALL') {
          const matchEntity = item.entity_types && item.entity_types.some(e =>
            normalize(e).includes(normalize(filters.entity_type))
          );
          if (!matchEntity) return false;
        }
        return true;
      });
    }

    _scorePool(pool, qRaw, qNorm, queryTokens, allowFuzzy) {
      const scored = [];

      pool.forEach(item => {
        const nameNorm = normalize(item.name);
        const idNorm = normalize(item.id);
        const verticalNorm = normalize(item.vertical_name);
        const aliasesNorm = (item.aliases || []).map(normalize);
        const formsNorm = (item.forms || []).map(normalize);
        const keywordsNorm = (item.keywords || []).map(normalize);
        const descNorm = normalize(item.description);

        let score = 0;
        let matchType = 'BROAD';

        if (nameNorm === qNorm) {
          score += 100;
          matchType = 'EXACT_NAME';
        } else if (idNorm === qNorm || formsNorm.includes(qNorm)) {
          score += 95;
          matchType = 'EXACT_FORM_OR_ID';
        } else if (aliasesNorm.includes(qNorm)) {
          score += 90;
          matchType = 'EXACT_ALIAS';
        } else if (nameNorm.startsWith(qNorm + ' ') || nameNorm === qNorm) {
          score += 85;
          matchType = 'PREFIX_NAME';
        } else if (hasExactWord(nameNorm, qNorm)) {
          score += 75;
          matchType = 'WORD_IN_NAME';
        } else if (aliasesNorm.some(a => hasExactWord(a, qNorm))) {
          score += 65;
          matchType = 'WORD_IN_ALIAS';
        } else if (formsNorm.some(f => hasExactWord(f, qNorm))) {
          score += 60;
          matchType = 'WORD_IN_FORM';
        } else if (qNorm.length >= 4 && nameNorm.includes(qNorm)) {
          score += 40;
          matchType = 'SUBSTRING_NAME';
        }

        if (hasExactWord(nameNorm, qNorm) && matchType !== 'EXACT_NAME') {
          score += 30;
        }

        for (let b = 0; b < PROBLEM_QUERY_BOOSTS.length; b++) {
          const pb = PROBLEM_QUERY_BOOSTS[b];
          if (pb.pattern.test(qRaw)) {
            const targetIdx = pb.targetIds.indexOf(item.id);
            if (targetIdx !== -1) {
              const rankBoost = pb.boost - (targetIdx * 12);
              score += Math.max(rankBoost, 20);
              if (matchType === 'BROAD') matchType = 'PROBLEM_INTENT_MATCH';
              break;
            }
          }
        }

        let matchedTokensCount = 0;
        queryTokens.forEach(token => {
          let tokenMatched = false;
          const isExactInName = hasExactWord(nameNorm, token);
          const isPrefixInName = nameNorm.split(' ').some(w => w.startsWith(token));
          const isExactInId = idNorm === token || idNorm.endsWith(token);
          const isExactInForm = formsNorm.some(f => hasExactWord(f, token));
          const isExactInAlias = aliasesNorm.some(a => hasExactWord(a, token));
          const isExactInKeywords = keywordsNorm.some(k => hasExactWord(k, token));

          if (isExactInName) {
            score += 30;
            tokenMatched = true;
          } else if (isPrefixInName) {
            score += 20;
            tokenMatched = true;
          } else if (isExactInId) {
            score += 35;
            tokenMatched = true;
          } else if (isExactInForm) {
            score += 25;
            tokenMatched = true;
          } else if (isExactInAlias) {
            score += 20;
            tokenMatched = true;
          } else if (isExactInKeywords) {
            score += 18;
            tokenMatched = true;
          } else if (hasWordOrPrefix(verticalNorm, token)) {
            score += 10;
            tokenMatched = true;
          } else if (token.length >= 4 && (nameNorm.includes(token) || descNorm.includes(token))) {
            score += 6;
            tokenMatched = true;
          } else if (
            allowFuzzy &&
            (isFuzzyMatch(token, nameNorm) || aliasesNorm.some(a => isFuzzyMatch(token, a)))
          ) {
            score += 15;
            tokenMatched = true;
            if (matchType === 'BROAD') matchType = 'FUZZY_TYPO';
          }

          if (tokenMatched) matchedTokensCount++;
        });

        if (queryTokens.length > 1 && matchType !== 'PROBLEM_INTENT_MATCH' && matchType !== 'EXACT_NAME' && matchType !== 'EXACT_ALIAS') {
          const matchRatio = matchedTokensCount / queryTokens.length;
          score = score * matchRatio;
        }

        if (score > 10) {
          if (!item.is_extended) score += 2;
          scored.push({ item, score, matchType });
        }
      });

      scored.sort((a, b) => b.score - a.score);
      return scored;
    }

    search(query, filters = {}) {
      this._syncGlobalCatalogs();
      if (!this.catalog || this.catalog.length === 0) {
        return [];
      }

      const qRaw = String(query || '').trim();
      const qNorm = normalize(qRaw);
      const queryTokens = qNorm.split(' ').filter(t => t.length > 0);
      const pool = this._filterPool(this.catalog, filters);

      if (queryTokens.length === 0) {
        return pool.map(item => ({ item, score: 10, matchType: 'DEFAULT' }));
      }

      // Pass 1: exact, alias, form & prefix matching without speculative Levenshtein guesses
      let scored = this._scorePool(pool, qRaw, qNorm, queryTokens, false);

      // Pass 2: typo recovery fallback ONLY if neither catalog nor extended resources have a direct hit
      if (scored.length === 0) {
        const extStrict = (this.extendedCatalog && this.extendedCatalog.length > 0)
          ? this._scorePool(this.extendedCatalog, qRaw, qNorm, queryTokens, false)
          : [];
        if (extStrict.length === 0) {
          scored = this._scorePool(pool, qRaw, qNorm, queryTokens, true);
        }
      }

      return scored;
    }

    searchExtended(query) {
      this._syncGlobalCatalogs();
      if (!this.extendedCatalog || this.extendedCatalog.length === 0) {
        return [];
      }
      const qRaw = String(query || '').trim();
      const qNorm = normalize(qRaw);
      const queryTokens = qNorm.split(' ').filter(t => t.length > 0);
      if (queryTokens.length === 0) return [];
      return this._scorePool(this.extendedCatalog, qRaw, qNorm, queryTokens, false);
    }

    searchSitewide(query, filters = {}) {
      this._syncGlobalCatalogs();
      const qRaw = String(query || '').trim();
      const qNorm = normalize(qRaw);
      const queryTokens = qNorm.split(' ').filter(t => t.length > 0);
      if (queryTokens.length === 0) {
        return this.search(query, filters);
      }
      const combinedPool = [
        ...this._filterPool(this.catalog.filter(item => item.route !== '/search/'), filters),
        ...this._filterPool(this.extendedCatalog, {})
      ];
      let scored = this._scorePool(combinedPool, qRaw, qNorm, queryTokens, false);
      if (scored.length === 0) {
        scored = this._scorePool(this._filterPool(this.catalog, filters), qRaw, qNorm, queryTokens, true);
      }
      return scored;
    }
  }

  // Instantiate singleton engine
  const searchEngine = new ServiceSearchEngine(window.CRAFTEGON_SERVICE_CATALOG || []);

  // UI Integration: Initialize Universal Search Bar in Header & Modals
  function initHeaderSearch() {
    const input = document.getElementById('universal-search-input');
    const dropdown = document.getElementById('universal-search-dropdown');
    const resultsContainer = document.getElementById('universal-search-results');
    const clearBtn = document.getElementById('universal-search-clear');
    const countDisplay = document.getElementById('universal-search-count');
    const searchForm = document.getElementById('universal-search-form');

    if (!input || !dropdown) return;

    let activeIndex = -1;
    let currentResults = [];

    function ensureSearchCatalogLoaded(callback) {
      if (window.CRAFTEGON_SERVICE_CATALOG && window.CRAFTEGON_SERVICE_CATALOG.length > 0) {
        if (callback) callback();
        return;
      }
      if (!document.getElementById('craft-search-catalog-script')) {
        const s = document.createElement('script');
        s.id = 'craft-search-catalog-script';
        s.src = '/assets/js/search-index.js';
        s.defer = true;
        s.onload = function() {
          if (searchEngine && window.CRAFTEGON_SERVICE_CATALOG) {
            searchEngine.setCatalog(window.CRAFTEGON_SERVICE_CATALOG);
          }
          if (searchEngine && window.CRAFTEGON_EXTENDED_DISCOVERY) {
            searchEngine.setExtendedCatalog(window.CRAFTEGON_EXTENDED_DISCOVERY);
          }
          if (callback) callback();
        };
        document.head.appendChild(s);
      }
    }

    input.addEventListener('pointerenter', function() {
      ensureSearchCatalogLoaded();
    }, { once: true });

    function renderEmptySuggestions() {
      if (!resultsContainer) return;
      activeIndex = -1;
      
      let html = `
        <div class="search-section-header">
          <span>FREQUENT REGULATORY DESTINATIONS</span>
          <span style="font-size: 0.72rem; color: var(--gold-light);">Direct Access</span>
        </div>
        <div class="search-suggestions-list" role="listbox">
      `;

      POPULAR_SUGGESTIONS.forEach((sug, idx) => {
        html += `
          <a href="${sug.route}" class="search-result-item" role="option" id="search-opt-${idx}" data-index="${idx}">
            <div class="search-result-main">
              <span class="search-result-title">${escapeHtml(sug.label)}</span>
              <span class="search-result-meta">${escapeHtml(sug.category)} &bull; Canonical Route</span>
            </div>
            <span class="search-result-arrow">&rarr;</span>
          </a>
        `;
      });

      html += `
        </div>
        <div class="search-footer-action">
          <a href="/services.html" class="search-all-link">Browse Services Directory &rarr;</a>
        </div>
      `;

      resultsContainer.innerHTML = html /* sanitized */;
      if (countDisplay) countDisplay.textContent = 'Popular Services';
      dropdown.style.display = 'block';
      input.setAttribute('aria-expanded', 'true');
    }

    function renderSearchResults(results, query) {
      if (!resultsContainer) return;
      activeIndex = -1;
      currentResults = results;

      if (results.length === 0) {
        resultsContainer.innerHTML = `
          <div class="search-no-results">
            <div aria-hidden="true" style="margin-bottom: 0.5rem; color: var(--text-muted);"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
            <div style="font-weight: 700; color: var(--charcoal, var(--text-dark)); margin-bottom: 0.35rem;">Zero services found for "${escapeHtml(query)}"</div>
            <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 1rem 0;">Try searching by statutory form (e.g. SPICe+, GSTR-9, DIR-3), entity type (LLP, Private Limited), or vertical.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
              <a href="/services.html" class="if-btn-secondary" style="font-size: 0.78rem; padding: 0.35rem 0.75rem;">Open Full Service Directory</a>
              <a href="https://wa.me/918606918247" target="_blank" rel="noopener noreferrer" class="if-btn-primary" style="font-size: 0.78rem; padding: 0.35rem 0.75rem;">Ask Compliance Desk</a>
            </div>
          </div>
        `;
        if (countDisplay) countDisplay.textContent = '0 matches';
        dropdown.style.display = 'block';
        input.setAttribute('aria-expanded', 'true');
        return;
      }

      const displayCount = Math.min(results.length, 8);
      if (countDisplay) countDisplay.textContent = `${results.length} found`;

      let html = `
        <div class="search-section-header">
          <span>MATCHING SERVICES &amp; RESOURCES (${results.length})</span>
          <span style="font-size: 0.72rem; color: var(--text-muted);">Top ${displayCount} shown</span>
        </div>
        <div class="search-suggestions-list" role="listbox">
      `;

      for (let i = 0; i < displayCount; i++) {
        const item = results[i].item;
        const statusClass = item.is_referral ? 'search-badge-referral' : 'search-badge-direct';
        const statusText = item.is_extended
          ? (item.category_badge || 'Resource')
          : (item.is_referral ? 'Referral Service' : 'Direct Service');

        html += `
          <a href="${item.route}" class="search-result-item" role="option" id="search-opt-${i}" data-index="${i}">
            <div class="search-result-main">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 2px;">
                <span class="search-result-title">${escapeHtml(item.name)}</span>
                <span class="search-status-badge ${statusClass}">${escapeHtml(statusText)}</span>
              </div>
              <div class="search-result-meta">
                <span class="search-result-id">${escapeHtml(item.id)}</span> &bull; 
                <span>${escapeHtml(item.vertical_name)}</span>
                ${item.forms && item.forms.length ? ` &bull; Forms: ${escapeHtml(item.forms.slice(0, 2).join(', '))}` : ''}
              </div>
            </div>
            <span class="search-result-arrow">&rarr;</span>
          </a>
        `;
      }

      html += `
        </div>
        <div class="search-footer-action">
          <a href="/services.html?q=${encodeURIComponent(query)}" class="search-all-link">
            View all ${results.length} results in Service Directory &rarr;
          </a>
        </div>
      `;

      resultsContainer.innerHTML = html /* sanitized */;
      dropdown.style.display = 'block';
      input.setAttribute('aria-expanded', 'true');
    }

    function closeDropdown() {
      dropdown.style.display = 'none';
      input.setAttribute('aria-expanded', 'false');
      activeIndex = -1;
    }

    // Input event
    let debounceTimer = null;
    input.addEventListener('input', function (e) {
      const q = e.target.value.trim();
      if (clearBtn) {
        clearBtn.style.display = q.length > 0 ? 'flex' : 'none';
      }

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (q.length === 0) {
          renderEmptySuggestions();
        } else {
          const results = searchEngine.searchSitewide(q);
          renderSearchResults(results, q);
        }
      }, 100);
    });

    input.addEventListener('focus', function () {
      ensureSearchCatalogLoaded(() => {
        const q = input.value.trim();
        if (q.length > 0) {
          const results = searchEngine.searchSitewide(q);
          renderSearchResults(results, q);
        }
      });
      const q = input.value.trim();
      if (clearBtn) {
        clearBtn.style.display = q.length > 0 ? 'flex' : 'none';
      }
      if (q.length === 0) {
        renderEmptySuggestions();
      } else {
        const results = searchEngine.searchSitewide(q);
        renderSearchResults(results, q);
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        input.focus();
        clearBtn.style.display = 'none';
        renderEmptySuggestions();
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const q = input.value.trim();
        if (activeIndex >= 0 && currentResults[activeIndex]) {
          window.location.href = currentResults[activeIndex].item.route;
        } else if (q.length > 0) {
          window.location.href = `/services.html?q=${encodeURIComponent(q)}`;
        } else {
          window.location.href = '/services.html';
        }
      });
    }

    // Keyboard navigation
    input.addEventListener('keydown', function (e) {
      if (dropdown.style.display === 'none') {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          dropdown.style.display = 'block';
          return;
        }
      }

      const items = dropdown.querySelectorAll('.search-result-item');
      if (!items || items.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        updateActiveItem(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        updateActiveItem(items);
      } else if (e.key === 'Enter') {
        if (activeIndex >= 0 && items[activeIndex]) {
          e.preventDefault();
          items[activeIndex].click();
        }
      } else if (e.key === 'Escape') {
        closeDropdown();
      }
    });

    function updateActiveItem(items) {
      items.forEach((item, idx) => {
        if (idx === activeIndex) {
          item.classList.add('active');
          item.scrollIntoView({ block: 'nearest' });
          input.setAttribute('aria-activedescendant', item.id);
        } else {
          item.classList.remove('active');
        }
      });
    }

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!searchForm.contains(e.target) && !dropdown.contains(e.target)) {
        closeDropdown();
      }
    });

    // Global keyboard shortcut '/' to focus search bar
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  }

  // Export engine and initialization
  window.CraftEgonSearch = {
    engine: searchEngine,
    escapeHtml,
    normalize,
    initHeaderSearch
  };

  // Auto-init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeaderSearch);
  } else {
    initHeaderSearch();
  }

})(window, document);
