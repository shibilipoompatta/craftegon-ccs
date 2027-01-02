// Dynamic Keyword / Geo Insertion (DKI) for Google & Meta Ads
(function() {
  try {
    var sp = new URLSearchParams(window.location.search);
    var geo = sp.get('location') || sp.get('geo') || sp.get('city');
    if (geo) {
      var badges = document.querySelectorAll('.desk-eyebrow-badge span');
      if (badges.length > 0) {
        badges[0].textContent += ' • ' + geo.toUpperCase() + ' DESK';
      }
    }
  } catch(e) {}
})();
