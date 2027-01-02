(function () {
  "use strict";
  function activateAsyncStylesheets() {
    var links = document.querySelectorAll('link[data-async-css]');
    for (var i = 0; i < links.length; i++) {
      (function (link) {
        if (!link) return;
        var activate = function () {
          if (link.media !== 'all') link.media = 'all';
        };
        if (link.sheet) {
          activate();
          return;
        }
        link.addEventListener('load', activate, { once: true });
        var timeoutMs = parseInt(link.getAttribute('data-async-css') || '1000', 10);
        if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
          setTimeout(activate, timeoutMs);
        }
      })(links[i]);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', activateAsyncStylesheets, { once: true });
  } else {
    activateAsyncStylesheets();
  }
  activateAsyncStylesheets();
})();
