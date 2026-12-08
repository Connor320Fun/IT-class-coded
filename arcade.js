const favoriteStorageKey = 'pixelArcade_favorites';
const recentStorageKey = 'pixelArcade_recent';
const gameSearch = document.getElementById('gameSearch');
const gameFilters = Array.from(document.querySelectorAll('.filter-chip'));
const gameCount = document.getElementById('gameCount');
const emptyGames = document.getElementById('emptyGames');
const favoriteCount = document.getElementById('favoriteCount');
const emptyFavorites = document.getElementById('emptyFavorites');
const favoritesGrid = document.getElementById('favoritesGrid');
const recentGames = document.getElementById('recentGames');
const recentGrid = document.getElementById('recentGrid');
const libraryNotice = document.getElementById('libraryNotice');
const activityStatus = document.getElementById('activityStatus');
const sourceCards = Array.from(document.querySelectorAll('#gameGrid > .game-card'));
const gamesByHref = new Map(sourceCards.map(card => [card.getAttribute('href'), card]));
let activeFilter = 'all';
let favorites = loadList(favoriteStorageKey);
let recent = loadList(recentStorageKey).slice(0, 6);

function loadList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(saved)
      ? [...new Set(saved.filter(href => typeof href === 'string' && gamesByHref.has(href)))]
      : [];
  } catch (error) {
    console.warn(`Could not read ${key} from browser storage.`, error);
    return [];
  }
}

function saveList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    libraryNotice.textContent = '';
    return true;
  } catch (error) {
    libraryNotice.textContent = 'Your browser blocked local saving. These changes will last until you leave this page.';
    console.warn(`Could not save ${key} to browser storage.`, error);
    return false;
  }
}

function createCard(sourceCard) {
  const wrapper = document.createElement('div');
  wrapper.className = 'game-card-wrap';
  wrapper.dataset.href = sourceCard.getAttribute('href');
  wrapper.dataset.category = sourceCard.dataset.category;
  wrapper.dataset.name = sourceCard.dataset.name;

  const link = sourceCard.cloneNode(true);
  const favoriteButton = document.createElement('button');
  favoriteButton.type = 'button';
  favoriteButton.className = 'favorite-toggle';
  favoriteButton.dataset.favoriteHref = sourceCard.getAttribute('href');
  favoriteButton.setAttribute('aria-pressed', 'false');
  const star = document.createElement('span');
  star.setAttribute('aria-hidden', 'true');
  favoriteButton.appendChild(star);

  wrapper.append(link, favoriteButton);
  updateFavoriteButton(favoriteButton);
  return wrapper;
}

function updateFavoriteButton(button) {
  const title = gamesByHref.get(button.dataset.favoriteHref)?.querySelector('strong')?.textContent || 'game';
  const selected = favorites.includes(button.dataset.favoriteHref);
  button.setAttribute('aria-pressed', String(selected));
  button.setAttribute('aria-label', `${selected ? 'Remove' : 'Add'} ${title} ${selected ? 'from' : 'to'} favorites`);
  button.firstElementChild.textContent = selected ? '★' : '☆';
}

function renderPersonalLists() {
  favoritesGrid.replaceChildren(...favorites
    .map(href => gamesByHref.get(href))
    .filter(Boolean)
    .map(createCard));
  favoriteCount.textContent = `${favorites.length} ${favorites.length === 1 ? 'game' : 'games'}`;
  emptyFavorites.classList.toggle('hidden', favorites.length > 0);

  recentGrid.replaceChildren(...recent
    .map(href => gamesByHref.get(href))
    .filter(Boolean)
    .map(createCard));
  recentGames.classList.toggle('hidden', recent.length === 0);

  document.querySelectorAll('.favorite-toggle').forEach(updateFavoriteButton);
}

function filterGames() {
  const query = gameSearch.value.trim().toLowerCase();
  let visibleCount = 0;

  document.querySelectorAll('#gameGrid > .game-card-wrap').forEach(card => {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const matchesQuery = card.dataset.name.includes(query) || card.textContent.toLowerCase().includes(query);
    const visible = matchesCategory && matchesQuery;
    card.hidden = !visible;
    if (visible) visibleCount++;
  });

  gameCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'game' : 'games'}`;
  emptyGames.classList.toggle('hidden', visibleCount > 0);
}

sourceCards.forEach(card => {
  const wrapper = createCard(card);
  card.replaceWith(wrapper);
});

document.getElementById('gameGrid').querySelectorAll('.game-card-wrap').forEach(wrapper => {
  wrapper.hidden = false;
});

document.addEventListener('click', event => {
  const favoriteButton = event.target.closest('.favorite-toggle');
  if (favoriteButton) {
    const href = favoriteButton.dataset.favoriteHref;
    const wasFavorite = favorites.includes(href);
    favorites = favorites.includes(href)
      ? favorites.filter(item => item !== href)
      : [href, ...favorites];
    saveList(favoriteStorageKey, favorites);
    renderPersonalLists();
    const title = gamesByHref.get(href)?.querySelector('strong')?.textContent || 'Game';
    activityStatus.textContent = `${title} ${wasFavorite ? 'removed from' : 'added to'} favorites.`;
    return;
  }

  const gameLink = event.target.closest('.game-card');
  const href = gameLink?.getAttribute('href');
  if (!href || !gamesByHref.has(href)) return;
  recent = [href, ...recent.filter(item => item !== href)].slice(0, 6);
  saveList(recentStorageKey, recent);
  renderPersonalLists();
  activityStatus.textContent = `${gamesByHref.get(href)?.querySelector('strong')?.textContent || 'Game'} added to recently played.`;
});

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

window.addEventListener('storage', event => {
  if (event.key !== favoriteStorageKey && event.key !== recentStorageKey) return;
  if (event.key === favoriteStorageKey) favorites = loadList(favoriteStorageKey);
  if (event.key === recentStorageKey) recent = loadList(recentStorageKey).slice(0, 6);
  renderPersonalLists();
});

renderPersonalLists();
filterGames();
