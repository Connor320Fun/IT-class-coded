const gameSearch = document.getElementById('gameSearch');
const gameCards = Array.from(document.querySelectorAll('.game-card'));
const gameFilters = Array.from(document.querySelectorAll('.filter-chip'));
const gameCount = document.getElementById('gameCount');
const emptyGames = document.getElementById('emptyGames');
let activeFilter = 'all';

function filterGames() {
  const query = gameSearch.value.trim().toLowerCase();
  let visibleCount = 0;

  gameCards.forEach(card => {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const matchesQuery = card.dataset.name.includes(query) || card.textContent.toLowerCase().includes(query);
    const visible = matchesCategory && matchesQuery;
    card.hidden = !visible;
    if (visible) visibleCount++;
  });

  gameCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'game' : 'games'}`;
  emptyGames.classList.toggle('hidden', visibleCount > 0);
}

gameSearch.addEventListener('input', filterGames);
gameFilters.forEach(button => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    gameFilters.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    filterGames();
  });
});
