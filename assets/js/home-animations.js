/**
 * CraftEgon Corporate Services (CCS): Homepage Scroll Reveal Animations
 * Zero-thrash IntersectionObserver reveals with fast-scroll & tab-switch safety
 */
(function() {
  'use strict';

  var revealEls = Array.prototype.slice.call(document.querySelectorAll(
    '.bento-tile, .why-card, .process-card, .knowledge-card, .problem-card, .trust-metric-item, .section-header-centered, .section-header-left'
  ));

  if (!revealEls.length) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var vh = window.innerHeight || document.documentElement.clientHeight || 800;
  var pending = [];

  // Batch layout reads before style/class mutations to avoid forced reflows
  var rects = revealEls.map(function(el) {
    return el.getBoundingClientRect();
  });

  revealEls.forEach(function(el, i) {
    if (rects[i].top <= vh + 40 || el.closest('[aria-hidden="true"]')) {
      return;
    }
    el.classList.add('reveal-on-scroll');
    el.style.transitionDelay = ((i % 4) * 45) + 'ms';
    pending.push(el);
  });

  if (!pending.length) return;

  function revealEl(el) {
    el.classList.add('is-revealed');
  }

  function revealVisibleOrPassed() {
    var curVh = window.innerHeight || document.documentElement.clientHeight || 800;
    for (var i = pending.length - 1; i >= 0; i--) {
      var el = pending[i];
      if (!el || el.classList.contains('is-revealed')) {
        pending.splice(i, 1);
        continue;
      }
      var r = el.getBoundingClientRect();
      if (r.top <= curVh + 100 && r.height > 0) {
        revealEl(el);
        pending.splice(i, 1);
      }
    }
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      var curVh = window.innerHeight || document.documentElement.clientHeight || 800;
      entries.forEach(function(entry) {
        if (entry.isIntersecting || entry.boundingClientRect.top <= curVh + 100) {
          revealEl(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: '80px 0px 80px 0px'
    });

    pending.forEach(function(el) {
      observer.observe(el);
    });
  } else {
    pending.forEach(revealEl);
  }

  window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
  window.addEventListener('hashchange', function() {
    window.requestAnimationFrame(revealVisibleOrPassed);
  });
  setTimeout(function() {
    pending.forEach(revealEl);
    pending.length = 0;
  }, 2200);
})();
