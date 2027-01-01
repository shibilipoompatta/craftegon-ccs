let currentCategory = 'all';

function filterCategory(category, button) {
  currentCategory = category;
  document.querySelectorAll('.conv-filter-chip').forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');
  applyFilters();
}

function filterConvCards() {
  applyFilters();
}

function applyFilters() {
  const searchInput = document.getElementById('conv-search-input');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
  const cards = document.querySelectorAll('.tools-hub-card');
  const emptyState = document.getElementById('conv-empty-state');
  let visibleCount = 0;

  cards.forEach(card => {
    const categoryMatch = (currentCategory === 'all' || card.getAttribute('data-category') === currentCategory);
    const cardText = (card.textContent || card.innerText || '').toLowerCase();
    const searchMatch = !query || cardText.includes(query);

    if (categoryMatch && searchMatch) {
      card.style.display = 'flex';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  // Show/hide all tool sections dynamically if all cards inside them are hidden
  document.querySelectorAll('.bento-section, .spotlight-section').forEach(section => {
    const sectionCards = section.querySelectorAll('.tools-hub-card');
    if (sectionCards.length > 0) {
      const hasVisible = Array.from(sectionCards).some(c => c.style.display !== 'none');
      section.style.display = hasVisible ? 'block' : 'none';
    }
  });

  if (emptyState) {
    emptyState.style.display = (visibleCount === 0) ? 'block' : 'none';
  }
}

function resetFilters() {
  const searchInput = document.getElementById('conv-search-input');
  if (searchInput) searchInput.value = '';
  currentCategory = 'all';
  const allBtn = document.querySelector('.conv-filter-chip');
  if (allBtn) {
    document.querySelectorAll('.conv-filter-chip').forEach(btn => btn.classList.remove('active'));
    allBtn.classList.add('active');
  }
  applyFilters();
}

document.addEventListener('DOMContentLoaded', function() {
  var input = document.querySelector('[data-conv-filter-input]');
  if (input) input.addEventListener('input', function() { if (typeof filterConvCards === 'function') filterConvCards(); });
  document.querySelectorAll('.conv-filter-chip[data-filter-cat]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof filterCategory === 'function') filterCategory(this.getAttribute('data-filter-cat'), this);
    });
  });
  var resetBtn = document.querySelector('[data-reset-filters]');
  if (resetBtn) resetBtn.addEventListener('click', function() { if (typeof resetFilters === 'function') resetFilters(); });
});
