const API_BASE = '/api/games';

const state = {
  games: [],
  filterStatus: 'all',
  search: '',
  sort: 'newest',
  selectedGame: null,
};

const els = {
  gamesGrid: document.getElementById('gamesGrid'),
  errorBanner: document.getElementById('errorBanner'),
  errorBannerText: document.getElementById('errorBannerText'),
  closeErrorBtn: document.getElementById('closeErrorBtn'),
  statusTabs: document.getElementById('statusTabs'),
  searchInput: document.getElementById('searchInput'),
  sortSelect: document.getElementById('sortSelect'),
  statTotal: document.getElementById('statTotal'),
  statCompleted: document.getElementById('statCompleted'),
  statHours: document.getElementById('statHours'),
  statAvgRating: document.getElementById('statAvgRating'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  openAddModalBtn: document.getElementById('openAddModalBtn'),
  detailModal: document.getElementById('detailModal'),
  closeDetailModalBtn: document.getElementById('closeDetailModalBtn'),
  detailStatusBadge: document.getElementById('detailStatusBadge'),
  detailTitle: document.getElementById('detailTitle'),
  detailMeta: document.getElementById('detailMeta'),
  detailRating: document.getElementById('detailRating'),
  detailHours: document.getElementById('detailHours'),
  detailPlatform: document.getElementById('detailPlatform'),
  detailReview: document.getElementById('detailReview'),
  deleteGameBtn: document.getElementById('deleteGameBtn'),
  editFromDetailBtn: document.getElementById('editFromDetailBtn'),
  formModal: document.getElementById('formModal'),
  formModalTitle: document.getElementById('formModalTitle'),
  closeFormModalBtn: document.getElementById('closeFormModalBtn'),
  cancelFormBtn: document.getElementById('cancelFormBtn'),
  gameForm: document.getElementById('gameForm'),
  gameIdInput: document.getElementById('gameIdInput'),
  titleInput: document.getElementById('titleInput'),
  studioInput: document.getElementById('studioInput'),
  platformInput: document.getElementById('platformInput'),
  statusInput: document.getElementById('statusInput'),
  ratingInput: document.getElementById('ratingInput'),
  hoursInput: document.getElementById('hoursInput'),
  coverUrlInput: document.getElementById('coverUrlInput'),
  reviewInput: document.getElementById('reviewInput'),
};

function showError(message) {
  els.errorBannerText.textContent = message;
  els.errorBanner.classList.remove('hidden');
}

function hideError() {
  els.errorBanner.classList.add('hidden');
  els.errorBannerText.textContent = '';
}

function initTheme() {
  const saved = localStorage.getItem('checkpoint-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  els.themeToggleBtn.textContent = saved === 'dark' ? 'Light Mode' : 'Dark Mode';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('checkpoint-theme', next);
  els.themeToggleBtn.textContent = next === 'dark' ? 'Light Mode' : 'Dark Mode';
}

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

async function loadGames() {
  try {
    hideError();
    const params = new URLSearchParams();
    if (state.filterStatus !== 'all') params.set('status', state.filterStatus);
    if (state.search.trim()) params.set('search', state.search.trim());
    if (state.sort) params.set('sort', state.sort);

    const query = params.toString();
    const result = await apiRequest(query ? `${API_BASE}?${query}` : API_BASE);
    state.games = Array.isArray(result) ? result : result.games || [];
    renderStats();
    renderGames();
  } catch (err) {
    showError(err.message);
  }
}

function renderStats() {
  const total = state.games.length;
  const completed = state.games.filter((g) => g.status === 'completed').length;
  const hours = state.games.reduce((sum, g) => sum + (Number(g.hoursPlayed) || 0), 0);
  const rated = state.games.filter((g) => typeof g.rating === 'number' && g.rating > 0);
  const avg = rated.length
    ? (rated.reduce((sum, g) => sum + g.rating, 0) / rated.length).toFixed(1)
    : '—';

  els.statTotal.textContent = total;
  els.statCompleted.textContent = completed;
  els.statHours.textContent = `${hours}h`;
  els.statAvgRating.textContent = avg === '—' ? '—' : `${avg} / 5`;
}

function renderGames() {
  if (!state.games.length) {
    els.gamesGrid.innerHTML = `
      <div class="empty-state">
        <p>No games logged for this view yet.</p>
        <p class="muted">Click <strong>+ Log Game</strong> to add your first entry.</p>
      </div>
    `;
    return;
  }

  els.gamesGrid.innerHTML = state.games
    .map((game) => {
      const id = game._id || game.id;
      const ratingText = game.rating ? `★ ${Number(game.rating).toFixed(1)}` : 'Unrated';
      const hoursText = game.hoursPlayed ? `${game.hoursPlayed}h` : '0h';
      const cover = game.coverUrl
        ? `<img class="card-cover" src="${escapeHtml(game.coverUrl)}" alt="${escapeHtml(game.title)}" loading="lazy" />`
        : `<div class="card-cover-placeholder">${escapeHtml((game.title || '?').slice(0, 2).toUpperCase())}</div>`;

      return `
        <article class="game-card" data-id="${escapeHtml(id)}">
          ${cover}
          <div class="card-body">
            <div class="card-top">
              <span class="badge badge-${escapeHtml(game.status || 'playing')}">${escapeHtml(game.status || 'playing')}</span>
              <span class="card-platform">${escapeHtml(game.platform || 'PC')}</span>
            </div>
            <h3 class="card-title">${escapeHtml(game.title)}</h3>
            <p class="card-studio">${escapeHtml(game.studio || 'Independent')}</p>
            <div class="card-footer">
              <span class="card-rating">${ratingText}</span>
              <span class="card-hours">${hoursText}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openDetailModal(game) {
  state.selectedGame = game;
  els.detailStatusBadge.textContent = game.status || 'playing';
  els.detailStatusBadge.className = `badge badge-${game.status || 'playing'}`;
  els.detailTitle.textContent = game.title;
  els.detailMeta.textContent = `${game.studio || 'Unknown Studio'} • Logged ${formatDate(game.createdAt)}`;
  els.detailRating.textContent = game.rating ? `${game.rating} / 5` : 'Not rated';
  els.detailHours.textContent = `${game.hoursPlayed || 0} hrs`;
  els.detailPlatform.textContent = game.platform || 'PC';
  els.detailReview.textContent = game.review?.trim() || 'No diary notes added for this game yet.';
  els.detailModal.classList.remove('hidden');
}

function closeDetailModal() {
  els.detailModal.classList.add('hidden');
  state.selectedGame = null;
}

function openFormModal(game = null) {
  hideError();
  if (game) {
    els.formModalTitle.textContent = 'Edit Game Entry';
    els.gameIdInput.value = game._id || game.id || '';
    els.titleInput.value = game.title || '';
    els.studioInput.value = game.studio || '';
    els.platformInput.value = game.platform || 'PC';
    els.statusInput.value = game.status || 'playing';
    els.ratingInput.value = game.rating ?? '';
    els.hoursInput.value = game.hoursPlayed ?? '';
    els.coverUrlInput.value = game.coverUrl || '';
    els.reviewInput.value = game.review || '';
  } else {
    els.formModalTitle.textContent = 'Log Game';
    els.gameForm.reset();
    els.gameIdInput.value = '';
    els.platformInput.value = 'PC';
    els.statusInput.value = 'playing';
  }
  els.formModal.classList.remove('hidden');
  els.titleInput.focus();
}

function closeFormModal() {
  els.formModal.classList.add('hidden');
  els.gameForm.reset();
  els.gameIdInput.value = '';
}

async function handleFormSubmit(e) {
  e.preventDefault();
  hideError();

  const payload = {
    title: els.titleInput.value.trim(),
    studio: els.studioInput.value.trim(),
    platform: els.platformInput.value,
    status: els.statusInput.value,
    rating: els.ratingInput.value === '' ? 0 : Number(els.ratingInput.value),
    hoursPlayed: els.hoursInput.value === '' ? 0 : Number(els.hoursInput.value),
    coverUrl: els.coverUrlInput.value.trim(),
    review: els.reviewInput.value.trim(),
  };

  if (!payload.title) {
    showError('Game title is required.');
    return;
  }

  const editId = els.gameIdInput.value;

  try {
    if (editId) {
      await apiRequest(`${API_BASE}/${editId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiRequest(API_BASE, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    closeFormModal();
    await loadGames();
  } catch (err) {
    showError(err.message);
  }
}

async function handleDeleteSelected() {
  if (!state.selectedGame) return;
  const id = state.selectedGame._id || state.selectedGame.id;

  try {
    await apiRequest(`${API_BASE}/${id}`, { method: 'DELETE' });
    closeDetailModal();
    await loadGames();
  } catch (err) {
    showError(err.message);
  }
}

function formatDate(iso) {
  if (!iso) return 'recently';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'recently' : d.toLocaleDateString();
}

// Event bindings
els.themeToggleBtn.addEventListener('click', toggleTheme);
els.closeErrorBtn.addEventListener('click', hideError);
els.openAddModalBtn.addEventListener('click', () => openFormModal(null));
els.closeFormModalBtn.addEventListener('click', closeFormModal);
els.cancelFormBtn.addEventListener('click', closeFormModal);
els.gameForm.addEventListener('submit', handleFormSubmit);

els.closeDetailModalBtn.addEventListener('click', closeDetailModal);
els.deleteGameBtn.addEventListener('click', handleDeleteSelected);
els.editFromDetailBtn.addEventListener('click', () => {
  const gameToEdit = state.selectedGame;
  closeDetailModal();
  if (gameToEdit) openFormModal(gameToEdit);
});

els.statusTabs.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  els.statusTabs.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
  tab.classList.add('active');
  state.filterStatus = tab.dataset.status;
  loadGames();
});

els.searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  loadGames();
});

els.sortSelect.addEventListener('change', (e) => {
  state.sort = e.target.value;
  loadGames();
});

els.gamesGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.game-card');
  if (!card) return;
  const id = card.dataset.id;
  const game = state.games.find((g) => String(g._id || g.id) === String(id));
  if (game) openDetailModal(game);
});

// Init
initTheme();
loadGames();

