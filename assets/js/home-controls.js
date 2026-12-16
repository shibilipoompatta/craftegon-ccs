/**
 * CRAFTEGON CORPORATE SERVICES (CCS): HOMEPAGE INTERACTIVE CONTROLS
 * Stage lifecycle tabs, hero live service autocomplete, and Kerala sector switcher.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initStageTabs();
    initKeralaSectorSwitcher();
    initFrontSearch();
  });

  function initStageTabs() {
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.stage-tab-btn'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.stage-panel'));
    if (!tabButtons.length || !panels.length) return;

    function activateTab(index) {
      if (index < 0 || index >= tabButtons.length) return;
      var btn = tabButtons[index];
      var targetId = btn.getAttribute('data-stage');

      tabButtons.forEach(function (b, i) {
        var isActive = i === index;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        b.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      panels.forEach(function (p) {
        var isTarget = p.id === targetId;
        p.classList.toggle('active', isTarget);
        p.setAttribute('aria-hidden', isTarget ? 'false' : 'true');
      });

      btn.focus();
    }

    tabButtons.forEach(function (btn, index) {
      var isInitiallyActive = btn.classList.contains('active');
      btn.setAttribute('tabindex', isInitiallyActive ? '0' : '-1');
      btn.setAttribute('aria-selected', isInitiallyActive ? 'true' : 'false');

      btn.addEventListener('click', function () {
        activateTab(index);
      });

      btn.addEventListener('keydown', function (e) {
        var newIndex = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          newIndex = (index + 1) % tabButtons.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          newIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        } else if (e.key === 'Home') {
          e.preventDefault();
          newIndex = 0;
        } else if (e.key === 'End') {
          e.preventDefault();
          newIndex = tabButtons.length - 1;
        }
        if (newIndex !== null) {
          activateTab(newIndex);
        }
      });
    });
  }

  function initFrontSearch() {
    var input = document.getElementById('home-front-search-input');
    var dropdown = document.getElementById('home-front-search-dropdown');
    var resultsContainer = document.getElementById('home-front-search-results');
    if (!input || !dropdown || !resultsContainer) return;

    var debounceTimer = null;

    function escapeHtml(s) {
      return String(s || '').replace(/[&<>"']/g, function (m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
      });
    }

    input.addEventListener('input', function (e) {
      var q = e.target.value.trim().toLowerCase();
      clearTimeout(debounceTimer);

      if (!q) {
        dropdown.style.display = 'none';
        resultsContainer.replaceChildren();
        return;
      }

      debounceTimer = setTimeout(function () {
        var matches = [];
        if (window.CraftEgonSearch && window.CraftEgonSearch.engine) {
          var results = window.CraftEgonSearch.engine.search(q);
          matches = results.slice(0, 6).map(function (r) {
            return {
              name: r.item.name,
              route: r.item.route,
              vertical: r.item.vertical_name || 'Corporate Service',
              id: r.item.id
            };
          });
        } else if (Array.isArray(window.CRAFTEGON_SERVICE_CATALOG)) {
          matches = window.CRAFTEGON_SERVICE_CATALOG.filter(function (s) {
            return s.name.toLowerCase().indexOf(q) !== -1 || (s.id && s.id.toLowerCase().indexOf(q) !== -1);
          }).slice(0, 6);
        }

        if (matches.length > 0) {
          var html = '';
          matches.forEach(function (m) {
            var safeRoute = (typeof m.route === 'string' && (m.route.indexOf('/') === 0 || m.route.indexOf('https://') === 0)) ? escapeHtml(m.route) : '#';
            html += '<a href="' + safeRoute + '" class="front-search-result-item">' +
              '<div>' +
                '<div class="front-result-title">' + escapeHtml(m.name) + '</div>' +
                '<div class="front-result-meta">' + escapeHtml(m.vertical || m.vertical_name || 'Corporate Practice') + ' | ' + escapeHtml(m.id || '') + '</div>' +
              '</div>' +
              '<span style="color:var(--accent-primary); font-weight:700;">Open</span>' +
            '</a>';
          });
          html += '<div style="padding:0.65rem 1rem; background:var(--bg-warm); border-top:1px solid var(--border-subtle); text-align:center;">' +
            '<a href="/services.html?q=' + encodeURIComponent(q) + '" style="display:inline-flex;align-items:center;min-height:44px;font-size:0.84rem;font-weight:700;color:var(--accent-primary);text-decoration:none;">View all results in Services Directory</a>' +
          '</div>';
          resultsContainer.innerHTML = html;
          dropdown.style.display = 'block';
        } else {
          resultsContainer.innerHTML = '<div style="padding:1rem; text-align:center; font-size:0.88rem; color:var(--ink-muted);">' +
            'No matching corporate services found for "' + escapeHtml(q) + '". ' +
            '<br><a href="/services.html" style="display:inline-flex;align-items:center;min-height:44px;color:var(--accent-primary); font-weight:700;">Browse Services Directory</a>' +
          '</div>';
          dropdown.style.display = 'block';
        }
      }, 100);
    });

    document.addEventListener('click', function (e) {
      if (!input.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    });
  }

  function initKeralaSectorSwitcher() {
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.kl-sector-tab-btn'));
    var tabPanels = Array.prototype.slice.call(document.querySelectorAll('.kl-sector-panel'));
    if (!tabButtons.length || !tabPanels.length) return;

    function activateSector(idx) {
      var btn = tabButtons[idx];
      if (!btn) return;
      var targetId = btn.getAttribute('data-sector-target');

      tabButtons.forEach(function (b, i) {
        var selected = i === idx;
        b.classList.toggle('is-active', selected);
        b.setAttribute('aria-selected', selected ? 'true' : 'false');
        b.setAttribute('tabindex', selected ? '0' : '-1');
      });

      tabPanels.forEach(function (p) {
        var match = p.id === targetId;
        p.classList.toggle('is-active', match);
        p.hidden = !match;
      });
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () { activateSector(idx); });
      btn.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabButtons.length - 1;
        if (next !== null) {
          e.preventDefault();
          activateSector(next);
          tabButtons[next].focus();
        }
      });
    });
  }
})();
