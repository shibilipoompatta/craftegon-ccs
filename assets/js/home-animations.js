/**
 * CraftEgon Corporate Services (CCS): Homepage Motion & Visibility Guard
 * Ensures cards remain immediately readable across fast scrolls, hash jumps, and tab switches
 * without blocking mobile main-thread layout during initial paint.
 */
(function() {
  'use strict';

  var els = document.querySelectorAll('.reveal-on-scroll');
  if (!els.length) return;
  for (var i = 0; i < els.length; i++) {
    els[i].classList.add('is-revealed');
  }
})();
