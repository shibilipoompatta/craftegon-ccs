function filterCategory(category, button) {
  document.querySelectorAll('.kb-filter-btn').forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');

  const cards = document.querySelectorAll('.kb-card');
  cards.forEach(card => {
    if (category === 'all' || card.getAttribute('data-category') === category) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

function filterKnowledgeCards() {
  const query = document.getElementById('kb-search-input').value.toLowerCase();
  const cards = document.querySelectorAll('.kb-card');
  cards.forEach(card => {
    const title = card.querySelector('.kb-card-title').innerText.toLowerCase();
    const desc = card.querySelector('.kb-card-desc').innerText.toLowerCase();
    const tag = card.querySelector('.kb-card-tag').innerText.toLowerCase();
    if (title.includes(query) || desc.includes(query) || tag.includes(query)) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

document.addEventListener('DOMContentLoaded', function() {
  var input = document.querySelector('[data-kb-filter-input]');
  if (input) input.addEventListener('input', function() { if (typeof filterKnowledgeCards === 'function') filterKnowledgeCards(); });
  document.querySelectorAll('.kb-filter-btn[data-kb-cat]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof filterCategory === 'function') filterCategory(this.getAttribute('data-kb-cat'), this);
    });
  });
});
